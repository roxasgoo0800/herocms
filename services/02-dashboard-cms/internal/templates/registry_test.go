package templates

import (
	"encoding/json"
	"path/filepath"
	"strings"
	"testing"
)

func TestRegistry_DiscoversAllIndependentTemplates(t *testing.T) {
	reg := NewRegistry("")
	if reg.RootDir == "" {
		t.Fatalf("expected templates root dir to be discovered")
	}

	items := reg.List()
	expected := []string{
		"enterprise",
		"toko",
		"portfolio",
		"editorial",
		"education",
		"umkm",
		"saas-startup",
		"creative-agency",
	}

	found := make(map[string]TemplateEntry)
	for _, item := range items {
		found[item.Slug] = item
	}

	for _, slug := range expected {
		entry, ok := found[slug]
		if !ok {
			t.Fatalf("missing expected independent template %q in registry", slug)
		}
		if !entry.DistReady {
			t.Errorf("expected template %q distReady=true", slug)
		}
		if len(entry.Pages) == 0 {
			t.Errorf("expected template %q to declare multi-page metadata", slug)
		}
	}
}

func TestRegistry_RejectsPathTraversal(t *testing.T) {
	reg := NewRegistry("")
	badPaths := []string{
		"../../etc/passwd",
		"../package.json",
		"assets/../../template.json",
	}
	for _, p := range badPaths {
		if _, err := reg.ResolveBuiltFile("enterprise", p); err == nil {
			t.Errorf("expected traversal path %q to be rejected", p)
		}
	}

	resolved, err := reg.ResolveBuiltFile("enterprise", "/")
	if err != nil {
		t.Fatalf("expected root index.html to resolve, got %v", err)
	}
	if filepath.Base(resolved) != "index.html" {
		t.Errorf("expected index.html, got %s", resolved)
	}
}

func TestRegistry_BuildDeploymentFilesInjectsConfig(t *testing.T) {
	reg := NewRegistry("")
	files, err := reg.BuildDeploymentFiles("tpl_ecommerce_store", map[string]interface{}{
		"siteName":    "Toko Merdeka",
		"accentColor": "#059669",
	})
	if err != nil {
		t.Fatalf("BuildDeploymentFiles failed: %v", err)
	}

	idx, ok := files["index.html"]
	if !ok {
		t.Fatalf("expected index.html in deployment files")
	}
	if !strings.Contains(idx, "window.__HEROCMS_SITE_CONFIG__") || !strings.Contains(idx, "Toko Merdeka") {
		t.Errorf("expected index.html to contain injected __HEROCMS_SITE_CONFIG__")
	}

	cfgRaw, ok := files["site-config.json"]
	if !ok {
		t.Fatalf("expected site-config.json in deployment files")
	}
	var parsed map[string]interface{}
	if err := json.Unmarshal([]byte(cfgRaw), &parsed); err != nil {
		t.Fatalf("invalid site-config.json: %v", err)
	}
	if parsed["siteName"] != "Toko Merdeka" || parsed["accentColor"] != "#059669" {
		t.Errorf("unexpected site-config.json values: %v", parsed)
	}
}

func TestRegistry_ResolveBuiltFileSpaFallback(t *testing.T) {
	reg := NewRegistry("")
	resolved, err := reg.ResolveBuiltFile("enterprise", "/about/")
	if err != nil {
		t.Fatalf("expected SPA fallback for /about/, got %v", err)
	}
	if filepath.Base(resolved) != "index.html" {
		t.Errorf("expected SPA fallback to resolve index.html, got %s", resolved)
	}

	if _, err := reg.ResolveBuiltFile("enterprise", "/assets/nonexistent-chunk.js"); err == nil {
		t.Errorf("expected missing file with extension to fail instead of SPA fallback")
	}
}

func TestRegistry_BuildDeploymentFilesRegeneratesPwaManifest(t *testing.T) {
	reg := NewRegistry("")
	files, err := reg.BuildDeploymentFiles("tpl_corporate_multipage", map[string]interface{}{
		"siteName":    "Nusantara Cloud",
		"accentColor": "#0f766e",
		"pwa": map[string]interface{}{
			"enabled":         true,
			"name":            "Nusantara Cloud PWA",
			"shortName":       "NusantaraPWA",
			"themeColor":      "#0f766e",
			"backgroundColor": "#f8fafc",
			"display":         "standalone",
			"startUrl":        "/",
		},
	})
	if err != nil {
		t.Fatalf("BuildDeploymentFiles failed: %v", err)
	}

	idx := files["index.html"]
	if !strings.Contains(idx, `<base href="/" />`) {
		t.Errorf("expected deployed index.html to inject <base href=\"/\" />")
	}
	if !strings.Contains(idx, `<meta name="theme-color" content="#0f766e"`) {
		t.Errorf("expected deployed index.html to update meta theme-color")
	}

	manifestRaw, ok := files["manifest.webmanifest"]
	if !ok {
		t.Fatalf("expected manifest.webmanifest in deployment files")
	}
	var manifest map[string]interface{}
	if err := json.Unmarshal([]byte(manifestRaw), &manifest); err != nil {
		t.Fatalf("invalid generated manifest.webmanifest: %v", err)
	}
	if manifest["name"] != "Nusantara Cloud PWA" || manifest["short_name"] != "NusantaraPWA" || manifest["theme_color"] != "#0f766e" {
		t.Errorf("unexpected regenerated manifest fields: %v", manifest)
	}
}
