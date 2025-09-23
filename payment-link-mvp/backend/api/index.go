package handler

import (
	"encoding/json"
	"fmt"
	"log"
	"math/rand"
	"net/http"
	"strings"
	"time"
)

// PaymentLink 支付链接结构
type PaymentLink struct {
	ID          string    `json:"id"`
	Title       string    `json:"title"`
	Amount      float64   `json:"amount"`
	Description string    `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
	UserID      string    `json:"user_id"`
}

// 内存存储（生产环境应使用数据库）
var paymentLinks = make(map[string]PaymentLink)
var users = make(map[string]string) // email -> password

func init() {
	// 初始化随机数种子
	rand.Seed(time.Now().UnixNano())
}

// 设置CORS头
func setCORSHeaders(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
}

// JSON响应辅助函数
func writeJSONResponse(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

// Handler 是 Vercel 的入口函数
func Handler(w http.ResponseWriter, r *http.Request) {
	// 设置CORS头
	setCORSHeaders(w)
	
	// 处理OPTIONS请求
	if r.Method == "OPTIONS" {
		w.WriteHeader(204)
		return
	}

	path := r.URL.Path

	// 健康检查
	if path == "/health" {
		writeJSONResponse(w, 200, map[string]interface{}{
			"status": "ok",
			"time":   time.Now().Format("2006-01-02 15:04:05"),
		})
		return
	}

	// API路由
	if strings.HasPrefix(path, "/api/") {
		handleAPI(w, r, strings.TrimPrefix(path, "/api"))
		return
	}

	// 404
	writeJSONResponse(w, 404, map[string]string{"error": "Page not found"})
}

func handleAPI(w http.ResponseWriter, r *http.Request, path string) {
	switch {
	case path == "/auth/register" && r.Method == "POST":
		handleRegister(w, r)
	case path == "/auth/login" && r.Method == "POST":
		handleLogin(w, r)
	case path == "/payment-links" && r.Method == "POST":
		handleCreatePaymentLink(w, r)
	case path == "/payment-links" && r.Method == "GET":
		handleListPaymentLinks(w, r)
	case strings.HasPrefix(path, "/payment-links/") && r.Method == "GET":
		id := strings.TrimPrefix(path, "/payment-links/")
		if strings.HasPrefix(id, "public/") {
			handleGetPublicPaymentLink(w, r, strings.TrimPrefix(id, "public/"))
		} else {
			handleGetPaymentLink(w, r, id)
		}
	case strings.HasPrefix(path, "/payment-links/") && r.Method == "DELETE":
		id := strings.TrimPrefix(path, "/payment-links/")
		handleDeletePaymentLink(w, r, id)
	case path == "/payment/create" && r.Method == "POST":
		handleCreatePayment(w, r)
	case path == "/payment/notify" && r.Method == "POST":
		handlePaymentNotify(w, r)
	default:
		writeJSONResponse(w, 404, map[string]string{"error": "API endpoint not found"})
	}
}

func handleRegister(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSONResponse(w, 400, map[string]string{"error": "Invalid request format"})
		return
	}

	if req.Email == "" || req.Password == "" {
		writeJSONResponse(w, 400, map[string]string{"error": "Email and password are required"})
		return
	}

	// 检查用户是否已存在
	if _, exists := users[req.Email]; exists {
		writeJSONResponse(w, 400, map[string]string{"error": "User already exists"})
		return
	}

	// 保存用户
	users[req.Email] = req.Password

	writeJSONResponse(w, 200, map[string]interface{}{
		"message": "User registered successfully",
		"user": map[string]string{
			"email": req.Email,
		},
	})
}

func handleLogin(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSONResponse(w, 400, map[string]string{"error": "Invalid request format"})
		return
	}

	// 验证用户
	if password, exists := users[req.Email]; !exists || password != req.Password {
		writeJSONResponse(w, 401, map[string]string{"error": "Invalid credentials"})
		return
	}

	// 生成简单的token
	token := fmt.Sprintf("token_%d", time.Now().Unix())

	writeJSONResponse(w, 200, map[string]interface{}{
		"token": token,
		"user": map[string]string{
			"email": req.Email,
		},
	})
}

func handleCreatePaymentLink(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Title       string  `json:"title"`
		Amount      float64 `json:"amount"`
		Description string  `json:"description"`
	}
	
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSONResponse(w, 400, map[string]string{"error": "Invalid request format"})
		return
	}

	if req.Title == "" || req.Amount <= 0 {
		writeJSONResponse(w, 400, map[string]string{"error": "Title and amount are required"})
		return
	}

	// 生成ID
	id := fmt.Sprintf("pl_%d", time.Now().UnixNano())

	// 创建支付链接
	link := PaymentLink{
		ID:          id,
		Title:       req.Title,
		Amount:      req.Amount,
		Description: req.Description,
		CreatedAt:   time.Now(),
		UserID:      "user1",
	}

	// 保存支付链接
	paymentLinks[id] = link

	writeJSONResponse(w, 200, map[string]interface{}{
		"id":      link.ID,
		"link":    fmt.Sprintf("https://frontend-payment-link.vercel.app/pay/%s", link.ID),
		"payment": link,
	})
}

func handleListPaymentLinks(w http.ResponseWriter, r *http.Request) {
	var links []PaymentLink
	for _, link := range paymentLinks {
		links = append(links, link)
	}

	writeJSONResponse(w, 200, map[string]interface{}{
		"payment_links": links,
		"total":         len(links),
	})
}

func handleGetPaymentLink(w http.ResponseWriter, r *http.Request, id string) {
	if link, exists := paymentLinks[id]; exists {
		writeJSONResponse(w, 200, link)
	} else {
		writeJSONResponse(w, 404, map[string]string{"error": "Payment link not found"})
	}
}

func handleGetPublicPaymentLink(w http.ResponseWriter, r *http.Request, id string) {
	if link, exists := paymentLinks[id]; exists {
		writeJSONResponse(w, 200, map[string]interface{}{
			"payment_link": link,
			"payment_url":  fmt.Sprintf("https://pay.example.com/usdt?amount=%v&memo=%s", link.Amount, link.Title),
		})
	} else {
		writeJSONResponse(w, 404, map[string]string{"error": "Payment link not found"})
	}
}

func handleDeletePaymentLink(w http.ResponseWriter, r *http.Request, id string) {
	if _, exists := paymentLinks[id]; exists {
		delete(paymentLinks, id)
		writeJSONResponse(w, 200, map[string]string{"message": "Payment link deleted successfully"})
	} else {
		writeJSONResponse(w, 404, map[string]string{"error": "Payment link not found"})
	}
}

func handleCreatePayment(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Amount      float64 `json:"amount"`
		Description string  `json:"description"`
		LinkID      string  `json:"link_id"`
	}
	
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSONResponse(w, 400, map[string]string{"error": "Invalid request format"})
		return
	}

	if req.Amount <= 0 {
		writeJSONResponse(w, 400, map[string]string{"error": "Amount is required"})
		return
	}

	// 生成订单ID
	orderID := fmt.Sprintf("order_%d", time.Now().UnixNano())

	writeJSONResponse(w, 200, map[string]interface{}{
		"order_id":    orderID,
		"amount":      req.Amount,
		"status":      "pending",
		"payment_url": fmt.Sprintf("https://pay.example.com/usdt?amount=%v&memo=%s", req.Amount, req.Description),
		"qr_code":     fmt.Sprintf("https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://pay.example.com/usdt?amount=%v", req.Amount),
	})
}

func handlePaymentNotify(w http.ResponseWriter, r *http.Request) {
	log.Println("Payment notification received")
	writeJSONResponse(w, 200, map[string]string{"status": "ok"})
}