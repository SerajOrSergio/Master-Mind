// Styles for the Mun page — the build (scripts/generate-pages.ts) writes
// mun.css next to the generated index.html.
export const css = `
  .mun-page-head {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 1.25rem;
  }
  .mun-page-icon {
    width: 48px;
    height: 48px;
    flex: 0 0 48px;
    border-radius: 14px;
    display: grid;
    place-items: center;
    background: linear-gradient(135deg, #6C4DF6, #9B7BFF);
    color: #fff;
    font-size: 1.35rem;
    box-shadow: 0 6px 18px rgba(108, 77, 246, 0.28);
  }
  .mun-page-title {
    margin: 0;
    font-weight: 800;
    letter-spacing: -0.2px;
  }
  .mun-page-subtitle {
    margin: 0;
    color: #6c757d;
    font-size: 0.92rem;
    max-width: 720px;
  }
  #munForm {
    background: #fff;
    border: 1px solid #e9ecef;
    border-radius: 16px;
    padding: 1.25rem;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
    margin-bottom: 1.5rem;
  }
  /* Emergency contact sits in the same form card as the student details. */
  .mun-section-head {
    display: flex;
    align-items: center;
    margin: 1.4rem 0 0.9rem;
    padding-top: 1rem;
    border-top: 1px solid #f1f3f5;
    color: #343a40;
    font-weight: 700;
    font-size: 0.95rem;
  }
  .mun-req {
    color: #dc3545;
  }
  .mun-name-unit {
    background: #faf8ff;
    border: 1px solid #e6dffb;
    border-radius: 14px;
    padding: 0.9rem 1rem;
  }
  .mun-name-picker {
    width: 100%;
    margin-bottom: 0.35rem;
  }
  .mun-optional {
    color: #868e96;
    font-weight: 400;
  }
  /* Choices.js searchable student picker — same control as the Subscription
     page, so the names open in a compact searchable panel instead of a long
     native option list. */
  .mun-name-unit .choices {
    width: 100%;
    margin-bottom: 0.35rem;
  }
  .mun-name-unit .choices__inner {
    min-height: 44px;
    padding: 6px 10px;
    background: #fff;
    border: 1.5px solid #D8CDBB;
    border-radius: 10px;
  }
  .mun-name-unit .choices__list--single {
    padding: 0;
  }
  .mun-name-unit .choices__input {
    background: transparent;
    margin-bottom: 0;
    font-size: 0.95rem;
  }
  .mun-name-unit .choices__list--dropdown {
    margin-top: 6px;
    background: #fff;
    border: 1px solid #E8E0D3;
    border-radius: 12px;
    box-shadow: 0 14px 34px rgba(28, 24, 20, 0.14);
    z-index: 1060;
  }
  .mun-name-unit .choices__list--dropdown .choices__item--selectable {
    padding: 8px 12px;
    font-size: 0.9rem;
  }
  .mun-name-unit .choices__list--dropdown .choices__item--selectable.is-highlighted {
    background: #F4F0FF;
    color: #4B2FD6;
  }
  body.dark-mode.gradient-glassmorphism .mun-name-unit .choices__inner {
    background: #fff;
    border-color: #D8CDBB;
    color: #1C1814;
  }
  body.dark-mode.gradient-glassmorphism .mun-name-unit .choices__list--dropdown {
    background: #fff;
    border-color: #E8E0D3;
  }
  body.dark-mode.gradient-glassmorphism .mun-name-unit .choices__list--dropdown .choices__item {
    color: #1C1814;
  }
  .mun-name-unit .mun-hint {
    margin-top: 0.4rem;
  }
  .mun-hint {
    font-size: 0.78rem;
    color: #868e96;
  }
  .mun-form-foot {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
    margin-top: 1.25rem;
    padding-top: 1rem;
    border-top: 1px solid #f1f3f5;
  }
  .mun-search {
    position: relative;
    margin-bottom: 1rem;
  }
  .mun-search .bi-search {
    position: absolute;
    left: 13px;
    top: 50%;
    transform: translateY(-50%);
    color: #adb5bd;
    pointer-events: none;
  }
  #main-content .mun-search input {
    padding-left: 38px;
  }
  #munTableContainer {
    background: #fff;
    border: 1px solid #e9ecef;
    border-radius: 16px;
    padding: 0.5rem;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
  }
  .mun-table {
    margin-bottom: 0;
  }
  .mun-table thead th {
    white-space: nowrap;
    font-size: 0.82rem;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: #495057;
  }
  .mun-table td {
    vertical-align: middle;
    font-size: 0.9rem;
  }
  .mun-table td.editable {
    cursor: pointer;
  }
  .mun-table td.editable:hover {
    background: #f8f5ff;
  }
  .mun-table td.mun-empty-cell {
    color: #adb5bd;
  }
  .mun-actions {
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
  /* MUN fees (own database) — 2.0 style Paid / Partial / Unpaid chips */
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
  .mun-pay-status-line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 10px;
  }
  .mun-pay-status-line .mun-pay-missing {
    padding-bottom: 0;
  }
  .mun-pay-buttons {
    display: flex;
    gap: 6px;
    flex-wrap: nowrap;
    width: 100%;
    margin-top: 6px;
  }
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
  /* Evenly sized, easier-to-hit status buttons. */
  .mun-pay-buttons .mun-pay-btn {
    flex: 1 1 0;
    min-width: 0;
    min-height: 34px;
    padding: 7px 10px;
    font-size: 0.84rem;
  }
  /* Delete chip — same soft red as the other 2.0 card actions. */
  .mun-actions .btn {
    border: 0;
    border-radius: 8px;
    font-size: 0.82rem;
    padding: 6px 12px;
    font-weight: 600;
  }
  .mun-actions .btn-outline-danger {
    background: #FBE3E3;
    color: #C22A2A;
  }
  .mun-actions .btn-outline-danger:hover {
    background: #F6CFCF;
    color: #A11F1F;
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
    transition: filter 0.12s ease;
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
    /* The page uses an inline desktop sidebar offset; on phones the sidebar
       becomes an offcanvas, so drop the offset and let the page use the full
       width (same reset as the other pages). */
    #main-content {
      margin-left: 0 !important;
      max-width: 100vw !important;
      padding: 0.75rem 0.85rem 2rem !important;
    }
    .mun-page-head {
      align-items: flex-start;
      gap: 10px;
    }
    .mun-page-title {
      font-size: 1.45rem;
    }
    .mun-page-icon {
      width: 40px;
      height: 40px;
      flex: 0 0 40px;
      font-size: 1.15rem;
      border-radius: 12px;
    }
    #munForm {
      padding: 1rem;
      border-radius: 14px;
    }
    .mun-name-unit {
      padding: 0.8rem;
    }
    .mun-form-foot {
      justify-content: stretch;
    }
    .mun-form-foot .btn {
      width: 100%;
    }
  }
`;
export const cssFile = 'mun.css';
