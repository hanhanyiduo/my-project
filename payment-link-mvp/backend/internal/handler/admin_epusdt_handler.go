package handler

import (
    "net/http"
    "payment-link-mvp/internal/service"

    "github.com/gin-gonic/gin"
)

type AdminEpusdtHandler struct {
    epusdtService *service.EpusdtService
}

func NewAdminEpusdtHandler(epusdtService *service.EpusdtService) *AdminEpusdtHandler {
    return &AdminEpusdtHandler{epusdtService: epusdtService}
}

// GetConfig 获取 Epusdt 配置
func (h *AdminEpusdtHandler) GetConfig(c *gin.Context) {
    c.JSON(http.StatusOK, gin.H{
        "success": true,
        "data": gin.H{
            "base_url": h.epusdtService.GetBaseURL(),
        },
    })
}

// UpdateConfig 更新 Epusdt 配置
func (h *AdminEpusdtHandler) UpdateConfig(c *gin.Context) {
    var req struct {
        BaseURL string `json:"base_url" binding:"required"`
    }
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": "请求参数错误: " + err.Error()})
        return
    }

    h.epusdtService.SetBaseURL(req.BaseURL)

    c.JSON(http.StatusOK, gin.H{
        "success": true,
        "message": "Epusdt配置已更新",
    })
}

// TestConnection 测试与 Epusdt 的连接（简单调用获取钱包地址）
func (h *AdminEpusdtHandler) TestConnection(c *gin.Context) {
    _, err := h.epusdtService.GetWalletAddress()
    if err != nil {
        c.JSON(http.StatusBadGateway, gin.H{"success": false, "error": "连接Epusdt失败: " + err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"success": true, "message": "Epusdt连接正常"})
}

// helper: 读取当前 baseURL（避免直接暴露字段）
// 移除内部 helper（已由 service 暴露 GetBaseURL）


