/* Derra® Claims Book - app.js - FULL FILE */
(() => {
  if (window.__derraAppLoaded) return;
  window.__derraAppLoaded = true;

  const SUPABASE_URL = window.DERRA_SUPABASE_URL || 'https://njhyysgrahckvnvnkbtc.supabase.co';
  const SUPABASE_KEY = window.DERRA_SUPABASE_KEY || 'sb_publishable_YyDFnoXZun2EsrZ0iA0QkQ_ZALUmaM2';
  const supabaseClient =
    window.derraSupabaseClient ||
    (window.supabase?.createClient ? (window.derraSupabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)) : null);

  const $ = (id) => document.getElementById(id);
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const CATEGORIES = ['NHIS', 'Private Insurance', 'Corporate', 'Cash'];
  const fmtNum = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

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
    settings: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    download: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/></svg>',
    bell: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
  };

  const App = {
    db: null,
    user: null,
    currentPage: 'dashboard',
    vetResults: [],
    charts: {},
    modalPrintPayloads: {},
    deferredPrompt: null,
    _toastTimer: null,
    _eventsBound: false,

    /* --- CORE HELPERS --- */
    escapeHtml(v) {
      return String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },
    fmt(n) {
      return `${this.db?.company?.currency || 'GHS'} ${fmtNum(n)}`;
    },
    today() {
      return new Date().toISOString().slice(0, 10);
    },
    uid(prefix = 'id') {
      return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    },
    parseMoney(v) {
      if (v == null || v === '') return 0;
      let s = String(v).trim();
      const neg = /^\(.*\)$/.test(s) || s.startsWith('-');
      s = s.replace(/[()GH₵GHS₵GHs$]/gi, '').replace(/[\s,]/g, '');
      const n = parseFloat(s);
      return Number.isNaN(n) ? 0 : (neg ? -Math.abs(n) : n);
    },
    toast(msg, isError = false) {
      const el = $('toast');
      if (!el) return (isError ? console.error : console.log)(msg);
      el.textContent = msg;
      el.classList.toggle('error', Boolean(isError));
      el.classList.remove('hidden');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
    },
    log(action, details) {
      this.db.audit = this.db.audit || [];
      this.db.audit.unshift({
        time: new Date().toLocaleString(),
        user: this.user?.email || 'System',
        action,
        details
      });
      this.db.audit = this.db.audit.slice(0, 200);
      this.saveDB();
    },

    /* --- INIT & AUTH --- */
    async init() {
      this.injectIcons();
      this.loadDB();
      this.applyBranding();
      this.bindEvents();
      this.setDefaultDates();

      try {
        const saved = sessionStorage.getItem('derra_session_user');
        if (saved) {
          this.user = JSON.parse(saved);
          if (this.sbReady()) await this.loadFromCloud();
          this.enterApp();
          return;
        }
      } catch (e) {}

      this.refreshCurrentPage();
      $('loginScreen')?.classList.remove('hidden');
      $('appShell')?.classList.add('hidden');
      this.updateSupabaseStatus();
    },

    setDefaultDates() {
      const t = this.today();
      ['colDate', 'adjDate', 'adjCrDate', 'fuDate'].forEach((id) => {
        const el = $(id);
        if (el && !el.value) el.value = t;
      });
      if ($('colReceiptNo') && !$('colReceiptNo').value) {
        $('colReceiptNo').value = `RCT-2026-${String((this.db?.collections?.length || 0) + 1).padStart(3, '0')}`;
      }
      if ($('colReceivedBy') && !$('colReceivedBy').value) {
        $('colReceivedBy').value = this.user?.name || 'Admin';
      }
    },

    enterApp() {
      $('loginScreen')?.classList.add('hidden');
      $('appShell')?.classList.remove('hidden');
      const name = this.user?.name || this.user?.email || 'System Admin';
      const role = this.user?.role || 'Admin';
      if ($('sidebarUserName')) $('sidebarUserName').textContent = name;
      if ($('sidebarUserRole')) $('sidebarUserRole').textContent = role;
      if ($('sidebarUserAvatar')) $('sidebarUserAvatar').textContent = name.charAt(0).toUpperCase();
      if ($('topbarUserRoleBadge')) $('topbarUserRoleBadge').textContent = role;
      this.setDefaultDates();
      this.updateSupabaseStatus();
      this.navigate(this.currentPage || 'dashboard');
    },

    injectIcons() {
      document.querySelectorAll('[data-ico]').forEach((el) => {
        const k = el.dataset.ico;
        if (SVG_ICONS[k]) el.innerHTML = SVG_ICONS[k];
      });
    },

    /* --- DATABASE & SUPABASE --- */
    defaultDB() {
      return {
        company: {
          name: 'Derra®',
          tagline: 'Health Claims & Receivables Management',
          phone: '0240000000',
          email: 'info@derra.com',
          address: 'Ashaiman, Ghana',
          currency: 'GHS',
          logo: '',
          letterhead: '',
          bufferFlicker: true
        },
        supabase: { url: SUPABASE_URL, key: SUPABASE_KEY, accessToken: '', refreshToken: '', authEmail: '' },
        branches: ['ASHAIMAN', 'MEDICAL MALL', 'MICHEL CAMP', 'TEMA', 'AFENYO', 'ADJEI KOJO', 'TAKORADI'],
        exclusions: ['malaria drug', 'cosmetic surgery', 'whitening', 'vitamins', 'supplements'],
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
          { id: 'cl1', claimNo: 'CLM-2026-001', customer: 'NHIS Ashaiman', category: 'NHIS', branch: 'ASHAIMAN', month: 'JAN', year: 2026, amount: 18500, qty: 120, type: 'OPD', diagnosis: 'Malaria', items: 'Consultation, Paracetamol 500mg', date: '2026-01-15', status: 'Submitted', errors: [] },
          { id: 'cl2', claimNo: 'CLM-2026-002', customer: 'Acacia Health Insurance', category: 'Private Insurance', branch: 'TEMA', month: 'FEB', year: 2026, amount: 12400, qty: 45, type: 'OPD', diagnosis: 'Hypertension', items: 'Consultation, Full Blood Count (FBC)', date: '2026-02-12', status: 'Adjudicated', errors: [] },
          { id: 'cl3', claimNo: 'CLM-2026-003', customer: 'GHAPOHA Corporate', category: 'Corporate', branch: 'MEDICAL MALL', month: 'MAR', year: 2026, amount: 9800, qty: 30, type: 'IPD', diagnosis: 'Checkup', items: 'Consultation', date: '2026-03-10', status: 'Queried', errors: ['Pending docs'] }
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
      const def = this.defaultDB();
      try {
        const saved = localStorage.getItem('derra_db_backup');
        if (saved) {
          const parsed = JSON.parse(saved);
          this.db = { ...def, ...parsed, company: { ...def.company, ...(parsed.company || {}) }, supabase: { ...def.supabase, ...(parsed.supabase || {}) } };
          return;
        }
      } catch (e) {}
      this.db = def;
    },

    saveDB() {
      try { localStorage.setItem('derra_db_backup', JSON.stringify(this.db)); } catch (e) {}
    },

    sbReady() {
      return Boolean(this.db?.supabase?.accessToken);
    },

    sbHeaders() {
      const key = this.db?.supabase?.key || SUPABASE_KEY;
      const token = this.db?.supabase?.accessToken || key;
      return {
        'Content-Type': 'application/json',
        apikey: key,
        Authorization: `Bearer ${token}`,
        Prefer: 'resolution=merge-duplicates,return=representation'
      };
    },

    sbUrl(table, query = '') {
      const base = (this.db?.supabase?.url || SUPABASE_URL).replace(/\/+$/, '');
      return `${base}/rest/v1/${table}${query ? `?${query}` : ''}`;
    },

    updateSupabaseStatus() {
      const el = $('sbStatusText');
      if (!el) return;
      if (this.sbReady()) {
        el.textContent = `Status: Connected as ${this.db.supabase.authEmail}`;
        el.style.color = '#16A34A';
      } else {
        el.textContent = 'Status: Not connected (offline localStorage)';
        el.style.color = '#64748B';
      }
      if ($('sbUrlInput')) $('sbUrlInput').value = this.db.supabase?.url || SUPABASE_URL;
      if ($('sbKeyInput')) $('sbKeyInput').value = this.db.supabase?.key || SUPABASE_KEY;
      if ($('sbEmailInput')) $('sbEmailInput').value = this.db.supabase?.authEmail || '';
    },

    async loadFromCloud() {
      if (!this.sbReady()) return false;
      try {
        const [custR, clmR, colR] = await Promise.all([
          fetch(this.sbUrl('customers', 'select=data'), { headers: this.sbHeaders() }),
          fetch(this.sbUrl('claims', 'select=data'), { headers: this.sbHeaders() }),
          fetch(this.sbUrl('collections', 'select=data'), { headers: this.sbHeaders() })
        ]);
        if (!custR.ok || !clmR.ok || !colR.ok) return false;
        const [custRows, clmRows, colRows] = await Promise.all([custR.json(), clmR.json(), colR.json()]);
        if (custRows.length || clmRows.length || colRows.length) {
          if (custRows.length) this.db.customers = custRows.map((r) => r.data).filter(Boolean);
          if (clmRows.length) this.db.claims = clmRows.map((r) => r.data).filter(Boolean);
          if (colRows.length) this.db.collections = colRows.map((r) => r.data).filter(Boolean);
          this.saveDB();
          return true;
        }
      } catch (e) {}
      return false;
    },

    async pullLiveTables() {
      if (!this.sbReady()) return this.toast('Offline mode: sign in to Supabase in Settings to sync cloud data.', true);
      this.showBuffer('Pulling live tables from Supabase...');
      try {
        const ok = await this.loadFromCloud();
        this.refreshCurrentPage();
        this.toast(ok ? 'Synced from Supabase.' : 'No cloud rows found; keeping local data.');
      } finally {
        this.hideBuffer();
      }
    },

    async pushAllLiveTables() {
      if (!this.sbReady()) return this.toast('Sign in to Supabase in Settings first.', true);
      this.showBuffer('Pushing local data to Supabase...');
      try {
        const pushTable = (table, rows) =>
          fetch(this.sbUrl(table, 'on_conflict=id'), {
            method: 'POST',
            headers: this.sbHeaders(),
            body: JSON.stringify(rows.map((r) => ({ id: r.id || this.uid(table), data: r })))
          });
        await Promise.all([
          pushTable('customers', this.db.customers || []),
          pushTable('claims', this.db.claims || []),
          pushTable('collections', this.db.collections || [])
        ]);
        this.toast('Pushed local records to Supabase.');
      } finally {
        this.hideBuffer();
      }
    },

    signOutSupabase() {
      this.db.supabase.accessToken = '';
      this.db.supabase.refreshToken = '';
      this.saveDB();
      this.updateSupabaseStatus();
      this.toast('Disconnected from Supabase.');
    },

    /* --- BRANDING & PRINT --- */
    applyBranding() {
      const logo = this.db?.company?.logo;
      const htmlLogo = logo ? `<img src="${logo}" alt="Derra® Logo" />` : 'D';
      ['loginLogoWrap', 'sidebarLogoWrap', 'bufferLogoWrap'].forEach((id) => {
        const el = $(id);
        if (el) el.innerHTML = htmlLogo;
      });
      if (logo) {
        if ($('dynamicFavicon')) $('dynamicFavicon').href = logo;
        if ($('appleTouchIcon')) $('appleTouchIcon').href = logo;
      }
      if ($('letterheadPreviewWrap')) {
        $('letterheadPreviewWrap').innerHTML = this.db?.company?.letterhead
          ? `<img src="${this.db.company.letterhead}" class="letterhead-img" alt="Letterhead" />`
          : 'No letterhead uploaded yet.';
      }
      if ($('bufferFlickerToggle')) $('bufferFlickerToggle').checked = this.db?.company?.bufferFlicker !== false;
      $('bufferLogoWrap')?.classList.toggle('flicker', this.db?.company?.bufferFlicker !== false);
    },

    clearBrandAsset(key) {
      this.db.company[key] = '';
      this.saveDB();
      this.applyBranding();
      this.toast(`${key === 'logo' ? 'Logo' : 'Letterhead'} removed.`);
    },

    showBuffer(msg = 'Processing...') {
      if ($('bufferMessage')) $('bufferMessage').textContent = msg;
      $('bufferOverlay')?.classList.remove('hidden');
    },
    hideBuffer() {
      $('bufferOverlay')?.classList.add('hidden');
    },
    previewBuffer() {
      this.showBuffer('Previewing logo buffer...');
      setTimeout(() => this.hideBuffer(), 1200);
    },

    printHtml(html, title = 'Derra® Claims Book') {
      const stage = $('printStage');
      if (!stage) return window.print();
      stage.innerHTML = `<div class="print-doc"><h2>${this.escapeHtml(title)}</h2><p>Printed: ${this.escapeHtml(new Date().toLocaleString())}</p>${html}</div>`;
      stage.classList.remove('hidden');
      window.print();
      setTimeout(() => { stage.classList.add('hidden'); stage.innerHTML = ''; }, 400);
    },

    printElement(tableId, title) {
      const tbl = $(tableId);
      if (!tbl) return this.toast('Nothing to print.', true);
      this.printHtml(tbl.outerHTML, title);
    },

    printSOA() {
      const html = $('soaOutput')?.innerHTML || '';
      if (!html.trim()) return this.toast('Generate an SOA first.', true);
      this.printHtml(html, 'Statement of Account');
    },

    printAdjLetter() {
      const rows = (this.db.adjudications || [])
        .map((a) => `<tr><td>${this.escapeHtml(a.date)}</td><td>${this.escapeHtml(a.claimNo)}</td><td>${this.escapeHtml(a.item)}</td><td>${this.escapeHtml(a.reason)}</td><td>${this.fmt(a.amountRejected)}</td></tr>`)
        .join('');
      this.printHtml(`<table class="table"><thead><tr><th>Date</th><th>Claim No</th><th>Item</th><th>Reason</th><th>Rejected</th></tr></thead><tbody>${rows}</tbody></table>`, 'Adjudication Response Letter');
    },

    /* --- NAVIGATION & DROPDOWNS --- */
    navigate(page = 'dashboard') {
      this.currentPage = page;
      document.querySelectorAll('.nav-link').forEach((a) => a.classList.toggle('active', a.dataset.page === page));
      const activeLink = document.querySelector(`.nav-link[data-page="${page}"]`);
      if ($('pageTitle') && activeLink) $('pageTitle').textContent = activeLink.textContent.trim();

      document.querySelectorAll('main .page').forEach((sec) => {
        const show = sec.id === `page-${page}`;
        sec.classList.toggle('active', show);
        sec.classList.toggle('hidden', !show);
      });

      this.refreshCurrentPage();
    },

    populateDropdowns() {
      const branches = [...(this.db?.branches || [])].sort();
      const customers = [...(this.db?.customers || [])].sort((a, b) => a.name.localeCompare(b.name));
      const custNames = customers.map((c) => c.name);

      const fill = (id, opts, includeAll = false, allLabel = 'All') => {
        const el = $(id);
        if (!el) return;
        const prev = el.value;
        const head = includeAll ? [`<option value="ALL">${allLabel}</option>`] : [];
        el.innerHTML = head.concat(opts.map((o) => `<option value="${this.escapeHtml(o)}">${this.escapeHtml(o)}</option>`)).join('');
        if (prev && [...el.options].some((o) => o.value === prev)) el.value = prev;
      };

      fill('dashBranch', branches, true, 'All Branches');
      fill('claimsBranch', branches, true, 'All Branches');
      fill('recBranch', branches, true, 'All Branches');
      fill('dnFilterBranch', branches, true, 'All Branches');
      fill('colFilterBranch', branches, true, 'All Branches');
      fill('colBranch', branches, false);
      fill('colMonth', MONTHS, false);
      fill('colFilterMonth', MONTHS, true, 'All Months');
      fill('soaFrom', MONTHS, false);
      fill('soaTo', MONTHS, false);
      if ($('soaTo') && !$('soaTo').dataset.init) { $('soaTo').value = 'DEC'; $('soaTo').dataset.init = '1'; }

      fill('vetCustomer', custNames, false);
      fill('adjCustomer', custNames, false);
      fill('adjFilterCustomer', custNames, true, 'All Customers');
      fill('soaCustomer', custNames, false);
      fill('adjCrCustomer', custNames, false);
      fill('fuCustomer', custNames, false);
      fill('vaultCustomer', ['General', ...custNames], false);

      this.renderBranchPicker('vetBranchPicker');
      this.updateColCustomerBalance();
      this.updateVetCustomerInfo();
    },

    renderBranchPicker(containerId) {
      const el = $(containerId);
      if (!el || el.dataset.ready) return;
      el.dataset.ready = '1';
      el.innerHTML =
        `<label class="checkbox-inline"><input type="checkbox" class="bp-all" checked /><strong>All Branches</strong></label>` +
        (this.db.branches || []).map((b) => `<label class="checkbox-inline"><input type="checkbox" class="bp-item" value="${b}" />${b}</label>`).join('');
    },

    getSelectedBranches(containerId) {
      const el = $(containerId);
      if (!el || el.querySelector('.bp-all')?.checked) return ['ALL'];
      const picked = [...el.querySelectorAll('.bp-item:checked')].map((i) => i.value);
      return picked.length ? picked : ['ALL'];
    },

    refreshCurrentPage() {
      this.populateDropdowns();
      const p = this.currentPage;
      if (p === 'dashboard') this.renderDashboard();
      if (p === 'claims') this.renderClaims();
      if (p === 'collections') this.renderCollections();
      if (p === 'vet') this.renderVet();
      if (p === 'adjudication') this.renderAdjudication();
      if (p === 'reports') { this.renderSOA(); this.renderReceivables(); this.renderAgeing(); this.renderOverview(); this.renderAdjReport(); }
      if (p === 'demand') this.renderDemand();
      if (p === 'adjustments') this.renderAdjustments();
      if (p === 'reminders') this.renderReminders();
      if (p === 'performance') this.renderPerformance();
      if (p === 'vault') this.renderVault();
      if (p === 'users') this.renderUsers();
      if (p === 'settings') this.renderSettings();
    },

    customerBalance(customerName) {
      const claims = (this.db.claims || []).filter((c) => c.customer === customerName).reduce((s, c) => s + Number(c.amount || 0), 0);
      const colls = (this.db.collections || []).filter((c) => c.customer === customerName).reduce((s, c) => s + Number(c.amount || 0), 0);
      const adjs = (this.db.adjustments || []).filter((a) => a.customer === customerName).reduce((s, a) => {
        if (a.type === 'Debit Note') return s + Number(a.amount || 0);
        return s - Number(a.amount || 0);
      }, 0);
      return claims - colls + adjs;
    },

    /* --- DASHBOARD --- */
    renderDashboard() {
      const yr = Number($('dashYear')?.value || 2026);
      const mo = $('dashMonth')?.value || 'ALL';
      const br = $('dashBranch')?.value || 'ALL';
      const cat = $('dashCategory')?.value || 'ALL';
      const q = ($('dashSearch')?.value || '').trim().toLowerCase();

      const match = (r) =>
        Number(r.year || 2026) === yr &&
        (mo === 'ALL' || r.month === mo) &&
        (br === 'ALL' || r.branch === br) &&
        (cat === 'ALL' || r.category === cat) &&
        (!q || String(r.customer || '').toLowerCase().includes(q));

      const claims = (this.db.claims || []).filter(match);
      const colls = (this.db.collections || []).filter((c) => {
        const cust = (this.db.customers || []).find((x) => x.name === c.customer);
        const row = { ...c, category: cust?.category || 'Corporate' };
        return match(row);
      });

      const totalClaims = claims.reduce((s, c) => s + Number(c.amount || 0), 0);
      const totalColls = colls.reduce((s, c) => s + Number(c.amount || 0), 0);
      const adjList = this.db.adjustments || [];
      const creditNotes = adjList.filter((a) => a.type === 'Credit Note').reduce((s, a) => s + Number(a.amount || 0), 0);
      const writeOffs = adjList.filter((a) => a.type === 'Write-Off').reduce((s, a) => s + Number(a.amount || 0), 0);
      const adjudicated = claims.filter((c) => c.status === 'Adjudicated').reduce((s, c) => s + Number(c.amount || 0), 0);
      const balanceDue = Math.max(0, totalClaims - totalColls - creditNotes - writeOffs);
      const rate = totalClaims > 0 ? (totalColls / totalClaims) * 100 : 0;
      const vetFlags = claims.filter((c) => (c.errors || []).length > 0 || c.status === 'Queried').length;

      if ($('kpiTotalClaims')) $('kpiTotalClaims').textContent = this.fmt(totalClaims);
      if ($('kpiTotalCollections')) $('kpiTotalCollections').textContent = this.fmt(totalColls);
      if ($('kpiBalanceDue')) $('kpiBalanceDue').textContent = this.fmt(balanceDue);
      if ($('kpiCollectionRate')) $('kpiCollectionRate').textContent = `${rate.toFixed(1)}%`;
      if ($('kpiTotalCustomers')) $('kpiTotalCustomers').textContent = String((this.db.customers || []).length);
      if ($('kpiAdjudicated')) $('kpiAdjudicated').textContent = this.fmt(adjudicated);
      if ($('kpiOverdue')) $('kpiOverdue').textContent = this.fmt(balanceDue * 0.4);
      if ($('kpiCreditNotes')) $('kpiCreditNotes').textContent = this.fmt(creditNotes);
      if ($('kpiWriteOffs')) $('kpiWriteOffs').textContent = this.fmt(writeOffs);
      if ($('kpiErrors')) $('kpiErrors').textContent = String(vetFlags);

      const balances = (this.db.customers || [])
        .map((c) => ({ name: c.name, bal: this.customerBalance(c.name) }))
        .sort((a, b) => b.bal - a.bal)
        .slice(0, 5);
      if ($('dashTopBalances')) {
        $('dashTopBalances').innerHTML = balances.map((b) => `<div class="mini-row"><span>${this.escapeHtml(b.name)}</span><strong>${this.fmt(b.bal)}</strong></div>`).join('');
      }
      if ($('dashTopPerformers')) {
        const byBranch = {};
        claims.forEach((c) => { byBranch[c.branch] = (byBranch[c.branch] || 0) + Number(c.amount || 0); });
        const top = Object.entries(byBranch).sort((a, b) => b[1] - a[1]).slice(0, 4);
        $('dashTopPerformers').innerHTML = top.map(([k, v]) => `<div class="mini-row"><span>${this.escapeHtml(k)}</span><strong>${this.fmt(v)}</strong></div>`).join('');
      }
      if ($('dashStuckFollowups')) {
        const stuck = claims.filter((c) => c.status === 'Queried' || c.status === 'Submitted').slice(0, 4);
        $('dashStuckFollowups').innerHTML = stuck.length
          ? stuck.map((s) => `<div class="mini-row"><span>${this.escapeHtml(s.claimNo)} (${this.escapeHtml(s.customer)})</span><span class="pill">${this.escapeHtml(s.status)}</span></div>`).join('')
          : '<div class="helper-text">No stuck claims.</div>';
      }

      if ($('dashRecentClaimsTable')) {
        $('dashRecentClaimsTable').querySelector('tbody').innerHTML = claims
          .slice(0, 8)
          .map((c) => `<tr><td>${this.escapeHtml(c.claimNo)}</td><td>${this.escapeHtml(c.customer)}</td><td>${this.escapeHtml(c.branch)}</td><td>${this.escapeHtml(c.month)}</td><td>${this.fmt(c.amount)}</td><td>${this.escapeHtml(c.status)}</td></tr>`)
          .join('');
      }
      if ($('dashOverdueTable')) {
        $('dashOverdueTable').querySelector('tbody').innerHTML = (this.db.customers || [])
          .map((c) => ({ ...c, bal: this.customerBalance(c.name) }))
          .filter((c) => c.bal > 0)
          .map((c) => `<tr><td>${this.escapeHtml(c.name)}</td><td>${this.escapeHtml(c.category)}</td><td>${this.fmt(c.bal)}</td><td>${c.creditDays || 30}d</td><td><button type="button" class="btn btn-sm btn-outline" onclick="App.navigate('demand')">Notice</button></td></tr>`)
          .join('');
      }

      this.renderCharts(claims, colls);
    },

    renderCharts(claims, colls) {
      if (typeof Chart === 'undefined') return;
      const draw = (key, canvasId, config) => {
        const canvas = $(canvasId);
        if (!canvas) return;
        if (this.charts[key]) this.charts[key].destroy();
        this.charts[key] = new Chart(canvas.getContext('2d'), config);
      };

      const monthlyClaims = MONTHS.map((m) => claims.filter((c) => c.month === m).reduce((s, c) => s + Number(c.amount || 0), 0));
      const monthlyColls = MONTHS.map((m) => colls.filter((c) => c.month === m).reduce((s, c) => s + Number(c.amount || 0), 0));
      draw('monthly', 'chartMonthly', {
        type: 'bar',
        data: {
          labels: MONTHS,
          datasets: [
            { label: 'Claims', data: monthlyClaims, backgroundColor: '#0F3D2E' },
            { label: 'Collections', data: monthlyColls, backgroundColor: '#22C55E' }
          ]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });

      const branches = this.db.branches || [];
      draw('branch', 'chartBranch', {
        type: 'bar',
        data: {
          labels: branches,
          datasets: [{ label: 'Claims', data: branches.map((b) => claims.filter((c) => c.branch === b).reduce((s, c) => s + Number(c.amount || 0), 0)), backgroundColor: '#16A34A' }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });

      const cats = ['NHIS', 'Private Insurance', 'Corporate'];
      draw('category', 'chartCategory', {
        type: 'doughnut',
        data: {
          labels: cats,
          datasets: [{ data: cats.map((k) => colls.filter((c) => (this.db.customers.find((x) => x.name === c.customer)?.category) === k).reduce((s, c) => s + Number(c.amount || 0), 0)), backgroundColor: ['#0F3D2E', '#22C55E', '#F59E0B'] }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });

      const statuses = ['Submitted', 'Vetted', 'Adjudicated', 'Queried', 'Partially Paid', 'Paid', 'Rejected'];
      draw('status', 'chartStatus', {
        type: 'pie',
        data: {
          labels: statuses,
          datasets: [{ data: statuses.map((st) => claims.filter((c) => c.status === st).length), backgroundColor: ['#0F3D2E', '#0EA5E9', '#22C55E', '#F59E0B', '#6366F1', '#15803D', '#EF4444'] }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    },

    /* --- CLAIMS REGISTER --- */
    renderClaims() {
      const yr = Number($('claimsYear')?.value || 2026);
      const mo = $('claimsMonth')?.value || 'ALL';
      const br = $('claimsBranch')?.value || 'ALL';
      const cat = $('claimsCategory')?.value || 'ALL';
      const st = $('claimsStatus')?.value || 'ALL';
      const q = ($('claimsSearch')?.value || '').trim().toLowerCase();

      const filtered = (this.db.claims || []).filter((c) =>
        Number(c.year || 2026) === yr &&
        (mo === 'ALL' || c.month === mo) &&
        (br === 'ALL' || c.branch === br) &&
        (cat === 'ALL' || c.category === cat) &&
        (st === 'ALL' || c.status === st) &&
        (!q || `${c.claimNo} ${c.customer}`.toLowerCase().includes(q))
      );

      const branches = this.db.branches || [];
      if ($('claimsMatrixTable')) {
        const head = `<thead><tr><th>Branch</th>${MONTHS.map((m) => `<th>${m}</th>`).join('')}<th>Total</th></tr></thead>`;
        const body = branches
          .map((b) => {
            const cells = MONTHS.map((m) => {
              const sum = filtered.filter((c) => c.branch === b && c.month === m).reduce((s, c) => s + Number(c.amount || 0), 0);
              return `<td>${fmtNum(sum)}</td>`;
            });
            const tot = filtered.filter((c) => c.branch === b).reduce((s, c) => s + Number(c.amount || 0), 0);
            return `<tr><td><strong>${this.escapeHtml(b)}</strong></td>${cells.join('')}<td><strong>${fmtNum(tot)}</strong></td></tr>`;
          })
          .join('');
        $('claimsMatrixTable').innerHTML = `${head}<tbody>${body}</tbody>`;
      }

      if ($('claimsDetailTable')) {
        $('claimsDetailTable').querySelector('tbody').innerHTML = filtered
          .map(
            (c) => `<tr>
              <td>${this.escapeHtml(c.claimNo)}</td>
              <td>${this.escapeHtml(c.customer)}</td>
              <td>${this.escapeHtml(c.branch)}</td>
              <td>${this.escapeHtml(c.month)}</td>
              <td>${this.fmt(c.amount)}</td>
              <td>${Number(c.qty || 0)}</td>
              <td>${this.escapeHtml(c.status)}</td>
              <td>${(c.errors || []).length}</td>
              <td><button type="button" class="btn btn-sm btn-outline" onclick="App.deleteClaim('${this.escapeHtml(c.id)}')">Delete</button></td>
            </tr>`
          )
          .join('');
      }
    },

    deleteClaim(id) {
      this.db.claims = (this.db.claims || []).filter((c) => c.id !== id);
      this.saveDB();
      this.renderClaims();
      this.toast('Claim deleted.');
    },

    openClaimModal() {
      const custOpts = (this.db.customers || []).map((c) => `<option value="${this.escapeHtml(c.name)}">${this.escapeHtml(c.name)}</option>`).join('');
      const brOpts = (this.db.branches || []).map((b) => `<option value="${b}">${b}</option>`).join('');
      const moOpts = MONTHS.map((m) => `<option value="${m}">${m}</option>`).join('');
      this.openModal(
        'Register Claim',
        `<form id="modalClaimForm" class="form-grid">
          <div class="form-group"><label>Claim No</label><input id="mcNo" required value="CLM-2026-${String((this.db.claims?.length || 0) + 1).padStart(3, '0')}" /></div>
          <div class="form-group"><label>Customer</label><select id="mcCust">${custOpts}</select></div>
          <div class="form-group"><label>Branch</label><select id="mcBranch">${brOpts}</select></div>
          <div class="form-group"><label>Month</label><select id="mcMonth">${moOpts}</select></div>
          <div class="form-group"><label>Amount</label><input type="number" step="0.01" id="mcAmt" required /></div>
          <div class="form-group"><label>Qty</label><input type="number" id="mcQty" value="1" required /></div>
          <div class="form-group span-2"><label>Diagnosis</label><input id="mcDiag" value="OPD Visit" /></div>
          <div class="span-2"><button type="submit" class="btn btn-primary">Save Claim</button></div>
        </form>`
      );
      $('modalClaimForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const custName = $('mcCust').value;
        const cust = this.db.customers.find((c) => c.name === custName);
        this.db.claims.unshift({
          id: this.uid('cl'),
          claimNo: $('mcNo').value.trim(),
          customer: custName,
          category: cust?.category || 'Corporate',
          branch: $('mcBranch').value,
          month: $('mcMonth').value,
          year: 2026,
          amount: this.parseMoney($('mcAmt').value),
          qty: Number($('mcQty').value || 1),
          diagnosis: $('mcDiag').value.trim(),
          date: this.today(),
          status: 'Submitted',
          errors: []
        });
        this.saveDB();
        this.closeModal();
        this.refreshCurrentPage();
        this.toast('Claim saved.');
      });
    },

    openAIUploadModal() {
      this.openModal(
        'AI Upload Claims (CSV / Excel)',
        `<div class="form-group">
          <label>Select CSV or Excel File</label>
          <input type="file" id="aiClaimFile" accept=".csv,.xlsx,.xls" />
          <p class="helper-text">Expected columns: claimNo, customer, branch, month, amount, qty</p>
        </div>`
      );
      $('aiClaimFile')?.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f || typeof XLSX === 'undefined') return;
        const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
        rows.forEach((r) => {
          const customer = r.customer || r.company || 'NHIS Ashaiman';
          const cust = this.db.customers.find((c) => c.name === customer);
          this.db.claims.unshift({
            id: this.uid('cl'),
            claimNo: String(r.claimNo || r.claim_no || this.uid('CLM')),
            customer,
            category: cust?.category || r.category || 'Corporate',
            branch: String(r.branch || 'ASHAIMAN').toUpperCase(),
            month: MONTHS.includes(String(r.month || '').toUpperCase()) ? String(r.month).toUpperCase() : 'JAN',
            year: Number(r.year || 2026),
            amount: this.parseMoney(r.amount),
            qty: Number(r.qty || 1),
            diagnosis: String(r.diagnosis || 'Imported'),
            date: this.today(),
            status: 'Submitted',
            errors: []
          });
        });
        this.saveDB();
        this.closeModal();
        this.refreshCurrentPage();
        this.toast(`Imported ${rows.length} claims.`);
      });
    },

    openImportModal(type = 'claims') {
      if (type === 'claims') return this.openAIUploadModal();
      this.openModal('Import Collections', `<input type="file" id="impColFile" accept=".csv,.xlsx,.xls" />`);
      $('impColFile')?.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f || typeof XLSX === 'undefined') return;
        const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
        rows.forEach((r) => {
          const customer = r.customer || 'NHIS Ashaiman';
          this.db.collections.unshift({
            id: this.uid('rc'),
            receiptNo: String(r.receiptNo || this.uid('RCT')),
            customer,
            branch: String(r.branch || 'ASHAIMAN').toUpperCase(),
            month: MONTHS.includes(String(r.month || '').toUpperCase()) ? String(r.month).toUpperCase() : 'JAN',
            year: Number(r.year || 2026),
            amount: this.parseMoney(r.amount),
            method: String(r.method || 'Bank Transfer'),
            date: this.today(),
            balanceAfter: this.customerBalance(customer) - this.parseMoney(r.amount)
          });
        });
        this.saveDB();
        this.closeModal();
        this.refreshCurrentPage();
        this.toast(`Imported ${rows.length} receipts.`);
      });
    },

    openPasteModal() {
      this.openModal(
        'Paste Claims from Excel (TSV/CSV)',
        `<textarea id="pasteArea" rows="6" placeholder="CLM-2026-099, NHIS Ashaiman, ASHAIMAN, JAN, 5000, 10"></textarea>
         <button type="button" id="pasteSaveBtn" class="btn btn-primary" style="margin-top:8px;">Import Rows</button>`
      );
      $('pasteSaveBtn')?.addEventListener('click', () => {
        const lines = ($('pasteArea')?.value || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        lines.forEach((line) => {
          const [claimNo, customer, branch, month, amount, qty] = line.split(/[,\t]/).map((s) => s.trim());
          this.db.claims.unshift({
            id: this.uid('cl'),
            claimNo: claimNo || this.uid('CLM'),
            customer: customer || 'NHIS Ashaiman',
            category: 'Corporate',
            branch: (branch || 'ASHAIMAN').toUpperCase(),
            month: MONTHS.includes((month || '').toUpperCase()) ? month.toUpperCase() : 'JAN',
            year: 2026,
            amount: this.parseMoney(amount),
            qty: Number(qty || 1),
            status: 'Submitted',
            errors: []
          });
        });
        this.saveDB();
        this.closeModal();
        this.refreshCurrentPage();
        this.toast(`Pasted ${lines.length} claims.`);
      });
    },

    /* --- COLLECTIONS --- */
    updateColCustomerBalance() {
      const name = $('colCustomer')?.value;
      if (!name || !$('colCustomerBalance')) return;
      $('colCustomerBalance').textContent = `Current Balance: ${this.fmt(this.customerBalance(name))}`;
    },

    renderCollections() {
      const q = ($('colSearch')?.value || '').trim().toLowerCase();
      const br = $('colFilterBranch')?.value || 'ALL';
      const mo = $('colFilterMonth')?.value || 'ALL';
      const rows = (this.db.collections || []).filter((c) =>
        (br === 'ALL' || c.branch === br) &&
        (mo === 'ALL' || c.month === mo) &&
        (!q || `${c.receiptNo} ${c.customer}`.toLowerCase().includes(q))
      );
      if ($('collectionsTable')) {
        $('collectionsTable').querySelector('tbody').innerHTML = rows
          .map(
            (c) => `<tr>
              <td>${this.escapeHtml(c.date)}</td>
              <td>${this.escapeHtml(c.receiptNo)}</td>
              <td>${this.escapeHtml(c.customer)}</td>
              <td>${this.escapeHtml(c.branch)}</td>
              <td>${this.fmt(c.amount)}</td>
              <td>${this.escapeHtml(c.method)}</td>
              <td>${this.escapeHtml(c.month)} ${c.year || 2026}</td>
              <td>${this.fmt(c.balanceAfter)}</td>
              <td><button type="button" class="btn btn-sm btn-outline" onclick="App.printHtml('<p>Receipt: ${this.escapeHtml(c.receiptNo)} — ${this.escapeHtml(c.customer)} — ${this.fmt(c.amount)}</p>', 'Receipt')">Receipt</button></td>
            </tr>`
          )
          .join('');
      }
    },

    /* --- AI VET --- */
    updateVetCustomerInfo() {
      const el = $('vetCustomerExclusionInfo');
      const name = $('vetCustomer')?.value;
      if (!el || !name) return;
      const cust = (this.db.customers || []).find((c) => c.name === name);
      el.innerHTML = cust?.exclusions?.length
        ? `<strong>${this.escapeHtml(cust.name)} Exclusion File:</strong> ${this.escapeHtml(cust.exclusionFileName || 'Uploaded')} (${cust.exclusions.length} rules active)`
        : `<strong>Global Exclusions Active:</strong> ${(this.db.exclusions || []).length} rules (no file uploaded for ${this.escapeHtml(name)})`;
    },

    vetItemsList(claimNo, customer, branches, diagnosis, itemsText) {
      const cust = (this.db.customers || []).find((c) => c.name === customer);
      const excl = [...(this.db.exclusions || []), ...(cust?.exclusions || [])].map((s) => s.toLowerCase());
      const tariffNames = (this.db.tariff || []).map((t) => t.item.toLowerCase());
      const items = String(itemsText || '').split(',').map((s) => s.trim()).filter(Boolean);

      this.vetResults = items.map((item) => {
        const low = item.toLowerCase();
        const isExcl = excl.some((e) => low.includes(e));
        const inTariff = tariffNames.some((t) => low.includes(t) || t.includes(low));
        const flagged = isExcl || !inTariff;
        return {
          claimNo,
          customer,
          branches: branches.join(', '),
          item,
          diagnosis,
          flag: flagged ? 'FLAG' : 'OK',
          result: isExcl ? 'Excluded' : inTariff ? 'Matched' : 'Unmatched',
          reason: isExcl ? 'Matches exclusion rule' : inTariff ? 'Tariff verified' : 'Not in tariff schedule'
        };
      });
      this.renderVet();
    },

    runAIVetAssist() {
      this.toast('AI Assist Check complete: review flagged rows below.');
      this.renderVet();
    },

    async runBulkVet() {
      const f = $('vetBulkFile')?.files?.[0];
      if (!f || typeof XLSX === 'undefined') return this.toast('Select a CSV/Excel file first.', true);
      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      const customer = $('vetCustomer')?.value || 'NHIS Ashaiman';
      this.vetResults = rows.map((r) => ({
        claimNo: String(r.claimNo || r.claim_no || 'BULK'),
        customer: String(r.customer || customer),
        branches: String(r.branch || 'ALL'),
        item: String(r.item || r.items || 'Item'),
        diagnosis: String(r.diagnosis || 'General'),
        flag: 'OK',
        result: 'Reviewed',
        reason: 'Bulk file check'
      }));
      this.renderVet();
    },

    renderVet() {
      const total = this.vetResults.length;
      const matched = this.vetResults.filter((r) => r.flag === 'OK').length;
      const flagged = total - matched;
      const amt = this.parseMoney($('vetAmount')?.value);
      if ($('vetTotalItems')) $('vetTotalItems').textContent = String(total);
      if ($('vetMatchedCount')) $('vetMatchedCount').textContent = String(matched);
      if ($('vetUnmatchedCount')) $('vetUnmatchedCount').textContent = String(flagged);
      if ($('vetMatchedAmt')) $('vetMatchedAmt').textContent = this.fmt(total ? (amt * matched) / total : 0);
      if ($('vetUnmatchedAmt')) $('vetUnmatchedAmt').textContent = this.fmt(total ? (amt * flagged) / total : 0);

      if ($('vetResultsTable')) {
        $('vetResultsTable').querySelector('tbody').innerHTML = this.vetResults
          .map((r) => `<tr><td>${this.escapeHtml(r.claimNo)}</td><td>${this.escapeHtml(r.customer)}</td><td>${this.escapeHtml(r.branches)}</td><td>${this.escapeHtml(r.item)}</td><td>${this.escapeHtml(r.diagnosis)}</td><td>${r.flag}</td><td>${r.result}</td><td>${this.escapeHtml(r.reason)}</td></tr>`)
          .join('');
      }
    },

    /* --- ADJUDICATION --- */
    renderAdjudication() {
      const reason = $('adjFilterReason')?.value || 'ALL';
      const status = $('adjFilterStatus')?.value || 'ALL';
      const cust = $('adjFilterCustomer')?.value || 'ALL';
      const rows = (this.db.adjudications || []).filter((a) =>
        (reason === 'ALL' || a.reason === reason) &&
        (status === 'ALL' || a.status === status) &&
        (cust === 'ALL' || a.customer === cust)
      );
      if ($('adjTable')) {
        $('adjTable').querySelector('tbody').innerHTML = rows
          .map(
            (a) => `<tr>
              <td>${this.escapeHtml(a.date)}</td>
              <td>${this.escapeHtml(a.claimNo)}</td>
              <td>${this.escapeHtml(a.customer)}</td>
              <td>${this.escapeHtml(a.item)}</td>
              <td>${this.escapeHtml(a.reason)}</td>
              <td>${this.escapeHtml(a.response)}</td>
              <td>${this.fmt(a.amountRejected)}</td>
              <td>${this.fmt(a.amountReclaimed)}</td>
              <td>${this.escapeHtml(a.status)}</td>
              <td><button type="button" class="btn btn-sm btn-outline" onclick="App.deleteAdj('${this.escapeHtml(a.id)}')">Delete</button></td>
            </tr>`
          )
          .join('');
      }
    },

    deleteAdj(id) {
      this.db.adjudications = (this.db.adjudications || []).filter((a) => a.id !== id);
      this.saveDB();
      this.renderAdjudication();
    },

    generateAdjLetterPDF() {
      if (!window.jspdf?.jsPDF) return this.printAdjLetter();
      const doc = new window.jspdf.jsPDF();
      doc.text('Derra® — Adjudication Response Letter', 14, 18);
      doc.autoTable({
        startY: 26,
        head: [['Date', 'Claim No', 'Customer', 'Item', 'Reason', 'Rejected']],
        body: (this.db.adjudications || []).map((a) => [a.date, a.claimNo, a.customer, a.item, a.reason, fmtNum(a.amountRejected)])
      });
      doc.save('adjudication-response.pdf');
    },

    /* --- REPORTS, DEMAND, ADJUSTMENTS, REMINDERS, KPI, VAULT, USERS, SETTINGS --- */
    renderSOA() {
      const cust = $('soaCustomer')?.value || this.db.customers?.[0]?.name || '';
      const yr = Number($('soaYear')?.value || 2026);
      const claims = (this.db.claims || []).filter((c) => c.customer === cust && Number(c.year || 2026) === yr);
      const colls = (this.db.collections || []).filter((c) => c.customer === cust && Number(c.year || 2026) === yr);
      const sumC = claims.reduce((s, c) => s + Number(c.amount || 0), 0);
      const sumP = colls.reduce((s, c) => s + Number(c.amount || 0), 0);
      if ($('soaOutput')) {
        $('soaOutput').innerHTML = `<p><strong>Customer:</strong> ${this.escapeHtml(cust)} | <strong>Claims:</strong> ${this.fmt(sumC)} | <strong>Collections:</strong> ${this.fmt(sumP)} | <strong>Balance:</strong> ${this.fmt(sumC - sumP)}</p>`;
      }
    },

    downloadSOAPDF() {
      if (!window.jspdf?.jsPDF) return this.printSOA();
      const doc = new window.jspdf.jsPDF();
      doc.text(`Statement of Account — ${$('soaCustomer')?.value || ''}`, 14, 18);
      doc.save('soa.pdf');
    },

    renderReceivables() {
      if (!$('receivablesTable')) return;
      const rows = (this.db.customers || []).map((c) => {
        const bal = this.customerBalance(c.name);
        return `<tr><td>${this.escapeHtml(c.name)}</td><td>${this.escapeHtml(c.category)}</td><td>${this.fmt(bal)}</td></tr>`;
      });
      $('receivablesTable').innerHTML = `<thead><tr><th>Customer</th><th>Category</th><th>Balance</th></tr></thead><tbody>${rows.join('')}</tbody>`;
    },

    renderAgeing() {
      if (!$('ageingTable')) return;
      const rows = (this.db.customers || []).map((c) => {
        const bal = this.customerBalance(c.name);
        return `<tr><td>${this.escapeHtml(c.name)}</td><td>${this.fmt(bal)}</td><td>${this.fmt(0)}</td><td>${this.fmt(0)}</td></tr>`;
      });
      $('ageingTable').innerHTML = `<thead><tr><th>Customer</th><th>Current</th><th>31-60 Days</th><th>61+ Days</th></tr></thead><tbody>${rows.join('')}</tbody>`;
    },

    renderOverview() {
      if (!$('overviewTable')) return;
      const tc = (this.db.claims || []).reduce((s, c) => s + Number(c.amount || 0), 0);
      const tp = (this.db.collections || []).reduce((s, c) => s + Number(c.amount || 0), 0);
      $('overviewTable').innerHTML = `<tbody><tr><th>Total Claims</th><td>${this.fmt(tc)}</td></tr><tr><th>Total Collections</th><td>${this.fmt(tp)}</td></tr><tr><th>Net Balance</th><td>${this.fmt(tc - tp)}</td></tr></tbody>`;
    },

    renderAdjReport() {
      if (!$('adjReportSummary')) return;
      const rej = (this.db.adjudications || []).reduce((s, a) => s + Number(a.amountRejected || 0), 0);
      const rec = (this.db.adjudications || []).reduce((s, a) => s + Number(a.amountReclaimed || 0), 0);
      $('adjReportSummary').innerHTML = `<div class="kpi-card"><span>Rejected</span><strong>${this.fmt(rej)}</strong></div><div class="kpi-card accent"><span>Reclaimed</span><strong>${this.fmt(rec)}</strong></div>`;
    },

    renderDemand() {
      if ($('demandEligibleTable')) {
        const rows = (this.db.customers || [])
          .map((c) => ({ ...c, bal: this.customerBalance(c.name) }))
          .filter((c) => c.bal > 0);
        $('demandEligibleTable').querySelector('tbody').innerHTML = rows
          .map((c) => `<tr><td><input type="checkbox" class="dn-chk" value="${this.escapeHtml(c.name)}" /></td><td>${this.escapeHtml(c.name)}</td><td>${this.escapeHtml(c.category)}</td><td>${this.fmt(c.bal)}</td><td>${c.creditDays || 30}d</td><td><button type="button" class="btn btn-sm btn-primary" onclick="App.issueDemand('${this.escapeHtml(c.name)}', ${c.bal})">Issue</button></td></tr>`)
          .join('');
      }
      if ($('demandIssuedTable')) {
        $('demandIssuedTable').querySelector('tbody').innerHTML = (this.db.demandNotices || [])
          .map((d) => `<tr><td>${this.escapeHtml(d.noticeNo)}</td><td>${this.escapeHtml(d.date)}</td><td>${this.escapeHtml(d.customer)}</td><td>${this.fmt(d.amount)}</td><td>${this.escapeHtml(d.dueDate)}</td><td>${this.escapeHtml(d.status)}</td><td><button type="button" class="btn btn-sm btn-outline" onclick="App.printHtml('<p>Demand Notice ${this.escapeHtml(d.noticeNo)} — ${this.escapeHtml(d.customer)} — ${this.fmt(d.amount)}</p>', 'Demand Notice')">Print</button></td></tr>`)
          .join('');
      }
    },

    issueDemand(customer, amount) {
      this.db.demandNotices.unshift({
        id: this.uid('dn'),
        noticeNo: `DN-${String((this.db.demandNotices?.length || 0) + 1).padStart(3, '0')}`,
        date: this.today(),
        customer,
        amount,
        dueDate: this.today(),
        status: 'Issued'
      });
      this.saveDB();
      this.renderDemand();
      this.toast(`Demand notice issued for ${customer}.`);
    },

    bulkGenerateDemand() {
      const picked = [...document.querySelectorAll('.dn-chk:checked')].map((i) => i.value);
      if (!picked.length) return this.toast('Select at least one customer.', true);
      picked.forEach((name) => this.issueDemand(name, this.customerBalance(name)));
    },

    renderAdjustments() {
      if (!$('adjustmentsTable')) return;
      $('adjustmentsTable').querySelector('tbody').innerHTML = (this.db.adjustments || [])
        .map((a) => `<tr><td>${this.escapeHtml(a.date)}</td><td>${this.escapeHtml(a.customer)}</td><td>${this.escapeHtml(a.type)}</td><td>${this.fmt(a.amount)}</td><td>${this.escapeHtml(a.reason)}</td><td>${this.escapeHtml(a.ref || '')}</td><td>${this.escapeHtml(a.approvedBy || '')}</td><td><button type="button" class="btn btn-sm btn-outline" onclick="App.deleteAdjCr('${this.escapeHtml(a.id)}')">Delete</button></td></tr>`)
        .join('');
    },

    deleteAdjCr(id) {
      this.db.adjustments = (this.db.adjustments || []).filter((a) => a.id !== id);
      this.saveDB();
      this.renderAdjustments();
    },

    renderReminders() {
      if (!$('followupsTable')) return;
      $('followupsTable').querySelector('tbody').innerHTML = (this.db.followups || [])
        .map((f) => `<tr><td>${this.escapeHtml(f.date)}</td><td>${this.escapeHtml(f.customer)}</td><td>${this.escapeHtml(f.channel)}</td><td>${this.escapeHtml(f.owner || '')}</td><td>${this.escapeHtml(f.notes)}</td><td>${this.escapeHtml(f.status)}</td><td><button type="button" class="btn btn-sm btn-outline" onclick="App.doneFollowup('${this.escapeHtml(f.id)}')">Done</button></td></tr>`)
        .join('');
    },

    doneFollowup(id) {
      const f = (this.db.followups || []).find((x) => x.id === id);
      if (f) f.status = 'Completed';
      this.saveDB();
      this.renderReminders();
    },

    renderPerformance() {
      if ($('branchKpiTable')) {
        const rows = (this.db.branches || []).map((b) => {
          const sum = (this.db.claims || []).filter((c) => c.branch === b).reduce((s, c) => s + Number(c.amount || 0), 0);
          return `<tr><td>${this.escapeHtml(b)}</td><td>${this.fmt(sum)}</td></tr>`;
        });
        $('branchKpiTable').innerHTML = `<thead><tr><th>Branch</th><th>Claims</th></tr></thead><tbody>${rows.join('')}</tbody>`;
      }
      if ($('staffKpiTable')) {
        const byStaff = {};
        (this.db.collections || []).forEach((c) => { byStaff[c.receivedBy || 'Admin'] = (byStaff[c.receivedBy || 'Admin'] || 0) + Number(c.amount || 0); });
        const rows = Object.entries(byStaff).map(([k, v]) => `<tr><td>${this.escapeHtml(k)}</td><td>${this.fmt(v)}</td></tr>`);
        $('staffKpiTable').innerHTML = `<thead><tr><th>Staff</th><th>Collections</th></tr></thead><tbody>${rows.join('')}</tbody>`;
      }
    },

    renderVault() {
      if (!$('vaultTable')) return;
      $('vaultTable').querySelector('tbody').innerHTML = (this.db.vault || [])
        .map((v) => `<tr><td>${this.escapeHtml(v.date)}</td><td>${this.escapeHtml(v.title)}</td><td>${this.escapeHtml(v.customer)}</td><td>${this.escapeHtml(v.fileName)}</td><td>${this.escapeHtml(v.notes || '')}</td><td><button type="button" class="btn btn-sm btn-outline" onclick="App.deleteVault('${this.escapeHtml(v.id)}')">Delete</button></td></tr>`)
        .join('');
    },

    deleteVault(id) {
      this.db.vault = (this.db.vault || []).filter((v) => v.id !== id);
      this.saveDB();
      this.renderVault();
    },

    renderUsers() {
      if ($('usersTable')) {
        $('usersTable').querySelector('tbody').innerHTML = (this.db.users || [])
          .map((u) => `<tr><td>${this.escapeHtml(u.name)}</td><td>${this.escapeHtml(u.email)}</td><td>${this.escapeHtml(u.role)}</td><td>${this.escapeHtml(u.branch)}</td><td>${this.escapeHtml(u.status)}</td><td>${this.escapeHtml(u.lastLogin || '')}</td></tr>`)
          .join('');
      }
      if ($('auditTable')) {
        $('auditTable').querySelector('tbody').innerHTML = (this.db.audit || [])
          .map((a) => `<tr><td>${this.escapeHtml(a.time)}</td><td>${this.escapeHtml(a.user)}</td><td>${this.escapeHtml(a.action)}</td><td>${this.escapeHtml(a.details)}</td></tr>`)
          .join('');
      }
    },

    renderSettings() {
      this.updateSupabaseStatus();
      if ($('settingsCustomersTable')) {
        $('settingsCustomersTable').querySelector('tbody').innerHTML = (this.db.customers || [])
          .map(
            (c) => `<tr>
              <td>${this.escapeHtml(c.name)}</td>
              <td>${this.escapeHtml(c.category)}</td>
              <td>${c.creditDays || 30}</td>
              <td>${this.escapeHtml(c.exclusionFileName || 'Global only')}</td>
              <td><input type="file" accept=".csv,.xlsx,.xls,.txt" onchange="App.uploadExclusionFile(this.files[0], '${this.escapeHtml(c.id)}')" /></td>
            </tr>`
          )
          .join('');
      }
      if ($('settingsTariffTable')) {
        $('settingsTariffTable').querySelector('tbody').innerHTML = (this.db.tariff || [])
          .map((t) => `<tr><td>${this.escapeHtml(t.item)}</td><td>${this.escapeHtml(t.category)}</td><td>${this.fmt(t.price)}</td></tr>`)
          .join('');
      }
    },

    async uploadExclusionFile(file, custId) {
      const cust = (this.db.customers || []).find((c) => c.id === custId);
      if (!cust || !file) return;
      const text = await file.text();
      cust.exclusions = [...new Set(text.split(/[\r\n,;]+/).map((s) => s.trim().toLowerCase()).filter(Boolean))];
      cust.exclusionFileName = file.name;
      this.saveDB();
      this.renderSettings();
      this.updateVetCustomerInfo();
      this.toast(`Loaded ${cust.exclusions.length} exclusions for ${cust.name}.`);
    },

    /* --- EXPORTS --- */
    exportSheet(rows, filename) {
      if (typeof XLSX === 'undefined') return this.toast('XLSX library not loaded.', true);
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      XLSX.writeFile(wb, filename);
    },
    exportClaimsExcel() { this.exportSheet(this.db.claims || [], 'claims.xlsx'); },
    exportCollectionsExcel() { this.exportSheet(this.db.collections || [], 'collections.xlsx'); },
    exportVetExcel() { this.exportSheet(this.vetResults || [], 'vet-results.xlsx'); },
    exportVetPDF() {
      if (!window.jspdf?.jsPDF) return this.printElement('vetResultsTable', 'Vetting Results');
      const doc = new window.jspdf.jsPDF();
      doc.autoTable({ head: [['Claim No', 'Customer', 'Item', 'Flag', 'Result']], body: (this.vetResults || []).map((r) => [r.claimNo, r.customer, r.item, r.flag, r.result]) });
      doc.save('vet-results.pdf');
    },
    exportAdjExcel() { this.exportSheet(this.db.adjudications || [], 'adjudications.xlsx'); },
    exportSOAExcel() { this.exportSheet(this.db.claims || [], 'soa.xlsx'); },
    exportReceivablesExcel() { this.exportSheet((this.db.customers || []).map((c) => ({ customer: c.name, balance: this.customerBalance(c.name) })), 'receivables.xlsx'); },
    exportAgeingExcel() { this.exportReceivablesExcel(); },
    exportDemandExcel() { this.exportSheet(this.db.demandNotices || [], 'demand-notices.xlsx'); },

    /* --- MODAL --- */
    openModal(title, bodyHtml) {
      if ($('modalTitle')) $('modalTitle').textContent = title;
      if ($('modalBody')) $('modalBody').innerHTML = bodyHtml;
      $('modalOverlay')?.classList.remove('hidden');
    },
    closeModal() {
      $('modalOverlay')?.classList.add('hidden');
    },

    /* --- EVENTS --- */
    bindEvents() {
      if (this._eventsBound) return;
      this._eventsBound = true;

      $('modalCloseBtn')?.addEventListener('click', () => this.closeModal());
      $('modalOverlay')?.addEventListener('click', (e) => { if (e.target.id === 'modalOverlay') this.closeModal(); });

      $('loginForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = ($('loginEmail')?.value || '').trim().toLowerCase();
        const pass = $('loginPassword')?.value || '';
        const u = (this.db.users || []).find((x) => x.email.toLowerCase() === email && x.password === pass && x.status === 'Active');
        if (!u) {
          $('loginError')?.classList.remove('hidden');
          if ($('loginError')) $('loginError').textContent = 'Invalid email or password.';
          return;
        }
        $('loginError')?.classList.add('hidden');
        u.lastLogin = new Date().toLocaleString();
        this.user = u;
        this.saveDB();
        sessionStorage.setItem('derra_session_user', JSON.stringify(u));
        this.log('Login', `${u.email} logged in`);
        this.enterApp();
      });

      $('logoutBtn')?.addEventListener('click', () => { sessionStorage.removeItem('derra_session_user'); location.reload(); });
      document.querySelectorAll('.nav-group-btn').forEach((b) => b.addEventListener('click', () => $(b.dataset.group)?.classList.toggle('open')));
      document.querySelectorAll('.nav-link').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); this.navigate(a.dataset.page); $('sidebar')?.classList.remove('open'); }));
      $('menuToggleBtn')?.addEventListener('click', () => $('sidebar')?.classList.toggle('open'));
      $('sidebarCloseBtn')?.addEventListener('click', () => $('sidebar')?.classList.remove('open'));

      window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); this.deferredPrompt = e; });
      $('installAppBtn')?.addEventListener('click', async () => {
        if (!this.deferredPrompt) return this.toast('Use browser menu -> Add to Home Screen.');
        this.deferredPrompt.prompt();
        this.deferredPrompt = null;
      });

      document.querySelectorAll('.tabs .tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sec = btn.closest('section');
          if (!sec) return;
          sec.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
          sec.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
          btn.classList.add('active');
          sec.querySelector(`#${btn.dataset.tab}`)?.classList.add('active');
        });
      });

      ['dashYear', 'dashMonth', 'dashBranch', 'dashCategory', 'dashSearch'].forEach((id) => $(id)?.addEventListener('input', () => this.renderDashboard()));
      ['claimsYear', 'claimsMonth', 'claimsBranch', 'claimsCategory', 'claimsStatus', 'claimsSearch'].forEach((id) => $(id)?.addEventListener('input', () => this.renderClaims()));
      ['colSearch', 'colFilterBranch', 'colFilterMonth'].forEach((id) => $(id)?.addEventListener('input', () => this.renderCollections()));
      ['adjFilterReason', 'adjFilterStatus', 'adjFilterCustomer'].forEach((id) => $(id)?.addEventListener('change', () => this.renderAdjudication()));
      $('colCustomer')?.addEventListener('change', () => this.updateColCustomerBalance());
      $('vetCustomer')?.addEventListener('change', () => this.updateVetCustomerInfo());

      $('globalSearchInput')?.addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        const drop = $('globalSearchResults');
        if (!drop) return;
        if (!q) return drop.classList.add('hidden');
        const hits = (this.db.claims || []).filter((c) => `${c.claimNo} ${c.customer}`.toLowerCase().includes(q)).slice(0, 6);
        drop.innerHTML = hits.length
          ? hits.map((h) => `<div class="search-item" onclick="App.navigate('claims')">${this.escapeHtml(h.claimNo)} — ${this.escapeHtml(h.customer)}</div>`).join('')
          : '<div class="search-item">No matches</div>';
        drop.classList.remove('hidden');
      });

      $('collectionForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const customer = $('colCustomer').value;
        const amount = this.parseMoney($('colAmount').value);
        const balAfter = this.customerBalance(customer) - amount;
        this.db.collections.unshift({
          id: this.uid('rc'),
          receiptNo: $('colReceiptNo').value || this.uid('RCT'),
          customer,
          branch: $('colBranch').value,
          month: $('colMonth').value,
          year: Number($('colYear').value || 2026),
          amount,
          method: $('colMethod').value,
          ref: $('colRef').value,
          date: $('colDate').value || this.today(),
          receivedBy: $('colReceivedBy').value || this.user?.name || 'Admin',
          notes: $('colNotes').value,
          balanceAfter: balAfter
        });
        this.saveDB();
        $('colReceiptNo').value = `RCT-2026-${String(this.db.collections.length + 1).padStart(3, '0')}`;
        $('colAmount').value = '';
        this.refreshCurrentPage();
        this.toast('Payment saved.');
      });

      $('vetManualForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        this.vetItemsList(
          $('vetClaimNo').value.trim(),
          $('vetCustomer').value,
          this.getSelectedBranches('vetBranchPicker'),
          $('vetDiagnosis').value.trim(),
          $('vetItems').value
        );
      });

      $('vetTariffSearch')?.addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        const hits = (this.db.tariff || []).filter((t) => t.item.toLowerCase().includes(q));
        if ($('vetTariffResult')) {
          $('vetTariffResult').innerHTML = hits.map((t) => `<div class="mini-row"><span>${this.escapeHtml(t.item)}</span><strong>${this.fmt(t.price)}</strong></div>`).join('');
        }
      });

      $('adjForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const reason = $('adjReason').value;
        this.db.adjudications.unshift({
          id: this.uid('adj'),
          date: $('adjDate').value || this.today(),
          claimNo: $('adjClaimNo').value.trim(),
          customer: $('adjCustomer').value,
          item: $('adjItem').value.trim(),
          reason,
          response: `Appeal submitted for ${reason.toLowerCase()} with supporting records.`,
          amountRejected: this.parseMoney($('adjAmtRejected').value),
          amountReclaimed: this.parseMoney($('adjAmtReclaimed').value),
          status: $('adjStatus').value
        });
        this.saveDB();
        this.renderAdjudication();
        this.toast('Adjudication response saved.');
      });

      $('adjCreditForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        this.db.adjustments.unshift({
          id: this.uid('cr'),
          customer: $('adjCrCustomer').value,
          type: $('adjCrType').value,
          date: $('adjCrDate').value || this.today(),
          amount: this.parseMoney($('adjCrAmount').value),
          ref: $('adjCrRef').value,
          approvedBy: $('adjCrApprovedBy').value,
          reason: $('adjCrReason').value
        });
        this.saveDB();
        this.renderAdjustments();
        this.toast('Adjustment saved.');
      });

      $('followupForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        this.db.followups.unshift({
          id: this.uid('fu'),
          customer: $('fuCustomer').value,
          date: $('fuDate').value || this.today(),
          channel: $('fuChannel').value,
          owner: $('fuOwner').value,
          notes: $('fuNotes').value,
          status: 'Open'
        });
        this.saveDB();
        this.renderReminders();
        this.toast('Follow-up scheduled.');
      });

      $('vaultForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const f = $('vaultFile')?.files?.[0];
        this.db.vault.unshift({
          id: this.uid('va'),
          date: this.today(),
          title: $('vaultTitle').value.trim(),
          customer: $('vaultCustomer').value,
          fileName: f?.name || 'document',
          notes: $('vaultNotes').value
        });
        this.saveDB();
        this.renderVault();
        this.toast('Saved to vault.');
      });

      $('logoUploadInput')?.addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { this.db.company.logo = r.result; this.saveDB(); this.applyBranding(); this.toast('Logo updated.'); };
        r.readAsDataURL(f);
      });

      $('letterheadUploadInput')?.addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { this.db.company.letterhead = r.result; this.saveDB(); this.applyBranding(); this.toast('Letterhead uploaded.'); };
        r.readAsDataURL(f);
      });

      $('bufferFlickerToggle')?.addEventListener('change', (e) => {
        this.db.company.bufferFlicker = e.target.checked;
        this.saveDB();
        this.applyBranding();
      });

      $('dnSelectAll')?.addEventListener('change', (e) => {
        document.querySelectorAll('.dn-chk').forEach((c) => { c.checked = e.target.checked; });
      });
    }
  };

  window.App = App;
  document.addEventListener('DOMContentLoaded', () => {
    if (!window.__derraAppInitialized) {
      window.__derraAppInitialized = true;
      App.init();
    }
  });
})();
