import { useSyncExternalStore } from "react";

function mediaStore(query) {
  return {
    subscribe(cb) {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    get: () => window.matchMedia(query).matches,
  };
}

const standalone = mediaStore("(display-mode: standalone)");

/** True when running as an installed app (Android/desktop PWA or iOS home-screen). */
export function useStandalone() {
  const mq = useSyncExternalStore(standalone.subscribe, standalone.get, () => false);
  return mq || window.navigator.standalone === true;
}

function subscribeOnline(cb) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

export function useOnline() {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
}
