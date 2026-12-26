/** True inside the Android/iOS app or a home screen shortcut. */
export const isApp = () =>
  !!(window as any).Capacitor?.isNativePlatform?.() ||
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as any).standalone === true;
