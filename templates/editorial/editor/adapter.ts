// HeroCMS Universal Visual CMS Runtime & Editor Bridge Adapter
// Independent template adapter — Zero external CSS frameworks, pure DOM + CSS variables

export interface CmsComponentData {
  id: string;
  type: string;
  name?: string;
  isVisible?: boolean;
  isLocked?: boolean;
  content?: Record<string, any>;
  design?: Record<string, any>;
  layout?: Record<string, any>;
  interactions?: Record<string, any>;
  responsive?: {
    hideOnDesktop?: boolean;
    hideOnTablet?: boolean;
    hideOnMobile?: boolean;
    tablet?: { design?: Record<string, any>; layout?: Record<string, any> };
    mobile?: { design?: Record<string, any>; layout?: Record<string, any> };
  };
  advanced?: {
    cssClasses?: string;
    htmlId?: string;
    ariaLabel?: string;
    customCss?: string;
  };
  children?: CmsComponentData[];
}

export interface CmsPageData {
  id: string;
  slug: string;
  title: string;
  isVisible?: boolean;
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    faviconUrl?: string;
    ogImageUrl?: string;
  };
  components: CmsComponentData[];
}

export interface CmsDocumentData {
  schemaVersion?: string;
  templateSlug?: string;
  siteName?: string;
  pages: CmsPageData[];
  designTokens?: Record<string, any>;
  globalSettings?: Record<string, any>;
}

declare global {
  interface Window {
    __HEROCMS_CMS_DOCUMENT__?: CmsDocumentData;
    __HEROCMS_ADAPTER_ACTIVE__?: boolean;
  }
}

let isEditorMode = false;
let interactionMode: 'edit' | 'interact' = 'edit';
let selectedCompId: string | null = null;
let selectedChildId: string | null = null;
let activeDoc: CmsDocumentData | null = null;
let activeDevice: 'desktop' | 'tablet' | 'mobile' = 'desktop';
let activeInlineEl: HTMLElement | null = null;
let activeInlineOriginal = '';

function sanitizeText(val: unknown): string {
  return val == null ? '' : String(val).replace(/\u0000/g, '');
}

function sanitizeSafeUrl(val: unknown, fallback = '#'): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  if (/^\s*(javascript|vbscript|data:text\/html|data:application\/javascript)/i.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

function sanitizeSafeHtmlFragment(html: string): string {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  const allowedTags = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'BR', 'P', 'UL', 'OL', 'LI', 'SPAN', 'A']);
  const walk = (node: Node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        if (!allowedTags.has(el.tagName)) {
          const text = document.createTextNode(el.textContent || '');
          node.replaceChild(text, el);
          continue;
        }
        Array.from(el.attributes).forEach(attr => {
          const name = attr.name.toLowerCase();
          if (el.tagName === 'A' && name === 'href') {
            el.setAttribute('href', sanitizeSafeUrl(attr.value, '#'));
          } else {
            el.removeAttribute(attr.name);
          }
        });
        walk(el);
      }
    }
  };
  walk(tpl.content);
  return tpl.innerHTML;
}

function sanitizeCustomCss(css: string): string {
  return css
    .replace(/<\/?[^>]+>/g, '')
    .replace(/@import\b[^;]*;?/gi, '')
    .replace(/expression\s*\([^)]*\)/gi, '')
    .replace(/javascript\s*:/gi, '');
}

function getNormalizedPagePath(): string {
  const raw = window.location.pathname;
  const previewMatch = raw.match(/^\/preview\/templates\/[^/]+(.*)$/);
  const path = previewMatch ? previewMatch[1] || '/' : raw;
  const clean = path.replace(/index\.html$/i, '');
  if (!clean || clean === '/') return '/';
  return clean.endsWith('/') ? clean : clean + '/';
}

function findMatchingPage(doc: CmsDocumentData): CmsPageData | null {
  if (!doc || !Array.isArray(doc.pages) || doc.pages.length === 0) return null;
  const cur = getNormalizedPagePath();
  const norm = (s: string) => {
    if (!s || s === '/') return '/';
    const withLead = s.startsWith('/') ? s : '/' + s;
    return withLead.endsWith('/') ? withLead : withLead + '/';
  };
  return (
    doc.pages.find(p => norm(p.slug) === cur) ||
    doc.pages.find(p => p.slug === '/') ||
    doc.pages[0]
  );
}

function ensureEditorChromeStyles(): void {
  if (document.getElementById('herocms-editor-chrome-styles')) return;
  const style = document.createElement('style');
  style.id = 'herocms-editor-chrome-styles';
  style.textContent = `
    [data-cms-id] { position: relative; transition: outline-color 0.12s ease; }
    body.herocms-edit-mode [data-cms-id]:hover {
      outline: 1.5px dashed rgba(37, 99, 235, 0.65);
      outline-offset: -2px;
      cursor: pointer;
    }
    body.herocms-edit-mode [data-cms-selected="true"] {
      outline: 2px solid #2563eb !important;
      outline-offset: -2px;
      box-shadow: inset 0 0 0 1px rgba(37, 99, 235, 0.25);
    }
    body.herocms-edit-mode [data-cms-selected="true"]::before {
      content: attr(data-cms-label);
      position: absolute;
      top: 4px;
      left: 6px;
      z-index: 9999;
      background: #2563eb;
      color: #ffffff;
      font-family: Inter, system-ui, sans-serif;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.03em;
      padding: 2px 7px;
      border-radius: 4px;
      pointer-events: none;
      line-height: 1.3;
    }
    body.herocms-edit-mode [data-cms-child]:hover {
      outline: 1px dotted #0ea5e9;
      outline-offset: 2px;
    }
    body.herocms-edit-mode [data-cms-child][data-cms-child-selected="true"] {
      outline: 1.5px solid #0ea5e9 !important;
      outline-offset: 2px;
    }
    body.herocms-edit-mode [contenteditable="true"] {
      outline: 2px solid #2563eb !important;
      background: rgba(37, 99, 235, 0.06);
      border-radius: 4px;
      cursor: text !important;
    }
    @keyframes hcmsFadeInUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes hcmsSlideInLeft { from { opacity: 0; transform: translateX(-18px); } to { opacity: 1; transform: translateX(0); } }
    @keyframes hcmsZoomIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
    @keyframes hcmsBlurFade { from { opacity: 0; filter: blur(6px); } to { opacity: 1; filter: blur(0); } }
    @keyframes hcmsSpringPop { 0% { opacity: 0; transform: scale(0.92); } 65% { opacity: 1; transform: scale(1.02); } 100% { transform: scale(1); } }
    @keyframes hcmsFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
    @keyframes hcmsPulseGlow { 0%, 100% { box-shadow: 0 0 0 0 rgba(37,99,235,0); } 50% { box-shadow: 0 0 22px 2px rgba(37,99,235,0.2); } }
  `;
  document.head.appendChild(style);
}

function ensureDynamicSectionStyles(): void {
  if (document.getElementById('herocms-dynamic-section-styles')) return;
  const style = document.createElement('style');
  style.id = 'herocms-dynamic-section-styles';
  style.textContent = `
    .herocms-dynamic-section {
      padding: 56px 0;
      border-top: 1px solid var(--border-subtle, var(--rule-hairline, var(--rule-soft, #e2e8f0)));
    }
    .herocms-dyn-inner {
      width: min(100% - 32px, var(--container-max, 1180px));
      margin: 0 auto;
    }
    .herocms-dyn-badge {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--accent, #2563eb);
      margin-bottom: 8px;
    }
    .herocms-dyn-title {
      font-size: clamp(1.35rem, 2.5vw, 1.95rem);
      font-weight: 700;
      color: var(--text-primary, var(--ink-primary, var(--ink-bark, var(--ink-black, #0f172a))));
      margin: 0 0 10px 0;
    }
    .herocms-dyn-sub {
      color: var(--text-muted, var(--ink-muted, #64748b));
      margin: 0 0 24px 0;
      max-width: 68ch;
      line-height: 1.6;
    }
    .herocms-dyn-grid {
      display: grid;
      grid-template-columns: repeat(var(--hcms-cols, 3), minmax(0, 1fr));
      gap: var(--hcms-gap, 20px);
    }
    @media (max-width: 900px) {
      .herocms-dyn-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 640px) {
      .herocms-dyn-grid { grid-template-columns: 1fr; }
    }
    .herocms-dyn-card {
      background: var(--bg-surface, var(--bg-card, #ffffff));
      border: 1px solid var(--border-subtle, var(--rule-hairline, var(--rule-soft, #e2e8f0)));
      border-radius: var(--radius-md, 10px);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .herocms-dyn-card h3 {
      margin: 0;
      font-size: 1.05rem;
      color: var(--text-primary, var(--ink-primary, var(--ink-bark, var(--ink-black, #0f172a))));
    }
    .herocms-dyn-card p {
      margin: 0;
      font-size: 0.9rem;
      color: var(--text-secondary, var(--ink-secondary, var(--ink-muted, #475569)));
      line-height: 1.55;
    }
    .herocms-dyn-img {
      width: 100%;
      aspect-ratio: 16/10;
      object-fit: cover;
      border-radius: var(--radius-sm, 6px);
      background: var(--bg-surface-muted, #f1f5f9);
    }
    .herocms-hover-lift:hover { transform: translateY(-3px); transition: transform 0.2s ease; }
    .herocms-hover-border:hover { border-color: var(--accent, #2563eb) !important; }
    .herocms-hover-scale:hover { transform: scale(1.015); transition: transform 0.2s ease; }
  `;
  document.head.appendChild(style);
}

function tagBaseDomElements(page: CmsPageData): void {
  const comps = page.components || [];
  const header = document.querySelector('header');
  const footer = document.querySelector('footer');
  const main = document.querySelector('main');

  const navComp = comps.find(c => c.type === 'navbar' || c.type === 'business-navbar');
  if (header && navComp) {
    header.setAttribute('data-cms-id', navComp.id);
    header.setAttribute('data-cms-type', navComp.type);
    header.setAttribute('data-cms-label', navComp.name || 'Navbar');
    const brandSpan = header.querySelector('[data-config="siteName"]');
    if (brandSpan) {
      brandSpan.setAttribute('data-cms-child', 'brand');
      brandSpan.setAttribute('data-cms-field', 'content.brandName');
    }
    const ctaLink = header.querySelector('[data-config="ctaLabel"]');
    if (ctaLink) {
      ctaLink.setAttribute('data-cms-child', 'button-cta');
      ctaLink.setAttribute('data-cms-field', 'content.ctaLabel');
    }
  }

  const footerComp = comps.find(c => c.type === 'footer');
  if (footer && footerComp) {
    footer.setAttribute('data-cms-id', footerComp.id);
    footer.setAttribute('data-cms-type', 'footer');
    footer.setAttribute('data-cms-label', footerComp.name || 'Footer');
  }

  if (!main) return;
  const bodyComps = comps.filter(c => c.type !== 'navbar' && c.type !== 'business-navbar' && c.type !== 'footer');
  const staticSections = Array.from(main.children).filter(
    el => el.tagName === 'SECTION' && !el.classList.contains('herocms-dynamic-section')
  ) as HTMLElement[];

  staticSections.forEach((sec, idx) => {
    const comp = bodyComps[idx];
    if (!comp) return;
    sec.setAttribute('data-cms-id', comp.id);
    sec.setAttribute('data-cms-type', comp.type);
    sec.setAttribute('data-cms-label', comp.name || comp.type);

    const badgeEl = sec.querySelector('.kicker-line, .mono-tag, .level-tag, .ochre-label, .rubric-label');
    if (badgeEl) {
      badgeEl.setAttribute('data-cms-child', `${comp.id}_badge`);
      badgeEl.setAttribute('data-cms-field', comp.type === 'profile-hero' ? 'content.kicker' : 'content.badge');
    }
    const hEl = sec.querySelector('h1, h2');
    if (hEl) {
      hEl.setAttribute('data-cms-child', `${comp.id}_heading`);
      hEl.setAttribute('data-cms-field', comp.type === 'profile-hero' ? 'content.headline' : 'content.title');
    }
    const pEl = sec.querySelector('.lead-copy, .lead-text, p');
    if (pEl) {
      pEl.setAttribute('data-cms-child', `${comp.id}_text`);
      pEl.setAttribute('data-cms-field', comp.type === 'profile-hero' ? 'content.bio' : comp.type === 'featured-article' ? 'content.excerpt' : 'content.description');
    }
    const btn1 = sec.querySelector('.btn-primary');
    if (btn1) {
      btn1.setAttribute('data-cms-child', `${comp.id}_btn1`);
      btn1.setAttribute('data-cms-field', 'content.primaryCtaLabel');
    }
    const btn2 = sec.querySelector('.btn-secondary, .btn-outline');
    if (btn2) {
      btn2.setAttribute('data-cms-child', `${comp.id}_btn2`);
      btn2.setAttribute('data-cms-field', 'content.secondaryCtaLabel');
    }
  });
}

function applyDesignTokens(tokens: Record<string, any> | undefined): void {
  if (!tokens) return;
  const root = document.documentElement;
  if (tokens.accentColor && /^#[0-9a-fA-F]{3,8}$/.test(tokens.accentColor)) {
    root.style.setProperty('--accent', tokens.accentColor);
    root.style.setProperty('--accent-text', tokens.accentColor);
  }
  if (tokens.themeMode === 'dark' || tokens.themeMode === 'light') {
    root.setAttribute('data-theme', tokens.themeMode);
  }
  if (tokens.backgroundColor && /^#[0-9a-fA-F]{3,8}$/.test(tokens.backgroundColor)) {
    root.style.setProperty('--bg-canvas', tokens.backgroundColor);
    root.style.setProperty('--bg-paper', tokens.backgroundColor);
    root.style.setProperty('--bg-linen', tokens.backgroundColor);
    root.style.setProperty('--bg-gallery', tokens.backgroundColor);
  }
  if (tokens.surfaceColor && /^#[0-9a-fA-F]{3,8}$/.test(tokens.surfaceColor)) {
    root.style.setProperty('--bg-surface', tokens.surfaceColor);
    root.style.setProperty('--bg-card', tokens.surfaceColor);
  }
  if (tokens.textColor && /^#[0-9a-fA-F]{3,8}$/.test(tokens.textColor)) {
    root.style.setProperty('--text-primary', tokens.textColor);
    root.style.setProperty('--ink-primary', tokens.textColor);
    root.style.setProperty('--ink-bark', tokens.textColor);
    root.style.setProperty('--ink-black', tokens.textColor);
  }
  if (tokens.bodyFont) {
    root.style.setProperty('--font-sans', `'${tokens.bodyFont}', -apple-system, BlinkMacSystemFont, sans-serif`);
  }
  if (tokens.headingFont) {
    root.style.setProperty('--font-display', `'${tokens.headingFont}', sans-serif`);
  }
  if (typeof tokens.containerMaxWidth === 'number') {
    root.style.setProperty('--container-max', `${tokens.containerMaxWidth}px`);
  }
  if (typeof tokens.cardRadius === 'number') {
    root.style.setProperty('--radius-md', `${tokens.cardRadius}px`);
    root.style.setProperty('--radius-lg', `${tokens.cardRadius + 4}px`);
  }
  if (typeof tokens.buttonRadius === 'number') {
    root.style.setProperty('--radius-sm', `${tokens.buttonRadius}px`);
  }
  if (typeof tokens.baseFontSize === 'number') {
    root.style.fontSize = `${tokens.baseFontSize}px`;
  }
}

function renderDynamicSectionInner(comp: CmsComponentData): string {
  const c = comp.content || {};
  const badge = sanitizeText(c.badge || c.kicker || c.category || '');
  const title = sanitizeText(c.title || c.name || comp.name || 'Section');
  const desc = sanitizeText(c.subtitle || c.description || c.bio || c.excerpt || '');
  const list: any[] = c.items || c.products || c.courses || c.modules || [];

  const cardsHtml = Array.isArray(list) && list.length > 0
    ? `<div class="herocms-dyn-grid">${list.map(item => {
        const img = item.imageUrl || item.image ? `<img class="herocms-dyn-img" src="${sanitizeSafeUrl(item.imageUrl || item.image, '')}" alt="${sanitizeText(item.title || item.name || '')}" />` : '';
        const tag = sanitizeText(item.tag || item.category || item.sector || item.level || item.code || item.label || '');
        const itemTitle = sanitizeText(item.title || item.name || item.role || item.author || '');
        const itemDesc = sanitizeText(item.desc || item.summary || item.excerpt || item.quote || item.value || item.caption || '');
        const price = item.price ? `<strong style="color:var(--accent,#2563eb);">${typeof item.price === 'number' ? 'Rp ' + item.price.toLocaleString('id-ID') : sanitizeText(item.price)}</strong>` : '';
        return `<article class="herocms-dyn-card">
          ${img}
          ${tag ? `<span class="herocms-dyn-badge">${tag}</span>` : ''}
          ${itemTitle ? `<h3>${itemTitle}</h3>` : ''}
          ${itemDesc ? `<p>${itemDesc}</p>` : ''}
          ${price}
        </article>`;
      }).join('')}</div>`
    : '';

  const cta = c.buttonText || c.primaryCtaLabel || c.ctaLabel;
  const ctaUrl = sanitizeSafeUrl(c.buttonUrl || c.primaryCtaUrl || c.ctaUrl || '#');
  const ctaHtml = cta ? `<div style="margin-top:20px;"><a class="btn-primary" href="${ctaUrl}">${sanitizeText(cta)}</a></div>` : '';

  return `<div class="herocms-dyn-inner">
    ${badge ? `<span class="herocms-dyn-badge" data-cms-child="${comp.id}_badge" data-cms-field="content.badge">${badge}</span>` : ''}
    <h2 class="herocms-dyn-title" data-cms-child="${comp.id}_heading" data-cms-field="content.title">${title}</h2>
    ${desc ? `<p class="herocms-dyn-sub" data-cms-child="${comp.id}_text" data-cms-field="content.subtitle">${desc}</p>` : ''}
    ${cardsHtml}
    ${ctaHtml}
  </div>`;
}

function applyComponentToElement(el: HTMLElement, comp: CmsComponentData, isDynamic: boolean): void {
  const c = comp.content || {};
  const d = comp.design || {};
  const l = comp.layout || {};
  const inter = comp.interactions || {};
  const adv = comp.advanced || {};

  // Visibility
  const resp = comp.responsive || {};
  const hiddenByDevice =
    (activeDevice === 'desktop' && resp.hideOnDesktop) ||
    (activeDevice === 'tablet' && resp.hideOnTablet) ||
    (activeDevice === 'mobile' && resp.hideOnMobile);
  el.style.display = comp.isVisible === false || hiddenByDevice ? 'none' : '';

  if (isDynamic) {
    el.innerHTML = renderDynamicSectionInner(comp);
  } else {
    const badgeEl = el.querySelector<HTMLElement>('[data-cms-field="content.badge"], [data-cms-field="content.kicker"]');
    if (badgeEl && (c.badge !== undefined || c.kicker !== undefined)) {
      badgeEl.textContent = sanitizeText(c.badge ?? c.kicker);
    }

    const headingEl = el.querySelector<HTMLElement>('[data-cms-field="content.title"], [data-cms-field="content.headline"]');
    if (headingEl && (c.title || c.headline || c.name)) {
      if (document.activeElement !== headingEl) {
        headingEl.textContent = sanitizeText(c.title || c.headline || c.name);
      }
    }

    const descEl = el.querySelector<HTMLElement>('[data-cms-field="content.description"], [data-cms-field="content.bio"], [data-cms-field="content.excerpt"], [data-cms-field="content.subtitle"]');
    const descVal = c.richContent || c.description || c.bio || c.excerpt || c.subtitle;
    if (descEl && descVal !== undefined && document.activeElement !== descEl) {
      if (c.richContent) {
        descEl.innerHTML = sanitizeSafeHtmlFragment(String(c.richContent));
      } else {
        descEl.textContent = sanitizeText(descVal);
      }
    }

    const btn1 = el.querySelector<HTMLElement>('[data-cms-field="content.primaryCtaLabel"], [data-cms-field="content.ctaLabel"]');
    if (btn1 && (c.primaryCtaLabel || c.ctaLabel || c.buttonText)) {
      btn1.textContent = sanitizeText(c.primaryCtaLabel || c.ctaLabel || c.buttonText);
      if (btn1 instanceof HTMLAnchorElement && (c.primaryCtaUrl || c.ctaUrl || c.buttonUrl)) {
        btn1.href = sanitizeSafeUrl(c.primaryCtaUrl || c.ctaUrl || c.buttonUrl);
      }
    }

    const btn2 = el.querySelector<HTMLElement>('[data-cms-field="content.secondaryCtaLabel"]');
    if (btn2 && c.secondaryCtaLabel) {
      btn2.textContent = sanitizeText(c.secondaryCtaLabel);
      if (btn2 instanceof HTMLAnchorElement && c.secondaryCtaUrl) {
        btn2.href = sanitizeSafeUrl(c.secondaryCtaUrl);
      }
    }

    const imgSrc = c.imageUrl || c.src || c.avatarUrl || c.coverImage;
    if (imgSrc) {
      let imgEl = el.querySelector<HTMLImageElement>('img.herocms-injected-img, img');
      if (!imgEl && (comp.type === 'hero' || comp.type === 'profile-hero' || comp.type === 'featured-article')) {
        imgEl = document.createElement('img');
        imgEl.className = 'herocms-injected-img';
        imgEl.style.cssText = 'width:100%;max-height:360px;object-fit:cover;border-radius:var(--radius-md,10px);margin-top:16px;';
        el.querySelector('.container, .hero-split, .hero-banner, .broadsheet-grid')?.appendChild(imgEl);
      }
      if (imgEl) {
        imgEl.src = sanitizeSafeUrl(imgSrc, '');
        imgEl.alt = sanitizeText(c.imageAlt || c.title || 'Visual');
      }
    }

    if (comp.type === 'navbar' || comp.type === 'business-navbar') {
      const brandNameEl = el.querySelector<HTMLElement>('[data-config="siteName"]');
      if (brandNameEl && c.brandName && document.activeElement !== brandNameEl) {
        brandNameEl.textContent = sanitizeText(c.brandName);
      }
      const brandMarkEl = el.querySelector<HTMLElement>('[data-config="brandMark"]');
      if (brandMarkEl && c.brandMark) {
        brandMarkEl.textContent = sanitizeText(c.brandMark);
      }
      if (Array.isArray(c.links) && c.links.length > 0) {
        const navEl = el.querySelector<HTMLElement>('.desktop-nav, nav.desktop-nav');
        if (navEl) {
          const existingClass = navEl.querySelector('a')?.className || 'nav-link';
          const curPath = getNormalizedPagePath();
          navEl.innerHTML = c.links
            .map((lnk: any) => {
              const url = sanitizeSafeUrl(lnk.url || '/', '/');
              const isCur = url === curPath || (url === './' && curPath === '/');
              return `<a href="${url}" class="${existingClass}"${isCur ? ' aria-current="page"' : ''}>${sanitizeText(lnk.label || lnk.title || 'Menu')}</a>`;
            })
            .join('');
        }
      }
      if (c.sticky === false) {
        el.style.position = 'relative';
      } else if (c.sticky === true) {
        el.style.position = 'sticky';
        el.style.top = '0';
      }
    }

    const arrayItems: any[] | null = c.items || c.products || c.courses || c.modules || null;
    if (Array.isArray(arrayItems) && arrayItems.length > 0) {
      const cardNodes = el.querySelectorAll<HTMLElement>('article, .ledger-item, .surface-card, .panel-card, .craft-card, .article-card, .product-card, .spec-row');
      if (cardNodes.length > 0) {
        arrayItems.forEach((item, idx) => {
          const card = cardNodes[idx];
          if (!card) return;
          const cardTag = card.querySelector<HTMLElement>('.mono-tag, .mono-label, .status-tag, .ochre-label, .rubric-label, .level-tag, .spec-key');
          if (cardTag && (item.code || item.category || item.sector || item.tag || item.label || item.level)) {
            cardTag.textContent = sanitizeText(item.code || item.category || item.sector || item.tag || item.label || item.level);
          }
          const cardTitle = card.querySelector<HTMLElement>('h3, h2, .card-title, .card-heading, .item-title, .article-heading, .spec-val');
          if (cardTitle && (item.title || item.name || item.value || item.role)) {
            cardTitle.textContent = sanitizeText(item.title || item.name || item.value || item.role);
          }
          const cardDesc = card.querySelector<HTMLElement>('p, .body-copy, .body-text, .meta-line');
          if (cardDesc && (item.desc || item.summary || item.excerpt || item.quote)) {
            cardDesc.textContent = sanitizeText(item.desc || item.summary || item.excerpt || item.quote);
          }
        });
      }
    }
  }

  const deviceDesign = activeDevice !== 'desktop' ? (resp[activeDevice]?.design || {}) : {};
  const deviceLayout = activeDevice !== 'desktop' ? (resp[activeDevice]?.layout || {}) : {};
  const effDesign = { ...d, ...deviceDesign };
  const effLayout = { ...l, ...deviceLayout };

  el.style.backgroundColor = effDesign.bgColor || '';
  el.style.color = effDesign.textColor || '';
  if (effDesign.accentColor) el.style.setProperty('--accent', effDesign.accentColor);
  if (effDesign.align) el.style.textAlign = effDesign.align;
  if (effDesign.fontFamily) el.style.fontFamily = effDesign.fontFamily;
  if (typeof effDesign.opacity === 'number') el.style.opacity = String(effDesign.opacity / 100);
  if (typeof effDesign.borderRadius === 'number') el.style.borderRadius = `${effDesign.borderRadius}px`;

  if (typeof effLayout.paddingY === 'number') {
    el.style.paddingTop = `${effLayout.paddingY}px`;
    el.style.paddingBottom = `${effLayout.paddingY}px`;
  }
  if (typeof effLayout.paddingX === 'number') {
    el.style.paddingLeft = `${effLayout.paddingX}px`;
    el.style.paddingRight = `${effLayout.paddingX}px`;
  }
  if (typeof effLayout.marginY === 'number') {
    el.style.marginTop = `${effLayout.marginY}px`;
    el.style.marginBottom = `${effLayout.marginY}px`;
  }
  if (typeof effLayout.columns === 'number') {
    el.style.setProperty('--hcms-cols', String(effLayout.columns));
    const grid = el.querySelector<HTMLElement>('.ledger-list, .three-col-grid, .two-col-grid, .product-grid, .articles-grid, .herocms-dyn-grid');
    if (grid) {
      grid.style.gridTemplateColumns = `repeat(${effLayout.columns}, minmax(0, 1fr))`;
    }
  }
  if (typeof effLayout.gap === 'number') {
    el.style.setProperty('--hcms-gap', `${effLayout.gap}px`);
  }

  el.classList.remove('herocms-hover-lift', 'herocms-hover-border', 'herocms-hover-scale');
  if (inter.hoverEffect && inter.hoverEffect !== 'none') {
    el.classList.add(`herocms-hover-${inter.hoverEffect}`);
  }

  if (adv.htmlId) el.id = adv.htmlId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (adv.ariaLabel) el.setAttribute('aria-label', sanitizeText(adv.ariaLabel));
  if (adv.cssClasses) {
    adv.cssClasses.split(/\s+/).filter(Boolean).forEach(cls => el.classList.add(cls));
  }

  el.setAttribute('data-cms-selected', selectedCompId === comp.id ? 'true' : 'false');
}

function applyScopedCustomCss(doc: CmsDocumentData): void {
  let tag = document.getElementById('herocms-scoped-custom-css') as HTMLStyleElement | null;
  if (!tag) {
    tag = document.createElement('style');
    tag.id = 'herocms-scoped-custom-css';
    document.head.appendChild(tag);
  }
  const page = findMatchingPage(doc);
  if (!page) return;
  const rules: string[] = [];
  for (const comp of page.components) {
    if (comp.advanced?.customCss) {
      const clean = sanitizeCustomCss(comp.advanced.customCss);
      if (clean) {
        rules.push(`[data-cms-id="${comp.id}"] { ${clean} }`);
      }
    }
  }
  tag.textContent = rules.join('\n');
}

function playComponentAnimation(compId: string, animName: string, duration = 0.65, delay = 0, loop = false): void {
  const el = document.querySelector<HTMLElement>(`[data-cms-id="${compId}"]`);
  if (!el || !animName || animName === 'none') return;
  const keyMap: Record<string, string> = {
    fadeInUp: 'hcmsFadeInUp',
    slideInLeft: 'hcmsSlideInLeft',
    zoomIn: 'hcmsZoomIn',
    blurFade: 'hcmsBlurFade',
    springPop: 'hcmsSpringPop',
    float: 'hcmsFloat',
    pulseGlow: 'hcmsPulseGlow'
  };
  const kf = keyMap[animName];
  if (!kf) return;
  el.style.animation = 'none';
  void el.offsetWidth;
  const iter = loop && (animName === 'float' || animName === 'pulseGlow') ? 'infinite' : '1';
  el.style.animation = `${kf} ${duration}s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s ${iter} both`;
}

export function applyCmsDocument(doc: CmsDocumentData): void {
  activeDoc = doc;
  ensureDynamicSectionStyles();
  applyDesignTokens(doc.designTokens);

  const page = findMatchingPage(doc);
  if (!page) return;

  tagBaseDomElements(page);

  const main = document.querySelector('main');
  const comps = page.components || [];
  const bodyComps = comps.filter(c => c.type !== 'navbar' && c.type !== 'business-navbar' && c.type !== 'footer');

  if (main) {
    const activeIds = new Set(bodyComps.map(c => c.id));
    main.querySelectorAll<HTMLElement>('.herocms-dynamic-section').forEach(dyn => {
      const id = dyn.getAttribute('data-cms-id');
      if (!id || !activeIds.has(id)) dyn.remove();
    });
  }

  for (const comp of comps) {
    let el = document.querySelector<HTMLElement>(`[data-cms-id="${comp.id}"]`);
    let isDynamic = false;
    if (!el && main && comp.type !== 'navbar' && comp.type !== 'business-navbar' && comp.type !== 'footer') {
      el = document.createElement('section');
      el.className = 'herocms-dynamic-section';
      el.setAttribute('data-cms-id', comp.id);
      el.setAttribute('data-cms-type', comp.type);
      el.setAttribute('data-cms-label', comp.name || comp.type);
      main.appendChild(el);
      isDynamic = true;
    } else if (el?.classList.contains('herocms-dynamic-section')) {
      isDynamic = true;
    }
    if (el) {
      applyComponentToElement(el, comp, isDynamic);
    }
  }

  if (main) {
    for (const comp of bodyComps) {
      const sec = main.querySelector<HTMLElement>(`:scope > [data-cms-id="${comp.id}"]`);
      if (sec) main.appendChild(sec);
    }
  }

  applyScopedCustomCss(doc);
  reportCanvasHeight();
}

function reportCanvasHeight(): void {
  if (!isEditorMode || window.parent === window) return;
  const h = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, 600);
  window.parent.postMessage({ type: 'herocms:canvas-height', payload: { height: h } }, window.location.origin);
}

function commitInlineEdit(el: HTMLElement): void {
  if (activeInlineEl !== el) return;
  el.removeAttribute('contenteditable');
  const nextVal = (el.textContent || '').trim();
  const compEl = el.closest<HTMLElement>('[data-cms-id]');
  const compId = compEl?.getAttribute('data-cms-id');
  const childId = el.getAttribute('data-cms-child');
  const fieldPath = el.getAttribute('data-cms-field');
  activeInlineEl = null;

  if (compId && fieldPath && nextVal !== activeInlineOriginal) {
    window.parent.postMessage(
      {
        type: 'herocms:inline-edit',
        payload: { componentId: compId, childId, fieldPath, value: nextVal }
      },
      window.location.origin
    );
  }
}

function bindEditorInteractions(): void {
  document.body.classList.add('herocms-edit-mode');
  ensureEditorChromeStyles();

  document.addEventListener('click', (e: MouseEvent) => {
    if (!isEditorMode || interactionMode !== 'edit') return;
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (activeInlineEl && activeInlineEl.contains(target)) return;

    const compEl = target.closest<HTMLElement>('[data-cms-id]');
    if (!compEl) return;

    e.preventDefault();
    e.stopPropagation();

    const compId = compEl.getAttribute('data-cms-id')!;
    const childEl = target.closest<HTMLElement>('[data-cms-child]');
    const childId = childEl?.getAttribute('data-cms-child') || null;
    const fieldHint = childEl?.getAttribute('data-cms-field') || null;

    selectedCompId = compId;
    selectedChildId = childId;

    document.querySelectorAll('[data-cms-selected]').forEach(n => n.setAttribute('data-cms-selected', 'false'));
    compEl.setAttribute('data-cms-selected', 'true');
    document.querySelectorAll('[data-cms-child-selected]').forEach(n => n.removeAttribute('data-cms-child-selected'));
    if (childEl) childEl.setAttribute('data-cms-child-selected', 'true');

    const rect = compEl.getBoundingClientRect();
    window.parent.postMessage(
      {
        type: 'herocms:component-selected',
        payload: {
          componentId: compId,
          childId,
          fieldHint,
          rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
        }
      },
      window.location.origin
    );
  }, true);

  document.addEventListener('dblclick', (e: MouseEvent) => {
    if (!isEditorMode || interactionMode !== 'edit') return;
    const target = e.target as HTMLElement | null;
    const editable = target?.closest<HTMLElement>('[data-cms-field]');
    if (!editable) return;
    e.preventDefault();
    e.stopPropagation();
    activeInlineEl = editable;
    activeInlineOriginal = (editable.textContent || '').trim();
    editable.setAttribute('contenteditable', 'true');
    editable.focus();
  }, true);

  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (!activeInlineEl) return;
    if (e.key === 'Escape') {
      activeInlineEl.textContent = activeInlineOriginal;
      activeInlineEl.removeAttribute('contenteditable');
      activeInlineEl = null;
      e.preventDefault();
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      commitInlineEdit(activeInlineEl);
    }
  }, true);

  document.addEventListener('blur', (e: FocusEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && target === activeInlineEl) {
      commitInlineEdit(target);
    }
  }, true);
}

export async function initUniversalCmsAdapter(templateSlug: string, basePrefix: string): Promise<void> {
  if (window.__HEROCMS_ADAPTER_ACTIVE__) return;
  window.__HEROCMS_ADAPTER_ACTIVE__ = true;

  const params = new URLSearchParams(window.location.search);
  isEditorMode = params.get('herocms_editor') === '1' || window.parent !== window;

  if (window.__HEROCMS_CMS_DOCUMENT__) {
    applyCmsDocument(window.__HEROCMS_CMS_DOCUMENT__);
  } else {
    try {
      const resp = await fetch(`${basePrefix}cms-document.json`, { cache: 'no-store' });
      if (resp.ok) {
        const doc = (await resp.json()) as CmsDocumentData;
        applyCmsDocument(doc);
      }
    } catch {
      // Running standalone without cms-document.json
    }
  }

  if (isEditorMode) {
    bindEditorInteractions();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => reportCanvasHeight());
      ro.observe(document.body);
    }
  }

  window.addEventListener('message', (event: MessageEvent) => {
    if (event.origin && event.origin !== window.location.origin && event.origin !== 'null') return;
    const msg = event.data;
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;
    const payload = msg.payload || {};

    switch (msg.type) {
      case 'herocms:sync-document':
        if (payload.device) activeDevice = payload.device;
        if (payload.interactionMode) {
          interactionMode = payload.interactionMode;
          document.body.classList.toggle('herocms-edit-mode', interactionMode === 'edit');
        }
        if (payload.selectedComponentId !== undefined) selectedCompId = payload.selectedComponentId;
        if (payload.selectedChildId !== undefined) selectedChildId = payload.selectedChildId;
        if (payload.document) applyCmsDocument(payload.document as CmsDocumentData);
        break;

      case 'herocms:select-component':
        selectedCompId = payload.componentId || null;
        selectedChildId = payload.childId || null;
        document.querySelectorAll('[data-cms-id]').forEach(el => {
          el.setAttribute('data-cms-selected', el.getAttribute('data-cms-id') === selectedCompId ? 'true' : 'false');
        });
        document.querySelectorAll('[data-cms-child-selected]').forEach(n => n.removeAttribute('data-cms-child-selected'));
        if (selectedChildId) {
          document.querySelector(`[data-cms-child="${selectedChildId}"]`)?.setAttribute('data-cms-child-selected', 'true');
        }
        if (selectedCompId) {
          document.querySelector(`[data-cms-id="${selectedCompId}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        break;

      case 'herocms:set-device':
        if (payload.device) {
          activeDevice = payload.device;
          document.documentElement.setAttribute('data-herocms-device', activeDevice);
          if (activeDoc) applyCmsDocument(activeDoc);
        }
        break;

      case 'herocms:set-interaction-mode':
        if (payload.mode === 'edit' || payload.mode === 'interact') {
          interactionMode = payload.mode;
          document.body.classList.toggle('herocms-edit-mode', interactionMode === 'edit');
        }
        break;

      case 'herocms:replay-animation':
        if (payload.componentId && activeDoc) {
          const page = findMatchingPage(activeDoc);
          const comp = page?.components.find(c => c.id === payload.componentId);
          if (comp?.interactions?.animation) {
            playComponentAnimation(
              comp.id,
              comp.interactions.animation,
              comp.interactions.duration || 0.65,
              comp.interactions.delay || 0,
              Boolean(comp.interactions.loop)
            );
          }
        }
        break;
    }
  });

  if (isEditorMode && window.parent !== window) {
    window.parent.postMessage(
      {
        type: 'herocms:bridge-ready',
        payload: {
          templateSlug,
          pageSlug: getNormalizedPagePath(),
          height: Math.max(document.documentElement.scrollHeight, 720)
        }
      },
      window.location.origin
    );
  }
}
