package handler

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"
	"crypto/rand"
	"math/big"
)

// 模拟用户数据库
var users = make(map[string]User)
var paymentLinks = make(map[string]PaymentLink)

type User struct {
	ID           string `json:"id"`
	Username     string `json:"username"`
	Email        string `json:"email"`
	Password     string `json:"password"`
	PaymentToken string `json:"payment_token,omitempty"`
}

type PaymentLink struct {
	ID          string  `json:"id"`
	Title       string  `json:"title"`
	Amount      float64 `json:"amount"`
	Currency    string  `json:"currency"`
	Description string  `json:"description"`
	UserID      string  `json:"user_id"`
	CreatedAt   string  `json:"created_at"`
}

type RegisterRequest struct {
	Username string `json:"username"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type AuthResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}

// CORS中间件
func enableCORS(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
	
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}
}

// 生成随机ID
func generateID() string {
	const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	b := make([]byte, 10)
	for i := range b {
		num, _ := rand.Int(rand.Reader, big.NewInt(int64(len(charset))))
		b[i] = charset[num.Int64()]
	}
	return string(b)
}

// 生成简单token
func generateToken(userID string) string {
	return fmt.Sprintf("token_%s_%d", userID, time.Now().Unix())
}

// Handler函数 - Vercel入口点
func Handler(w http.ResponseWriter, r *http.Request) {
	enableCORS(w, r)
	
	if r.Method == "OPTIONS" {
		return
	}

	path := r.URL.Path
	method := r.Method

	// 路由分发
	switch {
	case path == "/api/health" || path == "/health":
		handleHealth(w, r)
	case path == "/api/register" || path == "/api/auth/register":
		if method == "POST" {
			handleRegister(w, r)
		} else {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		}
	case path == "/api/login" || path == "/api/auth/login":
		if method == "POST" {
			handleLogin(w, r)
		} else {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		}
	case path == "/api/user/payment-credential":
		handlePaymentCredential(w, r, method)
	case path == "/api/user/payment-credential/regenerate":
		if method == "PUT" {
			handleRegeneratePaymentCredential(w, r)
		} else {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		}
	case strings.HasPrefix(path, "/api/payment-links"):
		handlePaymentLinks(w, r)
	default:
		http.NotFound(w, r)
	}
}

func handleHealth(w http.ResponseWriter, r *http.Request) {
	response := map[string]interface{}{
		"status": "ok",
		"time":   time.Now().Format("2006-01-02 15:04:05"),
		"message": "Payment Link MVP API is running",
	}
	
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func handleRegister(w http.ResponseWriter, r *http.Request) {
	var req RegisterRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// 验证输入
	if req.Username == "" || req.Email == "" || req.Password == "" {
		http.Error(w, "Username, email and password are required", http.StatusBadRequest)
		return
	}

	// 检查用户是否已存在
	for _, user := range users {
		if user.Email == req.Email {
			http.Error(w, "User already exists", http.StatusConflict)
			return
		}
	}

	// 创建新用户
	userID := generateID()
	user := User{
		ID:       userID,
		Username: req.Username,
		Email:    req.Email,
		Password: req.Password, // 实际应用中需要加密
	}
	users[userID] = user

	// 生成token
	token := generateToken(userID)

	response := AuthResponse{
		Token: token,
		User:  user,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func handleLogin(w http.ResponseWriter, r *http.Request) {
	var req LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// 查找用户
	var foundUser *User
	for _, user := range users {
		if user.Email == req.Email && user.Password == req.Password {
			foundUser = &user
			break
		}
	}

	if foundUser == nil {
		http.Error(w, "Invalid credentials", http.StatusUnauthorized)
		return
	}

	// 生成token
	token := generateToken(foundUser.ID)

	response := AuthResponse{
		Token: token,
		User:  *foundUser,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func handlePaymentLinks(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case "GET":
		// 返回支付链接列表
		links := make([]PaymentLink, 0, len(paymentLinks))
		for _, link := range paymentLinks {
			links = append(links, link)
		}
		
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]interface{}{
			"payment_links": links,
		})
	case "POST":
		// 创建新的支付链接
		var link PaymentLink
		if err := json.NewDecoder(r.Body).Decode(&link); err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}
		
		link.ID = generateID()
		link.CreatedAt = time.Now().Format("2006-01-02 15:04:05")
		paymentLinks[link.ID] = link
		
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(link)
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

// 处理收款配置
func handlePaymentCredential(w http.ResponseWriter, r *http.Request, method string) {
	// 简单的token验证 - 从Authorization header获取
	authHeader := r.Header.Get("Authorization")
	if authHeader == "" || !strings.HasPrefix(authHeader, "Bearer ") {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	
	token := strings.TrimPrefix(authHeader, "Bearer ")
	userID := extractUserIDFromToken(token)
	if userID == "" {
		http.Error(w, "Invalid token", http.StatusUnauthorized)
		return
	}
	
	user, exists := users[userID]
	if !exists {
		http.Error(w, "User not found", http.StatusNotFound)
		return
	}
	
	switch method {
	case "GET":
		// 获取现有的收款凭证
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]interface{}{
			"token": user.PaymentToken,
		})
	case "POST":
		// 生成新的收款凭证（仅当不存在时）
		if user.PaymentToken == "" {
			user.PaymentToken = generatePaymentToken()
			users[userID] = user
		}
		
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]interface{}{
			"token": user.PaymentToken,
		})
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

// 重新生成收款配置
func handleRegeneratePaymentCredential(w http.ResponseWriter, r *http.Request) {
	// 简单的token验证
	authHeader := r.Header.Get("Authorization")
	if authHeader == "" || !strings.HasPrefix(authHeader, "Bearer ") {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	
	token := strings.TrimPrefix(authHeader, "Bearer ")
	userID := extractUserIDFromToken(token)
	if userID == "" {
		http.Error(w, "Invalid token", http.StatusUnauthorized)
		return
	}
	
	user, exists := users[userID]
	if !exists {
		http.Error(w, "User not found", http.StatusNotFound)
		return
	}
	
	// 强制重新生成
	user.PaymentToken = generatePaymentToken()
	users[userID] = user
	
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"token": user.PaymentToken,
	})
}

// 从token中提取用户ID（简化版本）
func extractUserIDFromToken(token string) string {
	// 简单实现：token格式为 "token_userID_timestamp"
	parts := strings.Split(token, "_")
	if len(parts) >= 2 {
		return parts[1]
	}
	return ""
}

// 生成收款凭证token
func generatePaymentToken() string {
	// 生成32字符的随机十六进制字符串
	bytes := make([]byte, 16)
	if _, err := rand.Read(bytes); err != nil {
		// fallback to timestamp-based token
		return fmt.Sprintf("pay_%d", time.Now().UnixNano())
	}
	
	return fmt.Sprintf("pay_%x", bytes)
}