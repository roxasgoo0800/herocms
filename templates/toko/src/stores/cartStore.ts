import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { ProductItem, ProductVariantOption } from '../data/products';
import { useStoreCmsStore } from './storeCmsStore';

export interface CartEntry {
  productId: string;
  variantId: string;
  variantLabel: string;
  quantity: number;
}

export interface DetailedCartItem extends CartEntry {
  product: ProductItem;
  variantOption: ProductVariantOption;
  unitPrice: number;
  lineTotal: number;
}

export interface ToastItem {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export interface ConfirmedOrderSummary {
  orderRef: string;
  createdAtIso: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail?: string;
  buyerAddress: string;
  postalCode?: string;
  notes?: string;
  shippingZoneLabel: string;
  shippingEta: string;
  billableKg: number;
  paymentMethod: string;
  items: Array<{
    sku: string;
    name: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    imageUrl: string;
  }>;
  subtotal: number;
  shippingFee: number;
  grandTotal: number;
  waUrl: string;
  messageText: string;
}

function resolveTenantScope(): string {
  if (typeof window === 'undefined') return 'toko';
  const rawName = window.__HEROCMS_SITE_CONFIG__?.siteName;
  if (rawName && rawName.trim()) {
    const clean = rawName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (clean) return clean;
  }
  const tplMatch = window.location.pathname.match(/^\/preview\/templates\/([^/]+)\//);
  return tplMatch ? tplMatch[1] : 'toko';
}

const TENANT_SCOPE = resolveTenantScope();
const STORAGE_CART_KEY = `toko_cart_${TENANT_SCOPE}_v2`;
const LEGACY_CART_KEYS = ['karyaloka_cart_v2', 'karyaloka_cart_v1'];
const STORAGE_SEARCH_KEY = `toko_recent_searches_${TENANT_SCOPE}_v1`;
const STORAGE_ORDER_KEY = `toko_last_order_${TENANT_SCOPE}_v1`;
const STORAGE_VIEWED_KEY = `toko_recently_viewed_${TENANT_SCOPE}_v1`;
const STORAGE_WISHLIST_KEY = `toko_wishlist_${TENANT_SCOPE}_v1`;

function readWishlist(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_WISHLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(s => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

function readRecentlyViewed(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_VIEWED_KEY) || (TENANT_SCOPE === 'toko' ? localStorage.getItem('karyaloka_recently_viewed_v1') : null);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(s => typeof s === 'string').slice(0, 6) : [];
  } catch {
    return [];
  }
}

function readInitialCart(): CartEntry[] {
  try {
    const rawV2 = localStorage.getItem(STORAGE_CART_KEY) || (TENANT_SCOPE === 'toko' ? localStorage.getItem(LEGACY_CART_KEYS[0]) : null);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (Array.isArray(parsed)) return parsed;
    }
    if (TENANT_SCOPE === 'toko') {
      const rawV1 = localStorage.getItem(LEGACY_CART_KEYS[1]);
      if (rawV1) {
        const parsedV1 = JSON.parse(rawV1);
        if (Array.isArray(parsedV1)) {
          return parsedV1.map((item: any) => ({
            productId: String(item.productId || ''),
            variantId: String(item.variantId || ''),
            variantLabel: String(item.variant || item.variantLabel || 'Standar'),
            quantity: Math.max(1, Number(item.quantity) || 1)
          }));
        }
      }
    }
  } catch {
    // ignore restricted storage frames
  }
  return [];
}

function readRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_SEARCH_KEY) || (TENANT_SCOPE === 'toko' ? localStorage.getItem('karyaloka_recent_searches_v1') : null);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(s => typeof s === 'string').slice(0, 6) : [];
  } catch {
    return [];
  }
}

function readLastOrder(): ConfirmedOrderSummary | null {
  try {
    const raw =
      sessionStorage.getItem(STORAGE_ORDER_KEY) ||
      localStorage.getItem(STORAGE_ORDER_KEY) ||
      (TENANT_SCOPE === 'toko' ? sessionStorage.getItem('karyaloka_last_order_v1') || localStorage.getItem('karyaloka_last_order_v1') : null);
    return raw ? (JSON.parse(raw) as ConfirmedOrderSummary) : null;
  } catch {
    return null;
  }
}

export const useCartStore = defineStore('toko-cart', () => {
  const cms = useStoreCmsStore();
  const entries = ref<CartEntry[]>(readInitialCart());
  const toasts = ref<ToastItem[]>([]);
  const isMiniCartOpen = ref(false);
  const isSearchOpen = ref(false);
  const recentSearches = ref<string[]>(readRecentSearches());
  const recentlyViewedIds = ref<string[]>(readRecentlyViewed());
  const wishlistIds = ref<string[]>(readWishlist());
  const lastCatalogRoute = ref<string>('/catalog/');
  const lastOrder = ref<ConfirmedOrderSummary | null>(readLastOrder());
  let nextToastId = 1;

  function persistCart() {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(entries.value));
    } catch {
      // ignore storage errors
    }
  }

  function pushToast(message: string, tone: ToastItem['tone'] = 'success') {
    const id = nextToastId++;
    toasts.value.push({ id, message, tone });
    if (toasts.value.length > 3) {
      toasts.value.shift();
    }
    window.setTimeout(() => {
      dismissToast(id);
    }, 3200);
  }

  function dismissToast(id: number) {
    toasts.value = toasts.value.filter(t => t.id !== id);
  }

  function resolveVariant(product: ProductItem, variantIdOrLabel?: string): ProductVariantOption {
    if (!variantIdOrLabel) return product.variants[0];
    return (
      product.variants.find(
        v => v.id === variantIdOrLabel || v.label.toLowerCase() === variantIdOrLabel.toLowerCase()
      ) || product.variants[0]
    );
  }

  function addToCart(productId: string, variantIdOrLabel?: string, qty = 1, openDrawer = false) {
    const product = cms.products.find(p => p.id === productId || p.slug === productId);
    if (!product) {
      pushToast('Produk tidak ditemukan di katalog.', 'error');
      return false;
    }

    const variant = resolveVariant(product, variantIdOrLabel);
    if (!variant || variant.stock <= 0) {
      pushToast('Maaf, stok varian ini sedang habis.', 'warning');
      return false;
    }

    const existing = entries.value.find(
      e => e.productId === product.id && (e.variantId === variant.id || e.variantLabel === variant.label)
    );
    const requestedQty = Math.max(1, Math.floor(qty));
    const maxAllowed = Math.min(99, variant.stock);

    let wasCapped = false;
    if (existing) {
      const nextQty = Math.min(maxAllowed, existing.quantity + requestedQty);
      if (nextQty === existing.quantity && existing.quantity >= maxAllowed) {
        pushToast(`Batas stok varian ${variant.label} (${maxAllowed} unit) sudah tercapai.`, 'warning');
        return false;
      }
      wasCapped = existing.quantity + requestedQty > maxAllowed;
      existing.variantId = variant.id;
      existing.variantLabel = variant.label;
      existing.quantity = nextQty;
    } else {
      wasCapped = requestedQty > maxAllowed;
      entries.value.push({
        productId: product.id,
        variantId: variant.id,
        variantLabel: variant.label,
        quantity: Math.min(maxAllowed, requestedQty)
      });
    }

    persistCart();
    if (wasCapped) {
      pushToast(
        `${product.name} (${variant.label}) disesuaikan ke batas stok maksimal (${maxAllowed} unit).`,
        'warning'
      );
    } else {
      pushToast(`${product.name} (${variant.label}) masuk ke keranjang.`, 'success');
    }
    if (openDrawer) {
      isMiniCartOpen.value = true;
    }
    return true;
  }

  function updateQty(productId: string, variantId: string, delta: number) {
    const product = cms.products.find(p => p.id === productId);
    const target = entries.value.find(e => e.productId === productId && (e.variantId === variantId || e.variantLabel === variantId));
    if (!target) return;

    const variant = product ? resolveVariant(product, target.variantId || target.variantLabel) : undefined;
    const maxStock = variant ? Math.max(1, variant.stock) : 99;
    const next = target.quantity + delta;

    if (next <= 0) {
      removeItem(productId, variantId);
      return;
    }

    if (next > maxStock) {
      target.quantity = maxStock;
      pushToast(`Maksimal stok tersedia: ${maxStock} unit.`, 'warning');
    } else {
      target.quantity = next;
    }
    persistCart();
  }

  function updateItemVariant(productId: string, oldVariantId: string, newVariantId: string) {
    if (oldVariantId === newVariantId) return;
    const product = cms.products.find(p => p.id === productId);
    if (!product) return;
    const target = entries.value.find(e => e.productId === productId && (e.variantId === oldVariantId || e.variantLabel === oldVariantId));
    if (!target) return;

    const nextVar = resolveVariant(product, newVariantId);
    if (!nextVar || nextVar.stock <= 0) {
      pushToast('Varian tujuan sedang habis stok.', 'warning');
      return;
    }

    const duplicate = entries.value.find(
      e => e !== target && e.productId === productId && e.variantId === nextVar.id
    );
    if (duplicate) {
      duplicate.quantity = Math.min(nextVar.stock, duplicate.quantity + target.quantity);
      entries.value = entries.value.filter(e => e !== target);
    } else {
      target.variantId = nextVar.id;
      target.variantLabel = nextVar.label;
      target.quantity = Math.min(nextVar.stock, target.quantity);
    }
    persistCart();
    pushToast(`Varian diubah ke ${nextVar.label}.`, 'info');
  }

  function removeItem(productId: string, variantId: string) {
    entries.value = entries.value.filter(
      e => !(e.productId === productId && (e.variantId === variantId || e.variantLabel === variantId))
    );
    persistCart();
    pushToast('Item dihapus dari keranjang.', 'info');
  }

  function clearCart(silent = false) {
    entries.value = [];
    persistCart();
    if (!silent) {
      pushToast('Keranjang belanja telah dikosongkan.', 'info');
    }
  }

  function recordSearchTerm(term: string) {
    const clean = term.trim();
    if (!clean || clean.length < 2) return;
    const updated = [clean, ...recentSearches.value.filter(t => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    recentSearches.value = updated;
    try {
      localStorage.setItem(STORAGE_SEARCH_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }

  function clearSearchHistory() {
    recentSearches.value = [];
    try {
      localStorage.removeItem(STORAGE_SEARCH_KEY);
    } catch {
      // ignore
    }
  }

  function toggleWishlist(productId: string, productName?: string): boolean {
    if (!productId) return false;
    const exists = wishlistIds.value.includes(productId);
    const next = exists
      ? wishlistIds.value.filter(id => id !== productId)
      : [productId, ...wishlistIds.value];
    wishlistIds.value = next;
    try {
      localStorage.setItem(STORAGE_WISHLIST_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    pushToast(
      exists
        ? `${productName || 'Produk'} dihapus dari daftar favorit.`
        : `${productName || 'Produk'} disimpan ke daftar favorit.`,
      'info'
    );
    return !exists;
  }

  function isWishlisted(productId: string): boolean {
    return wishlistIds.value.includes(productId);
  }

  function clearWishlist() {
    wishlistIds.value = [];
    try {
      localStorage.removeItem(STORAGE_WISHLIST_KEY);
    } catch {
      // ignore
    }
    pushToast('Daftar favorit telah dikosongkan.', 'info');
  }

  function setLastCatalogRoute(fullPath: string) {
    if (fullPath && fullPath.startsWith('/catalog')) {
      lastCatalogRoute.value = fullPath;
    }
  }

  function recordViewedProduct(productId: string) {
    if (!productId) return;
    const next = [productId, ...recentlyViewedIds.value.filter(id => id !== productId)].slice(0, 6);
    recentlyViewedIds.value = next;
    try {
      localStorage.setItem(STORAGE_VIEWED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function saveOrderConfirmation(order: ConfirmedOrderSummary) {
    lastOrder.value = order;
    try {
      const payload = JSON.stringify(order);
      sessionStorage.setItem(STORAGE_ORDER_KEY, payload);
      localStorage.setItem(STORAGE_ORDER_KEY, payload);
    } catch {
      // ignore
    }
  }

  const detailedItems = computed<DetailedCartItem[]>(() => {
    const out: DetailedCartItem[] = [];
    for (const entry of entries.value) {
      const prod = cms.products.find(p => p.id === entry.productId);
      if (!prod) continue;
      const variantOption = resolveVariant(prod, entry.variantId || entry.variantLabel);
      const unitPrice = Math.max(0, prod.price + (variantOption.priceDelta || 0));
      out.push({
        ...entry,
        variantId: variantOption.id,
        variantLabel: variantOption.label,
        product: prod,
        variantOption,
        unitPrice,
        lineTotal: unitPrice * entry.quantity
      });
    }
    return out;
  });

  const totalQty = computed(() => detailedItems.value.reduce((s, i) => s + i.quantity, 0));
  const subtotal = computed(() => detailedItems.value.reduce((s, i) => s + i.lineTotal, 0));
  const totalWeightGrams = computed(() =>
    detailedItems.value.reduce((s, i) => s + i.product.weightGrams * i.quantity, 0)
  );

  return {
    entries,
    detailedItems,
    totalQty,
    subtotal,
    totalWeightGrams,
    toasts,
    isMiniCartOpen,
    isSearchOpen,
    recentSearches,
    recentlyViewedIds,
    wishlistIds,
    lastCatalogRoute,
    lastOrder,
    pushToast,
    dismissToast,
    addToCart,
    updateQty,
    updateItemVariant,
    removeItem,
    clearCart,
    recordSearchTerm,
    clearSearchHistory,
    recordViewedProduct,
    toggleWishlist,
    isWishlisted,
    clearWishlist,
    setLastCatalogRoute,
    saveOrderConfirmation,
    openMiniCart: () => { isMiniCartOpen.value = true; },
    closeMiniCart: () => { isMiniCartOpen.value = false; },
    openSearch: () => { isSearchOpen.value = true; },
    closeSearch: () => { isSearchOpen.value = false; }
  };
});
