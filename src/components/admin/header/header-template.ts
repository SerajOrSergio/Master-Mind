// Auto-generated from header.html — markup verbatim; the
// build (scripts/generate-pages.mjs) writes header.html from this.
export const htmlFile = 'header.html';
export const pageHtml = `
  <!-- Admin Header Component: Bootstrap Navbar Version -->
  <nav class="navbar navbar-light bg-white d-md-none shadow-sm sticky-top admin-header">
    <div class="container-fluid d-flex justify-content-between align-items-center">
      <div class="d-flex align-items-center">
        <button class="navbar-toggler me-2" id="burgerMenuBtn" type="button" data-bs-toggle="offcanvas" data-bs-target="#sidebarOffcanvas" aria-controls="sidebarOffcanvas" aria-label="Toggle sidebar">
          <span class="navbar-toggler-icon"></span>
        </button>
        <!-- Logo image removed (role is shown in the sidebar menu) -->
      </div>
      <div class="header-actions d-flex align-items-center">
        <div class="notification-wrap">
          <button class="notification-btn" type="button" aria-label="Notifications" title="Notifications">
            <i class="bi bi-bell"></i>
            <span class="notification-badge" hidden>0</span>
          </button>
        </div>
        <button id="undo-btn" class="undo-btn btn btn-outline-secondary btn-sm">Undo</button>
      </div>
    </div>
  </nav>
  <!-- Desktop header (optional, can be styled as needed) -->
  <div class="admin-header d-none d-md-flex justify-content-between align-items-center px-3 py-2 bg-white border-bottom">
    <div class="d-flex align-items-center">
      <!-- Logo image removed (role is shown in the sidebar menu) -->
    </div>
    <div class="header-actions d-flex align-items-center">
      <div class="notification-wrap">
        <button class="notification-btn" type="button" aria-label="Notifications" title="Notifications">
          <i class="bi bi-bell"></i>
          <span class="notification-badge" hidden>0</span>
        </button>
      </div>
      <button id="undo-btn-desktop" class="undo-btn btn btn-outline-secondary btn-sm">Undo</button>
    </div>
  </div>
  
  <script src="/src/components/admin/2.0-design/2.0design.js"></script>
`;
