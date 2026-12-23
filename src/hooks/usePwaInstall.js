import { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';

let savedDeferredPrompt = null;
const listeners = new Set();

function notifyListeners() {
  listeners.forEach((cb) => cb());
}

// Capture beforeinstallprompt immediately at module load so we never miss early fires
if (typeof window !== 'undefined' && !Capacitor.isNativePlatform()) {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    savedDeferredPrompt = e;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    savedDeferredPrompt = null;
    notifyListeners();
  });
}

function detectEnvironment() {
  if (typeof window === 'undefined') {
    return { isStandalone: true, isIos: false, isInAppBrowser: false };
  }
  const isStandalone =
    Capacitor.isNativePlatform() ||
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator.standalone === true;

  const ua = window.navigator.userAgent || '';
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  const isInAppBrowser =
    /WhatsApp|Instagram|FBAN|FBAV|FB_IAB|Telegram|Snapchat|Line\/|MicroMessenger|; wv\)/i.test(ua);

  return { isStandalone, isIos, isInAppBrowser };
}

export function usePwaInstall() {
  const [env, setEnv] = useState(detectEnvironment);
  const [canPrompt, setCanPrompt] = useState(() => Boolean(savedDeferredPrompt));

  useEffect(() => {
    const sync = () => {
      setEnv(detectEnvironment());
      setCanPrompt(Boolean(savedDeferredPrompt));
    };
    listeners.add(sync);
    const media = window.matchMedia?.('(display-mode: standalone)');
    media?.addEventListener?.('change', sync);
    return () => {
      listeners.delete(sync);
      media?.removeEventListener?.('change', sync);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (!savedDeferredPrompt) return 'unavailable';
    try {
      const promptEvent = savedDeferredPrompt;
      savedDeferredPrompt = null;
      notifyListeners();
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      return outcome === 'accepted' ? 'accepted' : 'dismissed';
    } catch {
      return 'unavailable';
    }
  }, []);

  return {
    isStandalone: env.isStandalone,
    isIos: env.isIos,
    isInAppBrowser: env.isInAppBrowser,
    canPrompt,
    triggerInstall,
  };
}
