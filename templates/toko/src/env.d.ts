/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/vue" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>;
  export default component;
}

export interface SitePwaConfig {
  enabled?: boolean;
  name?: string;
  shortName?: string;
  description?: string;
  themeColor?: string;
  backgroundColor?: string;
  display?: 'standalone' | 'minimal-ui' | 'browser';
  startUrl?: string;
  iconUrl?: string;
}

export interface TokoSiteConfig {
  siteName?: string;
  brandMark?: string;
  logoUrl?: string;
  roleOrHeadline?: string;
  bioIntro?: string;
  accentColor?: string;
  themeMode?: 'light' | 'dark';
  headingFont?: string;
  bodyFont?: string;
  whatsappNumber?: string;
  storeCity?: string;
  storeAddress?: string;
  storeEmail?: string;
  operatingHours?: string;
  dispatchCutoff?: string;
  freeShippingThreshold?: number;
  returnWindowDays?: number;
  announcementText?: string;
  footerCopyright?: string;
  pwa?: SitePwaConfig;
}

declare global {
  interface Window {
    __HEROCMS_SITE_CONFIG__?: TokoSiteConfig;
  }
}
