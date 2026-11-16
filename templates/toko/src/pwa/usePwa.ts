import { ref } from 'vue';
import { useRegisterSW } from 'virtual:pwa-register/vue';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const isOnline = ref(typeof navigator !== 'undefined' ? navigator.onLine : true);
const installEvent = ref<BeforeInstallPromptEvent | null>(null);
const canInstall = ref(false);
const dismissedOfflineReady = ref(false);

let initialized = false;
let offlineReadyRef = ref(false);
let needRefreshRef = ref(false);
let updateServiceWorkerFn: (reloadPage?: boolean) => Promise<void> = async () => {};

function initSingletonPwa() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const isEditorIframe =
    new URLSearchParams(window.location.search).get('herocms_editor') === '1';
  const isTemplatePreview = window.location.pathname.startsWith('/preview/templates/');

  if (isEditorIframe || isTemplatePreview) {
    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker.getRegistrations().then(regs => {
        for (const reg of regs) {
          if (reg.scope.includes('/preview/')) {
            void reg.unregister();
          }
        }
      });
    }
  } else {
    const sw = useRegisterSW({ immediate: true });
    offlineReadyRef = sw.offlineReady;
    needRefreshRef = sw.needRefresh;
    updateServiceWorkerFn = sw.updateServiceWorker;
  }

  window.addEventListener('online', () => {
    isOnline.value = true;
  });
  window.addEventListener('offline', () => {
    isOnline.value = false;
  });
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    installEvent.value = e as BeforeInstallPromptEvent;
    canInstall.value = true;
  });
  window.addEventListener('appinstalled', () => {
    installEvent.value = null;
    canInstall.value = false;
  });
}

export function usePwaSupport() {
  initSingletonPwa();

  async function triggerInstall() {
    if (!installEvent.value) return false;
    await installEvent.value.prompt();
    const res = await installEvent.value.userChoice;
    installEvent.value = null;
    canInstall.value = false;
    return res.outcome === 'accepted';
  }

  return {
    isOnline,
    canInstall,
    offlineReady: offlineReadyRef,
    needRefresh: needRefreshRef,
    dismissedOfflineReady,
    triggerInstall,
    dismissOfflineReady: () => {
      offlineReadyRef.value = false;
      dismissedOfflineReady.value = true;
    },
    dismissNeedRefresh: () => {
      needRefreshRef.value = false;
    },
    confirmUpdate: () => updateServiceWorkerFn(true)
  };
}
