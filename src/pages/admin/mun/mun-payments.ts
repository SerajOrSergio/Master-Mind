// Mun Payments page — MUN students whose fee has no status yet (still to price).
import { munPayInitListPage } from '/src/pages/mun/mun-payments-shared.js';

document.addEventListener('DOMContentLoaded', () => {
  munPayInitListPage({
    containerId: 'munPaymentList',
    status: null,
    emptyMessage: 'No MUN fees are waiting for a price. Priced rows are on the Mun Paid, Mun Partial and Mun Unpaid pages.',
    emptyIcon: 'bi-check2-circle'
  });
});
