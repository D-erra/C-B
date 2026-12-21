/* Derra® Claims Book - app.js - FULL FILE */
const SUPABASE_URL = globalThis.DERRA_SUPABASE_URL ?? "https://njhyysgrahckvnvnkbtc.supabase.co";
const SUPABASE_KEY = globalThis.DERRA_SUPABASE_KEY ?? "sb_publishable_YyDFnoXZun2EsrZ0iA0QkQ_ZALUmaM2";
const supabaseClient =
  globalThis.derraSupabaseClient ??
  (globalThis.derraSupabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY));

// --- helpers that were deleted, put them back ---
const $ = globalThis.$ ?? ((id) => document.getElementById(id));
const MONTHS = globalThis.MONTHS ?? ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const CATEGORIES = globalThis.CATEGORIES ?? ['NHIS', 'Private Insurance', 'Corporate', 'Cash'];
const fmtNum =
  globalThis.fmtNum ??
  ((n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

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
  vetResults: [],
  charts: {},
  pendingAIUpload: null,
  modalPrintPayloads: {},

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
        if (this.sbReady()) {
          await this.loadFromCloud();
        }
        this.refreshCurrentPage();
        this.enterApp();
        return;
      }
    } catch (e) {}

    this.refreshCurrentPage();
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
        this.db = { ...this.defaultDB(), ...JSON.parse(saved) };
        this.db.supabase = { ...this.defaultDB().supabase, ...(this.db.supabase || {}) };
        return;
      }
    } catch (e) {}
    this.db = this.defaultDB();
  },

  saveDB() {
    try {
      localStorage.setItem('derra_db_backup', JSON.stringify(this.db));
    } catch (e) {}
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

  populateDropdowns() {
    const categories = Array.isArray(CATEGORIES) ? [...CATEGORIES].sort() : [];
    const branches = Array.isArray(this.db?.branches) ? [...this.db.branches].sort() : [];
    const customers = Array.isArray(this.db?.customers) ? [...this.db.customers].sort((a, b) => String(a.name).localeCompare(String(b.name))) : [];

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
      if (typeof this.renderClaims === 'function') this.renderClaims();
      if (typeof this.renderCollections === 'function') this.renderCollections();
      if (typeof this.renderSOA === 'function') this.renderSOA();
    } catch (e) {
      console.log('refreshCurrentPage', e);
    }
  },

  parseMoney(v) {
    if (v == null || v === '') return 0;
    let s = String(v).trim();
    let neg = false;
    if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
    s = s.replace(/GH₵|GHS|₵|GHs|\$/gi, '').replace(/\s/g, '').replace(/,/g, '');
    if (s.startsWith('-')) { neg = true; s = s.slice(1); }
    if (s === '-' || s === '--' || s.toLowerCase() === 'nil') return 0;
    const n = parseFloat(s);
    if (isNaN(n)) return 0;
    return neg ? -Math.abs(n) : n;
  },

  detectYearFromText(text, fallback = 2026) {
    const m = String(text || '').match(/\b(20\d{2})\b/);
    return m ? Number(m[1]) : fallback;
  },

  detectMonthFromText(text, fallback = 'SEP') {
    const up = String(text || '').toUpperCase();
    const fullMap = { JANUARY:'JAN', FEBRUARY:'FEB', MARCH:'MAR', APRIL:'APR', MAY:'MAY', JUNE:'JUN', JULY:'JUL', AUGUST:'AUG', SEPTEMBER:'SEP', OCTOBER:'OCT', NOVEMBER:'NOV', DECEMBER:'DEC' };
    for (const [full, abbr] of Object.entries(fullMap)) {
      if (up.includes(full)) return abbr;
    }
    const found = MONTHS.find(m => new RegExp(`\\b${m}\\b`).test(up));
    return found || fallback;
  },

  /* MOBILE-SAFE DOWNLOAD HELPER */
  mobileSafeDownload(blob, filename) {
    try {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.target = '_blank';
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        if (a.parentNode) document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 60000);
      this.toast(`Downloading ${filename}...`);
    } catch (e) {
      const reader = new FileReader();
      reader.onload = () => {
        const w = window.open(reader.result, '_blank');
        if (!w) this.toast('Allow pop-ups or use browser Share/Save to download ' + filename, true);
      };
      reader.readAsDataURL(blob);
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
  async withBuffer(msg, fn) { this.showBuffer(msg); try { return await fn(); } finally { setTimeout(() => this.hideBuffer(), 220); } },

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

  async signInSupabase(url, key, email, password) {
    const base = (url || SUPABASE_URL).replace(/\/+$/, '');
    const apiKey = key || SUPABASE_KEY;
    const res = await fetch(`${base}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': apiKey },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) throw new Error(data.error_description || data.msg || 'Sign-in failed');
    this.db.supabase = { url: base, key: apiKey, accessToken: data.access_token, refreshToken: data.refresh_token || '', authEmail: email };
    this.saveDB();
    this.updateSupabaseStatus();
  },

  async signUpSupabase(url, key, email, password, fullName = '') {
    const base = (url || SUPABASE_URL).replace(/\/+$/, '');
    const apiKey = key || SUPABASE_KEY;
    const res = await fetch(`${base}/auth/v1/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': apiKey },
      body: JSON.stringify({ email, password, data: fullName ? { full_name: fullName } : {} })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || data.msg || 'Sign-up failed');
    if (data.access_token) {
      this.db.supabase = { url: base, key: apiKey, accessToken: data.access_token, refreshToken: data.refresh_token || '', authEmail: email };
      this.saveDB();
      this.updateSupabaseStatus();
      return { signedIn: true };
    }
    this.db.supabase = { ...this.db.supabase, url: base, key: apiKey, authEmail: email };
    this.saveDB();
    this.updateSupabaseStatus();
    return { signedIn: false };
  },

  signOutSupabase() {
    this.db.supabase = { ...this.db.supabase, accessToken: '', refreshToken: '', authEmail: '' };
    this.saveDB();
    this.updateSupabaseStatus();
    this.toast('Disconnected.');
  },

  async pullLiveTables() {
    if (!this.sbReady()) return this.toast('Connect & sign in to Supabase first.', true);
    await this.withBuffer('Pulling live tables from Supabase...', async () => {
      const [custR, clmR, colR, adjR] = await Promise.all([
        fetch(this.sbUrl('customers', 'select=*'), { headers: this.sbHeaders() }),
        fetch(this.sbUrl('claims', 'select=*'), { headers: this.sbHeaders() }),
        fetch(this.sbUrl('collections', 'select=*'), { headers: this.sbHeaders() }),
        fetch(this.sbUrl('adjustments', 'select=*'), { headers: this.sbHeaders() })
      ]);
      if (!custR.ok || !clmR.ok || !colR.ok || !adjR.ok) throw new Error('Supabase read failed. Check RLS policies.');
      const [custRows, clmRows, colRows, adjRows] = await Promise.all([custR.json(), clmR.json(), colR.json(), adjR.json()]);
      this.db.customers = custRows.map(r => ({ id: r.id, name: r.name, category: r.category, contact: r.contact, phone: r.phone, email: r.email, address: r.address, creditDays: Number(r.credit_days ?? 30), creditLimit: Number(r.credit_limit ?? 50000), status: r.status || 'Active', exclusions: [], exclusionFileName: '' }));
      this.db.claims = clmRows.map(r => ({ id: r.id, claimNo: r.claim_no, customer: r.customer, category: r.category, branch: r.branch, month: r.month, year: Number(r.year), amount: Number(r.amount), qty: Number(r.qty), type: r.claim_type, diagnosis: r.diagnosis, items: r.items, date: r.date_submitted, status: r.status, errors: r.errors || [], history: r.history || [] }));
      this.db.collections = colRows.map(r => ({ id: r.id, receiptNo: r.receipt_no, customer: r.customer, branch: r.branch, month: r.month, year: Number(r.year), amount: Number(r.amount), method: r.method, ref: r.reference, date: r.date_received, receivedBy: r.received_by, notes: r.notes, allocations: r.allocations || [], balanceAfter: Number(r.balance_after) }));
      this.db.adjustments = adjRows.map(r => ({ id: r.id, customer: r.customer, type: r.adj_type, date: r.adj_date, amount: Number(r.amount), reason: r.reason, ref: r.reference, approvedBy: r.approved_by, notes: r.notes }));
      this.saveDB(); this.populateDropdowns(); this.renderDashboard();
      this.toast('Pulled live Supabase data.');
    }).catch(e => this.toast(e.message, true));
  },

  async pushAllLiveTables() {
    if (!this.sbReady()) return this.toast('Connect & sign in to Supabase first.', true);
    await this.withBuffer('Pushing local rows to Supabase...', async () => {
      await Promise.all([
        fetch(this.sbUrl('customers', 'on_conflict=id'), { method: 'POST', headers: this.sbHeaders(), body: JSON.stringify(this.db.customers.map(c => ({ id: c.id, name: c.name, category: c.category, credit_days: c.creditDays, credit_limit: c.creditLimit, status: c.status }))) }),
        fetch(this.sbUrl('claims', 'on_conflict=id'), { method: 'POST', headers: this.sbHeaders(), body: JSON.stringify(this.db.claims.map(c => ({ id: c.id, claim_no: c.claimNo, customer: c.customer, category: c.category, branch: c.branch, month: c.month, year: c.year, amount: c.amount, qty: c.qty, status: c.status }))) }),
        fetch(this.sbUrl('collections', 'on_conflict=id'), { method: 'POST', headers: this.sbHeaders(), body: JSON.stringify(this.db.collections.map(c => ({ id: c.id, receipt_no: c.receiptNo, customer: c.customer, branch: c.branch, month: c.month, year: c.year, amount: c.amount, method: c.method, date_received: c.date, balance_after: c.balanceAfter }))) })
      ]);
      this.toast('Pushed local rows to Supabase.');
    }).catch(e => this.toast(e.message, true));
  },

  /* EVENTS & NAVIGATION */
  bindEvents() {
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
};

window.App = App;
document.addEventListener('DOMContentLoaded', () => {
  if (!window.__derraAppInitialized) {
    window.__derraAppInitialized = true;
    App.init();
  }
});
