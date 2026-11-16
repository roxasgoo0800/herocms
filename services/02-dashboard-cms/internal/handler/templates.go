package handler

import (
	"fmt"
	"net/http"
	"os"
	"strings"

	"github.com/gin-gonic/gin"
)

// ListTemplates returns all discovered independent templates from the server registry
func (h *Handler) ListTemplates(c *gin.Context) {
	if h.Services == nil || h.Services.Templates == nil {
		c.JSON(http.StatusOK, gin.H{
			"templates": []interface{}{},
			"metrics": gin.H{
				"totalTemplates": 0,
				"builtTemplates": 0,
				"totalPages":     0,
			},
		})
		return
	}

	_ = h.Services.Templates.Reload()
	list := h.Services.Templates.List()

	builtCount := 0
	totalPages := 0
	for _, tpl := range list {
		if tpl.DistReady {
			builtCount++
		}
		totalPages += len(tpl.Pages)
	}

	c.JSON(http.StatusOK, gin.H{
		"templates": list,
		"metrics": gin.H{
			"totalTemplates": len(list),
			"builtTemplates": builtCount,
			"totalPages":     totalPages,
		},
	})
}

// GetTemplate returns metadata for a single registered template by id or slug
func (h *Handler) GetTemplate(c *gin.Context) {
	idOrSlug := c.Param("id")
	if h.Services == nil || h.Services.Templates == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Template registry unavailable"})
		return
	}
	entry, ok := h.Services.Templates.Resolve(idOrSlug)
	if !ok {
		c.JSON(http.StatusNotFound, gin.H{"error": "Template tidak ditemukan di registry"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"template": entry})
}

// PreviewTemplateAsset serves built static assets from templates/<slug>/dist safely inside an iframe
func (h *Handler) PreviewTemplateAsset(c *gin.Context) {
	slug := c.Param("slug")
	reqPath := c.Param("filepath")

	// Ensure directory preview URLs without trailing slash resolve relative assets correctly
	if reqPath == "" && !strings.HasSuffix(c.Request.URL.Path, "/") {
		target := c.Request.URL.Path + "/"
		if c.Request.URL.RawQuery != "" {
			target += "?" + c.Request.URL.RawQuery
		}
		c.Redirect(http.StatusMovedPermanently, target)
		return
	}

	if h.Services == nil || h.Services.Templates == nil {
		c.String(http.StatusServiceUnavailable, "Template registry unavailable")
		return
	}

	resolvedFile, err := h.Services.Templates.ResolveBuiltFile(slug, reqPath)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Template preview asset not found"})
		return
	}

	c.Header("X-Frame-Options", "SAMEORIGIN")
	c.Header("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; worker-src 'self'; manifest-src 'self'; frame-ancestors 'self' http://localhost:5173 http://127.0.0.1:5173;")
	c.Header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")

	lowerPath := strings.ToLower(resolvedFile)
	if strings.HasSuffix(lowerPath, ".webmanifest") {
		c.Header("Content-Type", "application/manifest+json; charset=utf-8")
		c.File(resolvedFile)
		return
	}

	if strings.HasSuffix(lowerPath, ".html") {
		rawHTML, readErr := os.ReadFile(resolvedFile)
		if readErr == nil {
			htmlStr := string(rawHTML)
			baseTag := fmt.Sprintf(`<base href="/preview/templates/%s/" />`, slug)
			if !strings.Contains(strings.ToLower(htmlStr), "<base ") {
				if idx := strings.Index(strings.ToLower(htmlStr), "<head>"); idx >= 0 {
					insertAt := idx + len("<head>")
					htmlStr = htmlStr[:insertAt] + "\n  " + baseTag + htmlStr[insertAt:]
				}
			}
			c.Data(http.StatusOK, "text/html; charset=utf-8", []byte(htmlStr))
			return
		}
	}

	c.File(resolvedFile)
}

type ApplyTemplateRequest struct {
	TemplateID  string                 `json:"templateId" binding:"required"`
	SiteConfig  map[string]interface{} `json:"siteConfig"`
	ThemeConfig map[string]interface{} `json:"themeConfig"`
	Confirmed   bool                   `json:"confirmed"`
}

// ApplyContainerTemplate applies a registered independent template project onto an existing container
func (h *Handler) ApplyContainerTemplate(c *gin.Context) {
	id := c.Param("id")
	var req ApplyTemplateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "templateId wajib disertakan"})
		return
	}

	result, err := h.Services.ApplyIndependentTemplate(
		c.Request.Context(),
		getTenantID(c),
		id,
		req.TemplateID,
		req.SiteConfig,
		req.ThemeConfig,
	)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, result)
}

// RollbackContainerTemplate restores the previous backup snapshot of a container's template files
func (h *Handler) RollbackContainerTemplate(c *gin.Context) {
	id := c.Param("id")
	if err := h.Services.RollbackTemplate(c.Request.Context(), getTenantID(c), id); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "rolled_back", "id": id})
}
