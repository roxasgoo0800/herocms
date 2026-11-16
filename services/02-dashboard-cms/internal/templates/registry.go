package templates

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"sync"
	"unicode/utf8"
)

var (
	safeIdentRegex      = regexp.MustCompile(`^[a-zA-Z0-9_-]{1,64}$`)
	metaThemeColorRegex = regexp.MustCompile(`(?i)<meta\s+name=["']theme-color["']\s+content=["'][^"']*["']\s*/?>`)
)

type TemplatePageMeta struct {
	ID    string `json:"id"`
	Title string `json:"title"`
	Path  string `json:"path"`
}

type EditableFieldMeta struct {
	Key     string   `json:"key"`
	Label   string   `json:"label"`
	Type    string   `json:"type"`
	Options []string `json:"options,omitempty"`
}

type LighthouseMeta struct {
	Measured bool     `json:"measured"`
	Score    *float64 `json:"score"`
	Note     string   `json:"note"`
}

type PreviewMeta struct {
	Enabled bool   `json:"enabled"`
	URL     string `json:"url"`
}

type TemplateManifest struct {
	ID             string              `json:"id"`
	Slug           string              `json:"slug"`
	Name           string              `json:"name"`
	Category       string              `json:"category"`
	Tier           string              `json:"tier"`
	PriceText      string              `json:"priceText"`
	IsPro          bool                `json:"isPro"`
	IsFeatured     bool                `json:"isFeatured"`
	Version        string              `json:"version"`
	Status         string              `json:"status"`
	ProjectPath    string              `json:"projectPath"`
	EntryPoint     string              `json:"entryPoint"`
	DistDir        string              `json:"distDir"`
	Author         string              `json:"author"`
	AccentColor    string              `json:"accentColor"`
	FontFamily     string              `json:"fontFamily"`
	DefaultRole    string              `json:"defaultRole"`
	DefaultBio     string              `json:"defaultBio"`
	LayoutType     string              `json:"layoutType"`
	IsMultiPage    bool                `json:"isMultiPage"`
	Tags           []string            `json:"tags"`
	Features       []string            `json:"features"`
	Pages          []TemplatePageMeta  `json:"pages"`
	Lighthouse     LighthouseMeta      `json:"lighthouse"`
	Preview        PreviewMeta         `json:"preview"`
	EditableFields []EditableFieldMeta `json:"editableFields"`
}

type TemplateEntry struct {
	TemplateManifest
	DistReady       bool   `json:"distReady"`
	BuiltFileCount  int    `json:"builtFileCount"`
	BundleSizeBytes int64  `json:"bundleSizeBytes"`
	AbsProjectDir   string `json:"-"`
	AbsDistDir      string `json:"-"`
}

type Registry struct {
	RootDir string
	mu      sync.RWMutex
	byID    map[string]*TemplateEntry
	bySlug  map[string]*TemplateEntry
	ordered []*TemplateEntry
}

func FindTemplatesDir(preferred string) string {
	candidates := []string{
		preferred,
		os.Getenv("TEMPLATES_DIR"),
		"./templates",
		"../templates",
		"../../templates",
		"../../../templates",
		"../../../../templates",
		"/app/templates",
		"/templates",
	}
	for _, c := range candidates {
		if c == "" {
			continue
		}
		if hasTemplateManifests(c) {
			if abs, err := filepath.Abs(c); err == nil {
				return abs
			}
			return c
		}
	}
	return ""
}

func hasTemplateManifests(dir string) bool {
	entries, err := os.ReadDir(dir)
	if err != nil {
		return false
	}
	for _, e := range entries {
		if e.IsDir() {
			if _, err := os.Stat(filepath.Join(dir, e.Name(), "template.json")); err == nil {
				return true
			}
		}
	}
	return false
}

func NewRegistry(preferredDir string) *Registry {
	root := FindTemplatesDir(preferredDir)
	reg := &Registry{
		RootDir: root,
		byID:    make(map[string]*TemplateEntry),
		bySlug:  make(map[string]*TemplateEntry),
		ordered: make([]*TemplateEntry, 0),
	}
	_ = reg.Reload()
	return reg
}

func (r *Registry) Reload() error {
	if r == nil || r.RootDir == "" {
		return nil
	}

	dirs, err := os.ReadDir(r.RootDir)
	if err != nil {
		return err
	}

	byID := make(map[string]*TemplateEntry)
	bySlug := make(map[string]*TemplateEntry)
	ordered := make([]*TemplateEntry, 0)

	for _, d := range dirs {
		if !d.IsDir() {
			continue
		}
		manifestPath := filepath.Join(r.RootDir, d.Name(), "template.json")
		raw, err := os.ReadFile(manifestPath)
		if err != nil {
			continue
		}

		var m TemplateManifest
		if err := json.Unmarshal(raw, &m); err != nil {
			continue
		}
		if !safeIdentRegex.MatchString(m.ID) || !safeIdentRegex.MatchString(m.Slug) {
			continue
		}

		if m.EntryPoint == "" {
			m.EntryPoint = "index.html"
		}
		if m.DistDir == "" {
			m.DistDir = "dist"
		}

		absProj := filepath.Join(r.RootDir, d.Name())
		absDist := filepath.Join(absProj, m.DistDir)
		entryFile := filepath.Join(absDist, m.EntryPoint)
		_, statErr := os.Stat(entryFile)
		distReady := statErr == nil

		fileCount, bundleBytes := measureDir(absDist)
		if !distReady && m.Status == "ready" {
			m.Status = "build_required"
		}
		if m.Preview.URL == "" {
			m.Preview.URL = fmt.Sprintf("/preview/templates/%s/", m.Slug)
		}

		entry := &TemplateEntry{
			TemplateManifest: m,
			DistReady:        distReady,
			BuiltFileCount:   fileCount,
			BundleSizeBytes:  bundleBytes,
			AbsProjectDir:    absProj,
			AbsDistDir:       absDist,
		}

		byID[entry.ID] = entry
		bySlug[entry.Slug] = entry
		ordered = append(ordered, entry)
	}

	// Deterministic priority ordering: core 6 first, then retained extras
	priority := map[string]int{
		"tpl_corporate_multipage": 1,
		"tpl_ecommerce_store":     2,
		"tpl_portfolio_pro":       3,
		"tpl_blog_editorial":      4,
		"tpl_edu_lms":             5,
		"tpl_business_catalog":    6,
		"tpl_saas_startup":        7,
		"tpl_creative_agency":     8,
	}
	sort.SliceStable(ordered, func(i, j int) bool {
		pi, okI := priority[ordered[i].ID]
		pj, okJ := priority[ordered[j].ID]
		if okI && okJ {
			return pi < pj
		}
		if okI != okJ {
			return okI
		}
		return ordered[i].Slug < ordered[j].Slug
	})

	r.mu.Lock()
	r.byID = byID
	r.bySlug = bySlug
	r.ordered = ordered
	r.mu.Unlock()
	return nil
}

func (r *Registry) List() []TemplateEntry {
	if r == nil {
		return []TemplateEntry{}
	}
	r.mu.RLock()
	defer r.mu.RUnlock()
	out := make([]TemplateEntry, 0, len(r.ordered))
	for _, item := range r.ordered {
		out = append(out, *item)
	}
	return out
}

func (r *Registry) Resolve(idOrSlug string) (*TemplateEntry, bool) {
	if r == nil || !safeIdentRegex.MatchString(idOrSlug) {
		return nil, false
	}
	r.mu.RLock()
	defer r.mu.RUnlock()
	if e, ok := r.byID[idOrSlug]; ok {
		copyEntry := *e
		return &copyEntry, true
	}
	if e, ok := r.bySlug[idOrSlug]; ok {
		copyEntry := *e
		return &copyEntry, true
	}
	return nil, false
}

// ResolveBuiltFile resolves a relative request path strictly inside templates/<slug>/dist/
func (r *Registry) ResolveBuiltFile(slug, reqPath string) (string, error) {
	entry, ok := r.Resolve(slug)
	if !ok {
		return "", fmt.Errorf("unknown template: %s", slug)
	}
	if !entry.DistReady {
		return "", fmt.Errorf("template %s has not been built", entry.Slug)
	}

	absRoot, err := filepath.Abs(entry.AbsDistDir)
	if err != nil {
		return "", err
	}

	normalized := strings.ReplaceAll(strings.TrimSpace(reqPath), "\\", "/")
	if strings.Contains(normalized, "..") {
		return "", fmt.Errorf("path traversal rejected")
	}
	normalized = strings.TrimPrefix(normalized, "/")
	cleanedReq := filepath.Clean(normalized)
	if cleanedReq == "." {
		cleanedReq = ""
	}
	isDirRequest := normalized == "" || strings.HasSuffix(reqPath, "/")
	if isDirRequest {
		normalized = filepath.Join(cleanedReq, "index.html")
	}

	cleaned := filepath.Clean(normalized)
	if cleaned == "." {
		cleaned = "index.html"
	}
	target := filepath.Join(absRoot, cleaned)
	absTarget, err := filepath.Abs(target)
	if err != nil {
		return "", err
	}
	if absTarget != absRoot && !strings.HasPrefix(absTarget, absRoot+string(filepath.Separator)) {
		return "", fmt.Errorf("resolved path escapes dist directory")
	}

	info, err := os.Stat(absTarget)
	if err == nil && info.IsDir() {
		indexCandidate := filepath.Join(absTarget, "index.html")
		if idxInfo, idxErr := os.Stat(indexCandidate); idxErr == nil && !idxInfo.IsDir() {
			return indexCandidate, nil
		}
	}
	if err != nil {
		// SPA history fallback: serve dist/index.html for clean routes without a static file extension
		hasAssetExt := !isDirRequest && filepath.Ext(cleanedReq) != ""
		if !hasAssetExt || (isDirRequest && filepath.Ext(strings.TrimSuffix(cleanedReq, "/")) == "") {
			spaIndex := filepath.Join(absRoot, "index.html")
			if spaInfo, spaErr := os.Stat(spaIndex); spaErr == nil && !spaInfo.IsDir() {
				return spaIndex, nil
			}
		}
		return "", err
	}
	return absTarget, nil
}

// BuildDeploymentFiles reads all built files from templates/<slug>/dist/ and applies site-config overrides
func (r *Registry) BuildDeploymentFiles(idOrSlug string, siteConfig map[string]interface{}) (map[string]string, error) {
	entry, ok := r.Resolve(idOrSlug)
	if !ok {
		return nil, fmt.Errorf("template %q is not registered", idOrSlug)
	}
	if !entry.DistReady {
		return nil, fmt.Errorf("template %q build output not found (%s)", entry.Slug, entry.AbsDistDir)
	}

	files := make(map[string]string)

	// Merge default site-config.json with caller overrides
	mergedConfig := make(map[string]interface{})
	defaultCfgPath := filepath.Join(entry.AbsDistDir, "site-config.json")
	if rawCfg, err := os.ReadFile(defaultCfgPath); err == nil {
		_ = json.Unmarshal(rawCfg, &mergedConfig)
	}
	for k, v := range siteConfig {
		if v != nil && fmt.Sprintf("%v", v) != "" {
			mergedConfig[k] = v
		}
	}
	mergedConfigBytes, err := json.MarshalIndent(mergedConfig, "", "  ")
	if err != nil {
		return nil, err
	}
	inlineConfigJSON, _ := json.Marshal(mergedConfig)
	inlineScript := fmt.Sprintf(`<script>window.__HEROCMS_SITE_CONFIG__=%s;</script>`, string(inlineConfigJSON))

	err = filepath.WalkDir(entry.AbsDistDir, func(path string, d fs.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if d.IsDir() {
			return nil
		}
		rel, err := filepath.Rel(entry.AbsDistDir, path)
		if err != nil {
			return err
		}
		relSlash := filepath.ToSlash(rel)

		if relSlash == "site-config.json" {
			files[relSlash] = string(mergedConfigBytes)
			return nil
		}

		data, err := os.ReadFile(path)
		if err != nil {
			return err
		}

		if strings.HasSuffix(strings.ToLower(relSlash), ".html") {
			htmlStr := injectHtmlDeploymentOverrides(string(data), inlineScript, mergedConfig)
			files[relSlash] = htmlStr
			return nil
		}

		if strings.EqualFold(relSlash, "manifest.webmanifest") {
			files[relSlash] = string(applyPwaManifestOverrides(data, mergedConfig, siteConfig))
			return nil
		}

		if isTextAsset(relSlash) && utf8.Valid(data) {
			files[relSlash] = string(data)
		} else {
			files[relSlash] = "base64:" + base64.StdEncoding.EncodeToString(data)
		}
		return nil
	})
	if err != nil {
		return nil, err
	}

	if _, exists := files["site-config.json"]; !exists && len(mergedConfig) > 0 {
		files["site-config.json"] = string(mergedConfigBytes)
	}
	return files, nil
}

func isTextAsset(rel string) bool {
	ext := strings.ToLower(filepath.Ext(rel))
	switch ext {
	case ".html", ".css", ".js", ".mjs", ".json", ".svg", ".txt", ".xml", ".webmanifest":
		return true
	default:
		return false
	}
}

func injectHtmlDeploymentOverrides(htmlStr string, inlineScript string, mergedConfig map[string]interface{}) string {
	// Ensure deployed SPA root containers resolve relative assets cleanly even on deep routes (/about/)
	if !strings.Contains(strings.ToLower(htmlStr), "<base ") {
		if idx := strings.Index(strings.ToLower(htmlStr), "<head>"); idx >= 0 {
			insertAt := idx + len("<head>")
			htmlStr = htmlStr[:insertAt] + "\n  <base href=\"/\" />" + htmlStr[insertAt:]
		}
	}

	// Update meta theme-color if pwa.themeColor or accentColor is set
	themeColor := ""
	if pwaMap, ok := mergedConfig["pwa"].(map[string]interface{}); ok {
		if tc, okStr := pwaMap["themeColor"].(string); okStr && strings.TrimSpace(tc) != "" {
			themeColor = strings.TrimSpace(tc)
		}
	}
	if themeColor == "" {
		if ac, okStr := mergedConfig["accentColor"].(string); okStr && strings.TrimSpace(ac) != "" {
			themeColor = strings.TrimSpace(ac)
		}
	}
	if themeColor != "" {
		replacementTag := fmt.Sprintf(`<meta name="theme-color" content="%s" />`, strings.ReplaceAll(themeColor, `"`, ""))
		if metaThemeColorRegex.MatchString(htmlStr) {
			htmlStr = metaThemeColorRegex.ReplaceAllString(htmlStr, replacementTag)
		} else if strings.Contains(htmlStr, "</head>") {
			htmlStr = strings.Replace(htmlStr, "</head>", "  "+replacementTag+"\n</head>", 1)
		}
	}

	if len(mergedConfig) > 0 && strings.Contains(htmlStr, "</head>") {
		htmlStr = strings.Replace(htmlStr, "</head>", "  "+inlineScript+"\n</head>", 1)
	}
	return htmlStr
}

func applyPwaManifestOverrides(raw []byte, mergedConfig map[string]interface{}, callerConfig map[string]interface{}) []byte {
	var manifest map[string]interface{}
	if err := json.Unmarshal(raw, &manifest); err != nil || manifest == nil {
		return raw
	}
	pwaMap, _ := mergedConfig["pwa"].(map[string]interface{})
	callerPwa, _ := callerConfig["pwa"].(map[string]interface{})

	if name, ok := strField(callerPwa, "name"); ok {
		manifest["name"] = name
	} else if siteName, ok := strField(callerConfig, "siteName"); ok {
		manifest["name"] = siteName
	} else if name, ok := strField(pwaMap, "name"); ok {
		manifest["name"] = name
	} else if siteName, ok := strField(mergedConfig, "siteName"); ok {
		manifest["name"] = siteName
	}

	if shortName, ok := strField(callerPwa, "shortName"); ok {
		manifest["short_name"] = shortName
	} else if siteName, ok := strField(callerConfig, "siteName"); ok && len([]rune(siteName)) <= 18 {
		manifest["short_name"] = siteName
	} else if shortName, ok := strField(pwaMap, "shortName"); ok {
		manifest["short_name"] = shortName
	}

	if desc, ok := strField(callerPwa, "description"); ok {
		manifest["description"] = desc
	} else if bio, ok := strField(callerConfig, "bioIntro"); ok {
		manifest["description"] = bio
	} else if desc, ok := strField(pwaMap, "description"); ok {
		manifest["description"] = desc
	}

	if tc, ok := strField(callerPwa, "themeColor"); ok {
		manifest["theme_color"] = tc
	} else if ac, ok := strField(callerConfig, "accentColor"); ok {
		manifest["theme_color"] = ac
	} else if tc, ok := strField(pwaMap, "themeColor"); ok {
		manifest["theme_color"] = tc
	} else if ac, ok := strField(mergedConfig, "accentColor"); ok {
		manifest["theme_color"] = ac
	}

	if bg, ok := strField(pwaMap, "backgroundColor"); ok {
		manifest["background_color"] = bg
	}
	if disp, ok := strField(pwaMap, "display"); ok {
		manifest["display"] = disp
	}
	if startURL, ok := strField(pwaMap, "startUrl"); ok {
		manifest["start_url"] = startURL
		manifest["scope"] = "/"
	}
	if iconURL, ok := strField(pwaMap, "iconUrl"); ok && iconURL != "icons/icon-512.png" {
		manifest["icons"] = []map[string]interface{}{
			{"src": iconURL, "sizes": "192x192", "type": "image/png", "purpose": "any"},
			{"src": iconURL, "sizes": "512x512", "type": "image/png", "purpose": "any"},
			{"src": iconURL, "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
		}
	}

	out, err := json.Marshal(manifest)
	if err != nil {
		return raw
	}
	return out
}

func strField(m map[string]interface{}, key string) (string, bool) {
	if m == nil {
		return "", false
	}
	raw, exists := m[key]
	if !exists || raw == nil {
		return "", false
	}
	s := strings.TrimSpace(fmt.Sprintf("%v", raw))
	return s, s != ""
}

func measureDir(dir string) (int, int64) {
	var count int
	var bytes int64
	_ = filepath.WalkDir(dir, func(path string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() {
			return nil
		}
		info, infoErr := d.Info()
		if infoErr == nil {
			count++
			bytes += info.Size()
		}
		return nil
	})
	return count, bytes
}
