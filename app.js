/* Derra® Claims Book - app.js - FULL FILE */
(() => {
  if (window.__derraAppLoaded) return;
  window.__derraAppLoaded = true;

  const SUPABASE_URL = window.DERRA_SUPABASE_URL || "https://njhyysgrahckvnvnkbtc.supabase.co";
  const SUPABASE_KEY = window.DERRA_SUPABASE_KEY || "sb_publishable_YyDFnoXZun2EsrZ0iA0QkQ_ZALUmaM2";
  const supabaseClient =
    window.derraSupabaseClient ||
    (window.derraSupabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY));

  // --- helpers ---
  const $ = (id) => document.getElementById(id);
  const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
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
    settings: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    download: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/></svg>',
    bell: '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
  };

  const baseApp = window.App || {};
  const App = Object.assign(baseApp, {
    db: baseApp.db || null,
    user: baseApp.user || null,
    currentPage: baseApp.currentPage || 'dashboard',
    vetResults: baseApp.vetResults || [],
    charts: baseApp.charts || {},
    pendingAIUpload: baseApp.pendingAIUpload || null,
    modalPrintPayloads: baseApp.modalPrintPayloads || {},

    escapeHtml(v) {
      return String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    fmt(n) {
      const c = this.db?.company?.currency || 'GHS';
      return `${c} ${fmtNum(n)}`;
    },

    today() {
      return new Date().toISOString().slice(0, 10);
    },

    toast(msg, isError = false) {
      const el = $('toast') || $('toastContainer');
      if (el) {
        el.textContent = msg;
        el.classList.toggle('error', Boolean(isError));
        el.classList.remove('hidden');
        clearTimeout(this._toastTimer);
        this._toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
      } else {
        (isError ? console.error : console.log)(msg);
      }
    },

    enterApp() {
      $('loginScreen')?.classList.add('hidden');
      $('appShell')?.classList.remove('hidden');
      if ($('currentUserName') && this.user) $('currentUserName').textContent = this.user.name || this.user.email;
      if ($('currentUserRole') && this.user) $('currentUserRole').textContent = this.user.role || 'User';
      this.updateSupabaseStatus();
      this.refreshCurrentPage();
      this.navigate(this.currentPage || 'dashboard');
    },

    closeModal() {
      $('modalOverlay')?.classList.add('hidden');
    },

    async init() {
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
        supabase: { url: SUPABASE_URL, key: SUPABASE_KEY, accessToken: '', refreshToken: '', authEmail: '' },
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
          { id: 'cl1', claimNo: 'CLM-2026-001', customer: 'NHIS Ashaiman', category: 'NHIS', branch: 'ASHAIMAN', month: 'JAN', year: 2026, amount: 18500, qty: 120, type: 'OPD', diagnosis: 'Malaria', items: 'Consultation, Paracetamol 500mg', date: '2026-01-15', status: 'Submitted', errors: [], history: [{date:'2026-01-15', status:'Submitted', by:'Admin', note:'Initial entry'}] },
          { id: 'cl2', claimNo: 'CLM-2026-002', customer: 'Acacia Health Insurance', category: 'Private Insurance', branch: 'TEMA', month: 'FEB', year: 2026, amount: 12400, qty: 45, type: 'OPD', diagnosis: 'Hypertension', items: 'Consultation, Full Blood Count (FBC)', date: '2026-02-12', status: 'Adjudicated', errors: [], history: [{date:'2026-02-12', status:'Submitted', by:'Admin', note:'Initial entry'}] },
          { id: 'cl3', claimNo: 'CLM-2026-003', customer: 'GHAPOHA Corporate', category: 'Corporate', branch: 'MEDICAL MALL', month: 'MAR', year: 2026, amount: 9800, qty: 30, type: 'IPD', diagnosis: 'Checkup', items: 'Consultation', date: '2026-03-10', status: 'Queried', errors: [], history: [{date:'2026-03-10', status:'Queried', by:'Admin', note:'Pending docs'}] }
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
        const saved = localStorage.getItem('derra_db_backup');
        if (saved) {
          const parsed = JSON.parse(saved);
          this.db = { ...this.defaultDB(), ...parsed };
          this.db.supabase = { ...this.defaultDB().supabase, ...(parsed.supabase || {}) };
          return;
        }
      } catch (e) {}
      this.db = this.defaultDB();
    },

    saveDB() {
      try { localStorage.setItem('derra_db_backup', JSON.stringify(this.db)); } catch (e) {}
    },

    sbHeaders() {
      const { key, accessToken } = this.db.supabase || {};
      return {
        'Content-Type': 'application/json',
        'apikey': key || SUPABASE_KEY,
        'Authorization': `Bearer ${accessToken || key || SUPABASE_KEY}`,
        'Prefer': 'resolution=merge-duplicates,return=representation'
      };
    },
    sbUrl(table, query = '') {
      const base = (this.db.supabase?.url || SUPABASE_URL).replace(/\/+$/, '');
      return `${base}/rest/v1/${table}${query ? '?' + query : ''}`;
    },
    sbReady() {
      return Boolean((this.db.supabase?.url || SUPABASE_URL) && (this.db.supabase?.key || SUPABASE_KEY) && this.db.supabase?.accessToken);
    },
    updateSupabaseStatus() {
      const el = $('sbStatusText');
      if (!el) return;
      el.textContent = this.sbReady() ? `Status: Connected as ${this.db.supabase.authEmail}` : 'Status: Not connected (offline localStorage)';
      el.style.color = this.sbReady() ? '#16A34A' : '#64748B';
    },

    async loadFromCloud() {
      if (!this.sbReady()) return false;
      try {
        const [cust, claims, colls] = await Promise.all([
          fetch(this.sbUrl('customers', 'select=data'), { headers: this.sbHeaders() }),
          fetch(this.sbUrl('claims', 'select=data'), { headers: this.sbHeaders() }),
          fetch(this.sbUrl('collections', 'select=data'), { headers: this.sbHeaders() })
        ]);
        if (!cust.ok || !claims.ok || !colls.ok) return false;
        const [custRows, claimRows, collRows] = await Promise.all([cust.json(), claims.json(), colls.json()]);
        const hasCloud = (claimRows || []).length || (custRows || []).length || (collRows || []).length;
        if (hasCloud) {
          this.db.customers = (custRows || []).map(r => r.data).filter(Boolean);
          this.db.claims = (claimRows || []).map(r => r.data).filter(Boolean);
          this.db.collections = (collRows || []).map(r => r.data).filter(Boolean);
          this.saveDB();
          return true;
        }
        return false;
      } catch (e) {
        console.log('Cloud load failed', e);
        return false;
      }
    },

    async saveToCloud(table, item) {
      if (!item.id) item.id = 'id_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      this.saveDB();
      if (!this.sbReady()) return;
      const res = await fetch(this.sbUrl(table, 'on_conflict=id'), {
        method: 'POST',
        headers: this.sbHeaders(),
        body: JSON.stringify([{ id: item.id, data: item }])
      });
      if (!res.ok) console.log('Save failed:', table, res.status);
    },

    async deleteFromCloud(table, id) {
      this.saveDB();
      if (!this.sbReady()) return;
      await fetch(this.sbUrl(table, `id=eq.${encodeURIComponent(id)}`), {
        method: 'DELETE',
        headers: this.sbHeaders()
      });
    },

    async pullLiveTables() {
      if (!this.sbReady()) return this.toast('Connect & sign in to Supabase first.', true);
      try {
        const [custR, clmR, colR, adjR] = await Promise.all([
          fetch(this.sbUrl('customers', 'select=*'), { headers: this.sbHeaders() }),
          fetch(this.sbUrl('claims', 'select=*'), { headers: this.sbHeaders() }),
          fetch(this.sbUrl('collections', 'select=*'), { headers: this.sbHeaders() }),
          fetch(this.sbUrl('adjustments', 'select=*'), { headers: this.sbHeaders() })
        ]);
        if (!custR.ok || !clmR.ok || !colR.ok || !adjR.ok) throw new Error('Supabase read failed. Check RLS policies.');
        const [custRows, clmRows, colRows, adjRows] = await Promise.all([custR.json(), clmR.json(), colR.json(), adjR.json()]);
        this.db.customers = custRows.map(r => r.data || ({ id: r.id, name: r.name, category: r.category, contact: r.contact, phone: r.phone, email: r.email, address: r.address, creditDays: Number(r.credit_days ?? 30), creditLimit: Number(r.credit_limit ?? 50000), status: r.status || 'Active', exclusions: [], exclusionFileName: '' }));
        this.db.claims = clmRows.map(r => r.data || ({ id: r.id, claimNo: r.claim_no, customer: r.customer, category: r.category, branch: r.branch, month: r.month, year: Number(r.year), amount: Number(r.amount), qty: Number(r.qty), type: r.claim_type, diagnosis: r.diagnosis, items: r.items, date: r.date_submitted, status: r.status, errors: r.errors || [], history: r.history || [] }));
        this.db.collections = colRows.map(r => r.data || ({ id: r.id, receiptNo: r.receipt_no, customer: r.customer, branch: r.branch, month: r.month, year: Number(r.year), amount: Number(r.amount), method: r.method, ref: r.reference, date: r.date_received, receivedBy: r.received_by, notes: r.notes, allocations: r.allocations || [], balanceAfter: Number(r.balance_after) }));
        this.db.adjustments = adjRows.map(r => r.data || ({ id: r.id, customer: r.customer, type: r.adj_type, date: r.adj_date, amount: Number(r.amount), reason: r.reason, ref: r.reference, approvedBy: r.approved_by, notes: r.notes }));
        this.saveDB();
        this.refreshCurrentPage();
        this.toast('Pulled live Supabase data.');
      } catch (e) {
        this.toast(e.message, true);
      }
    },

    navigate(page = 'dashboard') {
      const target = String(page || 'dashboard');
      this.currentPage = target;

      // Highlight active sidebar link
      document.querySelectorAll('.nav-link').forEach((link) => {
        link.classList.toggle('active', link.dataset.page === target);
      });

      // Update header title if present
      const activeLink = document.querySelector(`.nav-link[data-page="${target}"]`);
      const titleEl = $('pageTitle') || document.querySelector('.topbar h1, .page-title');
      if (titleEl && activeLink) {
        titleEl.textContent = activeLink.textContent.trim();
      }

      // Show matching section/view, hide others
      const pages = document.querySelectorAll('[data-page-view], .page-section, section[id^="page-"]');
      if (pages.length) {
        let matched = false;
        pages.forEach((sec) => {
          const idMatch = sec.id === `page-${target}` || sec.id === target;
          const attrMatch = sec.dataset.pageView === target;
          const show = idMatch || attrMatch;
          sec.classList.toggle('hidden', !show);
          sec.classList.toggle('active', show);
          if (show) matched = true;
        });
        if (!matched && pages[0]) {
          pages[0].classList.remove('hidden');
          pages[0].classList.add('active');
        }
      }

      // Call page-specific renderer if present
      const map = {
        dashboard: 'renderDashboard',
        claims: 'renderClaims',
        collections: 'renderCollections',
        vet: 'renderVet',
        ai: 'renderAI',
        adjudication: 'renderAdjudication',
        reports: 'renderReports',
        demand: 'renderDemand',
        adjustments: 'renderAdjustments',
        reminders: 'renderReminders',
        performance: 'renderPerformance',
        vault: 'renderVault',
        users: 'renderUsers',
        settings: 'renderSettings'
      };
      const fnName = map[target];
      if (fnName && typeof this[fnName] === 'function') {
        this[fnName]();
      } else if (target === 'dashboard') {
        this.renderDashboardFallback();
      }
    },

    renderDashboardFallback() {
      const claims = this.db?.claims || [];
      const colls = this.db?.collections || [];
      const adjs = this.db?.adjustments || [];

      const totalClaims = claims.reduce((s, c) => s + Number(c.amount || 0), 0);
      const totalCollected = colls.reduce((s, c) => s + Number(c.amount || 0), 0);
      const totalAdj = adjs.reduce((s, a) => s + Number(a.amount || 0), 0);
      const balance = Math.max(0, totalClaims - totalCollected - totalAdj);
      const rate = totalClaims > 0 ? (totalCollected / totalClaims) * 100 : 0;
      const vetFlags = claims.filter((c) => (c.errors || []).length > 0 || c.status === 'Queried').length;

      const kpiCards = [...document.querySelectorAll('.kpi-card .kpi-value, .stat-card .stat-value, [data-kpi]')];
      const vals = [
        this.fmt(totalClaims),
        this.fmt(totalCollected),
        this.fmt(balance),
        `${rate.toFixed(1)}%`,
        String(claims.length),
        this.fmt(totalAdj),
        this.fmt(0),
        this.fmt(0),
        String(vetFlags)
      ];
      kpiCards.forEach((el, i) => {
        if (vals[i] !== undefined && (!el.textContent.trim() || el.textContent.includes('0.00') || el.textContent.trim() === '0')) {
          el.textContent = vals[i];
        }
      });
    },

    populateDropdowns() {
      const categories = [...CATEGORIES].sort();
      const branches = Array.isArray(this.db?.branches) ? [...this.db.branches].sort() : [];
      const customers = Array.isArray(this.db?.customers)
        ? [...this.db.customers].sort((a, b) => String(a.name).localeCompare(String(b.name)))
        : [];

      const fillSelect = (id, options, includeAll = false) => {
        const el = $(id);
        if (!el) return;
        const prev = el.value;
        const base = includeAll ? ['<option value="ALL">All</option>'] : [];
        el.innerHTML = base.concat(options.map(o => `<option value="${this.escapeHtml(o)}">${this.escapeHtml(o)}</option>`)).join('');
        if (prev && [...el.options].some(opt => opt.value === prev)) el.value = prev;
      };

      fillSelect('filterCategory', categories, true);
      fillSelect('filterBranch', branches, true);
      fillSelect('vetCustomer', customers.map(c => c.name), false);
      fillSelect('soaCustomer', customers.map(c => c.name), false);
    },

    refreshCurrentPage() {
      try {
        this.applyBranding();
        this.populateDropdowns();
        this.updateVetCustomerInfo();
        if (typeof this.renderDashboard === 'function') this.renderDashboard();
        else this.renderDashboardFallback();
        if (typeof this.renderClaims === 'function') this.renderClaims();
        if (typeof this.renderCollections === 'function') this.renderCollections();
        if (typeof this.renderSOA === 'function') this.renderSOA();
      } catch (e) {
        console.log('refreshCurrentPage', e);
      }
    },

    applyBranding() {
      const logo = this.db?.company?.logo;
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
        lhWrap.innerHTML = this.db?.company?.letterhead
          ? `<img src="${this.db.company.letterhead}" class="letterhead-img" alt="Letterhead" />`
          : 'No letterhead uploaded yet.';
      }
      const toggle = $('bufferFlickerToggle');
      if (toggle) toggle.checked = this.db?.company?.bufferFlicker !== false;
      $('bufferLogoWrap')?.classList.toggle('flicker', this.db?.company?.bufferFlicker !== false);
    },

    updateVetCustomerInfo() {
      const el = $('vetCustomerExclusionInfo');
      const name = $('vetCustomer')?.value;
      if (!el || !name) return;
      const cust = this.db?.customers?.find(c => c.name === name);
      el.innerHTML = cust?.exclusions?.length
        ? `<strong>${this.escapeHtml(cust.name)} Exclusion File:</strong> ${this.escapeHtml(cust.exclusionFileName || 'Uploaded')} (${cust.exclusions.length} rules active)`
        : `<strong>Global Exclusions Active:</strong> ${(this.db?.exclusions || []).length} rules (no file uploaded for ${this.escapeHtml(name)})`;
    },

    bindEvents() {
      if (this._eventsBound) return;
      this._eventsBound = true;

      $('loginForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const email = ($('loginEmail')?.value || '').trim().toLowerCase();
        const pass = $('loginPassword')?.value || '';
        const errEl = $('loginError');
        const u = (this.db.users || []).find(x => String(x.email || '').toLowerCase() === email && x.password === pass && x.status === 'Active');
        if (!u) {
          if (errEl) { errEl.textContent = 'Invalid email or password.'; errEl.classList.remove('hidden'); }
          return;
        }
        if (errEl) errEl.classList.add('hidden');
        u.lastLogin = new Date().toLocaleString();
        this.user = u;
        this.saveDB();
        sessionStorage.setItem('derra_session_user', JSON.stringify(u));
        if (typeof this.log === 'function') this.log('Login', `${u.email} logged in`);
        this.enterApp();
      });

      $('logoutBtn')?.addEventListener('click', () => { sessionStorage.removeItem('derra_session_user'); location.reload(); });
      document.querySelectorAll('.nav-group-btn').forEach(btn => btn.addEventListener('click', () => $(btn.dataset.group)?.classList.toggle('open')));
      document.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', (e) => { e.preventDefault(); this.navigate(a.dataset.page); $('sidebar')?.classList.remove('open'); }));
      $('menuToggleBtn')?.addEventListener('click', () => $('sidebar')?.classList.toggle('open'));
      $('sidebarCloseBtn')?.addEventListener('click', () => $('sidebar')?.classList.remove('open'));

      document.querySelector('[data-action="sync"], #syncBtn, .sync-btn')?.addEventListener('click', async () => {
        if (this.sbReady()) {
          await this.pullLiveTables();
        } else {
          this.toast('Offline mode: sign in to Supabase in Settings to sync cloud data.');
        }
        this.refreshCurrentPage();
      });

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
    }
  });

  window.App = App;
  document.addEventListener('DOMContentLoaded', () => {
    if (!window.__derraAppInitialized) {
      window.__derraAppInitialized = true;
      App.init();
    }
  });
})();
