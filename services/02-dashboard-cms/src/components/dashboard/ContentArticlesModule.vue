<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import {
  FileText,
  Check,
  Activity,
  Search,
  Eye,
  Calendar,
  Globe,
  LayoutGrid,
  List,
  Clock,
  Zap,
  Copy,
  X,
  BookOpen,
  Edit3,
  ChevronDown,
  ArrowLeft,
  ChevronRight,
  Server,
  Plus,
  Trash2,
  Layers,
  Compass,
  Terminal,
  Network,
  GitBranch,
  ShieldCheck,
  Cpu,
  ArrowUpRight,
  Lock,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  FileCode
} from 'lucide-vue-next';
import { useDashboardData, defaultFallbackContainer } from '../../composables/useDashboardData';
import type { ContentArticle, CmsPage, ContainerSite } from '../../types/dashboard';

const {
  articles,
  cmsPages,
  containers,
  activeContainer,
  activeArticleForReader,
  getArticleLiveUrl,
  copyToClipboard,
  copiedSubdomain,
  saveArticle,
  deleteArticle,
  saveCmsPage,
  deleteCmsPage
} = useDashboardData();

// -------------------------------------------------------------
// Tab Switcher State: 'articles' vs 'pages'
// -------------------------------------------------------------
const activeContentTab = ref<'articles' | 'pages'>('articles');

// -------------------------------------------------------------
// Search & Filter State
// -------------------------------------------------------------
const searchQuery = ref('');
const debouncedQuery = ref('');
let searchTimer: ReturnType<typeof setTimeout> | null = null;

watch(searchQuery, (val) => {
  if (!val.trim()) {
    debouncedQuery.value = '';
    if (searchTimer) clearTimeout(searchTimer);
    return;
  }
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    debouncedQuery.value = val;
  }, 120);
});

const selectedCategory = ref('all');
const selectedLayout = ref('all');
const selectedStatus = ref('all');
const viewMode = ref<'grid' | 'table'>('grid');
const searchInputRef = ref<HTMLInputElement | null>(null);

// Dropdown Toggles
const isCategoryDropdownOpen = ref(false);
const isLayoutDropdownOpen = ref(false);
const isStatusDropdownOpen = ref(false);

const categoryOptions = [
  { value: 'all', label: 'Semua Kategori' },
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Distributed Systems', label: 'Distributed Systems' },
  { value: 'DevOps', label: 'DevOps' },
  { value: 'Security', label: 'Security' },
  { value: 'Tutorial', label: 'Tutorial' }
];

const layoutOptions = [
  { value: 'all', label: 'Semua Template' },
  { value: 'landing-page', label: 'Landing Page' },
  { value: 'standard-prose', label: 'Standard Prose / Doc' },
  { value: 'compact-form', label: 'Contact / Form' },
  { value: 'legal-document', label: 'Legal Document' }
];

const statusOptions = [
  { value: 'all', label: 'Semua Status' },
  { value: 'published', label: 'Published (Live)' },
  { value: 'draft', label: 'Draft (WIP)' }
];

// -------------------------------------------------------------
// Filtered Computations
// -------------------------------------------------------------
const filteredArticles = computed(() => {
  return articles.value.filter(art => {
    const q = debouncedQuery.value.toLowerCase().trim();
    const matchesSearch = !q ||
      art.title.toLowerCase().includes(q) ||
      art.slug.toLowerCase().includes(q) ||
      art.category.toLowerCase().includes(q) ||
      art.author.toLowerCase().includes(q) ||
      art.siteName.toLowerCase().includes(q) ||
      (art.excerpt && art.excerpt.toLowerCase().includes(q));
    if (!matchesSearch) return false;
    if (selectedCategory.value !== 'all' && art.category !== selectedCategory.value) return false;
    if (selectedStatus.value !== 'all' && art.status !== selectedStatus.value) return false;
    return true;
  });
});

const filteredPages = computed(() => {
  return cmsPages.value.filter(page => {
    const q = debouncedQuery.value.toLowerCase().trim();
    const matchesSearch = !q ||
      page.title.toLowerCase().includes(q) ||
      page.path.toLowerCase().includes(q) ||
      page.templateLayout.toLowerCase().includes(q) ||
      page.siteName.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (selectedLayout.value !== 'all' && page.templateLayout !== selectedLayout.value) return false;
    if (selectedStatus.value !== 'all' && page.status !== selectedStatus.value) return false;
    return true;
  });
});

// Helper Read Time
const getReadTime = (title: string) => {
  const words = title.length * 15;
  const mins = Math.max(3, Math.round(words / 150));
  return `${mins} min baca`;
};

const getCategoryThemeClass = (cat: string) => {
  if (cat === 'Engineering') return 'editorial-theme-engineering';
  if (cat === 'Distributed Systems') return 'editorial-theme-distributed';
  if (cat === 'DevOps') return 'editorial-theme-devops';
  if (cat === 'Security') return 'editorial-theme-security';
  if (cat === 'Tutorial') return 'editorial-theme-tutorial';
  return 'editorial-theme-default';
};

const getCategoryBadgeColor = (cat: string) => {
  if (cat === 'Engineering') return 'cyan';
  if (cat === 'Distributed Systems') return 'purple';
  if (cat === 'DevOps') return 'emerald';
  if (cat === 'Security') return 'rose';
  if (cat === 'Tutorial') return 'amber';
  return 'blue';
};

const getCategoryIconComponent = (cat: string) => {
  if (cat === 'Engineering') return Terminal;
  if (cat === 'Distributed Systems') return Network;
  if (cat === 'DevOps') return GitBranch;
  if (cat === 'Security') return ShieldCheck;
  if (cat === 'Tutorial') return BookOpen;
  return Cpu;
};

const getCategoryTelemetryTag = (cat: string) => {
  if (cat === 'Engineering') return 'Kernel cgroups v2';
  if (cat === 'Distributed Systems') return 'Kafka • Redis ZSET';
  if (cat === 'DevOps') return 'Traefik v3 • 1.8ms TTFB';
  if (cat === 'Security') return 'WAF • TLS 1.3 ALPN';
  if (cat === 'Tutorial') return 'Headless Architecture';
  return 'Cloud-Native Edge';
};

// -------------------------------------------------------------
// CMS Pages Blueprint Archetypes & Color Mapping
// -------------------------------------------------------------
const getPageArchetype = (path: string, layout: string) => {
  const p = (path || '').toLowerCase();
  const l = (layout || '').toLowerCase();
  if (p === '/' || l.includes('hero') || l.includes('landing') || l.includes('beranda')) return 'landing';
  if (p === '/about' || l.includes('profile') || l.includes('bio') || l.includes('tentang')) return 'about';
  if (p === '/services' || l.includes('service') || l.includes('catalog') || l.includes('solution') || l.includes('layanan')) return 'services';
  if (p === '/contact' || l.includes('form') || l.includes('inquiry') || l.includes('kontak')) return 'contact';
  if (p.includes('privacy') || p.includes('terms') || l.includes('legal') || l.includes('compliance') || l.includes('privasi')) return 'legal';
  return 'default';
};

const getPageLayoutColor = (path: string, layout: string) => {
  const arc = getPageArchetype(path, layout);
  if (arc === 'landing') return 'blue';
  if (arc === 'about') return 'indigo';
  if (arc === 'services') return 'emerald';
  if (arc === 'contact') return 'amber';
  if (arc === 'legal') return 'slate';
  return 'blue';
};

// -------------------------------------------------------------
// Reader Navigation State
// -------------------------------------------------------------
const openArticleReader = (art: ContentArticle) => {
  activeArticleForReader.value = art;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const closeArticleReader = () => {
  activeArticleForReader.value = null;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const currentArticleIndex = computed(() => {
  if (!activeArticleForReader.value) return -1;
  return articles.value.findIndex(a => a.id === activeArticleForReader.value?.id);
});

interface ContentBlock {
  type: 'heading2' | 'heading3' | 'code' | 'paragraph';
  text: string;
  codeLang?: string;
}

const parsedArticleBlocks = computed<ContentBlock[]>(() => {
  if (!activeArticleForReader.value?.content) {
    return [
      {
        type: 'paragraph',
        text: activeArticleForReader.value?.excerpt || 'Belum ada konten teks untuk artikel ini.'
      }
    ];
  }
  const lines = activeArticleForReader.value.content.split('\n');
  const blocks: ContentBlock[] = [];
  let inCode = false;
  let codeBuffer: string[] = [];
  let codeLang = '';
  let pBuffer: string[] = [];

  const flushParagraph = () => {
    if (pBuffer.length > 0) {
      const joined = pBuffer.join('\n').trim();
      if (joined) {
        blocks.push({ type: 'paragraph', text: joined });
      }
      pBuffer = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (line.startsWith('```')) {
      if (inCode) {
        blocks.push({ type: 'code', text: codeBuffer.join('\n'), codeLang });
        codeBuffer = [];
        inCode = false;
      } else {
        flushParagraph();
        inCode = true;
        codeLang = line.replace('```', '').trim() || 'code';
      }
      continue;
    }
    if (inCode) {
      codeBuffer.push(rawLine);
      continue;
    }
    if (line.startsWith('### ')) {
      flushParagraph();
      blocks.push({ type: 'heading3', text: line.replace('### ', '').trim() });
    } else if (line.startsWith('## ')) {
      flushParagraph();
      blocks.push({ type: 'heading2', text: line.replace('## ', '').trim() });
    } else if (line.trim() === '') {
      flushParagraph();
    } else {
      pBuffer.push(line);
    }
  }
  flushParagraph();
  if (inCode && codeBuffer.length > 0) {
    blocks.push({ type: 'code', text: codeBuffer.join('\n'), codeLang });
  }
  return blocks;
});

const prevArticle = computed(() => {
  if (currentArticleIndex.value <= 0) return null;
  return articles.value[currentArticleIndex.value - 1];
});

const nextArticle = computed(() => {
  if (currentArticleIndex.value === -1 || currentArticleIndex.value >= articles.value.length - 1) return null;
  return articles.value[currentArticleIndex.value + 1];
});

// -------------------------------------------------------------
// Content Editor Modal State (Universal for Articles & Pages)
// -------------------------------------------------------------
const isEditorModalOpen = ref(false);
const editorContentType = ref<'article' | 'page'>('article');
const editingId = ref<string | null>(null);
const editorActiveTab = ref<'form' | 'preview' | 'seo'>('form');

// Form Fields
const formTitle = ref('');
const formSlug = ref('');
const formPath = ref('/');
const formContainerId = ref('');
const editingSiteNameHint = ref('');
const formCategory = ref('Engineering');
const formAuthor = ref('Rizal Pratama');
const formStatus = ref<'published' | 'draft'>('published');
const formExcerpt = ref('');
const formTags = ref('');
const formTemplateLayout = ref('standard-prose');
const formIsInNavbar = ref(false);
const formIsInFooter = ref(false);
const formMetaTitle = ref('');
const formMetaDesc = ref('');
const formContent = ref('');
const markdownTextareaRef = ref<HTMLTextAreaElement | null>(null);

const targetContainerOptions = computed<ContainerSite[]>(() => {
  const baseList: ContainerSite[] =
    containers.value.length > 0
      ? containers.value
      : [activeContainer.value || defaultFallbackContainer];

  if (
    formContainerId.value &&
    !baseList.some(c => c.id === formContainerId.value)
  ) {
    return [
      ...baseList,
      {
        ...(activeContainer.value || defaultFallbackContainer),
        id: formContainerId.value,
        name: editingSiteNameHint.value || 'Kontainer Situs Terkait',
        subdomain: editingSiteNameHint.value || 'site.stackbyte.id'
      }
    ];
  }
  return baseList;
});

watch(
  [isEditorModalOpen, targetContainerOptions],
  ([open, opts]) => {
    if (!open || opts.length === 0) return;
    if (!formContainerId.value || !opts.some(c => c.id === formContainerId.value)) {
      formContainerId.value = opts[0].id;
    }
  },
  { immediate: true }
);

const wordCount = computed(() => {
  if (!formContent.value) return 0;
  return formContent.value.trim().split(/\s+/).filter(Boolean).length;
});

const estimatedReadTime = computed(() => {
  return Math.max(1, Math.ceil(wordCount.value / 200));
});

const insertMarkdown = (prefix: string, suffix = '') => {
  const textarea = markdownTextareaRef.value;
  const current = formContent.value || '';
  if (!textarea) {
    formContent.value = current + (current ? '\n' : '') + prefix + suffix;
    return;
  }
  const start = textarea.selectionStart ?? current.length;
  const end = textarea.selectionEnd ?? current.length;
  const selected = current.slice(start, end);
  const inserted = selected && suffix ? `${prefix}${selected}${suffix}` : `${prefix}${suffix}`;
  formContent.value = current.slice(0, start) + inserted + current.slice(end);
  nextTick(() => {
    textarea.focus();
    const caret = start + inserted.length;
    textarea.setSelectionRange(caret, caret);
  });
};

// Auto Slugify Helper
const slugify = (text: string) => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
};

const handleTitleInput = () => {
  if (!editingId.value) {
    const slug = slugify(formTitle.value);
    if (editorContentType.value === 'article') {
      formSlug.value = slug;
    } else {
      formPath.value = slug ? `/${slug}` : '/';
    }
  }
};

const openCreateArticleModal = () => {
  editorContentType.value = 'article';
  editorActiveTab.value = 'form';
  editingId.value = null;
  editingSiteNameHint.value = '';
  formTitle.value = '';
  formSlug.value = '';
  formContainerId.value = targetContainerOptions.value[0]?.id || defaultFallbackContainer.id;
  formCategory.value = 'Engineering';
  formAuthor.value = 'Rizal Pratama';
  formStatus.value = 'published';
  formExcerpt.value = '';
  formTags.value = 'Stack, Aether Core, Edge';
  formMetaTitle.value = '';
  formMetaDesc.value = '';
  formContent.value = `## Pengantar Artikel\n\nTulis konten artikel teknis Anda di sini menggunakan format Markdown yang bersih dan terstruktur.\n\n### Sub-topik Utama\n\nPenjelasan detail arsitektur, implementasi kode, atau panduan konfigurasi sistem.`;
  isEditorModalOpen.value = true;
};

const openEditArticleModal = (art: ContentArticle) => {
  editorContentType.value = 'article';
  editorActiveTab.value = 'form';
  editingId.value = art.id;
  editingSiteNameHint.value = art.siteName || '';
  formTitle.value = art.title;
  formSlug.value = art.slug;
  formContainerId.value = art.containerId || targetContainerOptions.value[0]?.id || '';
  formCategory.value = art.category;
  formAuthor.value = art.author;
  formStatus.value = art.status;
  formExcerpt.value = art.excerpt || '';
  formTags.value = art.tags ? art.tags.join(', ') : 'Stack, Aether Core, Edge';
  formMetaTitle.value = art.metaTitle || art.title;
  formMetaDesc.value = art.metaDesc || (art.excerpt || '');
  formContent.value = art.content || `## ${art.title}\n\nKonten artikel disunting melalui Stack Content Studio.`;
  isEditorModalOpen.value = true;
};

const openCreatePageModal = () => {
  editorContentType.value = 'page';
  editorActiveTab.value = 'form';
  editingId.value = null;
  editingSiteNameHint.value = '';
  formTitle.value = '';
  formPath.value = '/';
  formContainerId.value = targetContainerOptions.value[0]?.id || defaultFallbackContainer.id;
  formTemplateLayout.value = 'standard-prose';
  formStatus.value = 'published';
  formIsInNavbar.value = true;
  formIsInFooter.value = true;
  formMetaTitle.value = '';
  formMetaDesc.value = '';
  formContent.value = `# Halaman Baru\n\nKonten halaman statis website Anda. Di-render dengan kecepatan instan via Nginx Alpine & Traefik v3.`;
  isEditorModalOpen.value = true;
};

const openEditPageModal = (page: CmsPage) => {
  editorContentType.value = 'page';
  editorActiveTab.value = 'form';
  editingId.value = page.id;
  editingSiteNameHint.value = page.siteName || '';
  formTitle.value = page.title;
  formPath.value = page.path;
  formContainerId.value = page.containerId || targetContainerOptions.value[0]?.id || '';
  formTemplateLayout.value = page.templateLayout;
  formStatus.value = page.status;
  formIsInNavbar.value = page.isInNavbar;
  formIsInFooter.value = page.isInFooter;
  formMetaTitle.value = page.metaTitle || page.title;
  formMetaDesc.value = page.metaDesc || '';
  formContent.value = page.content || `# ${page.title}\n\nIsi konten halaman statis website.`;
  isEditorModalOpen.value = true;
};

const closeEditorModal = () => {
  isEditorModalOpen.value = false;
  editingId.value = null;
  editingSiteNameHint.value = '';
};

const handleSaveContent = () => {
  if (!formTitle.value.trim()) {
    alert('Judul konten wajib diisi.');
    return;
  }

  const selectedSite = targetContainerOptions.value.find(c => c.id === formContainerId.value);
  const siteName = selectedSite
    ? (selectedSite.customDomain || selectedSite.subdomain)
    : (activeContainer.value?.subdomain || 'site.stackbyte.id');

  if (editorContentType.value === 'article') {
    const finalSlug = formSlug.value.trim() || slugify(formTitle.value);
    const tagArray = formTags.value
      .split(',')
      .map(t => t.trim())
      .filter(t => Boolean(t));

    const articlePayload: ContentArticle = {
      id: editingId.value || `art-${Date.now()}`,
      title: formTitle.value.trim(),
      slug: finalSlug,
      siteName,
      containerId: formContainerId.value,
      category: formCategory.value,
      author: formAuthor.value.trim() || 'Rizal Pratama',
      views: editingId.value ? (articles.value.find(a => a.id === editingId.value)?.views || 100) : 0,
      status: formStatus.value,
      publishedAt: editingId.value
        ? (articles.value.find(a => a.id === editingId.value)?.publishedAt || 'Baru Saja')
        : 'Baru Saja',
      excerpt: formExcerpt.value.trim() || formTitle.value.trim(),
      tags: tagArray,
      metaTitle: formMetaTitle.value.trim() || formTitle.value.trim(),
      metaDesc: formMetaDesc.value.trim() || formExcerpt.value.trim(),
      content: formContent.value
    };

    saveArticle(articlePayload);

    // If currently reading this article, update the active reader state
    if (activeArticleForReader.value && activeArticleForReader.value.id === articlePayload.id) {
      activeArticleForReader.value = { ...articlePayload };
    }
  } else {
    let finalPath = formPath.value.trim();
    if (!finalPath.startsWith('/')) finalPath = `/${finalPath}`;

    const pagePayload: CmsPage = {
      id: editingId.value || `page-${Date.now()}`,
      title: formTitle.value.trim(),
      path: finalPath,
      siteName,
      containerId: formContainerId.value,
      templateLayout: formTemplateLayout.value,
      status: formStatus.value,
      updatedAt: 'Baru Saja',
      isInNavbar: formIsInNavbar.value,
      isInFooter: formIsInFooter.value,
      metaTitle: formMetaTitle.value.trim() || formTitle.value.trim(),
      metaDesc: formMetaDesc.value.trim(),
      content: formContent.value
    };

    saveCmsPage(pagePayload);
  }

  closeEditorModal();
};

const handleDropdownOutsideClick = (e: MouseEvent) => {
  const target = e.target as HTMLElement;
  if (!target.closest('.custom-filter-dropdown-wrap')) {
    isCategoryDropdownOpen.value = false;
    isLayoutDropdownOpen.value = false;
    isStatusDropdownOpen.value = false;
  }
};

const handleGlobalKeydown = (e: KeyboardEvent) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (activeArticleForReader.value) {
      activeArticleForReader.value = null;
    }
    setTimeout(() => {
      searchInputRef.value?.focus();
    }, 50);
  } else if (e.key === 'Escape') {
    if (isEditorModalOpen.value) {
      closeEditorModal();
    } else if (activeArticleForReader.value) {
      closeArticleReader();
    }
  }
};

onMounted(() => {
  document.addEventListener('click', handleDropdownOutsideClick);
  window.addEventListener('keydown', handleGlobalKeydown);
});

onUnmounted(() => {
  document.removeEventListener('click', handleDropdownOutsideClick);
  window.removeEventListener('keydown', handleGlobalKeydown);
});
</script>

<template>
  <section class="fade-in-section">
    <!-- ============================================================= -->
    <!-- 1. DEDICATED ARTICLE READER VIEW (DISTRACTION-FREE EDITORIAL) -->
    <!-- ============================================================= -->
    <div v-if="activeArticleForReader" class="article-reader-page">
      <!-- Reader Header Bar -->
      <div class="reader-header-nav-bar">
        <button class="btn-reader-back" @click="closeArticleReader()">
          <ArrowLeft :size="15" />
          <span>Kembali ke Studio Konten</span>
        </button>

        <div class="reader-header-nav-actions">
          <button
            class="btn-reader-action-secondary"
            @click="copyToClipboard(getArticleLiveUrl(activeArticleForReader), activeArticleForReader.id)"
            :title="copiedSubdomain === activeArticleForReader.id ? 'Tersalin!' : 'Salin URL Live'"
          >
            <Check v-if="copiedSubdomain === activeArticleForReader.id" :size="13" class="text-green" />
            <Copy v-else :size="13" />
            <span>{{ copiedSubdomain === activeArticleForReader.id ? 'URL Tersalin' : 'Salin URL' }}</span>
          </button>

          <a
            :href="getArticleLiveUrl(activeArticleForReader)"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-reader-action-secondary"
            title="Buka Halaman Live di Tab Baru"
          >
            <ExternalLink :size="13" />
            <span>Buka Tab Baru</span>
          </a>

          <button
            class="btn-reader-action-primary"
            @click="openEditArticleModal(activeArticleForReader)"
          >
            <Edit3 :size="13" />
            <span>Edit Artikel Ini</span>
          </button>
        </div>
      </div>

      <!-- Hero Header Editorial (Eye-Catching Obsidian & Ambient Glow Canvas) -->
      <div class="reader-editorial-hero">
        <div class="reader-hero-watermark">
          <BookOpen :size="96" />
        </div>
        <div class="reader-hero-inner">
          <div class="reader-hero-badges">
            <span class="editorial-cat-chip">
              {{ activeArticleForReader.category.toUpperCase() }}
            </span>
            <span class="cover-read-time">
              <Clock :size="12" />
              <span>{{ getReadTime(activeArticleForReader.title) }}</span>
            </span>
            <span class="art-status-chip" :class="activeArticleForReader.status === 'published' ? 'chip-live' : 'chip-draft'">
              <span class="pulse-mini-dot"></span>
              <span>{{ activeArticleForReader.status === 'published' ? 'Published (Live Edge CDN)' : 'Draft (WIP)' }}</span>
            </span>
          </div>

          <h1 class="reader-page-title">{{ activeArticleForReader.title }}</h1>

          <p v-if="activeArticleForReader.excerpt" class="reader-hero-lead">
            {{ activeArticleForReader.excerpt }}
          </p>

          <div class="reader-hero-meta-row">
            <div class="reader-author-profile">
              <div class="author-avatar-large">RP</div>
              <div class="author-info-group">
                <div class="author-primary-name">
                  <span>{{ activeArticleForReader.author }}</span>
                  <CheckCircle2 :size="14" style="color: #38bdf8;" />
                </div>
                <div class="author-secondary-sub">
                  <span>{{ activeArticleForReader.publishedAt }}</span>
                  <span class="sub-sep">•</span>
                  <span>{{ activeArticleForReader.siteName }}</span>
                </div>
              </div>
            </div>

            <div class="reader-hero-metrics-strip">
              <div class="hero-metric-item hero-metric-blue">
                <Eye :size="14" style="color: #38bdf8;" />
                <span class="metric-num">{{ activeArticleForReader.views.toLocaleString('id-ID') }}</span>
                <span class="metric-label">Redis Views</span>
              </div>
              <div class="hero-metric-item hero-metric-emerald">
                <Zap :size="14" style="color: #34d399;" />
                <span class="metric-num">1.8ms</span>
                <span class="metric-label">TTFB Traefik</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Reader Layout: 2 Columns -->
      <div class="reader-layout-grid">
        <!-- Content Column (Left, 72%) -->
        <article class="reader-main-content">
          <!-- Edge URL Callout -->
          <div class="reader-edge-callout">
            <div class="callout-left-lead">
              <div class="callout-icon-box">
                <Lock :size="16" />
              </div>
              <div class="callout-text-box">
                <div class="callout-top-meta">
                  <span class="callout-title">Edge Ingress Active (TLS v1.3)</span>
                  <span class="callout-proto-badge">HTTPS / HTTP/3 QUIC</span>
                </div>
                <a :href="getArticleLiveUrl(activeArticleForReader)" target="_blank" rel="noopener noreferrer" class="callout-url">
                  {{ getArticleLiveUrl(activeArticleForReader) }}
                </a>
              </div>
            </div>
            <div class="callout-action-buttons">
              <button
                class="btn-copy-callout"
                @click="copyToClipboard(getArticleLiveUrl(activeArticleForReader), activeArticleForReader.id)"
                :title="copiedSubdomain === activeArticleForReader.id ? 'Tersalin!' : 'Salin URL'"
              >
                <Check v-if="copiedSubdomain === activeArticleForReader.id" :size="13" class="text-green" />
                <Copy v-else :size="13" />
                <span>{{ copiedSubdomain === activeArticleForReader.id ? 'Tersalin' : 'Salin' }}</span>
              </button>
              <a
                :href="getArticleLiveUrl(activeArticleForReader)"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-open-callout"
                title="Buka Halaman Live di Tab Baru"
              >
                <ExternalLink :size="13" />
              </a>
            </div>
          </div>

          <!-- Editorial Body -->
          <div class="reader-prose-body">
            <div class="reader-markdown-render">
              <p v-if="activeArticleForReader.excerpt" class="reader-lead-paragraph">
                {{ activeArticleForReader.excerpt }}
              </p>

              <template v-for="(block, idx) in parsedArticleBlocks" :key="idx">
                <h2 v-if="block.type === 'heading2'">
                  <span class="section-num-badge">{{ String(idx + 1).padStart(2, '0') }}</span>
                  <span>{{ block.text }}</span>
                </h2>

                <h3 v-else-if="block.type === 'heading3'">
                  {{ block.text }}
                </h3>

                <div v-else-if="block.type === 'code'" class="reader-code-card">
                  <div class="code-card-header">
                    <div class="code-header-left">
                      <div class="code-window-dots">
                        <span class="code-dot red"></span>
                        <span class="code-dot yellow"></span>
                        <span class="code-dot green"></span>
                      </div>
                      <div class="code-file-tab">
                        <FileCode :size="13" class="code-file-icon" />
                        <span class="code-filename">{{ block.codeLang || 'snippet' }}</span>
                      </div>
                    </div>
                    <div class="code-header-right">
                      <span class="code-lang-badge">{{ (block.codeLang || 'CODE').toUpperCase() }}</span>
                      <button
                        class="btn-code-copy"
                        :class="{ copied: copiedSubdomain === 'code_' + idx }"
                        @click="copyToClipboard(block.text, 'code_' + idx)"
                        title="Salin kode cuplikan"
                      >
                        <Check v-if="copiedSubdomain === 'code_' + idx" :size="12" class="text-green" />
                        <Copy v-else :size="12" />
                        <span>{{ copiedSubdomain === 'code_' + idx ? 'Tersalin!' : 'Salin Kode' }}</span>
                      </button>
                    </div>
                  </div>
                  <div class="code-editor-viewport">
                    <pre class="code-pre"><code>{{ block.text }}</code></pre>
                  </div>
                </div>

                <p v-else-if="block.type === 'paragraph'">
                  {{ block.text }}
                </p>
              </template>

              <!-- Tags Cloud -->
              <div v-if="activeArticleForReader.tags && activeArticleForReader.tags.length" class="reader-article-tags">
                <span class="tag-lead">Topik Terkait:</span>
                <span
                  v-for="tag in activeArticleForReader.tags"
                  :key="tag"
                  class="reader-tag-chip"
                >
                  #{{ tag }}
                </span>
              </div>
            </div>
          </div>

          <!-- Bottom Navigation Pagination -->
          <div class="reader-pagination-bar">
            <button
              v-if="prevArticle"
              class="btn-pagination-nav prev"
              @click="openArticleReader(prevArticle)"
            >
              <ArrowLeft :size="14" />
              <div class="nav-text">
                <span class="nav-dir">Artikel Sebelumnya</span>
                <span class="nav-title">{{ prevArticle.title }}</span>
              </div>
            </button>
            <div v-else class="pagination-spacer"></div>

            <button
              v-if="nextArticle"
              class="btn-pagination-nav next"
              @click="openArticleReader(nextArticle)"
            >
              <div class="nav-text">
                <span class="nav-dir">Artikel Selanjutnya</span>
                <span class="nav-title">{{ nextArticle.title }}</span>
              </div>
              <ChevronRight :size="14" />
            </button>
          </div>
        </article>

        <!-- Sidebar Inspector (Right, 28%) -->
        <aside class="reader-sidebar-inspector">
          <!-- Metadata Card -->
          <div class="inspector-card accent-card-blue">
            <div class="card-top-stripe blue"></div>
            <h4 class="inspector-title">
              <div class="inspector-title-icon blue"><Server :size="14" /></div>
              <span>Spesifikasi Deployment</span>
            </h4>
            <div class="inspector-specs-list">
              <div class="spec-row">
                <span class="spec-k">Target Kontainer</span>
                <span class="spec-v font-bold">{{ activeArticleForReader.siteName }}</span>
              </div>
              <div class="spec-row">
                <span class="spec-k">Container ID</span>
                <code class="spec-code">{{ activeArticleForReader.containerId || '-' }}</code>
              </div>
              <div class="spec-row">
                <span class="spec-k">Slug URL</span>
                <code class="spec-code">/{{ activeArticleForReader.slug }}</code>
              </div>
              <div class="spec-row">
                <span class="spec-k">Status Routing</span>
                <span class="spec-live-pill"><span class="pulse-mini-dot"></span> Active in Traefik</span>
              </div>
              <div class="spec-row">
                <span class="spec-k">Auto-SSL</span>
                <span class="spec-v text-emerald" style="font-size: 0.78rem; font-weight: 700;">Let's Encrypt TLS v1.3</span>
              </div>
              <div class="spec-row">
                <span class="spec-k">Tanggal Rilis</span>
                <span class="spec-v">{{ activeArticleForReader.publishedAt }}</span>
              </div>
            </div>
          </div>

          <!-- Telemetry Metric Card (4 Mini Tactile Tiles with Colored Watermarks) -->
          <div class="inspector-card accent-card-emerald">
            <div class="card-top-stripe emerald"></div>
            <h4 class="inspector-title">
              <div class="inspector-title-icon emerald"><Activity :size="14" /></div>
              <span>Metrik Edge Real-Time</span>
            </h4>
            <div class="telemetry-compact-grid">
              <div class="tc-metric tc-accent-blue">
                <div class="tc-watermark blue"><Eye :size="28" /></div>
                <span class="tc-val">{{ activeArticleForReader.views.toLocaleString('id-ID') }}</span>
                <span class="tc-lbl">Redis Views</span>
              </div>
              <div class="tc-metric tc-accent-emerald">
                <div class="tc-watermark emerald"><Zap :size="28" /></div>
                <span class="tc-val text-green">1.8 ms</span>
                <span class="tc-lbl">Edge TTFB</span>
              </div>
              <div class="tc-metric tc-accent-sky">
                <div class="tc-watermark sky"><Sparkles :size="28" /></div>
                <span class="tc-val text-blue">99.4%</span>
                <span class="tc-lbl">Cache Hit</span>
              </div>
              <div class="tc-metric tc-accent-purple">
                <div class="tc-watermark purple"><Cpu :size="28" /></div>
                <span class="tc-val text-purple">0.5 vCPU</span>
                <span class="tc-lbl">cgroups v2</span>
              </div>
            </div>
          </div>

          <!-- Quick Action Launchpad -->
          <div class="inspector-card action-launchpad-card">
            <a
              :href="getArticleLiveUrl(activeArticleForReader)"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-sidebar-cta primary"
            >
              <ExternalLink :size="14" />
              <span>Buka Halaman Live</span>
            </a>
            <button
              type="button"
              class="btn-sidebar-cta secondary"
              @click="openEditArticleModal(activeArticleForReader)"
            >
              <Edit3 :size="14" />
              <span>Sunting Dokumen Ini</span>
            </button>
          </div>
        </aside>
      </div>
    </div>

    <!-- ============================================================= -->
    <!-- 2. DEFAULT VIEW: DUAL-CONTENT ENGINE (ARTICLES & CMS PAGES)   -->
    <!-- ============================================================= -->
    <div v-else>
      <!-- Header Baris 1: Judul Modul & Tombol Aksi Tambah -->
      <div class="content-studio-header-row">
        <div>
          <h1 class="page-title">Artikel & Halaman CMS</h1>
          <p class="page-desc">
            Pusat manajemen konten enterprise: publikasikan artikel editorial berkala dan kelola halaman website tenant Anda.
          </p>
        </div>

        <div class="content-studio-actions">
          <button
            v-if="activeContentTab === 'articles'"
            class="btn-top-create"
            @click="openCreateArticleModal()"
          >
            <Plus :size="15" />
            <span>Tulis Artikel Baru</span>
          </button>
          <button
            v-else
            class="btn-top-create"
            @click="openCreatePageModal()"
          >
            <Plus :size="15" />
            <span>Tambah Halaman Baru</span>
          </button>
        </div>
      </div>

      <!-- Segmented Tab Nav: Artikel & Blog vs Halaman Web -->
      <div class="content-tab-navigation-bar">
        <div class="segmented-tab-group">
          <button
            class="btn-segmented-tab"
            :class="{ active: activeContentTab === 'articles' }"
            @click="activeContentTab = 'articles'"
          >
            <BookOpen :size="14" />
            <span>Artikel & Blog</span>
            <span class="tab-count-badge">{{ articles.length }}</span>
          </button>
          <button
            class="btn-segmented-tab"
            :class="{ active: activeContentTab === 'pages' }"
            @click="activeContentTab = 'pages'"
          >
            <Layers :size="14" />
            <span>Halaman Web (Pages)</span>
            <span class="tab-count-badge">{{ cmsPages.length }}</span>
          </button>
        </div>
      </div>

      <!-- 4 Telemetry Cards (Adaptive per Tab) -->
      <div v-if="activeContentTab === 'articles'" class="stats-overview-grid">
        <div class="telemetry-card">
          <div class="telemetry-top">
            <span class="telemetry-label">TOTAL ARTIKEL</span>
            <div class="telemetry-glyph"><FileText :size="18" /></div>
          </div>
          <div class="telemetry-val">{{ articles.length }} <span class="telemetry-denom">Artikel</span></div>
          <div class="slot-segments">
            <span class="slot-segment" :class="{ filled: articles.length > 0 }"></span>
            <span class="slot-segment" :class="{ filled: articles.length > 2 }"></span>
            <span class="slot-segment" :class="{ filled: articles.length > 5 }"></span>
            <span class="slot-segment" :class="{ filled: articles.length > 10 }"></span>
          </div>
          <div class="telemetry-sub"><span class="dot-lead live"></span><span>8,450 kata terindeks di Edge CDN</span></div>
        </div>

        <div class="telemetry-card">
          <div class="telemetry-top">
            <span class="telemetry-label">TERPUBLIKASI (LIVE)</span>
            <div class="telemetry-glyph"><Check :size="18" /></div>
          </div>
          <div class="telemetry-val">{{ articles.filter(a => a.status === 'published').length }} <span class="badge-mono active">Live CDN</span></div>
          <div class="security-meter-track">
            <div class="security-meter-fill" :style="{ width: articles.length ? `${(articles.filter(a => a.status === 'published').length / articles.length) * 100}%` : '100%' }"></div>
          </div>
          <div class="telemetry-sub"><span class="dot-lead live"></span><span>Lighthouse 100/100 SEO ready</span></div>
        </div>

        <div class="telemetry-card">
          <div class="telemetry-top">
            <span class="telemetry-label">DRAFT PENULISAN</span>
            <div class="telemetry-glyph"><Edit3 :size="18" /></div>
          </div>
          <div class="telemetry-val">{{ articles.filter(a => a.status === 'draft').length }} <span class="badge-mono">WIP</span></div>
          <div class="ingress-mesh-track">
            <span class="ingress-node" :class="{ active: articles.some(a => a.status === 'draft') }"></span>
            <span class="ingress-node"></span>
            <span class="ingress-node"></span>
            <span class="ingress-node"></span>
          </div>
          <div class="telemetry-sub"><span class="dot-lead idle"></span><span>Belum dipublikasikan ke publik</span></div>
        </div>

        <div class="telemetry-card">
          <div class="telemetry-top">
            <span class="telemetry-label">TOTAL PEMBACA (VIEWS)</span>
            <div class="telemetry-glyph"><Activity :size="18" /></div>
          </div>
          <div class="telemetry-val">
            {{ articles.reduce((acc, a) => acc + a.views, 0).toLocaleString('id-ID') }}
            <span v-if="articles.reduce((acc, a) => acc + a.views, 0) > 0" class="badge-mono active">+24%</span>
            <span v-else class="badge-mono">0%</span>
          </div>
          <div class="sparkline-histogram">
            <span class="spark-bar" style="height: 30%"></span>
            <span class="spark-bar" style="height: 50%"></span>
            <span class="spark-bar" style="height: 35%"></span>
            <span class="spark-bar" style="height: 70%"></span>
            <span class="spark-bar" style="height: 55%"></span>
            <span class="spark-bar" style="height: 80%"></span>
            <span class="spark-bar active" :style="{ height: articles.reduce((acc, a) => acc + a.views, 0) > 0 ? '100%' : '30%' }"></span>
          </div>
          <div class="telemetry-sub"><span class="dot-lead live"></span><span>Dihitung non-blocking via Redis ZSET</span></div>
        </div>
      </div>

      <div v-else class="stats-overview-grid">
        <div class="telemetry-card">
          <div class="telemetry-top">
            <span class="telemetry-label">TOTAL HALAMAN WEB</span>
            <div class="telemetry-glyph"><Layers :size="18" /></div>
          </div>
          <div class="telemetry-val">{{ cmsPages.length }} <span class="telemetry-denom">Halaman</span></div>
          <div class="slot-segments">
            <span class="slot-segment" :class="{ filled: cmsPages.length > 0 }"></span>
            <span class="slot-segment" :class="{ filled: cmsPages.length > 2 }"></span>
            <span class="slot-segment" :class="{ filled: cmsPages.length > 4 }"></span>
          </div>
          <div class="telemetry-sub"><span class="dot-lead live"></span><span>Rute web terisolasi di Nginx tenant</span></div>
        </div>

        <div class="telemetry-card">
          <div class="telemetry-top">
            <span class="telemetry-label">HALAMAN LIVE</span>
            <div class="telemetry-glyph"><Check :size="18" /></div>
          </div>
          <div class="telemetry-val">{{ cmsPages.filter(p => p.status === 'published').length }} <span class="badge-mono active">Live Route</span></div>
          <div class="security-meter-track">
            <div class="security-meter-fill" :style="{ width: cmsPages.length ? `${(cmsPages.filter(p => p.status === 'published').length / cmsPages.length) * 100}%` : '100%' }"></div>
          </div>
          <div class="telemetry-sub"><span class="dot-lead live"></span><span>Tersedia untuk traffic publik</span></div>
        </div>

        <div class="telemetry-card">
          <div class="telemetry-top">
            <span class="telemetry-label">NAVBAR MENU UTAMA</span>
            <div class="telemetry-glyph"><Compass :size="18" /></div>
          </div>
          <div class="telemetry-val">{{ cmsPages.filter(p => p.isInNavbar).length }} <span class="badge-mono active">Header Nav</span></div>
          <div class="ingress-mesh-track">
            <span class="ingress-node active"></span>
            <span class="ingress-node active"></span>
            <span class="ingress-node" :class="{ active: cmsPages.filter(p => p.isInNavbar).length > 2 }"></span>
            <span class="ingress-node" :class="{ active: cmsPages.filter(p => p.isInNavbar).length > 3 }"></span>
          </div>
          <div class="telemetry-sub"><span class="dot-lead live"></span><span>Tautkan otomatis pada navbar website</span></div>
        </div>

        <div class="telemetry-card">
          <div class="telemetry-top">
            <span class="telemetry-label">FOOTER LINKS</span>
            <div class="telemetry-glyph"><Globe :size="18" /></div>
          </div>
          <div class="telemetry-val">{{ cmsPages.filter(p => p.isInFooter).length }} <span class="badge-mono active">Footer Nav</span></div>
          <div class="ingress-mesh-track">
            <span class="ingress-node active"></span>
            <span class="ingress-node active"></span>
            <span class="ingress-node" :class="{ active: cmsPages.filter(p => p.isInFooter).length > 2 }"></span>
            <span class="ingress-node" :class="{ active: cmsPages.filter(p => p.isInFooter).length > 3 }"></span>
          </div>
          <div class="telemetry-sub"><span class="dot-lead live"></span><span>Kebijakan, kontak, dan tautan sekunder</span></div>
        </div>
      </div>

      <!-- Toolbar Filters & View Switcher -->
      <div class="editorial-toolbar">
        <!-- Search Input -->
        <div class="articles-search-bar">
          <Search :size="15" class="articles-search-icon" />
          <input
            ref="searchInputRef"
            v-model="searchQuery"
            type="text"
            :placeholder="activeContentTab === 'articles' ? 'Cari judul artikel, slug, kategori, penulis...' : 'Cari judul halaman, URL path, template layout...'"
            class="articles-search-input"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="articles-search-clear"
            @click="searchQuery = ''; searchInputRef?.focus()"
            title="Hapus pencarian"
          >
            <X :size="13" />
          </button>
          <kbd class="articles-search-shortcut" @click="searchInputRef?.focus()">⌘K</kbd>
        </div>

        <div class="toolbar-controls-right">
          <!-- Dropdown Kategori (Tab Artikel) -->
          <div v-if="activeContentTab === 'articles'" class="custom-filter-dropdown-wrap">
            <button
              type="button"
              class="custom-filter-trigger-btn"
              @click.stop="isCategoryDropdownOpen = !isCategoryDropdownOpen; isStatusDropdownOpen = false"
              title="Filter Kategori"
            >
              <span>{{ categoryOptions.find(o => o.value === selectedCategory)?.label || 'Semua Kategori' }}</span>
              <ChevronDown :size="13" class="filter-chevron" :class="{ 'rotate-180': isCategoryDropdownOpen }" />
            </button>
            <div v-if="isCategoryDropdownOpen" class="custom-filter-dropdown-menu">
              <button
                v-for="opt in categoryOptions"
                :key="opt.value"
                type="button"
                class="custom-filter-dropdown-item"
                :class="{ active: selectedCategory === opt.value }"
                @click="selectedCategory = opt.value; isCategoryDropdownOpen = false"
              >
                <span>{{ opt.label }}</span>
                <Check v-if="selectedCategory === opt.value" :size="13" class="dropdown-check-icon" />
              </button>
            </div>
          </div>

          <!-- Dropdown Template Layout (Tab Halaman Statis) -->
          <div v-else class="custom-filter-dropdown-wrap">
            <button
              type="button"
              class="custom-filter-trigger-btn"
              @click.stop="isLayoutDropdownOpen = !isLayoutDropdownOpen; isStatusDropdownOpen = false"
              title="Filter Template Layout"
            >
              <span>{{ layoutOptions.find(o => o.value === selectedLayout)?.label || 'Semua Template' }}</span>
              <ChevronDown :size="13" class="filter-chevron" :class="{ 'rotate-180': isLayoutDropdownOpen }" />
            </button>
            <div v-if="isLayoutDropdownOpen" class="custom-filter-dropdown-menu">
              <button
                v-for="opt in layoutOptions"
                :key="opt.value"
                type="button"
                class="custom-filter-dropdown-item"
                :class="{ active: selectedLayout === opt.value }"
                @click="selectedLayout = opt.value; isLayoutDropdownOpen = false"
              >
                <span>{{ opt.label }}</span>
                <Check v-if="selectedLayout === opt.value" :size="13" class="dropdown-check-icon" />
              </button>
            </div>
          </div>

          <!-- Dropdown Status (Published vs Draft) -->
          <div class="custom-filter-dropdown-wrap">
            <button
              type="button"
              class="custom-filter-trigger-btn"
              @click.stop="isStatusDropdownOpen = !isStatusDropdownOpen; isCategoryDropdownOpen = false; isLayoutDropdownOpen = false"
              title="Filter Status"
            >
              <span>{{ statusOptions.find(o => o.value === selectedStatus)?.label || 'Semua Status' }}</span>
              <ChevronDown :size="13" class="filter-chevron" :class="{ 'rotate-180': isStatusDropdownOpen }" />
            </button>
            <div v-if="isStatusDropdownOpen" class="custom-filter-dropdown-menu">
              <button
                v-for="opt in statusOptions"
                :key="opt.value"
                type="button"
                class="custom-filter-dropdown-item"
                :class="{ active: selectedStatus === opt.value }"
                @click="selectedStatus = opt.value; isStatusDropdownOpen = false"
              >
                <span>{{ opt.label }}</span>
                <Check v-if="selectedStatus === opt.value" :size="13" class="dropdown-check-icon" />
              </button>
            </div>
          </div>

          <!-- View Mode Toggle -->
          <div class="view-mode-toggle">
            <button
              class="btn-view-mode"
              :class="{ active: viewMode === 'grid' }"
              @click="viewMode = 'grid'"
              title="Tampilan Grid Kartu"
            >
              <LayoutGrid :size="14" />
            </button>
            <button
              class="btn-view-mode"
              :class="{ active: viewMode === 'table' }"
              @click="viewMode = 'table'"
              title="Tampilan Tabel Data"
            >
              <List :size="14" />
            </button>
          </div>
        </div>
      </div>

      <!-- ============================================================= -->
      <!-- TAB 1: ARTIKEL & BLOG DISPLAY                                 -->
      <!-- ============================================================= -->
      <div v-if="activeContentTab === 'articles'">
        <!-- Grid View: Editorial Clean Cards -->
        <div v-if="viewMode === 'grid'">
          <div class="editorial-card-grid">
            <div
              v-for="art in filteredArticles"
              :key="art.id"
              class="editorial-article-card"
              :class="getCategoryThemeClass(art.category)"
            >
              <!-- Card Top Editorial Cover: High-End Architectural Visual Composition -->
              <div
                class="art-card-editorial-cover"
                @click="openArticleReader(art)"
              >
                <!-- Subtle Ambient Grid Overlay -->
                <div class="cover-mesh-grid"></div>

                <!-- Watermark Background Tech Glyph -->
                <div class="cover-watermark-glyph">
                  <component :is="getCategoryIconComponent(art.category)" :size="88" />
                </div>

                <!-- Floating Top Meta Bar -->
                <div class="cover-top-meta-row">
                  <span class="editorial-cat-chip" :class="'pill-' + getCategoryBadgeColor(art.category)">
                    <span class="cat-dot"></span>
                    {{ art.category }}
                  </span>

                  <div class="cover-meta-badges">
                    <span class="cover-read-time">
                      <Clock :size="11" />
                      <span>{{ getReadTime(art.title) }}</span>
                    </span>
                    <span
                      class="art-status-chip"
                      :class="art.status === 'published' ? 'chip-live' : 'chip-draft'"
                    >
                      <span class="dot"></span>
                      {{ art.status === 'published' ? 'Live CDN' : 'Draft' }}
                    </span>
                  </div>
                </div>

                <!-- Centerpiece: Glassmorphic Technical Badge with Live Telemetry -->
                <div class="cover-center-stage">
                  <div class="glass-device-badge">
                    <component :is="getCategoryIconComponent(art.category)" :size="28" />
                  </div>
                  <div class="cover-telemetry-pill">
                    <span class="pulse-telemetry-dot"></span>
                    <span>{{ getCategoryTelemetryTag(art.category) }}</span>
                  </div>
                </div>

                <!-- Floating Bottom URL Slug Preview -->
                <div class="cover-bottom-path-preview">
                  <div class="path-preview-inner">
                    <Globe :size="11" class="text-blue-light" />
                    <span class="cover-site-text">{{ art.siteName }}</span>
                    <span class="cover-path-sep">/</span>
                    <span class="cover-slug-text">{{ art.slug }}</span>
                  </div>
                </div>
              </div>

              <!-- Card Body Content -->
              <div class="card-main-body">
                <div class="card-dateline-row">
                  <span class="date-item">
                    <Calendar :size="12" />
                    <span>{{ art.publishedAt }}</span>
                  </span>
                  <span class="dateline-sep">•</span>
                  <span class="read-item">
                    <Clock :size="12" />
                    <span>{{ getReadTime(art.title) }}</span>
                  </span>
                </div>

                <h3 class="editorial-card-title" @click="openArticleReader(art)">
                  {{ art.title }}
                </h3>

                <p class="editorial-card-excerpt">
                  {{ art.excerpt || 'Eksplorasi mendalam arsitektur cloud-native, isolasi cgroups v2, dan routing Traefik v3.' }}
                </p>

                <!-- Tags Row -->
                <div v-if="art.tags && art.tags.length" class="editorial-tags-row">
                  <span v-for="tag in art.tags.slice(0, 3)" :key="tag" class="tag-subtle-badge">
                    #{{ tag }}
                  </span>
                </div>

                <!-- Route & Container Bar -->
                <div class="card-route-strip">
                  <div class="route-strip-left">
                    <Server :size="12" />
                    <span class="route-domain-text">{{ art.siteName }}</span>
                  </div>
                  <code class="route-slug-code">/{{ art.slug }}</code>
                </div>
              </div>

              <!-- Card Footer: Author, Views & Action Buttons -->
              <div class="editorial-card-footer">
                <div class="art-author-row">
                  <div class="author-avatar-styled">
                    {{ art.author.split(' ').map(n => n[0]).join('').slice(0, 2) }}
                  </div>
                  <div class="author-details">
                    <span class="author-name">{{ art.author }}</span>
                    <span class="author-role-sub">Lead Platform Architect</span>
                  </div>
                </div>

                <div class="editorial-card-actions">
                  <div class="art-views-badge" title="Redis Atomic Views">
                    <Eye :size="12" class="text-blue" />
                    <span>{{ art.views.toLocaleString('id-ID') }}</span>
                  </div>

                  <button
                    class="btn-card-read-action"
                    @click="openArticleReader(art)"
                    title="Baca Artikel Lengkap"
                  >
                    <span>Baca</span>
                    <ArrowUpRight :size="13" />
                  </button>

                  <button
                    class="btn-card-icon-action"
                    @click="openEditArticleModal(art)"
                    title="Edit Artikel"
                  >
                    <Edit3 :size="13" />
                  </button>

                  <button
                    class="btn-card-icon-action"
                    @click="copyToClipboard(`https://${art.siteName}/${art.slug}`, art.id)"
                    :title="copiedSubdomain === art.id ? 'Tersalin!' : 'Salin URL Artikel'"
                  >
                    <Check v-if="copiedSubdomain === art.id" :size="13" class="text-green" />
                    <Copy v-else :size="13" />
                  </button>

                  <button
                    class="btn-card-icon-action btn-danger-action"
                    @click="deleteArticle(art)"
                    title="Hapus Artikel"
                  >
                    <Trash2 :size="13" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div v-if="filteredArticles.length === 0" class="empty-state-box">
            <FileText :size="38" class="empty-icon" />
            <h4>Belum ada artikel</h4>
            <p v-if="searchQuery">Tidak ditemukan artikel dengan kata kunci "{{ searchQuery }}".</p>
            <p v-else>Mulai publikasikan konten tulisan dan artikel blog pertama Anda.</p>
            <button v-if="!searchQuery" class="btn-top-create" style="margin-top: 14px;" @click="openCreateArticleModal()">
              <Plus :size="14" />
              <span>Tulis Artikel Baru</span>
            </button>
          </div>
        </div>

        <!-- Table View: Professional Ledger -->
        <div v-else class="articles-panel">
          <div class="table-responsive">
            <table class="ledger-table">
              <thead>
                <tr>
                  <th>JUDUL ARTIKEL & SLUG</th>
                  <th>TARGET SITUS</th>
                  <th>KATEGORI</th>
                  <th>STATUS</th>
                  <th>VIEWS (REDIS)</th>
                  <th>TANGGAL RILIS</th>
                  <th style="text-align: right">AKSI</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="art in filteredArticles" :key="art.id">
                  <td>
                    <div class="art-title-cell" @click="openArticleReader(art)" style="cursor: pointer;">
                      <div class="art-title-text">{{ art.title }}</div>
                      <div class="art-slug-box">
                        <code>/{{ art.slug }}</code>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="site-tag">{{ art.siteName }}</span>
                  </td>
                  <td>
                    <span class="editorial-cat-chip">{{ art.category }}</span>
                  </td>
                  <td>
                    <span class="art-status-chip" :class="art.status === 'published' ? 'chip-live' : 'chip-draft'">
                      <span class="dot"></span>
                      {{ art.status === 'published' ? 'Live' : 'Draft' }}
                    </span>
                  </td>
                  <td>
                    <div class="views-cell">
                      <Eye :size="12" class="view-icon" />
                      <span>{{ art.views.toLocaleString('id-ID') }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="date-cell">
                      <Calendar :size="12" />
                      <span>{{ art.publishedAt }}</span>
                    </div>
                  </td>
                  <td style="text-align: right">
                    <div class="row-actions">
                      <button class="btn-action-icon" @click="openArticleReader(art)" title="Baca Artikel">
                        <BookOpen :size="13" />
                      </button>
                      <button class="btn-action-icon" @click="openEditArticleModal(art)" title="Edit Artikel">
                        <Edit3 :size="13" />
                      </button>
                      <button class="btn-action-icon" @click="copyToClipboard(`https://${art.siteName}/${art.slug}`, art.id)" :title="copiedSubdomain === art.id ? 'Tersalin!' : 'Salin Tautan'">
                        <Check v-if="copiedSubdomain === art.id" :size="13" class="text-green" />
                        <Copy v-else :size="13" />
                      </button>
                      <button class="btn-action-icon danger" @click="deleteArticle(art)" title="Hapus Artikel">
                        <Trash2 :size="13" />
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="filteredArticles.length === 0">
                  <td colspan="7" style="text-align: center; padding: 48px 16px;">
                    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;">
                      <FileText :size="32" style="color: #94a3b8;" />
                      <h4 style="margin: 0; font-size: 15px; font-weight: 600; color: #1e293b;">Belum ada artikel</h4>
                      <p v-if="searchQuery" style="margin: 0; font-size: 13px; color: #64748b;">Tidak ditemukan artikel dengan kata kunci "{{ searchQuery }}".</p>
                      <p v-else style="margin: 0; font-size: 13px; color: #64748b;">Klik tombol di bawah untuk membuat artikel pertama Anda.</p>
                      <button v-if="!searchQuery" class="btn-top-create" style="margin-top: 10px;" @click="openCreateArticleModal()">
                        <Plus :size="13" />
                        <span>Tulis Artikel Baru</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- ============================================================= -->
      <!-- TAB 2: HALAMAN STATIS (CMS PAGES) DISPLAY                     -->
      <!-- ============================================================= -->
      <div v-else>
        <!-- Grid View: Architectural Blueprint Page Cards -->
        <div v-if="viewMode === 'grid'">
          <div class="cms-pages-grid">
            <div
              v-for="page in filteredPages"
              :key="page.id"
              class="cms-page-card"
            >
              <!-- Card Top: Interactive Mini-Browser Blueprint Window -->
              <div class="cms-page-window-mockup" @click="openEditPageModal(page)">
                <!-- Browser Chrome Top Bar -->
                <div class="browser-chrome-bar">
                  <div class="browser-traffic-lights">
                    <span class="traffic-dot dot-close"></span>
                    <span class="traffic-dot dot-minimize"></span>
                    <span class="traffic-dot dot-expand"></span>
                  </div>

                  <div class="browser-address-omnibox">
                    <Lock :size="9.5" class="ssl-shield-icon" />
                    <span class="address-origin">{{ page.siteName }}</span>
                    <span class="address-path">{{ page.path }}</span>
                  </div>

                  <div class="browser-status-wrapper">
                    <span
                      class="art-status-chip"
                      :class="page.status === 'published' ? 'chip-live' : 'chip-draft'"
                    >
                      <span class="dot"></span>
                      {{ page.status === 'published' ? 'Live Route' : 'Draft' }}
                    </span>
                  </div>
                </div>

                <!-- Browser Viewport Canvas with Blueprint Wireframe -->
                <div class="browser-viewport-canvas">
                  <div class="blueprint-canvas-grid"></div>

                  <!-- Archetype 1: Landing Page (Hero Showcase) -->
                  <div v-if="getPageArchetype(page.path, page.templateLayout) === 'landing'" class="wireframe-blueprint wf-landing">
                    <div class="wf-landing-header">
                      <div class="wf-logo-dot"></div>
                      <div class="wf-nav-lines">
                        <span class="wf-nav-line"></span>
                        <span class="wf-nav-line"></span>
                        <span class="wf-nav-line"></span>
                      </div>
                    </div>
                    <div class="wf-landing-hero">
                      <div class="wf-hero-badge"></div>
                      <div class="wf-hero-title"></div>
                      <div class="wf-hero-subtitle"></div>
                      <div class="wf-hero-cta-group">
                        <div class="wf-btn-primary"></div>
                        <div class="wf-btn-ghost"></div>
                      </div>
                    </div>
                    <div class="wf-landing-cards">
                      <div class="wf-mini-card"></div>
                      <div class="wf-mini-card active"></div>
                      <div class="wf-mini-card"></div>
                    </div>
                  </div>

                  <!-- Archetype 2: About / Profile Bio -->
                  <div v-else-if="getPageArchetype(page.path, page.templateLayout) === 'about'" class="wireframe-blueprint wf-about">
                    <div class="wf-about-split">
                      <div class="wf-about-avatar-col">
                        <div class="wf-avatar-circle">
                          <span class="wf-avatar-initials">RP</span>
                        </div>
                        <div class="wf-avatar-subline"></div>
                        <div class="wf-avatar-pill"></div>
                      </div>
                      <div class="wf-about-timeline-col">
                        <div class="wf-timeline-row">
                          <span class="wf-t-dot"></span>
                          <div class="wf-t-bar primary"></div>
                        </div>
                        <div class="wf-timeline-row">
                          <span class="wf-t-dot"></span>
                          <div class="wf-t-bar"></div>
                        </div>
                        <div class="wf-timeline-row">
                          <span class="wf-t-dot"></span>
                          <div class="wf-t-bar"></div>
                        </div>
                      </div>
                    </div>
                    <div class="wf-about-skills-strip">
                      <span class="wf-skill-tag"></span>
                      <span class="wf-skill-tag"></span>
                      <span class="wf-skill-tag"></span>
                      <span class="wf-skill-tag"></span>
                    </div>
                  </div>

                  <!-- Archetype 3: Services Catalog -->
                  <div v-else-if="getPageArchetype(page.path, page.templateLayout) === 'services'" class="wireframe-blueprint wf-services">
                    <div class="wf-section-bar">
                      <div class="wf-sec-badge"></div>
                      <div class="wf-sec-heading"></div>
                    </div>
                    <div class="wf-services-grid">
                      <div class="wf-service-col sc-blue">
                        <div class="wf-sc-icon"></div>
                        <div class="wf-sc-title"></div>
                        <div class="wf-sc-desc"></div>
                        <div class="wf-sc-check"></div>
                      </div>
                      <div class="wf-service-col sc-indigo">
                        <div class="wf-sc-icon"></div>
                        <div class="wf-sc-title"></div>
                        <div class="wf-sc-desc"></div>
                        <div class="wf-sc-check"></div>
                      </div>
                      <div class="wf-service-col sc-emerald">
                        <div class="wf-sc-icon"></div>
                        <div class="wf-sc-title"></div>
                        <div class="wf-sc-desc"></div>
                        <div class="wf-sc-check"></div>
                      </div>
                    </div>
                  </div>

                  <!-- Archetype 4: Contact / Inquiry Form -->
                  <div v-else-if="getPageArchetype(page.path, page.templateLayout) === 'contact'" class="wireframe-blueprint wf-contact">
                    <div class="wf-contact-split">
                      <div class="wf-contact-info-panel">
                        <div class="wf-ci-badge"></div>
                        <div class="wf-ci-line"></div>
                        <div class="wf-ci-line short"></div>
                        <div class="wf-ci-pill"></div>
                      </div>
                      <div class="wf-contact-form-panel">
                        <div class="wf-input-box"></div>
                        <div class="wf-input-box"></div>
                        <div class="wf-input-box textarea"></div>
                        <div class="wf-form-submit-btn"></div>
                      </div>
                    </div>
                  </div>

                  <!-- Archetype 5: Legal / Compliance Document -->
                  <div v-else-if="getPageArchetype(page.path, page.templateLayout) === 'legal'" class="wireframe-blueprint wf-legal">
                    <div class="wf-legal-paper">
                      <div class="wf-legal-watermark">
                        <ShieldCheck :size="48" />
                      </div>
                      <div class="wf-legal-header-line"></div>
                      <div class="wf-legal-sub-line"></div>
                      <div class="wf-legal-paragraphs">
                        <div class="wf-legal-p-line"></div>
                        <div class="wf-legal-p-line"></div>
                        <div class="wf-legal-p-line short"></div>
                      </div>
                      <div class="wf-legal-signature-box">
                        <div class="wf-legal-seal"></div>
                        <div class="wf-legal-sig-line"></div>
                      </div>
                    </div>
                  </div>

                  <!-- Fallback Archetype for newly created custom pages -->
                  <div v-else class="wireframe-blueprint wf-default">
                    <div class="wf-landing-header">
                      <div class="wf-logo-dot"></div>
                      <div class="wf-nav-lines">
                        <span class="wf-nav-line"></span>
                        <span class="wf-nav-line"></span>
                      </div>
                    </div>
                    <div class="wf-default-body">
                      <div class="wf-default-content">
                        <div class="wf-hero-title"></div>
                        <div class="wf-hero-subtitle"></div>
                        <div class="wf-hero-subtitle"></div>
                      </div>
                      <div class="wf-default-aside">
                        <div class="wf-mini-card"></div>
                        <div class="wf-mini-card"></div>
                      </div>
                    </div>
                  </div>

                  <!-- Floating Bottom Template Pill & Container Tag -->
                  <div class="browser-viewport-bottom-bar">
                    <div class="viewport-template-pill" :class="'pill-' + getPageLayoutColor(page.path, page.templateLayout)">
                      <Layers :size="10.5" />
                      <span>{{ page.templateLayout }}</span>
                    </div>
                    <div class="viewport-container-tag">
                      <Server :size="10.5" />
                      <code>{{ page.containerId }}</code>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Card Body: Title & Meta -->
              <div class="page-card-body">
                <div class="card-dateline-row">
                  <span class="date-item">
                    <Clock :size="11.5" />
                    <span>Diperbarui: {{ page.updatedAt }}</span>
                  </span>
                  <span class="dateline-sep">•</span>
                  <span class="runtime-item">
                    <Zap :size="11.5" class="text-amber" />
                    <span>Nginx Alpine Edge</span>
                  </span>
                </div>

                <h3 class="page-card-title" @click="openEditPageModal(page)">
                  {{ page.title }}
                </h3>

                <p class="page-card-desc">
                  {{ page.metaDesc || 'Halaman statis siap saji dengan isolasi Nginx Alpine dan optimasi cache Traefik edge.' }}
                </p>

                <!-- Navigation Integration Indicators -->
                <div class="page-nav-indicators">
                  <span
                    class="nav-indicator-pill nav-header"
                    :class="{ active: page.isInNavbar }"
                    :title="page.isInNavbar ? 'Ditampilkan di Header Navbar' : 'Tidak tampil di Navbar'"
                  >
                    <Compass :size="11.5" />
                    <span>Navbar Header {{ page.isInNavbar ? '✓' : '—' }}</span>
                  </span>

                  <span
                    class="nav-indicator-pill nav-footer"
                    :class="{ active: page.isInFooter }"
                    :title="page.isInFooter ? 'Ditampilkan di Footer Navigasi' : 'Tidak tampil di Footer'"
                  >
                    <Globe :size="11.5" />
                    <span>Footer Links {{ page.isInFooter ? '✓' : '—' }}</span>
                  </span>
                </div>
              </div>

              <!-- Card Footer: Actions -->
              <div class="page-card-footer">
                <div class="page-footer-left">
                  <span class="page-site-slug-preview">
                    <code>{{ page.path }}</code>
                  </span>
                </div>

                <div class="page-card-actions">
                  <button
                    class="btn-primary-card-action"
                    @click="openEditPageModal(page)"
                    title="Edit Halaman Statis"
                  >
                    <Edit3 :size="13" />
                    <span>Edit Halaman</span>
                  </button>

                  <button
                    class="btn-card-icon-action"
                    @click="copyToClipboard(`https://${page.siteName}${page.path}`, page.id)"
                    :title="copiedSubdomain === page.id ? 'Tersalin!' : 'Salin URL Lengkap'"
                  >
                    <Check v-if="copiedSubdomain === page.id" :size="13" class="text-green" />
                    <Copy v-else :size="13" />
                  </button>

                  <button
                    class="btn-card-icon-action btn-danger-action"
                    @click="deleteCmsPage(page)"
                    title="Hapus Halaman"
                  >
                    <Trash2 :size="13" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div v-if="filteredPages.length === 0" class="empty-state-box">
            <Layers :size="38" class="empty-icon" />
            <h4>Belum ada halaman web</h4>
            <p v-if="searchQuery">Tidak ditemukan halaman web dengan kata kunci "{{ searchQuery }}".</p>
            <p v-else>Kelola halaman website tenant Anda (contoh: /about, /services, /contact).</p>
            <button v-if="!searchQuery" class="btn-top-create" style="margin-top: 14px;" @click="openCreatePageModal()">
              <Plus :size="14" />
              <span>Tambah Halaman Baru</span>
            </button>
          </div>
        </div>

        <!-- Table View: CMS Pages -->
        <div v-else class="articles-panel">
          <div class="table-responsive">
            <table class="ledger-table">
              <thead>
                <tr>
                  <th>JUDUL HALAMAN & PATH</th>
                  <th>TARGET SITUS</th>
                  <th>TEMPLATE LAYOUT</th>
                  <th>NAVIGASI (NAV/FOOTER)</th>
                  <th>STATUS</th>
                  <th>TERAKHIR DIUBAH</th>
                  <th style="text-align: right">AKSI</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="page in filteredPages" :key="page.id">
                  <td>
                    <div class="art-title-cell" @click="openEditPageModal(page)" style="cursor: pointer;">
                      <div class="art-title-text">{{ page.title }}</div>
                      <div class="art-slug-box">
                        <code>{{ page.path }}</code>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="site-tag">{{ page.siteName }}</span>
                  </td>
                  <td>
                    <span class="page-layout-badge">{{ page.templateLayout }}</span>
                  </td>
                  <td>
                    <div class="nav-indicators-table-cell">
                      <span class="badge-nav-indicator" :class="{ on: page.isInNavbar }">Nav</span>
                      <span class="badge-nav-indicator" :class="{ on: page.isInFooter }">Footer</span>
                    </div>
                  </td>
                  <td>
                    <span class="art-status-chip" :class="page.status === 'published' ? 'chip-live' : 'chip-draft'">
                      <span class="dot"></span>
                      {{ page.status === 'published' ? 'Live' : 'Draft' }}
                    </span>
                  </td>
                  <td>
                    <div class="date-cell">
                      <Calendar :size="12" />
                      <span>{{ page.updatedAt }}</span>
                    </div>
                  </td>
                  <td style="text-align: right">
                    <div class="row-actions">
                      <button class="btn-action-icon" @click="openEditPageModal(page)" title="Edit Halaman">
                        <Edit3 :size="13" />
                      </button>
                      <button class="btn-action-icon" @click="copyToClipboard(`https://${page.siteName}${page.path}`, page.id)" :title="copiedSubdomain === page.id ? 'Tersalin!' : 'Salin Tautan'">
                        <Check v-if="copiedSubdomain === page.id" :size="13" class="text-green" />
                        <Copy v-else :size="13" />
                      </button>
                      <button class="btn-action-icon danger" @click="deleteCmsPage(page)" title="Hapus Halaman">
                        <Trash2 :size="13" />
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="filteredPages.length === 0">
                  <td colspan="7" style="text-align: center; padding: 48px 16px;">
                    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;">
                      <Layers :size="32" style="color: #94a3b8;" />
                      <h4 style="margin: 0; font-size: 15px; font-weight: 600; color: #1e293b;">Belum ada halaman web</h4>
                      <p v-if="searchQuery" style="margin: 0; font-size: 13px; color: #64748b;">Tidak ditemukan halaman web dengan kata kunci "{{ searchQuery }}".</p>
                      <p v-else style="margin: 0; font-size: 13px; color: #64748b;">Klik tombol di bawah untuk menambahkan halaman web baru.</p>
                      <button v-if="!searchQuery" class="btn-top-create" style="margin-top: 10px;" @click="openCreatePageModal()">
                        <Plus :size="13" />
                        <span>Tambah Halaman Baru</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ============================================================= -->
    <!-- 3. UNIVERSAL CONTENT STUDIO MODAL EDITOR (ARTICLE & CMS PAGE) -->
    <!-- ============================================================= -->
    <Teleport to="body">
      <div v-if="isEditorModalOpen" class="modal-backdrop" @click.self="closeEditorModal">
        <div
          class="modal-dialog modal-dialog-seamless modal-dialog-lg content-editor-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="content-editor-modal-title"
        >
          <!-- Header (Flush to Top) -->
          <div class="modal-seamless-header">
            <div class="modal-header-leading">
              <div class="modal-header-icon-box" style="background: #f1f5f9; color: #0f172a; border-color: #e2e8f0;">
                <BookOpen v-if="editorContentType === 'article'" :size="18" />
                <Layers v-else :size="18" />
              </div>
              <div>
                <h3 id="content-editor-modal-title" class="modal-heading">
                  {{ editingId ? 'Edit ' + (editorContentType === 'article' ? 'Artikel Editorial' : 'Halaman Web') : 'Buat ' + (editorContentType === 'article' ? 'Artikel Baru' : 'Halaman Web Baru') }}
                </h3>
                <p class="modal-subheading">
                  {{ editorContentType === 'article' ? 'Kelola publikasi konten berkala, slug URL, dan metadata SEO.' : 'Atur halaman website tenant, layout template, dan tautan navigasi.' }}
                </p>
              </div>
            </div>
            <button type="button" class="modal-close-button-ghost" @click="closeEditorModal" title="Tutup">
              <X :size="16" />
            </button>
          </div>

          <!-- Subtabs Navigation Bar -->
          <div class="seo-modal-tabs">
            <button
              type="button"
              class="seo-tab-btn"
              :class="{ active: editorActiveTab === 'form' }"
              @click="editorActiveTab = 'form'"
            >
              <FileText :size="14" />
              <span>Formulir Konten & Editor</span>
            </button>
            <button
              type="button"
              class="seo-tab-btn"
              :class="{ active: editorActiveTab === 'preview' }"
              @click="editorActiveTab = 'preview'"
            >
              <Eye :size="14" />
              <span>Simulasi Pratinjau Pembaca</span>
            </button>
            <button
              type="button"
              class="seo-tab-btn"
              :class="{ active: editorActiveTab === 'seo' }"
              @click="editorActiveTab = 'seo'"
            >
              <Globe :size="14" />
              <span>Optimasi SEO & Social Share</span>
            </button>
          </div>

          <form class="editor-modal-form" @submit.prevent="handleSaveContent">
            <!-- Tab 1: Formulir Konten & Editor -->
            <div v-if="editorActiveTab === 'form'" class="modal-seamless-body">
              <!-- Row 1: Title & Slug/Path -->
              <div class="form-row-2col">
                <div class="form-field-group">
                  <label class="form-field-label">Judul {{ editorContentType === 'article' ? 'Artikel' : 'Halaman' }} *</label>
                  <input
                    v-model="formTitle"
                    type="text"
                    class="studio-input"
                    :placeholder="editorContentType === 'article' ? 'Contoh: Arsitektur Cloud-Native dengan Golang' : 'Contoh: Tentang Kami & Visi Perusahaan'"
                    @input="handleTitleInput"
                    required
                  />
                </div>

                <div class="form-field-group">
                  <label class="form-field-label">{{ editorContentType === 'article' ? 'Slug URL (/artikel-slug)' : 'Path URL (contoh: /about)' }} *</label>
                  <input
                    v-if="editorContentType === 'article'"
                    v-model="formSlug"
                    type="text"
                    class="studio-input"
                    placeholder="arsitektur-cloud-native"
                    required
                  />
                  <input
                    v-else
                    v-model="formPath"
                    type="text"
                    class="studio-input"
                    placeholder="/about"
                    required
                  />
                </div>
              </div>

              <!-- Row 2: Target Container & Status -->
              <div class="form-row-2col">
                <div class="form-field-group">
                  <label class="form-field-label">Target Kontainer Website</label>
                  <select v-model="formContainerId" class="studio-select">
                    <option v-for="c in targetContainerOptions" :key="c.id" :value="c.id">
                      {{ c.name }} ({{ c.customDomain || c.subdomain }})
                    </option>
                  </select>
                </div>

                <div class="form-field-group">
                  <label class="form-field-label">Status Publikasi</label>
                  <select v-model="formStatus" class="studio-select">
                    <option value="published">Published (Live di Edge CDN)</option>
                    <option value="draft">Draft (Disimpan Sementara / WIP)</option>
                  </select>
                </div>
              </div>

              <!-- Specific Fields for Article -->
              <div v-if="editorContentType === 'article'" class="form-row-3col">
                <div class="form-field-group">
                  <label class="form-field-label">Kategori</label>
                  <select v-model="formCategory" class="studio-select">
                    <option value="Engineering">Engineering</option>
                    <option value="Distributed Systems">Distributed Systems</option>
                    <option value="DevOps">DevOps</option>
                    <option value="Security">Security</option>
                    <option value="Tutorial">Tutorial</option>
                  </select>
                </div>

                <div class="form-field-group">
                  <label class="form-field-label">Penulis (Author)</label>
                  <input v-model="formAuthor" type="text" class="studio-input" placeholder="Rizal Pratama" />
                </div>

                <div class="form-field-group">
                  <label class="form-field-label">Tags (Pisahkan koma)</label>
                  <input v-model="formTags" type="text" class="studio-input" placeholder="GO-SDK, Docker, Edge" />
                </div>
              </div>

              <!-- Specific Fields for Page -->
              <div v-else class="form-row-3col">
                <div class="form-field-group">
                  <label class="form-field-label">Template Layout</label>
                  <select v-model="formTemplateLayout" class="studio-select">
                    <option value="landing-page">Landing Page</option>
                    <option value="standard-prose">Standard Prose / Document</option>
                    <option value="compact-form">Contact / Form</option>
                    <option value="legal-document">Legal Document</option>
                  </select>
                </div>

                <div class="form-field-group form-checkbox-group">
                  <label class="form-field-label">Integrasi Navigasi</label>
                  <div class="checkbox-pair-row">
                    <label class="studio-checkbox-label">
                      <input v-model="formIsInNavbar" type="checkbox" />
                      <span>Navbar Header</span>
                    </label>
                    <label class="studio-checkbox-label">
                      <input v-model="formIsInFooter" type="checkbox" />
                      <span>Footer Links</span>
                    </label>
                  </div>
                </div>

                <div class="form-field-group">
                  <label class="form-field-label">Meta Title (SEO)</label>
                  <input v-model="formMetaTitle" type="text" class="studio-input" placeholder="Judul untuk Google Search" />
                </div>
              </div>

              <!-- Excerpt / Meta Description -->
              <div class="form-field-group">
                <div class="seo-field-label-row">
                  <label class="form-field-label">Ringkasan Singkat / Meta Description (SEO)</label>
                  <span class="seo-char-counter">{{ (editorContentType === 'article' ? formExcerpt : formMetaDesc).length }}/160</span>
                </div>
                <input
                  v-if="editorContentType === 'article'"
                  v-model="formExcerpt"
                  type="text"
                  class="studio-input"
                  placeholder="Deskripsi singkat konten untuk tampilan kartu dan snippet Google..."
                />
                <input
                  v-else
                  v-model="formMetaDesc"
                  type="text"
                  class="studio-input"
                  placeholder="Deskripsi ringkas halaman untuk OpenGraph dan mesin pencari..."
                />
              </div>

              <!-- Content Markdown Textarea with Formatting Toolbar -->
              <div class="form-field-group">
                <div class="label-with-hint">
                  <label class="form-field-label">Konten Dokumen (Markdown)</label>
                  <span class="field-hint">
                    {{ wordCount }} kata • ~{{ estimatedReadTime }} menit baca
                  </span>
                </div>

                <div class="markdown-quick-toolbar">
                  <button type="button" class="btn-md-tool" @click="insertMarkdown('**', '**')" title="Tebal">
                    <strong>B</strong>
                  </button>
                  <button type="button" class="btn-md-tool" @click="insertMarkdown('*', '*')" title="Miring">
                    <em>I</em>
                  </button>
                  <button type="button" class="btn-md-tool" @click="insertMarkdown('\n## ', '')" title="Heading 2">
                    H2
                  </button>
                  <button type="button" class="btn-md-tool" @click="insertMarkdown('\n### ', '')" title="Heading 3">
                    H3
                  </button>
                  <button type="button" class="btn-md-tool" @click="insertMarkdown('\n- ', '')" title="Daftar Bullet">
                    List
                  </button>
                  <button type="button" class="btn-md-tool" @click="insertMarkdown('\n```go\n', '\n```\n')" title="Blok Kode">
                    Code
                  </button>
                  <button type="button" class="btn-md-tool" @click="insertMarkdown('\n> ', '')" title="Kutipan">
                    Quote
                  </button>
                  <button type="button" class="btn-md-tool" @click="insertMarkdown('[', '](https://perusahaan.com)')" title="Tautan Link">
                    Link
                  </button>
                </div>

                <textarea
                  ref="markdownTextareaRef"
                  v-model="formContent"
                  class="studio-textarea content-markdown-area"
                  rows="7"
                  style="border-radius: 0 0 8px 8px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 12.5px; line-height: 1.6;"
                  placeholder="Tuliskan konten artikel teknis atau halaman web Anda di sini menggunakan format Markdown yang bersih..."
                ></textarea>
              </div>
            </div>

            <!-- Tab 2: Simulasi Pratinjau Pembaca (Live Reader View) -->
            <div v-else-if="editorActiveTab === 'preview'" class="modal-seamless-body" style="background: #f8fafc !important;">
              <div class="reader-live-paper" style="max-width: 720px; width: 100%; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px 32px; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);">
                <div class="reader-meta-row" style="display: flex; align-items: center; gap: 8px; margin-bottom: 14px;">
                  <span class="badge-category-pill" style="font-size: 11px; padding: 3px 10px; background: #eff6ff; color: #2563eb; font-weight: 700; border-radius: 12px;">
                    {{ editorContentType === 'article' ? (formCategory || 'General') : formTemplateLayout }}
                  </span>
                  <span style="font-size: 11.5px; color: #64748b;">
                    {{ estimatedReadTime }} menit baca • Ditulis oleh {{ formAuthor || 'Penulis' }}
                  </span>
                </div>

                <h1 style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 12px 0; line-height: 1.3;">
                  {{ formTitle || 'Judul Artikel Anda Akan Tampil Di Sini' }}
                </h1>

                <p v-if="formExcerpt || formMetaDesc" style="font-size: 13.5px; color: #475569; font-style: italic; border-left: 3px solid #cbd5e1; padding-left: 12px; margin-bottom: 20px;">
                  {{ formExcerpt || formMetaDesc }}
                </p>

                <div class="rendered-preview-content" style="font-size: 13.5px; line-height: 1.7; color: #334155;">
                  <div style="white-space: pre-wrap; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                    {{ formContent || 'Tulis konten pada tab pertama untuk melihat pratinjau langsung di sini.' }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Tab 3: Optimasi SEO & Social Share Preview -->
            <div v-else class="modal-seamless-body">
              <!-- Google Search Snippet Preview -->
              <div class="seo-card-preview-block" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px;">
                <div style="font-size: 11.5px; font-weight: 700; color: #64748b; margin-bottom: 12px; display: flex; align-items: center; gap: 6px;">
                  <Search :size="13" style="color: #0f172a;" />
                  <span>SIMULASI PRATINJAU HASIL PENCARIAN GOOGLE</span>
                </div>
                <div class="google-snippet-mock" style="display: flex; flex-direction: column; gap: 3px;">
                  <div style="font-size: 12px; color: #202124;">
                    https://{{ targetContainerOptions.find(c => c.id === formContainerId)?.customDomain || targetContainerOptions.find(c => c.id === formContainerId)?.subdomain || 'site.stackbyte.id' }} › {{ editorContentType === 'article' ? (formSlug || 'artikel-slug') : (formPath.replace(/^\//, '') || 'halaman') }}
                  </div>
                  <div style="font-size: 18px; color: #1a0dab; font-weight: 500;">
                    {{ formMetaTitle || formTitle || 'Judul Halaman / Artikel - HeroCMS Studio' }}
                  </div>
                  <div style="font-size: 13px; color: #4d5156; line-height: 1.4;">
                    {{ formExcerpt || formMetaDesc || 'Deskripsi meta halaman akan tampil di bawah judul pencarian Google untuk menarik pengunjung organik.' }}
                  </div>
                </div>
              </div>

              <!-- Social Share (OpenGraph) Card Preview -->
              <div class="seo-card-preview-block" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px;">
                <div style="font-size: 11.5px; font-weight: 700; color: #64748b; margin-bottom: 12px; display: flex; align-items: center; gap: 6px;">
                  <Globe :size="13" style="color: #059669;" />
                  <span>SIMULASI KARTU SOSIAL (WHATSAPP, LINKEDIN, X)</span>
                </div>
                <div class="og-card-mock" style="border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; max-width: 440px; background: #f8fafc;">
                  <div style="height: 132px; background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); display: flex; align-items: center; justify-content: center; color: #94a3b8; font-size: 12px;">
                    <FileCode :size="22" style="margin-right: 8px;" />
                    <span>Gambar Pratinjau Open Graph (1200×630)</span>
                  </div>
                  <div style="padding: 12px 14px;">
                    <div style="font-size: 10.5px; color: #64748b; text-transform: uppercase; font-weight: 700;">{{ targetContainerOptions.find(c => c.id === formContainerId)?.customDomain || targetContainerOptions.find(c => c.id === formContainerId)?.subdomain || 'SITE.STACKBYTE.ID' }}</div>
                    <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin: 3px 0;">{{ formMetaTitle || formTitle || 'Judul Kartu Sosial Media' }}</div>
                    <div style="font-size: 12px; color: #64748b; line-height: 1.4;">{{ formExcerpt || formMetaDesc || 'Ringkasan singkat konten...' }}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Footer (Standard Flush Bottom Bar) -->
            <div class="modal-seamless-footer" style="justify-content: space-between !important;">
              <div style="font-size: 12px; color: #64748b; display: flex; align-items: center; gap: 7px;">
                <span style="width: 7px; height: 7px; border-radius: 50%; background: #10b981; display: inline-block; flex-shrink: 0;"></span>
                <span>Tersimpan langsung di draf konfigurasi kontainer • Edge CDN Ready</span>
              </div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <button type="button" class="btn-modal-ghost" @click="closeEditorModal">
                  Batal
                </button>
                <button type="submit" class="btn-modal-confirm">
                  <Check :size="14" />
                  <span>Simpan {{ editorContentType === 'article' ? 'Artikel' : 'Halaman' }}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </section>
</template>
