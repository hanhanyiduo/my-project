package handler

import (
	"net/http"
	"payment-link-mvp/internal/model"
	"payment-link-mvp/internal/service"
	"strconv"

	"github.com/gin-gonic/gin"
)

type APIKeyHandler struct {
	apiKeyService *service.APIKeyService
}

func NewAPIKeyHandler(apiKeyService *service.APIKeyService) *APIKeyHandler {
	return &APIKeyHandler{
		apiKeyService: apiKeyService,
	}
}

// CreateAPIKey 创建API密钥
func (h *APIKeyHandler) CreateAPIKey(c *gin.Context) {
	user, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "用户未认证"})
		return
	}

	userModel := user.(model.User)

	var req struct {
		Name        string `json:"name" binding:"required"`
		Description string `json:"description"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数错误: " + err.Error()})
		return
	}

	apiKey, err := h.apiKeyService.GenerateAPIKey(userModel.ID, req.Name, req.Description)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "API密钥创建成功",
		"data": gin.H{
			"id":          apiKey.ID,
			"name":        apiKey.Name,
			"description": apiKey.Description,
			"key":         apiKey.KeyString, // 完整密钥只在创建时返回
			"key_prefix":  apiKey.KeyPrefix,
			"status":      apiKey.Status,
			"created_at":  apiKey.CreatedAt,
			"expires_at":  apiKey.ExpiresAt,
		},
	})
}

// ListAPIKeys 获取API密钥列表
func (h *APIKeyHandler) ListAPIKeys(c *gin.Context) {
	user, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "用户未认证"})
		return
	}

	userModel := user.(model.User)

	apiKeys, err := h.apiKeyService.ListAPIKeys(userModel.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// 构建响应数据（不包含完整密钥）
	var responseData []gin.H
	for _, key := range apiKeys {
		responseData = append(responseData, gin.H{
			"id":           key.ID,
			"name":         key.Name,
			"description":  key.Description,
			"key_prefix":   key.KeyPrefix,
			"status":       key.Status,
			"last_used_at": key.LastUsedAt,
			"created_at":   key.CreatedAt,
			"expires_at":   key.ExpiresAt,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取API密钥列表成功",
		"data":    responseData,
	})
}

// RevokeAPIKey 撤销API密钥
func (h *APIKeyHandler) RevokeAPIKey(c *gin.Context) {
	user, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "用户未认证"})
		return
	}

	userModel := user.(model.User)
	keyIDStr := c.Param("id")
	keyID, err := strconv.ParseUint(keyIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的密钥ID"})
		return
	}

	if err := h.apiKeyService.RevokeAPIKey(userModel.ID, uint(keyID)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "API密钥已撤销"})
}

// UpdateAPIKey 更新API密钥信息
func (h *APIKeyHandler) UpdateAPIKey(c *gin.Context) {
	user, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "用户未认证"})
		return
	}

	userModel := user.(model.User)
	keyIDStr := c.Param("id")
	keyID, err := strconv.ParseUint(keyIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的密钥ID"})
		return
	}

	var req struct {
		Name        string `json:"name" binding:"required"`
		Description string `json:"description"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数错误: " + err.Error()})
		return
	}

	if err := h.apiKeyService.UpdateAPIKey(userModel.ID, uint(keyID), req.Name, req.Description); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "API密钥更新成功"})
}

// RegenerateAPIKey 重新生成API密钥
func (h *APIKeyHandler) RegenerateAPIKey(c *gin.Context) {
	user, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "用户未认证"})
		return
	}

	userModel := user.(model.User)
	keyIDStr := c.Param("id")
	keyID, err := strconv.ParseUint(keyIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的密钥ID"})
		return
	}

	apiKey, err := h.apiKeyService.RegenerateAPIKey(userModel.ID, uint(keyID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "API密钥重新生成成功",
		"data": gin.H{
			"id":          apiKey.ID,
			"name":        apiKey.Name,
			"description": apiKey.Description,
			"key":         apiKey.KeyString, // 新密钥
			"key_prefix":  apiKey.KeyPrefix,
			"status":      apiKey.Status,
			"created_at":  apiKey.CreatedAt,
			"expires_at":  apiKey.ExpiresAt,
		},
	})
}

// GetAPIKeyStats 获取API密钥统计
func (h *APIKeyHandler) GetAPIKeyStats(c *gin.Context) {
	user, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "用户未认证"})
		return
	}

	userModel := user.(model.User)

	stats, err := h.apiKeyService.GetAPIKeyStats(userModel.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取API密钥统计成功",
		"data":    stats,
	})
}

