// Styles shared by the MUN payment pages (Payments / Paid / Partial / Unpaid).
// The card, table and page header come from the shared payments.css; this file
// only adds the MUN fee cell: price tag, paid amount, missing amount, status
// chip and the Paid / Partial / Unpaid buttons. Button/status colours mirror
// the 2.0 design used on the other payment pages.
// The build (scripts/generate-pages.ts) writes mun-payments.css.
export const css = `
  #munPaymentList {
    margin-top: 4px;
  }
  /* One 2.0 card per list — same language as the month groups on Payments. */
  .mun-pay-card {
    padding: 0;
    margin-bottom: 0;
    overflow: hidden;
  }
  .mun-pay-card-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px 16px;
    flex-wrap: wrap;
    padding: 12px 16px;
    background: #f8fafc;
    border-bottom: 1px solid #e5e7eb;
  }
  .mun-pay-card-title {
    font-weight: 600;
    font-size: 0.95rem;
    color: #0f172a;
  }
  .mun-pay-card-meta {
    font-size: 0.8rem;
    color: #64748b;
  }
  .mun-pay-table {
    margin-bottom: 0;
  }
  .mun-pay-table thead th {
    white-space: nowrap;
  }
  .mun-pay-table td {
    vertical-align: middle;
    font-size: 0.9rem;
  }
  /* Separate columns, like the other payment tables. */
  .mun-pay-table .mun-pay-input-cell {
    width: 110px;
    white-space: nowrap;
  }
  .mun-pay-table .mun-pay-input-cell .form-control {
    width: 92px;
    border-radius: 10px;
  }
  .mun-pay-missing-cell {
    min-width: 84px;
    font-weight: 600;
    color: #6b645a;
  }
  .mun-pay-missing-cell.has-missing {
    color: #dc2626;
    font-weight: 700;
  }
  .mun-status-column {
    min-width: 240px;
  }
  /* Per-row Delete on the priced pages — removes the student + their fee. */
  .mun-pay-table .mun-row-actions {
    min-width: 110px;
    text-align: center;
    white-space: nowrap;
  }
  .mun-delete-row {
    background: #FBE3E3;
    color: #C22A2A;
    border: 0;
    border-radius: 8px;
    padding: 6px 12px;
    font-size: 0.82rem;
    font-weight: 600;
    line-height: 1.2;
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .mun-delete-row:hover {
    background: #F6CFCF;
    color: #A11F1F;
  }
  .mun-delete-row:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  /* Symmetrical status block: one row of three equal buttons, no stacked
     badge (the active button already shows the current state). */
  .mun-status-cell {
    display: flex;
    align-items: center;
    width: 100%;
  }
  .mun-status-cell .mun-pay-buttons {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
    width: 100%;
    margin-top: 0;
  }
  .mun-status-cell .mun-pay-btn {
    width: 100%;
    min-width: 0;
    min-height: 36px;
    padding: 7px 8px;
    font-size: 0.84rem;
    white-space: nowrap;
  }
  .mun-empty {
    text-align: center;
    color: #6c757d;
    padding: 2.5rem 1rem;
  }
  .mun-empty i {
    font-size: 1.8rem;
    display: block;
    margin-bottom: 0.5rem;
    color: #b9b3d4;
  }
  /* MUN fee controls (identical to the MUN registration pages) */
  td.mun-pay-table-cell {
    min-width: 300px;
    max-width: 360px;
  }
  .mun-pay-cell {
    text-align: left;
  }
  .mun-pay-inputs {
    display: flex;
    align-items: flex-end;
    gap: 10px;
    flex-wrap: wrap;
  }
  .mun-pay-field {
    display: flex;
    flex-direction: column;
    gap: 3px;
    margin: 0;
  }
  .mun-pay-field span {
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #6b645a;
    font-weight: 700;
  }
  .mun-pay-field input {
    width: 92px;
    border-radius: 10px;
  }
  .mun-pay-missing {
    font-size: 0.78rem;
    color: #6b645a;
    padding-bottom: 6px;
    white-space: nowrap;
  }
  .mun-pay-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 8px;
  }
  .mun-pay-buttons {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }
  /* 2.0 status chips — same palette as Payments / Paid / Partial / Unpaid. */
  .mun-pay-badge,
  .mun-pay-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: 8px;
    padding: 5px 12px;
    font-size: 0.8rem;
    font-weight: 600;
    line-height: 1.2;
  }
  .mun-pay-badge {
    cursor: default;
  }
  .status-pending {
    background: #e2e8f0;
    color: #475569;
  }
  .status-paid {
    background: #e0f2fe;
    color: #2563eb;
  }
  .status-partial {
    background: #fef9c3;
    color: #b45309;
  }
  .status-unpaid {
    background: #fee2e2;
    color: #dc2626;
  }
  .mun-pay-btn {
    cursor: pointer;
    transition: filter 0.12s ease, box-shadow 0.12s ease;
  }
  .mun-pay-btn:hover {
    filter: brightness(0.96);
  }
  .mun-pay-btn.active.status-paid {
    background: #2563eb;
    color: #fff;
  }
  .mun-pay-btn.active.status-partial {
    background: #b45309;
    color: #fff;
  }
  .mun-pay-btn.active.status-unpaid {
    background: #dc2626;
    color: #fff;
  }
  /* Project1 / 2.0 cards use the warm panel palette. */
  body.dark-mode.gradient-glassmorphism .mun-pay-card-head {
    background: #FBF9F4;
    border-bottom-color: #E8E0D3;
  }
  body.dark-mode.gradient-glassmorphism .mun-pay-card-title {
    color: #1C1814;
  }
  body.dark-mode.gradient-glassmorphism .mun-pay-card-meta {
    color: #96907F;
  }
  body.dark-mode.gradient-glassmorphism .mun-pay-btn.active.status-paid {
    background: #1E7A48;
    color: #fff;
  }
  body.dark-mode.gradient-glassmorphism .mun-pay-btn.active.status-partial {
    background: #9A6700;
    color: #fff;
  }
  body.dark-mode.gradient-glassmorphism .mun-pay-btn.active.status-unpaid {
    background: #C22A2A;
    color: #fff;
  }
  @media (max-width: 767.98px) {
    #main-content {
      margin-left: 0 !important;
      max-width: 100vw !important;
    }
    .mun-pay-card-head {
      padding: 10px 12px;
    }
    td.mun-pay-table-cell {
      min-width: 280px;
    }
  }
`;
export const cssFile = 'mun-payments.css';
