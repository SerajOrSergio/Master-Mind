// Mun page markup (receptionist) — the build (scripts/generate-pages.ts)
// writes this to index.html next to the generated mun.css.
export const htmlFile = 'index.html';
export const pageHtml = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="default">
    <meta name="apple-mobile-web-app-title" content="MasterMind">
    <meta name="theme-color" content="#6C4DF6">
    <link rel="manifest" href="/assist/manifest.json">
    <link rel="apple-touch-icon" href="/src/assets/Mastermind_logo.jpeg">

    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <title>Mun | Receptionist</title>
    <link href="/bootstrap-5.0.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="/src/components/receptionist/sidebar-menu/sidebar.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet" media="print" onload="this.media='all'">
    <link href="https://cdn.jsdelivr.net/npm/choices.js/public/assets/styles/choices.min.css" rel="stylesheet" media="print" onload="this.media='all'">
    <link rel="stylesheet" href="mun.css">
    <link rel="stylesheet" href="/src/components/receptionist/header/header.css">
  </head>
  <body>
    <!-- Sidebar Container -->
    <div id="sidebar-container"></div>
    <div id="receptionist-header-container"></div>
    <!-- Main Content -->
    <div class="container mt-5" id="main-content" style="margin-left:250px; max-width:calc(100vw - 270px);">

      <div class="mun-page-head">
        <span class="mun-page-icon"><i class="bi bi-globe-americas"></i></span>
        <div>
          <h2 class="mun-page-title">Mun</h2>
          <p class="mun-page-subtitle">Register MUN students with their school, grade, contact details and emergency contact. Click any cell in the table to edit it in place.</p>
        </div>
      </div>

      <form id="munForm" class="mb-4" novalidate>
        <div class="row g-3">
              <div class="col-12">
                <div class="mun-name-unit">
                  <label class="form-label" for="munStudentPicker">Find an existing student <span class="mun-optional">(optional)</span></label>
                  <select id="munStudentPicker" class="form-select mun-name-picker" autocomplete="off">
                    <option value="">Search your students by name…</option>
                  </select>
                  <div class="row g-2 mt-1">
                    <div class="col-12 col-md-6">
                      <input type="text" id="munStudentName" class="form-control" placeholder="First name" autocomplete="off" required>
                    </div>
                    <div class="col-12 col-md-6">
                      <input type="text" id="munSurname" class="form-control" placeholder="Surname" autocomplete="off" required>
                    </div>
                  </div>
                  <div class="mun-hint">Pick a name from the searchable list to fill the fields below — or type a new first name and surname. New names are saved in Mun only; your students list is not changed.</div>
                </div>
              </div>
              <div class="col-12 col-md-6 col-lg-3">
                <label class="form-label" for="munSchoolName">School name</label>
                <input type="text" id="munSchoolName" class="form-control" placeholder="School" autocomplete="off">
              </div>
              <div class="col-12 col-md-6 col-lg-3">
                <label class="form-label" for="munGrade">Grade</label>
                <input type="text" id="munGrade" class="form-control" placeholder="e.g. Grade 10" list="munGradeOptions" autocomplete="off">
                <datalist id="munGradeOptions"></datalist>
              </div>
              <div class="col-12 col-md-6 col-lg-3">
                <label class="form-label" for="munPhoneNumber">Phone number</label>
                <input type="tel" id="munPhoneNumber" class="form-control" placeholder="Phone number" autocomplete="off">
              </div>
              <div class="col-12 col-md-6 col-lg-4">
                <label class="form-label" for="munEmailAddress">Email address</label>
                <input type="email" id="munEmailAddress" class="form-control" placeholder="name@example.com" autocomplete="off">
              </div>
              <div class="col-12 col-md-6 col-lg-5">
                <label class="form-label" for="munRole">Role</label>
                <input type="text" id="munRole" class="form-control" placeholder="Type any role (e.g. Delegate, Chair, Observer)" autocomplete="off">
                <div class="mun-hint">Open field — write whatever role fits, no fixed list.</div>
              </div>
        </div>

        <div class="mun-section-head"><i class="bi bi-telephone me-1"></i>Emergency contact</div>
        <div class="row g-3">
          <div class="col-12 col-md-4">
            <label class="form-label" for="munEmergencyName">Contact name</label>
            <input type="text" id="munEmergencyName" class="form-control" placeholder="Emergency contact first name" autocomplete="off">
          </div>
          <div class="col-12 col-md-4">
            <label class="form-label" for="munEmergencySurname">Contact surname</label>
            <input type="text" id="munEmergencySurname" class="form-control" placeholder="Emergency contact surname" autocomplete="off">
          </div>
          <div class="col-12 col-md-4">
            <label class="form-label" for="munEmergencyPhone">Contact phone</label>
            <input type="tel" id="munEmergencyPhone" class="form-control" placeholder="Emergency contact phone" autocomplete="off">
          </div>
        </div>
        <div class="mun-hint mt-2"><i class="bi bi-info-circle me-1"></i>This is who to call if the student cannot be reached. It is saved with the same student record.</div>

        <div class="mun-form-foot">
          <span class="mun-hint me-auto">Name and surname are required.</span>
          <button type="submit" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Add student</button>
        </div>
      </form>

      <div class="mun-search">
        <i class="bi bi-search"></i>
        <input type="text" id="munSearchInput" class="form-control" placeholder="Search by student, school, grade, phone, email or role...">
      </div>

      <div class="mun-hint mb-2">
        <i class="bi bi-info-circle me-1"></i>This list shows students whose MUN fee is still waiting for a price. Once a fee is marked Paid, Partial or Unpaid the student moves to that Mun payment page.
      </div>

      <div class="table-responsive">
        <div id="munTableContainer"></div>
      </div>
    </div>

    <script src="/bootstrap-5.0.2/dist/js/bootstrap.bundle.min.js"></script>
    <script src="/src/components/receptionist/sidebar-menu/sidebar-loader.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/choices.js/public/assets/scripts/choices.min.js"></script>
    <script type="module" src="mun.js"></script>

    <!-- Header Loader + Undo Button -->
    <script type="module" src="/assist/page-boot.js" data-header="/src/components/receptionist/header/header.html" data-container="receptionist-header-container" data-undo-module="/assist/undo-manager.js"></script>
    <script src="/assist/pwa-register.js" defer></script>
    <script src="/assist/use-hostname.js" defer></script>
  </body>
  </html>
`;
