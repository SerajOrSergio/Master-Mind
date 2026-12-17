// Mun Paid page — MUN fees marked Paid.
import { munPayInitListPage } from '/src/pages/mun/mun-payments-shared.js';

document.addEventListener('DOMContentLoaded', () => {
  munPayInitListPage({
    containerId: 'munPaymentList',
    status: 'paid',
    emptyMessage: 'No MUN fees are marked Paid yet.',
    emptyIcon: 'bi-cash-stack',
    allowDelete: true
  });
});
