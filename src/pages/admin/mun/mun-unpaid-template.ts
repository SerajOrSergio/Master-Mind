// Mun Unpaid page — MUN fees nothing has been collected on yet.
export const htmlFile = 'mun-unpaid.html';
export const pageHtml = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <title>Mun Unpaid | Admin</title>
    <link href="/bootstrap-5.0.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="/src/components/admin/sidebar-menu/sidebar.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet" media="print" onload="this.media='all'">
    <link rel="stylesheet" href="/src/components/admin/header/header.css">
    <link rel="stylesheet" href="/src/pages/admin/payments/payments.css">
    <link rel="stylesheet" href="mun-payments.css">
  </head>
  <body>
    <div id="sidebar-container"></div>
    <div id="admin-header-container"></div>
    <div id="main-content" style="margin-left:260px; max-width:calc(100% - 260px);">
      <div class="payments-wrapper payments-page-admin">
        <div class="page-title"><i class="bi bi-cash me-2"></i>Mun Unpaid</div>
        <div class="page-subtitle">MUN fees marked unpaid. Enter the price tag and mark Paid or Partial when money is collected.</div>
        <div id="munPaymentList"></div>
      </div>
    </div>
    <script src="/bootstrap-5.0.2/dist/js/bootstrap.bundle.min.js"></script>
    <script src="/src/components/admin/sidebar-menu/sidebar-loader.js"></script>
    <script src="/src/components/admin/2.0-design/2.0design.js"></script>
    <script type="module" src="/assist/page-boot.js" data-header="/src/components/admin/header/header.html" data-container="admin-header-container" data-undo-module="/assist/undo-manager.js"></script>
    <script type="module" src="mun-unpaid.js"></script>
    <script src="/assist/pwa-register.js" defer></script>
    <script src="/assist/use-hostname.js" defer></script>
  </body>
  </html>
`;
