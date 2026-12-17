import path from 'path';
import { readJson, writeJson } from './json-store';
import { dbDir } from './paths';
// Mun payments API — a separate ledger for MUN students, kept apart from the
// session-form payments in database/teacher-portal/payments.json.
//
// One record per MUN student (linked by munId). A record starts without a
// status ("pending", still to be priced) and is then marked Paid, Partial or
// Unpaid from the MUN pages. There is intentionally no subscription here.

const munPaymentsFile = path.join(dbDir(), 'mun-payments.json');

const WRITE_FIELDS = ['priceTag', 'amount'];

function clean(value) {
  return value === undefined || value === null ? '' : String(value).trim();
}

function numberOrZero(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

// Keep the three payment states the office uses. Anything else (including the
// empty string a new row starts with) is stored as Pending.
function normalizeStatus(value) {
  const key = clean(value).toLowerCase();
  if (key === 'paid') return 'Paid';
  if (key === 'partial') return 'Partial';
  if (key === 'unpaid') return 'Unpaid';
  return 'Pending';
}

export default function (app) {
  // All MUN payment records (oldest first)
  app.get('/api/mun-payments', (req, res) => {
    try {
      const entries = readJson(munPaymentsFile, []);
      entries.sort((a, b) => Number(a.id) - Number(b.id));
      res.json(entries);
    } catch (err) {
      res.status(500).json({ error: 'Failed to load MUN payments.', details: err.message });
    }
  });

  // Create or update a student's payment. The MUN pages mostly "upsert" by
  // munId: the first save creates the row, later saves update it in place.
  app.post('/api/mun-payments', (req, res) => {
    try {
      const entries = readJson(munPaymentsFile, []);
      const body = req.body || {};
      const munId = Number(body.munId);
      if (!Number.isInteger(munId) || munId <= 0) {
        return res.status(400).json({ error: 'A valid MUN student id is required.' });
      }

      const requestedId = Number(body.id);
      let idx = -1;
      if (Number.isInteger(requestedId) && requestedId > 0) {
        idx = entries.findIndex(e => Number(e.id) === requestedId);
      }
      if (idx === -1) {
        idx = entries.findIndex(e => Number(e.munId) === munId);
      }

      if (idx >= 0) {
        entries[idx].munId = munId;
        entries[idx].priceTag = numberOrZero(body.priceTag);
        entries[idx].amount = numberOrZero(body.amount);
        entries[idx].status = normalizeStatus(body.status);
        entries[idx].note = clean(body.note);
        entries[idx].updatedAt = new Date().toISOString();
        writeJson(munPaymentsFile, entries);
        return res.json(entries[idx]);
      }

      const maxId = entries.length > 0 ? Math.max(...entries.map(e => Number(e.id) || 0)) : 0;
      let newId = maxId + 1;
      // Undo of a delete can reuse the original id.
      if (Number.isInteger(requestedId) && requestedId > 0 && !entries.some(e => Number(e.id) === requestedId)) {
        newId = requestedId;
      }
      const record = {
        id: newId,
        munId,
        priceTag: numberOrZero(body.priceTag),
        amount: numberOrZero(body.amount),
        status: normalizeStatus(body.status),
        note: clean(body.note),
        updatedAt: new Date().toISOString()
      };
      const restoreIdx = Number(body._restoreIndex);
      if (Number.isInteger(restoreIdx) && restoreIdx >= 0 && restoreIdx <= entries.length) {
        entries.splice(restoreIdx, 0, record);
      } else {
        entries.push(record);
      }
      writeJson(munPaymentsFile, entries);
      res.json(record);
    } catch (err) {
      res.status(500).json({ error: 'Failed to save MUN payment.', details: err.message });
    }
  });

  // Single record
  app.get('/api/mun-payments/:id', (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const entries = readJson(munPaymentsFile, []);
      const entry = entries.find(e => Number(e.id) === id);
      if (!entry) return res.status(404).json({ error: 'MUN payment not found.' });
      res.json(entry);
    } catch (err) {
      res.status(500).json({ error: 'Failed to load MUN payment.', details: err.message });
    }
  });

  // Inline edit
  app.put('/api/mun-payments/:id', (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const entries = readJson(munPaymentsFile, []);
      const idx = entries.findIndex(e => Number(e.id) === id);
      if (idx === -1) return res.status(404).json({ error: 'MUN payment not found.' });
      WRITE_FIELDS.forEach(field => {
        if (req.body[field] !== undefined) entries[idx][field] = numberOrZero(req.body[field]);
      });
      if (req.body.status !== undefined) entries[idx].status = normalizeStatus(req.body.status);
      if (req.body.note !== undefined) entries[idx].note = clean(req.body.note);
      entries[idx].updatedAt = new Date().toISOString();
      writeJson(munPaymentsFile, entries);
      res.json(entries[idx]);
    } catch (err) {
      res.status(500).json({ error: 'Failed to update MUN payment.', details: err.message });
    }
  });

  // Delete (used when a MUN student is deleted)
  app.delete('/api/mun-payments/:id', (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const entries = readJson(munPaymentsFile, []);
      const next = entries.filter(e => Number(e.id) !== id);
      if (next.length === entries.length) {
        return res.status(404).json({ error: 'MUN payment not found.' });
      }
      writeJson(munPaymentsFile, next);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: 'Failed to delete MUN payment.', details: err.message });
    }
  });
};
