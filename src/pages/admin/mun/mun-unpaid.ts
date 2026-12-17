// Mun Unpaid page — MUN fees marked Unpaid.
import { munPayInitListPage } from '/src/pages/mun/mun-payments-shared.js';

document.addEventListener('DOMContentLoaded', () => {
  munPayInitListPage({
    containerId: 'munPaymentList',
    status: 'unpaid',
    emptyMessage: 'No MUN fees are marked Unpaid right now.',
    emptyIcon: 'bi-cash',
    allowDelete: true
  });
});
