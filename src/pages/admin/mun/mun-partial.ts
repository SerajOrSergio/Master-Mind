// Mun Partial page — MUN fees marked Partial.
import { munPayInitListPage } from '/src/pages/mun/mun-payments-shared.js';

document.addEventListener('DOMContentLoaded', () => {
  munPayInitListPage({
    containerId: 'munPaymentList',
    status: 'partial',
    emptyMessage: 'No MUN fees are partly paid right now.',
    emptyIcon: 'bi-cash-coin',
    allowDelete: true
  });
});
