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
  const swRegistered = ref(false);
  const registrationError = ref<string | null>(null);
  const dismissedOfflineReady = ref(false);

  const isPreviewOrEditor =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('herocms_editor') === '1' ||
      window.location.pathname.startsWith('/preview/templates/'));

  const { offlineReady, needRefresh, updateServiceWorker } = isPreviewOrEditor
    ? {
        offlineReady: ref(false),
        needRefresh: ref(false),
        updateServiceWorker: async () => {}
      }
    : useRegisterSW({
        immediate: true,
        onRegisteredSW(_swUrl, registration) {
          swRegistered.value = Boolean(registration);
        },
        onRegisterError(err) {
          registrationError.value = err instanceof Error ? err.message : String(err);
        }
      });

  const handleOnline = () => {
    isOnline.value = true;
  };
  const handleOffline = () => {
    isOnline.value = false;
  };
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

  function dismissOfflineReady() {
    offlineReady.value = false;
    dismissedOfflineReady.value = true;
  }

  function dismissNeedRefresh() {
    needRefresh.value = false;
  }

  async function confirmUpdate() {
    await updateServiceWorker(true);
  }

  return {
    isOnline,
    canInstall,
    swRegistered,
    registrationError,
    offlineReady,
    needRefresh,
    dismissedOfflineReady,
    triggerInstall,
    dismissOfflineReady,
    dismissNeedRefresh,
    confirmUpdate
  };
}
