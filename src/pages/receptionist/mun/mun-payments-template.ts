// Receptionist Mun Payments page — MUN fees still waiting for a price.
export const htmlFile = 'mun-payments.html';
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
    <title>Mun Payments | Receptionist</title>
    <link href="/bootstrap-5.0.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="/src/components/receptionist/sidebar-menu/sidebar.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet" media="print" onload="this.media='all'">
    <link rel="stylesheet" href="/src/components/receptionist/header/header.css">
    <link rel="stylesheet" href="/src/pages/receptionist/payments/payments.css">
    <link rel="stylesheet" href="mun-payments.css">
  </head>
  <body>
    <div id="sidebar-container"></div>
    <div id="receptionist-header-container"></div>
    <div class="container mt-5" id="main-content" style="margin-left:250px; max-width:calc(100vw - 270px);">
      <div class="payments-wrapper payments-page-admin">
        <div class="page-title"><i class="bi bi-globe-americas me-2"></i>Mun Payments</div>
        <div class="page-subtitle">MUN fees still waiting for a price. Enter the price tag, then mark the fee Paid, Partial or Unpaid — it moves to that page. MUN fees use their own database, separate from the session-form payments.</div>
        <div id="munPaymentList"></div>
      </div>
    </div>
    <script src="/bootstrap-5.0.2/dist/js/bootstrap.bundle.min.js"></script>
    <script src="/src/components/receptionist/sidebar-menu/sidebar-loader.js"></script>
    <script type="module" src="/assist/page-boot.js" data-header="/src/components/receptionist/header/header.html" data-container="receptionist-header-container" data-undo-module="/assist/undo-manager.js"></script>
    <script type="module" src="mun-payments.js"></script>
    <script src="/assist/pwa-register.js" defer></script>
    <script src="/assist/use-hostname.js" defer></script>
  </body>
  </html>
`;
