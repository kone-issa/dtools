/**
 * Browser notifications for finished timers. Permission is only requested from
 * an explicit user action (turning notifications on), never automatically, and
 * never again once the browser has denied it.
 */
export type NotificationStatus = 'unsupported' | 'default' | 'granted' | 'denied';

export function notificationStatus(): NotificationStatus {
  if (typeof window === 'undefined' || !('Notification' in window) || !window.isSecureContext) return 'unsupported';
  return Notification.permission;
}

/** Asks for permission if it has not been decided yet; otherwise returns the current decision. */
export async function requestNotificationPermission(): Promise<NotificationStatus> {
  const status = notificationStatus();
  if (status !== 'default') return status;
  try {
    return await Notification.requestPermission();
  } catch {
    return notificationStatus();
  }
}

/** Calls `listener` when the permission changes (e.g. in the browser's site settings). */
export function watchNotificationStatus(listener: (status: NotificationStatus) => void): () => void {
  if (notificationStatus() === 'unsupported') return () => {};
  let permission: PermissionStatus | null = null;
  let cancelled = false;
  const onChange = () => listener(notificationStatus());
  navigator.permissions
    ?.query({ name: 'notifications' })
    .then((result) => {
      if (cancelled) return;
      permission = result;
      result.addEventListener('change', onChange);
    })
    .catch(() => {});
  // Fallback for browsers without the Permissions API: re-read when the tab regains focus.
  window.addEventListener('focus', onChange);
  return () => {
    cancelled = true;
    permission?.removeEventListener('change', onChange);
    window.removeEventListener('focus', onChange);
  };
}

/**
 * Shows a notification. `tag` replaces an earlier notification with the same
 * tag instead of stacking a new one. Returns false when it could not be shown.
 */
export function showNotification(title: string, body: string, tag: string, onClick?: () => void): boolean {
  if (notificationStatus() !== 'granted') return false;
  try {
    const notification = new Notification(title, { body, tag, icon: '/favicon.svg' });
    notification.onclick = () => {
      window.focus();
      onClick?.();
      notification.close();
    };
    return true;
  } catch {
    // Some mobile browsers only allow notifications from a service worker.
    return false;
  }
}
