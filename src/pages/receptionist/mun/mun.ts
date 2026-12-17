// Mun Page Logic (receptionist)
// Loads /api/mun, handles the create form (Student details / Emergency contact
// tabs), inline table editing, search and delete — same pattern as the
// Teachers and Students pages.

import { pushAction, createDeleteAction, createEditAction, createAddAction } from '/assist/undo-manager.js';
import {
  munPayLoadAll, munPayFind, munPayDeleteForMun, munPayCellHtml, munPayWireCell, munPayStatusKey,
  type MunPayment
} from '/src/pages/mun/mun-payments-shared.js';

const MUN_FIELDS = [
  { key: 'studentName', label: 'Student name' },
  { key: 'surname', label: 'Surname' },
  { key: 'schoolName', label: 'School' },
  { key: 'grade', label: 'Grade' },
  { key: 'phoneNumber', label: 'Phone' },
  { key: 'emailAddress', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'emergencyName', label: 'Emergency name' },
  { key: 'emergencySurname', label: 'Emergency surname' },
  { key: 'emergencyPhone', label: 'Emergency phone' }
];

let munData: any[] = [];
let munGrades: string[] = [];
// MUN fees live in their own database (database/mun-payments.json), linked
// to each student by munId — never mixed with the session-form payments.
let munPayments: MunPayment[] = [];

function munEscape(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  } as any)[m]);
}

function munValue(elId) {
  const el = document.getElementById(elId) as HTMLInputElement | null;
  return el ? el.value.trim() : '';
}

document.addEventListener('DOMContentLoaded', () => {
  // Grade suggestions from the grades database (still a free text field).
  fetch('/database/grades.json')
    .then(res => res.json())
    .then(grades => {
      munGrades = (Array.isArray(grades) ? grades : [])
        .map(grade => String((grade && grade.name) || grade || '').trim())
        .filter(name => name);
      const list = document.getElementById('munGradeOptions');
      if (!list) return;
      munGrades.forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        list.appendChild(option);
      });
    })
    .catch(() => { /* grade suggestions are optional */ });

  loadStudentPicker();

  const form = document.getElementById('munForm') as HTMLFormElement | null;
  if (form) form.addEventListener('submit', handleMunSubmit);

  const searchInput = document.getElementById('munSearchInput') as HTMLInputElement | null;
  if (searchInput) {
    searchInput.addEventListener('input', () => renderMunTable(filterMun(searchInput.value)));
  }

  loadMun();
});

// Students already saved in /database/students.json can be picked here to fill
// the name unit. Picking one only fills the form — it never writes to
// students.json, so new Mun names stay Mun-only. The field uses the same
// Choices.js searchable dropdown as the Subscription page instead of a long
// native option list.
function loadStudentPicker() {
  const picker = document.getElementById('munStudentPicker') as HTMLSelectElement | null;
  if (!picker) return;

  const applyPickedName = () => {
    const picked = String(picker.value || '').trim();
    if (!picked) return;
    const parts = picked.split(/\s+/);
    const nameInput = document.getElementById('munStudentName') as HTMLInputElement | null;
    const surnameInput = document.getElementById('munSurname') as HTMLInputElement | null;
    if (nameInput) nameInput.value = parts[0] || '';
    if (surnameInput) surnameInput.value = parts.slice(1).join(' ');
    if (surnameInput && !surnameInput.value) surnameInput.focus();
    else if (nameInput) nameInput.focus();
  };

  fetch('/database/students.json', { cache: 'no-store' })
    .then(res => res.json())
    .then(students => {
      const list = (Array.isArray(students) ? students : [])
        .map(student => String((student && (student.studentName || `${student.firstName || ''} ${student.surname || ''}`)) || '').trim())
        .filter(name => name);
      const known = Array.from(new Set(list)).sort((a, b) => a.localeCompare(b));

      while (picker.options.length > 1) picker.remove(1);
      known.forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        picker.appendChild(option);
      });

      const ChoicesCtor = (window as any).Choices;
      if (ChoicesCtor) {
        const existing = (picker as any).choicesInstance;
        if (existing) existing.destroy();
        (picker as any).choicesInstance = new ChoicesCtor(picker, {
          searchEnabled: true,
          itemSelectText: '',
          shouldSort: false,
          removeItemButton: false,
          allowHTML: false,
          placeholder: true,
          placeholderValue: 'Search your students by name…'
        });
      }
      picker.addEventListener('change', applyPickedName);
    })
    .catch(() => { /* the picker is optional — manual typing still works */ });
}

// A student stays on this registration list only while their MUN fee is still
// waiting for a status. Once it is marked Paid / Partial / Unpaid the student
// moves to that payment page (same behaviour as the session-form Payments
// intake list).
function munPaymentPending(record) {
  const key = munPayStatusKey(munPayFind(munPayments, record.id));
  return key === '' || key === 'pending';
}

function filterMun(term) {
  const query = String(term || '').trim().toLowerCase();
  const pending = munData.filter(munPaymentPending);
  if (!query) return pending;
  return pending.filter(record =>
    MUN_FIELDS.some(field => String(record[field.key] || '').toLowerCase().includes(query))
  );
}

async function loadMun() {
  try {
    const data = await munPayLoadAll();
    munData = data.mun;
    munPayments = data.payments;
  } catch (err) {
    munData = [];
    munPayments = [];
    const container = document.getElementById('munTableContainer');
    if (container) {
      container.innerHTML = '<div class="mun-empty"><i class="bi bi-exclamation-triangle"></i>Could not load the MUN list. Refresh the page to try again.</div>';
    }
    return;
  }
  const searchInput = document.getElementById('munSearchInput') as HTMLInputElement | null;
  renderMunTable(filterMun(searchInput ? searchInput.value : ''));
}

function renderMunTable(rows) {
  const container = document.getElementById('munTableContainer');
  if (!container) return;

  if (!rows.length) {
    const hasStudents = munData.length > 0;
    const hasPending = munData.some(munPaymentPending);
    const searchInput = document.getElementById('munSearchInput') as HTMLInputElement | null;
    const searching = !!(searchInput && searchInput.value.trim());
    container.innerHTML = !hasStudents
      ? '<div class="mun-empty"><i class="bi bi-globe-americas"></i>No MUN students yet — fill the form above to add the first one.</div>'
      : !hasPending
        ? '<div class="mun-empty"><i class="bi bi-check2-circle"></i>All MUN fees are priced. Marked students are on the Mun Paid, Mun Partial and Mun Unpaid pages.</div>'
        : searching
          ? '<div class="mun-empty"><i class="bi bi-search"></i>No MUN students match your search.</div>'
          : '<div class="mun-empty"><i class="bi bi-check2-circle"></i>No students are waiting for a price.</div>';
    return;
  }

  const table = document.createElement('table');
  table.className = 'table table-bordered table-hover align-middle mun-table';
  const head = ['#'].concat(MUN_FIELDS.map(field => field.label)).concat(['Payment', 'Actions']);
  table.innerHTML = `<thead class="table-light"><tr>${head.map(label => `<th>${munEscape(label)}</th>`).join('')}</tr></thead><tbody></tbody>`;
  const tbody = table.querySelector('tbody');

  rows.forEach((record, index) => {
    const tr = document.createElement('tr');
    const cells = MUN_FIELDS.map(field => {
      const value = String(record[field.key] || '');
      return `<td class="editable${value ? '' : ' mun-empty-cell'}" data-field="${field.key}" data-id="${record.id}" title="Click to edit ${munEscape(field.label.toLowerCase())}">${value ? munEscape(value) : '—'}</td>`;
    }).join('');
    const payment = munPayFind(munPayments, record.id);
    tr.innerHTML = `
      <td>${index + 1}</td>
      ${cells}
      <td class="mun-pay-table-cell">${munPayCellHtml(payment)}</td>
      <td class="mun-actions">
        <button type="button" class="btn btn-sm btn-outline-danger" data-delete-id="${record.id}" title="Delete this MUN student">
          <i class="bi bi-trash me-1"></i>Delete
        </button>
      </td>
    `;
    if (tbody) tbody.appendChild(tr);
  });

  container.replaceChildren(table);

  table.querySelectorAll('td.editable').forEach(cell => {
    cell.addEventListener('click', () => startMunCellEdit(cell as HTMLTableCellElement));
  });
  // Wire the Paid / Partial / Unpaid controls to the student's own MUN fee row.
  rows.forEach((record, index) => {
    const tr = tbody ? tbody.children[index] as HTMLElement : null;
    const payCell = tr ? tr.querySelector('.mun-pay-table-cell') as HTMLElement : null;
    if (payCell) {
      munPayWireCell(payCell, record.id, munPayFind(munPayments, record.id), (saved) => {
        // Keep the local ledger in step. Saving just the price/amount keeps the
        // row here (and must not rebuild the table under the user's cursor);
        // only a real status moves the student to its payment page.
        const idx = munPayments.findIndex(p => String(p.munId) === String(record.id));
        if (idx >= 0) munPayments[idx] = saved; else munPayments.push(saved);
        const key = munPayStatusKey(saved);
        if (key === '' || key === 'pending') return;
        const searchInput = document.getElementById('munSearchInput') as HTMLInputElement | null;
        renderMunTable(filterMun(searchInput ? searchInput.value : ''));
      });
    }
  });
  table.querySelectorAll('[data-delete-id]').forEach(button => {
    button.addEventListener('click', () => deleteMun((button as HTMLElement).dataset.deleteId));
  });
}

function startMunCellEdit(cell: HTMLTableCellElement) {
  if (cell.querySelector('input, select')) return;
  const field = cell.dataset.field;
  const id = cell.dataset.id;
  const record = munData.find(item => String(item.id) === String(id));
  if (!field || !record) return;

  const oldValue = String(record[field] || '');
  let control: HTMLInputElement | HTMLSelectElement;

  // Grade opens a dropdown of the grades saved in /database/grades.json (plus
  // the value already in the row), so a grade can be adjusted instead of typed.
  if (field === 'grade' && munGrades.length) {
    const select = document.createElement('select');
    select.className = 'form-select form-select-sm';
    select.style.minWidth = '120px';
    const options = [''].concat(munGrades.filter(name => name !== oldValue));
    if (oldValue && !munGrades.includes(oldValue)) options.splice(1, 0, oldValue);
    options.forEach(name => {
      const option = document.createElement('option');
      option.value = name;
      option.textContent = name || '— No grade —';
      if (name === oldValue) option.selected = true;
      select.appendChild(option);
    });
    control = select;
  } else {
    const input = document.createElement('input');
    input.type = field === 'emailAddress' ? 'email' : (field.endsWith('Phone') || field === 'phoneNumber' ? 'tel' : 'text');
    input.className = 'form-control form-control-sm';
    input.value = oldValue;
    input.style.minWidth = '120px';
    control = input;
  }

  cell.replaceChildren(control);
  control.focus();
  if (control instanceof HTMLInputElement) control.select();

  let finished = false;
  const finish = async (save: boolean) => {
    if (finished) return;
    finished = true;
    const newValue = control.value.trim();
    if (!save || newValue === oldValue) {
      cell.textContent = oldValue || '—';
      cell.classList.toggle('mun-empty-cell', !oldValue);
      return;
    }
    await saveMunField(record, field, newValue, cell, oldValue);
  };

  control.addEventListener('blur', () => finish(true));
  control.addEventListener('keydown', (event) => {
    const key = (event as KeyboardEvent).key;
    if (key === 'Enter') {
      event.preventDefault();
      control.blur();
    } else if (key === 'Escape') {
      event.preventDefault();
      finish(false);
    }
  });
  if (control instanceof HTMLSelectElement) {
    control.addEventListener('change', () => { finish(true); });
  }
}

async function saveMunField(record, field, newValue, cell, oldValue) {
  const oldItem = { ...record };
  try {
    const res = await fetch(`/api/mun/${record.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: newValue })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const updated = await res.json();
    pushAction(createEditAction(oldItem, updated, 'mun', '/api/mun', async () => { await loadMun(); }));
  } catch (err) {
    cell.textContent = oldValue || '—';
    cell.classList.toggle('mun-empty-cell', !oldValue);
    alert('Failed to update this MUN record.');
    return;
  }
  await loadMun();
}

async function handleMunSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  const payload = {} as any;
  payload.studentName = munValue('munStudentName');
  payload.surname = munValue('munSurname');
  payload.schoolName = munValue('munSchoolName');
  payload.grade = munValue('munGrade');
  payload.phoneNumber = munValue('munPhoneNumber');
  payload.emailAddress = munValue('munEmailAddress');
  payload.role = munValue('munRole');
  payload.emergencyName = munValue('munEmergencyName');
  payload.emergencySurname = munValue('munEmergencySurname');
  payload.emergencyPhone = munValue('munEmergencyPhone');

  if (!payload.studentName || !payload.surname) {
    alert('Student name and surname are required.');
    const missing = !payload.studentName ? document.getElementById('munStudentName') : document.getElementById('munSurname');
    if (missing) missing.focus();
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
  if (submitButton) submitButton.disabled = true;
  try {
    const res = await fetch('/api/mun', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      let message = 'Failed to add this MUN student.';
      try {
        const err = await res.json();
        if (err && err.error) message += '\n' + err.error;
      } catch { /* keep the generic message */ }
      alert(message);
      return;
    }
    const created = await res.json();
    if (created && created.id) {
      pushAction(createAddAction(created, 'mun', '/api/mun', async () => { await loadMun(); }));
    }
    form.reset();
    // Form reset does not update the Choices.js widget; clear it explicitly so
    // the next student starts from an empty searchable picker.
    const picker = document.getElementById('munStudentPicker') as any;
    if (picker && picker.choicesInstance && picker.choicesInstance.setChoiceByValue) {
      picker.choicesInstance.setChoiceByValue('');
    }
    await loadMun();
  } catch (err) {
    alert('Failed to add this MUN student.');
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
}

async function deleteMun(id) {
  if (!id) return;
  const index = munData.findIndex(item => String(item.id) === String(id));
  const record = index === -1 ? null : munData[index];
  if (!confirm('Delete this MUN student?')) return;

  try {
    const res = await fetch(`/api/mun/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    // The student's MUN fee lives in its own file, so clean it up separately.
    await munPayDeleteForMun(id);
    if (record) {
      pushAction(createDeleteAction({ ...record, _restoreIndex: index }, 'mun', '/api/mun', async () => { await loadMun(); }));
    }
    await loadMun();
  } catch (err) {
    alert('Failed to delete this MUN student.');
  }
}
