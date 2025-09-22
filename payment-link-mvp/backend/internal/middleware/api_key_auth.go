package middleware

import (
	"net/http"
	"payment-link-mvp/internal/service"
	"strings"

	"github.com/gin-gonic/gin"
)

// APIKeyAuth API密钥认证中间件
func APIKeyAuth(apiKeyService *service.APIKeyService) gin.HandlerFunc {
	return func(c *gin.Context) {
		// 从Authorization头获取API密钥
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "缺少Authorization头"})
			c.Abort()
			return
		}

		// 检查Bearer格式
		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) != 2 || parts[0] != "Bearer" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "无效的Authorization格式，应为 'Bearer <api_key>'"})
			c.Abort()
			return
		}

		apiKey := parts[1]

		// 验证API密钥
		keyModel, err := apiKeyService.ValidateAPIKey(apiKey)
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
			c.Abort()
			return
		}

		// 将用户信息和API密钥信息存储到上下文
		c.Set("user", keyModel.User)
		c.Set("api_key", keyModel)
		c.Set("user_id", keyModel.UserID)

		c.Next()
	}
}

// OptionalAPIKeyAuth 可选API密钥认证中间件（允许无认证访问）
func OptionalAPIKeyAuth(apiKeyService *service.APIKeyService) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.Next()
			return
		}

		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) != 2 || parts[0] != "Bearer" {
			c.Next()
			return
		}

		apiKey := parts[1]
		keyModel, err := apiKeyService.ValidateAPIKey(apiKey)
		if err != nil {
			c.Next()
			return
		}

		c.Set("user", keyModel.User)
		c.Set("api_key", keyModel)
		c.Set("user_id", keyModel.UserID)

		c.Next()
	}
}

