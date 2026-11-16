import { onMounted, onUnmounted, ref } from 'vue';
import { useRegisterSW } from 'virtual:pwa-register/vue';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePwaSupport() {
  const isOnline = ref(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const installEvent = ref<BeforeInstallPromptEvent | null>(null);
  const canInstall = ref(false);
  const dismissedOfflineReady = ref(false);

  const isEditorIframe =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('herocms_editor') === '1';

  const { offlineReady, needRefresh, updateServiceWorker } = isEditorIframe
    ? {
        offlineReady: ref(false),
        needRefresh: ref(false),
        updateServiceWorker: async () => {}
      }
    : useRegisterSW({
        immediate: true
      });

  const handleOnline = () => { isOnline.value = true; };
  const handleOffline = () => { isOnline.value = false; };
  const handleInstallPrompt = (e: Event) => {
    e.preventDefault();
    installEvent.value = e as BeforeInstallPromptEvent;
    canInstall.value = true;
  };
  const handleInstalled = () => {
    installEvent.value = null;
    canInstall.value = false;
  };

  onMounted(() => {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
  });

  onUnmounted(() => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
    window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
    window.removeEventListener('appinstalled', handleInstalled);
  });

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
    offlineReady,
    needRefresh,
    dismissedOfflineReady,
    triggerInstall,
    dismissOfflineReady: () => {
      offlineReady.value = false;
      dismissedOfflineReady.value = true;
    },
    dismissNeedRefresh: () => {
      needRefresh.value = false;
    },
    confirmUpdate: () => updateServiceWorker(true)
  };
}
