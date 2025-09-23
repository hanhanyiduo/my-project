package service

import (
    "errors"
    "math/rand"
    "payment-link-mvp/internal/config"
    "payment-link-mvp/internal/model"
    "strings"

    "github.com/golang-jwt/jwt/v5"
    "gorm.io/gorm"
)

type UserService struct {
	db *gorm.DB
}

func NewUserService(db *gorm.DB) *UserService {
	return &UserService{db: db}
}

type RegisterRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
    Name     string `json:"name"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type LoginResponse struct {
	Token string     `json:"token"`
	User  model.User `json:"user"`
}

type PaymentCredentialResponse struct {
    Token string `json:"token"`
}

// GetPaymentCredential returns existing token (may be empty)
func (s *UserService) GetPaymentCredential(userID uint) (*PaymentCredentialResponse, error) {
    var user model.User
    if err := s.db.First(&user, userID).Error; err != nil {
        return nil, err
    }
    return &PaymentCredentialResponse{Token: user.PaymentToken}, nil
}

// GeneratePaymentCredential creates a new token only if empty; otherwise returns existing
func (s *UserService) GeneratePaymentCredential(userID uint) (*PaymentCredentialResponse, error) {
    var user model.User
    if err := s.db.First(&user, userID).Error; err != nil {
        return nil, err
    }
    if user.PaymentToken != "" {
        return &PaymentCredentialResponse{Token: user.PaymentToken}, nil
    }
    token := uniquePaymentToken(s.db)
    user.PaymentToken = token
    if err := s.db.Save(&user).Error; err != nil {
        return nil, err
    }
    return &PaymentCredentialResponse{Token: token}, nil
}

// RegeneratePaymentCredential forcibly creates a new token and saves
func (s *UserService) RegeneratePaymentCredential(userID uint) (*PaymentCredentialResponse, error) {
    var user model.User
    if err := s.db.First(&user, userID).Error; err != nil {
        return nil, err
    }
    token := uniquePaymentToken(s.db)
    user.PaymentToken = token
    if err := s.db.Save(&user).Error; err != nil {
        return nil, err
    }
    return &PaymentCredentialResponse{Token: token}, nil
}

func generatePaymentToken() string {
    // 16 random bytes hex prefixed with pay_
    const letters = "abcdef0123456789"
    b := make([]byte, 32)
    for i := range b {
        b[i] = letters[randInt(len(letters))]
    }
    return "pay_" + string(b)
}

func randInt(n int) int {
    // fallback pseudo-rand using math/rand seeded in main
    return int(rand.Int31n(int32(n)))
}

func uniquePaymentToken(db *gorm.DB) string {
    token := generatePaymentToken()
    for {
        var count int64
        if err := db.Model(&model.User{}).Where("payment_token = ?", token).Count(&count).Error; err != nil {
            // on error, still break to avoid infinite loop; caller will handle db error later
            break
        }
        if count == 0 {
            break
        }
        token = generatePaymentToken()
    }
    return token
}

func (s *UserService) Register(req RegisterRequest) error {
	// 检查邮箱是否已存在
	var existingUser model.User
	if err := s.db.Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
		return errors.New("邮箱已被注册")
	}

    // 推导显示名称（如果未提供）
    displayName := req.Name
    if displayName == "" {
        parts := strings.Split(req.Email, "@")
        if len(parts) > 0 {
            displayName = parts[0]
        }
    }

    // 创建新用户并生成唯一的payment_token
    user := model.User{
        Email:        req.Email,
        Name:         displayName,
        Role:         "user", // 默认为普通用户
        PaymentToken: uniquePaymentToken(s.db), // 注册时就生成唯一token
    }

	if err := user.SetPassword(req.Password); err != nil {
		return err
	}

	return s.db.Create(&user).Error
}

func (s *UserService) Login(req LoginRequest) (*LoginResponse, error) {
	var user model.User
	if err := s.db.Where("email = ?", req.Email).First(&user).Error; err != nil {
		return nil, errors.New("用户不存在")
	}

	if !user.CheckPassword(req.Password) {
		return nil, errors.New("密码错误")
	}

	// 生成JWT令牌，包含用户角色信息
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id": user.ID,
		"email":   user.Email,
		"role":    user.Role, // 添加角色信息
	})

	tokenString, err := token.SignedString([]byte(config.Load().JWT.Secret))
	if err != nil {
		return nil, err
	}

	return &LoginResponse{
		Token: tokenString,
		User:  user,
	}, nil
}

func (s *UserService) GetUserByID(id uint) (*model.User, error) {
	var user model.User
	if err := s.db.First(&user, id).Error; err != nil {
		return nil, err
	}
	return &user, nil
}

// CreateAdminUser 创建管理员用户
func (s *UserService) CreateAdminUser(req RegisterRequest) error {
	// 检查邮箱是否已存在
	var existingUser model.User
	if err := s.db.Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
		return errors.New("邮箱已被注册")
	}

	// 创建管理员用户并生成唯一的payment_token
	user := model.User{
		Email:        req.Email,
		Name:         req.Name,
		Role:         "admin", // 设置为管理员角色
		PaymentToken: uniquePaymentToken(s.db), // 注册时就生成唯一token
	}

	if err := user.SetPassword(req.Password); err != nil {
		return err
	}

	return s.db.Create(&user).Error
}

// GetUserByEmail 根据邮箱获取用户
func (s *UserService) GetUserByEmail(email string) (*model.User, error) {
	var user model.User
	if err := s.db.Where("email = ?", email).First(&user).Error; err != nil {
		return nil, err
	}
	return &user, nil
}
