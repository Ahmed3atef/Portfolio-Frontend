export const BOOT_SESSION_KEY = "boot-seen";

/** The boot sequence plays once per browser session. */
export function shouldShowBoot() {
  try {
    return sessionStorage.getItem(BOOT_SESSION_KEY) !== "1";
  } catch {
    return false;
  }
}

export function markBootSeen() {
  try {
    sessionStorage.setItem(BOOT_SESSION_KEY, "1");
  } catch {
    /* private mode: ignore */
  }
}
