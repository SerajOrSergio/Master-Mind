// Shared MUN payment helpers (admin + receptionist).
// MUN fees live in their own database (/api/mun-payments, database/mun-payments.json)
// and are linked to a MUN student by munId — they are never mixed with the
// session-form payments. Every page that shows MUN money uses these helpers so
// the Paid / Partial / Unpaid rules are identical everywhere.
//
// There is deliberately no "Subscribed" action for MUN: a MUN fee is only ever
// Pending, Paid, Partial or Unpaid.

export interface MunPayment {
  id?: number;
  munId?: number;
  priceTag?: number | string;
  amount?: number | string;
  status?: string;
  note?: string;
  updatedAt?: string;
}

export function munPayEscape(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  } as any)[m]);
}

export function munPayStudentName(mun: any) {
  const first = String((mun && mun.studentName) || '').trim();
  const last = String((mun && mun.surname) || '').trim();
  return [first, last].filter(Boolean).join(' ') || '-';
}

export function munPayStatusKey(payment: MunPayment | null | undefined) {
  return String((payment && payment.status) || '').trim().toLowerCase();
}

// Status chips reuse the same palette as the Payments / Paid / Partial /
// Unpaid pages, so a MUN fee reads exactly like a session payment.
export function munPayBadgeHtml(status: string | null | undefined) {
  const key = String(status || '').trim().toLowerCase();
  if (!key || key === 'pending') {
    return '<span class="mun-pay-badge status-pending">Pending</span>';
  }
  if (key === 'paid') return '<span class="mun-pay-badge status-paid">Paid</span>';
  if (key === 'partial') return '<span class="mun-pay-badge status-partial">Partial</span>';
  if (key === 'unpaid') return '<span class="mun-pay-badge status-unpaid">Unpaid</span>';
  return `<span class="mun-pay-badge status-pending">${munPayEscape(status)}</span>`;
}

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function munPayMissing(payment: MunPayment | null | undefined) {
  const price = num(payment && payment.priceTag);
  const amount = num(payment && payment.amount);
  if (price <= 0) return '';
  return String(Math.max(price - amount, 0));
}

export async function munPayLoadAll(): Promise<{ mun: any[]; payments: MunPayment[] }> {
  const [munRes, payRes] = await Promise.all([
    fetch('/api/mun', { cache: 'no-store' }),
    fetch('/api/mun-payments', { cache: 'no-store' })
  ]);
  if (!munRes.ok) throw new Error(`Could not load MUN students (${munRes.status})`);
  const mun = await munRes.json();
  let payments: MunPayment[] = [];
  if (payRes.ok) {
    try {
      const list = await payRes.json();
      payments = Array.isArray(list) ? list : [];
    } catch (e) {
      payments = [];
    }
  }
  return { mun: Array.isArray(mun) ? mun : [], payments };
}

export function munPayFind(payments: MunPayment[], munId) {
  if (munId === undefined || munId === null) return null;
  return (payments || []).find(p => String(p.munId) === String(munId)) || null;
}

export async function munPaySave(munId, fields: Partial<MunPayment>): Promise<MunPayment> {
  const res = await fetch('/api/mun-payments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ munId, ...fields })
  });
  if (!res.ok) {
    let message = `Failed to save MUN payment (${res.status}).`;
    try {
      const err = await res.json();
      if (err && err.error) message = err.error;
    } catch (e) { /* keep the generic message */ }
    throw new Error(message);
  }
  return await res.json();
}

// Delete a whole MUN student with their fee row. Used by the Delete action on
// the Paid / Partial / Unpaid pages so a priced card can be removed together
// with the student's data. The student is deleted first; if that succeeds the
// payment rows are cleaned up (best effort).
export async function munPayDeleteStudent(munId) {
  const res = await fetch(`/api/mun/${encodeURIComponent(String(munId))}`, { method: 'DELETE' });
  if (!res.ok) {
    let message = `Could not delete this MUN student (${res.status}).`;
    try {
      const err = await res.json();
      if (err && err.error) message = err.error;
    } catch (e) { /* keep the generic message */ }
    throw new Error(message);
  }
  await munPayDeleteForMun(munId);
}

// Delete a student's MUN payment rows (used when the MUN student is deleted).
export async function munPayDeleteForMun(munId) {
  try {
    const res = await fetch('/api/mun-payments', { cache: 'no-store' });
    if (!res.ok) return;
    const list = await res.json();
    const rows = (Array.isArray(list) ? list : []).filter(p => String(p.munId) === String(munId));
    for (const row of rows) {
      await fetch(`/api/mun-payments/${row.id}`, { method: 'DELETE' });
    }
  } catch (e) {
    /* deleting the student must still succeed if the payment cleanup fails */
  }
}

function munPayButtonsHtml() {
  return `
    <div class="mun-pay-buttons">
      <button type="button" class="mun-pay-btn status-paid mun-pay-btn-paid" title="Mark this MUN fee as fully paid">Paid</button>
      <button type="button" class="mun-pay-btn status-partial mun-pay-btn-partial" title="Mark this MUN fee as partly paid">Partial</button>
      <button type="button" class="mun-pay-btn status-unpaid mun-pay-btn-unpaid" title="Mark this MUN fee as unpaid">Unpaid</button>
    </div>
  `;
}

// One money input, used in its own table column on the payment pages and in
// the compact cell on the MUN registration table.
export function munPayInputHtml(payment: MunPayment | null | undefined, field: 'priceTag' | 'amount') {
  const value = num(payment && payment[field]);
  const cls = field === 'priceTag' ? 'mun-pay-price' : 'mun-pay-amount';
  const label = field === 'priceTag' ? 'Price tag' : 'Paid';
  return `<input type="number" min="0" step="1" class="form-control form-control-sm ${cls}" value="${value || ''}" placeholder="0" aria-label="${label}">`;
}

// Status column: one clean row of three 2.0 action chips. The active chip
// already shows the current state (solid), so no extra badge is stacked above
// the buttons — that was overlapping and squeezing the controls.
export function munPayStatusCellHtml(payment: MunPayment | null | undefined) {
  return `
    <div class="mun-status-cell">
      ${munPayButtonsHtml()}
    </div>
  `;
}

// The compact payment control used on the MUN registration tables: price,
// amount, missing amount, state and the three status buttons.
export function munPayCellHtml(payment: MunPayment | null | undefined) {
  return `
    <div class="mun-pay-cell">
      <div class="mun-pay-inputs">
        <label class="mun-pay-field">
          <span>Price tag</span>
          ${munPayInputHtml(payment, 'priceTag')}
        </label>
        <label class="mun-pay-field">
          <span>Paid</span>
          ${munPayInputHtml(payment, 'amount')}
        </label>
        <span class="mun-pay-missing" title="Price tag minus the amount paid">Missing: <span class="mun-pay-missing-value">${munPayEscape(munPayMissing(payment) || '0')}</span></span>
      </div>
      ${munPayButtonsHtml()}
    </div>
  `;
}

// Wire one payment cell. `onChange` runs after a successful save so listing
// pages can re-filter (a row that becomes Paid leaves the Pending/Unpaid list).
export function munPayWireCell(cell: HTMLElement, munId, payment: MunPayment | null, onChange?: (saved: MunPayment) => void) {
  if (!cell) return;
  const priceInput = cell.querySelector('.mun-pay-price') as HTMLInputElement | null;
  const amountInput = cell.querySelector('.mun-pay-amount') as HTMLInputElement | null;
  const badgeHost = cell.querySelector('.mun-pay-badge-host') as HTMLElement | null;
  const missingHost = cell.querySelector('.mun-pay-missing-value') as HTMLElement | null;
  const buttons = Array.from(cell.querySelectorAll('.mun-pay-btn')) as HTMLElement[];
  if (!priceInput || !amountInput) return;

  let record: MunPayment = { ...(payment || {}) };

  const refresh = () => {
    if (badgeHost) badgeHost.innerHTML = munPayBadgeHtml(munPayStatusKey(record));
    if (missingHost) {
      const missing = munPayMissing(record);
      missingHost.textContent = missing === '' ? '0' : missing;
      const missingCell = missingHost.closest('.mun-pay-missing-cell') as HTMLElement | null;
      if (missingCell) missingCell.classList.toggle('has-missing', Number(missing || 0) > 0);
    }
    const statusKey = munPayStatusKey(record);
    buttons.forEach(btn => {
      const key = btn.classList.contains('mun-pay-btn-paid') ? 'paid'
        : btn.classList.contains('mun-pay-btn-partial') ? 'partial'
        : btn.classList.contains('mun-pay-btn-unpaid') ? 'unpaid' : '';
      btn.classList.toggle('active', key === statusKey);
    });
  };

  const applyRecord = (next: MunPayment) => {
    record = { ...next };
    priceInput.value = num(next.priceTag) ? String(num(next.priceTag)) : '';
    amountInput.value = num(next.amount) ? String(num(next.amount)) : '';
    refresh();
  };

  const persist = async (fields: Partial<MunPayment>) => {
    try {
      const saved = await munPaySave(munId, fields);
      applyRecord(saved);
      if (onChange) onChange(saved);
    } catch (err: any) {
      alert(err && err.message ? err.message : 'Failed to save this MUN payment.');
    }
  };

  const saveFieldOnBlur = async () => {
    const price = num(priceInput.value);
    const amount = num(amountInput.value);
    if (price === num(record.priceTag) && amount === num(record.amount)) return;
    await persist({ priceTag: price, amount, status: record.status || 'Pending' });
  };
  priceInput.addEventListener('blur', saveFieldOnBlur);
  amountInput.addEventListener('blur', saveFieldOnBlur);
  priceInput.addEventListener('keydown', (event) => {
    if ((event as KeyboardEvent).key === 'Enter') { event.preventDefault(); priceInput.blur(); }
  });
  amountInput.addEventListener('keydown', (event) => {
    if ((event as KeyboardEvent).key === 'Enter') { event.preventDefault(); amountInput.blur(); }
  });

  const setStatus = async (nextStatus: string) => {
    let price = num(priceInput.value);
    let amount = num(amountInput.value);

    if (nextStatus === 'Paid') {
      if (price <= 0 && amount <= 0) {
        alert('Enter a price tag or the amount paid before marking this as Paid.');
        priceInput.focus();
        return;
      }
      // Paid means the full price was collected: fill the missing amount.
      if (price <= 0) price = amount;
      amount = price;
    } else if (nextStatus === 'Partial') {
      if (price <= 0) {
        alert('Enter the full price tag before marking this as Partial.');
        priceInput.focus();
        return;
      }
      if (amount <= 0) {
        alert('Enter the amount that was actually paid before marking this as Partial.');
        amountInput.focus();
        return;
      }
      if (amount >= price) {
        alert('The amount paid covers the full price tag. Use Paid instead.');
        return;
      }
    } else if (nextStatus === 'Unpaid') {
      // Nothing collected; the price tag stays so the debt is still visible.
      amount = 0;
    }

    await persist({ priceTag: price, amount, status: nextStatus });
  };

  buttons.forEach(btn => {
    // Do not let the price/amount blur fire (and save the OLD status) while a
    // status button is being clicked. Without this the blur and the click race,
    // so a row could be written back as Pending right after being marked Paid.
    btn.addEventListener('mousedown', (event) => event.preventDefault());
    btn.addEventListener('click', () => {
      const next = btn.classList.contains('mun-pay-btn-paid') ? 'Paid'
        : btn.classList.contains('mun-pay-btn-partial') ? 'Partial'
        : 'Unpaid';
      setStatus(next);
    });
  });

  refresh();
}

// A ready-made list page for the four MUN payment buckets:
//   status = null      -> students still waiting for a price (Pending)
//   status = 'paid'    -> Paid page
//   status = 'partial' -> Partial page
//   status = 'unpaid'  -> Unpaid page
export function munPayInitListPage(options: {
  containerId: string;
  status: string | null;
  emptyMessage: string;
  emptyIcon?: string;
  // Priced pages (Paid / Partial / Unpaid) allow deleting the student and
  // their fee. The pending intake page keeps delete on the Mun registration
  // table instead.
  allowDelete?: boolean;
}) {
  const container = document.getElementById(options.containerId);
  if (!container) return;

  const render = async () => {
    let data;
    try {
      data = await munPayLoadAll();
    } catch (err) {
      container.innerHTML = '<div class="mun-empty"><i class="bi bi-exclamation-triangle"></i>Could not load the MUN payments. Refresh the page to try again.</div>';
      return;
    }

    const rows = data.mun
      .map(student => ({ student, payment: munPayFind(data.payments, student.id) }))
      .filter(({ payment }) => {
        const key = munPayStatusKey(payment);
        if (options.status === null) return key === '' || key === 'pending';
        return key === options.status;
      });

    if (!rows.length) {
      const icon = options.emptyIcon || 'bi-cash';
      container.innerHTML = `<div class="mun-empty"><i class="bi ${icon}"></i>${munPayEscape(options.emptyMessage)}</div>`;
      return;
    }

    // Same card + table language as the Payments / Paid / Partial / Unpaid
    // pages: one 2.0 card with a quiet header and a clean data table.
    const section = document.createElement('section');
    section.className = 'payment-card mun-pay-card';
    section.innerHTML = `
      <div class="mun-pay-card-head">
        <div class="mun-pay-card-title"><i class="bi bi-people me-2"></i><span class="mun-pay-count-value">${rows.length}</span> MUN fee${rows.length === 1 ? '' : 's'}</div>
        <div class="mun-pay-card-meta">Paid / Partial / Unpaid moves a fee to that page</div>
      </div>
      <div class="table-responsive">
        <table class="table payment-card-table mun-pay-table align-middle mb-0">
          <thead>
            <tr>
              <th>#</th>
              <th>Student</th>
              <th>School</th>
              <th>Grade</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Price tag</th>
              <th>Amount</th>
              <th>Missing</th>
              <th>Status</th>
              ${options.allowDelete ? '<th class="text-center">Actions</th>' : ''}
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </div>
    `;
    const tbody = section.querySelector('tbody');

    rows.forEach(({ student, payment }, index) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${index + 1}</td>
        <td class="fw-semibold">${munPayEscape(munPayStudentName(student))}</td>
        <td>${munPayEscape(student.schoolName || '—')}</td>
        <td>${munPayEscape(student.grade || '—')}</td>
        <td>${munPayEscape(student.phoneNumber || '—')}</td>
        <td>${munPayEscape(student.role || '—')}</td>
        <td class="mun-pay-input-cell">${munPayInputHtml(payment, 'priceTag')}</td>
        <td class="mun-pay-input-cell">${munPayInputHtml(payment, 'amount')}</td>
        <td class="mun-pay-missing-cell"><span class="mun-pay-missing-value">${munPayMissing(payment) || '0'}</span></td>
        <td class="mun-status-column">${munPayStatusCellHtml(payment)}</td>
        ${options.allowDelete ? `<td class="mun-row-actions">
          <button type="button" class="mun-delete-row" title="Delete this MUN student and their payment data">
            <i class="bi bi-trash me-1"></i>Delete
          </button>
        </td>` : ''}
      `;
      if (tbody) tbody.appendChild(tr);
      // Wire against the whole row: the inputs, missing value and status chips
      // live in their own columns, like the other payment tables.
      munPayWireCell(tr, student.id, payment, (saved) => {
        // Same behaviour as the session-form Paid / Partial / Unpaid pages:
        // once the new status no longer belongs in this bucket, the row leaves
        // this page at once (it is now on its Paid / Partial / Unpaid page).
        const key = munPayStatusKey(saved);
        const staysHere = options.status === null
          ? key === '' || key === 'pending'
          : key === options.status;
        if (staysHere) return;

        tr.remove();
        const remaining = section.querySelectorAll('tbody tr').length;
        const title = section.querySelector('.mun-pay-card-title');
        if (title) {
          title.innerHTML = `<i class="bi bi-people me-2"></i><span class="mun-pay-count-value">${remaining}</span> MUN fee${remaining === 1 ? '' : 's'}`;
        }
        if (!remaining) render();
      });

      const deleteBtn = options.allowDelete
        ? tr.querySelector('.mun-delete-row') as HTMLElement | null
        : null;
      if (deleteBtn) {
        deleteBtn.addEventListener('click', async () => {
          const name = munPayStudentName(student);
          const ok = window.confirm(
            `Delete ${name} from Mun and remove their payment data?\n\n` +
            'This deletes the student record and their MUN fee. It cannot be undone.'
          );
          if (!ok) return;
          deleteBtn.setAttribute('disabled', 'disabled');
          try {
            await munPayDeleteStudent(student.id);
            await render();
          } catch (err: any) {
            deleteBtn.removeAttribute('disabled');
            alert(err && err.message ? err.message : 'Failed to delete this MUN student.');
          }
        });
      }
    });

    container.replaceChildren(section);
  };

  render();
}
