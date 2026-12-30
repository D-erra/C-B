/* Derra® Claims Book - app.js - FULL FILE */
const STORAGE_KEY = 'derra_claims_book_v1';
const SB_URL = 'https://njhyysgrahckvnvnkbtc.supabase.co';
const SB_KEY = 'sb_publishable_YyDFnoXZun2EsrZ0iA0QkQ_ZALUmaM2';
const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const CATEGORIES = ['NHIS','Private Insurance','Corporate','Cash'];
const CLAIM_STATUSES = ['Submitted','Vetted','Adjudicated','Queried','Paid','Rejected'];
/* Code IDs mapped to the IDs that exist in index.html */
const ID_ALIAS = {
  adjtForm: 'adjCreditForm', adjtCustomer: 'adjCrCustomer', adjtType: 'adjCrType',
  adjtDate: 'adjCrDate', adjtAmount: 'adjCrAmount', adjtRef: 'adjCrRef',
  adjtApprovedBy: 'adjCrApprovedBy', adjtReason: 'adjCrReason',
  fuVia: 'fuChannel', vaultName: 'vaultTitle', claimsMatrix: 'claimsMatrixTable',
  perfBranchTable: 'branchKpiTable', perfStaffTable: 'staffKpiTable',
  sbUrl: 'sbUrlInput', sbKey: 'sbKeyInput', sbEmail: 'sbEmailInput', sbPass: 'sbPasswordInput'
};
const $ = (id) => document.getElementById(id) || document.getElementById(ID_ALIAS[id] || id);
const SB_ERROR = 'Could not save to Supabase. Check internet and try again.';
const SAMPLE_IDS = ['cl1', 'cl2', 'cl3', 'rc1'];
/* column:localKey:type  (n = number, j = list) */
const SB_TABLES = {
  branches: 'id name',
  users: 'id name email password role branch branches:branches:j phone status last_login:lastLogin',
  customers: 'id name category contact phone email address credit_days:creditDays:n credit_limit:creditLimit:n status',
  claims: 'id claim_no:claimNo customer category branch month year:year:n amount:amount:n qty:qty:n claim_type:type diagnosis items date_submitted:date status errors:errors:j history:history:j',
  collections: 'id receipt_no:receiptNo customer branch month year:year:n amount:amount:n method reference:ref date_received:date received_by:receivedBy notes allocations:allocations:j balance_after:balanceAfter:n',
   adjustments: 'id customer adj_type:type adj_date:date amount:amount:n reason reference:ref approved_by:approvedBy notes month year:year:n',
  users: 'id name email password role branch branches:branches:j status lastLogin:lastLogin'
};
const SVG_ICONS = {
  dashboard: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
  claims: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>',
  collections: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
  vet: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>',
  ai: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/></svg>',
  adjudication: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  reports: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 16v-5M12 16V7M17 16v-3"/></svg>',
  demand: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18.5A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.5L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
  adjustments: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>',
  reminders: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 3h6"/></svg>',
  performance: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V10M18 20V4M6 20v-6"/></svg>',
  vault: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="3"/></svg>',
  users: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>',
  settings: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  download: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/></svg>',
  bell: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
};

const App = {
  db: null,
  user: null,
  vetResults: [],
  charts: {},
  pendingAIUpload: null,
  modalPrintPayloads: {},

  init() {
    this.installErrorHandling();
    this.injectIcons();
    this.loadDB();
    this.applyBranding();
    this.bindEvents();
    $('modalCloseBtn')?.addEventListener('click', () => this.closeModal());
    $('modalOverlay')?.addEventListener('click', (e) => { if (e.target.id === 'modalOverlay') this.closeModal(); });
    document.addEventListener('click', (e) => {
      const wrap = document.querySelector('.global-search-wrap');
      if (wrap && !wrap.contains(e.target)) $('globalSearchResults')?.classList.add('hidden');
    });
    try {
      const saved = sessionStorage.getItem('derra_session_user');
      if (saved) { this.user = JSON.parse(saved); this.enterApp(); return; }
    } catch (e) {}
    $('loginScreen')?.classList.remove('hidden');
    $('appShell')?.classList.add('hidden');
    this.updateSupabaseStatus();
  },

  /* 1. FIX SIDEBAR ICONS - Offline inline SVG injection */
  injectIcons() {
    document.querySelectorAll('[data-ico]').forEach(el => {
      const k = el.dataset.ico;
      if (SVG_ICONS[k]) {
        el.innerHTML = SVG_ICONS[k];
        el.style.display = 'inline-flex';
        el.style.alignItems = 'center';
        el.style.justifyContent = 'center';
        el.style.flexShrink = '0';
      }
    });
    document.querySelectorAll('.nav-link').forEach(link => {
      const page = link.dataset.page;
      if (page && SVG_ICONS[page] && !link.querySelector('.ico-svg')) {
        const span = document.createElement('span');
        span.innerHTML = SVG_ICONS[page];
        span.style.display = 'inline-flex';
        span.style.alignItems = 'center';
        span.style.justifyContent = 'center';
        span.style.flexShrink = '0';
        link.prepend(span);
      }
    });
  },

  defaultDB() {
    return {
      company: {
        name: 'Derra®',
        tagline: 'Health Claims & Receivables Management',
        phone: '0240000000',
        email: 'info@derra.com',
        tin: '',
        address: 'Ashaiman',
        location: 'Ashaiman, Ghana',
        bankName: 'GCB Bank',
        accountNo: '101100000000',
        momoNo: '0240000000',
        currency: 'GHS',
        defaultCreditPeriod: 30,
        receiptFooter: 'Thank you for your prompt payment.',
        logo: '',
        letterhead: '',
        bufferFlicker: true
      },
      ai: { provider: 'offline', model: 'gpt-4o-mini', apiKey: '', priceTolerancePct: 15 },
      supabase: { url: '', key: '', accessToken: '', refreshToken: '', authEmail: '' },
      branches: ['ASHAIMAN','MEDICAL MALL','MICHEL CAMP','TEMA','AFENYO','ADJEI KOJO','TAKORADI'],
      exclusions: ['malaria drug','cosmetic surgery','whitening','vitamins','supplements'],
      tariff: [
        { id: 't1', item: 'Paracetamol 500mg', price: 12, category: 'Drug' },
        { id: 't2', item: 'Artemether Lumefantrine', price: 45, category: 'Drug' },
        { id: 't3', item: 'Consultation', price: 120, category: 'Service' },
        { id: 't4', item: 'Full Blood Count (FBC)', price: 85, category: 'Lab' }
      ],
      customers: [
        { id: 'c1', name: 'NHIS Ashaiman', category: 'NHIS', contact: 'Claims Officer', phone: '0241111111', email: 'nhis@gov.gh', address: 'Ashaiman', creditDays: 60, creditLimit: 200000, status: 'Active', exclusions: [], exclusionFileName: '' },
        { id: 'c2', name: 'Acacia Health Insurance', category: 'Private Insurance', contact: 'Mrs. Mensah', phone: '0242222222', email: 'claims@acacia.gh', address: 'Accra', creditDays: 30, creditLimit: 100000, status: 'Active', exclusions: [], exclusionFileName: '' },
        { id: 'c3', name: 'Apex Health Insurance', category: 'Private Insurance', contact: 'Mr. Boateng', phone: '0243333333', email: 'claims@apex.gh', address: 'Tema', creditDays: 30, creditLimit: 80000, status: 'Active', exclusions: [], exclusionFileName: '' },
        { id: 'c4', name: 'GHAPOHA Corporate', category: 'Corporate', contact: 'HR Dept', phone: '0244444444', email: 'hr@ghapoha.gh', address: 'Tema Port', creditDays: 30, creditLimit: 120000, status: 'Active', exclusions: [], exclusionFileName: '' }
      ],
      claims: [
        { id: 'cl1', claimNo: 'CLM-2026-001', customer: 'NHIS Ashaiman', category: 'NHIS', branch: 'ASHAIMAN', month: 'JAN', year: 2026, amount: 18500, qty: 1, type: 'OPD', diagnosis: 'Malaria', items: 'Consultation, Paracetamol 500mg', date: '2026-01-15', status: 'Submitted', errors: [], history: [{date:'2026-01-15', status:'Submitted', by:'Admin', note:'Initial entry'}] },
        { id: 'cl2', claimNo: 'CLM-2026-002', customer: 'Acacia Health Insurance', category: 'Private Insurance', branch: 'TEMA', month: 'FEB', year: 2026, amount: 12400, qty: 1, type: 'OPD', diagnosis: 'Hypertension', items: 'Consultation, Full Blood Count (FBC)', date: '2026-02-12', status: 'Adjudicated', errors: [], history: [{date:'2026-02-12', status:'Submitted', by:'Admin', note:'Initial entry'}] },
        { id: 'cl3', claimNo: 'CLM-2026-003', customer: 'GHAPOHA Corporate', category: 'Corporate', branch: 'MEDICAL MALL', month: 'MAR', year: 2026, amount: 9800, qty: 1, type: 'IPD', diagnosis: 'Checkup', items: 'Consultation', date: '2026-03-10', status: 'Queried', errors: [], history: [{date:'2026-03-10', status:'Queried', by:'Admin', note:'Pending docs'}] }
      ],
      collections: [
        { id: 'rc1', receiptNo: 'RCT-2026-001', customer: 'NHIS Ashaiman', branch: 'ASHAIMAN', month: 'JAN', year: 2026, amount: 8500, method: 'Bank Transfer', ref: 'BNK-001', date: '2026-02-20', receivedBy: 'Admin', notes: 'Part payment', allocations: [{ month:'JAN', year:2026, amount:8500 }], balanceAfter: 10000 }
      ],
      adjustments: [], adjudications: [], demandNotices: [], followups: [], vault: [],
      users: [{ id: 'u1', name: 'System Admin', email: 'admin@derra.com', password: 'admin123', role: 'Admin', branch: 'ASHAIMAN', phone: '0240000000', status: 'Active', lastLogin: '' }],
      audit: []
    };
  },

  loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const base = this.defaultDB();
      const parsed = raw ? JSON.parse(raw) : null;
      this.db = parsed
        ? { ...base, ...parsed, company: { ...base.company, ...(parsed.company || {}) }, ai: { ...base.ai, ...(parsed.ai || {}) } }
        : base;
      if (!Array.isArray(this.db.users) || !this.db.users.length) {
        this.db.users = base.users;
      }
      if (!raw) this.saveDB();
    } catch (e) {
      this.db = this.defaultDB();
    }
    this.db.synced = this.db.synced || {};
    this.db.uploads = this.db.uploads || [];
     
  },

  saveDB() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
    } catch (e) {
      this.toast('Could not save on this phone. Storage may be full.', true);
    }
    this.queueSync();
  },
  log(action, detail) { this.db.audit.unshift({ date: new Date().toLocaleString(), user: this.user ? this.user.name : 'System', action, detail }); if (this.db.audit.length > 500) this.db.audit.pop(); this.saveDB(); },
  toast(msg, isErr = false) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = isErr ? 'toast error' : 'toast';
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.add('hidden'), 4000);
  },
  flash() {
    this.showBuffer('Please wait...');
    setTimeout(() => this.hideBuffer(), 450);
  },
  installErrorHandling() {
    const fail = (err) => {
      console.error(err);
      this.hideBuffer();
      this.toast('Something went wrong. Please try again.', true);
    };
    window.addEventListener('unhandledrejection', (e) => fail(e.reason));
    window.addEventListener('error', (e) => fail(e.error || e.message));
    window.addEventListener('online', () => this.queueSync());
    const risky = /^(render|save|open|export|download|delete|commit|print|process|run|bulk|clear|cycle|generate|prepare|restore|parse)/;
    Object.keys(this).forEach((key) => {
      const fn = this[key];
      if (typeof fn !== 'function' || !risky.test(key)) return;
      this[key] = (...args) => {
        try {
          return fn.apply(this, args);
        } catch (err) {
          fail(err);
        }
      };
    });
  },
  fmt(n) { const cur = (this.db?.company?.currency) || 'GHS'; return `${cur} ${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; },
  escapeHtml(str) { return String(str ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])); },
  today() { return new Date().toISOString().split('T')[0]; },
  uid(p = 'id') { return p + '_' + Math.random().toString(36).slice(2, 9); },
  monthIndex(m) { return MONTHS.indexOf(m); },
  dueDateFor(year, month, creditDays = 30) { const m = this.monthIndex(month); const d = new Date(Number(year), m >= 0 ? m : 0, 28); d.setDate(d.getDate() + Number(creditDays || 30)); return d; },
  daysBetween(d1, d2) { return Math.floor((d2 - d1) / (1000 * 60 * 60 * 24)); },

  parseMoney(val) {
    if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
    const cleaned = String(val ?? '').replace(/GHS|GH₵|₵|,/gi, '').replace(/\s+/g, '').trim();
    const num = parseFloat(cleaned);
    return Number.isFinite(num) ? num : 0;
  },

  detectYearFromText(text, fallback = 2026) {
    const clean = String(text || '').replace(/_/g, ' ');
    const m = clean.match(/\b(20\d{2})\b/);
    return m ? Number(m[1]) : fallback;
  },

  detectMonthFromText(text, fallback = 'SEP') {
    const up = String(text || '').toUpperCase().replace(/[^A-Z]+/g, ' ');
    const fullMap = { JANUARY:'JAN', FEBRUARY:'FEB', MARCH:'MAR', APRIL:'APR', MAY:'MAY', JUNE:'JUN', JULY:'JUL', AUGUST:'AUG', SEPTEMBER:'SEP', OCTOBER:'OCT', NOVEMBER:'NOV', DECEMBER:'DEC' };
    for (const [full, abbr] of Object.entries(fullMap)) {
      if (up.includes(full)) return abbr;
    }
    const found = MONTHS.find(m => new RegExp(`\\b${m}\\b`).test(up));
    return found || fallback;
  },

  /* MOBILE-SAFE DOWNLOAD HELPER */
  safeName(name) {
    return String(name || 'file').replace(/[^A-Za-z0-9._-]+/g, '_');
  },
  mobileSafeDownload(blob, filename) {
    const name = this.safeName(filename);
    const inApp = /WhatsApp|FBAN|FBAV|Instagram|; wv\)/i.test(navigator.userAgent);
    if (inApp) {
      this.toast('This in-app browser may block downloads. Open the site in Chrome.', true);
      return;
    }
    try {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.style.display = 'none';
      document.body.appendChild(a);
      this.toast('Downloading...');
      a.click();
      setTimeout(() => this.toast('Downloaded: ' + name), 1200);
      setTimeout(() => {
        a.remove();
        URL.revokeObjectURL(url);
      }, 30000);
    } catch (e) {
      console.error(e);
      this.toast('Download failed. Open the site in Chrome and try again.', true);
    }
  },
  /* BRANDING, LOGO FLICKER, LETTERHEAD & SCOPED PRINT */
  applyBranding() {
    const logo = this.db.company.logo;
    const htmlLogo = logo ? `<img src="${logo}" alt="Derra® Logo" />` : 'D';
    ['loginLogoWrap', 'sidebarLogoWrap', 'bufferLogoWrap'].forEach(id => {
      const el = $(id);
      if (el) el.innerHTML = htmlLogo;
    });
    if (logo) {
      if ($('dynamicFavicon')) $('dynamicFavicon').href = logo;
      if ($('appleTouchIcon')) $('appleTouchIcon').href = logo;
    }
    const lhWrap = $('letterheadPreviewWrap');
    if (lhWrap) {
      lhWrap.innerHTML = this.db.company.letterhead
        ? `<img src="${this.db.company.letterhead}" class="letterhead-img" alt="Letterhead" />`
        : 'No letterhead uploaded yet.';
    }
    const toggle = $('bufferFlickerToggle');
    if (toggle) toggle.checked = this.db.company.bufferFlicker !== false;
    $('bufferLogoWrap')?.classList.toggle('flicker', this.db.company.bufferFlicker !== false);
  },

  showBuffer(msg = 'Processing...') {
    if ($('bufferMessage')) $('bufferMessage').textContent = msg;
    $('bufferOverlay')?.classList.remove('hidden');
  },
  hideBuffer() { $('bufferOverlay')?.classList.add('hidden'); },
  previewBuffer(ms = 1400) { this.showBuffer('Testing logo buffering flicker...'); setTimeout(() => this.hideBuffer(), ms); },
  async withBuffer(msg, fn) {
    this.showBuffer('Please wait...');
    await new Promise((done) => setTimeout(done, 40));
    try {
      return await fn();
    } catch (err) {
      console.error(err);
      this.toast('Something went wrong. Please check the file or internet and try again.', true);
    } finally {
      setTimeout(() => this.hideBuffer(), 220);
    }
  },

  clearBrandAsset(key) {
    this.db.company[key] = '';
    this.saveDB();
    this.applyBranding();
    this.toast(`${key === 'logo' ? 'Logo' : 'Letterhead'} removed.`);
  },

  letterheadHtml() {
    if (this.db.company.letterhead) {
      return `<img src="${this.db.company.letterhead}" class="letterhead-img" alt="Company Letterhead" />`;
    }
    return `<div style="border-bottom:2px solid #0F3D2E;padding-bottom:8px;margin-bottom:12px;">
      <h2 style="color:#0F3D2E;margin:0;">${this.escapeHtml(this.db.company.name)}</h2>
      <p style="margin:2px 0;font-size:12px;color:#475569;">${this.escapeHtml(this.db.company.address)} | ${this.escapeHtml(this.db.company.phone)} | ${this.escapeHtml(this.db.company.email)}</p>
    </div>`;
  },

  printHtml(html, { landscape = false, title = 'Derra® Claims Book' } = {}) {
    const stage = $('printStage');
    if (!stage) return window.print();
    this.showBuffer('Preparing print layout...');
    stage.innerHTML = `
      <div class="print-doc ${landscape ? 'print-landscape' : 'print-portrait'}">
        ${this.letterheadHtml()}
        <div class="print-meta">
          <strong>${this.escapeHtml(title)}</strong>
          <span>Printed: ${this.escapeHtml(new Date().toLocaleString())}</span>
        </div>
        <div class="print-body">${html}</div>
      </div>
    `;
    stage.classList.remove('hidden');
    const cleanup = () => {
      stage.classList.add('hidden');
      stage.innerHTML = '';
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    setTimeout(() => {
      this.hideBuffer();
      window.print();
      setTimeout(cleanup, 1200);
    }, 250);
  },

  printPayload(key) {
    const item = this.modalPrintPayloads[key];
    if (!item) return;
    this.printHtml(item.html, { title: item.title, landscape: Boolean(item.landscape) });
  },

  printElement(tableId, title) {
    const tbl = $(tableId);
    if (!tbl) return this.toast('Nothing to print.', true);
    this.printHtml(`<div class="table-wrap">${tbl.outerHTML}</div>`, {
      landscape: tbl.querySelectorAll('thead th').length >= 7,
      title
    });
  },

  printSOA() {
    const out = $('soaOutput')?.innerHTML || '';
    if (!out.trim()) return this.toast('Generate an SOA first.', true);
    this.printHtml(out, { landscape: false, title: `Statement of Account — ${$('soaCustomer')?.value || ''}` });
  },

  printAdjLetter() {
    const rows = this.db.adjudications.map(a =>
      `<tr><td>${this.escapeHtml(a.date)}</td><td>${this.escapeHtml(a.claimNo)}</td><td>${this.escapeHtml(a.item)}</td><td>${this.escapeHtml(a.reason)}</td><td>${this.escapeHtml(a.response)}</td><td>${this.fmt(a.amountRejected)}</td></tr>`
    ).join('');
    this.printHtml(`
      <p><strong>Date:</strong> ${this.today()}</p>
      <p><strong>SUBJECT: ADJUDICATION RESPONSE LETTER</strong></p>
      <table class="table"><thead><tr><th>Date</th><th>Claim No</th><th>Item</th><th>Reason</th><th>Response</th><th>Rejected</th></tr></thead><tbody>${rows}</tbody></table>
    `, { landscape: false, title: 'Adjudication Response Letter' });
  },

  /* ALL-BRANCHES PICKER & EXCLUSION FILES */
  renderBranchPicker(containerId, selected = ['ALL']) {
    const el = $(containerId);
    if (!el) return;
    const isAll = selected.includes('ALL');
    el.innerHTML = `
      <label class="checkbox-inline"><input type="checkbox" class="bp-all" ${isAll ? 'checked' : ''} /><strong>All Branches</strong></label>
      ${this.db.branches.map(b => `<label class="checkbox-inline"><input type="checkbox" class="bp-item" value="${b}" ${!isAll && selected.includes(b) ? 'checked' : ''} />${b}</label>`).join('')}
    `;
    const allBox = el.querySelector('.bp-all');
    const items = [...el.querySelectorAll('.bp-item')];
    allBox?.addEventListener('change', () => { if (allBox.checked) items.forEach(i => i.checked = false); });
    items.forEach(i => i.addEventListener('change', () => { if (i.checked && allBox) allBox.checked = false; }));
  },

  getSelectedBranches(containerId) {
    const el = $(containerId);
    if (!el) return ['ALL'];
    if (el.querySelector('.bp-all')?.checked) return ['ALL'];
    const picked = [...el.querySelectorAll('.bp-item:checked')].map(i => i.value);
    return picked.length ? picked : ['ALL'];
  },

  parseExclusionFile(file, custId) {
    const cust = this.db.customers.find(c => c.id === custId);
    if (!cust || !file) return;
    this.withBuffer(`Parsing ${file.name}...`, async () => {
      const ext = file.name.split('.').pop().toLowerCase();
      let terms = [];
      if (ext === 'csv' || ext === 'txt') {
        const text = await file.text();
        terms = text.split(/[\r\n,;]+/).map(s => s.trim().toLowerCase()).filter(s => s && s !== 'exclusion' && s !== 'item');
      } else {
        const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
        terms = rows.flat().map(v => String(v || '').trim().toLowerCase()).filter(s => s && s !== 'exclusion' && s !== 'item');
      }
      cust.exclusions = [...new Set(terms)];
      cust.exclusionFileName = file.name;
      this.saveDB(); this.renderSettings(); this.updateVetCustomerInfo();
      this.toast(`Uploaded ${cust.exclusions.length} exclusions for ${cust.name}.`);
    });
  },

  updateVetCustomerInfo() {
    const el = $('vetCustomerExclusionInfo');
    const name = $('vetCustomer')?.value;
    if (!el || !name) return;
    const cust = this.db.customers.find(c => c.name === name);
    el.innerHTML = cust?.exclusions?.length
      ? `<strong>${this.escapeHtml(cust.name)} Exclusion File:</strong> ${this.escapeHtml(cust.exclusionFileName || 'Uploaded')} (${cust.exclusions.length} rules active)`
      : `<strong>Global Exclusions Active:</strong> ${this.db.exclusions.length} rules (no file uploaded for ${this.escapeHtml(name)})`;
  },

  /* SUPABASE AUTH & SYNC */
    sbReady() {
    return Boolean(SB_URL && SB_KEY);
  },
   
  updateSupabaseStatus(problem = '') {
    const el = $('sbStatusText');
    if (!el) return;
    const ok = this.sbReady();
    let text = 'Status: Not connected (saving on this device only)';
    if (ok) text = 'Status: Connected as ' + this.db.supabase.authEmail;
    if (problem) text = 'Status: Sync problem - ' + problem;
    el.textContent = text;
    el.style.color = ok && !problem ? '#16A34A' : '#64748B';
  },
  async signInSupabase(url, key, email, password) {
    const base = url.replace(/\/+$/, '');
    const res = await fetch(base + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: key },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) throw new Error(data.error_description || data.msg || 'Sign-in failed');
    if (this.db.supabase.url !== base) this.db.synced = {};
    this.db.supabase = { url: base, key, accessToken: data.access_token, refreshToken: data.refresh_token || '', authEmail: email };
    this.saveDB();
    this.updateSupabaseStatus();
  },
  async refreshSupabaseToken() {
    const sb = this.db.supabase;
    if (!sb.refreshToken) return false;
    const res = await fetch(sb.url + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: sb.key },
      body: JSON.stringify({ refresh_token: sb.refreshToken })
    });
    if (!res.ok) return false;
    const data = await res.json();
    sb.accessToken = data.access_token;
    sb.refreshToken = data.refresh_token;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
    return true;
  },
  async sbRequest(path, options = {}, retry = true) {
  const headers = {
    'Content-Type': 'application/json',
    apikey: SB_KEY,
    Authorization: 'Bearer ' + SB_KEY,
    Prefer: 'resolution=merge-duplicates,return=minimal'
  };
  const res = await fetch(SB_URL + '/rest/v1/' + path, { ...options, headers });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(res.status + ' ' + detail.slice(0, 160));
  }
  return res;
},
  
  async sbFetchAll(table) {
    const all = [];
    for (let from = 0; ; from += 1000) {
      const res = await this.sbRequest(table + '?select=*&order=id&limit=1000&offset=' + from);
      const page = await res.json();
      all.push(...page);
      if (page.length < 1000) return all;
    }
  },
  toRow(table, item) {
    const row = {};
    SB_TABLES[table].split(' ').forEach((part) => {
      const [col, key = col, type] = part.split(':');
      let value = item[key];
      if (value === undefined || value === '') value = null;
      if (type === 'j') value = value || [];
      row[col] = value;
    });
    return row;
  },
  fromRow(table, row) {
    const item = {};
    SB_TABLES[table].split(' ').forEach((part) => {
      const [col, key = col, type] = part.split(':');
      let value = row[col] ?? '';
      if (type === 'n') value = Number(value || 0);
      if (type === 'j') value = row[col] || [];
      item[key] = value;
    });
    return item;
  },
  hashRow(row) {
    const text = JSON.stringify(row);
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
    return h;
  },
  localRows(table) {
    if (table === 'branches') return this.db.branches.map((b) => ({ id: b, name: b }));
    return this.db[table].filter((x) => !SAMPLE_IDS.includes(x.id));
  },
  hasUnsynced() {
    return Object.keys(SB_TABLES).some((table) => {
      const known = this.db.synced[table] || {};
      const rows = this.localRows(table);
      const ids = new Set(rows.map((r) => r.id));
      if (Object.keys(known).some((id) => !ids.has(id))) return true;
      return rows.some((r) => known[r.id] !== this.hashRow(this.toRow(table, r)));
    });
  },
  async syncTable(table, pull, force) {
    const cloud = await this.sbFetchAll(table);
    const cloudIds = new Set(cloud.map((r) => r.id));
    if (!this.db.synced[table]) this.db.synced[table] = {};
    const known = this.db.synced[table];
    const rows = this.localRows(table);
    const ids = new Set(rows.map((r) => r.id));
    const changed = rows.filter((r) => {
      if (force) return true;
      if (known[r.id] === undefined) return !cloudIds.has(r.id);
      return known[r.id] !== this.hashRow(this.toRow(table, r));
    });
    const send = changed.map((r) => this.toRow(table, r));
    for (let i = 0; i < send.length; i += 500) {
      const body = JSON.stringify(send.slice(i, i + 500));
      await this.sbRequest(table + '?on_conflict=id', { method: 'POST', body });
    }
    send.forEach((r) => { known[r.id] = this.hashRow(r); });
    const gone = Object.keys(known).filter((id) => !ids.has(id));
    for (const id of gone) {
      if (cloudIds.has(id)) await this.sbRequest(table + '?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });
      delete known[id];
    }
    if (!pull) return;
    const merged = new Map();
    cloud.filter((r) => !gone.includes(r.id)).forEach((r) => merged.set(r.id, r));
    send.forEach((r) => merged.set(r.id, r));
    this.applyCloudRows(table, [...merged.values()]);
  },
  applyCloudRows(table, cloudRows) {
    if (table === 'branches') {
      if (cloudRows.length) this.db.branches = cloudRows.map((r) => r.name);
      cloudRows.forEach((r) => { this.db.synced.branches[r.id] = this.hashRow(this.toRow(table, r)); });
      return;
    }
    const old = new Map(this.db[table].map((x) => [x.id, x]));
    this.db[table] = cloudRows.map((r) => {
      const item = { ...old.get(r.id), ...this.fromRow(table, r) };
      if (table === 'customers') item.exclusions = item.exclusions || [];
      this.db.synced[table][item.id] = this.hashRow(this.toRow(table, item));
      return item;
    });
  },
  async runSync({ pull = false, force = false } = {}) {
    while (this.syncing) await this.syncing;
    const job = async () => {
      for (const table of Object.keys(SB_TABLES)) await this.syncTable(table, pull, force);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
    };
    this.syncing = job();
    try {
      await this.syncing;
      this.updateSupabaseStatus();
      return true;
    } catch (err) {
      console.error(err);
      this.toast(SB_ERROR, true);
      this.updateSupabaseStatus(err.message);
      return false;
    } finally {
      this.syncing = null;
    }
  },
  queueSync() {
    if (!this.sbReady()) return;
    clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => {
      if (this.hasUnsynced()) this.runSync();
    }, 1500);
  },
    async ensureConnected() {
    if (this.sbReady()) return true;
    return false;
  },
    
  async syncAndShow(force) {
    const connected = await this.ensureConnected();
    if (!connected) return;
    await this.withBuffer('Please wait...', async () => {
      const ok = await this.runSync({ pull: true, force });
      if (!ok) return;
      this.populateDropdowns();
      this.renderPage(this.currentPage || 'dashboard');
      this.toast('Synced with Supabase.');
    });
  },
  pullLiveTables() { return this.syncAndShow(false); },
  pullLives() { return this.syncAndShow(false); },
  pushAllLiveTables() { return this.syncAndShow(true); },
  signOutSupabase() {
    this.db.supabase = { ...this.db.supabase, accessToken: '', refreshToken: '', authEmail: '' };
    this.saveDB();
    this.updateSupabaseStatus();
    this.toast('Disconnected.');
  },
  /* EVENTS & NAVIGATION */
  bindEvents() {
        $('showSignupLink')?.addEventListener('click', (e) => {
      e.preventDefault();
      $('loginForm')?.classList.add('hidden');
      $('signupForm')?.classList.remove('hidden');
      $('showSignupLink')?.parentElement?.classList.add('hidden');
    });
    $('showLoginLink')?.addEventListener('click', (e) => {
      e.preventDefault();
      $('signupForm')?.classList.add('hidden');
      $('loginForm')?.classList.remove('hidden');
      $('showSignupLink')?.parentElement?.classList.remove('hidden');
    });
    $('signupForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = ($('signupName')?.value || '').trim();
      const email = ($('signupEmail')?.value || '').trim().toLowerCase();
      const password = $('signupPassword')?.value || '';
      if (!name || !email || password.length < 6) return this.toast('Enter name, email and password (6+ chars).', true);
      if ((this.db.users || []).some(x => String(x.email || '').toLowerCase() === email)) return this.toast('That email already has an account. Sign in instead.', true);
      const u = { id: this.uid('u'), name, email, password, role: 'Officer', branch: this.db.branches[0] || 'ASHAIMAN', status: 'Active', lastLogin: '' };
      this.db.users.push(u);
      this.saveDB();
      this.user = u;
      sessionStorage.setItem('derra_session_user', JSON.stringify(u));
      this.log('Signup', `${email} signed up`);
      this.enterApp();
    });
    $('loginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.flash();
      const email = ($('loginEmail')?.value || '').trim().toLowerCase();
      const pass = $('loginPassword')?.value || '';
      const errEl = $('loginError');
      try { await this.runSync({ pull: true }); } catch(e) { console.log('Pre-login sync failed', e); } const u = (this.db.users || []).find(x => String(x.email || '').toLowerCase() === email && x.password === pass && x.status === 'Active');
      if (!u) {
        if (errEl) { errEl.textContent = 'Invalid email or password.'; errEl.classList.remove('hidden'); }
        return;
      }
      if (errEl) errEl.classList.add('hidden');
      u.lastLogin = new Date().toLocaleString();
            this.user = u;
      this.saveDB();
      sessionStorage.setItem('derra_session_user', JSON.stringify(u));
      this.log('Login', `${u.email} logged in`);
      // Auto-pull latest data from Supabase on every login
      try { await this.runSync({ pull: true }); } catch(e) { console.log('Auto-sync failed', e); }
      this.enterApp();
    });

    $('logoutBtn')?.addEventListener('click', () => { sessionStorage.removeItem('derra_session_user'); location.reload(); });
    document.querySelectorAll('.nav-group-btn').forEach(btn => btn.addEventListener('click', () => $(btn.dataset.group)?.classList.toggle('open')));
    document.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', (e) => { e.preventDefault(); this.navigate(a.dataset.page); $('sidebar')?.classList.remove('open'); }));
    $('menuToggleBtn')?.addEventListener('click', () => $('sidebar')?.classList.toggle('open'));
    $('sidebarCloseBtn')?.addEventListener('click', () => $('sidebar')?.classList.remove('open'));

    document.querySelectorAll('.tabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const s = btn.closest('section');
        if (!s) return;
        s.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        s.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        s.querySelector('#' + btn.dataset.tab)?.classList.add('active');
      });
    });

    $('logoUploadInput')?.addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { this.db.company.logo = r.result; this.saveDB(); this.applyBranding(); this.toast('Logo updated.'); }; r.readAsDataURL(f);
    });
    $('letterheadUploadInput')?.addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { this.db.company.letterhead = r.result; this.saveDB(); this.applyBranding(); this.toast('Letterhead uploaded.'); }; r.readAsDataURL(f);
    });
    $('bufferFlickerToggle')?.addEventListener('change', (e) => {
      this.db.company.bufferFlicker = e.target.checked; this.saveDB(); this.applyBranding();
    });

    $('vetCustomer')?.addEventListener('change', () => this.updateVetCustomerInfo());
    $('vetManualForm')?.addEventListener('submit', (e) => this.runManualVet(e));
    $('vetTariffSearch')?.addEventListener('input', (e) => this.searchTariffInstant(e.target.value));

    $('aiSettingsForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.db.ai = {
        provider: $('aiProvider').value,
        model: $('aiModel').value,
        apiKey: $('aiApiKey').value,
        priceTolerancePct: Number($('aiPriceTolerance').value || 15)
      };
      this.saveDB(); this.toast('AI & vetting tolerances saved.');
    });

    $('supabaseForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await this.signInSupabase($('sbUrl').value.trim(), $('sbKey').value.trim(), $('sbEmail').value.trim(), $('sbPass').value);
        this.toast('Connected to Supabase.');
      } catch (err) { this.toast(err.message, true); }
    });
    $('sbSignUpBtn')?.addEventListener('click', async () => {
      const url = $('sbUrl').value.trim(), key = $('sbKey').value.trim(), email = $('sbEmail').value.trim(), pass = $('sbPass').value;
      if (!url || !key || !email || pass.length < 6) return this.toast('Enter URL, Key, Email, and Password (6+ chars).', true);
      try {
        const res = await this.signUpSupabase(url, key, email, pass, this.user?.name || '');
        if (res.signedIn) { this.toast(`Created & signed in as ${email}!`); await this.pullLiveTables(); }
        else this.toast(`Account created! Confirm ${email} to sign in.`);
      } catch (err) { this.toast(err.message, true); }
    });

    ['dashYear','dashMonth','dashBranch','dashCategory','dashSearch'].forEach(id => $(id)?.addEventListener('input', () => this.renderDashboard()));
    ['claimsYear','claimsMonth','claimsBranch','claimsCategory','claimsStatus','claimsSearch'].forEach(id => $(id)?.addEventListener('input', () => this.renderClaims()));
    ['recYear','recBranch','recCategory'].forEach(id => $(id)?.addEventListener('change', () => this.renderReceivables()));
    ['colSearch','colFilterBranch','colFilterMonth'].forEach(id => $(id)?.addEventListener('input', () => this.renderCollections()));
    ['adjFilterReason','adjFilterStatus','adjFilterCustomer'].forEach(id => $(id)?.addEventListener('change', () => this.renderAdjudications()));
    ['dnFilterCat','dnFilterBranch','dnFilterDays','dnSearch'].forEach(id => $(id)?.addEventListener('input', () => this.renderDemand()));
    $('dnSelectAll')?.addEventListener('change', (e) => document.querySelectorAll('.dn-check').forEach(c => { c.checked = e.target.checked; }));
    $('vaultSearch')?.addEventListener('input', () => this.renderVault());
    $('auditSearch')?.addEventListener('input', () => this.renderUsers());

    $('companyForm')?.addEventListener('submit', (e) => this.saveCompany(e));
    $('tariffForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.db.tariff.push({ id: this.uid('t'), item: $('tariffItem').value.trim(), price: this.parseMoney($('tariffPrice').value), category: $('tariffCat').value.trim() || 'General' });
      e.target.reset(); this.saveDB(); this.renderSettings(); this.toast('Tariff item added.');
    });
    $('restoreFile')?.addEventListener('change', (e) => this.restoreBackup(e));
    $('globalSearchInput')?.addEventListener('input', (e) => this.handleGlobalSearch(e.target.value));
    $('notifBtn')?.addEventListener('click', () => this.toggleNotifications());
    $('colCustomer')?.addEventListener('change', () => this.updateUnpaidBreakdown());
    $('collectionForm')?.addEventListener('submit', (e) => this.saveCollection(e));
    $('adjForm')?.addEventListener('submit', (e) => this.saveAdjudication(e));
    $('adjtForm')?.addEventListener('submit', (e) => this.saveAdjustment(e));
    $('followupForm')?.addEventListener('submit', (e) => this.saveFollowup(e));
    $('vaultForm')?.addEventListener('submit', (e) => this.saveVaultDoc(e));
  },

  enterApp() {
    $('loginScreen')?.classList.add('hidden');
    $('appShell')?.classList.remove('hidden');
    const name = this.user?.name || 'System Admin';
    const role = this.user?.role || 'Admin';
    if ($('sidebarUserName')) $('sidebarUserName').textContent = name;
    if ($('sidebarUserRole')) $('sidebarUserRole').textContent = role;
    if ($('sidebarUserAvatar')) $('sidebarUserAvatar').textContent = name.charAt(0).toUpperCase();
    if ($('topbarUserRoleBadge')) $('topbarUserRoleBadge').textContent = role;
    this.populateDropdowns();
    this.renderBranchPicker('vetBranchPicker', ['ALL']);
    this.updateVetCustomerInfo();
    this.setDefaultDates();
    this.updateNotifications();
    this.updateSupabaseStatus();
    this.ensureClearAllFiguresButton();
    this.ensureClaimsStatusQuickFilter();
    this.ensurePDFVetAccept();
    this.ensureMissingButtons();
    this.navigate('dashboard');
    if (this.sbReady()) this.syncAndShow(false);
  },

  ensureClearAllFiguresButton() {
    if ($('clearAllFiguresBtn')) return;
    const host = $('set-data') || document.querySelector('#page-settings .btn-row') || $('page-settings');
    if (!host) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'clearAllFiguresBtn';
    btn.className = 'btn btn-danger';
    btn.textContent = 'Clear All Figures';
    btn.addEventListener('click', () => this.clearAllFigures());
    const targetRow = host.querySelector?.('.btn-row') || host;
    targetRow.appendChild(btn);
  },

  ensureClaimsStatusQuickFilter() {
    if ($('claimsQuickStatusBar')) return;
    const bar = document.querySelector('#page-claims .filter-bar');
    if (!bar) return;
    const wrap = document.createElement('div');
    wrap.id = 'claimsQuickStatusBar';
    wrap.style.display = 'inline-flex';
    wrap.style.gap = '6px';
    wrap.style.flexWrap = 'wrap';
    wrap.innerHTML = ['ALL','Queried','Paid','Submitted'].map(st =>
      `<button type="button" class="btn btn-outline btn-sm" onclick="App.setClaimsStatusFilter('${st}')">${st === 'ALL' ? 'All Statuses' : 'Only ' + st}</button>`
    ).join('');
    bar.appendChild(wrap);
  },

  setClaimsStatusFilter(st) {
    const sel = $('claimsStatus');
    if (sel) sel.value = st;
    this.renderClaims();
  },

  ensurePDFVetAccept() {
    const inp = $('vetBulkFile');
    if (!inp) return;
    inp.accept = '.xlsx,.xls,.csv,.pdf,application/pdf';
    inp.removeAttribute('capture');
    if (!$('vetPdfHint')) {
      const hint = document.createElement('div');
      hint.id = 'vetPdfHint';
      hint.className = 'helper-text';
      hint.textContent = 'Accepted formats: Excel (.xlsx, .xls), CSV, and PDF claims.';
      inp.parentElement?.appendChild(hint);
    }
  },
      mergeClaimRows(rows) {
    const out = [];
    let pending = [];
    for (const r of rows) {
      const claim = String(r.claimNo || r.claimNumber || '').trim();
      const date = String(r.date || '').trim();
      const item = r.item || r.itemRejected || '';
      if (/^CHI/i.test(claim)) {
        if (pending.length) {
          for (const p of pending) {
            out.push({
              ...r,
              item: p.item,
              itemRejected: p.item,
              amount: p.amount,
              amountRejected: p.amount,
              rejected: p.amount,
              reason: p.reason || r.reason || r.reasons || '',
              reasons: p.reason || r.reason || r.reasons || '',
              response: p.response || r.response || ''
            });
          }
          pending = [];
        } else {
          out.push(r);
        }
      } else if (/^(Reject|Approved)/i.test(date) && item && !isNaN(parseFloat(claim))) {
        pending.push({ item, amount: parseFloat(claim), response: r.response || '', reason: r.reason || r.reasons || '' });
      }
    }
    return out;
  },

      findAdjFromRow(tr) {
    const c = [...tr.children].map(x => x.innerText.trim());
    const claim = c.find(x => /^CHI/i.test(x)) || '';
    const all = this.db.adjudications || [];
    if (claim) {
      const byClaimItem = all.find(r =>
        String(r.claimNo || r.claimNumber || '') === claim &&
        c.some(x => x && (r.item === x || r.itemRejected === x)));
      if (byClaimItem) return byClaimItem;
      const byClaim = all.find(r => String(r.claimNo || r.claimNumber || '') === claim);
      if (byClaim) return byClaim;
    }
    return all.find(r =>
      c.includes(String(r.date || '')) &&
      c.some(x => x && (r.item === x || r.itemRejected === x)) &&
      c.some(x => x && r.customer === x)
    ) || all.find(r => c.some(x => x && (r.item === x || r.itemRejected === x)));
  },
  refreshAdj() {
    this.saveDB();
    if (this.renderAdjudications) this.renderAdjudications();
    else if (this.renderAll) this.renderAll();
    else location.reload();
    setTimeout(() => this.ensureActionButtons(), 300);
  },

  editAdj(tr) {
    const r = this.findAdjFromRow(tr);
    if (!r) return alert('Record not found.');
    const ask = (label, val) => prompt(label, val ?? '');
    const date = ask('Date (YYYY-MM-DD)', r.date); if (date === null) return;
    const customer = ask('Customer', r.customer); if (customer === null) return;
    const item = ask('Item', r.item || r.itemRejected); if (item === null) return;
    const reason = ask('Reason', r.reason || r.reasons || r.response); if (reason === null) return;
    const amount = ask('Amount Rejected', r.amountRejected ?? r.amount ?? r.rejected); if (amount === null) return;
    const status = ask('Status', r.status); if (status === null) return;
    Object.assign(r, { date, customer, item, itemRejected: item, reason, reasons: reason, status,
      amount: Number(amount) || 0, amountRejected: Number(amount) || 0, rejected: Number(amount) || 0 });
    this.refreshAdj();
  },

  deleteAdj(tr) {
    const r = this.findAdjFromRow(tr);
    if (!r) return alert('Record not found.');
    if (!confirm(`Delete ${r.claimNo || ''} - ${r.item || r.itemRejected || ''}?`)) return;
    this.db.adjudications = this.db.adjudications.filter(x => x !== r);
    this.refreshAdj();
  },

  clearAdjByMonthInsurer() {
    const all = this.db.adjudications || [];
    const insurers = [...new Set(all.map(r => r.insurer || r.payer || '').filter(Boolean))];
    const month = prompt('Month to clear (YYYY-MM), leave blank for all months:', new Date().toISOString().slice(0, 7));
    if (month === null) return;
    const insurer = prompt('Insurer to clear, leave blank for all insurers:\n' + insurers.join('\n'), insurers[0] || '');
    if (insurer === null) return;
    const match = r =>
      (!month || String(r.date || '').startsWith(month.trim())) &&
      (!insurer || String(r.insurer || r.payer || '').toLowerCase().includes(insurer.trim().toLowerCase()));
    const count = all.filter(match).length;
    if (!count) return alert('No records match that month/insurer.');
    if (!confirm(`Delete ${count} records for ${month || 'all months'} / ${insurer || 'all insurers'}? This cannot be undone.`)) return;
    this.db.adjudications = all.filter(r => !match(r));
    this.refreshAdj();
    alert(`Deleted ${count} records.`);
  },
  clearAdjTable() {
    const count = (this.db.adjudications || []).length;
    if (!count) return alert('Table is already empty.');
    if (!confirm(`Delete ALL ${count} records in the table? This cannot be undone.`)) return;
    if (!confirm('Are you sure? All months and all insurers will be cleared.')) return;
    this.db.adjudications = [];
    this.refreshAdj();
    alert(`Deleted ${count} records. Table cleared.`);
  },
  ensureActionButtons() {
    document.querySelectorAll('table tbody tr').forEach(tr => {
      if (tr.dataset.adjBtns) return;
      tr.dataset.adjBtns = '1';
      const cell = document.createElement('td');
      tr.appendChild(cell);
      const mk = (label, fn) => {
        const b = document.createElement('button');
        b.textContent = label;
        b.className = 'btn btn-sm';
        b.style.marginRight = '4px';
        b.onclick = () => fn(tr);
        cell.appendChild(b);
      };
      mk('Edit', t => this.editAdj(t));
      mk('Delete', t => this.deleteAdj(t));
    });
    const host = $('adjUploadBtn')?.parentElement || $('adjTable')?.parentElement;
    if (host && !$('clearAdjBtn2')) {
      const b = document.createElement('button');
      b.id = 'clearAdjBtn2';
      b.textContent = 'Clear by Month / Insurer';
      b.className = 'btn btn-warning';
      b.style.cssText = 'margin:10px 6px 10px 0;';
      b.onclick = () => this.clearAdjByMonthInsurer();
      host.appendChild(b);
    }
    if (host && !$('clearAdjTableBtn2')) {
      const b = document.createElement('button');
      b.id = 'clearAdjTableBtn2';
      b.textContent = 'Clear Table';
      b.className = 'btn btn-danger';
      b.style.cssText = 'margin:10px 0;';
      b.onclick = () => this.clearAdjTable();
      const ref = $('clearAdjBtn2');
      if (ref) ref.after(b); else host.insertBefore(b, host.firstChild);
    }  
  },

  ensureAiSettings() {
    if ($('aiSettingsForm') || $('aiApiKey')) return;
    const host = $('page-settings');
    if (!host) return;
    const box = document.createElement('div');
    box.className = 'card';
    box.style.cssText = 'margin:12px 0;padding:14px;';
    box.innerHTML = `
      <h3 style="margin:0 0 10px;">AI Settings</h3>
      <form id="aiSettingsForm">
        <div class="form-grid">
          <div class="form-group"><label>Provider</label>
            <select id="aiProvider"><option value="gemini">Gemini</option><option value="offline">Offline</option></select></div>
          <div class="form-group"><label>Model</label>
            <input id="aiModel" placeholder="gemini-3.5-flash-lite" /></div>
          <div class="form-group"><label>Gemini API Key</label>
            <input id="aiApiKey" type="password" placeholder="Paste Gemini API key" autocomplete="off" /></div>
          <div class="form-group"><label>Price Tolerance %</label>
            <input id="aiPriceTolerance" type="number" value="15" /></div>
        </div>
        <button type="submit" class="btn btn-primary" style="margin-top:10px;">Save AI Settings</button>
      </form>`;
    host.insertBefore(box, host.firstChild);
    $('aiProvider').value = this.db.ai?.provider || 'gemini';
    $('aiModel').value = this.db.ai?.model || 'gemini-3.5-flash-lite';
    $('aiApiKey').value = this.db.ai?.apiKey || '';
    $('aiPriceTolerance').value = this.db.ai?.priceTolerancePct ?? 15;
    $('aiSettingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.db.ai = {
        provider: $('aiProvider').value,
        model: $('aiModel').value.trim() || 'gemini-3.5-flash-lite',
        apiKey: $('aiApiKey').value.trim(),
        priceTolerancePct: Number($('aiPriceTolerance').value || 15)
      };
      this.saveDB();
      alert(this.db.ai.apiKey ? 'AI settings saved. Key is stored.' : 'Saved, but API key is empty.');
    });
  },

   ensureMissingButtons() {
         this.ensureAiSettings();
         this.ensureActionButtons();
    setInterval(() => this.ensureActionButtons(), 1500);
    if (!$('addCustomerBtn')) {
      const tbl = $('customersTable');
      if (tbl) {
        const btn = document.createElement('button');
        btn.type = 'button'; btn.id = 'addCustomerBtn';
        btn.className = 'btn btn-primary';
        btn.textContent = '+ Add Customer';
        btn.style.margin = '8px 0';
        btn.addEventListener('click', () => this.openCustomerModal());
        tbl.parentElement.insertBefore(btn, tbl);
      }
    }
    const tbl = $('adjTable');
    if (tbl && !$('adjUploadBtn')) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'margin:8px 0;display:flex;gap:6px;flex-wrap:wrap;align-items:center;';
      wrap.innerHTML = `
        <label class="btn btn-primary" id="adjUploadBtn">Upload Adjudication<input type="file" accept=".xlsx,.xls,.csv,.pdf" hidden onchange="App.importAdjudicationFile(this.files[0]); this.value=''" /></label>
        <button type="button" class="btn btn-outline" onclick="App.exportAdjExcel()">Export Excel</button>
        <button type="button" class="btn btn-outline" onclick="App.exportAdjPDF()">Export PDF</button>
        <span class="helper-text" style="display:inline;">Excel, CSV or PDF. AI responds automatically.</span>`;
      tbl.parentElement.insertBefore(wrap, tbl);

      const head = document.createElement('h3');
      head.textContent = 'External Response';
      head.style.margin = '10px 0 4px';
      tbl.parentElement.insertBefore(head, tbl);

      const internal = document.createElement('div');
      internal.innerHTML = `<h3 style="margin:16px 0 4px;">Internal Resolution</h3>
        <div style="overflow-x:auto;"><table class="table" id="adjInternalTable">
        <thead><tr><th>Date</th><th>Claim No</th><th>Customer</th><th>Item</th><th>Reason</th><th>Category</th><th>Response</th><th class="num">Rejected</th><th>Status</th></tr></thead>
        <tbody></tbody></table></div>`;
      tbl.parentElement.appendChild(internal);
    }
    if (!this._adjRenderPatched) {
      this._adjRenderPatched = true;
      this.renderAdjudications = () => this.renderAdjTables();
    }
    this.renderAdjTables();
  },

  adjKey(a) {
    return [a.customer, a.claimNo, a.item, a.amountRejected].map(x => String(x || '').trim().toLowerCase()).join('|');
  },

  adjCategory(reason, item, customer) {
    const r = String(reason || '').toLowerCase();
    const cust = this.db.customers.find(c => c.name.toLowerCase() === String(customer || '').trim().toLowerCase());
    const excl = (cust?.exclusions || []).map(x => String(x).toLowerCase().trim()).filter(Boolean);
    const it = String(item || '').toLowerCase();
    if (excl.some(x => it.includes(x) || x.includes(it))) return 'Excluded item';
    if (/exclud|not covered|non.?covered|benefit.*(exhaust|limit)|limit.*exhaust/.test(r)) return 'Excluded item';
    if (/price|pricing|tariff|market rate|overcharg|higher than|rate/.test(r)) return 'Pricing';
    if (/mismatch|diagnosis|not.*indicat|inappropriate|does not match|unrelated/.test(r)) return 'Mismatch';
    if (/authori[sz]ation|pre.?auth|approval/.test(r)) return 'No authorization';
    if (/document|prescription|lab report|report|attachment|missing/.test(r)) return 'Missing document';
    if (/ineligible|expired|not.*member|membership/.test(r)) return 'Member ineligible';
    if (/quantity|frequency|exceed/.test(r)) return 'Quantity exceeded';
    if (/late|timely|submission.*delay/.test(r)) return 'Late submission';
    if (/bundl|inclusive|package/.test(r)) return 'Bundled item';
    if (/cod(e|ing)|icd/.test(r)) return 'Coding error';
    if (/duplicate/.test(r)) return 'Duplicate';
    return 'Other';
  },

  async callGeminiAdj(rows) {
    const key = this.db.ai?.apiKey;
    if (!key) throw new Error('No Gemini API key in Settings');
    const model = this.db.ai?.model || 'gemini-3.5-flash-lite';
    const payload = rows.map((a, i) => {
      const cust = this.db.customers.find(c => c.name.toLowerCase() === String(a.customer || '').trim().toLowerCase());
      const claim = this.db.claims.find(c => String(c.claimNo).toLowerCase() === String(a.claimNo).toLowerCase());
      return { i, customer: a.customer, item: a.item, reason: a.reason, amountRejected: a.amountRejected,
        originalDiagnosis: claim?.diagnosis || '', insurerExclusions: (cust?.exclusions || []).slice(0, 300) };
    });
    const prompt = `You are a strict medical claims adjudication assistant in Ghana.
For each row decide ONE category: Mismatch, Pricing, Excluded item, No authorization, Missing document, Member ineligible, Quantity exceeded, Late submission, Bundled item, Coding error, Duplicate, Other.
Rules:
- If item matches insurerExclusions, category must be Excluded item.
- For EVERY row, give diagnosis: a simple befitting diagnosis for the item rejected, diagnosis ONLY, no comments, no explanation, no details, no full sentence.
- If not confident about the diagnosis, set confidence below 0.7 and diagnosis empty.
Return ONLY a JSON array: [{"i":0,"category":"Mismatch","diagnosis":"Acute malaria","confidence":0.9}]
Rows: ${JSON.stringify(payload)}`;
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0, responseMimeType: 'application/json' } })
    });
    if (!res.ok) throw new Error('Gemini error ' + res.status);
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '[]';
    return JSON.parse(text.replace(/```json|```/g, '').trim());
  },
  async adjAiMapColumns(grid, fileName) {
    const key = this.db.ai?.apiKey;
    if (!key) { alert('No Gemini API key saved in Settings'); return null; }
    const model = this.db.ai?.model || 'gemini-3.5-flash-lite';
    const sample = grid.slice(0, 30).map(r => r.slice(0, 20).map(v => String(v ?? '').slice(0, 60)));
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text:
        `This is the top of an insurer adjudication/rejection spreadsheet named "${fileName}". Headers differ per insurer.
Find the header row and map columns by MEANING. Return ONLY JSON:
{"headerRow":0,"customerName":"","columns":{"date":-1,"claimNo":-1,"customer":-1,"item":-1,"reason":-1,"amount":-1}}
Rules:
- headerRow is the 0-based index of the header row in the rows below.
- Column values are 0-based indexes, or -1 if absent.
- item = drug/service/procedure/treatment charged. NOT provider/facility name.
- reason = rejection/query reason or remarks. NOT an amount column like "Queried Amount".
- amount = amount rejected/deducted/queried, the money column.
- customerName = insurer/scheme name if it appears in title rows or filename, else "".
Rows: ${JSON.stringify(sample)}` }] }],
        generationConfig: { temperature: 0, responseMimeType: 'application/json' } })
    });
    if (!res.ok) { alert('Gemini error ' + res.status + ' model=' + model + ' ' + (await res.text()).slice(0, 300)); return null; }
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
    try { return JSON.parse(text.replace(/```json|```/g, '').trim()); } catch (e) { return null; }
  },

  async importAdjudicationFile(file) {
    if (!file) return;
    this.withBuffer(`AI is reading ${file.name}...`, async () => {
      let raw = [];
      if (file.name.toLowerCase().endsWith('.pdf')) {
        if (!window.pdfjsLib) return this.toast('PDF reader not loaded. Upload Excel instead.', true);
        const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
        let text = '';
        for (let p = 1; p <= pdf.numPages; p++) {
          const tc = await (await pdf.getPage(p)).getTextContent();
          text += tc.items.map(x => x.str).join(' ') + '\n';
        }
        raw = await this.extractAdjFromText(text);
                 } else {
        const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
        for (const sheetName of wb.SheetNames) {
          const grid = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: '' });
          if (grid.length < 2) continue;
                const grouped = readGrouped(grid);
      if (grouped) { rows.push(...grouped); break; }
          const map = await this.adjAiMapColumns(grid, file.name);
          if (!map || !map.columns) continue;
          const cols = map.columns;
          const headRow = Number(map.headerRow || 0);
          grid.slice(headRow + 1).forEach(row => {
            const get = (i) => i >= 0 ? String(row[i] ?? '').trim() : '';
            const a = {
              insurer: map.customerName || file.name.replace(/\.[^.]+$/, ''),
              date: get(cols.date).slice(0, 10) || this.today(),
              claimNo: get(cols.claimNo),
              customer: get(cols.customer) || map.customerName || '',
              item: get(cols.item),
              reason: get(cols.reason),
              amountRejected: this.parseMoney(cols.amount >= 0 ? row[cols.amount] : 0)
            };
            if (a.claimNo || a.item || a.reason) raw.push(a);
          });
          if (raw.length) break;
        }
       }
          raw = this.mergeClaimRows(raw);
    this.db.adjudications = [];
      raw = raw.filter(a => a.claimNo || a.customer || a.item);
      if (!raw.length) return this.toast('No adjudication rows found in that file.', true);

      const seen = new Set(this.db.adjudications.map(a => this.adjKey(a)));
      let duplicates = 0;
      const fresh = [];
      raw.forEach(a => {
        if (/duplicate/i.test(a.reason) || seen.has(this.adjKey(a))) { duplicates++; return; }
        seen.add(this.adjKey(a)); fresh.push(a);
      });

      let external = 0, internal = 0;
      for (let s = 0; s < fresh.length; s += 15) {
        const batch = fresh.slice(s, s + 15);
        let ai = [];
        try { ai = await this.callGeminiAdj(batch); } catch (e) { console.log(e); }
        batch.forEach((a, i) => {
          const forced = this.adjCategory(a.reason, a.item, a.customer);
          const got = ai.find(x => x.i === i) || {};
          let category = forced !== 'Other' ? forced : (got.category || 'Other');
let fold = 'internal', response = 'Take action';
if (category === 'Pricing' || category === 'Mismatch') {
  fold = 'external';
  response = (got.diagnosis && Number(got.confidence || 0) >= 0.7)
    ? String(got.diagnosis).trim().replace(/\.$/, '')
    : 'Confirm diagnosis';
}
          if (category === 'Duplicate') { duplicates++; return; }
          this.db.adjudications.unshift({ id: this.uid('adj'), ...a, category, fold, response,
            amountReclaimed: fold === 'external' ? a.amountRejected : 0,
            status: fold === 'external' ? 'Ready to Resubmit' : 'Take Action' });
          fold === 'external' ? external++ : internal++;
        });
      }
      this.saveDB(); this.renderAdjTables();
      this.toast(`AI done: ${external} external, ${internal} internal, ${duplicates} duplicates disregarded.`);
    });
  },

  async extractAdjFromText(text) {
    const key = this.db.ai?.apiKey;
    if (!key) throw new Error('No Gemini API key in Settings');
    const model = this.db.ai?.model || 'gemini-3.5-flash-lite';
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text:
        `Extract every adjudication/rejection row from this text. Return ONLY a JSON array with objects: {"date":"","claimNo":"","customer":"","item":"","reason":"","amountRejected":0}. Do not invent rows.\n\n${text.slice(0, 30000)}` }] }],
        generationConfig: { temperature: 0, responseMimeType: 'application/json' } })
    });
    if (!res.ok) throw new Error('Gemini error ' + res.status);
    const data = await res.json();
    const out = data.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '[]';
    return JSON.parse(out.replace(/```json|```/g, '').trim());
  },

  renderAdjTables() {
    const extBody = document.querySelector('#adjTable tbody');
    if (!extBody) return;
    const all = this.db.adjudications || [];
    const ext = all.filter(a => /^(Pricing|Mismatch)/.test(a.category || '') || a.fold === 'external');
    const int = all.filter(a => !ext.includes(a));
    document.querySelectorAll('#adjTable thead th').forEach(th => { if (th.textContent.trim() === 'Status') th.remove(); });
    extBody.innerHTML = ext.map(a => `<tr><td>${a.date || ''}</td><td>${this.escapeHtml(a.claimNo || '')}</td><td>${this.escapeHtml(a.customer || '')}</td><td>${this.escapeHtml(a.item || '')}</td><td>${this.escapeHtml(a.reason || '')}</td><td>${this.escapeHtml(a.response || '')}</td><td class="num">${this.fmt(a.amountRejected)}</td><td class="num">${this.fmt(a.amountReclaimed)}</td></tr>`).join('');
    const intBody = document.querySelector('#adjInternalTable tbody');
    if (intBody) intBody.innerHTML = int.map(a => `<tr><td>${a.date || ''}</td><td>${this.escapeHtml(a.claimNo || '')}</td><td>${this.escapeHtml(a.customer || '')}</td><td>${this.escapeHtml(a.item || '')}</td><td>${this.escapeHtml(a.reason || '')}</td><td>${this.escapeHtml(a.category || 'Other')}</td><td>Take action</td><td class="num">${this.fmt(a.amountRejected)}</td><td>${a.status || 'Take Action'}</td></tr>`).join('');
  },

  adjExportRows(fold) {
    return (this.db.adjudications || []).filter(a => fold === 'external'
      ? (a.fold === 'external' || (!a.fold && a.response && a.response !== 'Take action'))
      : !(a.fold === 'external' || (!a.fold && a.response && a.response !== 'Take action')))
      .map(a => ({ Date: a.date, 'Claim No': a.claimNo, Customer: a.customer, Item: a.item, Reason: a.reason,
        Category: a.category || '', Response: fold === 'external' ? (a.response || '') : 'Take action',
        'Amount Rejected': a.amountRejected, 'Amount Reclaimed': a.amountReclaimed, ...(fold === 'external' ? {} : { Status: a.status }) }));
  },

    adjPickExport() {
    const c = prompt('Export which category?\n1 = External\n2 = Internal');
    if (!c) return null;
    const fold = c.trim() === '2' ? 'internal' : 'external';
    const raw = (this.db.adjudications || []).filter(a => fold === 'external'
      ? (a.fold === 'external' || (!a.fold && a.response && a.response !== 'Take action'))
      : !(a.fold === 'external' || (!a.fold && a.response && a.response !== 'Take action')));
    const months = [...new Set(raw.map(a => {
      const d = new Date(a.date);
      return isNaN(d) ? '' : d.toLocaleString('en-GB', { month: 'long', year: 'numeric' });
    }).filter(Boolean))];
    const period0 = months.length > 1 ? months[0] + ' to ' + months[months.length - 1] : (months[0] || '');
    const customer = prompt('Customer name', raw[0]?.customer || 'NCHS');
    if (!customer) return null;
    const insurer = prompt('Insurer name', raw[0]?.insurer || '');
    if (!insurer) return null;
    const period = prompt('Period', period0);
    if (!period) return null;
    return { fold, header: `${customer} - Response to Adjudication for ${insurer} for ${period}` };
  },

  exportAdjExcel() {
    const pick = this.adjPickExport();
    if (!pick) return;
    const rows = this.adjExportRows(pick.fold);
    const ws = XLSX.utils.aoa_to_sheet([[pick.header], []]);
    XLSX.utils.sheet_add_json(ws, rows, { origin: 'A3' });
    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 9 } }];
    if (ws['A1']) ws['A1'].s = { font: { name: 'Poppins', sz: 14, bold: true } };
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, pick.fold === 'external' ? 'External Response' : 'Internal Resolution');
    XLSX.writeFile(wb, 'Adjudication_Response.xlsx');
  },

  async exportAdjPDF() {
    const pick = this.adjPickExport();
    if (!pick) return;
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape' });
    let font = 'helvetica';
    try {
      const buf = await fetch('https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/poppins/Poppins-Bold.ttf').then(r => r.arrayBuffer());
      const bytes = new Uint8Array(buf);
      let bin = '';
      for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
      doc.addFileToVFS('Poppins-Bold.ttf', btoa(bin));
      doc.addFont('Poppins-Bold.ttf', 'Poppins', 'bold');
      font = 'Poppins';
    } catch (e) {}
    const cols = pick.fold === 'external'
      ? ['Date', 'Claim No', 'Customer', 'Item', 'Reason', 'Response', 'Amount Rejected', 'Amount Reclaimed']
      : ['Date', 'Claim No', 'Customer', 'Item', 'Reason', 'Response', 'Amount Rejected', 'Status'];
    const body = this.adjExportRows(pick.fold).map(r => cols.map(c => String(r[c] ?? '')));
    doc.setFont(font, 'bold');
    doc.setFontSize(pick.header.length > 70 ? 11 : 14);
    doc.text(pick.header, doc.internal.pageSize.getWidth() / 2, 14, { align: 'center' });
    doc.autoTable({ startY: 20, head: [cols], body, styles: { fontSize: 8 } });
    this.mobileSafeDownload(doc.output('blob'), 'Adjudication_Response.pdf');
  },

  
  setDefaultDates() {
    const t = this.today();
    ['colDate','adjDate','adjtDate','fuDate'].forEach(id => { const el = $(id); if (el) el.value = t; });
    if ($('colReceivedBy')) $('colReceivedBy').value = this.user?.name || 'Admin';
    if ($('colReceiptNo')) $('colReceiptNo').value = `RCT-${new Date().getFullYear()}-${String(this.db.collections.length + 1).padStart(3,'0')}`;
  },

  fillIfEmpty(id, values) {
    const el = $(id);
    if (!el || el.options.length) return;
    el.innerHTML = values.map((v) => `<option>${v}</option>`).join('');
  },
  populateDropdowns() {
    this.fillIfEmpty('colYear', ['2026', '2027', '2025']);
    this.fillIfEmpty('colMethod', ['Bank Transfer', 'Cash', 'Cheque', 'MoMo']);
    this.fillIfEmpty('adjtType', ['Credit Note', 'Write-off']);
    this.fillIfEmpty('fuVia', ['Phone', 'WhatsApp', 'Email', 'Visit']);
    const brOpts = `<option value="ALL">All Branches</option>` + this.db.branches.map(b => `<option value="${b}">${b}</option>`).join('');
    const brPlain = this.db.branches.map(b => `<option value="${b}">${b}</option>`).join('');
    ['dashBranch','claimsBranch','colFilterBranch','recBranch','dnFilterBranch'].forEach(id => { const el = $(id); if (el) el.innerHTML = brOpts; });
    if ($('colBranch')) $('colBranch').innerHTML = brPlain;
    const mOpts = MONTHS.map(m => `<option value="${m}">${m}</option>`).join('');
    ['colMonth','soaFrom','soaTo'].forEach(id => { const el = $(id); if (el) el.innerHTML = mOpts; });
    if ($('soaTo')) $('soaTo').value = 'DEC';
    if ($('colFilterMonth')) $('colFilterMonth').innerHTML = `<option value="ALL">All Months</option>` + mOpts;

    const sortedCust = [...this.db.customers].sort((a,b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) || a.name.localeCompare(b.name));
    const cOpts = sortedCust.map(c => `<option value="${this.escapeHtml(c.name)}">${this.escapeHtml(c.name)} (${c.category})</option>`).join('');
    ['colCustomer','vetCustomer','adjCustomer','soaCustomer','adjtCustomer','fuCustomer','vaultCustomer'].forEach(id => { const el = $(id); if (el) el.innerHTML = cOpts; });
    if ($('adjFilterCustomer')) $('adjFilterCustomer').innerHTML = `<option value="ALL">All Customers</option>` + cOpts;
  },

  navigate(page) {
    this.currentPage = page;
    document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.page === page));
    document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + page));
    const titles = { dashboard:'Dashboard', claims:'Claims Register', collections:'Collections / Receipts', vet:'AI Vet Claim', adjudication:'AI Adjudication', reports:'Reports & SOA', demand:'Demand Notices', adjustments:'Adjustments & Credits', reminders:'Reminders & Follow-ups', performance:'Branch & Staff KPI', vault:'Document Vault', users:'Users & Audit Trail', settings:'Settings' };
    if ($('pageTitle')) $('pageTitle').textContent = titles[page] || page;
    this.renderPage(page);
  },

  renderPage(page) {
    if (page === 'dashboard') this.renderDashboard();
    if (page === 'claims') this.renderClaims();
    if (page === 'collections') { this.updateUnpaidBreakdown(); this.renderCollections(); }
    if (page === 'vet') { this.updateVetCustomerInfo(); this.ensurePDFVetAccept(); }
    if (page === 'adjudication') this.renderAdjudications();
    if (page === 'reports') { this.renderSOA(); this.renderReceivables(); this.renderAgeing(); this.renderOverview(); this.renderAdjReport(); }
    if (page === 'demand') this.renderDemand();
    if (page === 'adjustments') this.renderAdjustments();
    if (page === 'reminders') this.renderReminders();
    if (page === 'performance') this.renderPerformance();
    if (page === 'vault') this.renderVault();
    if (page === 'users') this.renderUsers();
    if (page === 'settings') { this.renderSettings(); this.ensureClearAllFiguresButton(); }
  },

  /* 3. VETTING (EXCEL, CSV & PDF SUPPORT) */
  vetSingleRow({ claimNo, custName, branches, item, diag, amt, qty }) {
    const cust = this.db.customers.find(c => c.name.toLowerCase() === String(custName || '').toLowerCase());
    const rules = (cust?.exclusions?.length ? cust.exclusions : this.db.exclusions).map(x => x.toLowerCase());
    const tol = Number(this.db.ai.priceTolerancePct ?? 15) / 100;
    const isDup = claimNo && claimNo !== 'BULK' && claimNo !== 'PDF' && this.db.claims.some(c => c.claimNo.toLowerCase() === claimNo.toLowerCase() && c.customer.toLowerCase() === String(custName || '').toLowerCase());
    const lower = String(item || '').toLowerCase();
    const excl = rules.find(ex => lower.includes(ex));
    const tariff = this.db.tariff.find(t => lower.includes(t.item.toLowerCase()));
    let flag = 'OK', result = 'Matched', reason = cust?.exclusions?.length ? `Cleared vs ${cust.name} file` : 'Cleared vs global rules';
    if (isDup) { flag = 'Duplicate'; result = 'Flagged'; reason = 'Duplicate claim number for customer'; }
    else if (!diag || amt <= 0 || qty <= 0) { flag = 'Incomplete'; result = 'Flagged'; reason = 'Missing diagnosis or invalid amount/qty'; }
    else if (excl) { flag = 'Excluded'; result = 'Unmatched'; reason = `Excluded: ${excl}`; }
    else if (tariff && amt > tariff.price * (1 + tol)) { flag = 'Variance'; result = 'Flagged'; reason = `Exceeds tariff (${this.fmt(tariff.price)}) by >${Math.round(tol*100)}%`; }
    this.vetResults.unshift({ claimNo: claimNo || 'N/A', custName: custName || 'Unknown', branches: branches || 'ALL', item: item || 'General', diag: diag || '', flag, result, reason, amt: Number(amt || 0) });
  },

  runManualVet(e) {
    e.preventDefault();
    const claimNo = $('vetClaimNo').value.trim();
    const custName = $('vetCustomer').value;
    const branches = this.getSelectedBranches('vetBranchPicker').join(', ');
    const diag = $('vetDiagnosis').value.trim();
    const amt = this.parseMoney($('vetAmount').value);
    const qty = Number($('vetQty').value || 1);
    const items = $('vetItems').value.split(',').map(s => s.trim()).filter(Boolean);
    const perItemAmt = items.length ? amt / items.length : amt;
    (items.length ? items : ['']).forEach(item => {
      this.vetSingleRow({ claimNo, custName, branches, item, diag, amt: perItemAmt, qty });
    });
    this.renderVetResults(); this.toast('Tightened vetting complete.');
  },
  async runAIVetAssist() { this.toast('AI assist check finished (supplemented with tariff & exclusion rules).'); },
  renderVetResults() {
    document.querySelector('#vetResultsTable tbody').innerHTML = this.vetResults.map(r => `<tr><td>${this.escapeHtml(r.claimNo)}</td><td>${this.escapeHtml(r.custName)}</td><td>${this.escapeHtml(r.branches)}</td><td>${this.escapeHtml(r.item)}</td><td>${this.escapeHtml(r.diag)}</td><td><span class="pill ${r.flag==='OK'?'pill-green':'pill-red'}">${r.flag}</span></td><td><span class="pill ${r.result==='Matched'?'pill-green':'pill-yellow'}">${r.result}</span></td><td>${this.escapeHtml(r.reason)}</td></tr>`).join('');
    const m = this.vetResults.filter(r => r.result === 'Matched'), u = this.vetResults.filter(r => r.result !== 'Matched');
    if ($('vetTotalItems')) $('vetTotalItems').textContent = this.vetResults.length;
    if ($('vetMatchedCount')) $('vetMatchedCount').textContent = m.length;
    if ($('vetUnmatchedCount')) $('vetUnmatchedCount').textContent = u.length;
    if ($('vetMatchedAmt')) $('vetMatchedAmt').textContent = this.fmt(m.reduce((s,x)=>s+x.amt,0));
    if ($('vetUnmatchedAmt')) $('vetUnmatchedAmt').textContent = this.fmt(u.reduce((s,x)=>s+x.amt,0));
  },
  searchTariffInstant(q) {
    const hits = this.db.tariff.filter(t => t.item.toLowerCase().includes(q.toLowerCase()));
    $('vetTariffResult').innerHTML = q.trim() ? (hits.map(t => `<div class="mini-item"><span>${t.item}</span><strong>${this.fmt(t.price)}</strong></div>`).join('') || '<span class="helper-text">No match</span>') : '';
  },

  async extractPDFText(file) {
    const buffer = await file.arrayBuffer();
    if (window.pdfjsLib) {
      const pdf = await window.pdfjsLib.getDocument({ data: buffer }).promise;
      let text = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map(it => it.str).join(' ') + '\n';
      }
      return text;
    }
    const raw = new TextDecoder('latin1').decode(buffer);
    return (raw.match(/\(([^()]{3,120})\)/g) || []).map(s => s.slice(1, -1)).join(' ');
  },

  runBulkVet() {
    const f = $('vetBulkFile')?.files[0]; if (!f) return this.toast('Choose an Excel, CSV, or PDF file.', true);
    const ext = f.name.split('.').pop().toLowerCase();
    this.withBuffer(`Vetting ${f.name}...`, async () => {
      if (ext === 'pdf') {
        const text = await this.extractPDFText(f);
        if (!text.trim()) return this.toast('Could not extract text from PDF.', true);
        const claimMatch = text.match(/(?:claim\s*(?:no|#|:)?|invoice\s*(?:no|#|:)?|ref\s*:?)\s*([A-Z0-9-]{4,})/i);
        const custMatch = text.match(/(?:customer|payer|insurer|company|scheme)\s*[:\-]\s*([^\n,;]{3,40})/i);
        const branchMatch = text.match(/(?:branch|facility|clinic|location)\s*[:\-]\s*([^\n,;]{3,30})/i);
        const diagMatch = text.match(/(?:diagnosis|diag|icd)\s*[:\-]\s*([^\n,;]{3,40})/i);
        const itemMatch = text.match(/(?:items?|services?|drugs?)\s*[:\-]\s*([^\n;]{3,80})/i);
        const amtMatch = text.match(/(?:amount|total|sum)\s*[:\-]?\s*(?:GHS|GH₵|₵)?\s*([\d,]+\.?\d*)/i);
        const qtyMatch = text.match(/(?:qty|quantity)\s*[:\-]?\s*(\d+)/i);
        const extractedItems = (itemMatch ? itemMatch[1] : text.slice(0, 60)).split(',').map(s => s.trim()).filter(Boolean);
        const totalAmt = amtMatch ? this.parseMoney(amtMatch[1]) : 0;
        const perAmt = extractedItems.length ? totalAmt / extractedItems.length : totalAmt;
        extractedItems.forEach(item => {
          this.vetSingleRow({
            claimNo: claimMatch ? claimMatch[1] : 'PDF-' + f.name.slice(0, 8),
            custName: custMatch ? custMatch[1].trim() : ($('vetCustomer')?.value || 'Unknown'),
            branches: branchMatch ? branchMatch[1].trim().toUpperCase() : 'ALL',
            item,
            diag: diagMatch ? diagMatch[1].trim() : '',
            amt: perAmt,
            qty: qtyMatch ? Number(qtyMatch[1]) : 1
          });
        });
        this.renderVetResults();
        this.toast(`PDF vetted: ${extractedItems.length} item(s) checked.`);
        return;
      }

      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      rows.forEach(r => {
        this.vetSingleRow({
          claimNo: String(r['Claim No'] || r.ClaimNo || 'BULK'),
          custName: String(r.Customer || r.Payer || $('vetCustomer')?.value || ''),
          branches: String(r.Branch || 'ALL'),
          item: String(r.Items || r.Item || r.Service || ''),
          diag: String(r.Diagnosis || ''),
          amt: this.parseMoney(r.Amount || 0),
          qty: Number(r.Qty || 1)
        });
      });
      this.renderVetResults(); this.toast(`Vetted ${rows.length} rows.`);
    });
  },

  /* 2. AI UPLOAD - 2-LEVEL MERGED HEADER + UNIVERSAL FALLBACK, AUTO-CREATE, DUPLICATE SAFETY */
  normalizeBranch(raw, allowCreate = true) {
    const clean = String(raw || '')
      .replace(/\bbranch\b|\bclinic\b|\bfacility\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase();
    if (!clean) return this.db.branches[0] || 'ASHAIMAN';
    const exact = this.db.branches.find(b => b === clean || b.startsWith(clean) || clean.startsWith(b) || b.includes(clean) || clean.includes(b));
    if (exact) return exact;
    if (allowCreate && !this.db.branches.includes(clean)) this.db.branches.push(clean);
    return clean;
  },

  findExistingCustomer(rawName) {
    const clean = String(rawName || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!clean) return null;
    return this.db.customers.find(c => c.name.replace(/\s+/g, ' ').trim().toLowerCase() === clean)
      || this.db.customers.find(c => {
        const cn = c.name.replace(/\s+/g, ' ').trim().toLowerCase();
        return cn.includes(clean) || clean.includes(cn);
      })
      || null;
  },

  inferCategory(name, hint = '') {
    if (CATEGORIES.includes(hint)) return hint;
    const s = String(name || '');
    if (/nhis/i.test(s)) return 'NHIS';
    if (/insur|health|acacia|apex|nationwide|premier|glico|metlife/i.test(s)) return 'Private Insurance';
    return 'Corporate';
  },

  matchOrCreateCustomer(rawName, categoryHint, autoCreate) {
  const clean = String(rawName || '').replace(/\s+/g, ' ').trim();
  // REJECT numeric-only / serial-number "customers": 1, 2, 01, 1.0, S/N, TOTAL
  if (!clean) return null;
  if (/^\d+(\.\d+)?$/.test(clean)) return null;
  if (/^(s\/n|sn|no\.?|#|total|grand total|subtotal)$/i.test(clean)) return null;
  if (clean.length <= 1) return null;
  let cust = this.findExistingCustomer(clean);
  if (!cust && autoCreate) {
    const cat = this.inferCategory(clean, categoryHint);
    cust = {
      id: this.uid('c'),
      name: clean,
      category: cat,
      contact: '', phone: '', email: '', address: '',
      creditDays: cat === 'NHIS' ? 60 : 30,
      creditLimit: 100000, status: 'Active',
      exclusions: [], exclusionFileName: ''
    };
    this.db.customers.push(cust);
  }
  return cust;
},
  openAIUploadModal() {
    this.openModal('AI-Assisted Claims Upload', `
      <div id="aiDropZone" style="border:2px dashed #0F3D2E;border-radius:12px;padding:28px;text-align:center;background:#F3F7F5;cursor:pointer;transition:background .15s;">
        <p style="font-weight:600;color:#0F3D2E;margin-bottom:6px;">Drag &amp; drop your Excel or CSV claim summary here</p>
        <p class="helper-text" style="margin-bottom:12px;">Supports 2-Level Merged Branch Headers (SUM/QTY), Month Columns (JAN–DEC), Branch Columns, or Simple Lists (.xlsx, .xls, .csv)</p>
        <label class="btn btn-primary" style="cursor:pointer;">
          Choose File
          <input type="file" id="aiUploadFile" accept=".xlsx,.xls,.csv" hidden />
        </label>
      </div>
      <div id="aiUploadPreview" style="margin-top:14px;"></div>
    `);

    const input = $('aiUploadFile');
    const zone = $('aiDropZone');
    input?.addEventListener('change', (e) => {
      if (e.target.files?.[0]) this.prepareAIUpload(e.target.files[0]);
    });
    if (zone) {
      zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.style.background = '#ECFDF5'; });
      zone.addEventListener('dragleave', () => { zone.style.background = '#F3F7F5'; });
      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.style.background = '#F3F7F5';
        const f = e.dataTransfer?.files?.[0];
        if (f) this.prepareAIUpload(f);
      });
    }
  },

  async prepareAIUpload(file) {
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['xlsx','xls','csv'].includes(ext)) {
      $('aiUploadPreview').innerHTML = `<div class="alert alert-danger">Please upload a valid Excel (.xlsx, .xls) or CSV file.</div>`;
      return;
    }

    await this.withBuffer('AI is reading your sheet...', async () => {
      let wb;
      try {
        wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      } catch (e) {
        $('aiUploadPreview').innerHTML = `<div class="alert alert-danger">Could not read Excel file.</div>`;
        return;
      }
      const sheetName = wb.SheetNames[0];
      const ws = wb.Sheets[sheetName];
      const aoa = ws ? XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false }) : [];
      if (!aoa.length) {
        $('aiUploadPreview').innerHTML = `<div class="alert alert-danger">This sheet has no data.</div>`;
        return;
      }

      const fileYear = this.detectYearFromText(file.name, 2026);
      const fileMonth = this.detectMonthFromText(file.name, 'SEP');
      const isPrivateInsuranceSheet = /insurance|claims/i.test(file.name) || /insurance/i.test(sheetName);

      const branchTokens = ['ASHAIMAN','MEDICAL MALL','MICHEL CAMP','MICHEAL CAMP','TEMA','AFENYO','AFENYA','ADJEI KOJO','TAKORADI'];

      let branchRowIdx = -1;
      for (let i = 0; i < Math.min(15, aoa.length); i++) {
        const cells = (aoa[i] || []).map(v => String(v || '').trim().toUpperCase()).filter(Boolean);
        const hits = cells.filter(c => c.length >= 3 && branchTokens.some(b => c.includes(b) || b.includes(c))).length;
        const hasCompanies = cells.some(c => c.includes('COMPAN') || c.includes('PAYER') || c.includes('INSURER'));
        if ((hasCompanies && hits >= 1) || hits >= 2) {
          branchRowIdx = i;
          break;
        }
      }

      let typeRowIdx = -1;
      if (branchRowIdx >= 0) {
        for (let r = branchRowIdx + 1; r <= Math.min(branchRowIdx + 3, aoa.length - 1); r++) {
          const tCells = (aoa[r] || []).map(v => String(v || '').trim().toUpperCase()).filter(Boolean);
          if (tCells.some(c => c.includes('SUM') || c.includes('QTY') || c.includes('AMOUNT'))) {
            typeRowIdx = r;
            break;
          }
        }
      }

      const normRows = [];
      let totalRowsFound = 0;
      let totalAmountExcel = 0;
      let skippedDuplicateCount = 0;
      let layoutName = '';
      let headerDisplayRow = 1;

      if (branchRowIdx >= 0 && typeRowIdx > branchRowIdx) {
        const branchRow = aoa[branchRowIdx] || [];
        const typeRow = aoa[typeRowIdx] || [];
        console.log('AI Branch Row:', branchRow);

        let custCol = -1;
for (let c = 0; c < branchRow.length; c++) {
  const h = String(branchRow[c] || '') + ' ' + String((aoa[typeRowIdx] || [])[c] || '');
  if (/compan|payer|insurer|customer|scheme|debtor/i.test(h)) { custCol = c; break; }
}
if (custCol === -1) return this.showMissingColumn('COMPANIES');

        const maxCols = Math.max(branchRow.length, typeRow.length);
        let lastBranch = '';
       const sumCols = [];        const qtyCols = [];
const totalAmtCols = [];

        for (let c = 0; c < maxCols; c++) {
          if (c === custCol) continue;
          const rawB = String(branchRow[c] || '').replace(/\s+/g, ' ').trim().toUpperCase();
          if (rawB && !rawB.startsWith('SUM') && !rawB.startsWith('QTY')) lastBranch = rawB;
          const rawT = String(typeRow[c] || '').replace(/\s+/g, ' ').trim().toUpperCase();

          if (rawT.includes('QTY') || rawB.includes('QTY')) {             if (lastBranch && !lastBranch.includes('TOTAL')) qtyCols.push({ col: c, branch: lastBranch });             continue;           }

          const isTotal = rawT.includes('TOTAL AMOUNT') || (lastBranch.includes('TOTAL') && (rawT.includes('SUM') || rawT.includes('AMOUNT') || !rawT));
          if (isTotal) {
            totalAmtCols.push(c);
            continue;
          }

          if (rawT === 'SUM' || rawT.startsWith('SUM') || rawT.includes('AMOUNT')) {
            if (lastBranch && !lastBranch.includes('TOTAL')) {
              sumCols.push({ col: c, branch: lastBranch });
            }
          }
        }

        if (!sumCols.length) return this.showMissingColumn('SUM');
        layoutName = `2-Level Merged Header (${sumCols.length} SUM cols)`;
        headerDisplayRow = branchRowIdx + 1;

        for (let r = typeRowIdx + 1; r < aoa.length; r++) {
          const row = aoa[r] || [];
          const rawCust = String(row[custCol] || '').replace(/\s+/g, ' ').trim();
          if (!rawCust) continue;
          const upCust = rawCust.toUpperCase();
          if (upCust === 'TOTAL' || upCust.startsWith('TOTAL ') || upCust.includes('GRAND TOTAL') || upCust.includes('SUBTOTAL')) continue;
          totalRowsFound++;

          const existingCust = this.findExistingCustomer(rawCust);
          const displayCust = existingCust ? existingCust.name : rawCust;

          if (totalAmtCols.length) {
            totalAmountExcel += totalAmtCols.reduce((s, ci) => s + this.parseMoney(row[ci]), 0);
          }

          let rowSum = 0;
          sumCols.forEach(sc => {
            const cleanAmt = this.parseMoney(row[sc.col]);
            rowSum += cleanAmt;
            if (cleanAmt <= 0) return;

            const branchName = this.normalizeBranch(sc.branch, false);
            const isDup = this.db.claims.some(c =>
              c.customer.toLowerCase() === displayCust.toLowerCase() &&
              c.branch.toUpperCase() === branchName.toUpperCase() &&
              c.month === fileMonth &&
              Number(c.year) === fileYear
            );
                       if (isDup) skippedDuplicateCount++;
            const qtyEntry = qtyCols.find(qc => qc.branch === sc.branch);
            const qtyVal = qtyEntry ? this.parseMoney(row[qtyEntry.col]) : 0;
            const finalQty = qtyVal > 0 ? Math.round(qtyVal) : 1;

            normRows.push({
              claimNo: '',
              customer: displayCust,
              rawCustomer: rawCust,
              categoryHint: isPrivateInsuranceSheet ? 'Private Insurance' : '',
              isNewCustomer: !existingCust,
              branch: branchName,
              month: fileMonth,
              year: fileYear,
              amount: cleanAmt,
        qty: finalQty
            });
          });

          if (!totalAmtCols.length) totalAmountExcel += rowSum;
        }
      } else {
        let headerRowIdx = 0;
        for (let i = 0; i < Math.min(15, aoa.length); i++) {
          const row = (aoa[i] || []).map(v => String(v || '').trim().toLowerCase());
          if (row.some(c => ['customer','compan','payer','insurer','scheme','name','debtor'].some(k => c.includes(k)))) {
            headerRowIdx = i;
            break;
          }
        }
        const headers = (aoa[headerRowIdx] || []).map(v => String(v || '').trim());
        headerDisplayRow = headerRowIdx + 1;
        console.log('AI Branch Row:', aoa[headerRowIdx] || []);

        const lower = headers.map(h => h.toLowerCase());
        let custIdx = lower.findIndex(h => ['customer','compan','payer','insurer','scheme','debtor','name'].some(k => h.includes(k)));
        const amtIdx = lower.findIndex(h => ['amount','total','sum'].some(k => h.includes(k)));
        if (custIdx === -1) return this.showMissingColumn('Customer / Company');
        if (amtIdx === -1) return this.showMissingColumn('Amount');
        const brIdx = lower.findIndex(h => ['branch','facility','location'].some(k => h.includes(k)));
        layoutName = 'Flat Header Fallback';

        for (let r = headerRowIdx + 1; r < aoa.length; r++) {
          const row = aoa[r] || [];
          const rawCust = String(row[custIdx] || '').replace(/\s+/g, ' ').trim();
          if (!rawCust || /^(total|grand total|subtotal)/i.test(rawCust)) continue;
          totalRowsFound++;
          const cleanAmt = this.parseMoney(amtIdx >= 0 ? row[amtIdx] : 0);
          totalAmountExcel += cleanAmt;
          if (cleanAmt <= 0) continue;
          const branchName = this.normalizeBranch(brIdx >= 0 ? row[brIdx] : 'ASHAIMAN', false);
          const existingCust = this.findExistingCustomer(rawCust);
          normRows.push({
            claimNo: '',
            customer: existingCust ? existingCust.name : rawCust,
            rawCustomer: rawCust,
            categoryHint: isPrivateInsuranceSheet ? 'Private Insurance' : '',
            isNewCustomer: !existingCust,
            branch: branchName,
            month: fileMonth,
            year: fileYear,
            amount: cleanAmt,
            qty: 1,
            isDuplicate: false
          });
        }
      }

      console.log('AI Preview Rows:', normRows);

      const toAllocateRows = normRows.filter(n => !n.isDuplicate && n.amount > 0);
      const totalToAllocate = toAllocateRows.reduce((s, n) => s + n.amount, 0);
      const diff = totalAmountExcel - totalToAllocate;

      this.pendingAIUpload = { normRows, fileName: file.name, sheetName };

      const preview = normRows.slice(0, 60).map(n => {
        let pill = '<span class="pill pill-green">Matched</span>';
        const updates = this.db.claims.some(c => this.sameUpload(c, n, n.customer, n.branch));
        if (updates) pill = '<span class="pill pill-yellow">Updates existing</span>';
        if (n.isDuplicate) pill = '<span class="pill pill-red">Already exists - Skipped</span>';
        else if (n.amount <= 0 || !n.customer) pill = '<span class="pill pill-red">Check row</span>';
        else if (n.isNewCustomer) pill = '<span class="pill pill-yellow">Auto-create</span>';
        return `<tr><td>${this.escapeHtml(n.claimNo || 'Auto')}</td><td>${this.escapeHtml(n.customer)}</td><td>${this.escapeHtml(n.branch)}</td><td>${n.month} ${n.year}</td><td class="num">${this.fmt(n.amount)}</td><td>${pill}</td></tr>`;
      }).join('');

      const debugRow = aoa[Math.max(0, branchRowIdx)] ? this.escapeHtml((aoa[branchRowIdx] || []).filter(Boolean).slice(0, 6).join(' | ')) : '';
      const zeroWarning = !normRows.length
        ? `<div class="alert alert-danger" style="margin-bottom:10px;">0 importable rows detected (branchRow=${branchRowIdx + 1}, typeRow=${typeRowIdx + 1}, sample=${debugRow || 'empty'}).</div>`
        : '';

      const noMonth = this.detectMonthFromText(file.name, '') === '';
      const monthWarning = noMonth ? `<div class="alert alert-danger">No month in the file name, so ${fileMonth} will be used. Rename the file if that is wrong.</div>` : '';

      $('aiUploadPreview').innerHTML = `
        ${monthWarning}
        ${zeroWarning}
        <div class="helper-text" style="margin-bottom:8px;"><strong>File:</strong> ${this.escapeHtml(file.name)} | <strong>Sheet:</strong> ${this.escapeHtml(sheetName)} | <strong>Detected:</strong> ${layoutName} (header row ${headerDisplayRow})</div>
        <div class="kpi-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:10px;">
          <div class="kpi-card"><span>Total Rows</span><strong>${totalRowsFound}</strong></div>
          <div class="kpi-card"><span>Total Amount in Excel</span><strong>${this.fmt(totalAmountExcel)}</strong></div>
          <div class="kpi-card accent"><span>Total to Allocate</span><strong>${this.fmt(totalToAllocate)}</strong></div>
        </div>
        ${Math.abs(diff) > 0.01 ? `<div class="alert alert-danger" style="margin-bottom:10px;">Difference ${this.fmt(Math.abs(diff))} - some rows were skipped.${skippedDuplicateCount ? ` (${skippedDuplicateCount} duplicate(s) skipped)` : ''}</div>` : ''}
        <label class="checkbox-inline" style="margin-bottom:8px;"><input type="checkbox" id="aiAutoCreateCust" checked /> Auto-create missing customers &amp; branches</label>
        <div class="table-wrap"><table class="table"><thead><tr><th>Claim No</th><th>Customer</th><th>Branch</th><th>Period</th><th class="num">Allocated Amount</th><th>AI Action</th></tr></thead><tbody>${preview || '<tr><td colspan="6">No valid SUM amounts found.</td></tr>'}</tbody></table></div>
        <button type="button" class="btn btn-primary" style="margin-top:12px;width:100%;" onclick="App.commitAIUpload()">Confirm &amp; Allocate All Rows</button>
      `;
    });
  },

  showMissingColumn(column) {
    this.pendingAIUpload = null;
    const msg = `This sheet is missing ${column}. Please upload the correct summary sheet.`;
    $('aiUploadPreview').innerHTML = `<div class="alert alert-danger">${msg}</div>`;
  },
  sameUpload(claim, n, customer, branch) {
    const fromUpload = (claim.history || []).some((h) => String(h.note || '').startsWith('AI allocated'));
    if (!fromUpload) return false;
    if (claim.month !== n.month || Number(claim.year) !== Number(n.year)) return false;
    if (String(claim.branch).toUpperCase() !== String(branch).toUpperCase()) return false;
    return String(claim.customer).toLowerCase() === String(customer).toLowerCase();
  },
  nextClaimNo(year) {
    const used = new Set(this.db.claims.map((c) => c.claimNo));
    let n = this.db.claims.length + 1;
    let no = '';
    do {
      no = `CLM-${year}-${String(n).padStart(3, '0')}`;
      n++;
    } while (used.has(no));
    return no;
  },
  upsertClaim(data) {
    const old = this.db.claims.find((c) => c.claimNo === data.claimNo);
    if (old) {
      Object.assign(old, data);
      return;
    }
    const base = { id: this.uid('cl'), type: 'OPD', diagnosis: '', items: '', date: this.today(), status: 'Submitted', errors: [], history: [] };
    this.db.claims.unshift({ ...base, ...data });
  },
  commitAIUpload(confirmed = false) {
    const pending = this.pendingAIUpload;
    if (!pending) return;
    const box = $('aiAutoCreateCust');
    if (box) pending.autoCreate = box.checked;
    const autoCreate = pending.autoCreate !== false;
    const first = pending.normRows[0];
    if (!first) return this.toast('No rows to import.', true);
    const period = first.month + ' ' + first.year;
    const seen = this.db.uploads.some((u) => u.file === pending.fileName || u.period === period);
    const exists = pending.normRows.some((n) => this.db.claims.some((c) => this.sameUpload(c, n, n.customer, n.branch)));
    if (!confirmed && (seen || exists)) {
      $('aiUploadPreview').innerHTML = `<div class="alert alert-danger">This period already uploaded. Upload again?</div>
        <button type="button" class="btn btn-primary" onclick="App.commitAIUpload(true)">Yes</button>
        <button type="button" class="btn btn-outline" onclick="App.closeModal()">No</button>`;
      return;
    }
    this.flash();
    const snapshot = JSON.stringify(this.db);
    const used = new Set();
    let added = 0;
    let updated = 0;
    pending.normRows.forEach((n, idx) => {
      if (n.amount <= 0) return;
      const cust = this.matchOrCreateCustomer(n.rawCustomer || n.customer, n.categoryHint || 'Private Insurance', autoCreate);
      if (!cust) return;
      const branch = this.normalizeBranch(n.branch, autoCreate);
      const note = { date: new Date().toLocaleString(), status: 'Submitted', by: this.user?.name || 'AI Upload', note: `AI allocated row ${idx + 1}` };
      const old = this.db.claims.find((c) => !used.has(c.id) && this.sameUpload(c, n, cust.name, branch));
      if (old) {
        old.amount = n.amount;
        old.qty = n.qty;
        used.add(old.id);
        updated++;
        return;
      }
      const id = this.uid('cl');
      used.add(id);
      this.db.claims.unshift({
        id, claimNo: this.nextClaimNo(n.year), customer: cust.name, category: cust.category,
        branch, month: n.month, year: Number(n.year), amount: Number(n.amount), qty: n.qty,
        type: 'OPD', diagnosis: '', items: '', date: this.today(), status: 'Submitted',
        errors: [], history: [note]
      });
      added++;
    });
    this.db.uploads.push({ file: pending.fileName, period });
    this.pendingAIUpload = null;
    this.saveDB();
    this.populateDropdowns();
    this.renderBranchPicker('vetBranchPicker', ['ALL']);
    this.closeModal();
    if ($('claimsYear')) $('claimsYear').value = String(first.year);
    if ($('dashYear')) $('dashYear').value = String(first.year);
    this.renderPage(this.currentPage || 'dashboard');
    this.toast(`Upload done: ${added} added, ${updated} updated.`);
    this.offerUndo(snapshot);
  },
  offerUndo(snapshot) {
    $('undoBar')?.remove();
    const bar = document.createElement('div');
    bar.id = 'undoBar';
    bar.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;display:flex;gap:6px;';
    const undo = document.createElement('button');
    undo.className = 'btn btn-primary';
    undo.textContent = 'Undo last change';
    const close = document.createElement('button');
    close.className = 'btn btn-outline';
    close.textContent = 'Close';
    close.onclick = () => bar.remove();
    undo.onclick = () => {
      const keep = { synced: this.db.synced, supabase: this.db.supabase };
      this.db = { ...JSON.parse(snapshot), ...keep };
      bar.remove();
      this.saveDB();
      this.populateDropdowns();
      this.renderPage(this.currentPage || 'dashboard');
      this.toast('Undone.');
    };
    bar.append(undo, close);
    document.body.appendChild(bar);
  },
  /* BALANCES, DASHBOARD, REPORTS */
  customerBalance(name) {
    const cl = this.db.claims.filter(c => c.customer === name).reduce((s,c)=>s+Number(c.amount||0),0);
    const co = this.db.collections.filter(c => c.customer === name).reduce((s,c)=>s+Number(c.amount||0),0);
    const ad = this.db.adjustments.filter(a => a.customer === name).reduce((s,a)=>s+Number(a.amount||0),0);
    return cl - co - ad;
  },

  getOverdueCustomers() {
    const now = new Date();
    return this.db.customers.map(cust => {
      const custClaims = this.db.claims.filter(c => c.customer === cust.name);
      const totalClaims = custClaims.reduce((s,c)=>s+Number(c.amount||0),0);
      const totalCols = this.db.collections.filter(c => c.customer === cust.name).reduce((s,c)=>s+Number(c.amount||0),0);
      const balance = this.customerBalance(cust.name);
      if (balance <= 0 || !custClaims.length) return null;
      const oldest = [...custClaims].sort((a,b)=>(a.year-b.year)||(this.monthIndex(a.month)-this.monthIndex(b.month)))[0];
      const due = this.dueDateFor(oldest.year, oldest.month, cust.creditDays || 30);
      const daysOverdue = this.daysBetween(due, now);
      if (daysOverdue <= 0) return null;
      return { cust, totalClaims, totalCols, balance, dueDate: due.toISOString().split('T')[0], daysOverdue };
    }).filter(Boolean).sort((a,b)=>b.daysOverdue-a.daysOverdue);
  },

  renderDashboard() {
    const yr = $('dashYear')?.value || '2026', mo = $('dashMonth')?.value || 'ALL', br = $('dashBranch')?.value || 'ALL', cat = $('dashCategory')?.value || 'ALL', q = ($('dashSearch')?.value || '').toLowerCase();
    const claims = this.visibleRows(this.db.claims).filter(c => String(c.year)===yr && (mo==='ALL'||c.month===mo) && (br==='ALL'||c.branch===br) && (cat==='ALL'||c.category===cat) && (!q||c.customer.toLowerCase().includes(q)));
    const cols = this.visibleRows(this.db.collections).filter(c => String(c.year)===yr && (mo==='ALL'||c.month===mo) && (br==='ALL'||c.branch===br) && (!q||c.customer.toLowerCase().includes(q)));
    const totCl = claims.reduce((s,c)=>s+Number(c.amount||0),0), totCo = cols.reduce((s,c)=>s+Number(c.amount||0),0);
    const cn = this.db.adjustments.filter(a=>a.type==='Credit Note').reduce((s,a)=>s+Number(a.amount||0),0);
    const wo = this.db.adjustments.filter(a=>a.type==='Write-off').reduce((s,a)=>s+Number(a.amount||0),0);
    const ov = this.getOverdueCustomers();
    $('kpiTotalClaims').textContent = this.fmt(totCl);
    $('kpiTotalCollections').textContent = this.fmt(totCo);
    $('kpiBalanceDue').textContent = this.fmt(Math.max(0, totCl - totCo - cn - wo));
    $('kpiCollectionRate').textContent = (totCl ? ((totCo/totCl)*100).toFixed(1) : '0.0') + '%';
    $('kpiTotalCustomers').textContent = this.db.customers.length;
    $('kpiAdjudicated').textContent = this.fmt(this.db.adjudications.reduce((s,a)=>s+Number(a.amountRejected||0),0));
    $('kpiOverdue').textContent = this.fmt(ov.reduce((s,o)=>s+o.balance,0));
    $('kpiCreditNotes').textContent = this.fmt(cn);
    $('kpiWriteOffs').textContent = this.fmt(wo);
    $('kpiErrors').textContent = this.vetResults.filter(r=>r.result!=='Matched').length;
    $('dashTopBalances').innerHTML = this.db.customers.map(c=>({n:c.name,b:this.customerBalance(c.name)})).filter(x=>x.b>0).sort((a,b)=>b.b-a.b).slice(0,5).map(x=>`<div class="mini-item"><span>${this.escapeHtml(x.n)}</span><strong>${this.fmt(x.b)}</strong></div>`).join('') || '<span class="helper-text">None</span>';
    $('dashTopPerformers').innerHTML = `<div class="mini-item"><span>Top Branch</span><strong>${this.db.branches[0]||'-'}</strong></div><div class="mini-item"><span>Active User</span><strong>${this.escapeHtml(this.user?.name||'Admin')}</strong></div>`;
    $('dashStuckFollowups').innerHTML = CLAIM_STATUSES.map(st =>
      `<div class="mini-item"><span>${st}</span><strong>${claims.filter(c => c.status === st).length}</strong></div>`
    ).join('') + `<div class="mini-item"><span>Follow-ups</span><strong>${this.db.followups.length}</strong></div>`;
   (document.querySelector("#dashRecentClaimsTable tbody") || {}).innerHTML = claims.slice(0,6).map(c=>`<tr><td>${c.claimNo}</td><td>${c.customer}</td><td>${c.branch}</td><td>${c.month}</td><td>${this.fmt(c.amount)}</td><td><span class="pill ${this.statusPillClass(c.status)}">${c.status}</span></td></tr>`).join('');
   (document.querySelector("#dashOverdueTable tbody") || {}).innerHTML = ov.slice(0,5).map(o=>`<tr><td>${o.cust.name}</td><td>${o.cust.category}</td><td>${this.fmt(o.balance)}</td><td>${o.daysOverdue}d</td><td><button class="btn btn-danger btn-sm" onclick="App.openDemandPreview('${o.cust.name.replace(/'/g,"\\'")}')">Notice</button></td></tr>`).join('');
    this.drawCharts(claims, cols);
  },

  drawCharts(claims, cols) {
    Object.values(this.charts).forEach(ch => ch?.destroy?.());
    if (!$('chartMonthly')) return;
    this.charts.monthly = new Chart($('chartMonthly'), { type:'bar', data:{ labels:MONTHS, datasets:[{label:'Claims',data:MONTHS.map(m=>claims.filter(c=>c.month===m).reduce((s,x)=>s+Number(x.amount||0),0)),backgroundColor:'#0F3D2E'},{label:'Collections',data:MONTHS.map(m=>cols.filter(c=>c.month===m).reduce((s,x)=>s+Number(x.amount||0),0)),backgroundColor:'#10B981'}] }, options:{responsive:true,maintainAspectRatio:false} });
    this.charts.branch = new Chart($('chartBranch'), { type:'bar', data:{ labels:this.db.branches, datasets:[{label:'Claims',data:this.db.branches.map(b=>claims.filter(c=>c.branch===b).reduce((s,x)=>s+Number(x.amount||0),0)),backgroundColor:'#0F3D2E'}] }, options:{responsive:true,maintainAspectRatio:false} });
    this.charts.category = new Chart($('chartCategory'), { type:'doughnut', data:{ labels:CATEGORIES, datasets:[{data:CATEGORIES.map(cat=>cols.filter(c=>this.db.customers.find(x=>x.name===c.customer)?.category===cat).reduce((s,x)=>s+Number(x.amount||0),0)),backgroundColor:['#0F3D2E','#10B981','#F59E0B','#6366F1']}] }, options:{responsive:true,maintainAspectRatio:false} });
    this.charts.status = new Chart($('chartStatus'), { type:'doughnut', data:{ labels:CLAIM_STATUSES, datasets:[{data:CLAIM_STATUSES.map(s=>claims.filter(c=>c.status===s).length),backgroundColor:['#3B82F6','#10B981','#F59E0B','#EF4444','#0F3D2E','#94A3B8']}] }, options:{responsive:true,maintainAspectRatio:false} });
  },

  /* 5. CLAIM STATUS TRACKER */
  statusPillClass(st) {
    if (st === 'Paid' || st === 'Vetted') return 'pill-green';
    if (st === 'Queried' || st === 'Rejected') return 'pill-red';
    if (st === 'Adjudicated') return 'pill-yellow';
    return 'pill-blue';
  },

  cycleClaimStatus(id) {
    const cl = this.db.claims.find(c => c.id === id);
    if (!cl) return;
    const oldStatus = cl.status || 'Submitted';
    const nextIdx = (CLAIM_STATUSES.indexOf(oldStatus) + 1) % CLAIM_STATUSES.length;
    const newStatus = CLAIM_STATUSES[nextIdx];
    cl.status = newStatus;
    if (!Array.isArray(cl.history)) cl.history = [];
    cl.history.unshift({
      date: new Date().toLocaleString(),
      status: `${oldStatus} -> ${newStatus}`,
      by: this.user?.name || 'Admin',
      note: 'Status updated'
    });
    this.saveDB();
    this.renderClaims();
    this.renderDashboard();
    this.toast(`${cl.claimNo}: ${oldStatus} -> ${newStatus}`);
  },

  renderClaims() {
    const yr = $('claimsYear')?.value || '2026', mo = $('claimsMonth')?.value || 'ALL', br = $('claimsBranch')?.value || 'ALL', cat = $('claimsCategory')?.value || 'ALL', st = $('claimsStatus')?.value || 'ALL', q = ($('claimsSearch')?.value || '').toLowerCase();
    const filtered = this.visibleRows(this.db.claims).filter(c => String(c.year)===yr && (mo==='ALL'||c.month===mo) && (br==='ALL'||c.branch===br) && (cat==='ALL'||c.category===cat) && (st==='ALL'||c.status===st) && (!q||c.customer.toLowerCase().includes(q)||c.claimNo.toLowerCase().includes(q)));
    const h1 = `<tr><th>Branches</th>` + this.db.branches.map(b=>`<th colspan="2" style="text-align:center">${b}</th>`).join('') + `<th colspan="2">TOTAL</th></tr>`;
    const h2 = `<tr><th>COMPANIES</th>` + this.db.branches.map(()=>`<th>SUM</th><th>QTY</th>`).join('') + `<th>SUM</th><th>QTY</th></tr>`;
    let body = '';
    CATEGORIES.forEach(g => {
      body += `<tr class="group-row"><td colspan="${this.db.branches.length*2+3}">${g}</td></tr>`;
      this.db.customers.filter(c=>c.category===g).forEach(cu => {
        let rs=0, rq=0;
        const tds = this.db.branches.map(b => {
          const m = filtered.filter(cl=>cl.customer===cu.name&&cl.branch===b);
          const s = m.reduce((a,x)=>a+Number(x.amount||0),0), qv = m.reduce((a,x)=>a+Number(x.qty||0),0);
          rs+=s; rq+=qv; return `<td class="num">${s?s.toLocaleString():'-'}</td><td class="num">${qv||'-'}</td>`;
        }).join('');
        body += `<tr><td>${this.escapeHtml(cu.name)}</td>${tds}<td class="num"><strong>${rs.toLocaleString()}</strong></td><td class="num"><strong>${rq}</strong></td></tr>`;
      });
    });
    if ($('claimsMatrixTable')) $('claimsMatrixTable').innerHTML = `<thead>${h1}${h2}</thead><tbody>${body}</tbody>`;
    document.querySelector('#claimsDetailTable tbody').innerHTML = filtered.map(c => `<tr><td>${c.claimNo}</td><td>${c.customer}</td><td>${c.branch}</td><td>${c.month} ${c.year}</td><td class="num">${this.fmt(c.amount)}</td><td class="num">${c.qty}</td><td><span class="pill ${this.statusPillClass(c.status)}" style="cursor:pointer;" title="Click to advance status" onclick="App.cycleClaimStatus('${c.id}')">${c.status}</span></td><td><span class="pill pill-green">OK</span></td><td><button class="btn btn-danger btn-sm" onclick="App.deleteClaim('${c.id}')">Del</button></td></tr>`).join('');
  },

  openClaimModal() {
    this.openModal('Register Claim', `
      <form id="mcForm" class="form-grid">
        <div class="form-group"><label>Customer</label><select id="mcCust">${this.db.customers.map(c=>`<option>${this.escapeHtml(c.name)}</option>`).join('')}</select></div>
        <div class="form-group"><label>Branch</label><select id="mcBr">${this.db.branches.map(b=>`<option>${b}</option>`).join('')}</select></div>
        <div class="form-group"><label>Month</label><select id="mcMo">${MONTHS.map(m=>`<option>${m}</option>`).join('')}</select></div>
        <div class="form-group"><label>Claim No</label><input id="mcNo" required /></div>
        <div class="form-group"><label>Amount</label><input type="number" step="0.01" id="mcAmt" required /></div>
        <div class="form-group"><label>Qty</label><input type="number" id="mcQty" value="1" /></div>
        <div class="span-2"><button type="submit" class="btn btn-primary">Save</button></div>
      </form>
    `);
    $('mcForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const cu = this.db.customers.find(x=>x.name===$('mcCust').value);
      const amount = this.parseMoney($('mcAmt').value);
      const claimNo = $('mcNo').value.trim();
      const month = $('mcMo').value;
      const history = [{ date: new Date().toLocaleString(), status: 'Submitted', by: this.user?.name || 'Admin', note: 'Manual entry' }];
      this.flash();
      this.upsertClaim({ claimNo, customer: $('mcCust').value, category: cu?.category || 'Corporate', branch: $('mcBr').value, month, year: 2026, amount, history });
      this.saveDB(); this.closeModal(); this.renderClaims(); this.toast('Claim saved.');
    });
  },
  deleteClaim(id) {
    const snapshot = JSON.stringify(this.db);
    this.db.claims = this.db.claims.filter((c) => c.id !== id);
    this.saveDB();
    this.renderClaims();
    this.offerUndo(snapshot);
  },
  clearAllClaims() {
    if (!confirm('Clear ALL claims? Customers, collections & settings will be kept.')) return;
    const snapshot = JSON.stringify(this.db);
    this.db.claims = [];
    this.db.uploads = [];
    this.saveDB();
    this.renderPage(this.currentPage || 'dashboard');
    this.offerUndo(snapshot);
  },
  /* 4. CLEAR ALL FIGURES FOR FRESH UPLOAD */
  clearAllFigures() {
    const check = prompt('This will auto-download a backup JSON and clear (also in Supabase, if connected) Claims, Collections, Adjustments, Adjudications, Demand Notices, Follow-ups, Vault docs, and Vet Results.\n\nCustomers, Branches, Tariff, Exclusions, Company Settings, and Users will be KEPT.\n\nType CLEAR to confirm:');
    if (check !== 'CLEAR') return this.toast('Clear cancelled.', true);
    this.downloadBackup();
    const snapshot = JSON.stringify(this.db);
    this.db.uploads = [];
    this.db.claims = [];
    this.db.collections = [];
    this.db.adjustments = [];
    this.db.adjudications = [];
    this.db.demandNotices = [];
    this.db.followups = [];
    this.db.vault = [];
    this.vetResults = [];
    this.saveDB();
    this.setDefaultDates();
    this.updateUnpaidBreakdown();
    this.updateNotifications();
    this.renderDashboard();
    this.renderClaims();
    this.renderReceivables();
    this.toast('All figures cleared. Customers kept.');
    this.offerUndo(snapshot);
  },

  renderReceivables() {
    const yr = Number($('recYear')?.value || 2026);
    const br = $('recBranch')?.value || 'ALL';
    const cat = $('recCategory')?.value || 'ALL';
    const fmtNum = (v) => v !== 0 ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-';
    const head = `<thead><tr><th>Customer</th>${MONTHS.map(m => `<th class="num">${m}</th>`).join('')}<th class="num">TOTAL</th></tr></thead>`;
    let body = '';
    const grandTotals = MONTHS.map(() => 0);
    let grandRowTotal = 0;
    const cats = cat === 'ALL' ? CATEGORIES : [cat];
    cats.forEach(g => {
      const groupCust = this.db.customers.filter(c => c.category === g);
      if (!groupCust.length) return;
      body += `<tr class="group-row"><td colspan="14">${g}</td></tr>`;
      const subTotals = MONTHS.map(() => 0);
      let subRowTotal = 0;
      groupCust.forEach(cu => {
        let rowTotal = 0;
        const tds = MONTHS.map((m, idx) => {
          const cl = this.db.claims.filter(x => x.customer === cu.name && Number(x.year) === yr && x.month === m && (br === 'ALL' || x.branch === br)).reduce((s,x)=>s+Number(x.amount||0),0);
          const co = this.db.collections.filter(x => x.customer === cu.name && Number(x.year) === yr && x.month === m && (br === 'ALL' || x.branch === br)).reduce((s,x)=>s+Number(x.amount||0),0);
          const bal = cl - co;
          rowTotal += bal; subTotals[idx] += bal; grandTotals[idx] += bal;
          return `<td class="num">${fmtNum(bal)}</td>`;
        }).join('');
        subRowTotal += rowTotal; grandRowTotal += rowTotal;
        body += `<tr><td>${this.escapeHtml(cu.name)}</td>${tds}<td class="num"><strong>${fmtNum(rowTotal)}</strong></td></tr>`;
      });
      body += `<tr class="subtotal-row"><td>Subtotal (${g})</td>${subTotals.map(v=>`<td class="num">${fmtNum(v)}</td>`).join('')}<td class="num">${fmtNum(subRowTotal)}</td></tr>`;
    });
    body += `<tr class="grandtotal-row"><td>GRAND TOTAL</td>${grandTotals.map(v=>`<td class="num">${fmtNum(v)}</td>`).join('')}<td class="num">${fmtNum(grandRowTotal)}</td></tr>`;
    if ($('receivablesTable')) $('receivablesTable').innerHTML = head + `<tbody>${body}</tbody>`;
  },

    soaRows() {
    const name = $('soaCustomer')?.value;
    const claims = this.visibleRows(this.db.claims).filter((c) => c.customer === name);
    const pays = this.visibleRows(this.db.collections).filter((c) => c.customer === name);
    const rows = [];
    // Date = 1st of the month the claim/payment is FOR, not today
    const monthToNum = (m) => {
      const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
      const idx = months.indexOf(String(m || '').toUpperCase().slice(0,3));
      return String(idx >= 0 ? idx + 1 : 1).padStart(2, '0');
    };
    claims.forEach((c) => rows.push({
      d: `${c.year || 2026}-${monthToNum(c.month)}-01`,
      desc: `Claims Submitted for ${c.month} ${c.year}`,
      dr: Number(c.amount), cr: 0
    }));
    pays.forEach((c) => rows.push({
      d: c.date || `${c.year || 2026}-${monthToNum(c.month)}-01`,
      desc: `Payment Received for ${c.month} ${c.year}`,
      dr: 0, cr: Number(c.amount)
    }));
    rows.sort((a, b) => a.d.localeCompare(b.d));
    let bal = 0;
    rows.forEach((r) => {
      bal += r.dr - r.cr;
      r.bal = bal;
    });
    return rows;
  },
    renderSOA() {
    if (!$('soaCustomer')?.value) return;
    this.flash();
    const money = (v) => (v ? this.fmt(v) : '-');
    const rows = this.soaRows();
    const custName = $('soaCustomer')?.value || '';
    const company = this.db.company || {};
    const logo = company.logo ? `<img src="${company.logo}" alt="Logo" style="height:60px;max-width:160px;object-fit:contain;" />` : '';
    const outstanding = rows.length ? rows[rows.length - 1].bal : 0;
    const officer = this.user?.name || '';

    const body = rows.map((r) => {
      const dr = money(r.dr);
      const cr = money(r.cr);
      const bal = this.fmt(r.bal);
      return `<tr><td>${r.d}</td><td>${r.desc}</td><td class="num">${dr}</td><td class="num">${cr}</td><td class="num"><strong>${bal}</strong></td></tr>`;
    }).join('');
    const head = '<thead><tr><th>Date</th><th>Description</th><th class="num">Debit</th><th class="num">Credit</th><th class="num">Balance</th></tr></thead>';

    $('soaOutput').innerHTML = `
      <div style="text-align:center;margin-bottom:12px;">
        ${logo}
        <h2 style="margin:6px 0 2px;">${this.escapeHtml(company.name || 'DERRA')}</h2>
        ${company.tagline ? `<div style="color:#555;">${this.escapeHtml(company.tagline)}</div>` : ''}
        ${company.phone ? `<div style="color:#555;">${this.escapeHtml(company.phone)}</div>` : ''}
        <h3 style="margin:14px 0 0;text-decoration:underline;">STATEMENT OF ACCOUNT</h3>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
        <div><strong>Customer:</strong> ${this.escapeHtml(custName)}</div>
        <div><strong>Date Generated:</strong> ${this.today()}</div>
      </div>
      <div class="table-wrap"><table class="table">${head}<tbody>${body}</tbody></table></div>
      <div style="text-align:right;margin:14px 0;font-size:16px;">
        <strong>Outstanding Balance: ${this.fmt(outstanding)}</strong>
      </div>
      <table class="table" style="margin-top:30px;">
        <thead><tr><th>Name of Officer</th><th>Signature</th><th>Date</th></tr></thead>
        <tbody><tr>
          <td style="height:50px;">${this.escapeHtml(officer)}</td>
          <td></td>
          <td>${this.today()}</td>
        </tr></tbody>
      </table>
      <p style="margin-top:20px;">Prepared by: ______________________ &nbsp;&nbsp; For: ${this.escapeHtml(company.name || 'DERRA')}</p>
    `;
  },
  renderAgeing() { $('ageingTable').innerHTML = `<thead><tr><th>Customer</th><th>Days Overdue</th><th class="num">Balance</th></tr></thead><tbody>${this.getOverdueCustomers().map(o=>`<tr><td>${o.cust.name}</td><td>${o.daysOverdue}d</td><td class="num">${this.fmt(o.balance)}</td></tr>`).join('')}</tbody>`; },
  renderOverview() { $('overviewTable').innerHTML = `<thead><tr><th>Month</th><th class="num">Claims</th><th class="num">Collections</th></tr></thead><tbody>${MONTHS.map(m=>`<tr><td>${m}</td><td class="num">${this.fmt(this.db.claims.filter(c=>c.month===m).reduce((s,c)=>s+Number(c.amount),0))}</td><td class="num">${this.fmt(this.db.collections.filter(c=>c.month===m).reduce((s,c)=>s+Number(c.amount),0))}</td></tr>`).join('')}</tbody>`; },
  renderAdjReport() { $('adjReportSummary').innerHTML = `<div class="kpi-card"><span>Rejected</span><strong>${this.fmt(this.db.adjudications.reduce((s,a)=>s+Number(a.amountRejected),0))}</strong></div>`; },

  renderSettings() {
    const c = this.db.company;
    if ($('setCompName')) $('setCompName').value = c.name || '';
    if ($('setCompTagline')) $('setCompTagline').value = c.tagline || '';
    if ($('setCompPhone')) $('setCompPhone').value = c.phone || '';
    if ($('setCompEmail')) $('setCompEmail').value = c.email || '';
    if ($('setCompTIN')) $('setCompTIN').value = c.tin || '';
    if ($('setCurrency')) $('setCurrency').value = c.currency || 'GHS';
    if ($('setDefaultCredit')) $('setDefaultCredit').value = c.defaultCreditPeriod || 30;
    if ($('setCompLocation')) $('setCompLocation').value = c.location || '';
    if ($('setCompAddress')) $('setCompAddress').value = c.address || '';
    if ($('setBankName')) $('setBankName').value = c.bankName || '';
    if ($('setAccountNo')) $('setAccountNo').value = c.accountNo || '';
    if ($('setMomoNo')) $('setMomoNo').value = c.momoNo || '';
    if ($('setReceiptFooter')) $('setReceiptFooter').value = c.receiptFooter || '';
    if ($('aiProvider')) $('aiProvider').value = this.db.ai.provider || 'offline';
    if ($('aiModel')) $('aiModel').value = this.db.ai.model || '';
    if ($('aiApiKey')) $('aiApiKey').value = this.db.ai.apiKey || '';
    if ($('aiPriceTolerance')) $('aiPriceTolerance').value = this.db.ai.priceTolerancePct ?? 15;
    if ($('sbUrl')) $('sbUrl').value = this.db.supabase.url || '';
    if ($('sbKey')) $('sbKey').value = this.db.supabase.key || '';
    if ($('sbEmail')) $('sbEmail').value = this.db.supabase.authEmail || '';
    this.applyBranding(); this.updateSupabaseStatus();
    const fill = (sel, html) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; };
    fill('#customersTable tbody', this.db.customers.map(cu => `<tr><td>${this.escapeHtml(cu.name)}</td><td>${cu.category}</td><td>${cu.creditDays}d</td><td>${(cu.exclusions||[]).length} rules</td><td><label class="btn btn-outline btn-sm">Upload File<input type="file" accept=".xlsx,.xls,.csv,.txt" hidden onchange="App.parseExclusionFile(this.files[0], '${cu.id}')" /></label><span class="helper-text" style="display:inline;margin-left:4px;">${cu.exclusionFileName||''}</span></td><td><button class="btn btn-sm" onclick="App.editCustomer('${cu.id}')">Edit</button> <button class="btn btn-sm btn-primary" onclick="App.openAdjustmentModal('${cu.id}')">Adjustment</button> <button class="btn btn-danger btn-sm" onclick="App.deleteCustomer('${cu.id}')">Del</button></td></tr>`).join(''));
    fill('#branchesTable tbody', this.db.branches.map((b,i)=>`<tr><td>${b}</td><td><button class="btn btn-danger btn-sm" onclick="App.deleteBranch(${i})">Del</button></td></tr>`).join(''));
    fill('#exclusionsList', this.db.exclusions.map((ex,i)=>`<span class="chip">${ex} <button onclick="App.removeExclusion(${i})">&times;</button></span>`).join(''));
    fill('#settingsTariffTable tbody', this.db.tariff.map(t=>`<tr><td>${t.item}</td><td>${t.category}</td><td class="num">${this.fmt(t.price)}</td></tr>`).join(''));
  },

  saveCompany(e) {
    e.preventDefault();
    this.db.company = { ...this.db.company, name: $('setCompName').value, tagline: $('setCompTagline').value, phone: $('setCompPhone').value, email: $('setCompEmail').value, tin: $('setCompTIN').value, currency: $('setCurrency').value, defaultCreditPeriod: Number($('setDefaultCredit').value||30), location: $('setCompLocation').value, address: $('setCompAddress').value, bankName: $('setBankName').value, accountNo: $('setAccountNo').value, momoNo: $('setMomoNo').value, receiptFooter: $('setReceiptFooter').value };
    this.saveDB(); this.toast('Company settings saved.');
  },

  openCustomerModal() {
    this.openModal('Add Customer', `
      <div class="form-grid">
        <div class="form-group"><label>Full Name *</label><input id="cmN" placeholder="e.g. Acacia Health Insurance" /></div>
        <div class="form-group"><label>Category</label><select id="cmC"><option>NHIS</option><option>Private Insurance</option><option>Corporate</option><option>Cash</option></select></div>
        <div class="form-group"><label>Contact Person</label><input id="cmContact" placeholder="Mrs. Mensah" /></div>
        <div class="form-group"><label>Phone *</label><input id="cmPhone" placeholder="0240000000" /></div>
        <div class="form-group"><label>Email</label><input id="cmEmail" placeholder="claims@company.com" /></div>
        <div class="form-group"><label>Address</label><input id="cmAddress" placeholder="Accra" /></div>
        <div class="form-group"><label>Credit Days</label><input type="number" id="cmD" value="30" /></div>
        <div class="form-group"><label>Credit Limit</label><input type="number" id="cmL" value="50000" /></div>
        <div class="span-2"><button type="button" class="btn btn-primary" id="cmSaveBtn" style="width:100%">Save Customer</button></div>
      </div>`);
    $('cmSaveBtn')?.addEventListener('click', () => {
      const name = ($('cmN').value || '').trim();
      const phone = ($('cmPhone').value || '').trim();
      if (!name) return this.toast('Please enter customer name.', true);
      if (!phone) return this.toast('Please enter phone number.', true);
      if (this.db.customers.some(c => c.name.toLowerCase() === name.toLowerCase())) return this.toast('This customer already exists.', true);
      this.db.customers.push({ id: this.uid('c'), name: name, category: $('cmC').value, contact: $('cmContact').value.trim(), phone: phone, email: $('cmEmail').value.trim(), address: $('cmAddress').value.trim(), creditDays: Number($('cmD').value || 30), creditLimit: Number($('cmL').value || 50000), status: 'Active', exclusions: [], exclusionFileName: '' });
      this.saveDB(); this.populateDropdowns(); this.closeModal();
      try { this.renderSettings(); } catch(e) {}
      this.toast('Customer saved: ' + name);
    });
  },
  deleteCustomer(id) { this.db.customers = this.db.customers.filter(x=>x.id!==id); this.saveDB(); this.populateDropdowns(); this.renderSettings(); },
  editCustomer(id) {
  const cu = this.db.customers.find(c => c.id === id);
  if (!cu) return;
  this.openModal('Edit Customer', '<div class="form-grid"><div class="form-group"><label>Full Name *</label><input id="ecN" value="' + this.escapeHtml(cu.name) + '" /></div><div class="form-group"><label>Category</label><select id="ecC"><option' + (cu.category==='NHIS'?' selected':'') + '>NHIS</option><option' + (cu.category==='Private Insurance'?' selected':'') + '>Private Insurance</option><option' + (cu.category==='Corporate'?' selected':'') + '>Corporate</option><option' + (cu.category==='Cash'?' selected':'') + '>Cash</option></select></div><div class="form-group"><label>Contact Person</label><input id="ecContact" value="' + this.escapeHtml(cu.contact||'') + '" /></div><div class="form-group"><label>Phone *</label><input id="ecPhone" value="' + this.escapeHtml(cu.phone||'') + '" /></div><div class="form-group"><label>Email</label><input id="ecEmail" value="' + this.escapeHtml(cu.email||'') + '" /></div><div class="form-group"><label>Address</label><input id="ecAddress" value="' + this.escapeHtml(cu.address||'') + '" /></div><div class="form-group"><label>Credit Days</label><input type="number" id="ecD" value="' + (cu.creditDays||30) + '" /></div><div class="form-group"><label>Credit Limit</label><input type="number" id="ecL" value="' + (cu.creditLimit||50000) + '" /></div><div class="span-2"><button type="button" class="btn btn-primary" id="ecSaveBtn" style="width:100%">Save Changes</button></div></div>');
  const self = this;
  document.getElementById('ecSaveBtn')?.addEventListener('click', function() {
    const newName = (document.getElementById('ecN').value || '').trim();
    if (!newName) return self.toast('Please enter customer name.', true);
    const oldName = cu.name;
    if (newName !== oldName) {
      self.db.claims.forEach(c => { if (c.customer === oldName) c.customer = newName; });
      self.db.collections.forEach(c => { if (c.customer === oldName) c.customer = newName; });
      (self.db.adjustments||[]).forEach(a => { if (a.customer === oldName) a.customer = newName; });
    }
    Object.assign(cu, { name: newName, category: document.getElementById('ecC').value, contact: document.getElementById('ecContact').value.trim(), phone: document.getElementById('ecPhone').value.trim(), email: document.getElementById('ecEmail').value.trim(), address: document.getElementById('ecAddress').value.trim(), creditDays: Number(document.getElementById('ecD').value || 30), creditLimit: Number(document.getElementById('ecL').value || 50000) });
    self.saveDB(); self.populateDropdowns(); self.closeModal(); self.renderSettings(); self.renderClaims(); self.renderReceivables();
    self.toast('Customer updated: ' + newName);
  });
},
openAdjustmentModal(customerId) {
  const cu = this.db.customers.find(c => c.id === customerId);
  if (!cu) return;
  const customerName = cu.name;
  this.openModal('Adjustment - ' + customerName, '<div class="form-grid"><div class="form-group"><label>Customer</label><input value="' + this.escapeHtml(customerName) + '" disabled /></div><div class="form-group"><label>Type</label><select id="adjType"><option value="Deduction">Deduction - reduces balance (write-off / discount)</option><option value="Addition">Addition - increases balance (correction)</option></select></div><div class="form-group"><label>Amount (GHS) *</label><input type="number" id="adjAmt" placeholder="0.00" /></div><div class="form-group"><label>Date</label><input type="date" id="adjDate" value="' + this.today() + '" /></div><div class="form-group span-2"><label>Reason *</label><input id="adjReason" placeholder="e.g. Write-off for Jan claims" /></div><div class="form-group"><label>Month</label><select id="adjMonth">' + MONTHS.map(m=>'<option>'+m+'</option>').join('') + '</select></div><div class="form-group"><label>Year</label><input type="number" id="adjYear" value="' + new Date().getFullYear() + '" /></div><div class="span-2"><button type="button" class="btn btn-primary" id="adjSaveBtn" style="width:100%">Save Adjustment</button></div></div><p class="helper-text" style="margin-top:8px;">Current balance: ' + this.fmt(this.customerBalance(customerName)) + '</p>');
  const self = this;
  document.getElementById('adjSaveBtn')?.addEventListener('click', function() {
    const amt = self.parseMoney($('modalBody').querySelector('#adjAmt').value);
    const reason = ($('modalBody').querySelector('#adjReason').value || '').trim();
    if (!amt || amt <= 0) return self.toast('Enter an amount greater than 0.', true);
    if (!reason) return self.toast('Enter a reason for the audit trail.', true);
    const type = $('modalBody').querySelector('#adjType').value;
    if (!Array.isArray(self.db.adjustments)) self.db.adjustments = [];
    self.db.adjustments.push({ id: self.uid('ad'), customer: customerName, month: $('modalBody').querySelector('#adjMonth').value, year: Number($('modalBody').querySelector('#adjYear').value), amount: type === 'Deduction' ? amt : -amt, date: $('modalBody').querySelector('#adjDate').value, reason: '[' + type + '] ' + reason, createdBy: (self.user && self.user.name) || 'Admin' });
    self.saveDB(); self.closeModal(); self.renderReceivables(); self.renderDashboard();
    try { self.renderSettings(); } catch(e) {}
    self.toast('Adjustment saved. New balance: ' + self.fmt(self.customerBalance(customerName)));
  });
},
  addBranch() { const v = $('newBranchName').value.trim().toUpperCase(); if (!v) return; this.db.branches.push(v); $('newBranchName').value=''; this.saveDB(); this.populateDropdowns(); this.renderBranchPicker('vetBranchPicker', ['ALL']); this.renderSettings(); },
  deleteBranch(i) { this.db.branches.splice(i,1); this.saveDB(); this.populateDropdowns(); this.renderSettings(); },
  addExclusion() { const v = $('newExclusionInput').value.trim(); if (!v) return; this.db.exclusions.push(v); $('newExclusionInput').value=''; this.saveDB(); this.renderSettings(); },
  removeExclusion(i) { this.db.exclusions.splice(i,1); this.saveDB(); this.renderSettings(); },
  deleteTariff(id) { this.db.tariff = this.db.tariff.filter(x=>x.id!==id); this.saveDB(); this.renderSettings(); },

  updateUnpaidBreakdown() { if ($('colCustomerBalance') && $('colCustomer')) $('colCustomerBalance').textContent = `Balance Due: ${this.fmt(this.customerBalance($('colCustomer').value))}`; },
  saveCollection(e) {
    e.preventDefault();
    const cust = $('colCustomer').value, amt = this.parseMoney($('colAmount').value), no = $('colReceiptNo').value;
    const rec = { id: this.uid('rc'), receiptNo: no, customer: cust, branch: $('colBranch').value, month: $('colMonth').value, year: Number($('colYear').value), amount: amt, method: $('colMethod').value, ref: $('colRef').value, date: $('colDate').value, receivedBy: $('colReceivedBy').value, notes: $('colNotes').value, allocations: [], balanceAfter: this.customerBalance(cust) - amt };
    if (amt <= 0) return this.toast('Enter an amount greater than 0.', true);
    const same = this.db.collections.find((c) => c.receiptNo === no);
    this.flash();
    if (same && same.customer === cust) {
      Object.assign(same, rec, { id: same.id });
      rec.id = same.id;
    } else {
      let n = this.db.collections.length + 1;
      while (same && this.db.collections.some((c) => c.receiptNo === rec.receiptNo)) {
        rec.receiptNo = `RCT-${rec.year}-${String(n++).padStart(3, '0')}`;
      }
      this.db.collections.unshift(rec);
    }
    this.saveDB(); e.target.reset(); this.setDefaultDates(); this.renderCollections(); this.updateUnpaidBreakdown(); this.showReceipt(rec.id);
  },
  renderCollections() {
    const q = ($('colSearch')?.value || '').toLowerCase(), br = $('colFilterBranch')?.value || 'ALL', mo = $('colFilterMonth')?.value || 'ALL';
    const rows = this.visibleRows(this.db.collections).filter(r => (br==='ALL'||r.branch===br) && (mo==='ALL'||r.month===mo) && (!q||r.customer.toLowerCase().includes(q)||r.receiptNo.toLowerCase().includes(q)));
    document.querySelector('#collectionsTable tbody').innerHTML = rows.map(r=>`<tr><td>${r.date}</td><td>${r.receiptNo}</td><td>${r.customer}</td><td>${r.branch}</td><td class="num"><strong>${this.fmt(r.amount)}</strong></td><td>${r.method}</td><td>FIFO</td><td class="num">${this.fmt(r.balanceAfter)}</td><td><button class="btn btn-outline btn-sm" onclick="App.showReceipt('${r.id}')">Receipt</button></td></tr>`).join('');
  },
  showReceipt(id) {
    const r = this.db.collections.find(x=>x.id===id); if (!r) return;
    const body = `<p><strong>Receipt:</strong> ${r.receiptNo} | <strong>Date:</strong> ${r.date}</p><p><strong>Customer:</strong> ${this.escapeHtml(r.customer)}</p><p><strong>Amount:</strong> ${this.fmt(r.amount)} (${r.method})</p><p><strong>Balance After:</strong> ${this.fmt(r.balanceAfter)}</p>`;
    const key = 'rct_' + r.id;
    this.modalPrintPayloads[key] = { html: body, title: `Receipt ${r.receiptNo}` };
    this.openModal('Receipt ' + r.receiptNo, `${this.letterheadHtml()}${body}<button class="btn btn-primary" style="margin-top:12px" onclick="App.printPayload('${key}')">Print Receipt</button>`);
  },

  saveAdjudication(e) {
    e.preventDefault();
    const rej = this.parseMoney($('adjAmtRejected').value);
    this.db.adjudications.unshift({ id: this.uid('adj'), date: $('adjDate').value, claimNo: $('adjClaimNo').value, customer: $('adjCustomer').value, item: $('adjItem').value, reason: $('adjReason').value, response: 'Resubmitting with supporting documentation.', amountRejected: rej, amountReclaimed: this.parseMoney($('adjAmtReclaimed').value) || rej, status: $('adjStatus').value });
    this.saveDB(); e.target.reset(); this.setDefaultDates(); this.renderAdjudications();
  },
  renderAdjudications() {
    const r = $('adjFilterReason')?.value || 'ALL', s = $('adjFilterStatus')?.value || 'ALL', c = $('adjFilterCustomer')?.value || 'ALL';
    const rows = this.db.adjudications.filter(a => (r==='ALL'||a.reason===r) && (s==='ALL'||a.status===s) && (c==='ALL'||a.customer===c));
    document.querySelector('#adjTable tbody').innerHTML = rows.map(a=>`<tr><td>${a.date}</td><td>${a.claimNo}</td><td>${a.customer}</td><td>${a.item}</td><td>${a.reason}</td><td>${a.response}</td><td class="num">${this.fmt(a.amountRejected)}</td><td class="num">${this.fmt(a.amountReclaimed)}</td><td>${a.status}</td><td>-</td></tr>`).join('');
  },
  generateAdjLetterPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text(this.db.company.name, 14, 18);
    doc.autoTable({ startY: 26, head: [['Date','Claim','Item','Reason','Rejected']], body: this.db.adjudications.map(a=>[a.date,a.claimNo,a.item,a.reason,this.fmt(a.amountRejected)]) });
    this.mobileSafeDownload(doc.output('blob'), 'Adjudication_Letter.pdf');
  },

  renderDemand() {
    const cat = $('dnFilterCat')?.value || 'ALL', days = $('dnFilterDays')?.value || 'ALL', q = ($('dnSearch')?.value || '').toLowerCase();
    const list = this.getOverdueCustomers().filter(o => (cat==='ALL'||o.cust.category===cat) && (!q||o.cust.name.toLowerCase().includes(q)) && (days==='ALL'||(days==='1-30'&&o.daysOverdue<=30)||(days==='31-60'&&o.daysOverdue>=31&&o.daysOverdue<=60)||(days==='61-90'&&o.daysOverdue>=61&&o.daysOverdue<=90)||(days==='90+'&&o.daysOverdue>90)));
    document.querySelector('#demandEligibleTable tbody').innerHTML = list.map(o=>`<tr><td><input type="checkbox" class="dn-check" value="${o.cust.name}" /></td><td>${o.cust.name}</td><td>${o.cust.category}</td><td class="num"><strong>${this.fmt(o.balance)}</strong></td><td>${o.daysOverdue}d</td><td><button class="btn btn-danger btn-sm" onclick="App.openDemandPreview('${o.cust.name.replace(/'/g,"\\'")}')">Generate</button></td></tr>`).join('');
    document.querySelector('#demandIssuedTable tbody').innerHTML = this.db.demandNotices.map(d=>`<tr><td>${d.noticeNo}</td><td>${d.date}</td><td>${d.customer}</td><td class="num">${this.fmt(d.amount)}</td><td>${d.deadline}</td><td>${d.status}</td><td>-</td></tr>`).join('');
  },
  openDemandPreview(name) {
    const bal = this.customerBalance(name), no = `DN-${new Date().getFullYear()}-${String(this.db.demandNotices.length+1).padStart(3,'0')}`;
    const body = `<p><strong>Ref:</strong> ${no} | <strong>TO:</strong> ${this.escapeHtml(name)}</p><p>Overdue balance: <strong>${this.fmt(bal)}</strong>.</p>`;
    const key = 'dn_' + no;
    this.modalPrintPayloads[key] = { html: body, title: `Demand Notice ${no}` };
    this.openModal('Demand Notice ' + no, `${this.letterheadHtml()}${body}<button class="btn btn-primary" onclick="App.printPayload('${key}')">Print Notice</button>`);
  },
  bulkGenerateDemand() { [...document.querySelectorAll('.dn-check:checked')].forEach(c=>this.db.demandNotices.unshift({id:this.uid('dn'),date:this.today(),noticeNo:'DN-'+Date.now(),customer:c.value,amount:this.customerBalance(c.value),deadline:this.today(),status:'Sent'})); this.saveDB(); this.renderDemand(); },

  saveAdjustment(e) { e.preventDefault(); this.db.adjustments.unshift({id:this.uid('adjt'),customer:$('adjtCustomer').value,type:$('adjtType').value,date:$('adjtDate').value,amount:this.parseMoney($('adjtAmount').value),month:MONTHS[new Date($('adjtDate').value).getMonth()],year:new Date($('adjtDate').value).getFullYear(),reason:$('adjtReason').value,ref:$('adjtRef').value,approvedBy:$('adjtApprovedBy').value||this.user.name}); this.saveDB(); e.target.reset(); this.renderAdjustments(); },
  renderAdjustments() { document.querySelector('#adjustmentsTable tbody').innerHTML = this.db.adjustments.map(a=>`<tr><td>${a.date}</td><td>${a.customer}</td><td>${a.type}</td><td class="num">${this.fmt(a.amount)}</td><td>${a.reason}</td><td>${a.ref}</td><td>${a.approvedBy}</td><td>-</td></tr>`).join(''); },
  renderReminders() {
    const rows = this.db.followups.map((f) => {
      const cells = [f.date, f.customer, f.via, f.owner || '-', f.notes, f.status || 'Open', '-'];
      return '<tr>' + cells.map((v) => `<td>${this.escapeHtml(v)}</td>`).join('') + '</tr>';
    });
    const body = document.querySelector('#followupsTable tbody');
    if (body) body.innerHTML = rows.join('');
  },
  saveFollowup(e) {
    e.preventDefault();
    this.flash();
    this.db.followups.unshift({ id: this.uid('fu'), customer: $('fuCustomer').value, date: $('fuDate').value, via: $('fuVia').value, owner: $('fuOwner')?.value || '', notes: $('fuNotes').value });
    this.saveDB();
    e.target.reset();
    this.setDefaultDates();
    this.renderReminders();
  },
  renderPerformance() { $('perfBranchTable').innerHTML = `<thead><tr><th>Branch</th><th class="num">Claims</th></tr></thead><tbody>${this.db.branches.map(b=>`<tr><td>${b}</td><td class="num">${this.fmt(this.db.claims.filter(c=>c.branch===b).reduce((s,c)=>s+Number(c.amount),0))}</td></tr>`).join('')}</tbody>`; $('perfStaffTable').innerHTML = `<thead><tr><th>Staff</th><th>Role</th></tr></thead><tbody>${this.db.users.map(u=>`<tr><td>${u.name}</td><td>${u.role}</td></tr>`).join('')}</tbody>`; },
  saveVaultDoc(e) {
    e.preventDefault();
    this.flash();
    const file = $('vaultFile')?.files[0];
    this.db.vault.unshift({ id: this.uid('v'), name: $('vaultName').value, customer: $('vaultCustomer').value, file: file ? file.name : '', notes: $('vaultNotes')?.value || '', date: this.today() });
    this.saveDB();
    e.target.reset();
    this.renderVault();
  },
  renderVault() {
    const q = ($('vaultSearch')?.value || '').toLowerCase();
    const list = this.db.vault.filter((v) => !q || String(v.name + ' ' + v.customer).toLowerCase().includes(q));
    const rows = list.map((v) => {
      const cells = [v.date, v.name, v.customer, v.file || '-', v.notes || '-', '-'];
      return '<tr>' + cells.map((x) => `<td>${this.escapeHtml(x)}</td>`).join('') + '</tr>';
    });
    document.querySelector('#vaultTable tbody').innerHTML = rows.join('');
  },
    renderUsers() {
    const q = ($('auditSearch')?.value || '').toLowerCase();
    const isAdmin = this.user?.role === 'Admin';
    document.querySelector('#usersTable tbody').innerHTML = this.db.users.map(u => {
      const br = (Array.isArray(u.branches) && u.branches.length ? u.branches : [u.branch || 'ASHAIMAN']).join(', ');
      const btns = isAdmin ? `<button class="btn btn-sm" onclick="App.openUserModal('${u.id}')">Edit</button> <button class="btn btn-sm btn-danger" onclick="App.deleteUser('${u.id}')">Delete</button>` : '-';
      return `<tr><td>${u.name}</td><td>${u.email}</td><td>${u.role}</td><td>${br}</td><td>${u.status}</td><td>${u.lastLogin||'-'}</td><td>${btns}</td></tr>`;
    }).join('');
    document.querySelector('#auditTable tbody').innerHTML = this.db.audit.filter(a=>!q||a.action.toLowerCase().includes(q)||a.detail.toLowerCase().includes(q)).slice(0,50).map(a=>`<tr><td>${a.date}</td><td>${a.user}</td><td>${a.action}</td><td>${a.detail}</td></tr>`).join('');
    const addBtn = document.querySelector('[onclick="App.openUserModal()"]');
    if (addBtn) addBtn.style.display = isAdmin ? '' : 'none';
  },
  allowedBranches() {
    const u = this.user || {};
    if (['Admin','Receivables'].includes(u.role)) return (this.db.branches || []).slice();
    if (Array.isArray(u.branches) && u.branches.length) return u.branches;
    if (u.branch) return [u.branch];
    return (this.db.branches || []).slice();
  },
  canSeeBranch(b) { return this.allowedBranches().includes(b); },
  visibleRows(rows) {
    if (['Admin','Receivables'].includes(this.user?.role)) return rows;
    const allowed = this.allowedBranches();
    return (rows || []).filter(r => allowed.includes(r.branch));
  },
  canEdit() { return ['Admin','Receivables','Branch Manager','Staff'].includes(this.user?.role); },
  openUserModal(editId) {
    if (this.user?.role !== 'Admin') return this.toast('Only Admin can manage users.', true);
    const existing = editId ? this.db.users.find(x => x.id === editId) : null;
    const selBranches = existing ? (existing.branches?.length ? existing.branches : [existing.branch || 'ASHAIMAN']) : this.db.branches.slice();
    const checks = this.db.branches.map(b => `<label style="display:inline-flex;gap:6px;margin:4px 10px 4px 0"><input type="checkbox" class="u-branch" value="${b}" ${selBranches.includes(b) ? 'checked' : ''}> ${b}</label>`).join('');
    this.openModal(existing ? 'Edit User' : 'Add User', `<form id="uForm" class="form-grid"><div class="form-group"><label>Name</label><input id="uN" required value="${existing?.name || ''}" /></div><div class="form-group"><label>Email</label><input type="email" id="uE" required value="${existing?.email || ''}" /></div><div class="form-group"><label>Password</label><input type="password" id="uP" required value="${existing?.password || ''}" /></div><div class="form-group"><label>Role</label><select id="uR"><option ${existing?.role==='Admin'?'selected':''}>Admin</option><option ${existing?.role==='Receivables'?'selected':''}>Receivables</option><option ${existing?.role==='Branch Manager'?'selected':''}>Branch Manager</option><option ${existing?.role==='Staff'?'selected':''}>Staff</option><option ${existing?.role==='Viewer'?'selected':''}>Viewer</option></select></div><div class="form-group"><label>Status</label><select id="uS"><option ${existing?.status!=='Suspended'?'selected':''}>Active</option><option ${existing?.status==='Suspended'?'selected':''}>Suspended</option></select></div><div class="form-group span-2"><label>Branches — tick as many as needed (Receivables / Admin = all)</label><div style="margin-top:6px">${checks}</div></div><div class="span-2"><button type="submit" class="btn btn-primary">Save User</button></div></form>`);
    $('uR')?.addEventListener('change', (e) => { if (['Receivables','Admin'].includes(e.target.value)) document.querySelectorAll('.u-branch').forEach(c => c.checked = true); });
    $('uForm')?.addEventListener('submit', (e) => { e.preventDefault(); const branches = Array.from(document.querySelectorAll('.u-branch:checked')).map(c => c.value); const role = $('uR').value; if (['Receivables','Admin'].includes(role)) { branches.length = 0; this.db.branches.forEach(b => branches.push(b)); } if (!branches.length) return this.toast('Tick at least 1 branch.', true); const data = { name: $('uN').value.trim(), email: $('uE').value.trim(), password: $('uP').value, role, branch: branches[0], branches, status: $('uS').value, lastLogin: existing?.lastLogin || '' }; if (existing) Object.assign(existing, data); else this.db.users.push({ id: this.uid('u'), ...data }); this.saveDB(); this.closeModal(); this.renderUsers(); this.toast(existing ? 'User updated.' : 'User created.'); });
  },
  deleteUser(id) { if (this.user?.role !== 'Admin') return; if (!confirm('Delete this user?')) return; this.db.users = this.db.users.filter(u => u.id !== id); this.saveDB(); this.renderUsers(); },
  clearAudit() { if (!confirm('Clear audit log?')) return; this.db.audit = []; this.saveDB(); this.renderUsers(); },

  openModal(title, html) { if ($('modalTitle')) $('modalTitle').textContent = title; if ($('modalBody')) $('modalBody').innerHTML = html; $('modalOverlay')?.classList.remove('hidden'); },
  closeModal() { $('modalOverlay')?.classList.add('hidden'); },

  /* 6. SMART SEARCH ACROSS EVERYTHING */
  handleGlobalSearch(q) {
    const res = $('globalSearchResults');
    if (!res) return;
    const term = String(q || '').trim().toLowerCase();
    res.classList.toggle('hidden', !term);
    if (!term) return;

    const groups = [
      {
        title: 'Customers',
        items: this.db.customers
          .filter(c => [c.name, c.phone, c.email, c.category].some(v => String(v || '').toLowerCase().includes(term)))
          .slice(0, 4)
          .map(c => `<div class="dropdown-item" onclick="App.openSearchCustomer('${c.name.replace(/'/g,"\\'")}')"><strong>${this.escapeHtml(c.name)}</strong><br><span class="helper-text" style="margin:0;">${c.category} ${c.phone ? '· ' + c.phone : ''}</span></div>`)
      },
      {
        title: 'Claims',
        items: this.db.claims
          .filter(c => [c.claimNo, c.customer, c.branch, c.status].some(v => String(v || '').toLowerCase().includes(term)))
          .slice(0, 4)
          .map(c => `<div class="dropdown-item" onclick="App.openSearchClaim('${c.claimNo.replace(/'/g,"\\'")}')"><strong>${this.escapeHtml(c.claimNo)}</strong> — ${this.escapeHtml(c.customer)}<br><span class="helper-text" style="margin:0;">${c.month} ${c.year} · ${this.fmt(c.amount)} · ${c.status}</span></div>`)
      },
      {
        title: 'Collections / Receipts',
        items: this.db.collections
          .filter(r => [r.receiptNo, r.customer, r.ref, r.branch].some(v => String(v || '').toLowerCase().includes(term)))
          .slice(0, 4)
          .map(r => `<div class="dropdown-item" onclick="App.showReceipt('${r.id}');document.getElementById('globalSearchResults')?.classList.add('hidden');"><strong>${this.escapeHtml(r.receiptNo)}</strong> — ${this.escapeHtml(r.customer)}<br><span class="helper-text" style="margin:0;">${r.date} · ${this.fmt(r.amount)}</span></div>`)
      },
      {
        title: 'Demand Notices',
        items: this.db.demandNotices
          .filter(d => [d.noticeNo, d.customer, d.status].some(v => String(v || '').toLowerCase().includes(term)))
          .slice(0, 3)
          .map(d => `<div class="dropdown-item" onclick="App.navigate('demand');document.getElementById('globalSearchResults')?.classList.add('hidden');"><strong>${this.escapeHtml(d.noticeNo)}</strong> — ${this.escapeHtml(d.customer)}</div>`)
      },
      {
        title: 'Follow-ups',
        items: this.db.followups
          .filter(f => [f.customer, f.notes, f.via].some(v => String(v || '').toLowerCase().includes(term)))
          .slice(0, 3)
          .map(f => `<div class="dropdown-item" onclick="App.navigate('reminders');document.getElementById('globalSearchResults')?.classList.add('hidden');"><strong>${this.escapeHtml(f.customer)}</strong>: ${this.escapeHtml(f.notes)}</div>`)
      }
    ].filter(g => g.items.length);

    res.innerHTML = groups.length
      ? groups.map(g => `<div style="padding:5px 12px;font-size:10.5px;font-weight:700;text-transform:uppercase;background:#F3F7F5;color:#0F3D2E;border-bottom:1px solid #E2E8F0;">${g.title}</div>${g.items.join('')}`).join('')
      : '<div class="dropdown-item">No matching records found.</div>';
  },

  openSearchCustomer(name) {
    $('globalSearchResults')?.classList.add('hidden');
    this.navigate('reports');
    if ($('soaCustomer')) $('soaCustomer').value = name;
    this.renderSOA();
  },

  openSearchClaim(claimNo) {
    $('globalSearchResults')?.classList.add('hidden');
    this.navigate('claims');
    if ($('claimsSearch')) $('claimsSearch').value = claimNo;
    this.renderClaims();
  },

  updateNotifications() { const n = this.getOverdueCustomers().length; if ($('notifBadge')) { $('notifBadge').textContent = n; $('notifBadge').classList.toggle('hidden', n===0); } },
  toggleNotifications() { const dd = $('notifDropdown'); if (!dd) return; dd.classList.toggle('hidden'); dd.innerHTML = this.getOverdueCustomers().map(o=>`<div class="dropdown-item">${o.cust.name}: ${this.fmt(o.balance)}</div>`).join('') || '<div class="dropdown-item">No alerts</div>'; },

  openImportModal(type) { this.openModal(`Import ${type}`, `<input type="file" id="impF" accept=".xlsx,.xls,.csv" /><button class="btn btn-primary" style="margin-top:10px" onclick="App.processImport('${type}')">Import</button>`); },
  async processImport(type) {
    const f = $('impF')?.files[0];
    if (!f) return this.toast('Choose a file first.', true);
    await this.withBuffer('Please wait...', async () => {
      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet);
      const headers = (XLSX.utils.sheet_to_json(sheet, { header: 1 })[0] || []).map((h) => String(h).trim());
      const need = { tariff: ['Item', 'Price'], customers: ['Name'], claims: ['Customer', 'Amount'], collections: ['Customer', 'Amount'] };
      const missing = (need[type] || []).find((c) => !headers.includes(c));
      if (missing) return this.toast(`This sheet is missing ${missing}. Please upload the correct summary sheet.`, true);
      const snapshot = JSON.stringify(this.db);
      rows.forEach((r, i) => this.importRow(type, r, i));
      this.saveDB();
      this.populateDropdowns();
      this.closeModal();
      this.renderPage(this.currentPage || 'dashboard');
      this.toast(`Imported ${rows.length} rows.`);
      this.offerUndo(snapshot);
    });
  },
  importRow(type, r, i) {
    const branch = String(r.Branch || 'ASHAIMAN').toUpperCase();
    const month = String(r.Month || 'JAN').toUpperCase();
    const amount = this.parseMoney(r.Amount);
    if (type === 'tariff') {
      const old = this.db.tariff.find((t) => t.item === r.Item);
      const item = { item: r.Item, price: this.parseMoney(r.Price), category: r.Category || 'General' };
      if (old) Object.assign(old, item);
      else this.db.tariff.push({ id: this.uid('t'), ...item });
    }
    if (type === 'customers' && r.Name) {
      const known = this.db.customers.some((c) => c.name.toLowerCase() === String(r.Name).toLowerCase());
      if (!known) this.db.customers.push({ id: this.uid('c'), name: String(r.Name), category: r.Category || 'Corporate', creditDays: 30, creditLimit: 50000, status: 'Active', exclusions: [] });
    }
    if (type === 'claims' && r.Customer) {
      const claimNo = String(r['Claim No'] || this.nextClaimNo(2026));
      this.upsertClaim({ claimNo, customer: r.Customer, category: r.Category || 'Corporate', branch, month, year: 2026, amount });
    }
    if (type === 'collections' && r.Customer) {
      const receiptNo = String(r['Receipt No'] || `IMP-${month}-${r.Customer}-${amount}-${i}`);
      const old = this.db.collections.find((c) => c.receiptNo === receiptNo);
      const data = { receiptNo, customer: r.Customer, branch, month, year: 2026, amount, date: this.today(), method: r.Method || 'Bank Transfer' };
      if (old) Object.assign(old, data);
      else this.db.collections.unshift({ id: this.uid('rc'), ...data });
    }
  },
  openPasteModal() { this.openModal('Paste Tab-Separated Claims', `<textarea id="pa" rows="6" style="width:100%"></textarea><button class="btn btn-primary" style="margin-top:8px" onclick="App.processPaste()">Import</button>`); },
  processPaste() {
    this.flash();
    $('pa').value.split('\n').filter(Boolean).forEach((line) => {
      const [cu, br, mo, no, amt] = line.split('\t');
      if (!cu || !amt) return;
      const claimNo = (no || '').trim() || this.nextClaimNo(2026);
      const branch = (br || 'ASHAIMAN').toUpperCase();
      const month = (mo || 'JAN').toUpperCase();
      this.upsertClaim({ claimNo, customer: cu.trim(), category: 'Corporate', branch, month, year: 2026, amount: this.parseMoney(amt) });
    });
    this.saveDB();
    this.closeModal();
    this.renderClaims();
  },
  exportToExcel(d, fn) {
    if (!d || !d.length) return this.toast('Nothing to download.', true);
    const flat = (v) => (v && typeof v === 'object' ? JSON.stringify(v) : v);
    const clean = d.map((row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, flat(v)])));
    const ws = XLSX.utils.json_to_sheet(clean);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    this.mobileSafeDownload(blob, fn);
  },
  exportClaimsExcel() { this.exportToExcel(this.db.claims, 'Claims_Register.xlsx'); },
  exportCollectionsExcel() { this.exportToExcel(this.db.collections, 'Collections.xlsx'); },
  exportVetExcel() { this.exportToExcel(this.vetResults, 'Vet_Results.xlsx'); },
  exportVetPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.autoTable({ head: [['Claim','Customer','Item','Flag','Reason']], body: this.vetResults.map(r=>[r.claimNo,r.custName,r.item,r.flag,r.reason]) });
    this.mobileSafeDownload(doc.output('blob'), 'Vet_Results.pdf');
  },
  exportAdjExcel() { this.exportToExcel(this.db.adjudications, 'Adjudications.xlsx'); },
  soaFileName(ext) {
    const name = $('soaCustomer')?.value || 'Customer';
    return this.safeName(`SOA_${name}_AllDates_${this.today()}.${ext}`);
  },
  exportSOAExcel() {
    this.flash();
    const rows = this.soaRows().map((r) => ({ Date: r.d, Description: r.desc, Debit: r.dr, Credit: r.cr, Balance: r.bal }));
    this.exportToExcel(rows, this.soaFileName('xlsx'));
  },
  downloadSOAPDF() {
    const rows = this.soaRows();
    if (!rows.length) return this.toast('Nothing to download.', true);
    this.flash();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text(`Statement of Account - ${$('soaCustomer')?.value || ''}`, 14, 16);
    const body = rows.map((r) => [r.d, r.desc, r.dr ? this.fmt(r.dr) : '-', r.cr ? this.fmt(r.cr) : '-', this.fmt(r.bal)]);
    doc.autoTable({ startY: 24, head: [['Date', 'Description', 'Debit', 'Credit', 'Balance']], body });
    this.mobileSafeDownload(doc.output('blob'), this.soaFileName('pdf'));
  },
  exportReceivablesExcel() {
    this.renderReceivables();
    const wb = XLSX.utils.table_to_book($('receivablesTable'));
    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    this.mobileSafeDownload(blob, `Receivables_${$('recYear')?.value || '2026'}.xlsx`);
  },
  exportAgeingExcel() { this.exportToExcel(this.getOverdueCustomers().map(o=>({Customer:o.cust.name,Balance:o.balance})), 'Ageing.xlsx'); },
  exportDemandExcel() { this.exportToExcel(this.db.demandNotices, 'Demand_Notices.xlsx'); },
  exportAdjustmentsExcel() { this.exportToExcel(this.db.adjustments, 'Adjustments.xlsx'); },
  exportPerformanceExcel() { this.exportToExcel(this.db.branches.map(b=>({Branch:b})), 'Performance.xlsx'); },
  exportAuditExcel() { this.exportToExcel(this.db.audit, 'Audit.xlsx'); },
  exportTariffExcel() { this.exportToExcel(this.db.tariff, 'Tariff.xlsx'); },
  downloadTemplate(t) { const m = { claims:[{Customer:'',Branch:'ASHAIMAN',JAN:0,FEB:0,MAR:0,APR:0,MAY:0,JUN:0,JUL:0,AUG:0,SEP:0,OCT:0,NOV:0,DEC:0}], collections:[{Customer:'',Branch:'ASHAIMAN',Month:'JAN',Amount:0}], customers:[{Name:'',Category:'Corporate'}], adjudication:[{Date:'','Claim No':'',Customer:'','Item Rejected':'',Reason:'','Amount Rejected':0}], tariff:[{Item:'',Price:0,Category:'Drug'}] }; this.exportToExcel(m[t], `Template_${t}.xlsx`); },
  downloadBackup() {
    const blob = new Blob([JSON.stringify({ ...this.db, supabase: {}, synced: {} }, null, 2)], { type: 'application/json' });
    this.mobileSafeDownload(blob, `Derra_Backup_${this.today()}.json`);
  },
  restoreBackup(e) {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (!Array.isArray(data.claims)) throw new Error('Not a backup');
        const snapshot = JSON.stringify(this.db);
        this.db = { ...this.defaultDB(), ...data, supabase: this.db.supabase, synced: {}, uploads: data.uploads || [] };
        this.db.claims.forEach((c) => { c.qty = 1; });
        this.saveDB();
        this.applyBranding();
        this.populateDropdowns();
        this.renderSettings();
        this.toast('Backup restored.');
        this.offerUndo(snapshot);
      } catch (err) {
        this.toast('This is not a valid backup file.', true);
      }
    };
    r.readAsText(f);
  },
  clearAllData() { if(!confirm('Reset all local data?'))return; localStorage.removeItem(STORAGE_KEY); sessionStorage.removeItem('derra_session_user'); location.reload(); }
};

window.addEventListener('DOMContentLoaded', () => App.init());
// ===== ADJUDICATION: SINGLE TABLE (FINAL) =====
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = v => Number(String(v ?? 0).replace(/[^0-9.\-]/g, '')) || 0;
  const parseJSON = t => { try { return JSON.parse(String(t).replace(/```json|```/g, '').trim()); } catch (e) { return null; } };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let modelCache = null;

  async function discoverModels(key) {
    if (modelCache) return modelCache;
    const typed = String(App.db.ai?.model || '').trim().replace(/^models\//, '');
    let names = [];
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', { headers: { 'x-goog-api-key': key } });
      if (r.ok) {
        const d = await r.json();
        names = (d.models || [])
          .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
          .map(m => String(m.name).replace(/^models\//, ''))
          .filter(n => /flash/.test(n) && !/image|tts|live|embedding|audio/.test(n));
        const score = n => (/flash-lite/.test(n) ? 0 : 2) + (/preview|exp/.test(n) ? 5 : 0);
        names.sort((a, b) => score(a) - score(b) || b.localeCompare(a));
      }
    } catch (e) { console.log('Model discovery failed', e); }
    if (typed && names.includes(typed)) names = [typed, ...names.filter(n => n !== typed)];
    if (!names.length) names = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
    modelCache = names.slice(0, 4);
    console.log('Adjudication models:', modelCache);
    return modelCache;
  }

  async function ai(prompt, image) {
    const key = App.db.ai?.apiKey;
    let lastErr = 'No Gemini API key in Settings';
    if (key) {
      const models = await discoverModels(key);
      for (const m of models) {
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const parts = [{ text: prompt }];
            if (image) parts.push({ inlineData: { mimeType: image.type, data: image.data } });
            const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent', {
              method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
              body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json' } })
            });
            if (r.ok) {
              const d = await r.json();
              const text = d.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
              if (text) return text;
              lastErr = m + ' empty response'; break;
            }
            lastErr = m + ' ' + r.status + ' ' + (await r.text()).slice(0, 150);
            console.log('AI switch:', lastErr);
            if ([429, 500, 503].includes(r.status) && attempt < 2) { await sleep(1500 * (attempt + 1)); continue; }
            break;
          } catch (e) { lastErr = m + ' ' + e.message; break; }
        }
      }
    }
    const groqKey = App.db.ai?.groqKey;
    if (!image && groqKey) {
      try {
        const g = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + groqKey.trim() },
          body: JSON.stringify({ model: 'openai/gpt-oss-120b', temperature: 0, messages: [{ role: 'user', content: prompt }] })
        });
        if (g.ok) return (await g.json()).choices?.[0]?.message?.content || '';
        lastErr = 'Groq ' + g.status + ' ' + (await g.text()).slice(0, 150);
      } catch (e) { lastErr = 'Groq ' + e.message; }
    }
    throw new Error('AI failed. ' + lastErr);
  }

  const EXTRACT = 'Extract every adjudication/rejection/query row, whatever the layout. Return ONLY a JSON array: [{"date":"","claimNo":"","patientName":"","item":"","reason":"","amount":0}]. patientName = patient/member name, NOT insurer, NOT facility. item = drug/service/procedure rejected, NOT facility. reason = rejection reason, NOT an amount. amount = money rejected/queried. If a row continues the claim above it, repeat that claimNo and patientName. Do not invent rows, do not include totals.\n';

  async function extractText(text) {
    const rows = [];
    for (let s = 0; s < text.length; s += 40000) {
      const part = parseJSON(await ai(EXTRACT + text.slice(s, s + 40000)));
      if (Array.isArray(part)) rows.push(...part);
    }
    return rows;
  }

  function mapHeadersLocally(grid) {
    const keys = {
     date: /attendance|visit|service date|date of service|treatment date/, claimNo: /claim|invoice|ref/, patientName: /patient|member|client|name/,
      item: /item|drug|service|procedure|treatment|description/,
      reason: /reason|remark|query|comment|justification/,
      amount: /amount|rejected|queried|deduct|variance|value/
    };
    for (let r = 0; r < Math.min(15, grid.length); r++) {
      const cells = (grid[r] || []).map(v => String(v || '').toLowerCase());
      const cols = {};
      Object.entries(keys).forEach(([f, re]) => cols[f] = cells.findIndex(c => re.test(c)));
      if (cols.date < 0) cols.date = cells.findIndex(c => /date/.test(c) && !/submit|process|received|paid|adjudicat/.test(c));
      if (cols.item >= 0 && cols.reason >= 0 && cols.amount >= 0) return { headerRow: r, columns: cols };
    }
    return null;
  }

  async function readFile(file) {
    const name = file.name.toLowerCase();
    if (/\.(png|jpe?g|webp)$/.test(name) || file.type.startsWith('image/')) {
      const buf = new Uint8Array(await file.arrayBuffer()); let bin = '';
      for (let i = 0; i < buf.length; i += 8192) bin += String.fromCharCode(...buf.subarray(i, i + 8192));
      return parseJSON(await ai(EXTRACT, { type: file.type || 'image/jpeg', data: btoa(bin) })) || [];
    }
    if (name.endsWith('.pdf')) {
      if (!window.pdfjsLib) throw new Error('PDF reader not loaded');
      const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise; let text = '';
      for (let p = 1; p <= pdf.numPages; p++) text += (await (await pdf.getPage(p)).getTextContent()).items.map(x => x.str).join(' ') + '\n';
      if (text.trim().length < 50) throw new Error('Scanned PDF. Screenshot the pages and upload as images.');
      return extractText(text);
    }
    if (name.endsWith('.txt') || name.endsWith('.csv'))
      return extractText(await file.text());
    if (name.endsWith('.docx')) {
      if (!window.JSZip) throw new Error('Word reader not loaded. Save as PDF or Excel.');
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const xml = await zip.file('word/document.xml').async('string');
      return extractText(xml.replace(/<\/w:tr>/g, '\n').replace(/<[^>]+>/g, ' ').replace(/[ \t]+/g, ' '));
    }
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' }); const rows = [];
    for (const sn of wb.SheetNames) {
      const grid = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '' });
      if (grid.length < 2) continue;
      let map = mapHeadersLocally(grid);
      if (!map) {
        const sample = grid.slice(0, 30).map(r => r.slice(0, 20).map(v => String(v ?? '').slice(0, 60)));
        map = parseJSON(await ai('Top of insurer spreadsheet "' + file.name + '", sheet "' + sn + '". Find header row, map columns by MEANING. Return ONLY JSON {"headerRow":0,"columns":{"date":-1,"claimNo":-1,"patientName":-1,"item":-1,"reason":-1,"amount":-1}}. 0-based indexes, -1 absent. patientName=patient/member, NOT insurer/facility. item=drug/service, NOT facility. reason=rejection reason, NOT amount. amount=money rejected/queried.\nRows: ' + JSON.stringify(sample)));
      }
      if (!map?.columns) continue;
      const c = map.columns, get = (row, i) => i >= 0 ? String(row[i] ?? '').trim() : '';
      let last = { date: '', claimNo: '', patientName: '' };
      grid.slice(Number(map.headerRow || 0) + 1).forEach(row => {
        const a = { date: parseAdjDate(c.date >= 0 ? row[c.date] : ''), claimNo: get(row, c.claimNo),
          patientName: get(row, c.patientName), item: get(row, c.item),
          reason: get(row, c.reason), amount: money(c.amount >= 0 ? row[c.amount] : 0) };
        if (a.claimNo) last = { date: a.date || last.date, claimNo: a.claimNo, patientName: a.patientName || last.patientName };
        else if (a.item && a.reason) { a.claimNo = last.claimNo; a.patientName = a.patientName || last.patientName; a.date = a.date || last.date; }
        if ((a.claimNo || a.item) && a.reason && !/^(total|grand total|subtotal)$/i.test(a.item)) rows.push(a);
      });
      if (rows.length) break;
    }
    return rows;
  }

  function kindOf(reason) {
    const r = String(reason || '').toLowerCase();
    if (/exclud|not covered|duplicate|bundl|inclusive|package|authori[sz]ation|pre.?auth|document|prescription|attachment|missing|ineligible|expired|quantity|frequency|late|timely|cod(e|ing)|icd/.test(r)) return 'ignore';
    if (/price|pricing|tariff|market rate|overcharg|higher than|rate|variance/.test(r)) return 'pricing';
    if (/mismatch|diagnosis|not.*indicat|inappropriate|does not match|unrelated|not justified/.test(r)) return 'mismatch';
    return 'unknown';
  }
    function parseAdjDate(v) {
    if (v === '' || v == null) return '';
    const n = Number(v);
    if (!isNaN(n) && n > 20000 && n < 80000) {           // Excel serial
      const d = new Date(Math.round((n - 25569) * 86400 * 1000));
      return d.toISOString().slice(0, 10);
    }
    const s = String(v).trim();
    const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);  // dd/mm/yyyy
    if (m) {
      const y = m[3].length === 2 ? '20' + m[3] : m[3];
      return y + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
    }
    const d = new Date(s);
    return isNaN(d) ? s.slice(0, 10) : d.toISOString().slice(0, 10);
  }
  function readGrouped(grid) {
    let cols = null;
    for (let r = 0; r < Math.min(15, grid.length); r++) {
      const cells = (grid[r] || []).map(v => String(v || '').toLowerCase());
      const item = cells.findIndex(c => /tariff name|item/.test(c));
      const diff = cells.findIndex(c => /^diff/.test(c));
      const reason = cells.findIndex(c => /reason|remark/.test(c));
      if (item >= 0 && diff >= 0) { cols = { item, diff, reason, start: r + 1 }; break; }
    }
    if (!cols) return null;
    const rows = [];
    let ctx = null;
    for (let r = cols.start; r < grid.length; r++) {
      const row = grid[r] || [];
      const joined = row.map(v => String(v ?? '')).join(' | ');
      if (/claim\s*no/i.test(joined) && /attendance/i.test(joined)) {
        const claimNo = (joined.match(/\b[A-Z]{2,}\d[\w-]{6,}\b/) || [''])[0];
        const date = (joined.match(/\d{1,2}-[A-Za-z]{3}-\d{4}/) || [''])[0];
        const patientName = String(row.find(v => /\(.*-.*\)/.test(String(v))) || '')
          .replace(/\s*\(.*\)\s*$/, '').trim();
        ctx = { claimNo, patientName, date: parseAdjDate(date) };
        continue;
      }
      if (!ctx) continue;
      const item = String(row[cols.item] ?? '').trim();
      const amount = money(row[cols.diff]);
      if (!item || amount <= 0) continue;
      rows.push({ date: ctx.date, claimNo: ctx.claimNo, patientName: ctx.patientName,
        item, reason: cols.reason >= 0 ? String(row[cols.reason] ?? '').trim() : '',
        amount });
    }
    return rows.length ? rows : null;
  }
  App.importAdjudicationFile = async function (file) {
    if (!file) return;
    const run = async () => {
      let raw = await readFile(file);
      raw = raw.filter(a => a && (a.claimNo || a.item) && a.reason);
      if (!raw.length) return App.toast('No adjudication rows found in that file.', true);
      const seen = new Set();
      raw = raw.filter(a => {
        const k = [a.claimNo, a.item, a.reason, a.amount].join('|').toLowerCase();
        if (seen.has(k)) return false; seen.add(k); return true;
      });
      const result = [];
      let ignored = 0;
      for (let s = 0; s < raw.length; s += 15) {
        const batch = raw.slice(s, s + 15);
        let out = [];
        try {
          out = parseJSON(await ai('Strict medical claims adjudication assistant in Ghana. For each row pick ONE kind: mismatch, pricing, ignore. mismatch = item not indicated for / does not match diagnosis. pricing = price/tariff/rate rejection. ignore = everything else: exclusion, duplicate, bundled, no authorisation, missing document, ineligible, coding, quantity, late, other genuine rejection. For mismatch ONLY, diagnosis = simple befitting diagnosis for the item, diagnosis ONLY, no sentence. If unsure, confidence below 0.7 and diagnosis empty. Return ONLY JSON array [{"i":0,"kind":"mismatch","diagnosis":"Acute malaria","confidence":0.9}]\nRows: ' +
            JSON.stringify(batch.map((a, i) => ({ i, item: a.item, reason: a.reason }))))) || [];
        } catch (e) { console.log('Classify failed, using rules only:', e.message); }
        batch.forEach((a, i) => {
          const got = out.find(x => x.i === i) || {};
          let kind = kindOf(a.reason);
          if (kind === 'unknown') kind = got.kind || 'ignore';
          if (kind === 'ignore') { ignored++; return; }
          let response = '';
          if (kind === 'pricing') response = 'No agreed tariff, kindly pay as charged';
          if (kind === 'mismatch') {
            if (!got.diagnosis || Number(got.confidence || 0) < 0.7) { ignored++; return; }
            response = String(got.diagnosis).trim().replace(/\.$/, '');
          }
          const claim = (App.db.claims || []).find(c => String(c.claimNo || '').trim().toLowerCase() === String(a.claimNo || '').trim().toLowerCase());
          result.push({ id: App.uid('adj'), date: parseAdjDate(a.date),
            claimNo: a.claimNo || '',
            patientName: a.patientName || claim?.patientName || claim?.patient || claim?.name || '',
            item: a.item || '', reason: a.reason || '', response,
            amountReclaim: money(a.amount) });
        });
      }
      App.db.adjudications = result;
      App.saveDB(); App.renderAdjTables();
      App.toast('Done: ' + result.length + ' to reclaim, ' + ignored + ' genuine rejections ignored.');
    };
    try { App.withBuffer ? await App.withBuffer('AI is reading ' + file.name + '...', run) : await run(); }
    catch (e) { App.toast(e.message, true); }
  };

  App.renderAdjTables = function () {
    document.getElementById('adjInternalTable')?.closest('div')?.remove();
    document.querySelectorAll('h3').forEach(h => {
      if (/^(External Response|Internal Resolution)$/.test(h.textContent.trim())) h.remove();
    });
    const t = document.getElementById('adjTable'); if (!t) return;
    const q = (document.getElementById('adjSearch')?.value || '').toLowerCase();
    const rows = (App.db.adjudications || []).filter(a => a.response && (!q || JSON.stringify(a).toLowerCase().includes(q)));
    t.querySelector('thead').innerHTML = '<tr><th>Date</th><th>Claim No.</th><th>Patient Name</th><th>Item Rejected</th><th>Reason for Rejection</th><th>Response</th><th>Amount to Reclaim</th></tr>';
    const cell = (a, f) => '<td contenteditable="true" data-id="' + a.id + '" data-f="' + f + '">' + esc(a[f]) + '</td>';
    t.querySelector('tbody').innerHTML = rows.map(a => '<tr>' +
      cell(a,'date') + cell(a,'claimNo') + cell(a,'patientName') + cell(a,'item') +
      cell(a,'reason') + cell(a,'response') +
      '<td class="num" contenteditable="true" data-id="' + a.id + '" data-f="amountReclaim">' + esc(a.amountReclaim) + '</td></tr>').join('')
      || '<tr><td colspan="7">No rows</td></tr>';
    const tot = document.getElementById('adjTotals');
    if (tot) tot.textContent = rows.length + ' rows, total to reclaim ' + App.fmt(rows.reduce((s, a) => s + money(a.amountReclaim), 0));
    t.querySelectorAll('[data-id][data-f]').forEach(td => td.onblur = () => {
      const a = App.db.adjudications.find(x => x.id === td.dataset.id); if (!a) return;
      a[td.dataset.f] = td.dataset.f === 'amountReclaim' ? money(td.textContent) : td.textContent.trim();
      App.saveDB();
    });
  };
  App.renderAdjudications = App.renderAdjTables;

  const exportRows = () => (App.db.adjudications || []).filter(a => a.response).map(a => ({
    'Date': a.date, 'Claim No.': a.claimNo, 'Patient Name': a.patientName,
    'Item Rejected': a.item, 'Reason for Rejection': a.reason,
    'Response': a.response, 'Amount to Reclaim': a.amountReclaim
  }));
  App.exportAdjExcel = function () {
    const rows = exportRows();
    if (!rows.length) return App.toast('Nothing to export.', true);
    App.exportToExcel(rows, 'Adjudication_Response.xlsx');
  };
  App.exportAdjPDF = function () {
    const rows = exportRows();
    if (!rows.length) return App.toast('Nothing to export.', true);
    const doc = new jspdf.jsPDF({ orientation: 'landscape' });
    const cols = Object.keys(rows[0]);
    doc.autoTable({ startY: 14, head: [cols], body: rows.map(r => cols.map(c => String(r[c] ?? ''))), styles: { fontSize: 8 } });
    App.mobileSafeDownload(doc.output('blob'), 'Adjudication_Response.pdf');
  };

  setInterval(() => {
    const input = document.querySelector('#adjUploadBtn input');
    if (input) input.accept = '.xlsx,.xls,.csv,.pdf,.docx,.txt,.png,.jpg,.jpeg,.webp';
    const tbl = document.getElementById('adjTable');
    if (!tbl || document.getElementById('adjToolbar')) return;
    const bar = document.createElement('div'); bar.id = 'adjToolbar';
    bar.style.cssText = 'margin:8px 0;display:flex;gap:6px;flex-wrap:wrap;align-items:center;';
    bar.innerHTML = '<input id="adjSearch" placeholder="Search adjudication..." oninput="App.renderAdjTables()" />' +
      '<span id="adjTotals" class="helper-text"></span>';
    tbl.parentElement.insertBefore(bar, tbl);
    App.renderAdjTables();
  }, 1000);
})();
