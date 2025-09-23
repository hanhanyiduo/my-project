package model

import (
	"crypto/rand"
	"encoding/hex"
	"time"

	"gorm.io/gorm"
)

// APIKey API密钥模型
type APIKey struct {
	ID          uint      `json:"id" gorm:"primarykey"`
	UserID      uint      `json:"user_id" gorm:"not null;index"`
	User        User      `json:"user" gorm:"foreignKey:UserID"`
	Name        string    `json:"name" gorm:"type:varchar(100);not null"`
	Description string    `json:"description" gorm:"type:varchar(255)"`
	Key         string    `json:"key" gorm:"type:varchar(128);unique;not null;index"`
	KeyHash     string    `json:"key_hash" gorm:"type:varchar(64);unique;not null;index"`
	KeyPrefix   string    `json:"key_prefix" gorm:"type:varchar(20);not null"`
	KeyString   string    `json:"key_string,omitempty" gorm:"-"` // 不存储在数据库中，仅用于返回
	Status      string    `json:"status" gorm:"type:varchar(20);default:'active'"`
	Permissions []string  `json:"permissions" gorm:"serializer:json"`
	IsActive    bool      `json:"is_active" gorm:"default:true"`
	LastUsedAt  *time.Time `json:"last_used_at"`
	ExpiresAt   *time.Time `json:"expires_at"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

// APIKeyPermissions 定义API密钥权限
var APIKeyPermissions = []string{
	"payment:create",   // 创建支付订单
	"payment:read",     // 查询支付订单
	"payment:status",   // 查询支付状态
	"webhook:receive",  // 接收回调通知
}

// GenerateAPIKey 生成新的API密钥
func GenerateAPIKey() (string, string, error) {
	// 生成32字节的随机数据
	bytes := make([]byte, 32)
	if _, err := rand.Read(bytes); err != nil {
		return "", "", err
	}
	
	// 转换为十六进制字符串
	key := hex.EncodeToString(bytes)
	
	// 生成前缀（前8个字符）
	prefix := key[:8]
	
	return key, prefix, nil
}

// BeforeCreate 创建前的钩子
func (ak *APIKey) BeforeCreate(tx *gorm.DB) error {
	if ak.Key == "" {
		key, prefix, err := GenerateAPIKey()
		if err != nil {
			return err
		}
		ak.Key = key
		ak.KeyPrefix = prefix
	}
	
	// 设置默认权限
	if len(ak.Permissions) == 0 {
		ak.Permissions = []string{
			"payment:create",
			"payment:read",
			"payment:status",
		}
	}
	
	return nil
}

// IsExpired 检查API密钥是否过期
func (ak *APIKey) IsExpired() bool {
	if ak.ExpiresAt == nil {
		return false
	}
	return time.Now().After(*ak.ExpiresAt)
}

// HasPermission 检查是否有指定权限
func (ak *APIKey) HasPermission(permission string) bool {
	for _, p := range ak.Permissions {
		if p == permission {
			return true
		}
	}
	return false
}

// UpdateLastUsed 更新最后使用时间
func (ak *APIKey) UpdateLastUsed(db *gorm.DB) error {
	now := time.Now()
	return db.Model(ak).Update("last_used_at", now).Error
}

// APIKeyUsageLog API密钥使用日志
type APIKeyUsageLog struct {
	ID        uint      `json:"id" gorm:"primarykey"`
	APIKeyID  uint      `json:"api_key_id" gorm:"not null;index"`
	APIKey    APIKey    `json:"api_key" gorm:"foreignKey:APIKeyID"`
	Endpoint  string    `json:"endpoint" gorm:"type:varchar(200);not null"`
	Method    string    `json:"method" gorm:"type:varchar(10);not null"`
	IP        string    `json:"ip" gorm:"type:varchar(45)"`
	UserAgent string    `json:"user_agent" gorm:"type:text"`
	Status    int       `json:"status"`
	CreatedAt time.Time `json:"created_at"`
}

// CreateAPIKeyUsageLog 创建API密钥使用日志
func CreateAPIKeyUsageLog(db *gorm.DB, apiKeyID uint, endpoint, method, ip, userAgent string, status int) error {
	log := &APIKeyUsageLog{
		APIKeyID:  apiKeyID,
		Endpoint:  endpoint,
		Method:    method,
		IP:        ip,
		UserAgent: userAgent,
		Status:    status,
	}
	return db.Create(log).Error
}

