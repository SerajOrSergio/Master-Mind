import path from 'path';
import { readJson, writeJson } from './json-store';
import { dbDir } from './paths';
// Mun API — the MUN (Model United Nations) student list. Same shape and
// behaviour as the teachers / students APIs: a list of records in
// database/mun.json with sequential ids, inline edits and undo support.
// The role field is intentionally a free text field (no fixed choices).

const munFile = path.join(dbDir(), 'mun.json');

// Fields an inline table edit / the create form may write.
const TEXT_FIELDS = [
  'studentName',
  'surname',
  'schoolName',
  'grade',
  'phoneNumber',
  'emailAddress',
  'role',
  'emergencyName',
  'emergencySurname',
  'emergencyPhone'
];

function clean(value) {
  return value === undefined || value === null ? '' : String(value).trim();
}

export default function (app) {
  // All MUN records (oldest first)
  app.get('/api/mun', (req, res) => {
    try {
      const entries = readJson(munFile, []);
      entries.sort((a, b) => a.id - b.id);
      res.json(entries);
    } catch (err) {
      res.status(500).json({ error: 'Failed to load MUN records.', details: err.message });
    }
  });

  // Create a record
  app.post('/api/mun', (req, res) => {
    try {
      const entries = readJson(munFile, []);
      const maxId = entries.length > 0 ? Math.max(...entries.map(e => Number(e.id) || 0)) : 0;
      let newId = maxId + 1;
      const requestedId = Number(req.body.id);
      // Reuse a provided free id so undo restores deleted records with their
      // original id.
      if (Number.isInteger(requestedId) && requestedId > 0 && !entries.some(e => e.id === requestedId)) {
        newId = requestedId;
      }
      const newEntry = { id: newId } as any;
      TEXT_FIELDS.forEach(field => { newEntry[field] = clean(req.body[field]); });
      if (!newEntry.studentName) {
        return res.status(400).json({ error: 'Student name is required.' });
      }
      // Undo of a delete restores the record at its original position.
      const restoreIdx = Number(req.body._restoreIndex);
      if (Number.isInteger(restoreIdx) && restoreIdx >= 0 && restoreIdx <= entries.length) {
        entries.splice(restoreIdx, 0, newEntry);
      } else {
        entries.push(newEntry);
      }
      writeJson(munFile, entries);
      res.json(newEntry);
    } catch (err) {
      res.status(500).json({ error: 'Failed to add MUN record.', details: err.message });
    }
  });

  // Single record (used to snapshot before an edit/delete for undo)
  app.get('/api/mun/:id', (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const entries = readJson(munFile, []);
      const entry = entries.find(e => e.id === id);
      if (!entry) return res.status(404).json({ error: 'MUN record not found.' });
      res.json(entry);
    } catch (err) {
      res.status(500).json({ error: 'Failed to load MUN record.', details: err.message });
    }
  });

  // Inline edit
  app.put('/api/mun/:id', (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const entries = readJson(munFile, []);
      const idx = entries.findIndex(e => e.id === id);
      if (idx === -1) return res.status(404).json({ error: 'MUN record not found.' });
      TEXT_FIELDS.forEach(field => {
        if (req.body[field] !== undefined) entries[idx][field] = clean(req.body[field]);
      });
      writeJson(munFile, entries);
      res.json(entries[idx]);
    } catch (err) {
      res.status(500).json({ error: 'Failed to update MUN record.', details: err.message });
    }
  });

  // Delete
  app.delete('/api/mun/:id', (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const entries = readJson(munFile, []);
      const next = entries.filter(e => e.id !== id);
      if (next.length === entries.length) {
        return res.status(404).json({ error: 'MUN record not found.' });
      }
      writeJson(munFile, next);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: 'Failed to delete MUN record.', details: err.message });
    }
  });
};
