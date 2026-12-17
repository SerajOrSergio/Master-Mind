// Header notification bell (admin + receptionist portals).
//
// Loaded by page-boot.ts only when the injected header actually contains a
// bell, so coordinator/teacher headers are untouched. Reads the pending
// unpaid/partial totals from payments.json, badges the bell, opens a small
// panel on click, and pops a reminder for 5 seconds once per browser session
// when there is work waiting.
//
// The bell links into the existing unpaid/partial pages with ?open=1, which
// makes those pages expand the first matching card and scroll to it.

const STYLES_HREF = '/src/components/notifications/notifications.css';
const PAYMENTS_URL = '/database/teacher-portal/payments.json';
const POPUP_DURATION = 5000;

type Portal = 'admin' | 'receptionist';

interface NotificationItem {
  key: string;
  label: string;
  count: number;
  href: string;
  icon: string;
}

let setupDone = false;
let boundDocumentClick = false;
let currentItems: NotificationItem[] = [];
let currentTotal = 0;

function getPortal(): Portal {
  return location.pathname.includes('/receptionist/') ? 'receptionist' : 'admin';
}

function injectStyles(): void {
  if (document.querySelector(`link[href="${STYLES_HREF}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = STYLES_HREF;
  document.head.appendChild(link);
}

async function loadItems(): Promise<NotificationItem[]> {
  const portal = getPortal();
  const base = portal === 'receptionist' ? '/src/pages/receptionist' : '/src/pages/admin';

  let payments: any[] = [];
  try {
    const res = await fetch(PAYMENTS_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    payments = await res.json();
  } catch (err) {
    console.warn('Could not load notifications:', err);
    return [];
  }

  const countStudents = (status: string): number => {
    const seen = new Set<string>();
    payments.forEach(p => {
      if (String(p.status || '').trim().toLowerCase() !== status) return;
      seen.add(String(p.studentId ?? p.studentName ?? p.id));
    });
    return seen.size;
  };

  return [
    {
      key: 'unpaid',
      label: 'unpaid student',
      count: countStudents('unpaid'),
      href: `${base}/unpaid/unpaid.html?open=1`,
      icon: 'bi-exclamation-circle',
    },
    {
      key: 'partial',
      label: 'partial student',
      count: countStudents('partial'),
      href: `${base}/partial/partial.html?open=1`,
      icon: 'bi-hourglass-split',
    },
  ].filter(item => item.count > 0);
}

function plural(count: number, label: string): string {
  return `${count} ${label}${count === 1 ? '' : 's'}`;
}

function buildItemsHtml(items: NotificationItem[]): string {
  return items
    .map(
      item => `
        <a class="notification-item" href="${item.href}">
          <span class="notification-item-icon"><i class="bi ${item.icon}"></i></span>
          <span class="notification-item-text">${plural(item.count, item.label)} waiting</span>
          <span class="notification-item-count">${item.count}</span>
        </a>`
    )
    .join('');
}

function setupPanels(items: NotificationItem[], total: number): void {
  document.querySelectorAll<HTMLElement>('.notification-wrap').forEach(wrap => {
    wrap.querySelector('.notification-panel')?.remove();

    const panel = document.createElement('div');
    panel.className = 'notification-panel';
    panel.hidden = true;
    panel.innerHTML = `
      <div class="notification-panel-header">Notifications</div>
      ${
        items.length
          ? buildItemsHtml(items)
          : '<div class="notification-empty">Nothing pending right now.</div>'
      }
    `;
    wrap.appendChild(panel);
  });

  document.querySelectorAll<HTMLElement>('.notification-badge').forEach(badge => {
    badge.textContent = String(total);
    badge.hidden = total === 0;
  });

  document.querySelectorAll<HTMLElement>('.notification-btn').forEach(btn => {
    btn.classList.toggle('has-pending', total > 0);
  });
}

function setupToggle(): void {
  document.querySelectorAll<HTMLElement>('.notification-btn').forEach(btn => {
    if (btn.dataset.notifyBound === '1') return;
    btn.dataset.notifyBound = '1';
    btn.addEventListener('click', event => {
      event.stopPropagation();
      const wrap = btn.closest('.notification-wrap');
      const panel = wrap?.querySelector<HTMLElement>('.notification-panel');
      if (!panel) return;
      const willOpen = panel.hidden;
      document
        .querySelectorAll<HTMLElement>('.notification-panel')
        .forEach(other => (other.hidden = true));
      panel.hidden = !willOpen;
    });
  });

  if (!boundDocumentClick) {
    boundDocumentClick = true;
    document.addEventListener('click', () => {
      document
        .querySelectorAll<HTMLElement>('.notification-panel')
        .forEach(panel => (panel.hidden = true));
    });
  }
}

function shouldShowPopup(portal: Portal): boolean {
  try {
    return sessionStorage.getItem(`notify-popup-shown:${portal}`) !== '1';
  } catch {
    return true;
  }
}

function markPopupShown(portal: Portal): void {
  try {
    sessionStorage.setItem(`notify-popup-shown:${portal}`, '1');
  } catch {
    /* storage unavailable — the popup may repeat, which is harmless */
  }
}

function showPopup(items: NotificationItem[], total: number): void {
  const portal = getPortal();
  if (!items.length || !shouldShowPopup(portal)) return;
  markPopupShown(portal);

  const popup = document.createElement('div');
  popup.className = 'mm-notify-popup';
  popup.setAttribute('role', 'status');
  popup.innerHTML = `
    <div class="mm-notify-popup-header">
      <i class="bi bi-bell"></i>
      <span>You have ${plural(total, 'student')} waiting</span>
      <button class="mm-notify-popup-close" type="button" aria-label="Dismiss">&times;</button>
    </div>
    ${buildItemsHtml(items)}
  `;
  document.body.appendChild(popup);

  const close = (): void => {
    popup.classList.remove('show');
    setTimeout(() => popup.remove(), 300);
  };
  popup.querySelector('.mm-notify-popup-close')?.addEventListener('click', close);
  requestAnimationFrame(() => popup.classList.add('show'));
  setTimeout(close, POPUP_DURATION);
}

// Re-reads the pending totals and repaints the badge/panel. Exposed globally
// so pages that change a payment's status (e.g. the Paid page) can update the
// bell in place instead of waiting for the next navigation.
async function refreshNotifications(): Promise<void> {
  if (!document.querySelector('.notification-btn')) return;
  currentItems = await loadItems();
  currentTotal = currentItems.reduce((sum, item) => sum + item.count, 0);
  setupPanels(currentItems, currentTotal);
  setupToggle();
}

(window as any).refreshNotifications = refreshNotifications;

export async function setupNotifications(): Promise<void> {
  if (setupDone) return;
  if (!document.querySelector('.notification-btn')) return;
  setupDone = true;

  injectStyles();
  await refreshNotifications();
  showPopup(currentItems, currentTotal);
}
