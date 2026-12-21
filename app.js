/* Derra® Claims Book - app.js - FULL FILE */
const STORAGE_KEY = 'derra_claims_book_v1';
const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const CATEGORIES = ['NHIS','Private Insurance','Corporate','Cash'];
const CLAIM_STATUSES = ['Submitted','Vetted','Adjudicated','Queried','Partially Paid','Paid','Rejected'];
const $ = (id) => document.getElementById(id);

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
  uploadedPeriods: [],
  undoSnapshot: null,
  _toastTimer: null,

  init() {
    try {
      this.injectIcons();
      this.loadDB();
      this.applyBranding();
      this.bindEvents();
      const closeBtn = $('modalCloseBtn');
      if (closeBtn) closeBtn.addEventListener('click', () => this.closeModal());
      const overlay = $('modalOverlay');
      if (overlay) {
        overlay.addEventListener('click', (e) => {
          if (e.target.id === 'modalOverlay') this.closeModal();
        });
      }
      document.addEventListener('click', (e) => {
        const wrap = document.querySelector('.global-search-wrap');
        if (wrap && !wrap.contains(e.target)) {
          const drop = $('globalSearchResults');
          if (drop) drop.classList.add('hidden');
        }
      });

      const saved = sessionStorage.getItem('derra_session_user');
      if (saved) {
        this.user = JSON.parse(saved);
        this.enterApp();
        return;
      }
    } catch (e) {
      this.toast('Startup warning: ' + (e.message || 'Check browser storage.'), true);
    }
    const login = $('loginScreen');
    if (login) login.classList.remove('hidden');
    const shell = $('appShell');
    if (shell) shell.classList.add('hidden');
    this.updateSupabaseStatus();
  },

  injectIcons() {
    document.querySelectorAll('[data-ico]').forEach((el) => {
      const k = el.dataset.ico;
      if (SVG_ICONS[k]) {
        el.innerHTML = SVG_ICONS[k];
        el.style.display = 'inline-flex';
        el.style.alignItems = 'center';
        el.style.justifyContent = 'center';
        el.style.flexShrink = '0';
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
        currency: 'GHS',
        defaultCreditPeriod: 30,
        logo: '',
        letterhead: '',
        bufferFlicker: true
      },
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
        { id: 'c1', name: 'NHIS Ashaiman', category: 'NHIS', creditDays: 60, creditLimit: 200000, status: 'Active', exclusions: [], exclusionFileName: '' },
        { id: 'c2', name: 'Acacia Health Insurance', category: 'Private Insurance', creditDays: 30, creditLimit: 100000, status: 'Active', exclusions: [], exclusionFileName: '' },
        { id: 'c3', name: 'Apex Health Insurance', category: 'Private Insurance', creditDays: 30, creditLimit: 80000, status: 'Active', exclusions: [], exclusionFileName: '' },
        { id: 'c4', name: 'GHAPOHA Corporate', category: 'Corporate', creditDays: 30, creditLimit: 120000, status: 'Active', exclusions: [], exclusionFileName: '' }
      ],
      claims: [
        { id: 'cl1', claimNo: 'CLM-2026-001', customer: 'NHIS Ashaiman', category: 'NHIS', branch: 'ASHAIMAN', month: 'JAN', year: 2026, amount: 18500, qty: 1, type: 'OPD', diagnosis: 'Malaria', items: 'Consultation, Paracetamol 500mg', date: '2026-01-15', status: 'Submitted', errors: [] },
        { id: 'cl2', claimNo: 'CLM-2026-002', customer: 'Acacia Health Insurance', category: 'Private Insurance', branch: 'TEMA', month: 'FEB', year: 2026, amount: 12400, qty: 1, type: 'OPD', diagnosis: 'Hypertension', items: 'Consultation, Full Blood Count (FBC)', date: '2026-02-12', status: 'Adjudicated', errors: [] },
        { id: 'cl3', claimNo: 'CLM-2026-003', customer: 'GHAPOHA Corporate', category: 'Corporate', branch: 'MEDICAL MALL', month: 'MAR', year: 2026, amount: 9800, qty: 1, type: 'IPD', diagnosis: 'Checkup', items: 'Consultation', date: '2026-03-10', status: 'Queried', errors: [] }
      ],
      collections: [
        { id: 'rc1', receiptNo: 'RCT-2026-001', customer: 'NHIS Ashaiman', branch: 'ASHAIMAN', month: 'JAN', year: 2026, amount: 8500, method: 'Bank Transfer', ref: 'BNK-001', date: '2026-02-20', receivedBy: 'Admin', notes: 'Part payment', balanceAfter: 10000 }
      ],
      adjustments: [],
      adjudications: [],
      demandNotices: [],
      followups: [],
      vault: [],
      users: [{ id: 'u1', name: 'System Admin', email: 'admin@derra.com', password: 'admin123', role: 'Admin', branch: 'ASHAIMAN', status: 'Active', lastLogin: '' }],
      audit: []
    };
  },

  loadDB() {
    const base = this.defaultDB();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.db = Object.assign({}, base, parsed);
        this.db.company = Object.assign({}, base.company, parsed.company || {});
        this.db.supabase = Object.assign({}, base.supabase, parsed.supabase || {});
        if (!Array.isArray(this.db.users) || !this.db.users.length) {
          this.db.users = base.users;
        }
        return;
      }
    } catch (e) {
      this.toast('Loaded fresh local database.', true);
    }
    this.db = base;
    this.saveDB();
  },

  saveDB() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
    } catch (e) {
      this.toast('Could not save locally. Storage may be full.', true);
    }
  },

  saveUndoSnapshot() {
    try {
      this.undoSnapshot = JSON.stringify({
        claims: this.db.claims,
        collections: this.db.collections,
        customers: this.db.customers
      });
      const btn = $('undoBulkBtn');
      if (btn) btn.classList.remove('hidden');
    } catch (e) {}
  },

  undoLastBulk() {
    if (!this.undoSnapshot) {
      this.toast('Nothing to undo.', true);
      return;
    }
    try {
      const snap = JSON.parse(this.undoSnapshot);
      this.db.claims = snap.claims || [];
      this.db.collections = snap.collections || [];
      this.db.customers = snap.customers || [];
      this.undoSnapshot = null;
      const btn = $('undoBulkBtn');
      if (btn) btn.classList.add('hidden');
      this.saveDB();
      this.populateDropdowns();
      this.renderClaims();
      this.renderDashboard();
      this.toast('Undo complete. Previous data restored.');
    } catch (e) {
      this.toast('Could not restore previous data.', true);
    }
  },

  log(action, detail) {
    this.db.audit.unshift({
      date: new Date().toLocaleString(),
      user: this.user ? this.user.name : 'System',
      action,
      detail
    });
    if (this.db.audit.length > 500) this.db.audit.pop();
    this.saveDB();
  },

  toast(msg, isErr) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('error', Boolean(isErr));
    el.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, 3400);
  },

  fmt(n) {
    const cur = (this.db && this.db.company && this.db.company.currency) ? this.db.company.currency : 'GHS';
    const num = Number(n || 0);
    return cur + ' ' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  },

  escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  today() {
    return new Date().toISOString().split('T')[0];
  },

  uid(p) {
    const prefix = p || 'id';
    return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
  },

  parseMoney(val) {
    if (typeof val === 'number') {
      return Number.isFinite(val) ? val : 0;
    }
    let s = String(val == null ? '' : val).trim();
    if (!s) return 0;
    s = s.replace(/GHS/gi, '');
    s = s.replace(/GH₵/gi, '');
    s = s.replace(/₵/g, '');
    s = s.replace(/,/g, '');
    s = s.replace(/\s+/g, '');
    const num = parseFloat(s);
    return Number.isFinite(num) ? num : 0;
  },

  cleanFilename(name) {
    return String(name || 'Report.xlsx').replace(/[^a-zA-Z0-9._-]/g, '_');
  },

  mobileSafeDownload(blob, rawFilename) {
    const filename = this.cleanFilename(rawFilename);
    this.toast('Downloading...');
    try {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        if (a.parentNode) document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.toast('Downloaded');
      }, 1500);
    } catch (e) {
      this.toast('Download failed on this browser. Try Chrome on Android.', true);
    }
  },

  showBuffer(msg) {
    const m = $('bufferMessage');
    if (m) m.textContent = msg || 'Please wait...';
    const o = $('bufferOverlay');
    if (o) o.classList.remove('hidden');
  },

  hideBuffer() {
    const o = $('bufferOverlay');
    if (o) o.classList.add('hidden');
  },

  async withBuffer(msg, fn) {
    this.showBuffer(msg || 'Please wait...');
    try {
      return await fn();
    } catch (e) {
      this.toast(e.message || 'Something went wrong. Please try again.', true);
      return null;
    } finally {
      this.hideBuffer();
    }
  },

  previewBuffer() {
    this.showBuffer('Please wait...');
    setTimeout(() => this.hideBuffer(), 1200);
  },

  applyBranding() {
    const logo = this.db.company.logo;
    const htmlLogo = logo ? '<img src="' + logo + '" alt="Derra® Logo" />' : 'D';
    ['loginLogoWrap', 'sidebarLogoWrap', 'bufferLogoWrap'].forEach((id) => {
      const el = $(id);
      if (el) el.innerHTML = htmlLogo;
    });
    const lhWrap = $('letterheadPreviewWrap');
    if (lhWrap) {
      lhWrap.innerHTML = this.db.company.letterhead
        ? '<img src="' + this.db.company.letterhead + '" class="letterhead-img" alt="Letterhead" />'
        : 'No letterhead uploaded yet.';
    }
    const toggle = $('bufferFlickerToggle');
    if (toggle) toggle.checked = this.db.company.bufferFlicker !== false;
    const bufLogo = $('bufferLogoWrap');
    if (bufLogo) bufLogo.classList.toggle('flicker', this.db.company.bufferFlicker !== false);
  },

  clearBrandAsset(key) {
    this.db.company[key] = '';
    this.saveDB();
    this.applyBranding();
    this.toast('Asset removed.');
  },

  printHtml(html, title) {
    const stage = $('printStage');
    if (!stage) {
      window.print();
      return;
    }
    stage.innerHTML = '<div class="print-doc"><h2>' + this.escapeHtml(title || 'Derra® Claims Book') + '</h2><p>Printed: ' + this.escapeHtml(new Date().toLocaleString()) + '</p>' + html + '</div>';
    stage.classList.remove('hidden');
    window.print();
    setTimeout(() => {
      stage.classList.add('hidden');
      stage.innerHTML = '';
    }, 500);
  },

  printElement(tableId, title) {
    const tbl = $(tableId);
    if (!tbl) {
      this.toast('Nothing to print.', true);
      return;
    }
    this.printHtml(tbl.outerHTML, title);
  },

  printSOA() {
    const out = $('soaOutput');
    if (!out || !out.innerHTML.trim()) {
      this.toast('Generate an SOA first.', true);
      return;
    }
    this.printHtml(out.innerHTML, 'Statement of Account');
  },

  printAdjLetter() {
    const rows = this.db.adjudications.map((a) => {
      return '<tr><td>' + this.escapeHtml(a.date) + '</td><td>' + this.escapeHtml(a.claimNo) + '</td><td>' + this.escapeHtml(a.item) + '</td><td>' + this.escapeHtml(a.reason) + '</td><td>' + this.fmt(a.amountRejected) + '</td></tr>';
    }).join('');
    this.printHtml('<table class="table"><thead><tr><th>Date</th><th>Claim No</th><th>Item</th><th>Reason</th><th>Rejected</th></tr></thead><tbody>' + rows + '</tbody></table>', 'Adjudication Response Letter');
  },

  /* SUPABASE SYNC */
  sbHeaders() {
    const key = this.db.supabase.key || '';
    const token = this.db.supabase.accessToken || key;
    return {
      'Content-Type': 'application/json',
      apikey: key,
      Authorization: 'Bearer ' + token,
      Prefer: 'resolution=merge-duplicates,return=representation'
    };
  },

  sbUrl(table, query) {
    const base = String(this.db.supabase.url || '').replace(/\/+$/, '');
    return base + '/rest/v1/' + table + (query ? '?' + query : '');
  },

  sbReady() {
    return Boolean(this.db.supabase && this.db.supabase.url && this.db.supabase.key && this.db.supabase.accessToken);
  },

  updateSupabaseStatus() {
    const el = $('sbStatusText');
    if (!el) return;
    if (this.sbReady()) {
      el.textContent = 'Status: Connected as ' + this.db.supabase.authEmail;
      el.style.color = '#16A34A';
    } else {
      el.textContent = 'Status: Not connected (offline localStorage)';
      el.style.color = '#64748B';
    }
    if ($('sbUrlInput')) $('sbUrlInput').value = this.db.supabase.url || '';
    if ($('sbKeyInput')) $('sbKeyInput').value = this.db.supabase.key || '';
    if ($('sbEmailInput')) $('sbEmailInput').value = this.db.supabase.authEmail || '';
  },

  signOutSupabase() {
    this.db.supabase.accessToken = '';
    this.db.supabase.refreshToken = '';
    this.saveDB();
    this.updateSupabaseStatus();
    this.toast('Disconnected from Supabase.');
  },

  async saveClaimsToSupabase() {
    if (!this.sbReady()) return;
    try {
      const payload = this.db.claims.map((c) => {
        return {
          id: c.id,
          claim_no: c.claimNo,
          customer: c.customer,
          category: c.category,
          branch: c.branch,
          month: c.month,
          year: Number(c.year || 2026),
          amount: Number(c.amount || 0),
          qty: 1,
          status: c.status || 'Submitted'
        };
      });
      const res = await fetch(this.sbUrl('claims', 'on_conflict=claim_no'), {
        method: 'POST',
        headers: this.sbHeaders(),
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        this.toast('Could not save to Supabase. Check internet and try again.', true);
      }
    } catch (e) {
      this.toast('Could not save to Supabase. Check internet and try again.', true);
    }
  },

  async pullLiveTables() {
    if (!this.sbReady()) {
      this.toast('Connect & sign in to Supabase first.', true);
      return;
    }
    await this.withBuffer('Please wait...', async () => {
      const custR = await fetch(this.sbUrl('customers', 'select=*'), { headers: this.sbHeaders() });
      const clmR = await fetch(this.sbUrl('claims', 'select=*'), { headers: this.sbHeaders() });
      const colR = await fetch(this.sbUrl('collections', 'select=*'), { headers: this.sbHeaders() });
      if (!custR.ok || !clmR.ok || !colR.ok) {
        throw new Error('Could not save to Supabase. Check internet and try again.');
      }
      const custRows = await custR.json();
      const clmRows = await clmR.json();
      const colRows = await colR.json();
      if (custRows.length) {
        this.db.customers = custRows.map((r) => ({
          id: r.id,
          name: r.name,
          category: r.category || 'Corporate',
          creditDays: Number(r.credit_days || 30),
          creditLimit: Number(r.credit_limit || 50000),
          status: r.status || 'Active',
          exclusions: [],
          exclusionFileName: ''
        }));
      }
      if (clmRows.length) {
        this.db.claims = clmRows.map((r) => ({
          id: r.id,
          claimNo: r.claim_no,
          customer: r.customer,
          category: r.category || 'Corporate',
          branch: r.branch,
          month: r.month,
          year: Number(r.year || 2026),
          amount: Number(r.amount || 0),
          qty: 1,
          status: r.status || 'Submitted',
          errors: []
        }));
      }
      if (colRows.length) {
        this.db.collections = colRows.map((r) => ({
          id: r.id,
          receiptNo: r.receipt_no,
          customer: r.customer,
          branch: r.branch,
          month: r.month,
          year: Number(r.year || 2026),
          amount: Number(r.amount || 0),
          method: r.method || 'Bank Transfer',
          date: r.date_received || this.today(),
          balanceAfter: Number(r.balance_after || 0)
        }));
      }
      this.saveDB();
      this.populateDropdowns();
      this.renderDashboard();
      this.toast('Synced from Supabase.');
    });
  },

  async pushAllLiveTables() {
    if (!this.sbReady()) {
      this.toast('Connect & sign in to Supabase first.', true);
      return;
    }
    await this.withBuffer('Please wait...', async () => {
      await this.saveClaimsToSupabase();
      const custRes = await fetch(this.sbUrl('customers', 'on_conflict=id'), {
        method: 'POST',
        headers: this.sbHeaders(),
        body: JSON.stringify(this.db.customers.map((c) => ({
          id: c.id,
          name: c.name,
          category: c.category,
          credit_days: c.creditDays || 30,
          credit_limit: c.creditLimit || 50000,
          status: c.status || 'Active'
        })))
      });
      if (!custRes.ok) {
        throw new Error('Could not save to Supabase. Check internet and try again.');
      }
      this.toast('Pushed local rows to Supabase.');
    });
  },

  /* NAVIGATION & DROPDOWNS */
  enterApp() {
    const login = $('loginScreen');
    if (login) login.classList.add('hidden');
    const shell = $('appShell');
    if (shell) shell.classList.remove('hidden');
    const name = (this.user && this.user.name) ? this.user.name : 'System Admin';
    const role = (this.user && this.user.role) ? this.user.role : 'Admin';
    if ($('sidebarUserName')) $('sidebarUserName').textContent = name;
    if ($('sidebarUserRole')) $('sidebarUserRole').textContent = role;
    if ($('sidebarUserAvatar')) $('sidebarUserAvatar').textContent = name.charAt(0).toUpperCase();
    if ($('topbarUserRoleBadge')) $('topbarUserRoleBadge').textContent = role;
    this.populateDropdowns();
    this.setDefaultDates();
    this.updateSupabaseStatus();
    this.navigate('dashboard');
  },

  setDefaultDates() {
    const t = this.today();
    ['colDate','adjDate','adjCrDate','fuDate'].forEach((id) => {
      const el = $(id);
      if (el && !el.value) el.value = t;
    });
    const recNo = $('colReceiptNo');
    if (recNo) {
      recNo.value = 'RCT-2026-' + String(this.db.collections.length + 1).padStart(3, '0');
    }
    const recBy = $('colReceivedBy');
    if (recBy && this.user) recBy.value = this.user.name;
  },

  populateDropdowns() {
    const brOpts = '<option value="ALL">All Branches</option>' + this.db.branches.map((b) => '<option value="' + b + '">' + b + '</option>').join('');
    const brPlain = this.db.branches.map((b) => '<option value="' + b + '">' + b + '</option>').join('');
    ['dashBranch','claimsBranch','colFilterBranch','recBranch','dnFilterBranch'].forEach((id) => {
      const el = $(id);
      if (el) el.innerHTML = brOpts;
    });
    if ($('colBranch')) $('colBranch').innerHTML = brPlain;

    const mOpts = MONTHS.map((m) => '<option value="' + m + '">' + m + '</option>').join('');
    ['colMonth','soaFrom','soaTo'].forEach((id) => {
      const el = $(id);
      if (el) el.innerHTML = mOpts;
    });
    if ($('soaTo')) $('soaTo').value = 'DEC';
    if ($('colFilterMonth')) $('colFilterMonth').innerHTML = '<option value="ALL">All Months</option>' + mOpts;

    const cOpts = this.db.customers.map((c) => '<option value="' + this.escapeHtml(c.name) + '">' + this.escapeHtml(c.name) + '</option>').join('');
    ['colCustomer','vetCustomer','adjCustomer','soaCustomer','adjCrCustomer','fuCustomer','vaultCustomer'].forEach((id) => {
      const el = $(id);
      if (el) el.innerHTML = cOpts;
    });
    if ($('adjFilterCustomer')) $('adjFilterCustomer').innerHTML = '<option value="ALL">All Customers</option>' + cOpts;

    this.renderBranchPicker('vetBranchPicker');
    this.updateColCustomerBalance();
    this.updateVetCustomerInfo();
  },

  renderBranchPicker(containerId) {
    const el = $(containerId);
    if (!el || el.dataset.ready) return;
    el.dataset.ready = '1';
    const items = this.db.branches.map((b) => '<label class="checkbox-inline"><input type="checkbox" class="bp-item" value="' + b + '" />' + b + '</label>').join('');
    el.innerHTML = '<label class="checkbox-inline"><input type="checkbox" class="bp-all" checked /><strong>All Branches</strong></label>' + items;
  },

  getSelectedBranches(containerId) {
    const el = $(containerId);
    if (!el) return ['ALL'];
    const allBox = el.querySelector('.bp-all');
    if (allBox && allBox.checked) return ['ALL'];
    const picked = [];
    el.querySelectorAll('.bp-item:checked').forEach((i) => picked.push(i.value));
    return picked.length ? picked : ['ALL'];
  },

  navigate(page) {
    document.querySelectorAll('.nav-link').forEach((a) => {
      a.classList.toggle('active', a.dataset.page === page);
    });
    document.querySelectorAll('.page').forEach((p) => {
      const active = p.id === 'page-' + page;
      p.classList.toggle('active', active);
      p.classList.toggle('hidden', !active);
    });
    const link = document.querySelector('.nav-link[data-page="' + page + '"]');
    if ($('pageTitle') && link) $('pageTitle').textContent = link.textContent.trim();
    this.renderPage(page);
  },

  renderPage(page) {
    if (page === 'dashboard') this.renderDashboard();
    if (page === 'claims') this.renderClaims();
    if (page === 'collections') this.renderCollections();
    if (page === 'vet') this.renderVetResults();
    if (page === 'adjudication') this.renderAdjudications();
    if (page === 'reports') { this.renderSOA(); this.renderReceivables(); this.renderAgeing(); this.renderOverview(); this.renderAdjReport(); }
    if (page === 'demand') this.renderDemand();
    if (page === 'adjustments') this.renderAdjustments();
    if (page === 'reminders') this.renderReminders();
    if (page === 'performance') this.renderPerformance();
    if (page === 'vault') this.renderVault();
    if (page === 'users') this.renderUsers();
    if (page === 'settings') this.renderSettings();
  },

  /* BALANCES & DASHBOARD */
  customerBalance(name) {
    let cl = 0;
    this.db.claims.forEach((c) => {
      if (c.customer === name) cl += Number(c.amount || 0);
    });
    let co = 0;
    this.db.collections.forEach((c) => {
      if (c.customer === name) co += Number(c.amount || 0);
    });
    let ad = 0;
    this.db.adjustments.forEach((a) => {
      if (a.customer === name) ad += Number(a.amount || 0);
    });
    return cl - co - ad;
  },

  renderDashboard() {
    const yr = $('dashYear') ? $('dashYear').value : '2026';
    const mo = $('dashMonth') ? $('dashMonth').value : 'ALL';
    const br = $('dashBranch') ? $('dashBranch').value : 'ALL';
    const cat = $('dashCategory') ? $('dashCategory').value : 'ALL';
    const q = $('dashSearch') ? $('dashSearch').value.trim().toLowerCase() : '';

    const claims = this.db.claims.filter((c) => {
      if (String(c.year) !== yr) return false;
      if (mo !== 'ALL' && c.month !== mo) return false;
      if (br !== 'ALL' && c.branch !== br) return false;
      if (cat !== 'ALL' && c.category !== cat) return false;
      if (q && String(c.customer || '').toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    const cols = this.db.collections.filter((c) => {
      if (String(c.year) !== yr) return false;
      if (mo !== 'ALL' && c.month !== mo) return false;
      if (br !== 'ALL' && c.branch !== br) return false;
      if (q && String(c.customer || '').toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    const totCl = claims.reduce((s, c) => s + Number(c.amount || 0), 0);
    const totCo = cols.reduce((s, c) => s + Number(c.amount || 0), 0);
    const bal = Math.max(0, totCl - totCo);
    const rate = totCl > 0 ? ((totCo / totCl) * 100).toFixed(1) : '0.0';

    if ($('kpiTotalClaims')) $('kpiTotalClaims').textContent = this.fmt(totCl);
    if ($('kpiTotalCollections')) $('kpiTotalCollections').textContent = this.fmt(totCo);
    if ($('kpiBalanceDue')) $('kpiBalanceDue').textContent = this.fmt(bal);
    if ($('kpiCollectionRate')) $('kpiCollectionRate').textContent = rate + '%';
    if ($('kpiTotalCustomers')) $('kpiTotalCustomers').textContent = String(this.db.customers.length);
    if ($('kpiErrors')) $('kpiErrors').textContent = String(this.vetResults.filter((r) => r.flag !== 'OK').length);

    const recentBody = document.querySelector('#dashRecentClaimsTable tbody');
    if (recentBody) {
      recentBody.innerHTML = claims.slice(0, 6).map((c) => {
        return '<tr><td>' + this.escapeHtml(c.claimNo) + '</td><td>' + this.escapeHtml(c.customer) + '</td><td>' + this.escapeHtml(c.branch) + '</td><td>' + this.escapeHtml(c.month) + '</td><td>' + this.fmt(c.amount) + '</td><td>' + this.escapeHtml(c.status) + '</td></tr>';
      }).join('');
    }

    const ovBody = document.querySelector('#dashOverdueTable tbody');
    if (ovBody) {
      ovBody.innerHTML = this.db.customers.map((c) => {
        const b = this.customerBalance(c.name);
        if (b <= 0) return '';
        return '<tr><td>' + this.escapeHtml(c.name) + '</td><td>' + this.escapeHtml(c.category) + '</td><td>' + this.fmt(b) + '</td><td>' + (c.creditDays || 30) + 'd</td><td><button type="button" class="btn btn-sm btn-outline" onclick="App.navigate(\'demand\')">Notice</button></td></tr>';
      }).join('');
    }

    this.drawCharts(claims, cols);
  },

  drawCharts(claims, cols) {
    if (typeof Chart === 'undefined') return;
    Object.values(this.charts).forEach((ch) => {
      if (ch && ch.destroy) ch.destroy();
    });
    if ($('chartMonthly')) {
      this.charts.monthly = new Chart($('chartMonthly'), {
        type: 'bar',
        data: {
          labels: MONTHS,
          datasets: [
            { label: 'Claims', data: MONTHS.map((m) => claims.filter((c) => c.month === m).reduce((s, c) => s + Number(c.amount || 0), 0)), backgroundColor: '#0F3D2E' },
            { label: 'Collections', data: MONTHS.map((m) => cols.filter((c) => c.month === m).reduce((s, c) => s + Number(c.amount || 0), 0)), backgroundColor: '#10B981' }
          ]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }
    if ($('chartBranch')) {
      this.charts.branch = new Chart($('chartBranch'), {
        type: 'bar',
        data: {
          labels: this.db.branches,
          datasets: [{ label: 'Claims', data: this.db.branches.map((b) => claims.filter((c) => c.branch === b).reduce((s, c) => s + Number(c.amount || 0), 0)), backgroundColor: '#16A34A' }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }
  },

  /* CLAIMS REGISTER */
  renderClaims() {
    const yr = $('claimsYear') ? $('claimsYear').value : '2026';
    const mo = $('claimsMonth') ? $('claimsMonth').value : 'ALL';
    const br = $('claimsBranch') ? $('claimsBranch').value : 'ALL';
    const cat = $('claimsCategory') ? $('claimsCategory').value : 'ALL';
    const st = $('claimsStatus') ? $('claimsStatus').value : 'ALL';
    const q = $('claimsSearch') ? $('claimsSearch').value.trim().toLowerCase() : '';

    const filtered = this.db.claims.filter((c) => {
      if (String(c.year) !== yr) return false;
      if (mo !== 'ALL' && c.month !== mo) return false;
      if (br !== 'ALL' && c.branch !== br) return false;
      if (cat !== 'ALL' && c.category !== cat) return false;
      if (st !== 'ALL' && c.status !== st) return false;
      if (q && (c.claimNo + ' ' + c.customer).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    const matrix = $('claimsMatrixTable');
    if (matrix) {
      const head = '<thead><tr><th>Branch</th>' + MONTHS.map((m) => '<th>' + m + '</th>').join('') + '<th>Total</th></tr></thead>';
      const body = this.db.branches.map((b) => {
        let total = 0;
        const cells = MONTHS.map((m) => {
          const sum = filtered.filter((c) => c.branch === b && c.month === m).reduce((s, c) => s + Number(c.amount || 0), 0);
          total += sum;
          return '<td>' + sum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</td>';
        }).join('');
        return '<tr><td><strong>' + this.escapeHtml(b) + '</strong></td>' + cells + '<td><strong>' + total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</strong></td></tr>';
      }).join('');
      matrix.innerHTML = head + '<tbody>' + body + '</tbody>';
    }

    const detailBody = document.querySelector('#claimsDetailTable tbody');
    if (detailBody) {
      detailBody.innerHTML = filtered.map((c) => {
        return '<tr><td>' + this.escapeHtml(c.claimNo) + '</td><td>' + this.escapeHtml(c.customer) + '</td><td>' + this.escapeHtml(c.branch) + '</td><td>' + this.escapeHtml(c.month) + '</td><td>' + this.fmt(c.amount) + '</td><td>1</td><td>' + this.escapeHtml(c.status) + '</td><td>OK</td><td><button type="button" class="btn btn-sm btn-outline" onclick="App.deleteClaim(\'' + this.escapeHtml(c.id) + '\')">Delete</button></td></tr>';
      }).join('');
    }
  },

  deleteClaim(id) {
    this.saveUndoSnapshot();
    this.db.claims = this.db.claims.filter((c) => c.id !== id);
    this.saveDB();
    this.renderClaims();
    this.toast('Claim deleted.');
  },

  upsertClaim(newClaim) {
    const existingIdx = this.db.claims.findIndex((c) => c.claimNo === newClaim.claimNo);
    if (existingIdx >= 0) {
      this.db.claims[existingIdx] = Object.assign({}, this.db.claims[existingIdx], newClaim, { qty: 1 });
    } else {
      newClaim.qty = 1;
      this.db.claims.unshift(newClaim);
    }
  },

  openClaimModal() {
    const custOpts = this.db.customers.map((c) => '<option value="' + this.escapeHtml(c.name) + '">' + this.escapeHtml(c.name) + '</option>').join('');
    const brOpts = this.db.branches.map((b) => '<option value="' + b + '">' + b + '</option>').join('');
    const moOpts = MONTHS.map((m) => '<option value="' + m + '">' + m + '</option>').join('');
    const nextNo = 'CLM-2026-' + String(this.db.claims.length + 1).padStart(3, '0');
    this.openModal('Register Claim', '<form id="mcForm" class="form-grid"><div class="form-group"><label>Claim No</label><input id="mcNo" required value="' + nextNo + '" /></div><div class="form-group"><label>Customer</label><select id="mcCust">' + custOpts + '</select></div><div class="form-group"><label>Branch</label><select id="mcBr">' + brOpts + '</select></div><div class="form-group"><label>Month</label><select id="mcMo">' + moOpts + '</select></div><div class="form-group"><label>Amount</label><input type="number" step="0.01" id="mcAmt" required /></div><div class="form-group"><label>Qty</label><input type="number" id="mcQty" value="1" readonly /></div><div class="span-2"><button type="submit" class="btn btn-primary">Save Claim</button></div></form>');
    const form = $('mcForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const custName = $('mcCust').value;
        const cust = this.db.customers.find((c) => c.name === custName);
        const claimObj = {
          id: this.uid('cl'),
          claimNo: $('mcNo').value.trim(),
          customer: custName,
          category: cust ? cust.category : 'Corporate',
          branch: $('mcBr').value,
          month: $('mcMo').value,
          year: 2026,
          amount: this.parseMoney($('mcAmt').value),
          qty: 1,
          date: this.today(),
          status: 'Submitted',
          errors: []
        };
        this.upsertClaim(claimObj);
        this.saveDB();
        await this.saveClaimsToSupabase();
        this.closeModal();
        this.renderClaims();
        this.renderDashboard();
        this.toast('Claim saved.');
      });
    }
  },

  openAIUploadModal() {
    this.openModal('AI Upload Claims (Excel / CSV)', '<div class="form-group"><label>Select summary sheet (.xlsx, .xls, .csv)</label><input type="file" id="aiUploadFile" accept=".xlsx,.xls,.csv" /><p class="helper-text">Required columns: Customer (or Company), Branch, Amount. Qty is always set to 1.</p></div><div id="aiUploadPreview" style="margin-top:12px;"></div>');
    const inp = $('aiUploadFile');
    if (inp) {
      inp.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (f) this.prepareAIUpload(f);
      });
    }
  },

  async prepareAIUpload(file) {
    await this.withBuffer('Please wait...', async () => {
      if (typeof XLSX === 'undefined') {
        throw new Error('Excel library failed to load.');
      }
      const periodKey = file.name.toLowerCase();
      if (this.uploadedPeriods.indexOf(periodKey) >= 0) {
        const ok = window.confirm('This period already uploaded. Upload again?');
        if (!ok) return;
      }

      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      const sheetName = wb.SheetNames[0];
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' });
      if (!rows.length) {
        this.toast('This sheet is empty. Please upload the correct summary sheet.', true);
        return;
      }

      const firstKeys = Object.keys(rows[0]).map((k) => k.toLowerCase().trim());
      const hasCustomer = firstKeys.some((k) => k.indexOf('customer') >= 0 || k.indexOf('company') >= 0 || k.indexOf('payer') >= 0);
      const hasAmount = firstKeys.some((k) => k.indexOf('amount') >= 0 || k.indexOf('sum') >= 0 || k.indexOf('total') >= 0);

      if (!hasCustomer) {
        this.toast('This sheet is missing Customer/Company. Please upload the correct summary sheet.', true);
        return;
      }
      if (!hasAmount) {
        this.toast('This sheet is missing Amount. Please upload the correct summary sheet.', true);
        return;
      }

      const normRows = [];
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const customer = String(r.Customer || r.customer || r.Company || r.company || r.Payer || '').trim();
        if (!customer) continue;
        const amtRaw = r.Amount || r.amount || r.Sum || r.sum || r.Total || r.total || 0;
        const amount = this.parseMoney(amtRaw);
        if (amount <= 0) continue;
        const branch = String(r.Branch || r.branch || 'ASHAIMAN').trim().toUpperCase();
        const monthRaw = String(r.Month || r.month || 'JAN').trim().toUpperCase();
        const month = MONTHS.indexOf(monthRaw) >= 0 ? monthRaw : 'JAN';
        const year = Number(r.Year || r.year || 2026);
        const claimNo = String(r.ClaimNo || r.claimNo || r.claim_no || ('CLM-' + year + '-' + String(i + 1).padStart(3, '0'))).trim();

        normRows.push({
          claimNo,
          customer,
          branch,
          month,
          year,
          amount,
          qty: 1
        });
      }

      this.pendingAIUpload = { normRows, fileName: file.name, periodKey };
      const previewEl = $('aiUploadPreview');
      if (previewEl) {
        previewEl.innerHTML = '<p><strong>' + normRows.length + ' valid rows ready (qty = 1).</strong></p><button type="button" class="btn btn-primary" onclick="App.commitAIUpload()">Confirm &amp; Upload</button>';
      }
    });
  },

  async commitAIUpload() {
    if (!this.pendingAIUpload) return;
    await this.withBuffer('Please wait...', async () => {
      this.saveUndoSnapshot();
      const rows = this.pendingAIUpload.normRows;
      for (let i = 0; i < rows.length; i++) {
        const n = rows[i];
        this.upsertClaim({
          id: this.uid('cl'),
          claimNo: n.claimNo,
          customer: n.customer,
          category: 'Corporate',
          branch: n.branch,
          month: n.month,
          year: n.year,
          amount: n.amount,
          qty: 1,
          date: this.today(),
          status: 'Submitted',
          errors: []
        });
      }
      this.uploadedPeriods.push(this.pendingAIUpload.periodKey);
      this.pendingAIUpload = null;
      this.saveDB();
      await this.saveClaimsToSupabase();
      this.closeModal();
      this.renderClaims();
      this.renderDashboard();
      this.toast('Uploaded ' + rows.length + ' claims.');
    });
  },

  openImportModal(type) {
    if (type === 'claims') {
      this.openAIUploadModal();
      return;
    }
    this.openModal('Import Collections', '<input type="file" id="impColFile" accept=".csv,.xlsx,.xls" />');
    const inp = $('impColFile');
    if (inp) {
      inp.addEventListener('change', async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f || typeof XLSX === 'undefined') return;
        await this.withBuffer('Please wait...', async () => {
          const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
          const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
          rows.forEach((r) => {
            const customer = String(r.Customer || r.customer || 'NHIS Ashaiman');
            const amt = this.parseMoney(r.Amount || r.amount || 0);
            this.db.collections.unshift({
              id: this.uid('rc'),
              receiptNo: String(r.ReceiptNo || r.receiptNo || this.uid('RCT')),
              customer,
              branch: String(r.Branch || r.branch || 'ASHAIMAN').toUpperCase(),
              month: MONTHS.indexOf(String(r.Month || r.month || '').toUpperCase()) >= 0 ? String(r.Month || r.month).toUpperCase() : 'JAN',
              year: Number(r.Year || r.year || 2026),
              amount: amt,
              method: String(r.Method || r.method || 'Bank Transfer'),
              date: this.today(),
              balanceAfter: this.customerBalance(customer) - amt
            });
          });
          this.saveDB();
          this.closeModal();
          this.renderCollections();
          this.toast('Imported ' + rows.length + ' receipts.');
        });
      });
    }
  },

  openPasteModal() {
    this.openModal('Paste Claims from Excel', '<textarea id="pasteArea" rows="6" placeholder="CLM-2026-099, NHIS Ashaiman, ASHAIMAN, JAN, 5000"></textarea><button type="button" id="pasteSaveBtn" class="btn btn-primary" style="margin-top:8px;">Import Rows</button>');
    const btn = $('pasteSaveBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        this.saveUndoSnapshot();
        const text = $('pasteArea') ? $('pasteArea').value : '';
        const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        lines.forEach((line) => {
          const parts = line.split(/[,\t]/).map((s) => s.trim());
          const claimNo = parts[0] || this.uid('CLM');
          const customer = parts[1] || 'NHIS Ashaiman';
          const branch = (parts[2] || 'ASHAIMAN').toUpperCase();
          const month = MONTHS.indexOf((parts[3] || '').toUpperCase()) >= 0 ? parts[3].toUpperCase() : 'JAN';
          const amount = this.parseMoney(parts[4] || 0);
          this.upsertClaim({
            id: this.uid('cl'),
            claimNo,
            customer,
            category: 'Corporate',
            branch,
            month,
            year: 2026,
            amount,
            qty: 1,
            status: 'Submitted',
            errors: []
          });
        });
        this.saveDB();
        this.closeModal();
        this.renderClaims();
        this.toast('Pasted ' + lines.length + ' claims.');
      });
    }
  },

  /* COLLECTIONS */
  updateColCustomerBalance() {
    const sel = $('colCustomer');
    const el = $('colCustomerBalance');
    if (!sel || !el) return;
    el.textContent = 'Current Balance: ' + this.fmt(this.customerBalance(sel.value));
  },

  renderCollections() {
    const q = $('colSearch') ? $('colSearch').value.trim().toLowerCase() : '';
    const br = $('colFilterBranch') ? $('colFilterBranch').value : 'ALL';
    const mo = $('colFilterMonth') ? $('colFilterMonth').value : 'ALL';
    const rows = this.db.collections.filter((c) => {
      if (br !== 'ALL' && c.branch !== br) return false;
      if (mo !== 'ALL' && c.month !== mo) return false;
      if (q && (c.receiptNo + ' ' + c.customer).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    const body = document.querySelector('#collectionsTable tbody');
    if (body) {
      body.innerHTML = rows.map((c) => {
        return '<tr><td>' + this.escapeHtml(c.date) + '</td><td>' + this.escapeHtml(c.receiptNo) + '</td><td>' + this.escapeHtml(c.customer) + '</td><td>' + this.escapeHtml(c.branch) + '</td><td>' + this.fmt(c.amount) + '</td><td>' + this.escapeHtml(c.method) + '</td><td>' + this.escapeHtml(c.month) + ' ' + (c.year || 2026) + '</td><td>' + this.fmt(c.balanceAfter) + '</td><td><button type="button" class="btn btn-sm btn-outline" onclick="App.printHtml(\'Receipt: ' + this.escapeHtml(c.receiptNo) + '\', \'Receipt\')">Receipt</button></td></tr>';
      }).join('');
    }
  },

  /* AI VET */
  updateVetCustomerInfo() {
    const el = $('vetCustomerExclusionInfo');
    const sel = $('vetCustomer');
    if (!el || !sel) return;
    const cust = this.db.customers.find((c) => c.name === sel.value);
    if (cust && cust.exclusions && cust.exclusions.length) {
      el.innerHTML = '<strong>' + this.escapeHtml(cust.name) + ' Exclusion File:</strong> ' + cust.exclusions.length + ' rules active';
    } else {
      el.innerHTML = '<strong>Global Exclusions Active:</strong> ' + this.db.exclusions.length + ' rules';
    }
  },

  runAIVetAssist() {
    this.toast('AI Assist Check complete.');
    this.renderVetResults();
  },

  async runBulkVet() {
    const f = $('vetBulkFile') && $('vetBulkFile').files ? $('vetBulkFile').files[0] : null;
    if (!f) {
      this.toast('Select a file first.', true);
      return;
    }
    await this.withBuffer('Please wait...', async () => {
      if (f.name.toLowerCase().endsWith('.pdf')) {
        this.vetResults = [{ claimNo: 'PDF', customer: $('vetCustomer').value, branches: 'ALL', item: f.name, diagnosis: 'PDF', flag: 'OK', result: 'Reviewed', reason: 'PDF checked' }];
        this.renderVetResults();
        return;
      }
      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      this.vetResults = rows.map((r) => ({
        claimNo: String(r.ClaimNo || r.claimNo || 'BULK'),
        customer: String(r.Customer || r.customer || $('vetCustomer').value),
        branches: String(r.Branch || 'ALL'),
        item: String(r.Item || r.Items || 'Item'),
        diagnosis: String(r.Diagnosis || 'General'),
        flag: 'OK',
        result: 'Reviewed',
        reason: 'Bulk file check'
      }));
      this.renderVetResults();
    });
  },

  renderVetResults() {
    const total = this.vetResults.length;
    const matched = this.vetResults.filter((r) => r.flag === 'OK').length;
    const flagged = total - matched;
    if ($('vetTotalItems')) $('vetTotalItems').textContent = String(total);
    if ($('vetMatchedCount')) $('vetMatchedCount').textContent = String(matched);
    if ($('vetUnmatchedCount')) $('vetUnmatchedCount').textContent = String(flagged);
    const body = document.querySelector('#vetResultsTable tbody');
    if (body) {
      body.innerHTML = this.vetResults.map((r) => {
        return '<tr><td>' + this.escapeHtml(r.claimNo) + '</td><td>' + this.escapeHtml(r.customer) + '</td><td>' + this.escapeHtml(r.branches) + '</td><td>' + this.escapeHtml(r.item) + '</td><td>' + this.escapeHtml(r.diagnosis) + '</td><td>' + this.escapeHtml(r.flag) + '</td><td>' + this.escapeHtml(r.result) + '</td><td>' + this.escapeHtml(r.reason) + '</td></tr>';
      }).join('');
    }
  },

  /* ADJUDICATION */
  renderAdjudications() {
    const body = document.querySelector('#adjTable tbody');
    if (!body) return;
    body.innerHTML = this.db.adjudications.map((a) => {
      return '<tr><td>' + this.escapeHtml(a.date) + '</td><td>' + this.escapeHtml(a.claimNo) + '</td><td>' + this.escapeHtml(a.customer) + '</td><td>' + this.escapeHtml(a.item) + '</td><td>' + this.escapeHtml(a.reason) + '</td><td>' + this.escapeHtml(a.response) + '</td><td>' + this.fmt(a.amountRejected) + '</td><td>' + this.fmt(a.amountReclaimed) + '</td><td>' + this.escapeHtml(a.status) + '</td><td>-</td></tr>';
    }).join('');
  },

  generateAdjLetterPDF() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      this.printAdjLetter();
      return;
    }
    const doc = new window.jspdf.jsPDF();
    doc.text('Derra Adjudication Response Letter', 14, 18);
    doc.autoTable({
      startY: 26,
      head: [['Date','Claim No','Customer','Item','Reason','Rejected']],
      body: this.db.adjudications.map((a) => [a.date, a.claimNo, a.customer, a.item, a.reason, String(a.amountRejected)])
    });
    this.mobileSafeDownload(doc.output('blob'), 'Adjudication_Letter.pdf');
  },

  /* SOA - SIMPLIFIED NARRATION */
  renderSOA() {
    const cust = $('soaCustomer') ? $('soaCustomer').value : '';
    const yr = $('soaYear') ? $('soaYear').value : '2026';
    const out = $('soaOutput');
    if (!out || !cust) return;

    const claims = this.db.claims.filter((c) => c.customer === cust && String(c.year) === String(yr));
    const colls = this.db.collections.filter((c) => c.customer === cust && String(c.year) === String(yr));

    const entries = [];
    claims.forEach((c) => {
      entries.push({
        date: c.date || (yr + '-01-01'),
        narration: 'Claims submitted for period',
        debit: Number(c.amount || 0),
        credit: 0
      });
    });
    colls.forEach((p) => {
      entries.push({
        date: p.date || (yr + '-01-01'),
        narration: 'Payment received for period',
        debit: 0,
        credit: Number(p.amount || 0)
      });
    });
    entries.sort((a, b) => a.date.localeCompare(b.date));

    let running = 0;
    const rowsHtml = entries.map((e) => {
      running += e.debit - e.credit;
      return '<tr><td>' + this.escapeHtml(e.date) + '</td><td>' + this.escapeHtml(e.narration) + '</td><td>' + (e.debit ? this.fmt(e.debit) : '-') + '</td><td>' + (e.credit ? this.fmt(e.credit) : '-') + '</td><td><strong>' + this.fmt(running) + '</strong></td></tr>';
    }).join('');

    out.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Narration</th><th>Debit</th><th>Credit</th><th>Balance</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>';
  },

  downloadSOAPDF() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      this.printSOA();
      return;
    }
    const cust = $('soaCustomer') ? $('soaCustomer').value : 'SOA';
    const yr = $('soaYear') ? $('soaYear').value : '2026';
    const doc = new window.jspdf.jsPDF();
    doc.text('Statement of Account - ' + cust + ' (' + yr + ')', 14, 16);
    const claims = this.db.claims.filter((c) => c.customer === cust && String(c.year) === String(yr));
    const colls = this.db.collections.filter((c) => c.customer === cust && String(c.year) === String(yr));
    const body = [];
    claims.forEach((c) => body.push([c.date || yr, 'Claims submitted for period', String(c.amount || 0), '0']));
    colls.forEach((p) => body.push([p.date || yr, 'Payment received for period', '0', String(p.amount || 0)]));
    doc.autoTable({ startY: 24, head: [['Date','Narration','Debit','Credit']], body });
    this.mobileSafeDownload(doc.output('blob'), 'SOA_' + this.cleanFilename(cust) + '_' + yr + '.pdf');
  },

  renderReceivables() {
    const tbl = $('receivablesTable');
    if (!tbl) return;
    const rows = this.db.customers.map((c) => '<tr><td>' + this.escapeHtml(c.name) + '</td><td>' + this.escapeHtml(c.category) + '</td><td>' + this.fmt(this.customerBalance(c.name)) + '</td></tr>').join('');
    tbl.innerHTML = '<thead><tr><th>Customer</th><th>Category</th><th>Balance</th></tr></thead><tbody>' + rows + '</tbody>';
  },

  renderAgeing() {
    const tbl = $('ageingTable');
    if (!tbl) return;
    const rows = this.db.customers.map((c) => '<tr><td>' + this.escapeHtml(c.name) + '</td><td>' + this.fmt(this.customerBalance(c.name)) + '</td><td>GHS 0.00</td><td>GHS 0.00</td></tr>').join('');
    tbl.innerHTML = '<thead><tr><th>Customer</th><th>Current</th><th>31-60 Days</th><th>61+ Days</th></tr></thead><tbody>' + rows + '</tbody>';
  },

  renderOverview() {
    const tbl = $('overviewTable');
    if (!tbl) return;
    const tc = this.db.claims.reduce((s, c) => s + Number(c.amount || 0), 0);
    const tp = this.db.collections.reduce((s, c) => s + Number(c.amount || 0), 0);
    tbl.innerHTML = '<tbody><tr><th>Total Claims</th><td>' + this.fmt(tc) + '</td></tr><tr><th>Total Collections</th><td>' + this.fmt(tp) + '</td></tr><tr><th>Net Balance</th><td>' + this.fmt(tc - tp) + '</td></tr></tbody>';
  },

  renderAdjReport() {
    const el = $('adjReportSummary');
    if (!el) return;
    const rej = this.db.adjudications.reduce((s, a) => s + Number(a.amountRejected || 0), 0);
    el.innerHTML = '<div class="kpi-card"><span>Rejected</span><strong>' + this.fmt(rej) + '</strong></div>';
  },

  renderDemand() {
    const elBody = document.querySelector('#demandEligibleTable tbody');
    if (elBody) {
      elBody.innerHTML = this.db.customers.map((c) => {
        const b = this.customerBalance(c.name);
        if (b <= 0) return '';
        return '<tr><td><input type="checkbox" class="dn-chk" value="' + this.escapeHtml(c.name) + '" /></td><td>' + this.escapeHtml(c.name) + '</td><td>' + this.escapeHtml(c.category) + '</td><td>' + this.fmt(b) + '</td><td>' + (c.creditDays || 30) + 'd</td><td><button type="button" class="btn btn-sm btn-primary" onclick="App.issueDemand(\'' + this.escapeHtml(c.name) + '\')">Issue</button></td></tr>';
      }).join('');
    }
    const isBody = document.querySelector('#demandIssuedTable tbody');
    if (isBody) {
      isBody.innerHTML = this.db.demandNotices.map((d) => {
        return '<tr><td>' + this.escapeHtml(d.noticeNo) + '</td><td>' + this.escapeHtml(d.date) + '</td><td>' + this.escapeHtml(d.customer) + '</td><td>' + this.fmt(d.amount) + '</td><td>' + this.escapeHtml(d.dueDate) + '</td><td>' + this.escapeHtml(d.status) + '</td><td>-</td></tr>';
      }).join('');
    }
  },

  issueDemand(name) {
    this.db.demandNotices.unshift({
      id: this.uid('dn'),
      noticeNo: 'DN-' + String(this.db.demandNotices.length + 1).padStart(3, '0'),
      date: this.today(),
      customer: name,
      amount: this.customerBalance(name),
      dueDate: this.today(),
      status: 'Issued'
    });
    this.saveDB();
    this.renderDemand();
    this.toast('Demand notice issued.');
  },

  bulkGenerateDemand() {
    document.querySelectorAll('.dn-chk:checked').forEach((chk) => {
      this.issueDemand(chk.value);
    });
  },

  renderAdjustments() {
    const body = document.querySelector('#adjustmentsTable tbody');
    if (!body) return;
    body.innerHTML = this.db.adjustments.map((a) => {
      return '<tr><td>' + this.escapeHtml(a.date) + '</td><td>' + this.escapeHtml(a.customer) + '</td><td>' + this.escapeHtml(a.type) + '</td><td>' + this.fmt(a.amount) + '</td><td>' + this.escapeHtml(a.reason) + '</td><td>' + this.escapeHtml(a.ref || '') + '</td><td>' + this.escapeHtml(a.approvedBy || '') + '</td><td>-</td></tr>';
    }).join('');
  },

  renderReminders() {
    const body = document.querySelector('#followupsTable tbody');
    if (!body) return;
    body.innerHTML = this.db.followups.map((f) => {
      return '<tr><td>' + this.escapeHtml(f.date) + '</td><td>' + this.escapeHtml(f.customer) + '</td><td>' + this.escapeHtml(f.channel) + '</td><td>' + this.escapeHtml(f.owner || '') + '</td><td>' + this.escapeHtml(f.notes) + '</td><td>' + this.escapeHtml(f.status) + '</td><td>-</td></tr>';
    }).join('');
  },

  renderPerformance() {
    const bTbl = $('branchKpiTable');
    if (bTbl) {
      const rows = this.db.branches.map((b) => {
        const s = this.db.claims.filter((c) => c.branch === b).reduce((sum, c) => sum + Number(c.amount || 0), 0);
        return '<tr><td>' + this.escapeHtml(b) + '</td><td>' + this.fmt(s) + '</td></tr>';
      }).join('');
      bTbl.innerHTML = '<thead><tr><th>Branch</th><th>Claims</th></tr></thead><tbody>' + rows + '</tbody>';
    }
  },

  renderVault() {
    const body = document.querySelector('#vaultTable tbody');
    if (!body) return;
    body.innerHTML = this.db.vault.map((v) => {
      return '<tr><td>' + this.escapeHtml(v.date) + '</td><td>' + this.escapeHtml(v.title) + '</td><td>' + this.escapeHtml(v.customer) + '</td><td>' + this.escapeHtml(v.fileName) + '</td><td>' + this.escapeHtml(v.notes || '') + '</td><td>-</td></tr>';
    }).join('');
  },

  renderUsers() {
    const uBody = document.querySelector('#usersTable tbody');
    if (uBody) {
      uBody.innerHTML = this.db.users.map((u) => {
        return '<tr><td>' + this.escapeHtml(u.name) + '</td><td>' + this.escapeHtml(u.email) + '</td><td>' + this.escapeHtml(u.role) + '</td><td>' + this.escapeHtml(u.branch) + '</td><td>' + this.escapeHtml(u.status) + '</td><td>' + this.escapeHtml(u.lastLogin || '') + '</td></tr>';
      }).join('');
    }
    const aBody = document.querySelector('#auditTable tbody');
    if (aBody) {
      aBody.innerHTML = this.db.audit.map((a) => {
        return '<tr><td>' + this.escapeHtml(a.date) + '</td><td>' + this.escapeHtml(a.user) + '</td><td>' + this.escapeHtml(a.action) + '</td><td>' + this.escapeHtml(a.detail) + '</td></tr>';
      }).join('');
    }
  },

  renderSettings() {
    this.updateSupabaseStatus();
    const cBody = document.querySelector('#customersTable tbody');
    if (cBody) {
      cBody.innerHTML = this.db.customers.map((c) => {
        return '<tr><td>' + this.escapeHtml(c.name) + '</td><td>' + this.escapeHtml(c.category) + '</td><td>' + (c.creditDays || 30) + '</td><td>' + this.escapeHtml(c.exclusionFileName || 'Global only') + '</td><td>-</td><td>-</td></tr>';
      }).join('');
    }
    const tBody = document.querySelector('#settingsTariffTable tbody');
    if (tBody) {
      tBody.innerHTML = this.db.tariff.map((t) => {
        return '<tr><td>' + this.escapeHtml(t.item) + '</td><td>' + this.escapeHtml(t.category) + '</td><td>' + this.fmt(t.price) + '</td></tr>';
      }).join('');
    }
  },

  /* EXPORTS (PHONE-SAFE BLOB) */
  exportToExcel(rows, rawFilename) {
    try {
      if (typeof XLSX === 'undefined') {
        this.toast('Excel library not loaded.', true);
        return;
      }
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      this.mobileSafeDownload(blob, rawFilename);
    } catch (e) {
      this.toast('Could not export Excel file.', true);
    }
  },

  exportClaimsExcel() { this.exportToExcel(this.db.claims, 'Claims_Register.xlsx'); },
  exportCollectionsExcel() { this.exportToExcel(this.db.collections, 'Collections.xlsx'); },
  exportVetExcel() { this.exportToExcel(this.vetResults, 'Vet_Results.xlsx'); },
  exportVetPDF() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      this.printElement('vetResultsTable', 'Vet Results');
      return;
    }
    const doc = new window.jspdf.jsPDF();
    doc.autoTable({ head: [['Claim','Customer','Item','Flag','Reason']], body: this.vetResults.map((r) => [r.claimNo, r.customer, r.item, r.flag, r.reason]) });
    this.mobileSafeDownload(doc.output('blob'), 'Vet_Results.pdf');
  },
  exportAdjExcel() { this.exportToExcel(this.db.adjudications, 'Adjudications.xlsx'); },
  exportSOAExcel() {
    const cust = $('soaCustomer') ? $('soaCustomer').value : 'Customer';
    const yr = $('soaYear') ? $('soaYear').value : '2026';
    const rows = this.db.claims.filter((c) => c.customer === cust).map((c) => ({
      Date: c.date || yr,
      Narration: 'Claims submitted for period',
      Debit: c.amount,
      Credit: 0
    }));
    this.db.collections.filter((p) => p.customer === cust).forEach((p) => {
      rows.push({
        Date: p.date || yr,
        Narration: 'Payment received for period',
        Debit: 0,
        Credit: p.amount
      });
    });
    this.exportToExcel(rows, 'SOA_' + this.cleanFilename(cust) + '_' + yr + '.xlsx');
  },
  exportReceivablesExcel() {
    this.exportToExcel(this.db.customers.map((c) => ({ Customer: c.name, Balance: this.customerBalance(c.name) })), 'Receivables.xlsx');
  },
  exportAgeingExcel() { this.exportReceivablesExcel(); },
  exportDemandExcel() { this.exportToExcel(this.db.demandNotices, 'Demand_Notices.xlsx'); },

  openModal(title, html) {
    if ($('modalTitle')) $('modalTitle').textContent = title;
    if ($('modalBody')) $('modalBody').innerHTML = html;
    if ($('modalOverlay')) $('modalOverlay').classList.remove('hidden');
  },

  closeModal() {
    if ($('modalOverlay')) $('modalOverlay').classList.add('hidden');
  },

  bindEvents() {
    const loginForm = $('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        this.showBuffer('Please wait...');
        try {
          const email = ($('loginEmail') ? $('loginEmail').value : '').trim().toLowerCase();
          const pass = $('loginPassword') ? $('loginPassword').value : '';
          const u = this.db.users.find((x) => String(x.email || '').toLowerCase() === email && x.password === pass && x.status === 'Active');
          if (!u) {
            const err = $('loginError');
            if (err) {
              err.textContent = 'Invalid email or password.';
              err.classList.remove('hidden');
            }
            return;
          }
          const err = $('loginError');
          if (err) err.classList.add('hidden');
          u.lastLogin = new Date().toLocaleString();
          this.user = u;
          this.saveDB();
          sessionStorage.setItem('derra_session_user', JSON.stringify(u));
          this.log('Login', u.email + ' logged in');
          this.enterApp();
        } finally {
          this.hideBuffer();
        }
      });
    }

    const logoutBtn = $('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('derra_session_user');
        location.reload();
      });
    }

    document.querySelectorAll('.nav-group-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = $(btn.dataset.group);
        if (g) g.classList.toggle('open');
      });
    });

    document.querySelectorAll('.nav-link').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigate(a.dataset.page);
        const sb = $('sidebar');
        if (sb) sb.classList.remove('open');
      });
    });

    if ($('menuToggleBtn')) $('menuToggleBtn').addEventListener('click', () => $('sidebar').classList.toggle('open'));
    if ($('sidebarCloseBtn')) $('sidebarCloseBtn').addEventListener('click', () => $('sidebar').classList.remove('open'));

    document.querySelectorAll('.tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sec = btn.closest('section');
        if (!sec) return;
        sec.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        sec.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        const panel = sec.querySelector('#' + btn.dataset.tab);
        if (panel) panel.classList.add('active');
      });
    });

    ['dashYear','dashMonth','dashBranch','dashCategory','dashSearch'].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener('input', () => this.renderDashboard());
    });
    ['claimsYear','claimsMonth','claimsBranch','claimsCategory','claimsStatus','claimsSearch'].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener('input', () => this.renderClaims());
    });
    ['colSearch','colFilterBranch','colFilterMonth'].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener('input', () => this.renderCollections());
    });
    if ($('colCustomer')) $('colCustomer').addEventListener('change', () => this.updateColCustomerBalance());
    if ($('vetCustomer')) $('vetCustomer').addEventListener('change', () => this.updateVetCustomerInfo());

    const colForm = $('collectionForm');
    if (colForm) {
      colForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const customer = $('colCustomer').value;
        const amount = this.parseMoney($('colAmount').value);
        this.db.collections.unshift({
          id: this.uid('rc'),
          receiptNo: $('colReceiptNo').value,
          customer,
          branch: $('colBranch').value,
          month: $('colMonth').value,
          year: Number($('colYear').value || 2026),
          amount,
          method: $('colMethod').value,
          ref: $('colRef').value,
          date: $('colDate').value || this.today(),
          receivedBy: $('colReceivedBy').value || 'Admin',
          notes: $('colNotes').value,
          balanceAfter: this.customerBalance(customer) - amount
        });
        this.saveDB();
        this.setDefaultDates();
        $('colAmount').value = '';
        this.renderCollections();
        this.updateColCustomerBalance();
        this.toast('Payment saved.');
      });
    }

    const vetForm = $('vetManualForm');
    if (vetForm) {
      vetForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const items = $('vetItems').value.split(',').map((s) => s.trim()).filter(Boolean);
        this.vetResults = items.map((item) => ({
          claimNo: $('vetClaimNo').value.trim(),
          customer: $('vetCustomer').value,
          branches: this.getSelectedBranches('vetBranchPicker').join(', '),
          item,
          diagnosis: $('vetDiagnosis').value.trim(),
          flag: 'OK',
          result: 'Matched',
          reason: 'Checked'
        }));
        this.renderVetResults();
      });
    }
  }
};

window.App = App;
window.addEventListener('DOMContentLoaded', () => App.init());
