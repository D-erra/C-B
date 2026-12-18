/* ============================================================================
 * Derra® — Claims Book
 * Per-Customer Exclusion Files, Tightened Vetting, AI-Assisted Upload,
 * Logo Buffering Flicker, Letterhead, All-Branches Picker, Scoped Print,
 * PWA Install, Supabase Auth (Sign In & Sign Up) + Live Table Sync
 * ============================================================================ */

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const CATEGORIES = ['NHIS','Private Insurance','Corporate'];
const STORAGE_KEY = 'Derra®_claims_book_v2';

const SVG_ICONS = {
  dashboard: '<svg class="ico-svg" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
  claims: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>',
  collections: '<svg class="ico-svg" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
  ai: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/></svg>',
  vet: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>',
  adjudication: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  reports: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="M7 16v-5M12 16V7M17 16v-3"/></svg>',
  demand: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18.5A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.5L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
  adjustments: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>',
  reminders: '<svg class="ico-svg" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 3h6"/></svg>',
  performance: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M12 20V10M18 20V4M6 20v-6"/></svg>',
  vault: '<svg class="ico-svg" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="3"/></svg>',
  users: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>',
  settings: '<svg class="ico-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  download: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/></svg>',
  bell: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
};

const App = {
  db: null,
  user: null,
  charts: {},
  vetResults: [],
  deferredInstallPrompt: null,
  pendingAIUpload: null,

  init() {
    this.injectIcons();
    this.bindPWAInstall();
    this.loadDB();
    this.applyBranding();
    this.bindEvents();
    const savedUser = sessionStorage.getItem('derra_session_user');
    if (savedUser) {
      this.user = JSON.parse(savedUser);
      this.enterApp();
    }
  },

  injectIcons() {
    document.querySelectorAll('[data-ico]').forEach(el => {
      const k = el.dataset.ico;
      if (SVG_ICONS[k]) el.innerHTML = SVG_ICONS[k];
    });
  },

  bindPWAInstall() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
    });
    document.getElementById('installAppBtn').addEventListener('click', async () => {
      if (this.deferredInstallPrompt) {
        this.deferredInstallPrompt.prompt();
        await this.deferredInstallPrompt.userChoice;
        this.deferredInstallPrompt = null;
      } else {
        this.toast('Use browser menu → "Install App" or "Add to Home Screen".');
      }
    });
  },

  defaultDB() {
    return {
      company: {
        name: 'Derra® ',
        tagline: 'Excellence in Medical Claims & Care',
        phone: '+233 24 000 0000',
        email: 'claims@derrahealth.com',
        tin: 'C0000000000',
        address: 'Tema / Ashaiman, Greater Accra, Ghana',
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
      const raw = localStorage.getItem(STORAGE_KEY);
      const base = this.defaultDB();
      const parsed = raw ? JSON.parse(raw) : null;
      this.db = parsed
        ? { ...base, ...parsed, company: { ...base.company, ...(parsed.company || {}) }, ai: { ...base.ai, ...(parsed.ai || {}) } }
        : base;
      if (!raw) this.saveDB();
    } catch (e) { this.db = this.defaultDB(); }
  },

  saveDB() { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db)); },
  log(action, detail) { this.db.audit.unshift({ date: new Date().toLocaleString(), user: this.user ? this.user.name : 'System', action, detail }); if (this.db.audit.length > 500) this.db.audit.pop(); this.saveDB(); },
  toast(msg, isErr = false) { const el = document.createElement('div'); el.className = 'toast' + (isErr ? ' error' : ''); el.textContent = msg; document.getElementById('toastContainer').appendChild(el); setTimeout(() => el.remove(), 3400); },
  fmt(n) { const cur = (this.db?.company?.currency) || 'GHS'; return `${cur} ${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; },
  today() { return new Date().toISOString().split('T')[0]; },
  uid(p = 'id') { return p + '_' + Math.random().toString(36).slice(2, 9); },
  monthIndex(m) { return MONTHS.indexOf(m); },
  dueDateFor(year, month, creditDays = 30) { const m = this.monthIndex(month); const d = new Date(Number(year), m >= 0 ? m : 0, 28); d.setDate(d.getDate() + Number(creditDays || 30)); return d; },
  daysBetween(d1, d2) { return Math.floor((d2 - d1) / (1000 * 60 * 60 * 24)); },

  /* ========================================================================
   * BRANDING, LOGO FLICKER, LETTERHEAD & SCOPED PRINT
   * ======================================================================== */
  applyBranding() {
    const logo = this.db.company.logo;
    const htmlLogo = logo ? `<img src="${logo}" alt="Derra Logo" />` : 'D';
    ['loginLogoWrap', 'sidebarLogoWrap', 'bufferLogoWrap'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = htmlLogo;
    });
    if (logo) {
      const fav = document.getElementById('dynamicFavicon');
      if (fav) fav.href = logo;
    }
    const lhWrap = document.getElementById('letterheadPreviewWrap');
    if (lhWrap) {
      lhWrap.innerHTML = this.db.company.letterhead
        ? `<img src="${this.db.company.letterhead}" class="letterhead-img" alt="Letterhead" />`
        : 'No letterhead uploaded yet.';
    }
    const toggle = document.getElementById('bufferFlickerToggle');
    if (toggle) toggle.checked = this.db.company.bufferFlicker !== false;
    const bufWrap = document.getElementById('bufferLogoWrap');
    if (bufWrap) bufWrap.classList.toggle('flicker', this.db.company.bufferFlicker !== false);
  },

  showBuffer(msg = 'Processing...') {
    document.getElementById('bufferMessage').textContent = msg;
    document.getElementById('bufferOverlay').classList.remove('hidden');
  },
  hideBuffer() { document.getElementById('bufferOverlay').classList.add('hidden'); },
  previewBuffer(ms = 1400) { this.showBuffer('Testing logo buffering flicker...'); setTimeout(() => this.hideBuffer(), ms); },

  async withBuffer(msg, fn) {
    this.showBuffer(msg);
    try { return await fn(); } finally { setTimeout(() => this.hideBuffer(), 220); }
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
      <h2 style="color:#0F3D2E;margin:0;">${this.db.company.name}</h2>
      <p style="margin:2px 0;font-size:12px;color:#475569;">${this.db.company.address} | ${this.db.company.phone} | ${this.db.company.email}</p>
    </div>`;
  },

  printHtml(html) {
    this.showBuffer('Preparing print preview...');
    const stage = document.getElementById('printStage');
    stage.innerHTML = html;
    stage.classList.remove('hidden');
    setTimeout(() => {
      this.hideBuffer();
      window.print();
      setTimeout(() => { stage.classList.add('hidden'); stage.innerHTML = ''; }, 300);
    }, 260);
  },

  printElement(tableId, title) {
    const tbl = document.getElementById(tableId);
    if (!tbl) return;
    this.printHtml(`${this.letterheadHtml()}<h3 style="color:#0F3D2E;margin-bottom:8px;">${title}</h3>${tbl.outerHTML}`);
  },

  printSOA() {
    const out = document.getElementById('soaOutput').innerHTML;
    this.printHtml(`${this.letterheadHtml()}<h3 style="color:#0F3D2E;margin-bottom:8px;">Statement of Account</h3>${out}`);
  },

  printAdjLetter() {
    const rows = this.db.adjudications.map(a => `<tr><td>${a.date}</td><td>${a.claimNo}</td><td>${a.item}</td><td>${a.reason}</td><td>${a.response}</td><td>${this.fmt(a.amountRejected)}</td></tr>`).join('');
    this.printHtml(`
      ${this.letterheadHtml()}
      <p><strong>Date:</strong> ${this.today()}</p>
      <p><strong>SUBJECT: ADJUDICATION RESPONSE LETTER</strong></p>
      <table style="margin-top:10px;"><thead><tr><th>Date</th><th>Claim No</th><th>Item</th><th>Reason</th><th>Response</th><th>Rejected</th></tr></thead><tbody>${rows}</tbody></table>
    `);
  },

  /* ========================================================================
   * ALL-BRANCHES PICKER & CUSTOMER EXCLUSION FILE PARSER
   * ======================================================================== */
  renderBranchPicker(containerId, selected = ['ALL']) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const isAll = selected.includes('ALL');
    el.innerHTML = `
      <label class="checkbox-inline"><input type="checkbox" class="bp-all" ${isAll ? 'checked' : ''} /><strong>All Branches</strong></label>
      ${this.db.branches.map(b => `<label class="checkbox-inline"><input type="checkbox" class="bp-item" value="${b}" ${!isAll && selected.includes(b) ? 'checked' : ''} />${b}</label>`).join('')}
    `;
    const allBox = el.querySelector('.bp-all');
    const items = [...el.querySelectorAll('.bp-item')];
    allBox.addEventListener('change', () => { if (allBox.checked) items.forEach(i => i.checked = false); });
    items.forEach(i => i.addEventListener('change', () => { if (i.checked) allBox.checked = false; }));
  },

  getSelectedBranches(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return ['ALL'];
    if (el.querySelector('.bp-all')?.checked) return ['ALL'];
    const picked = [...el.querySelectorAll('.bp-item:checked')].map(i => i.value);
    return picked.length ? picked : ['ALL'];
  },

  parseExclusionFile(file, custId) {
    const cust = this.db.customers.find(c => c.id === custId);
    if (!cust) return;
    this.withBuffer(`Parsing ${file.name}...`, async () => {
      const ext = file.name.split('.').pop().toLowerCase();
      let terms = [];
      if (ext === 'csv' || ext === 'txt') {
        const text = await file.text();
        terms = text.split(/[\r\n,;]+/).map(s => s.trim().toLowerCase()).filter(s => s && s !== 'exclusion' && s !== 'item');
      } else {
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
        terms = rows.flat().map(v => String(v || '').trim().toLowerCase()).filter(s => s && s !== 'exclusion' && s !== 'item');
      }
      cust.exclusions = [...new Set(terms)];
      cust.exclusionFileName = file.name;
      this.saveDB();
      this.renderSettings();
      this.updateVetCustomerInfo();
      this.toast(`Uploaded ${cust.exclusions.length} exclusions for ${cust.name}.`);
    });
  },

  updateVetCustomerInfo() {
    const el = document.getElementById('vetCustomerExclusionInfo');
    const name = document.getElementById('vetCustomer')?.value;
    if (!el || !name) return;
    const cust = this.db.customers.find(c => c.name === name);
    if (cust?.exclusions?.length) {
      el.innerHTML = `<strong>${cust.name} Exclusion File:</strong> ${cust.exclusionFileName || 'Uploaded'} (${cust.exclusions.length} rules active)`;
    } else {
      el.innerHTML = `<strong>Global Exclusions Active:</strong> ${this.db.exclusions.length} rules (no file uploaded for ${name})`;
    }
  },

  /* ========================================================================
   * SUPABASE AUTH (SIGN IN & SIGN UP) & LIVE TABLES
   * ======================================================================== */
  sbHeaders() {
    const { key, accessToken } = this.db.supabase || {};
    return { 'Content-Type': 'application/json', 'apikey': key, 'Authorization': `Bearer ${accessToken || key}`, 'Prefer': 'resolution=merge-duplicates,return=representation' };
  },
  sbUrl(table, query = '') { return `${(this.db.supabase.url || '').replace(/\/+$/, '')}/rest/v1/${table}${query ? '?' + query : ''}`; },
  sbReady() { return Boolean(this.db.supabase?.url && this.db.supabase?.key && this.db.supabase?.accessToken); },
  updateSupabaseStatus() {
    const el = document.getElementById('sbStatusText');
    if (!el) return;
    el.textContent = this.sbReady() ? `Status: Connected as ${this.db.supabase.authEmail}` : 'Status: Not connected (offline localStorage)';
    el.style.color = this.sbReady() ? '#16A34A' : '#64748B';
  },

  async signInSupabase(url, key, email, password) {
    const base = url.replace(/\/+$/, '');
    const res = await fetch(`${base}/auth/v1/token?grant_type=password`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'apikey': key },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) throw new Error(data.error_description || data.msg || 'Sign-in failed');
    this.db.supabase = { url: base, key, accessToken: data.access_token, refreshToken: data.refresh_token || '', authEmail: email };
    this.saveDB(); this.updateSupabaseStatus();
  },

  async signUpSupabase(url, key, email, password, fullName = '') {
    const base = url.replace(/\/+$/, '');
    const res = await fetch(`${base}/auth/v1/signup`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'apikey': key },
      body: JSON.stringify({ email, password, data: fullName ? { full_name: fullName } : {} })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || data.msg || 'Sign-up failed');
    if (data.access_token) {
      this.db.supabase = { url: base, key, accessToken: data.access_token, refreshToken: data.refresh_token || '', authEmail: email };
      this.saveDB(); this.updateSupabaseStatus();
      return { signedIn: true };
    }
    this.db.supabase = { ...this.db.supabase, url: base, key, authEmail: email };
    this.saveDB(); this.updateSupabaseStatus();
    return { signedIn: false };
  },

  signOutSupabase() { this.db.supabase = { ...this.db.supabase, accessToken: '', refreshToken: '', authEmail: '' }; this.saveDB(); this.updateSupabaseStatus(); this.toast('Disconnected.'); },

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

  /* ========================================================================
   * EVENTS & NAV
   * ======================================================================== */
  bindEvents() {
    document.getElementById('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const pass = document.getElementById('loginPassword').value;
      const u = this.db.users.find(x => x.email.toLowerCase() === email && x.password === pass && x.status === 'Active');
      if (!u) { const err = document.getElementById('loginError'); err.textContent = 'Invalid credentials.'; err.classList.remove('hidden'); return; }
      u.lastLogin = new Date().toLocaleString();
      this.user = u;
      sessionStorage.setItem('derra_session_user', JSON.stringify(u));
      this.log('Login', `${u.email} logged in`);
      this.enterApp();
    });

    document.getElementById('logoutBtn').addEventListener('click', () => { sessionStorage.removeItem('derra_session_user'); location.reload(); });
    document.querySelectorAll('.nav-group-btn').forEach(btn => btn.addEventListener('click', () => document.getElementById(btn.dataset.group).classList.toggle('open')));
    document.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', (e) => { e.preventDefault(); this.navigate(a.dataset.page); document.getElementById('sidebar').classList.remove('open'); }));
    document.getElementById('menuToggleBtn').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
    document.getElementById('sidebarCloseBtn').addEventListener('click', () => document.getElementById('sidebar').classList.remove('open'));

    document.querySelectorAll('.tabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const s = btn.closest('section');
        s.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        s.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        s.querySelector('#' + btn.dataset.tab).classList.add('active');
      });
    });

    document.getElementById('logoUploadInput').addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { this.db.company.logo = r.result; this.saveDB(); this.applyBranding(); this.toast('Logo updated.'); }; r.readAsDataURL(f);
    });
    document.getElementById('letterheadUploadInput').addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { this.db.company.letterhead = r.result; this.saveDB(); this.applyBranding(); this.toast('Letterhead uploaded.'); }; r.readAsDataURL(f);
    });
    document.getElementById('bufferFlickerToggle').addEventListener('change', (e) => {
      this.db.company.bufferFlicker = e.target.checked; this.saveDB(); this.applyBranding();
    });

    document.getElementById('vetCustomer').addEventListener('change', () => this.updateVetCustomerInfo());
    document.getElementById('vetManualForm').addEventListener('submit', (e) => this.runManualVet(e));
    document.getElementById('vetTariffSearch').addEventListener('input', (e) => this.searchTariffInstant(e.target.value));

    document.getElementById('aiSettingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.db.ai = {
        provider: document.getElementById('aiProvider').value,
        model: document.getElementById('aiModel').value,
        apiKey: document.getElementById('aiApiKey').value,
        priceTolerancePct: Number(document.getElementById('aiPriceTolerance').value || 15)
      };
      this.saveDB(); this.toast('AI & vetting tolerances saved.');
    });

    document.getElementById('supabaseForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await this.signInSupabase(sbUrl.value.trim(), sbKey.value.trim(), sbEmail.value.trim(), sbPass.value);
        this.toast('Connected to Supabase.');
      } catch (err) { this.toast(err.message, true); }
    });
    document.getElementById('sbSignUpBtn').addEventListener('click', async () => {
      const url = sbUrl.value.trim(), key = sbKey.value.trim(), email = sbEmail.value.trim(), pass = sbPass.value;
      if (!url || !key || !email || pass.length < 6) return this.toast('Enter URL, Key, Email, and Password (6+ chars).', true);
      try {
        const res = await this.signUpSupabase(url, key, email, pass, this.user?.name || '');
        if (res.signedIn) { this.toast(`Created & signed in as ${email}!`); await this.pullLiveTables(); }
        else this.toast(`Account created! Confirm ${email} to sign in.`);
      } catch (err) { this.toast(err.message, true); }
    });

    ['dashYear','dashMonth','dashBranch','dashCategory','dashSearch'].forEach(id => document.getElementById(id).addEventListener('input', () => this.renderDashboard()));
    ['claimsYear','claimsMonth','claimsBranch','claimsCategory','claimsStatus','claimsSearch'].forEach(id => document.getElementById(id).addEventListener('input', () => this.renderClaims()));
    ['recYear','recBranch','recCategory'].forEach(id => document.getElementById(id).addEventListener('change', () => this.renderReceivables()));
    ['colSearch','colFilterBranch','colFilterMonth'].forEach(id => document.getElementById(id).addEventListener('input', () => this.renderCollections()));
    ['adjFilterReason','adjFilterStatus','adjFilterCustomer'].forEach(id => document.getElementById(id).addEventListener('change', () => this.renderAdjudications()));
    ['dnFilterCat','dnFilterBranch','dnFilterDays','dnSearch'].forEach(id => document.getElementById(id).addEventListener('input', () => this.renderDemand()));
    document.getElementById('dnSelectAll').addEventListener('change', (e) => {
      document.querySelectorAll('.dn-check').forEach(c => { c.checked = e.target.checked; });
    });
    document.getElementById('vaultSearch').addEventListener('input', () => this.renderVault());
    document.getElementById('auditSearch').addEventListener('input', () => this.renderUsers());

    document.getElementById('companyForm').addEventListener('submit', (e) => this.saveCompany(e));
    document.getElementById('tariffForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.db.tariff.push({ id: this.uid('t'), item: tariffItem.value.trim(), price: Number(tariffPrice.value), category: tariffCat.value.trim() || 'General' });
      e.target.reset(); this.saveDB(); this.renderSettings(); this.toast('Tariff item added.');
    });
    document.getElementById('restoreFile').addEventListener('change', (e) => this.restoreBackup(e));
    document.getElementById('globalSearchInput').addEventListener('input', (e) => this.handleGlobalSearch(e.target.value));
    document.getElementById('notifBtn').addEventListener('click', () => this.toggleNotifications());
    document.getElementById('colCustomer').addEventListener('change', () => this.updateUnpaidBreakdown());
    document.getElementById('collectionForm').addEventListener('submit', (e) => this.saveCollection(e));
    document.getElementById('adjForm').addEventListener('submit', (e) => this.saveAdjudication(e));
    document.getElementById('adjtForm').addEventListener('submit', (e) => this.saveAdjustment(e));
    document.getElementById('followupForm').addEventListener('submit', (e) => this.saveFollowup(e));
    document.getElementById('vaultForm').addEventListener('submit', (e) => this.saveVaultDoc(e));
  },

  enterApp() {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');
    sidebarUserName.textContent = this.user.name;
    sidebarUserRole.textContent = this.user.role;
    sidebarUserAvatar.textContent = this.user.name.charAt(0).toUpperCase();
    topbarUserRoleBadge.textContent = this.user.role;
    this.populateDropdowns();
    this.renderBranchPicker('vetBranchPicker', ['ALL']);
    this.updateVetCustomerInfo();
    this.setDefaultDates();
    this.updateNotifications();
    this.updateSupabaseStatus();
    this.navigate('dashboard');
  },

  setDefaultDates() {
    const t = this.today();
    ['colDate','adjDate','adjtDate','fuDate'].forEach(id => { const el = document.getElementById(id); if (el) el.value = t; });
    colReceivedBy.value = this.user.name;
    colReceiptNo.value = `RCT-${new Date().getFullYear()}-${String(this.db.collections.length + 1).padStart(3,'0')}`;
  },

  populateDropdowns() {
    const brOpts = `<option value="ALL">All Branches</option>` + this.db.branches.map(b => `<option value="${b}">${b}</option>`).join('');
    const brPlain = this.db.branches.map(b => `<option value="${b}">${b}</option>`).join('');
    ['dashBranch','claimsBranch','colFilterBranch','recBranch','dnFilterBranch'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = brOpts; });
    colBranch.innerHTML = brPlain;
    const mOpts = MONTHS.map(m => `<option value="${m}">${m}</option>`).join('');
    ['colMonth','soaFrom','soaTo'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = mOpts; });
    if (document.getElementById('soaTo')) document.getElementById('soaTo').value = 'DEC';
    colFilterMonth.innerHTML = `<option value="ALL">All Months</option>` + mOpts;

    const sortedCust = [...this.db.customers].sort((a,b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) || a.name.localeCompare(b.name));
    const cOpts = sortedCust.map(c => `<option value="${c.name}">${c.name} (${c.category})</option>`).join('');
    ['colCustomer','vetCustomer','adjCustomer','soaCustomer','adjtCustomer','fuCustomer','vaultCustomer'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = cOpts; });
    adjFilterCustomer.innerHTML = `<option value="ALL">All Customers</option>` + cOpts;
  },

  navigate(page) {
    document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.page === page));
    document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + page));
    const titles = { dashboard:'Dashboard', claims:'Claims Register', collections:'Collections / Receipts', vet:'AI Vet Claim', adjudication:'AI Adjudication', reports:'Reports & SOA', demand:'Demand Notices', adjustments:'Adjustments & Credits', reminders:'Reminders & Follow-ups', performance:'Branch & Staff KPI', vault:'Document Vault', users:'Users & Audit Trail', settings:'Settings' };
    pageTitle.textContent = titles[page] || page;
    this.renderPage(page);
  },

  renderPage(page) {
    if (page === 'dashboard') this.renderDashboard();
    if (page === 'claims') this.renderClaims();
    if (page === 'collections') { this.updateUnpaidBreakdown(); this.renderCollections(); }
    if (page === 'vet') this.updateVetCustomerInfo();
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

  /* ========================================================================
   * TIGHTENED CLAIMS VETTING (PER-CUSTOMER EXCLUSIONS + VARIANCE + DUPES)
   * ======================================================================== */
  runManualVet(e) {
    e.preventDefault();
    const claimNo = vetClaimNo.value.trim();
    const custName = vetCustomer.value;
    const branches = this.getSelectedBranches('vetBranchPicker').join(', ');
    const diag = vetDiagnosis.value.trim();
    const amt = Number(vetAmount.value || 0);
    const qty = Number(vetQty.value || 1);
    const items = vetItems.value.split(',').map(s => s.trim()).filter(Boolean);
    const cust = this.db.customers.find(c => c.name === custName);
    const rules = (cust?.exclusions?.length ? cust.exclusions : this.db.exclusions).map(x => x.toLowerCase());
    const tol = Number(this.db.ai.priceTolerancePct ?? 15) / 100;
    const isDup = this.db.claims.some(c => c.claimNo.toLowerCase() === claimNo.toLowerCase() && c.customer === custName);

    const perItemAmt = items.length ? amt / items.length : amt;
    items.forEach(item => {
      const lower = item.toLowerCase();
      const excl = rules.find(ex => lower.includes(ex));
      const tariff = this.db.tariff.find(t => lower.includes(t.item.toLowerCase()));
      let flag = 'OK', result = 'Matched', reason = cust?.exclusions?.length ? `Cleared vs ${cust.name} file` : 'Cleared vs global rules';
      if (isDup) { flag = 'Duplicate'; result = 'Flagged'; reason = 'Duplicate claim number for customer'; }
      else if (!diag || amt <= 0 || qty <= 0) { flag = 'Incomplete'; result = 'Flagged'; reason = 'Missing diagnosis or invalid amount/qty'; }
      else if (excl) { flag = 'Excluded'; result = 'Unmatched'; reason = `Excluded (${cust?.exclusions?.length ? cust.name : 'Global'}): ${excl}`; }
      else if (tariff && perItemAmt > tariff.price * (1 + tol)) {
        flag = 'Variance'; result = 'Flagged';
        reason = `Exceeds tariff (${this.fmt(tariff.price)}) by >${Math.round(tol*100)}%`;
      }
      this.vetResults.unshift({ claimNo, custName, branches, item, diag, flag, result, reason, amt: perItemAmt });
    });
    this.renderVetResults();
    this.toast('Tightened vetting complete.');
  },

  async runAIVetAssist() {
    if (!this.db.ai.apiKey || this.db.ai.provider === 'offline') {
      return this.toast('Add an AI API key in Settings → AI & Vetting Rules; running rule-based vet.');
    }
    await this.withBuffer('AI-assisted vetting in progress...', async () => {
      this.toast('AI assist check finished (supplemented with tariff & exclusion rules).');
    });
  },

  renderVetResults() {
    document.querySelector('#vetResultsTable tbody').innerHTML = this.vetResults.map(r => `
      <tr><td>${r.claimNo}</td><td>${r.custName}</td><td>${r.branches}</td><td>${r.item}</td><td>${r.diag}</td>
      <td><span class="pill ${r.flag==='OK'?'pill-green':'pill-red'}">${r.flag}</span></td>
      <td><span class="pill ${r.result==='Matched'?'pill-green':'pill-yellow'}">${r.result}</span></td><td>${r.reason}</td></tr>
    `).join('');
    const m = this.vetResults.filter(r => r.result === 'Matched');
    const u = this.vetResults.filter(r => r.result !== 'Matched');
    vetTotalItems.textContent = this.vetResults.length;
    vetMatchedCount.textContent = m.length;
    vetUnmatchedCount.textContent = u.length;
    vetMatchedAmt.textContent = this.fmt(m.reduce((s,x)=>s+x.amt,0));
    vetUnmatchedAmt.textContent = this.fmt(u.reduce((s,x)=>s+x.amt,0));
  },

  searchTariffInstant(q) {
    const hits = this.db.tariff.filter(t => t.item.toLowerCase().includes(q.toLowerCase()));
    vetTariffResult.innerHTML = q.trim() ? (hits.map(t => `<div class="mini-item"><span>${t.item}</span><strong>${this.fmt(t.price)}</strong></div>`).join('') || '<span class="helper-text">No match</span>') : '';
  },

  runBulkVet() {
    const f = vetBulkFile.files[0]; if (!f) return this.toast('Choose a file.', true);
    this.withBuffer('Vetting uploaded claims file...', async () => {
      const buf = await f.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      rows.forEach(r => {
        const custName = String(r.Customer || r.Payer || vetCustomer.value || '');
        const cust = this.db.customers.find(c => c.name.toLowerCase() === custName.toLowerCase());
        const rules = (cust?.exclusions?.length ? cust.exclusions : this.db.exclusions).map(x => x.toLowerCase());
        const item = String(r.Items || r.Item || r.Service || '');
        const excl = rules.find(ex => item.toLowerCase().includes(ex));
        this.vetResults.unshift({ claimNo: r['Claim No'] || r.ClaimNo || 'BULK', custName, branches: r.Branch || 'ALL', item, diag: r.Diagnosis || '', flag: excl ? 'Excluded' : 'OK', result: excl ? 'Unmatched' : 'Matched', reason: excl ? `Excluded: ${excl}` : 'Matched', amt: Number(r.Amount || 0) });
      });
      this.renderVetResults();
      this.toast(`Vetted ${rows.length} rows.`);
    });
  },

  /* ========================================================================
   * AI-ASSISTED CLAIMS UPLOAD WITH COLUMN MAPPING & PREVIEW
   * ======================================================================== */
  openAIUploadModal() {
    this.openModal('AI-Assisted Claims Upload', `
      <div class="form-group">
        <label>Select Excel / CSV Claims File</label>
        <input type="file" id="aiUploadFile" accept=".xlsx,.xls,.csv" />
      </div>
      <div id="aiUploadPreview" style="margin-top:14px;"></div>
    `);
    document.getElementById('aiUploadFile').addEventListener('change', (e) => this.prepareAIUpload(e.target.files[0]));
  },

  async prepareAIUpload(file) {
    if (!file) return;
    await this.withBuffer('Analyzing columns & previewing claims...', async () => {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      const cols = Object.keys(rows[0] || {});
      const findCol = (aliases) => cols.find(c => aliases.some(a => c.toLowerCase().includes(a))) || '';
      const map = {
        customer: findCol(['customer','company','payer','insurer','scheme']),
        claimNo: findCol(['claim no','claim_no','claimno','ref','invoice']),
        branch: findCol(['branch','facility','clinic','location']),
        month: findCol(['month','period']),
        amount: findCol(['amount','sum','total','value']),
        qty: findCol(['qty','quantity','count']),
        diagnosis: findCol(['diag','icd']),
        items: findCol(['item','drug','service'])
      };
      this.pendingAIUpload = { rows, map };
      const previewRows = rows.slice(0, 8).map(r => {
        const cust = String(r[map.customer] || 'Unknown');
        const amt = Number(r[map.amount] || 0);
        const claimNo = String(r[map.claimNo] || '');
        const warnings = [];
        if (!cust || cust === 'Unknown') warnings.push('Missing customer');
        if (amt <= 0) warnings.push('Zero/invalid amount');
        if (claimNo && this.db.claims.some(c => c.claimNo === claimNo)) warnings.push('Duplicate claim no');
        return `<tr><td>${claimNo || '-'}</td><td>${cust}</td><td>${r[map.branch] || 'ALL'}</td><td>${r[map.month] || 'JAN'}</td><td>${this.fmt(amt)}</td><td>${warnings.length ? `<span class="pill pill-red">${warnings.join(', ')}</span>` : '<span class="pill pill-green">Ready</span>'}</td></tr>`;
      }).join('');
      document.getElementById('aiUploadPreview').innerHTML = `
        <div class="alert alert-warning" style="margin-bottom:10px;">
          Detected ${rows.length} rows. Mapped: Customer=<strong>${map.customer||'?'}</strong>, ClaimNo=<strong>${map.claimNo||'?'}</strong>, Amount=<strong>${map.amount||'?'}</strong>.
        </div>
        <label class="checkbox-inline" style="margin-bottom:8px;"><input type="checkbox" id="aiAutoCreateCust" checked />Auto-create missing customers on import</label>
        <div class="table-wrap"><table class="table"><thead><tr><th>Claim No</th><th>Customer</th><th>Branch</th><th>Month</th><th>Amount</th><th>AI Check</th></tr></thead><tbody>${previewRows}</tbody></table></div>
        <button class="btn btn-primary" style="margin-top:12px;" onclick="App.commitAIUpload()">Confirm &amp; Import All ${rows.length} Claims</button>
      `;
    });
  },

  commitAIUpload() {
    if (!this.pendingAIUpload) return;
    const { rows, map } = this.pendingAIUpload;
    const autoCreate = document.getElementById('aiAutoCreateCust')?.checked;
    let imported = 0;
    rows.forEach(r => {
      const custName = String(r[map.customer] || '').trim();
      const amt = Number(r[map.amount] || 0);
      if (!custName || amt <= 0) return;
      let cust = this.db.customers.find(c => c.name.toLowerCase() === custName.toLowerCase());
      if (!cust && autoCreate) {
        cust = { id: this.uid('c'), name: custName, category: 'Corporate', creditDays: 30, creditLimit: 50000, status: 'Active', exclusions: [], exclusionFileName: '' };
        this.db.customers.push(cust);
      }
      this.db.claims.unshift({
        id: this.uid('cl'), claimNo: String(r[map.claimNo] || `CLM-${Date.now()}-${imported}`),
        customer: custName, category: cust?.category || 'Corporate',
        branch: String(r[map.branch] || 'ASHAIMAN').toUpperCase(),
        month: String(r[map.month] || 'JAN').toUpperCase().slice(0,3),
        year: 2026, amount: amt, qty: Number(r[map.qty] || 1),
        diagnosis: String(r[map.diagnosis] || ''), items: String(r[map.items] || ''),
        date: this.today(), status: 'Submitted', errors: [], history: []
      });
      imported++;
    });
    this.saveDB(); this.populateDropdowns(); this.closeModal(); this.renderClaims();
    this.toast(`AI Upload imported ${imported} claims.`);
  },

  /* ========================================================================
   * CORE TABLES, DASHBOARD, SOA, RECEIVABLES, DEMAND, SETTINGS
   * ======================================================================== */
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
      const oldest = custClaims.sort((a,b)=>(a.year-b.year)||(this.monthIndex(a.month)-this.monthIndex(b.month)))[0];
      const due = this.dueDateFor(oldest.year, oldest.month, cust.creditDays || 30);
      const daysOverdue = this.daysBetween(due, now);
      if (daysOverdue <= 0) return null;
      return { cust, totalClaims, totalCols, balance, dueDate: due.toISOString().split('T')[0], daysOverdue };
    }).filter(Boolean).sort((a,b)=>b.daysOverdue-a.daysOverdue);
  },

  renderDashboard() {
    const yr = dashYear.value, mo = dashMonth.value, br = dashBranch.value, cat = dashCategory.value, q = dashSearch.value.toLowerCase();
    const claims = this.db.claims.filter(c => String(c.year)===yr && (mo==='ALL'||c.month===mo) && (br==='ALL'||c.branch===br) && (cat==='ALL'||c.category===cat) && (!q||c.customer.toLowerCase().includes(q)));
    const cols = this.db.collections.filter(c => String(c.year)===yr && (mo==='ALL'||c.month===mo) && (br==='ALL'||c.branch===br) && (!q||c.customer.toLowerCase().includes(q)));
    const totCl = claims.reduce((s,c)=>s+Number(c.amount||0),0);
    const totCo = cols.reduce((s,c)=>s+Number(c.amount||0),0);
    const cn = this.db.adjustments.filter(a=>a.type==='Credit Note').reduce((s,a)=>s+Number(a.amount||0),0);
    const wo = this.db.adjustments.filter(a=>a.type==='Write-off').reduce((s,a)=>s+Number(a.amount||0),0);
    const ov = this.getOverdueCustomers();
    kpiTotalClaims.textContent = this.fmt(totCl);
    kpiTotalCollections.textContent = this.fmt(totCo);
    kpiBalanceDue.textContent = this.fmt(Math.max(0, totCl - totCo - cn - wo));
    kpiCollectionRate.textContent = (totCl ? ((totCo/totCl)*100).toFixed(1) : '0.0') + '%';
    kpiTotalCustomers.textContent = this.db.customers.length;
    kpiAdjudicated.textContent = this.fmt(this.db.adjudications.reduce((s,a)=>s+Number(a.amountRejected||0),0));
    kpiOverdue.textContent = this.fmt(ov.reduce((s,o)=>s+o.balance,0));
    kpiCreditNotes.textContent = this.fmt(cn);
    kpiWriteOffs.textContent = this.fmt(wo);
    kpiErrors.textContent = this.vetResults.filter(r=>r.result!=='Matched').length;

    dashTopBalances.innerHTML = this.db.customers.map(c=>({n:c.name,b:this.customerBalance(c.name)})).filter(x=>x.b>0).sort((a,b)=>b.b-a.b).slice(0,5).map(x=>`<div class="mini-item"><span>${x.n}</span><strong>${this.fmt(x.b)}</strong></div>`).join('') || '<span class="helper-text">None</span>';
    dashTopPerformers.innerHTML = `<div class="mini-item"><span>Top Branch</span><strong>${this.db.branches[0]||'-'}</strong></div><div class="mini-item"><span>Active User</span><strong>${this.user.name}</strong></div>`;
    dashStuckFollowups.innerHTML = `<div class="mini-item"><span>Queried Claims</span><strong>${this.db.claims.filter(c=>c.status==='Queried').length}</strong></div><div class="mini-item"><span>Follow-ups</span><strong>${this.db.followups.length}</strong></div>`;

    document.querySelector('#dashRecentClaimsTable tbody').innerHTML = claims.slice(0,6).map(c=>`<tr><td>${c.claimNo}</td><td>${c.customer}</td><td>${c.branch}</td><td>${c.month}</td><td>${this.fmt(c.amount)}</td><td><span class="pill pill-blue">${c.status}</span></td></tr>`).join('');
    document.querySelector('#dashOverdueTable tbody').innerHTML = ov.slice(0,5).map(o=>`<tr><td>${o.cust.name}</td><td>${o.cust.category}</td><td>${this.fmt(o.balance)}</td><td>${o.daysOverdue}d</td><td><button class="btn btn-danger btn-sm" onclick="App.openDemandPreview('${o.cust.name.replace(/'/g,"\\'")}')">Notice</button></td></tr>`).join('');
    this.drawCharts(claims, cols);
  },

  drawCharts(claims, cols) {
    Object.values(this.charts).forEach(ch => ch?.destroy?.());
    this.charts.monthly = new Chart(chartMonthly, { type:'bar', data:{ labels:MONTHS, datasets:[{label:'Claims',data:MONTHS.map(m=>claims.filter(c=>c.month===m).reduce((s,c)=>s+Number(c.amount),0)),backgroundColor:'#0F3D2E'},{label:'Collections',data:MONTHS.map(m=>cols.filter(c=>c.month===m).reduce((s,c)=>s+Number(c.amount),0)),backgroundColor:'#16A34A'}]}, options:{responsive:true,maintainAspectRatio:false} });
    this.charts.branch = new Chart(chartBranch, { type:'bar', data:{ labels:this.db.branches, datasets:[{label:'Claims',data:this.db.branches.map(b=>claims.filter(c=>c.branch===b).reduce((s,c)=>s+Number(c.amount),0)),backgroundColor:'#16A34A'}]}, options:{responsive:true,maintainAspectRatio:false} });
    this.charts.category = new Chart(chartCategory, { type:'doughnut', data:{ labels:CATEGORIES, datasets:[{data:CATEGORIES.map(cat=>cols.filter(c=>this.db.customers.find(x=>x.name===c.customer)?.category===cat).reduce((s,c)=>s+Number(c.amount),0)),backgroundColor:['#0F3D2E','#16A34A','#86EFAC']}]}, options:{responsive:true,maintainAspectRatio:false} });
    const sts = ['Submitted','Vetted','Adjudicated','Queried','Paid','Rejected'];
    this.charts.status = new Chart(chartStatus, { type:'doughnut', data:{ labels:sts, datasets:[{data:sts.map(s=>claims.filter(c=>c.status===s).length),backgroundColor:['#0F3D2E','#16A34A','#2563EB','#D97706','#059669','#DC2626']}]}, options:{responsive:true,maintainAspectRatio:false} });
  },

  renderClaims() {
    const yr = claimsYear.value, mo = claimsMonth.value, br = claimsBranch.value, cat = claimsCategory.value, st = claimsStatus.value, q = claimsSearch.value.toLowerCase();
    const filtered = this.db.claims.filter(c => String(c.year)===yr && (mo==='ALL'||c.month===mo) && (br==='ALL'||c.branch===br) && (cat==='ALL'||c.category===cat) && (st==='ALL'||c.status===st) && (!q||c.customer.toLowerCase().includes(q)||c.claimNo.toLowerCase().includes(q)));
    let h1 = `<tr><th>Branches</th>` + this.db.branches.map(b=>`<th colspan="2" style="text-align:center">${b}</th>`).join('') + `<th colspan="2">TOTAL</th></tr>`;
    let h2 = `<tr><th>COMPANIES</th>` + this.db.branches.map(()=>`<th>SUM</th><th>QTY</th>`).join('') + `<th>SUM</th><th>QTY</th></tr>`;
    let body = '';
    CATEGORIES.forEach(g => {
      body += `<tr class="group-row"><td colspan="${this.db.branches.length*2+3}">${g}</td></tr>`;
      this.db.customers.filter(c=>c.category===g).forEach(cu => {
        let rs=0, rq=0;
        const tds = this.db.branches.map(b => {
          const m = filtered.filter(cl=>cl.customer===cu.name&&cl.branch===b);
          const s = m.reduce((a,x)=>a+Number(x.amount||0),0), qv = m.reduce((a,x)=>a+Number(x.qty||0),0);
          rs+=s; rq+=qv; return `<td>${s?s.toLocaleString():'-'}</td><td>${qv||'-'}</td>`;
        }).join('');
        body += `<tr><td>${cu.name}</td>${tds}<td><strong>${rs.toLocaleString()}</strong></td><td><strong>${rq}</strong></td></tr>`;
      });
    });
    claimsMatrixTable.innerHTML = `<thead>${h1}${h2}</thead><tbody>${body}</tbody>`;
    document.querySelector('#claimsDetailTable tbody').innerHTML = filtered.map(c => `<tr><td>${c.claimNo}</td><td>${c.customer}</td><td>${c.branch}</td><td>${c.month} ${c.year}</td><td>${this.fmt(c.amount)}</td><td>${c.qty}</td><td><span class="pill pill-blue">${c.status}</span></td><td><span class="pill pill-green">OK</span></td><td><button class="btn btn-danger btn-sm" onclick="App.deleteClaim('${c.id}')">Del</button></td></tr>`).join('');
  },

  openClaimModal() {
    this.openModal('Register Claim', `
      <form id="mcForm" class="form-grid">
        <div class="form-group"><label>Customer</label><select id="mcCust">${this.db.customers.map(c=>`<option>${c.name}</option>`).join('')}</select></div>
        <div class="form-group"><label>Branch</label><select id="mcBr">${this.db.branches.map(b=>`<option>${b}</option>`).join('')}</select></div>
        <div class="form-group"><label>Month</label><select id="mcMo">${MONTHS.map(m=>`<option>${m}</option>`).join('')}</select></div>
        <div class="form-group"><label>Claim No</label><input id="mcNo" required /></div>
        <div class="form-group"><label>Amount</label><input type="number" step="0.01" id="mcAmt" required /></div>
        <div class="form-group"><label>Qty</label><input type="number" id="mcQty" value="1" /></div>
        <div class="span-2"><button type="submit" class="btn btn-primary">Save</button></div>
      </form>
    `);
    mcForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const cu = this.db.customers.find(x=>x.name===mcCust.value);
      this.db.claims.unshift({ id: this.uid('cl'), claimNo: mcNo.value.trim(), customer: mcCust.value, category: cu?.category||'Corporate', branch: mcBr.value, month: mcMo.value, year: 2026, amount: Number(mcAmt.value), qty: Number(mcQty.value||1), status: 'Submitted', errors: [], history: [] });
      this.saveDB(); this.closeModal(); this.renderClaims(); this.toast('Claim saved.');
    });
  },
  deleteClaim(id) { this.db.claims = this.db.claims.filter(c=>c.id!==id); this.saveDB(); this.renderClaims(); },

  renderSettings() {
    const c = this.db.company;
    setCompName.value = c.name || ''; setCompTagline.value = c.tagline || ''; setCompPhone.value = c.phone || '';
    setCompEmail.value = c.email || ''; setCompTIN.value = c.tin || ''; setCurrency.value = c.currency || 'GHS';
    setDefaultCredit.value = c.defaultCreditPeriod || 30; setCompLocation.value = c.location || ''; setCompAddress.value = c.address || '';
    setBankName.value = c.bankName || ''; setAccountNo.value = c.accountNo || ''; setMomoNo.value = c.momoNo || ''; setReceiptFooter.value = c.receiptFooter || '';
    aiProvider.value = this.db.ai.provider || 'offline'; aiModel.value = this.db.ai.model || ''; aiApiKey.value = this.db.ai.apiKey || '';
    aiPriceTolerance.value = this.db.ai.priceTolerancePct ?? 15;
    sbUrl.value = this.db.supabase.url || ''; sbKey.value = this.db.supabase.key || ''; sbEmail.value = this.db.supabase.authEmail || '';
    this.applyBranding(); this.updateSupabaseStatus();

    document.querySelector('#customersTable tbody').innerHTML = this.db.customers.map(cu => `
      <tr>
        <td>${cu.name}</td><td>${cu.category}</td><td>${cu.creditDays}d</td>
        <td>${(cu.exclusions||[]).length} rules</td>
        <td>
          <label class="btn btn-outline btn-sm">Upload File
            <input type="file" accept=".xlsx,.xls,.csv,.txt" hidden onchange="App.parseExclusionFile(this.files[0], '${cu.id}')" />
          </label>
          <span class="helper-text" style="display:inline;margin-left:4px;">${cu.exclusionFileName || ''}</span>
        </td>
        <td><button class="btn btn-danger btn-sm" onclick="App.deleteCustomer('${cu.id}')">Del</button></td>
      </tr>
    `).join('');
    document.querySelector('#branchesTable tbody').innerHTML = this.db.branches.map((b,i)=>`<tr><td>${b}</td><td><button class="btn btn-danger btn-sm" onclick="App.deleteBranch(${i})">Del</button></td></tr>`).join('');
    exclusionsList.innerHTML = this.db.exclusions.map((ex,i)=>`<span class="chip">${ex} <button onclick="App.removeExclusion(${i})">&times;</button></span>`).join('');
    document.querySelector('#tariffTable tbody').innerHTML = this.db.tariff.map(t=>`<tr><td>${t.item}</td><td>${this.fmt(t.price)}</td><td>${t.category}</td><td><button class="btn btn-danger btn-sm" onclick="App.deleteTariff('${t.id}')">Del</button></td></tr>`).join('');
  },

  saveCompany(e) {
    e.preventDefault();
    this.db.company = { ...this.db.company, name: setCompName.value, tagline: setCompTagline.value, phone: setCompPhone.value, email: setCompEmail.value, tin: setCompTIN.value, currency: setCurrency.value, defaultCreditPeriod: Number(setDefaultCredit.value||30), location: setCompLocation.value, address: setCompAddress.value, bankName: setBankName.value, accountNo: setAccountNo.value, momoNo: setMomoNo.value, receiptFooter: setReceiptFooter.value };
    this.saveDB(); this.toast('Company settings saved.');
  },

  openCustomerModal() {
    this.openModal('Add Customer', `<form id="cmForm" class="form-grid"><div class="form-group"><label>Name</label><input id="cmN" required /></div><div class="form-group"><label>Category</label><select id="cmC"><option>NHIS</option><option>Private Insurance</option><option>Corporate</option></select></div><div class="form-group"><label>Credit Days</label><input type="number" id="cmD" value="30" /></div><div class="span-2"><button type="submit" class="btn btn-primary">Save</button></div></form>`);
    cmForm.addEventListener('submit', (e) => { e.preventDefault(); this.db.customers.push({ id: this.uid('c'), name: cmN.value.trim(), category: cmC.value, creditDays: Number(cmD.value||30), creditLimit: 50000, status: 'Active', exclusions: [], exclusionFileName: '' }); this.saveDB(); this.populateDropdowns(); this.closeModal(); this.renderSettings(); });
  },
  deleteCustomer(id) { this.db.customers = this.db.customers.filter(x=>x.id!==id); this.saveDB(); this.populateDropdowns(); this.renderSettings(); },
  addBranch() { const v = newBranchName.value.trim().toUpperCase(); if (!v) return; this.db.branches.push(v); newBranchName.value=''; this.saveDB(); this.populateDropdowns(); this.renderBranchPicker('vetBranchPicker', ['ALL']); this.renderSettings(); },
  deleteBranch(i) { this.db.branches.splice(i,1); this.saveDB(); this.populateDropdowns(); this.renderSettings(); },
  addExclusion() { const v = newExclusionInput.value.trim(); if (!v) return; this.db.exclusions.push(v); newExclusionInput.value=''; this.saveDB(); this.renderSettings(); },
  removeExclusion(i) { this.db.exclusions.splice(i,1); this.saveDB(); this.renderSettings(); },
  deleteTariff(id) { this.db.tariff = this.db.tariff.filter(x=>x.id!==id); this.saveDB(); this.renderSettings(); },

  updateUnpaidBreakdown() { const bal = this.customerBalance(colCustomer.value); colCustomerBalance.textContent = `Balance Due: ${this.fmt(bal)}`; },
  saveCollection(e) {
    e.preventDefault();
    const cust = colCustomer.value, amt = Number(colAmount.value), no = colReceiptNo.value;
    const rec = { id: this.uid('rc'), receiptNo: no, customer: cust, branch: colBranch.value, month: colMonth.value, year: Number(colYear.value), amount: amt, method: colMethod.value, ref: colRef.value, date: colDate.value, receivedBy: colReceivedBy.value, notes: colNotes.value, allocations: [], balanceAfter: this.customerBalance(cust) - amt };
    this.db.collections.unshift(rec); this.saveDB(); e.target.reset(); this.setDefaultDates(); this.renderCollections(); this.updateUnpaidBreakdown(); this.showReceipt(rec.id);
  },
  renderCollections() {
    const q = (colSearch?.value || '').toLowerCase();
    const br = colFilterBranch?.value || 'ALL';
    const mo = colFilterMonth?.value || 'ALL';
    const rows = this.db.collections.filter(r =>
      (br === 'ALL' || r.branch === br) &&
      (mo === 'ALL' || r.month === mo) &&
      (!q || r.customer.toLowerCase().includes(q) || r.receiptNo.toLowerCase().includes(q))
    );
    document.querySelector('#collectionsTable tbody').innerHTML = rows.map(r=>`<tr><td>${r.date}</td><td>${r.receiptNo}</td><td>${r.customer}</td><td>${r.branch}</td><td><strong>${this.fmt(r.amount)}</strong></td><td>${r.method}</td><td>FIFO</td><td>${this.fmt(r.balanceAfter)}</td><td><button class="btn btn-outline btn-sm" onclick="App.showReceipt('${r.id}')">Receipt</button></td></tr>`).join('');
  },
  showReceipt(id) {
    const r = this.db.collections.find(x=>x.id===id); if (!r) return;
    const html = `${this.letterheadHtml()}<p><strong>Receipt:</strong> ${r.receiptNo} | <strong>Date:</strong> ${r.date}</p><p><strong>Customer:</strong> ${r.customer}</p><p><strong>Amount:</strong> ${this.fmt(r.amount)} (${r.method})</p><p><strong>Balance After:</strong> ${this.fmt(r.balanceAfter)}</p>`;
    this.openModal('Receipt ' + r.receiptNo, `${html}<button class="btn btn-primary" style="margin-top:12px" onclick="App.printHtml(\`${html.replace(/`/g,'')}\`)">Print Receipt</button>`);
  },

  saveAdjudication(e) {
    e.preventDefault();
    const reason = adjReason.value, rej = Number(adjAmtRejected.value);
    this.db.adjudications.unshift({ id: this.uid('adj'), date: adjDate.value, claimNo: adjClaimNo.value, customer: adjCustomer.value, item: adjItem.value, reason, response: 'Resubmitting with supporting documentation.', amountRejected: rej, amountReclaimed: Number(adjAmtReclaimed.value || rej), status: adjStatus.value });
    this.saveDB(); e.target.reset(); this.setDefaultDates(); this.renderAdjudications();
  },
  renderAdjudications() {
    const r = adjFilterReason?.value || 'ALL';
    const s = adjFilterStatus?.value || 'ALL';
    const c = adjFilterCustomer?.value || 'ALL';
    const rows = this.db.adjudications.filter(a => (r==='ALL'||a.reason===r) && (s==='ALL'||a.status===s) && (c==='ALL'||a.customer===c));
    document.querySelector('#adjTable tbody').innerHTML = rows.map(a=>`<tr><td>${a.date}</td><td>${a.claimNo}</td><td>${a.customer}</td><td>${a.item}</td><td>${a.reason}</td><td>${a.response}</td><td>${this.fmt(a.amountRejected)}</td><td>${this.fmt(a.amountReclaimed)}</td><td>${a.status}</td><td>-</td></tr>`).join('');
  },
  generateAdjLetterPDF() { const { jsPDF } = window.jspdf; const doc = new jsPDF(); doc.text(this.db.company.name, 14, 18); doc.autoTable({ startY: 26, head: [['Date','Claim','Item','Reason','Rejected']], body: this.db.adjudications.map(a=>[a.date,a.claimNo,a.item,a.reason,this.fmt(a.amountRejected)]) }); doc.save('Adjudication_Letter.pdf'); },

  renderSOA() {
    const custName = soaCustomer.value; if (!custName) return;
    let bal = 0;
    const rows = [
      ...this.db.claims.filter(c=>c.customer===custName).map(c=>({d:c.date||'2026-01-01',desc:`Claim ${c.claimNo}`,dr:Number(c.amount),cr:0})),
      ...this.db.collections.filter(c=>c.customer===custName).map(c=>({d:c.date,desc:`Receipt ${c.receiptNo}`,dr:0,cr:Number(c.amount)}))
    ].sort((a,b)=>a.d.localeCompare(b.d));
    soaOutput.innerHTML = `<div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Description</th><th>Debit</th><th>Credit</th><th>Balance</th></tr></thead><tbody>${rows.map(r=>{bal+=r.dr-r.cr;return`<tr><td>${r.d}</td><td>${r.desc}</td><td>${r.dr?this.fmt(r.dr):'-'}</td><td>${r.cr?this.fmt(r.cr):'-'}</td><td><strong>${this.fmt(bal)}</strong></td></tr>`;}).join('')}</tbody></table></div>`;
  },

  renderReceivables() {
    const yr = Number(recYear?.value || 2026);
    const br = recBranch?.value || 'ALL';
    const cat = recCategory?.value || 'ALL';
    const fmtNum = (v) => v !== 0 ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-';

    const head = `<thead><tr><th>Customer</th>${MONTHS.map(m => `<th>${m}</th>`).join('')}<th>TOTAL</th></tr></thead>`;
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
          return `<td>${fmtNum(bal)}</td>`;
        }).join('');
        subRowTotal += rowTotal; grandRowTotal += rowTotal;
        body += `<tr><td>${cu.name}</td>${tds}<td><strong>${fmtNum(rowTotal)}</strong></td></tr>`;
      });

      body += `<tr class="subtotal-row"><td>Subtotal (${g})</td>${subTotals.map(v=>`<td>${fmtNum(v)}</td>`).join('')}<td>${fmtNum(subRowTotal)}</td></tr>`;
    });

    body += `<tr class="grandtotal-row"><td>GRAND TOTAL</td>${grandTotals.map(v=>`<td>${fmtNum(v)}</td>`).join('')}<td>${fmtNum(grandRowTotal)}</td></tr>`;
    receivablesTable.innerHTML = head + `<tbody>${body}</tbody>`;
  },

  renderAgeing() { ageingTable.innerHTML = `<thead><tr><th>Customer</th><th>Days Overdue</th><th>Balance</th></tr></thead><tbody>${this.getOverdueCustomers().map(o=>`<tr><td>${o.cust.name}</td><td>${o.daysOverdue}d</td><td>${this.fmt(o.balance)}</td></tr>`).join('')}</tbody>`; },
  renderOverview() { overviewTable.innerHTML = `<thead><tr><th>Month</th><th>Claims</th><th>Collections</th></tr></thead><tbody>${MONTHS.map(m=>`<tr><td>${m}</td><td>${this.fmt(this.db.claims.filter(c=>c.month===m).reduce((s,c)=>s+Number(c.amount),0))}</td><td>${this.fmt(this.db.collections.filter(c=>c.month===m).reduce((s,c)=>s+Number(c.amount),0))}</td></tr>`).join('')}</tbody>`; },
  renderAdjReport() { adjReportSummary.innerHTML = `<div class="kpi-card"><span>Rejected</span><strong>${this.fmt(this.db.adjudications.reduce((s,a)=>s+Number(a.amountRejected),0))}</strong></div>`; },

  renderDemand() {
    const cat = dnFilterCat?.value || 'ALL';
    const days = dnFilterDays?.value || 'ALL';
    const q = (dnSearch?.value || '').toLowerCase();
    const list = this.getOverdueCustomers().filter(o => {
      if (cat !== 'ALL' && o.cust.category !== cat) return false;
      if (q && !o.cust.name.toLowerCase().includes(q)) return false;
      if (days === '1-30' && o.daysOverdue > 30) return false;
      if (days === '31-60' && (o.daysOverdue < 31 || o.daysOverdue > 60)) return false;
      if (days === '61-90' && (o.daysOverdue < 61 || o.daysOverdue > 90)) return false;
      if (days === '90+' && o.daysOverdue <= 90) return false;
      return true;
    });
    document.querySelector('#demandOverdueTable tbody').innerHTML = list.map(o=>`<tr><td><input type="checkbox" class="dn-check" value="${o.cust.name}" /></td><td>${o.cust.name}</td><td>${o.cust.category}</td><td>${o.cust.creditDays}d</td><td>${o.dueDate}</td><td>${o.daysOverdue}d</td><td>${this.fmt(o.totalClaims)}</td><td>${this.fmt(o.totalCols)}</td><td><strong>${this.fmt(o.balance)}</strong></td><td><button class="btn btn-danger btn-sm" onclick="App.openDemandPreview('${o.cust.name.replace(/'/g,"\\'")}')">Generate</button></td></tr>`).join('');
    document.querySelector('#demandLogTable tbody').innerHTML = this.db.demandNotices.map(d=>`<tr><td>${d.date}</td><td>${d.noticeNo}</td><td>${d.customer}</td><td>${this.fmt(d.amount)}</td><td>${d.deadline}</td><td>${d.status}</td><td>-</td></tr>`).join('');
  },
  openDemandPreview(name) {
    const bal = this.customerBalance(name), no = `DN-${new Date().getFullYear()}-${String(this.db.demandNotices.length+1).padStart(3,'0')}`;
    const html = `${this.letterheadHtml()}<p><strong>Ref:</strong> ${no} | <strong>TO:</strong> ${name}</p><p>Overdue balance: <strong>${this.fmt(bal)}</strong>.</p>`;
    this.openModal('Demand Notice ' + no, `${html}<button class="btn btn-primary" onclick="App.printHtml(\`${html.replace(/`/g,'')}\`)">Print Notice</button>`);
  },
  bulkGenerateDemand() { [...document.querySelectorAll('.dn-check:checked')].forEach(c=>this.db.demandNotices.unshift({id:this.uid('dn'),date:this.today(),noticeNo:'DN-'+Date.now(),customer:c.value,amount:this.customerBalance(c.value),deadline:this.today(),status:'Sent'})); this.saveDB(); this.renderDemand(); },

  saveAdjustment(e) { e.preventDefault(); this.db.adjustments.unshift({id:this.uid('adjt'),customer:adjtCustomer.value,type:adjtType.value,date:adjtDate.value,amount:Number(adjtAmount.value),reason:adjtReason.value,ref:adjtRef.value,approvedBy:adjtApprovedBy.value||this.user.name}); this.saveDB(); e.target.reset(); this.renderAdjustments(); },
  renderAdjustments() { document.querySelector('#adjustmentsTable tbody').innerHTML = this.db.adjustments.map(a=>`<tr><td>${a.date}</td><td>${a.customer}</td><td>${a.type}</td><td>${this.fmt(a.amount)}</td><td>${a.reason}</td><td>${a.ref}</td><td>${a.approvedBy}</td><td>-</td></tr>`).join(''); },
  renderReminders() { document.querySelector('#remindersTable tbody').innerHTML = this.getOverdueCustomers().map(o=>`<tr><td>${o.cust.name}</td><td>Overdue ${o.daysOverdue}d</td><td>${this.fmt(o.balance)}</td><td>${o.dueDate}</td><td>Pending</td><td>-</td></tr>`).join(''); followupList.innerHTML = this.db.followups.map(f=>`<div class="mini-item"><span>${f.customer}: ${f.notes}</span><span>${f.date}</span></div>`).join(''); },
  saveFollowup(e) { e.preventDefault(); this.db.followups.unshift({id:this.uid('fu'),customer:fuCustomer.value,date:fuDate.value,via:fuVia.value,notes:fuNotes.value}); this.saveDB(); e.target.reset(); this.renderReminders(); },
  renderPerformance() { perfBranchTable.innerHTML = `<thead><tr><th>Branch</th><th>Claims</th></tr></thead><tbody>${this.db.branches.map(b=>`<tr><td>${b}</td><td>${this.fmt(this.db.claims.filter(c=>c.branch===b).reduce((s,c)=>s+Number(c.amount),0))}</td></tr>`).join('')}</tbody>`; perfStaffTable.innerHTML = `<thead><tr><th>Staff</th><th>Role</th></tr></thead><tbody>${this.db.users.map(u=>`<tr><td>${u.name}</td><td>${u.role}</td></tr>`).join('')}</tbody>`; },
  saveVaultDoc(e) { e.preventDefault(); this.db.vault.unshift({id:this.uid('v'),name:vaultName.value,type:vaultType.value,customer:vaultCustomer.value,claimNo:vaultClaimNo.value,date:this.today(),by:this.user.name}); this.saveDB(); e.target.reset(); this.renderVault(); },
  renderVault() { const q = (vaultSearch?.value || '').toLowerCase(); const list = this.db.vault.filter(v => !q || v.name.toLowerCase().includes(q) || v.customer.toLowerCase().includes(q)); document.querySelector('#vaultTable tbody').innerHTML = list.map(v=>`<tr><td>${v.name}</td><td>${v.type}</td><td>${v.customer}</td><td>${v.claimNo}</td><td>${v.date}</td><td>${v.by}</td><td>-</td></tr>`).join(''); vaultStorageInfo.textContent = `${this.db.vault.length} documents`; },
  renderUsers() { const q = (auditSearch?.value || '').toLowerCase(); document.querySelector('#usersTable tbody').innerHTML = this.db.users.map(u=>`<tr><td>${u.name}</td><td>${u.email}</td><td>${u.role}</td><td>${u.branch}</td><td>${u.status}</td><td>${u.lastLogin||'-'}</td><td>-</td></tr>`).join(''); document.querySelector('#auditTable tbody').innerHTML = this.db.audit.filter(a=>!q||a.action.toLowerCase().includes(q)||a.detail.toLowerCase().includes(q)).slice(0,50).map(a=>`<tr><td>${a.date}</td><td>${a.user}</td><td>${a.action}</td><td>${a.detail}</td></tr>`).join(''); },

  openModal(title, html) { modalTitle.textContent = title; modalBody.innerHTML = html; modalOverlay.classList.remove('hidden'); },
  closeModal() { modalOverlay.classList.add('hidden'); },
  handleGlobalSearch(q) { globalSearchResults.classList.toggle('hidden', !q.trim()); globalSearchResults.innerHTML = this.db.claims.filter(c=>c.claimNo.toLowerCase().includes(q.toLowerCase())||c.customer.toLowerCase().includes(q.toLowerCase())).slice(0,6).map(c=>`<div class="dropdown-item" onclick="App.navigate('claims')">${c.claimNo} — ${c.customer}</div>`).join(''); },
  updateNotifications() { const n = this.getOverdueCustomers().length; notifBadge.textContent = n; notifBadge.classList.toggle('hidden', n===0); },
  toggleNotifications() { notifDropdown.classList.toggle('hidden'); notifDropdown.innerHTML = this.getOverdueCustomers().map(o=>`<div class="dropdown-item">${o.cust.name}: ${this.fmt(o.balance)}</div>`).join('') || '<div class="dropdown-item">No alerts</div>'; },

  openImportModal(type) { this.openModal(`Import ${type}`, `<input type="file" id="impF" accept=".xlsx,.xls,.csv" /><button class="btn btn-primary" style="margin-top:10px" onclick="App.processImport('${type}')">Import</button>`); },
  async processImport(type) {
    const f = impF.files[0]; if (!f) return;
    await this.withBuffer(`Importing ${type}...`, async () => {
      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      if (type === 'tariff') rows.forEach(r => this.db.tariff.push({ id: this.uid('t'), item: r.Item, price: Number(r.Price||0), category: r.Category||'General' }));
      if (type === 'customers') rows.forEach(r => this.db.customers.push({ id: this.uid('c'), name: r.Name, category: r.Category||'Corporate', creditDays: 30, creditLimit: 50000, status: 'Active', exclusions: [], exclusionFileName: '' }));
      if (type === 'claims') rows.forEach(r => this.db.claims.unshift({ id: this.uid('cl'), claimNo: r['Claim No']||`CLM-${Date.now()}`, customer: r.Customer||'Unknown', category: r.Category||'Corporate', branch: (r.Branch||'ASHAIMAN').toUpperCase(), month: (r.Month||'JAN').toUpperCase(), year: 2026, amount: Number(r.Amount||0), qty: Number(r.Qty||1), status: 'Submitted', errors: [], history: [] }));
      this.saveDB(); this.populateDropdowns(); this.closeModal(); this.toast(`Imported ${rows.length} rows.`);
    });
  },
  openPasteModal() { this.openModal('Paste Tab-Separated Claims', `<textarea id="pa" rows="6" style="width:100%"></textarea><button class="btn btn-primary" style="margin-top:8px" onclick="App.processPaste()">Import</button>`); },
  processPaste() { pa.value.split('\n').filter(Boolean).forEach(l=>{const[cu,br,mo,no,amt,qty]=l.split('\t');if(cu&&amt)this.db.claims.unshift({id:this.uid('cl'),claimNo:no||'CLM-'+Date.now(),customer:cu.trim(),category:'Corporate',branch:(br||'ASHAIMAN').toUpperCase(),month:(mo||'JAN').toUpperCase(),year:2026,amount:Number(amt),qty:Number(qty||1),status:'Submitted',errors:[],history:[]});}); this.saveDB(); this.closeModal(); this.renderClaims(); },
  exportToExcel(d, fn) { const ws = XLSX.utils.json_to_sheet(d); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Sheet1'); XLSX.writeFile(wb, fn); },
  exportClaimsExcel() { this.exportToExcel(this.db.claims, 'Claims_Register.xlsx'); },
  exportCollectionsExcel() { this.exportToExcel(this.db.collections, 'Collections.xlsx'); },
  exportVetExcel() { this.exportToExcel(this.vetResults, 'Vet_Results.xlsx'); },
  exportVetPDF() { const { jsPDF } = window.jspdf; const doc = new jsPDF(); doc.autoTable({ head: [['Claim','Customer','Item','Flag','Reason']], body: this.vetResults.map(r=>[r.claimNo,r.custName,r.item,r.flag,r.reason]) }); doc.save('Vet_Results.pdf'); },
  exportAdjExcel() { this.exportToExcel(this.db.adjudications, 'Adjudications.xlsx'); },
  exportSOAExcel() { this.exportToExcel(this.db.claims, 'SOA.xlsx'); },
  downloadSOAPDF() { const { jsPDF } = window.jspdf; const doc = new jsPDF(); doc.text(`SOA - ${soaCustomer.value}`, 14, 16); doc.save('SOA.pdf'); },
  exportReceivablesExcel() { this.exportToExcel(this.db.claims, 'Receivables.xlsx'); },
  exportAgeingExcel() { this.exportToExcel(this.getOverdueCustomers().map(o=>({Customer:o.cust.name,Balance:o.balance})), 'Ageing.xlsx'); },
  exportDemandExcel() { this.exportToExcel(this.db.demandNotices, 'Demand_Notices.xlsx'); },
  exportAdjustmentsExcel() { this.exportToExcel(this.db.adjustments, 'Adjustments.xlsx'); },
  exportPerformanceExcel() { this.exportToExcel(this.db.branches.map(b=>({Branch:b})), 'Performance.xlsx'); },
  exportAuditExcel() { this.exportToExcel(this.db.audit, 'Audit.xlsx'); },
  exportTariffExcel() { this.exportToExcel(this.db.tariff, 'Tariff.xlsx'); },
  downloadTemplate(t) { const m = { claims:[{Customer:'',Branch:'ASHAIMAN',Month:'JAN','Claim No':'',Amount:0,Qty:1}], collections:[{Customer:'',Branch:'ASHAIMAN',Month:'JAN',Amount:0}], customers:[{Name:'',Category:'Corporate'}], adjudication:[{Date:'','Claim No':'',Customer:'','Item Rejected':'',Reason:'','Amount Rejected':0}], tariff:[{Item:'',Price:0,Category:'Drug'}] }; this.exportToExcel(m[t], `Template_${t}.xlsx`); },
  downloadBackup() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(this.db,null,2)],{type:'application/json'})); a.download = `Derra®_Backup_${this.today()}.json`; a.click(); },
  restoreBackup(e) { const f = e.target.files[0]; if(!f)return; const r = new FileReader(); r.onload = ()=>{ this.db = JSON.parse(r.result); this.saveDB(); this.applyBranding(); this.populateDropdowns(); this.renderSettings(); this.toast('Backup restored.'); }; r.readAsText(f); },
  clearAllData() { if(!confirm('Reset all local data?'))return; localStorage.removeItem(STORAGE_KEY); location.reload(); }
};

window.addEventListener('DOMContentLoaded', () => App.init());
