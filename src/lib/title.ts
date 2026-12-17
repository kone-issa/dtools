/**
 * Document title = optional prefix + page title. The prefix shows a running
 * timer in the browser tab (e.g. "04:59 · Countdown Timer · Dtools").
 */
let base = typeof document !== 'undefined' ? document.title : '';
let prefix = '';

function apply() {
  document.title = prefix ? `${prefix} · ${base}` : base;
}

export function setPageTitle(title: string): void {
  base = title;
  apply();
}

export function setTitlePrefix(next: string): void {
  if (next === prefix) return;
  prefix = next;
  apply();
}
