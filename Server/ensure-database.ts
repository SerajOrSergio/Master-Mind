import fs from 'fs';
import path from 'path';
import { dbDir } from './paths';
/* ============================================================
   ensure-database — make a replaced/partial database folder loadable
   ------------------------------------------------------------
   The project ships a full database/ folder, but a LIVE install can be
   pointed at another centre's database (a fresh export, a copy of an older
   install, or a folder that has never used a feature such as subscriptions
   or teacher absences). In that case optional collection files simply do
   not exist yet.

   Every page reads those files straight from /database/... , and a missing
   file answers 404, which used to stop the page's script before it rendered
   anything (the Payments page showed an empty page even though payments.json
   was fine).

   This runs once at boot, before the server accepts requests, and creates
   any expected collection that is missing with its empty value. Existing
   files are never touched or overwritten, so importing another database is
   safe and repeatable.
   ============================================================ */

// Files that hold a LIST (an empty database is an empty array).
const ARRAY_FILES = [
  'students.json',
  'teachers.json',
  'subjects.json',
  'grades.json',
  'discounts.json',
  'classes.json',
  'pricing.json',
  'topics.json',
  'student-materials.json',
  'study-clicks.json',
  'past-papers.json',
  'mun.json',
  'mun-payments.json',
  'subscription.json',
  'subscription-usage-log.json',
  'teacher-absence-logs.json',
  'student-absence-logs.json',
  'teachers-availability.json',
  'receptionist-page-access.json',
  'teacher-portal/payments.json',
  'teacher-portal/session-form.json',
  'teacher-portal/teachers-attendance.json',
  'teacher-portal/session-draft.json'
];

// Files that hold an OBJECT. settings.json keeps the classroom definitions.
const OBJECT_FILES: { file: string; value: any }[] = [
  { file: 'settings.json', value: { classrooms: [] } }
];

function writeIfMissing(file: string, value: any): boolean {
  if (fs.existsSync(file)) return false;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2), 'utf8');
  return true;
}

export function ensureDatabaseFiles(): string[] {
  const root = dbDir();
  const created: string[] = [];

  ARRAY_FILES.forEach(rel => {
    try {
      if (writeIfMissing(path.join(root, rel), [])) created.push(rel);
    } catch (err) {
      console.error(`[database] Could not create missing "${rel}":`, err && err.message);
    }
  });

  OBJECT_FILES.forEach(entry => {
    try {
      if (writeIfMissing(path.join(root, entry.file), entry.value)) created.push(entry.file);
    } catch (err) {
      console.error(`[database] Could not create missing "${entry.file}":`, err && err.message);
    }
  });

  // Login reads site_access/*.json directly. If the folder is not part of the
  // imported database, create empty credentials instead of leaving the login
  // endpoint crashing: nobody can sign in until real credentials are added,
  // and the operator is told so at boot.
  const accessDefaults = [
    { file: 'site_access/admin.json', value: { username: '', password: '', role: 'admin' } },
    { file: 'site_access/teacher.json', value: { username: '', password: '', role: 'teacher' } }
  ];
  accessDefaults.forEach(entry => {
    try {
      if (writeIfMissing(path.join(root, entry.file), entry.value)) {
        created.push(entry.file);
        console.warn(
          `[database] Created "${entry.file}" with empty credentials. ` +
          'Add the real username/password there before anyone signs in.'
        );
      }
    } catch (err) {
      console.error(`[database] Could not create missing "${entry.file}":`, err && err.message);
    }
  });

  if (created.length) {
    console.log(`[database] Prepared ${created.length} missing collection file(s): ${created.join(', ')}`);
  }
  return created;
}
