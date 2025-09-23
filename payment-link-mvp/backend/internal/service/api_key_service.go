package service

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"payment-link-mvp/internal/model"
	"strings"
	"time"

	"gorm.io/gorm"
)

type APIKeyService struct {
	db *gorm.DB
}

func NewAPIKeyService(db *gorm.DB) *APIKeyService {
	return &APIKeyService{db: db}
}

// GenerateAPIKey 为用户生成新的API密钥
func (s *APIKeyService) GenerateAPIKey(userID uint, name, description string) (*model.APIKey, error) {
	// 生成随机密钥
	keyBytes := make([]byte, 32)
	if _, err := rand.Read(keyBytes); err != nil {
		return nil, fmt.Errorf("生成密钥失败: %w", err)
	}

	// 创建密钥字符串 (sk_live_ 前缀 + hex编码)
	keyString := "sk_live_" + hex.EncodeToString(keyBytes)

	// 创建密钥哈希用于存储
	hash := sha256.Sum256([]byte(keyString))
	keyHash := hex.EncodeToString(hash[:])

	// 创建API密钥记录
	apiKey := &model.APIKey{
		UserID:      userID,
		Name:        name,
		Description: description,
		Key:         keyString, // 存储完整密钥字符串
		KeyHash:     keyHash,
		KeyPrefix:   keyString[:16], // 存储前16个字符用于显示
		Status:      "active",
		LastUsedAt:  nil,
		ExpiresAt:   nil, // 永不过期，可以根据需要设置
	}

	if err := s.db.Create(apiKey).Error; err != nil {
		return nil, fmt.Errorf("保存API密钥失败: %w", err)
	}

	// 返回完整的密钥字符串（只在创建时返回一次）
	apiKey.KeyString = keyString
	return apiKey, nil
}

// ValidateAPIKey 验证API密钥
func (s *APIKeyService) ValidateAPIKey(keyString string) (*model.APIKey, error) {
	if keyString == "" {
		return nil, errors.New("API密钥不能为空")
	}

	// 检查密钥格式
	if !strings.HasPrefix(keyString, "sk_live_") {
		return nil, errors.New("无效的API密钥格式")
	}

	// 计算密钥哈希
	hash := sha256.Sum256([]byte(keyString))
	keyHash := hex.EncodeToString(hash[:])

	// 查找密钥
	var apiKey model.APIKey
	err := s.db.Preload("User").Where("key_hash = ? AND status = ?", keyHash, "active").First(&apiKey).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("无效的API密钥")
		}
		return nil, fmt.Errorf("查询API密钥失败: %w", err)
	}

	// 检查是否过期
	if apiKey.ExpiresAt != nil && apiKey.ExpiresAt.Before(time.Now()) {
		return nil, errors.New("API密钥已过期")
	}

	// 更新最后使用时间
	now := time.Now()
	apiKey.LastUsedAt = &now
	s.db.Model(&apiKey).Update("last_used_at", now)

	return &apiKey, nil
}

// ListAPIKeys 获取用户的API密钥列表
func (s *APIKeyService) ListAPIKeys(userID uint) ([]model.APIKey, error) {
	var apiKeys []model.APIKey
	err := s.db.Where("user_id = ?", userID).Order("created_at DESC").Find(&apiKeys).Error
	if err != nil {
		return nil, fmt.Errorf("查询API密钥列表失败: %w", err)
	}

	return apiKeys, nil
}

// RevokeAPIKey 撤销API密钥
func (s *APIKeyService) RevokeAPIKey(userID, keyID uint) error {
	result := s.db.Model(&model.APIKey{}).
		Where("id = ? AND user_id = ?", keyID, userID).
		Update("status", "revoked")

	if result.Error != nil {
		return fmt.Errorf("撤销API密钥失败: %w", result.Error)
	}

	if result.RowsAffected == 0 {
		return errors.New("API密钥不存在或无权限")
	}

	return nil
}

// UpdateAPIKey 更新API密钥信息
func (s *APIKeyService) UpdateAPIKey(userID, keyID uint, name, description string) error {
	result := s.db.Model(&model.APIKey{}).
		Where("id = ? AND user_id = ?", keyID, userID).
		Updates(map[string]interface{}{
			"name":        name,
			"description": description,
		})

	if result.Error != nil {
		return fmt.Errorf("更新API密钥失败: %w", result.Error)
	}

	if result.RowsAffected == 0 {
		return errors.New("API密钥不存在或无权限")
	}

	return nil
}

// GetAPIKeyStats 获取API密钥使用统计
func (s *APIKeyService) GetAPIKeyStats(userID uint) (*APIKeyStats, error) {
	var stats APIKeyStats

	// 总密钥数
	if err := s.db.Model(&model.APIKey{}).Where("user_id = ?", userID).Count(&stats.Total).Error; err != nil {
		return nil, err
	}

	// 活跃密钥数
	if err := s.db.Model(&model.APIKey{}).Where("user_id = ? AND status = ?", userID, "active").Count(&stats.Active).Error; err != nil {
		return nil, err
	}

	// 撤销密钥数
	stats.Revoked = stats.Total - stats.Active

	// 本月使用次数（这里需要根据实际需求实现）
	// 可以通过日志表或者单独的使用统计表来实现
	stats.MonthlyUsage = 0

	return &stats, nil
}

type APIKeyStats struct {
	Total        int64 `json:"total"`
	Active       int64 `json:"active"`
	Revoked      int64 `json:"revoked"`
	MonthlyUsage int64 `json:"monthly_usage"`
}

// CleanupExpiredKeys 清理过期的API密钥
func (s *APIKeyService) CleanupExpiredKeys() error {
	return s.db.Model(&model.APIKey{}).
		Where("expires_at IS NOT NULL AND expires_at < ? AND status = ?", time.Now(), "active").
		Update("status", "expired").Error
}

// RegenerateAPIKey 重新生成API密钥（撤销旧的，创建新的）
func (s *APIKeyService) RegenerateAPIKey(userID, keyID uint) (*model.APIKey, error) {
	// 开始事务
	tx := s.db.Begin()
	if tx.Error != nil {
		return nil, tx.Error
	}
	defer tx.Rollback()

	// 获取旧密钥信息
	var oldKey model.APIKey
	if err := tx.Where("id = ? AND user_id = ?", keyID, userID).First(&oldKey).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("API密钥不存在")
		}
		return nil, err
	}

	// 撤销旧密钥
	if err := tx.Model(&oldKey).Update("status", "revoked").Error; err != nil {
		return nil, err
	}

	// 生成新密钥
	keyBytes := make([]byte, 32)
	if _, err := rand.Read(keyBytes); err != nil {
		return nil, fmt.Errorf("生成密钥失败: %w", err)
	}

	keyString := "sk_live_" + hex.EncodeToString(keyBytes)
	hash := sha256.Sum256([]byte(keyString))
	keyHash := hex.EncodeToString(hash[:])

	// 创建新密钥记录
	newKey := &model.APIKey{
		UserID:      userID,
		Name:        oldKey.Name,
		Description: oldKey.Description,
		KeyHash:     keyHash,
		KeyPrefix:   keyString[:16],
		Status:      "active",
		LastUsedAt:  nil,
		ExpiresAt:   oldKey.ExpiresAt,
	}

	if err := tx.Create(newKey).Error; err != nil {
		return nil, fmt.Errorf("创建新API密钥失败: %w", err)
	}

	// 提交事务
	if err := tx.Commit().Error; err != nil {
		return nil, err
	}

	newKey.KeyString = keyString
	return newKey, nil
}

