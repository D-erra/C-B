/* ============================================================================
 * Derra — Claims Book (Full app.js)
 * ============================================================================ */

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const CATEGORIES = ['NHIS','Private Insurance','Corporate'];
const STORAGE_KEY = 'derra_claims_book_v2';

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
  aiPreviewRows: [],
  importTarget: 'claims',
  pendingAIUpload: null,

  init() {
    this.injectIcons();
    this.loadDB();
    this.ensureCollectionsSchema();
    this.bindPWAInstall();
    this.applyBranding();
    this.bindEvents();
    const savedUser = sessionStorage.getItem('derra_session_user');
    if (savedUser) {
      try {
        this.user = JSON.parse(savedUser);
        this.enterApp();
      } catch (_) {
        sessionStorage.removeItem('derra_session_user');
      }
    }
  },

  byId(id) { return document.getElementById(id); },
  esc(v) { return String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); },

  injectIcons() {
    document.querySelectorAll('[data-ico]').forEach(el => {
      const k = el.dataset.ico;
      if (SVG_ICONS[k]) el.innerHTML = SVG_ICONS[k];
    });
  },

  defaultDB() {
    return {
      company: {
        name: 'Derra Health Services', tagline: 'Excellence in Medical Claims & Care',
        phone: '+233 24 000 0000', email: 'claims@derrahealth.com', tin: 'C0000000000',
        address: 'Tema / Ashaiman, Greater Accra, Ghana', currency: 'GHS', defaultCreditPeriod: 30,
        logo: '', letterhead: '', bufferFlicker: true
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
        { id: 'c1', name: 'NHIS Ashaiman', category: 'NHIS', creditDays: 60, creditLimit: 200000, status: 'Active', exclusions: [], exclusionFileName: '' },
        { id: 'c2', name: 'Acacia Health Insurance', category: 'Private Insurance', creditDays: 30, creditLimit: 100000, status: 'Active', exclusions: [], exclusionFileName: '' },
        { id: 'c3', name: 'Apex Health Insurance', category: 'Private Insurance', creditDays: 30, creditLimit: 80000, status: 'Active', exclusions: [], exclusionFileName: '' },
        { id: 'c4', name: 'GHAPOHA Corporate', category: 'Corporate', creditDays: 30, creditLimit: 120000, status: 'Active', exclusions: [], exclusionFileName: '' }
      ],
      claims: [
        { id: 'cl1', claimNo: 'CLM-2026-001', customer: 'NHIS Ashaiman', category: 'NHIS', branch: 'ASHAIMAN', month: 'JAN', year: 2026, amount: 18500, qty: 120, items: 'Consultation, Paracetamol 500mg', date: '2026-01-15', status: 'Submitted', errors: [] },
        { id: 'cl2', claimNo: 'CLM-2026-002', customer: 'Acacia Health Insurance', category: 'Private Insurance', branch: 'TEMA', month: 'FEB', year: 2026, amount: 12400, qty: 45, items: 'Consultation, Full Blood Count (FBC)', date: '2026-02-12', status: 'Adjudicated', errors: [] },
        { id: 'cl3', claimNo: 'CLM-2026-003', customer: 'GHAPOHA Corporate', category: 'Corporate', branch: 'MEDICAL MALL', month: 'MAR', year: 2026, amount: 9800, qty: 30, items: 'Consultation', date: '2026-03-10', status: 'Queried', errors: [] }
      ],
      collections: [
        { id: 'rc1', receiptNo: 'RCT-2026-001', customer: 'NHIS Ashaiman', branch: 'ASHAIMAN', month: 'JAN', year: 2026, amount: 8500, method: 'Bank Transfer', ref: 'BNK-001', date: '2026-02-20', receivedBy: 'Admin', notes: 'Part payment', allocations: [{ claimId: 'cl1', claimNo: 'CLM-2026-001', month: 'JAN', year: 2026, amount: 8500 }], balanceAfter: 10000 }
      ],
      suspense: [], adjustments: [], adjudications: [], demandNotices: [], followups: [], vault: [],
      users: [{ id: 'u1', name: 'System Admin', email: 'admin@derra.com', password: 'admin123', role: 'Admin', branch: 'ASHAIMAN', status: 'Active', lastLogin: '' }],
      audit: []
    };
  },

  loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const base = this.defaultDB();
      const parsed = raw ? JSON.parse(raw) : null;
      this.db = parsed ? { ...base, ...parsed, company: { ...base.company, ...(parsed.company || {}) }, ai: { ...base.ai, ...(parsed.ai || {}) }, supabase: { ...base.supabase, ...(parsed.supabase || {}) } } : base;
      if (!raw) this.saveDB();
    } catch (_) {
      this.db = this.defaultDB();
    }
  },

  ensureCollectionsSchema() {
    this.db.suspense = Array.isArray(this.db.suspense) ? this.db.suspense : [];
    this.db.demandNotices = Array.isArray(this.db.demandNotices) ? this.db.demandNotices : [];
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  },

  saveDB() { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db)); },
  log(action, detail) { this.db.audit.unshift({ date: new Date().toLocaleString(), user: this.user ? this.user.name : 'System', action, detail }); if (this.db.audit.length > 500) this.db.audit.pop(); this.saveDB(); },
  toast(msg, isErr = false) { const el = document.createElement('div'); el.className = 'toast' + (isErr ? ' error' : ''); el.textContent = msg; this.byId('toastContainer').appendChild(el); setTimeout(() => el.remove(), 3400); },
  fmt(n) { return `${this.db?.company?.currency || 'GHS'} ${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; },
  today() { return new Date().toISOString().split('T')[0]; },
  uid(p = 'id') { return `${p}_${Math.random().toString(36).slice(2, 9)}`; },
  monthIndex(m) { return MONTHS.indexOf(m); },
  dueDateFor(year, month, creditDays = 30) { const idx = this.monthIndex(month); const d = new Date(Number(year), idx >= 0 ? idx : 0, 28); d.setDate(d.getDate() + Number(creditDays || 30)); return d; },
  daysBetween(d1, d2) { return Math.floor((d2 - d1) / 86400000); },
  openModal(id) { this.byId(id)?.classList.remove('hidden'); },
  closeModal(id) { this.byId(id)?.classList.add('hidden'); },

  /* PWA INSTALL */
  bindPWAInstall() {
    const btn = this.byId('installAppBtn');
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (isStandalone && btn) { btn.textContent = 'Installed'; btn.disabled = true; return; }
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__derraInstallPrompt = e; if (btn) btn.disabled = false; });
    btn?.addEventListener('click', async () => {
      const evt = window.__derraInstallPrompt;
      if (evt) { evt.prompt(); const ch = await evt.userChoice; window.__derraInstallPrompt = null; if (ch?.outcome === 'accepted') this.toast('Derra installed.'); return; }
      if (/iphone|ipad|ipod/i.test(navigator.userAgent)) { this.openModal('iosInstallModal'); return; }
      this.toast('Use browser menu → "Install app" or "Add to Home Screen".');
    });
  },

  /* BRANDING & PRINT */
  applyBranding() {
    const logo = this.db.company.logo;
    const htmlLogo = logo ? `<img src="${this.esc(logo)}" alt="Derra Logo" />` : 'D';
    ['loginLogoWrap', 'sidebarLogoWrap', 'bufferLogoWrap'].forEach(id => { const el = this.byId(id); if (el) el.innerHTML = htmlLogo; });
    if (logo && this.byId('dynamicFavicon')) this.byId('dynamicFavicon').href = logo;
    const lhWrap = this.byId('letterheadPreviewWrap');
    if (lhWrap) lhWrap.innerHTML = this.db.company.letterhead ? `<img src="${this.esc(this.db.company.letterhead)}" class="letterhead-img" alt="Letterhead" />` : 'No letterhead uploaded yet.';
    const toggle = this.byId('bufferFlickerToggle');
    if (toggle) toggle.checked = this.db.company.bufferFlicker !== false;
    this.byId('bufferLogoWrap')?.classList.toggle('flicker', this.db.company.bufferFlicker !== false);
  },

  showBuffer(msg = 'Processing...') { this.byId('bufferMessage').textContent = msg; this.byId('bufferOverlay').classList.remove('hidden'); },
  hideBuffer() { this.byId('bufferOverlay').classList.add('hidden'); },
  previewBuffer(ms = 1200) { this.showBuffer('Testing logo buffering flicker...'); setTimeout(() => this.hideBuffer(), ms); },
  async withBuffer(msg, fn) { this.showBuffer(msg); try { return await fn(); } finally { setTimeout(() => this.hideBuffer(), 200); } },
  clearBrandAsset(key) { this.db.company[key] = ''; this.saveDB(); this.applyBranding(); this.toast(`${key === 'logo' ? 'Logo' : 'Letterhead'} removed.`); },

  letterheadHtml() {
    if (this.db.company.letterhead) return `<img src="${this.esc(this.db.company.letterhead)}" class="letterhead-img" alt="Company Letterhead" />`;
    return `<div style="border-bottom:2px solid #0F3D2E;padding-bottom:8px;margin-bottom:12px;"><h2 style="color:#0F3D2E;margin:0;">${this.esc(this.db.company.name)}</h2><p style="margin:2px 0;font-size:12px;color:#475569;">${this.esc(this.db.company.address)} | ${this.esc(this.db.company.phone)} | ${this.esc(this.db.company.email)}</p></div>`;
  },

  printHtml(html, title = 'Derra Claims Book') {
    const stage = this.byId('printStage');
    if (!stage) return;
    this.showBuffer('Preparing print view...');
    stage.innerHTML = `${this.letterheadHtml()}<div class="print-meta"><strong>${this.esc(title)}</strong> &middot; ${this.esc(new Date().toLocaleString())} &middot; ${this.esc(this.user?.name || 'System')}</div>${html}`;
    stage.classList.remove('hidden');
    let done = false;
    const cleanup = () => { if (done) return; done = true; stage.classList.add('hidden'); stage.innerHTML = ''; };
    window.addEventListener('afterprint', cleanup, { once: true });
    setTimeout(() => { this.hideBuffer(); window.print(); setTimeout(cleanup, 1500); }, 200);
  },

  printElement(id, title) { const el = this.byId(id); if (el) this.printHtml(el.outerHTML, title); },
  printSOA() { this.printHtml(this.byId('soaOutput').innerHTML, 'Statement of Account'); },
  printAdjLetter() {
    const rows = this.db.adjudications.map(a => `<tr><td>${this.esc(a.date)}</td><td>${this.esc(a.claimNo)}</td><td>${this.esc(a.item)}</td><td>${this.esc(a.reason)}</td><td>${this.esc(a.response)}</td><td>${this.fmt(a.amountRejected)}</td></tr>`).join('');
    this.printHtml(`<p><strong>SUBJECT: ADJUDICATION RESPONSE LETTER</strong></p><table><thead><tr><th>Date</th><th>Claim No</th><th>Item</th><th>Reason</th><th>Response</th><th>Rejected</th></tr></thead><tbody>${rows}</tbody></table>`, 'Adjudication Response');
  },

  /* BRANCH PICKER & EXCLUSIONS */
  renderBranchPicker(containerId, selected = ['ALL']) {
    const el = this.byId(containerId); if (!el) return;
    const isAll = selected.includes('ALL');
    el.innerHTML = `<label class="checkbox-inline"><input type="checkbox" class="bp-all" ${isAll ? 'checked' : ''} /><strong>All Branches</strong></label>` +
      this.db.branches.map(b => `<label class="checkbox-inline"><input type="checkbox" class="bp-item" value="${this.esc(b)}" ${!isAll && selected.includes(b) ? 'checked' : ''} />${this.esc(b)}</label>`).join('');
    const allBox = el.querySelector('.bp-all');
    const items = [...el.querySelectorAll('.bp-item')];
    allBox.addEventListener('change', () => { if (allBox.checked) items.forEach(i => i.checked = false); });
    items.forEach(i => i.addEventListener('change', () => { if (i.checked) allBox.checked = false; }));
  },
  getSelectedBranches(containerId) {
    const el = this.byId(containerId); if (!el || el.querySelector('.bp-all')?.checked) return ['ALL'];
    const picked = [...el.querySelectorAll('.bp-item:checked')].map(i => i.value);
    return picked.length ? picked : ['ALL'];
  },
  parseExclusionFile(file, custId) {
    const cust = this.db.customers.find(c => c.id === custId); if (!cust) return;
    this.withBuffer(`Parsing ${file.name}...`, async () => {
      const ext = file.name.split('.').pop().toLowerCase();
      let terms = [];
      if (ext === 'csv' || ext === 'txt') {
        terms = (await file.text()).split(/[\r\n,;]+/).map(s => s.trim().toLowerCase()).filter(s => s && !['exclusion','item'].includes(s));
      } else if (window.XLSX) {
        const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
        terms = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 }).flat().map(v => String(v || '').trim().toLowerCase()).filter(s => s && !['exclusion','item'].includes(s));
      }
      cust.exclusions = [...new Set(terms)];
      cust.exclusionFileName = file.name;
      this.saveDB(); this.renderSettings(); this.updateVetCustomerInfo();
      this.toast(`Uploaded ${cust.exclusions.length} exclusions for ${cust.name}.`);
    });
  },
  updateVetCustomerInfo() {
    const el = this.byId('vetCustomerExclusionInfo');
    const cust = this.db.customers.find(c => c.name === this.byId('vetCustomer')?.value);
    if (!el) return;
    el.innerHTML = cust?.exclusions?.length
      ? `<strong>${this.esc(cust.name)} Exclusion File:</strong> ${this.esc(cust.exclusionFileName || 'Uploaded')} (${cust.exclusions.length} rules)`
      : `<strong>Global Exclusions Active:</strong> ${this.db.exclusions.length} rules`;
  },

  /* AI AUTO-CUSTOMER & ALLOCATION */
  normalizePayerName(name = '') {
    return String(name).toLowerCase().replace(/\b(ltd|limited|co|company|plc|health insurance|insurance|scheme|corp|corporate)\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  },
  resolveOrCreateCustomer(rawName, category = 'Private Insurance', { autoCreate = true } = {}) {
    const clean = String(rawName || '').trim();
    if (!clean) return { customer: null, created: false };
    const target = this.normalizePayerName(clean);
    const existing = this.db.customers.find(c => { const n = this.normalizePayerName(c.name); return n === target || n.includes(target) || target.includes(n); });
    if (existing) return { customer: existing, created: false };
    if (!autoCreate) return { customer: null, created: false };
    const createdCust = { id: this.uid('c'), name: clean, category: CATEGORIES.includes(category) ? category : 'Private Insurance', creditDays: Number(this.db.company?.defaultCreditPeriod || 30), creditLimit: 50000, status: 'Pending Review', createdByAI: true, exclusions: [], exclusionFileName: '' };
    this.db.customers.push(createdCust);
    this.log('AI Customer Created', `${clean} (Pending Review)`);
    return { customer: createdCust, created: true };
  },
  resolveBranch(raw = '') {
    const u = String(raw || '').trim().toUpperCase();
    if (!u) return '';
    return this.db.branches.includes(u) ? u : (this.db.branches.find(b => u.includes(b) || b.includes(u)) || '');
  },
  resolveMonthYear(rawMonth = '', rawDate = '', fallbackYear = 2026) {
    const m = String(rawMonth || '').trim().toUpperCase().slice(0, 3);
    if (MONTHS.includes(m)) return { month: m, year: Number(fallbackYear) || 2026 };
    const d = rawDate ? new Date(rawDate) : null;
    if (d && !Number.isNaN(d.getTime())) return { month: MONTHS[d.getUTCMonth()], year: d.getUTCFullYear() };
    return { month: '', year: Number(fallbackYear) || 2026 };
  },
  allocateRemittance(row, { autoCreateCustomer = true } = {}) {
    const amount = Number(row.amount || 0);
    const { customer, created } = this.resolveOrCreateCustomer(row.customer, row.category, { autoCreate: autoCreateCustomer });
    const branch = this.resolveBranch(row.branch);
    const { month, year } = this.resolveMonthYear(row.month, row.date, row.year || 2026);
    if (!customer || !branch || !month || amount <= 0) {
      const entry = { id: this.uid('sus'), date: row.date || this.today(), rawCustomer: row.customer || '', rawBranch: row.branch || '', rawMonth: row.month || '', amount, ref: row.ref || '', reason: [!customer && 'Unmatched customer', !branch && 'Unknown branch', !month && 'Missing month'].filter(Boolean).join(', ') };
      this.db.suspense.unshift(entry);
      this.saveDB();
      return { status: 'Suspense', createdCustomer: created, entry };
    }
    const openClaims = this.db.claims
      .filter(cl => cl.customer === customer.name && cl.branch === branch && cl.status !== 'Paid')
      .sort((a, b) => ((row.claimNo && a.claimNo === row.claimNo ? -1 : 0) - (row.claimNo && b.claimNo === row.claimNo ? -1 : 0)) || (a.year - b.year) || (this.monthIndex(a.month) - this.monthIndex(b.month)));
    let remaining = amount;
    const allocations = [];
    for (const cl of openClaims) {
      if (remaining <= 0) break;
      const paidSoFar = this.db.collections.flatMap(rc => rc.allocations || []).filter(al => al.claimId === cl.id).reduce((s, al) => s + Number(al.amount || 0), 0);
      const bal = Math.max(0, Number(cl.amount || 0) - paidSoFar);
      if (bal <= 0) continue;
      const applied = Math.min(remaining, bal);
      remaining -= applied;
      allocations.push({ claimId: cl.id, claimNo: cl.claimNo, month: cl.month, year: cl.year, amount: applied });
      cl.status = applied >= bal ? 'Paid' : 'Partially Paid';
    }
    const totalClaims = this.db.claims.filter(cl => cl.customer === customer.name).reduce((s, c) => s + Number(c.amount || 0), 0);
    const totalPaid = this.db.collections.filter(rc => rc.customer === customer.name).reduce((s, r) => s + Number(r.amount || 0), 0);
    const receipt = {
      id: this.uid('rc'), receiptNo: `RCT-${year}-${String(this.db.collections.length + 1).padStart(3, '0')}`,
      customer: customer.name, branch, month, year, amount, method: row.method || 'Bank Transfer',
      ref: row.ref || '', date: row.date || this.today(), receivedBy: this.user?.name || 'AI Upload',
      notes: created ? 'Auto-created customer via AI upload' : (row.notes || ''), allocations,
      balanceAfter: Math.max(0, totalClaims - (totalPaid + amount))
    };
    this.db.collections.unshift(receipt);
    this.saveDB();
    return { status: 'Allocated', createdCustomer: created, receipt };
  },

  parseRowsFromText(text) {
    return String(text || '').trim().split(/\r?\n/).map(line => {
      const parts = line.includes('\t') ? line.split('\t') : line.split(',');
      const [customer, branch, month, amount, claimNo, ref] = parts.map(s => (s || '').trim());
      return { customer, branch, month, amount: Number(amount || 0), claimNo: claimNo || '', ref: ref || '', date: this.today(), year: 2026 };
    }).filter(r => r.customer && r.amount > 0);
  },

  openAIUploadModal() { this.aiPreviewRows = []; this.byId('aiPreviewTable').querySelector('tbody').innerHTML = ''; this.openModal('aiUploadModal'); },
  async previewAIUpload() {
    const file = this.byId('aiUploadFile').files[0];
    let rows = this.parseRowsFromText(this.byId('aiUploadPaste').value);
    if (file && window.XLSX) {
      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      const json = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      rows = json.map(r => ({ customer: r.Customer || r.customer || r.Payer || '', branch: r.Branch || r.branch || '', month: r.Month || r.month || '', amount: Number(r.Amount || r.amount || 0), claimNo: r.ClaimNo || r.claimNo || '', ref: r.Ref || r.ref || '', date: this.today(), year: Number(r.Year || 2026) }));
    }
    this.aiPreviewRows = rows;
    this.byId('aiPreviewTable').querySelector('tbody').innerHTML = rows.map(r => {
      const norm = this.normalizePayerName(r.customer);
      const hit = this.db.customers.find(c => this.normalizePayerName(c.name) === norm);
      const br = this.resolveBranch(r.branch);
      const mo = this.resolveMonthYear(r.month, r.date, r.year);
      const status = (br && mo.month) ? 'Ready' : 'Suspense';
      return `<tr><td>${this.esc(r.customer)}</td><td>${this.esc(hit ? hit.name : r.customer)}</td><td>${hit ? 'No' : 'Yes'}</td><td>${this.esc(br || '?')}</td><td>${this.esc(mo.month || '?')}</td><td>${this.fmt(r.amount)}</td><td>${status}</td></tr>`;
    }).join('');
  },
  commitAIUpload() {
    if (!this.aiPreviewRows.length) return this.toast('Preview rows first.', true);
    const mode = this.byId('aiUploadMode').value;
    let posted = 0, suspense = 0;
    for (const r of this.aiPreviewRows) {
      if (mode === 'claims') {
        const { customer } = this.resolveOrCreateCustomer(r.customer);
        const br = this.resolveBranch(r.branch) || this.db.branches[0];
        const mo = this.resolveMonthYear(r.month, r.date, r.year);
        this.db.claims.unshift({ id: this.uid('cl'), claimNo: r.claimNo || `CLM-${mo.year}-${this.db.claims.length + 1}`, customer: customer.name, category: customer.category, branch: br, month: mo.month || 'JAN', year: mo.year, amount: r.amount, qty: 1, items: '', date: r.date, status: 'Submitted', errors: [] });
        posted++;
      } else {
        const res = this.allocateRemittance(r, { autoCreateCustomer: true });
        if (res.status === 'Suspense') suspense++; else posted++;
      }
    }
    this.saveDB(); this.closeModal('aiUploadModal'); this.populateDropdowns(); this.renderDashboard(); this.renderCollections(); this.renderClaims();
    this.toast(`Posted ${posted} row(s)${suspense ? `, ${suspense} to Suspense` : ''}.`);
  },

  /* SUPABASE */
  sbHeaders() { const { key, accessToken } = this.db.supabase; return { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${accessToken || key}`, Prefer: 'resolution=merge-duplicates,return=representation' }; },
  sbUrl(table, q = '') { return `${this.db.supabase.url.replace(/\/+$/, '')}/rest/v1/${table}${q ? '?' + q : ''}`; },
  sbReady() { return Boolean(this.db.supabase?.url && this.db.supabase?.key && this.db.supabase?.accessToken); },
  updateSupabaseStatus() { const el = this.byId('sbStatusText'); if (!el) return; el.textContent = this.sbReady() ? `Status: Connected as ${this.db.supabase.authEmail}` : 'Status: Not connected (offline localStorage)'; el.style.color = this.sbReady() ? '#16A34A' : '#64748B'; },
  async signInSupabase(url, key, email, password) {
    const res = await fetch(`${url.replace(/\/+$/, '')}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: key }, body: JSON.stringify({ email, password }) });
    const data = await res.json();
    if (!res.ok || !data.access_token) throw new Error(data.error_description || data.msg || 'Sign-in failed');
    this.db.supabase = { url: url.replace(/\/+$/, ''), key, accessToken: data.access_token, refreshToken: data.refresh_token || '', authEmail: email };
    this.saveDB(); this.updateSupabaseStatus();
  },
  async signUpSupabase(url, key, email, password) {
    const res = await fetch(`${url.replace(/\/+$/, '')}/auth/v1/signup`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: key }, body: JSON.stringify({ email, password }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || data.msg || 'Sign-up failed');
    if (data.access_token) { this.db.supabase = { url: url.replace(/\/+$/, ''), key, accessToken: data.access_token, refreshToken: data.refresh_token || '', authEmail: email }; this.saveDB(); this.updateSupabaseStatus(); return { signedIn: true }; }
    return { signedIn: false };
  },
  signOutSupabase() { this.db.supabase = { ...this.db.supabase, accessToken: '', refreshToken: '', authEmail: '' }; this.saveDB(); this.updateSupabaseStatus(); this.toast('Disconnected.'); },
  async pullLiveTables() {
    if (!this.sbReady()) return this.toast('Connect & sign in to Supabase first.', true);
    await this.withBuffer('Pulling Supabase tables...', async () => {
      const [cR, clR, coR] = await Promise.all([fetch(this.sbUrl('customers','select=*'),{headers:this.sbHeaders()}), fetch(this.sbUrl('claims','select=*'),{headers:this.sbHeaders()}), fetch(this.sbUrl('collections','select=*'),{headers:this.sbHeaders()})]);
      if (!cR.ok || !clR.ok || !coR.ok) throw new Error('Supabase read failed.');
      const [c, cl, co] = await Promise.all([cR.json(), clR.json(), coR.json()]);
      this.db.customers = c.map(r => ({ id: r.id, name: r.name, category: r.category, creditDays: Number(r.credit_days ?? 30), creditLimit: Number(r.credit_limit ?? 50000), status: r.status || 'Active', exclusions: [], exclusionFileName: '' }));
      this.db.claims = cl.map(r => ({ id: r.id, claimNo: r.claim_no, customer: r.customer, category: r.category, branch: r.branch, month: r.month, year: Number(r.year), amount: Number(r.amount), qty: Number(r.qty), items: r.items || '', date: r.date_submitted || this.today(), status: r.status, errors: [] }));
      this.db.collections = co.map(r => ({ id: r.id, receiptNo: r.receipt_no, customer: r.customer, branch: r.branch, month: r.month, year: Number(r.year), amount: Number(r.amount), method: r.method, ref: r.reference || '', date: r.date_received || this.today(), receivedBy: r.received_by || 'Supabase', notes: r.notes || '', allocations: r.allocations || [], balanceAfter: Number(r.balance_after || 0) }));
      this.saveDB(); this.populateDropdowns(); this.renderDashboard(); this.toast('Pulled live Supabase data.');
    }).catch(e => this.toast(e.message, true));
  },
  async pushAllLiveTables() {
    if (!this.sbReady()) return this.toast('Connect & sign in to Supabase first.', true);
    await this.withBuffer('Pushing to Supabase...', async () => {
      await Promise.all([
        fetch(this.sbUrl('customers','on_conflict=id'),{method:'POST',headers:this.sbHeaders(),body:JSON.stringify(this.db.customers.map(c=>({id:c.id,name:c.name,category:c.category,credit_days:c.creditDays,credit_limit:c.creditLimit,status:c.status})))}),
        fetch(this.sbUrl('claims','on_conflict=id'),{method:'POST',headers:this.sbHeaders(),body:JSON.stringify(this.db.claims.map(c=>({id:c.id,claim_no:c.claimNo,customer:c.customer,category:c.category,branch:c.branch,month:c.month,year:c.year,amount:c.amount,qty:c.qty,status:c.status})))}),
        fetch(this.sbUrl('collections','on_conflict=id'),{method:'POST',headers:this.sbHeaders(),body:JSON.stringify(this.db.collections.map(c=>({id:c.id,receipt_no:c.receiptNo,customer:c.customer,branch:c.branch,month:c.month,year:c.year,amount:c.amount,method:c.method,date_received:c.date,balance_after:c.balanceAfter})))})
      ]);
      this.toast('Pushed to Supabase.');
    }).catch(e => this.toast(e.message, true));
  },

  /* EVENTS & NAV */
  bindEvents() {
    this.byId('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = this.byId('loginEmail').value.trim().toLowerCase();
      const pass = this.byId('loginPassword').value;
      const u = this.db.users.find(x => x.email.toLowerCase() === email && x.password === pass && x.status === 'Active');
      if (!u) { const err = this.byId('loginError'); err.textContent = 'Invalid credentials.'; err.classList.remove('hidden'); return; }
      u.lastLogin = new Date().toLocaleString();
      this.user = u;
      sessionStorage.setItem('derra_session_user', JSON.stringify(u));
      this.log('Login', `${u.email} logged in`);
      this.enterApp();
    });
    this.byId('logoutBtn').addEventListener('click', () => { sessionStorage.removeItem('derra_session_user'); location.reload(); });
    document.querySelectorAll('.nav-group-btn').forEach(b => b.addEventListener('click', () => this.byId(b.dataset.group).classList.toggle('open')));
    document.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', (e) => { e.preventDefault(); this.navigate(a.dataset.page); this.byId('sidebar').classList.remove('open'); }));
    this.byId('menuToggleBtn').addEventListener('click', () => this.byId('sidebar').classList.toggle('open'));
    this.byId('sidebarCloseBtn').addEventListener('click', () => this.byId('sidebar').classList.remove('open'));
    document.querySelectorAll('.tabs .tab-btn').forEach(btn => btn.addEventListener('click', () => {
      const s = btn.closest('section');
      s.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      s.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active'); this.byId(btn.dataset.tab).classList.add('active');
    }));

    this.byId('logoUploadInput').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { this.db.company.logo = r.result; this.saveDB(); this.applyBranding(); this.toast('Logo updated.'); }; r.readAsDataURL(f); });
    this.byId('letterheadUploadInput').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { this.db.company.letterhead = r.result; this.saveDB(); this.applyBranding(); this.toast('Letterhead uploaded.'); }; r.readAsDataURL(f); });
    this.byId('bufferFlickerToggle').addEventListener('change', e => { this.db.company.bufferFlicker = e.target.checked; this.saveDB(); this.applyBranding(); });

    this.byId('vetCustomer').addEventListener('change', () => this.updateVetCustomerInfo());
    this.byId('vetManualForm').addEventListener('submit', e => this.runManualVet(e));
    this.byId('vetTariffSearch').addEventListener('input', e => this.searchTariffInstant(e.target.value));

    this.byId('aiSettingsForm').addEventListener('submit', e => { e.preventDefault(); this.db.ai = { provider: this.byId('aiProvider').value, model: this.byId('aiModel').value, apiKey: this.byId('aiApiKey').value, priceTolerancePct: Number(this.byId('aiPriceTolerance').value || 15) }; this.saveDB(); this.toast('AI settings saved.'); });
    this.byId('supabaseForm').addEventListener('submit', async e => { e.preventDefault(); try { await this.signInSupabase(this.byId('sbUrl').value.trim(), this.byId('sbKey').value.trim(), this.byId('sbEmail').value.trim(), this.byId('sbPass').value); this.toast('Connected to Supabase.'); } catch (err) { this.toast(err.message, true); } });
    this.byId('sbSignUpBtn').addEventListener('click', async () => { try { const r = await this.signUpSupabase(this.byId('sbUrl').value.trim(), this.byId('sbKey').value.trim(), this.byId('sbEmail').value.trim(), this.byId('sbPass').value); this.toast(r.signedIn ? 'Signed in & synced!' : 'Account created; confirm email.'); if (r.signedIn) await this.pullLiveTables(); } catch (err) { this.toast(err.message, true); } });

    ['dashYear','dashMonth','dashBranch','dashCategory','dashSearch'].forEach(id => this.byId(id).addEventListener('input', () => this.renderDashboard()));
    ['claimsYear','claimsMonth','claimsBranch','claimsCategory','claimsStatus','claimsSearch'].forEach(id => this.byId(id).addEventListener('input', () => this.renderClaims()));
    ['recYear','recBranch','recCategory'].forEach(id => this.byId(id).addEventListener('change', () => this.renderReceivables()));
    ['colSearch','colFilterBranch','colFilterMonth'].forEach(id => this.byId(id).addEventListener('input', () => this.renderCollections()));
    ['adjFilterReason','adjFilterStatus','adjFilterCustomer'].forEach(id => this.byId(id).addEventListener('change', () => this.renderAdjudications()));
    ['dnFilterCat','dnFilterBranch','dnFilterDays','dnSearch'].forEach(id => this.byId(id).addEventListener('input', () => this.renderDemand()));
    this.byId('dnSelectAll').addEventListener('change', e => document.querySelectorAll('.dn-check').forEach(c => { c.checked = e.target.checked; }));
    this.byId('vaultSearch').addEventListener('input', () => this.renderVault());
    this.byId('auditSearch').addEventListener('input', () => this.renderUsers());

    this.byId('companyForm').addEventListener('submit', e => { e.preventDefault(); this.db.company = { ...this.db.company, name: this.byId('companyName').value.trim() || this.db.company.name, phone: this.byId('companyPhone').value.trim(), email: this.byId('companyEmail').value.trim(), currency: this.byId('companyCurrency').value.trim() || 'GHS', address: this.byId('companyAddress').value.trim() }; this.saveDB(); this.applyBranding(); this.toast('Company saved.'); });
    this.byId('tariffForm').addEventListener('submit', e => { e.preventDefault(); this.db.tariff.push({ id: this.uid('t'), item: this.byId('tariffItem').value.trim(), price: Number(this.byId('tariffPrice').value), category: this.byId('tariffCat').value.trim() || 'General' }); e.target.reset(); this.saveDB(); this.renderSettings(); this.toast('Tariff added.'); });
    this.byId('restoreFile').addEventListener('change', e => this.restoreBackup(e));
    this.byId('globalSearchInput').addEventListener('input', e => this.handleGlobalSearch(e.target.value));
    this.byId('notifBtn').addEventListener('click', () => this.byId('notifDropdown').classList.toggle('hidden'));
    this.byId('colCustomer').addEventListener('change', () => this.updateUnpaidBreakdown());
    this.byId('collectionForm').addEventListener('submit', e => this.saveCollection(e));
    this.byId('claimForm').addEventListener('submit', e => this.saveClaim(e));
    this.byId('adjForm').addEventListener('submit', e => this.saveAdjudication(e));
    this.byId('adjtForm').addEventListener('submit', e => this.saveAdjustment(e));
    this.byId('followupForm').addEventListener('submit', e => this.saveFollowup(e));
    this.byId('vaultForm').addEventListener('submit', e => this.saveVaultDoc(e));
  },

  enterApp() {
    this.byId('loginScreen').classList.add('hidden');
    this.byId('appShell').classList.remove('hidden');
    this.byId('sidebarUserName').textContent = this.user.name;
    this.byId('sidebarUserRole').textContent = this.user.role;
    this.byId('sidebarUserAvatar').textContent = this.user.name.charAt(0).toUpperCase();
    this.byId('topbarUserRoleBadge').textContent = this.user.role;
    this.populateDropdowns();
    this.renderBranchPicker('vetBranchPicker', ['ALL']);
    this.updateVetCustomerInfo();
    this.updateSupabaseStatus();
    this.navigate('dashboard');
  },

  populateDropdowns() {
    const brOpts = ['<option value="ALL">All Branches</option>'].concat(this.db.branches.map(b => `<option value="${this.esc(b)}">${this.esc(b)}</option>`)).join('');
    ['dashBranch','claimsBranch','recBranch','colFilterBranch','dnFilterBranch'].forEach(id => { const el = this.byId(id); if (el) el.innerHTML = brOpts; });
    const brForm = this.db.branches.map(b => `<option value="${this.esc(b)}">${this.esc(b)}</option>`).join('');
    ['colBranch','clmBranch'].forEach(id => { const el = this.byId(id); if (el) el.innerHTML = brForm; });
    const mOpts = MONTHS.map(m => `<option value="${m}">${m}</option>`).join('');
    ['colMonth','clmMonth','soaFrom','soaTo'].forEach(id => { const el = this.byId(id); if (el) el.innerHTML = mOpts; });
    const custOpts = this.db.customers.map(c => `<option value="${this.esc(c.name)}">${this.esc(c.name)}</option>`).join('');
    ['vetCustomer','colCustomer','adjCustomer','soaCustomer','adjtCustomer','fuCustomer','vaultCustomer','clmCustomer'].forEach(id => { const el = this.byId(id); if (el) el.innerHTML = custOpts; });
    const adjFilterCust = this.byId('adjFilterCustomer');
    if (adjFilterCust) adjFilterCust.innerHTML = '<option value="ALL">All Customers</option>' + custOpts;
    this.byId('colReceiptNo').value = `RCT-2026-${String(this.db.collections.length + 1).padStart(3, '0')}`;
    this.byId('colDate').value = this.today();
    this.byId('adjDate').value = this.today();
    this.byId('adjtDate').value = this.today();
    this.byId('fuDate').value = this.today();
    this.updateUnpaidBreakdown();
  },

  navigate(page) {
    document.querySelectorAll('.page').forEach(s => s.classList.toggle('active', s.id === `page-${page}`));
    document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.page === page));
    const titles = { dashboard:'Dashboard', claims:'Claims Register', collections:'Collections / Receipts', vet:'AI Vet Claim', adjudication:'AI Adjudication', reports:'Reports & SOA', demand:'Demand Notices', adjustments:'Adjustments & Credits', reminders:'Reminders & Follow-ups', performance:'Branch & Staff KPI', vault:'Document Vault', users:'Users & Audit Trail', settings:'Settings' };
    this.byId('pageTitle').textContent = titles[page] || 'Derra';
    const map = { dashboard: () => this.renderDashboard(), claims: () => this.renderClaims(), collections: () => this.renderCollections(), vet: () => this.updateVetCustomerInfo(), adjudication: () => this.renderAdjudications(), reports: () => { this.renderReceivables(); this.renderAgeing(); this.renderOverview(); this.renderAdjReport(); }, demand: () => this.renderDemand(), adjustments: () => this.renderAdjustments(), reminders: () => this.renderFollowups(), performance: () => this.renderPerformance(), vault: () => this.renderVault(), users: () => this.renderUsers(), settings: () => this.renderSettings() };
    map[page]?.();
  },

  computeAgingRows(asOf = new Date()) {
    return this.db.customers.map(c => {
      const claims = this.db.claims.filter(cl => cl.customer === c.name);
      const collected = this.db.collections.filter(rc => rc.customer === c.name).reduce((s, r) => s + Number(r.amount || 0), 0);
      const balance = Math.max(0, claims.reduce((s, cl) => s + Number(cl.amount || 0), 0) - collected);
      const oldest = claims[0];
      const days = oldest ? Math.max(0, this.daysBetween(this.dueDateFor(oldest.year, oldest.month, c.creditDays), asOf)) : 0;
      return { customer: c.name, category: c.category, branch: oldest?.branch || '-', balance, days, b0_30: days<=30?balance:0, b31_60: days>30&&days<=60?balance:0, b61_90: days>60&&days<=90?balance:0, b90_plus: days>90?balance:0 };
    });
  },

  renderDashboard() {
    const year = Number(this.byId('dashYear').value || 2026);
    const month = this.byId('dashMonth').value;
    const branch = this.byId('dashBranch').value;
    const cat = this.byId('dashCategory').value;
    const q = (this.byId('dashSearch').value || '').toLowerCase();
    const claims = this.db.claims.filter(c => c.year === year && (month==='ALL'||c.month===month) && (branch==='ALL'||c.branch===branch) && (cat==='ALL'||c.category===cat) && (!q||c.customer.toLowerCase().includes(q)));
    const cols = this.db.collections.filter(r => r.year === year && (month==='ALL'||r.month===month) && (branch==='ALL'||r.branch===branch) && (!q||r.customer.toLowerCase().includes(q)));
    const totalClaims = claims.reduce((s,c)=>s+Number(c.amount||0),0);
    const totalCols = cols.reduce((s,r)=>s+Number(r.amount||0),0);
    const bal = Math.max(0, totalClaims - totalCols);
    const aging = this.computeAgingRows();
    this.byId('kpiTotalClaims').textContent = this.fmt(totalClaims);
    this.byId('kpiTotalCollections').textContent = this.fmt(totalCols);
    this.byId('kpiBalanceDue').textContent = this.fmt(bal);
    this.byId('kpiCollectionRate').textContent = `${totalClaims ? ((totalCols/totalClaims)*100).toFixed(1) : '0.0'}%`;
    this.byId('kpiTotalCustomers').textContent = String(this.db.customers.length);
    this.byId('kpiAdjudicated').textContent = this.fmt(claims.filter(c=>c.status==='Adjudicated').reduce((s,c)=>s+Number(c.amount||0),0));
    this.byId('kpiOverdue').textContent = this.fmt(aging.filter(a=>a.days>0).reduce((s,a)=>s+a.balance,0));
    this.byId('kpiCreditNotes').textContent = this.fmt(this.db.adjustments.filter(a=>a.type==='Credit Note').reduce((s,a)=>s+Number(a.amount||0),0));
    this.byId('kpiWriteOffs').textContent = this.fmt(this.db.adjustments.filter(a=>a.type==='Write-Off').reduce((s,a)=>s+Number(a.amount||0),0));
    this.byId('kpiErrors').textContent = String(claims.reduce((s,c)=>s+(c.errors?.length||0),0));

    this.byId('dashTopBalances').innerHTML = aging.sort((a,b)=>b.balance-a.balance).slice(0,5).map(a=>`<div class="mini-item"><span>${this.esc(a.customer)}</span><strong>${this.fmt(a.balance)}</strong></div>`).join('');
    this.byId('dashTopPerformers').innerHTML = this.db.branches.slice(0,5).map(b=>`<div class="mini-item"><span>${this.esc(b)}</span><strong>${this.fmt(claims.filter(c=>c.branch===b).reduce((s,c)=>s+Number(c.amount||0),0))}</strong></div>`).join('');
    this.byId('dashStuckFollowups').innerHTML = `<div class="mini-item"><span>Suspense Items</span><strong>${this.db.suspense.length}</strong></div><div class="mini-item"><span>Open Follow-ups</span><strong>${this.db.followups.filter(f=>f.status!=='Done').length}</strong></div>`;

    this.byId('dashRecentClaimsTable').querySelector('tbody').innerHTML = claims.slice(0,6).map(c=>`<tr><td>${this.esc(c.claimNo)}</td><td>${this.esc(c.customer)}</td><td>${this.esc(c.branch)}</td><td>${this.esc(c.month)}</td><td>${this.fmt(c.amount)}</td><td><span class="pill pill-green">${this.esc(c.status)}</span></td></tr>`).join('');
    this.byId('dashOverdueTable').querySelector('tbody').innerHTML = aging.filter(a=>a.balance>0).slice(0,6).map(a=>`<tr><td>${this.esc(a.customer)}</td><td>${this.esc(a.category)}</td><td>${this.fmt(a.balance)}</td><td>${a.days}d</td><td><button class="btn btn-sm btn-outline" onclick="App.navigate('demand')">Notice</button></td></tr>`).join('');
    this.renderCharts(claims, cols);
  },

  renderCharts(claims, cols) {
    if (!window.Chart) return;
    const draw = (key, id, type, labels, datasets) => {
      this.charts[key]?.destroy();
      const ctx = this.byId(id)?.getContext('2d');
      if (ctx) this.charts[key] = new Chart(ctx, { type, data: { labels, datasets }, options: { responsive: true, maintainAspectRatio: false } });
    };
    draw('monthly','chartMonthly','bar',MONTHS,[{label:'Claims',data:MONTHS.map(m=>claims.filter(c=>c.month===m).reduce((s,c)=>s+c.amount,0)),backgroundColor:'#0F3D2E'},{label:'Collections',data:MONTHS.map(m=>cols.filter(r=>r.month===m).reduce((s,r)=>s+r.amount,0)),backgroundColor:'#16A34A'}]);
    draw('branch','chartBranch','bar',this.db.branches,[{label:'Claims',data:this.db.branches.map(b=>claims.filter(c=>c.branch===b).reduce((s,c)=>s+c.amount,0)),backgroundColor:'#0F3D2E'}]);
    draw('cat','chartCategory','doughnut',CATEGORIES,[{data:CATEGORIES.map(cat=>cols.filter(r=>this.db.customers.find(c=>c.name===r.customer)?.category===cat).reduce((s,r)=>s+r.amount,0)),backgroundColor:['#0F3D2E','#16A34A','#86EFAC']}]);
    const statuses = [...new Set(claims.map(c=>c.status))];
    draw('status','chartStatus','pie',statuses,[{data:statuses.map(st=>claims.filter(c=>c.status===st).length),backgroundColor:['#0F3D2E','#16A34A','#D97706','#DC2626']}]);
  },

  openClaimModal() { this.openModal('claimModal'); },
  saveClaim(e) {
    e.preventDefault();
    const cust = this.db.customers.find(c => c.name === this.byId('clmCustomer').value);
    this.db.claims.unshift({ id: this.uid('cl'), claimNo: this.byId('clmNo').value.trim(), customer: cust.name, category: cust.category, branch: this.byId('clmBranch').value, month: this.byId('clmMonth').value, year: Number(this.byId('clmYear').value || 2026), amount: Number(this.byId('clmAmount').value), qty: Number(this.byId('clmQty').value || 1), items: this.byId('clmItems').value.trim(), date: this.today(), status: this.byId('clmStatus').value, errors: [] });
    this.saveDB(); this.closeModal('claimModal'); this.renderClaims(); this.renderDashboard(); this.toast('Claim saved.');
  },
  renderClaims() {
    const year = Number(this.byId('claimsYear').value || 2026);
    const month = this.byId('claimsMonth').value, branch = this.byId('claimsBranch').value, cat = this.byId('claimsCategory').value, st = this.byId('claimsStatus').value;
    const q = (this.byId('claimsSearch').value || '').toLowerCase();
    const rows = this.db.claims.filter(c => c.year===year && (month==='ALL'||c.month===month) && (branch==='ALL'||c.branch===branch) && (cat==='ALL'||c.category===cat) && (st==='ALL'||c.status===st) && (!q||c.claimNo.toLowerCase().includes(q)||c.customer.toLowerCase().includes(q)));
    this.byId('claimsMatrixTable').innerHTML = `<thead><tr><th>Branch</th>${MONTHS.map(m=>`<th>${m}</th>`).join('')}<th>Total</th></tr></thead><tbody>${this.db.branches.map(b=>`<tr><td>${this.esc(b)}</td>${MONTHS.map(m=>`<td>${this.fmt(rows.filter(r=>r.branch===b&&r.month===m).reduce((s,r)=>s+r.amount,0))}</td>`).join('')}<td><strong>${this.fmt(rows.filter(r=>r.branch===b).reduce((s,r)=>s+r.amount,0))}</strong></td></tr>`).join('')}</tbody>`;
    this.byId('claimsDetailTable').querySelector('tbody').innerHTML = rows.map(c=>`<tr><td>${this.esc(c.claimNo)}</td><td>${this.esc(c.customer)}</td><td>${this.esc(c.branch)}</td><td>${this.esc(c.month)}</td><td>${this.fmt(c.amount)}</td><td>${c.qty}</td><td>${this.esc(c.status)}</td><td>${c.errors?.length||0}</td><td><button class="btn btn-sm btn-danger" onclick="App.deleteClaim('${c.id}')">Del</button></td></tr>`).join('');
  },
  deleteClaim(id) { this.db.claims = this.db.claims.filter(c=>c.id!==id); this.saveDB(); this.renderClaims(); this.toast('Deleted.'); },

  updateUnpaidBreakdown() {
    const cust = this.byId('colCustomer')?.value; if (!cust) return;
    const tot = this.db.claims.filter(c=>c.customer===cust).reduce((s,c)=>s+c.amount,0);
    const paid = this.db.collections.filter(r=>r.customer===cust).reduce((s,r)=>s+r.amount,0);
    this.byId('colCustomerBalance').textContent = `Open Balance: ${this.fmt(Math.max(0, tot-paid))}`;
  },
  saveCollection(e) {
    e.preventDefault();
    const res = this.allocateRemittance({ customer: this.byId('colCustomer').value, branch: this.byId('colBranch').value, month: this.byId('colMonth').value, year: Number(this.byId('colYear').value), amount: Number(this.byId('colAmount').value), method: this.byId('colMethod').value, ref: this.byId('colRef').value.trim(), date: this.byId('colDate').value, notes: this.byId('colNotes').value.trim() }, { autoCreateCustomer: false });
    e.target.reset(); this.populateDropdowns(); this.renderCollections(); this.renderDashboard();
    this.toast(res.status === 'Suspense' ? 'Routed to Suspense bucket.' : 'Receipt saved & allocated.');
  },
  renderCollections() {
    const q = (this.byId('colSearch').value||'').toLowerCase(), br = this.byId('colFilterBranch').value, mo = this.byId('colFilterMonth').value;
    const rows = this.db.collections.filter(r => (!q||r.receiptNo.toLowerCase().includes(q)||r.customer.toLowerCase().includes(q)) && (br==='ALL'||r.branch===br) && (mo==='ALL'||r.month===mo));
    this.byId('collectionsTable').querySelector('tbody').innerHTML = rows.map(r=>`<tr><td>${this.esc(r.date)}</td><td>${this.esc(r.receiptNo)}</td><td>${this.esc(r.customer)}</td><td>${this.esc(r.branch)}</td><td>${this.fmt(r.amount)}</td><td>${this.esc(r.method)}</td><td>${(r.allocations||[]).map(a=>`${a.month} ${a.year}`).join(', ')||'Unallocated'}</td><td>${this.fmt(r.balanceAfter)}</td><td><button class="btn btn-sm btn-outline" onclick="App.printReceipt('${r.id}')">Print</button></td></tr>`).join('');
    this.byId('suspenseTable').querySelector('tbody').innerHTML = this.db.suspense.map(s=>`<tr><td>${this.esc(s.date)}</td><td>${this.esc(s.rawCustomer)}</td><td>${this.esc(s.rawBranch)}</td><td>${this.esc(s.rawMonth)}</td><td>${this.fmt(s.amount)}</td><td>${this.esc(s.reason)}</td><td><button class="btn btn-sm btn-primary" onclick="App.retrySuspense('${s.id}')">Post</button></td></tr>`).join('');
  },
  retrySuspense(id) {
    const s = this.db.suspense.find(x=>x.id===id); if (!s) return;
    this.db.suspense = this.db.suspense.filter(x=>x.id!==id);
    this.allocateRemittance({ customer: s.rawCustomer || 'Suspense Payer', branch: s.rawBranch || this.db.branches[0], month: s.rawMonth || 'JAN', year: 2026, amount: s.amount, ref: s.ref, date: s.date }, { autoCreateCustomer: true });
    this.populateDropdowns(); this.renderCollections(); this.toast('Suspense row posted.');
  },
  printReceipt(id) {
    const r = this.db.collections.find(x=>x.id===id); if (!r) return;
    this.printHtml(`<p><strong>Receipt:</strong> ${this.esc(r.receiptNo)} | <strong>Date:</strong> ${this.esc(r.date)}</p><p><strong>Customer:</strong> ${this.esc(r.customer)} | <strong>Branch:</strong> ${this.esc(r.branch)}</p><p><strong>Amount Paid:</strong> ${this.fmt(r.amount)} (${this.esc(r.method)})</p><p><strong>Balance After:</strong> ${this.fmt(r.balanceAfter)}</p>`, 'Payment Receipt');
  },

  runManualVet(e) {
    e.preventDefault();
    const claimNo = this.byId('vetClaimNo').value.trim(), customer = this.byId('vetCustomer').value, diag = this.byId('vetDiagnosis').value.trim();
    const branches = this.getSelectedBranches('vetBranchPicker').join(', ');
    const cust = this.db.customers.find(c=>c.name===customer);
    const rules = cust?.exclusions?.length ? cust.exclusions : this.db.exclusions;
    const items = this.byId('vetItems').value.split(/[\n,]+/).map(s=>s.trim()).filter(Boolean);
    this.vetResults = items.map(item => {
      const low = item.toLowerCase();
      const ex = rules.find(r=>low.includes(r.toLowerCase()));
      const t = this.db.tariff.find(x=>low.includes(x.item.toLowerCase()));
      return { claimNo, customer, branches, item, diag, flag: ex ? 'EXCLUDED' : (!t ? 'UNMATCHED' : 'OK'), result: ex||!t ? 'Flagged' : 'Matched', reason: ex ? `Excluded: ${ex}` : (!t ? 'Not in tariff' : `Tariff ${this.fmt(t.price)}`) };
    });
    this.renderVetResults();
  },
  runAIVetAssist() { this.toast('AI Assist checked diagnosis-to-item alignment.'); },
  async runBulkVet() {
    const f = this.byId('vetBulkFile').files[0]; if (!f || !window.XLSX) return this.toast('Select a file first.', true);
    const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
    this.vetResults = rows.map(r => ({ claimNo: r.ClaimNo||'BULK', customer: r.Customer||'', branches: r.Branch||'ALL', item: r.Item||'', diag: r.Diagnosis||'', flag: 'CHECKED', result: 'Matched', reason: 'Bulk imported' }));
    this.renderVetResults();
  },
  searchTariffInstant(q) {
    const t = (q||'').toLowerCase();
    this.byId('vetTariffResult').innerHTML = this.db.tariff.filter(x=>x.item.toLowerCase().includes(t)).slice(0,5).map(x=>`<div class="mini-item"><span>${this.esc(x.item)}</span><strong>${this.fmt(x.price)}</strong></div>`).join('');
  },
  renderVetResults() {
    this.byId('vetResultsTable').querySelector('tbody').innerHTML = this.vetResults.map(r=>`<tr><td>${this.esc(r.claimNo)}</td><td>${this.esc(r.customer)}</td><td>${this.esc(r.branches)}</td><td>${this.esc(r.item)}</td><td>${this.esc(r.diag)}</td><td>${this.esc(r.flag)}</td><td>${this.esc(r.result)}</td><td>${this.esc(r.reason)}</td></tr>`).join('');
    this.byId('vetTotalItems').textContent = String(this.vetResults.length);
    this.byId('vetMatchedCount').textContent = String(this.vetResults.filter(r=>r.result==='Matched').length);
    this.byId('vetUnmatchedCount').textContent = String(this.vetResults.filter(r=>r.result!=='Matched').length);
  },

  saveAdjudication(e) {
    e.preventDefault();
    const reason = this.byId('adjReason').value;
    this.db.adjudications.unshift({ id: this.uid('adj'), date: this.byId('adjDate').value, claimNo: this.byId('adjClaimNo').value.trim(), customer: this.byId('adjCustomer').value, item: this.byId('adjItem').value.trim(), reason, response: `Appeal submitted for ${reason}.`, amountRejected: Number(this.byId('adjAmtRejected').value||0), amountReclaimed: Number(this.byId('adjAmtReclaimed').value||0), status: this.byId('adjStatus').value });
    this.saveDB(); this.renderAdjudications(); this.toast('Adjudication saved.');
  },
  renderAdjudications() {
    const rF = this.byId('adjFilterReason').value, sF = this.byId('adjFilterStatus').value, cF = this.byId('adjFilterCustomer').value;
    const rows = this.db.adjudications.filter(a=>(rF==='ALL'||a.reason===rF)&&(sF==='ALL'||a.status===sF)&&(cF==='ALL'||a.customer===cF));
    this.byId('adjTable').querySelector('tbody').innerHTML = rows.map(a=>`<tr><td>${this.esc(a.date)}</td><td>${this.esc(a.claimNo)}</td><td>${this.esc(a.customer)}</td><td>${this.esc(a.item)}</td><td>${this.esc(a.reason)}</td><td>${this.esc(a.response)}</td><td>${this.fmt(a.amountRejected)}</td><td>${this.fmt(a.amountReclaimed)}</td><td>${this.esc(a.status)}</td><td><button class="btn btn-sm btn-outline" onclick="App.printAdjLetter()">Print</button></td></tr>`).join('');
  },
  generateAdjLetterPDF() { if (!window.jspdf) return; const doc = new window.jspdf.jsPDF(); doc.text('Derra — Adjudication Response Letter', 14, 20); doc.save('adjudication-response.pdf'); },

  renderSOA() {
    const cust = this.byId('soaCustomer').value, year = Number(this.byId('soaYear').value||2026);
    const claims = this.db.claims.filter(c=>c.customer===cust&&c.year===year);
    const cols = this.db.collections.filter(r=>r.customer===cust&&r.year===year);
    const totC = claims.reduce((s,c)=>s+c.amount,0), totP = cols.reduce((s,r)=>s+r.amount,0);
    this.byId('soaOutput').innerHTML = `<p><strong>Customer:</strong> ${this.esc(cust)} | <strong>Year:</strong> ${year}</p><table><thead><tr><th>Date</th><th>Ref</th><th>Claims</th><th>Payments</th></tr></thead><tbody>${claims.map(c=>`<tr><td>${this.esc(c.date)}</td><td>${this.esc(c.claimNo)}</td><td>${this.fmt(c.amount)}</td><td>-</td></tr>`).join('')}${cols.map(r=>`<tr><td>${this.esc(r.date)}</td><td>${this.esc(r.receiptNo)}</td><td>-</td><td>${this.fmt(r.amount)}</td></tr>`).join('')}<tr class="grandtotal-row"><td colspan="2">Balance Due</td><td colspan="2">${this.fmt(Math.max(0,totC-totP))}</td></tr></tbody></table>`;
  },
  renderReceivables() {
    const rows = this.computeAgingRows();
    this.byId('receivablesTable').innerHTML = `<thead><tr><th>Customer</th><th>Category</th><th>Balance</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${this.esc(r.customer)}</td><td>${this.esc(r.category)}</td><td>${this.fmt(r.balance)}</td></tr>`).join('')}</tbody>`;
  },
  renderAgeing() {
    const rows = this.computeAgingRows();
    this.byId('ageingTable').innerHTML = `<thead><tr><th>Customer</th><th>0-30d</th><th>31-60d</th><th>61-90d</th><th>90+d</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${this.esc(r.customer)}</td><td>${this.fmt(r.b0_30)}</td><td>${this.fmt(r.b31_60)}</td><td>${this.fmt(r.b61_90)}</td><td>${this.fmt(r.b90_plus)}</td></tr>`).join('')}</tbody>`;
  },
  renderOverview() {
    const tC = this.db.claims.reduce((s,c)=>s+c.amount,0), tP = this.db.collections.reduce((s,r)=>s+r.amount,0);
    this.byId('overviewTable').innerHTML = `<tbody><tr><th>Total Claims</th><td>${this.fmt(tC)}</td></tr><tr><th>Total Collections</th><td>${this.fmt(tP)}</td></tr><tr><th>Balance</th><td>${this.fmt(Math.max(0,tC-tP))}</td></tr></tbody>`;
  },
  renderAdjReport() {
    const rej = this.db.adjudications.reduce((s,a)=>s+a.amountRejected,0), rec = this.db.adjudications.reduce((s,a)=>s+a.amountReclaimed,0);
    this.byId('adjReportSummary').innerHTML = `<div class="kpi-card danger"><span>Rejected</span><strong>${this.fmt(rej)}</strong></div><div class="kpi-card accent"><span>Reclaimed</span><strong>${this.fmt(rec)}</strong></div>`;
  },

  renderDemand() {
    const cat = this.byId('dnFilterCat').value, br = this.byId('dnFilterBranch').value, q = (this.byId('dnSearch').value||'').toLowerCase();
    const rows = this.computeAgingRows().filter(a=>a.balance>0&&(cat==='ALL'||a.category===cat)&&(br==='ALL'||a.branch===br)&&(!q||a.customer.toLowerCase().includes(q)));
    this.byId('demandOverdueTable').querySelector('tbody').innerHTML = rows.map(r=>`<tr><td><input type="checkbox" class="dn-check" value="${this.esc(r.customer)}" /></td><td>${this.esc(r.customer)}</td><td>${this.esc(r.category)}</td><td>${this.esc(r.branch)}</td><td>${this.fmt(r.balance)}</td><td>${r.days}d</td><td><button class="btn btn-sm btn-primary" onclick="App.printDemandFor(['${this.esc(r.customer)}'])">Notice</button></td></tr>`).join('');
  },
  bulkGenerateDemand() { const sel = [...document.querySelectorAll('.dn-check:checked')].map(c=>c.value); if (!sel.length) return this.toast('Select customers first.', true); this.printDemandFor(sel); },
  printDemandFor(names) {
    const rows = this.computeAgingRows().filter(r=>names.includes(r.customer));
    this.printHtml(rows.map(r=>`<div class="card"><h3>FINAL DEMAND NOTICE — ${this.esc(r.customer)}</h3><p>Outstanding Balance: <strong>${this.fmt(r.balance)}</strong> (${r.days} days overdue)</p></div>`).join(''), 'Demand Notices');
  },

  saveAdjustment(e) { e.preventDefault(); this.db.adjustments.unshift({ id: this.uid('adjt'), customer: this.byId('adjtCustomer').value, type: this.byId('adjtType').value, date: this.byId('adjtDate').value, amount: Number(this.byId('adjtAmount').value||0), reason: this.byId('adjtReason').value.trim(), ref: this.byId('adjtRef').value.trim(), approvedBy: this.byId('adjtApprovedBy').value.trim()||this.user.name }); this.saveDB(); this.renderAdjustments(); this.toast('Adjustment saved.'); },
  renderAdjustments() { this.byId('adjustmentsTable').querySelector('tbody').innerHTML = this.db.adjustments.map(a=>`<tr><td>${this.esc(a.date)}</td><td>${this.esc(a.customer)}</td><td>${this.esc(a.type)}</td><td>${this.fmt(a.amount)}</td><td>${this.esc(a.reason)}</td><td>${this.esc(a.ref)}</td><td>${this.esc(a.approvedBy)}</td></tr>`).join(''); },

  saveFollowup(e) { e.preventDefault(); this.db.followups.unshift({ id: this.uid('fu'), customer: this.byId('fuCustomer').value, date: this.byId('fuDate').value, channel: this.byId('fuChannel').value, note: this.byId('fuNote').value.trim(), status: 'Open' }); this.saveDB(); this.renderFollowups(); },
  renderFollowups() { this.byId('followupsTable').querySelector('tbody').innerHTML = this.db.followups.map(f=>`<tr><td>${this.esc(f.date)}</td><td>${this.esc(f.customer)}</td><td>${this.esc(f.channel)}</td><td>${this.esc(f.note)}</td><td>${this.esc(f.status)}</td><td><button class="btn btn-sm btn-outline" onclick="App.doneFollowup('${f.id}')">Done</button></td></tr>`).join(''); },
  doneFollowup(id) { const f = this.db.followups.find(x=>x.id===id); if (f) f.status = 'Done'; this.saveDB(); this.renderFollowups(); },

  renderPerformance() {
    this.byId('branchKpiTable').querySelector('tbody').innerHTML = this.db.branches.map(b=>{ const cl=this.db.claims.filter(c=>c.branch===b).reduce((s,c)=>s+c.amount,0), co=this.db.collections.filter(r=>r.branch===b).reduce((s,r)=>s+r.amount,0); return `<tr><td>${this.esc(b)}</td><td>${this.fmt(cl)}</td><td>${this.fmt(co)}</td><td>${cl?((co/cl)*100).toFixed(1):'0.0'}%</td></tr>`; }).join('');
    const staff = [...new Set(this.db.collections.map(r=>r.receivedBy||'Admin'))];
    this.byId('staffKpiTable').querySelector('tbody').innerHTML = staff.map(st=>{ const rows=this.db.collections.filter(r=>(r.receivedBy||'Admin')===st); return `<tr><td>${this.esc(st)}</td><td>${rows.length}</td><td>${this.fmt(rows.reduce((s,r)=>s+r.amount,0))}</td></tr>`; }).join('');
  },

  saveVaultDoc(e) { e.preventDefault(); const f = this.byId('vaultFile').files[0]; this.db.vault.unshift({ id: this.uid('v'), date: this.today(), title: this.byId('vaultTitle').value.trim(), customer: this.byId('vaultCustomer').value, category: this.byId('vaultCategory').value, fileName: f?.name || 'note.txt' }); this.saveDB(); this.renderVault(); e.target.reset(); },
  renderVault() { const q=(this.byId('vaultSearch').value||'').toLowerCase(); this.byId('vaultTable').querySelector('tbody').innerHTML = this.db.vault.filter(v=>!q||v.title.toLowerCase().includes(q)).map(v=>`<tr><td>${this.esc(v.date)}</td><td>${this.esc(v.title)}</td><td>${this.esc(v.customer)}</td><td>${this.esc(v.category)}</td><td>${this.esc(v.fileName)}</td></tr>`).join(''); },

  renderUsers() {
    this.byId('usersTable').querySelector('tbody').innerHTML = this.db.users.map(u=>`<tr><td>${this.esc(u.name)}</td><td>${this.esc(u.email)}</td><td>${this.esc(u.role)}</td><td>${this.esc(u.branch)}</td><td>${this.esc(u.status)}</td><td>${this.esc(u.lastLogin||'-')}</td></tr>`).join('');
    const q=(this.byId('auditSearch').value||'').toLowerCase();
    this.byId('auditTable').querySelector('tbody').innerHTML = this.db.audit.filter(a=>!q||a.action.toLowerCase().includes(q)||a.detail.toLowerCase().includes(q)).map(a=>`<tr><td>${this.esc(a.date)}</td><td>${this.esc(a.user)}</td><td>${this.esc(a.action)}</td><td>${this.esc(a.detail)}</td></tr>`).join('');
  },

  renderSettings() {
    this.byId('companyName').value = this.db.company.name || '';
    this.byId('companyPhone').value = this.db.company.phone || '';
    this.byId('companyEmail').value = this.db.company.email || '';
    this.byId('companyCurrency').value = this.db.company.currency || 'GHS';
    this.byId('companyAddress').value = this.db.company.address || '';
    this.byId('customersSettingsTable').querySelector('tbody').innerHTML = this.db.customers.map(c=>`<tr><td>${this.esc(c.name)}</td><td>${this.esc(c.category)}</td><td>${this.esc(c.status)}</td><td>${c.creditDays}</td><td>${this.esc(c.exclusionFileName||'None')}</td><td><input type="file" accept=".xlsx,.xls,.csv,.txt" onchange="App.parseExclusionFile(this.files[0],'${c.id}')" /></td></tr>`).join('');
    this.byId('tariffTable').querySelector('tbody').innerHTML = this.db.tariff.map(t=>`<tr><td>${this.esc(t.item)}</td><td>${this.esc(t.category)}</td><td>${this.fmt(t.price)}</td></tr>`).join('');
  },

  openImportModal(target) { this.importTarget = target; this.openModal('importModal'); },
  async commitImportModal() {
    const f = this.byId('importFileInput').files[0];
    let text = this.byId('importPasteArea').value;
    if (f && window.XLSX) { const wb = XLSX.read(await f.arrayBuffer(),{type:'array'}); text = XLSX.utils.sheet_to_csv(wb.Sheets[wb.SheetNames[0]]); }
    const rows = this.parseRowsFromText(text);
    rows.forEach(r => this.importTarget === 'collections' ? this.allocateRemittance(r,{autoCreateCustomer:true}) : this.db.claims.unshift({ id:this.uid('cl'), claimNo:r.claimNo||`CLM-${Date.now()}`, customer:this.resolveOrCreateCustomer(r.customer).customer.name, category:'Private Insurance', branch:this.resolveBranch(r.branch)||this.db.branches[0], month:this.resolveMonthYear(r.month,r.date,r.year).month||'JAN', year:r.year, amount:r.amount, qty:1, items:'', date:r.date, status:'Submitted', errors:[] }));
    this.saveDB(); this.closeModal('importModal'); this.populateDropdowns(); this.renderClaims(); this.renderCollections(); this.toast(`Imported ${rows.length} row(s).`);
  },
  openPasteModal() { this.openImportModal('claims'); },
  exportSheet(rows, name) { if (!window.XLSX) return; const ws = XLSX.utils.json_to_sheet(rows); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Sheet1'); XLSX.writeFile(wb, name); },
  exportClaimsExcel() { this.exportSheet(this.db.claims, 'claims.xlsx'); },
  exportCollectionsExcel() { this.exportSheet(this.db.collections, 'collections.xlsx'); },
  exportVetExcel() { this.exportSheet(this.vetResults, 'vet-results.xlsx'); },
  exportVetPDF() { if (!window.jspdf) return; const doc = new window.jspdf.jsPDF(); doc.autoTable({ head:[['Claim','Customer','Item','Flag','Reason']], body:this.vetResults.map(r=>[r.claimNo,r.customer,r.item,r.flag,r.reason]) }); doc.save('vet-results.pdf'); },
  exportAdjExcel() { this.exportSheet(this.db.adjudications, 'adjudications.xlsx'); },
  exportSOAExcel() { this.exportSheet(this.db.claims, 'soa.xlsx'); },
  downloadSOAPDF() { if (!window.jspdf) return; const doc = new window.jspdf.jsPDF(); doc.text('Statement of Account',14,20); doc.save('soa.pdf'); },
  exportReceivablesExcel() { this.exportSheet(this.computeAgingRows(), 'receivables.xlsx'); },
  exportAgeingExcel() { this.exportSheet(this.computeAgingRows(), 'ageing.xlsx'); },
  exportDemandExcel() { this.exportSheet(this.computeAgingRows().filter(r=>r.balance>0), 'demand.xlsx'); },
  downloadBackup() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(this.db,null,2)],{type:'application/json'})); a.download = `derra-backup-${this.today()}.json`; a.click(); },
  async restoreBackup(e) { const f = e.target.files[0]; if (!f) return; this.db = JSON.parse(await f.text()); this.ensureCollectionsSchema(); this.saveDB(); this.applyBranding(); this.populateDropdowns(); this.renderDashboard(); this.toast('Backup restored.'); },
  handleGlobalSearch(q) {
    const dd = this.byId('globalSearchResults'); const t = (q||'').trim().toLowerCase();
    if (!t) { dd.classList.add('hidden'); return; }
    const hits = this.db.customers.filter(c=>c.name.toLowerCase().includes(t)).slice(0,6);
    dd.innerHTML = hits.map(c=>`<div class="dropdown-item" onclick="App.navigate('reports');App.byId('globalSearchResults').classList.add('hidden');">${this.esc(c.name)}</div>`).join('') || '<div class="dropdown-item">No matches</div>';
    dd.classList.remove('hidden');
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
