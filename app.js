/* ============================================================================
 * Derra® Claims Book — Offline-First + Live Supabase Tables Edition
 * Vanilla JS + localStorage + Supabase REST/Auth + SheetJS + Chart.js + jsPDF
 * ============================================================================ */

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const CATEGORIES = ['NHIS','Private Insurance','Corporate'];
const STORAGE_KEY = 'derra_claims_book_v1';

const App = {
  db: null,
  user: null,
  charts: {},
  vetResults: [],

  init() {
    this.registerPWA();
    this.loadDB();
    this.bindEvents();
    const savedUser = sessionStorage.getItem('derra_session_user');
    if (savedUser) {
      this.user = JSON.parse(savedUser);
      this.enterApp();
    }
  },

  registerPWA() {
    try {
      const manifest = {
        name: 'Derra® Claims Book',
        short_name: 'DerraClaims',
        start_url: '.',
        display: 'standalone',
        background_color: '#ECFDF5',
        theme_color: '#0F3D2E'
      };
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(manifest));
      document.head.appendChild(link);
    } catch (e) {}
  },

  defaultDB() {
    return {
      company: {
        name: 'Derra® Health Services',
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
        letterhead: ''
      },
      ai: { provider: 'offline', model: 'gpt-4o-mini', apiKey: '' },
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
        { id: 'c1', name: 'NHIS Ashaiman', category: 'NHIS', contact: 'Claims Officer', phone: '0241111111', email: 'nhis@gov.gh', address: 'Ashaiman', creditDays: 60, creditLimit: 200000, status: 'Active' },
        { id: 'c2', name: 'Acacia Health Insurance', category: 'Private Insurance', contact: 'Mrs. Mensah', phone: '0242222222', email: 'claims@acacia.gh', address: 'Accra', creditDays: 30, creditLimit: 100000, status: 'Active' },
        { id: 'c3', name: 'Apex Health Insurance', category: 'Private Insurance', contact: 'Mr. Boateng', phone: '0243333333', email: 'claims@apex.gh', address: 'Tema', creditDays: 30, creditLimit: 80000, status: 'Active' },
        { id: 'c4', name: 'GHAPOHA Corporate', category: 'Corporate', contact: 'HR Dept', phone: '0244444444', email: 'hr@ghapoha.gh', address: 'Tema Port', creditDays: 30, creditLimit: 120000, status: 'Active' }
      ],
      claims: [
        { id: 'cl1', claimNo: 'CLM-2026-001', customer: 'NHIS Ashaiman', category: 'NHIS', branch: 'ASHAIMAN', month: 'JAN', year: 2026, amount: 18500, qty: 120, type: 'OPD', diagnosis: 'Malaria', items: 'Consultation, Paracetamol 500mg', date: '2026-01-15', status: 'Submitted', errors: [], history: [{date:'2026-01-15', status:'Submitted', by:'Admin', note:'Initial entry'}] },
        { id: 'cl2', claimNo: 'CLM-2026-002', customer: 'Acacia Health Insurance', category: 'Private Insurance', branch: 'TEMA', month: 'FEB', year: 2026, amount: 12400, qty: 45, type: 'OPD', diagnosis: 'Hypertension', items: 'Consultation, Full Blood Count (FBC)', date: '2026-02-12', status: 'Adjudicated', errors: [], history: [{date:'2026-02-12', status:'Submitted', by:'Admin', note:'Initial entry'}] },
        { id: 'cl3', claimNo: 'CLM-2026-003', customer: 'GHAPOHA Corporate', category: 'Corporate', branch: 'MEDICAL MALL', month: 'MAR', year: 2026, amount: 9800, qty: 30, type: 'IPD', diagnosis: 'Checkup', items: 'Consultation', date: '2026-03-10', status: 'Queried', errors: [], history: [{date:'2026-03-10', status:'Queried', by:'Admin', note:'Pending docs'}] }
      ],
      collections: [
        { id: 'rc1', receiptNo: 'RCT-2026-001', customer: 'NHIS Ashaiman', branch: 'ASHAIMAN', month: 'JAN', year: 2026, amount: 8500, method: 'Bank Transfer', ref: 'BNK-001', date: '2026-02-20', receivedBy: 'Admin', notes: 'Part payment', allocations: [{ month:'JAN', year:2026, amount:8500 }], balanceAfter: 10000 }
      ],
      adjustments: [],
      adjudications: [],
      demandNotices: [],
      followups: [],
      remindersDone: [],
      vault: [],
      users: [
        { id: 'u1', name: 'System Admin', email: 'admin@derra.com', password: 'admin123', role: 'Admin', branch: 'ASHAIMAN', phone: '0240000000', status: 'Active', lastLogin: '' }
      ],
      audit: []
    };
  },

  loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      this.db = raw ? { ...this.defaultDB(), ...JSON.parse(raw) } : this.defaultDB();
      if (!raw) this.saveDB();
    } catch (e) {
      this.db = this.defaultDB();
    }
  },

  saveDB() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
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

  toast(msg, isErr = false) {
    const el = document.createElement('div');
    el.className = 'toast' + (isErr ? ' error' : '');
    el.textContent = msg;
    document.getElementById('toastContainer').appendChild(el);
    setTimeout(() => el.remove(), 3400);
  },

  fmt(n) {
    const cur = (this.db && this.db.company && this.db.company.currency) || 'GHS';
    return `${cur} ${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  },

  today() { return new Date().toISOString().split('T')[0]; },
  uid(p = 'id') { return p + '_' + Math.random().toString(36).slice(2, 9); },
  monthIndex(m) { return MONTHS.indexOf(m); },
  dueDateFor(year, month, creditDays = 30) {
    const m = this.monthIndex(month);
    const d = new Date(Number(year), m >= 0 ? m : 0, 28);
    d.setDate(d.getDate() + Number(creditDays || 30));
    return d;
  },
  daysBetween(d1, d2) { return Math.floor((d2 - d1) / (1000 * 60 * 60 * 24)); },

  can(action) {
    const r = this.user ? this.user.role : 'Viewer';
    if (r === 'Admin') return true;
    if (r === 'Viewer') return action === 'view';
    if (r === 'Staff') return ['view','claims','collections','vet'].includes(action);
    if (r === 'Accountant') return !['settings','users'].includes(action);
    return false;
  },

  /* ========================================================================
   * SUPABASE AUTH & LIVE TABLE SYNC
   * ======================================================================== */
  sbHeaders() {
    const { key, accessToken } = this.db.supabase || {};
    return {
      'Content-Type': 'application/json',
      'apikey': key,
      'Authorization': `Bearer ${accessToken || key}`,
      'Prefer': 'resolution=merge-duplicates,return=representation'
    };
  },

  sbUrl(table, query = '') {
    const base = (this.db.supabase.url || '').replace(/\/+$/, '');
    return `${base}/rest/v1/${table}${query ? '?' + query : ''}`;
  },

  sbReady() {
    return Boolean(this.db.supabase && this.db.supabase.url && this.db.supabase.key && this.db.supabase.accessToken);
  },

  updateSupabaseStatus() {
    const el = document.getElementById('sbStatusText');
    if (!el) return;
    if (this.sbReady()) {
      el.textContent = `Status: Connected to Supabase as ${this.db.supabase.authEmail}`;
      el.style.color = '#16A34A';
    } else {
      el.textContent = 'Status: Not connected (running offline via localStorage)';
      el.style.color = '#64748B';
    }
  },

  async signInSupabase(url, key, email, password) {
    const base = url.replace(/\/+$/, '');
    const res = await fetch(`${base}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': key },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      throw new Error(data.error_description || data.msg || 'Supabase sign-in failed');
    }
    this.db.supabase = {
      url: base,
      key,
      accessToken: data.access_token,
      refreshToken: data.refresh_token || '',
      authEmail: email
    };
    this.saveDB();
    this.updateSupabaseStatus();
    return data;
  },

  signOutSupabase() {
    this.db.supabase = { ...this.db.supabase, accessToken: '', refreshToken: '', authEmail: '' };
    this.saveDB();
    this.updateSupabaseStatus();
    this.toast('Disconnected from Supabase.');
  },

  mapCustomerToRow(c) {
    return {
      id: c.id, name: c.name, category: c.category || 'Corporate',
      contact: c.contact || '', phone: c.phone || '', email: c.email || '',
      address: c.address || '', credit_days: Number(c.creditDays || 30),
      credit_limit: Number(c.creditLimit || 50000), status: c.status || 'Active',
      updated_at: new Date().toISOString()
    };
  },
  mapRowToCustomer(r) {
    return {
      id: r.id, name: r.name, category: r.category, contact: r.contact,
      phone: r.phone, email: r.email, address: r.address,
      creditDays: Number(r.credit_days ?? 30), creditLimit: Number(r.credit_limit ?? 50000),
      status: r.status || 'Active'
    };
  },

  mapClaimToRow(c) {
    return {
      id: c.id, claim_no: c.claimNo, customer: c.customer, category: c.category || 'Corporate',
      branch: c.branch, month: c.month, year: Number(c.year || 2026),
      amount: Number(c.amount || 0), qty: Number(c.qty || 1), claim_type: c.type || 'OPD',
      diagnosis: c.diagnosis || '', items: c.items || '', date_submitted: c.date || '',
      status: c.status || 'Submitted', errors: c.errors || [], history: c.history || [],
      updated_at: new Date().toISOString()
    };
  },
  mapRowToClaim(r) {
    return {
      id: r.id, claimNo: r.claim_no, customer: r.customer, category: r.category,
      branch: r.branch, month: r.month, year: Number(r.year), amount: Number(r.amount),
      qty: Number(r.qty), type: r.claim_type, diagnosis: r.diagnosis, items: r.items,
      date: r.date_submitted, status: r.status, errors: r.errors || [], history: r.history || []
    };
  },

  mapCollectionToRow(rc) {
    return {
      id: rc.id, receipt_no: rc.receiptNo, customer: rc.customer, branch: rc.branch,
      month: rc.month, year: Number(rc.year || 2026), amount: Number(rc.amount || 0),
      method: rc.method || 'Bank Transfer', reference: rc.ref || '',
      date_received: rc.date, received_by: rc.receivedBy || '', notes: rc.notes || '',
      allocations: rc.allocations || [], balance_after: Number(rc.balanceAfter || 0),
      updated_at: new Date().toISOString()
    };
  },
  mapRowToCollection(r) {
    return {
      id: r.id, receiptNo: r.receipt_no, customer: r.customer, branch: r.branch,
      month: r.month, year: Number(r.year), amount: Number(r.amount), method: r.method,
      ref: r.reference, date: r.date_received, receivedBy: r.received_by,
      notes: r.notes, allocations: r.allocations || [], balanceAfter: Number(r.balance_after)
    };
  },

  mapAdjustmentToRow(a) {
    return {
      id: a.id, customer: a.customer, adj_type: a.type, adj_date: a.date,
      amount: Number(a.amount || 0), reason: a.reason, reference: a.ref || '',
      approved_by: a.approvedBy || '', notes: a.notes || '',
      updated_at: new Date().toISOString()
    };
  },
  mapRowToAdjustment(r) {
    return {
      id: r.id, customer: r.customer, type: r.adj_type, date: r.adj_date,
      amount: Number(r.amount), reason: r.reason, ref: r.reference,
      approvedBy: r.approved_by, notes: r.notes
    };
  },

  async upsertRow(table, row) {
    if (!this.sbReady()) return;
    const res = await fetch(this.sbUrl(table, 'on_conflict=id'), {
      method: 'POST', headers: this.sbHeaders(), body: JSON.stringify([row])
    });
    if (!res.ok) throw new Error(`${table} sync failed (HTTP ${res.status})`);
  },

  async deleteRemoteRow(table, id) {
    if (!this.sbReady()) return;
    const res = await fetch(this.sbUrl(table, `id=eq.${encodeURIComponent(id)}`), {
      method: 'DELETE', headers: this.sbHeaders()
    });
    if (!res.ok) throw new Error(`${table} delete failed (HTTP ${res.status})`);
  },

  async pullLiveTables() {
    if (!this.sbReady()) return this.toast('Connect & sign in to Supabase in Settings first.', true);
    try {
      const [custRes, clmRes, colRes, adjRes] = await Promise.all([
        fetch(this.sbUrl('customers', 'select=*&order=name.asc'), { headers: this.sbHeaders() }),
        fetch(this.sbUrl('claims', 'select=*&order=date_submitted.desc'), { headers: this.sbHeaders() }),
        fetch(this.sbUrl('collections', 'select=*&order=date_received.desc'), { headers: this.sbHeaders() }),
        fetch(this.sbUrl('adjustments', 'select=*&order=adj_date.desc'), { headers: this.sbHeaders() })
      ]);
      if (!custRes.ok || !clmRes.ok || !colRes.ok || !adjRes.ok) {
        throw new Error('Could not read Supabase tables. Check auth token & RLS policies.');
      }
      const [custRows, clmRows, colRows, adjRows] = await Promise.all([
        custRes.json(), clmRes.json(), colRes.json(), adjRes.json()
      ]);
      this.db.customers = custRows.map(r => this.mapRowToCustomer(r));
      this.db.claims = clmRows.map(r => this.mapRowToClaim(r));
      this.db.collections = colRows.map(r => this.mapRowToCollection(r));
      this.db.adjustments = adjRows.map(r => this.mapRowToAdjustment(r));
      this.saveDB();
      this.populateDropdowns();
      const activePage = document.querySelector('.nav-link.active')?.dataset.page || 'dashboard';
      this.renderPage(activePage);
      this.toast('Pulled latest live data from Supabase.');
    } catch (err) {
      this.toast(err.message, true);
    }
  },

  async pushAllLiveTables() {
    if (!this.sbReady()) return this.toast('Connect & sign in to Supabase in Settings first.', true);
    try {
      await Promise.all([
        this.db.customers.length ? fetch(this.sbUrl('customers', 'on_conflict=id'), {
          method: 'POST', headers: this.sbHeaders(),
          body: JSON.stringify(this.db.customers.map(c => this.mapCustomerToRow(c)))
        }) : Promise.resolve(),
        this.db.claims.length ? fetch(this.sbUrl('claims', 'on_conflict=id'), {
          method: 'POST', headers: this.sbHeaders(),
          body: JSON.stringify(this.db.claims.map(c => this.mapClaimToRow(c)))
        }) : Promise.resolve(),
        this.db.collections.length ? fetch(this.sbUrl('collections', 'on_conflict=id'), {
          method: 'POST', headers: this.sbHeaders(),
          body: JSON.stringify(this.db.collections.map(c => this.mapCollectionToRow(c)))
        }) : Promise.resolve(),
        this.db.adjustments.length ? fetch(this.sbUrl('adjustments', 'on_conflict=id'), {
          method: 'POST', headers: this.sbHeaders(),
          body: JSON.stringify(this.db.adjustments.map(a => this.mapAdjustmentToRow(a)))
        }) : Promise.resolve()
      ]);
      this.toast('Pushed all local rows to Supabase tables.');
    } catch (err) {
      this.toast(err.message, true);
    }
  },

  /* ========================================================================
   * EVENTS & NAVIGATION
   * ======================================================================== */
  bindEvents() {
    document.getElementById('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const pass = document.getElementById('loginPassword').value;
      const u = this.db.users.find(x => x.email.toLowerCase() === email && x.password === pass && x.status === 'Active');
      if (!u) {
        const err = document.getElementById('loginError');
        err.textContent = 'Invalid email, password, or inactive account.';
        err.classList.remove('hidden');
        return;
      }
      u.lastLogin = new Date().toLocaleString();
      this.user = u;
      sessionStorage.setItem('derra_session_user', JSON.stringify(u));
      this.log('Login', `${u.email} logged in`);
      this.enterApp();
    });

    document.getElementById('logoutBtn').addEventListener('click', () => {
      sessionStorage.removeItem('derra_session_user');
      location.reload();
    });

    document.querySelectorAll('.nav-link').forEach(a => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigate(a.dataset.page);
        document.getElementById('sidebar').classList.remove('open');
      });
    });

    document.getElementById('menuToggleBtn').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
    document.getElementById('sidebarCloseBtn').addEventListener('click', () => document.getElementById('sidebar').classList.remove('open'));

    document.querySelectorAll('.tabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const parent = btn.closest('section');
        parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        parent.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        parent.querySelector('#' + btn.dataset.tab).classList.add('active');
      });
    });

    document.getElementById('globalSearchInput').addEventListener('input', (e) => this.handleGlobalSearch(e.target.value));
    document.getElementById('notifBtn').addEventListener('click', () => this.toggleNotifications());

    ['dashYear','dashMonth','dashBranch','dashCategory','dashSearch'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => this.renderDashboard());
      document.getElementById(id).addEventListener('input', () => this.renderDashboard());
    });
    ['claimsYear','claimsMonth','claimsBranch','claimsCategory','claimsStatus','claimsSearch'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => this.renderClaims());
      document.getElementById(id).addEventListener('input', () => this.renderClaims());
    });

    document.getElementById('colCustomer').addEventListener('change', () => this.updateUnpaidBreakdown());
    document.getElementById('colAllocMode').addEventListener('change', () => this.updateUnpaidBreakdown());
    document.getElementById('collectionForm').addEventListener('submit', (e) => this.saveCollection(e));
    ['colSearch','colFilterBranch','colFilterMonth'].forEach(id => document.getElementById(id).addEventListener('input', () => this.renderCollections()));

    document.getElementById('vetManualForm').addEventListener('submit', (e) => this.runManualVet(e));
    document.getElementById('vetTariffSearch').addEventListener('input', (e) => this.searchTariffInstant(e.target.value));

    document.getElementById('adjForm').addEventListener('submit', (e) => this.saveAdjudication(e));
    ['adjFilterReason','adjFilterStatus','adjFilterCustomer'].forEach(id => document.getElementById(id).addEventListener('change', () => this.renderAdjudications()));

    document.getElementById('adjtForm').addEventListener('submit', (e) => this.saveAdjustment(e));
    document.getElementById('followupForm').addEventListener('submit', (e) => this.saveFollowup(e));

    ['dnFilterCat','dnFilterBranch','dnFilterDays','dnSearch'].forEach(id => document.getElementById(id).addEventListener('input', () => this.renderDemand()));
    document.getElementById('dnSelectAll').addEventListener('change', (e) => {
      document.querySelectorAll('.dn-check').forEach(c => c.checked = e.target.checked);
    });

    ['recYear','recBranch','recCategory'].forEach(id => document.getElementById(id).addEventListener('change', () => this.renderReceivables()));

    document.getElementById('vaultForm').addEventListener('submit', (e) => this.saveVaultDoc(e));
    document.getElementById('vaultSearch').addEventListener('input', () => this.renderVault());
    document.getElementById('auditSearch').addEventListener('input', () => this.renderUsers());

    document.getElementById('companyForm').addEventListener('submit', (e) => this.saveCompany(e));
    document.getElementById('aiSettingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.db.ai = {
        provider: document.getElementById('aiProvider').value,
        model: document.getElementById('aiModel').value,
        apiKey: document.getElementById('aiApiKey').value
      };
      this.saveDB();
      this.toast('AI settings saved.');
    });
    document.getElementById('tariffForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.db.tariff.push({
        id: this.uid('t'),
        item: document.getElementById('tariffItem').value.trim(),
        price: Number(document.getElementById('tariffPrice').value),
        category: document.getElementById('tariffCat').value.trim() || 'General'
      });
      e.target.reset();
      this.saveDB();
      this.renderSettings();
      this.toast('Tariff item added.');
    });
    document.getElementById('restoreFile').addEventListener('change', (e) => this.restoreBackup(e));
    document.getElementById('supabaseForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const url = document.getElementById('sbUrl').value.trim();
      const key = document.getElementById('sbKey').value.trim();
      const email = document.getElementById('sbEmail').value.trim();
      const pass = document.getElementById('sbPass').value;
      try {
        await this.signInSupabase(url, key, email, pass);
        this.toast(`Connected to Supabase as ${email}`);
      } catch (err) {
        this.toast(err.message, true);
      }
    });
  },

  enterApp() {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');
    document.getElementById('sidebarUserName').textContent = this.user.name;
    document.getElementById('sidebarUserRole').textContent = this.user.role;
    document.getElementById('sidebarUserAvatar').textContent = this.user.name.charAt(0).toUpperCase();
    document.getElementById('topbarUserRoleBadge').textContent = this.user.role;
    document.getElementById('sidebarCompanyName').textContent = this.db.company.name;
    this.populateDropdowns();
    this.setDefaultDates();
    this.updateNotifications();
    this.updateSupabaseStatus();
    this.navigate('dashboard');
  },

  setDefaultDates() {
    const t = this.today();
    ['colDate','adjDate','adjtDate','fuDate'].forEach(id => { const el = document.getElementById(id); if (el) el.value = t; });
    document.getElementById('colReceivedBy').value = this.user.name;
    document.getElementById('colReceiptNo').value = `RCT-${new Date().getFullYear()}-${String(this.db.collections.length + 1).padStart(3,'0')}`;
  },

  populateDropdowns() {
    const brOpts = `<option value="ALL">All Branches</option>` + this.db.branches.map(b => `<option value="${b}">${b}</option>`).join('');
    const brPlain = this.db.branches.map(b => `<option value="${b}">${b}</option>`).join('');
    ['dashBranch','claimsBranch','colFilterBranch','recBranch','dnFilterBranch'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = brOpts; });
    ['colBranch','vetBranch'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = brPlain; });

    const mOpts = MONTHS.map(m => `<option value="${m}">${m}</option>`).join('');
    ['colMonth','soaFrom','soaTo'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = mOpts; });
    if (document.getElementById('soaTo')) document.getElementById('soaTo').value = 'DEC';
    document.getElementById('colFilterMonth').innerHTML = `<option value="ALL">All Months</option>` + mOpts;

    const sortedCust = [...this.db.customers].sort((a,b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) || a.name.localeCompare(b.name));
    const cOpts = sortedCust.map(c => `<option value="${c.name}">${c.name} (${c.category})</option>`).join('');
    ['colCustomer','vetCustomer','adjCustomer','soaCustomer','adjtCustomer','fuCustomer','vaultCustomer'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = cOpts; });
    document.getElementById('adjFilterCustomer').innerHTML = `<option value="ALL">All Customers</option>` + cOpts;
  },

  navigate(page) {
    if (['settings','users'].includes(page) && !this.can(page)) {
      this.toast('Access denied for role: ' + this.user.role, true);
      return;
    }
    document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.page === page));
    document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + page));
    const titles = {
      dashboard:'Dashboard', claims:'Claims Register', collections:'Collections / Receipts',
      vet:'AI Vet Claim', adjudication:'AI Adjudication', reports:'Reports',
      demand:'Demand Notices', adjustments:'Adjustments & Credit Notes',
      reminders:'Reminders & Follow-ups', performance:'Performance',
      vault:'Document Vault', users:'Users & Audit Trail', settings:'Settings'
    };
    document.getElementById('pageTitle').textContent = titles[page] || page;
    this.renderPage(page);
  },

  renderPage(page) {
    if (page === 'dashboard') this.renderDashboard();
    if (page === 'claims') this.renderClaims();
    if (page === 'collections') { this.updateUnpaidBreakdown(); this.renderCollections(); }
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

  customerBalance(name) {
    const claims = this.db.claims.filter(c => c.customer === name).reduce((s,c) => s + Number(c.amount||0), 0);
    const cols = this.db.collections.filter(c => c.customer === name).reduce((s,c) => s + Number(c.amount||0), 0);
    const adj = this.db.adjustments.filter(a => a.customer === name).reduce((s,a) => s + Number(a.amount||0), 0);
    return claims - cols - adj;
  },

  getOverdueCustomers() {
    const now = new Date();
    return this.db.customers.map(cust => {
      const custClaims = this.db.claims.filter(c => c.customer === cust.name);
      const totalClaims = custClaims.reduce((s,c) => s + Number(c.amount||0), 0);
      const totalCols = this.db.collections.filter(c => c.customer === cust.name).reduce((s,c) => s + Number(c.amount||0), 0);
      const totalAdj = this.db.adjustments.filter(a => a.customer === cust.name).reduce((s,a) => s + Number(a.amount||0), 0);
      const balance = totalClaims - totalCols - totalAdj;
      if (balance <= 0) return null;
      const oldest = custClaims.sort((a,b) => (a.year - b.year) || (this.monthIndex(a.month) - this.monthIndex(b.month)))[0];
      if (!oldest) return null;
      const due = this.dueDateFor(oldest.year, oldest.month, cust.creditDays || this.db.company.defaultCreditPeriod);
      const daysOverdue = this.daysBetween(due, now);
      if (daysOverdue <= 0) return null;
      return { cust, totalClaims, totalCols, balance, dueDate: due.toISOString().split('T')[0], daysOverdue };
    }).filter(Boolean).sort((a,b) => b.daysOverdue - a.daysOverdue);
  },

  renderDashboard() {
    const yr = document.getElementById('dashYear').value;
    const mo = document.getElementById('dashMonth').value;
    const br = document.getElementById('dashBranch').value;
    const cat = document.getElementById('dashCategory').value;
    const q = document.getElementById('dashSearch').value.toLowerCase();

    const claims = this.db.claims.filter(c =>
      String(c.year) === String(yr) &&
      (mo === 'ALL' || c.month === mo) &&
      (br === 'ALL' || c.branch === br) &&
      (cat === 'ALL' || c.category === cat) &&
      (!q || c.customer.toLowerCase().includes(q))
    );
    const cols = this.db.collections.filter(c =>
      String(c.year) === String(yr) &&
      (mo === 'ALL' || c.month === mo) &&
      (br === 'ALL' || c.branch === br) &&
      (!q || c.customer.toLowerCase().includes(q))
    );
    const totClaims = claims.reduce((s,c) => s + Number(c.amount||0), 0);
    const totCols = cols.reduce((s,c) => s + Number(c.amount||0), 0);
    const creditNotes = this.db.adjustments.filter(a => a.type === 'Credit Note').reduce((s,a) => s + Number(a.amount||0), 0);
    const writeOffs = this.db.adjustments.filter(a => a.type === 'Write-off').reduce((s,a) => s + Number(a.amount||0), 0);
    const bal = totClaims - totCols - creditNotes - writeOffs;
    const rate = totClaims > 0 ? ((totCols / totClaims) * 100).toFixed(1) : '0.0';
    const adjAmt = this.db.adjudications.reduce((s,a) => s + Number(a.amountRejected||0), 0);
    const overdues = this.getOverdueCustomers();
    const overdueAmt = overdues.reduce((s,o) => s + o.balance, 0);
    const errCount = this.db.claims.filter(c => c.errors && c.errors.length).length;

    document.getElementById('kpiTotalClaims').textContent = this.fmt(totClaims);
    document.getElementById('kpiTotalCollections').textContent = this.fmt(totCols);
    document.getElementById('kpiBalanceDue').textContent = this.fmt(Math.max(0, bal));
    document.getElementById('kpiCollectionRate').textContent = rate + '%';
    document.getElementById('kpiTotalCustomers').textContent = this.db.customers.length;
    document.getElementById('kpiAdjudicated').textContent = this.fmt(adjAmt);
    document.getElementById('kpiOverdue').textContent = this.fmt(overdueAmt);
    document.getElementById('kpiCreditNotes').textContent = this.fmt(creditNotes);
    document.getElementById('kpiWriteOffs').textContent = this.fmt(writeOffs);
    document.getElementById('kpiErrors').textContent = errCount;

    const topB = this.db.customers.map(c => ({ name: c.name, bal: this.customerBalance(c.name) })).filter(x => x.bal > 0).sort((a,b) => b.bal - a.bal).slice(0,5);
    document.getElementById('dashTopBalances').innerHTML = topB.length ? topB.map(x => `<div class="mini-item"><span>${x.name}</span><strong>${this.fmt(x.bal)}</strong></div>`).join('') : '<span class="helper-text">No outstanding balances</span>';

    const brTotals = this.db.branches.map(b => ({ b, amt: this.db.collections.filter(c => c.branch === b).reduce((s,c) => s+Number(c.amount),0) })).sort((a,b) => b.amt-a.amt)[0];
    document.getElementById('dashTopPerformers').innerHTML = `
      <div class="mini-item"><span>Top Branch</span><strong>${brTotals ? brTotals.b : '-'}</strong></div>
      <div class="mini-item"><span>Top Staff</span><strong>${this.user.name}</strong></div>
    `;

    const queried = this.db.claims.filter(c => c.status === 'Queried').length;
    document.getElementById('dashStuckFollowups').innerHTML = `
      <div class="mini-item"><span>Queried Claims</span><strong>${queried}</strong></div>
      <div class="mini-item"><span>Follow-ups Logged</span><strong>${this.db.followups.length}</strong></div>
    `;

    document.querySelector('#dashRecentClaimsTable tbody').innerHTML = claims.slice(0,6).map(c => `
      <tr><td>${c.claimNo}</td><td>${c.customer}</td><td>${c.branch}</td><td>${c.month}</td><td>${this.fmt(c.amount)}</td><td><span class="pill ${this.statusPill(c.status)}">${c.status}</span></td></tr>
    `).join('');

    document.querySelector('#dashOverdueTable tbody').innerHTML = overdues.slice(0,5).map(o => `
      <tr><td>${o.cust.name}</td><td>${o.cust.category}</td><td>${this.fmt(o.balance)}</td><td>${o.daysOverdue}d</td><td><button class="btn btn-danger btn-sm" onclick="App.openDemandPreview('${o.cust.name.replace(/'/g,"\\'")}')">Notice</button></td></tr>
    `).join('');

    this.drawDashboardCharts(claims, cols);
  },

  drawDashboardCharts(claims, cols) {
    Object.values(this.charts).forEach(ch => ch && ch.destroy && ch.destroy());
    const mClaims = MONTHS.map(m => claims.filter(c => c.month === m).reduce((s,c) => s+Number(c.amount),0));
    const mCols = MONTHS.map(m => cols.filter(c => c.month === m).reduce((s,c) => s+Number(c.amount),0));
    this.charts.monthly = new Chart(document.getElementById('chartMonthly'), {
      type: 'bar',
      data: { labels: MONTHS, datasets: [{ label: 'Claims', data: mClaims, backgroundColor: '#0F3D2E' }, { label: 'Collections', data: mCols, backgroundColor: '#16A34A' }] },
      options: { responsive: true, maintainAspectRatio: false }
    });

    const bClaims = this.db.branches.map(b => claims.filter(c => c.branch === b).reduce((s,c) => s+Number(c.amount),0));
    this.charts.branch = new Chart(document.getElementById('chartBranch'), {
      type: 'bar',
      data: { labels: this.db.branches, datasets: [{ label: 'Claims', data: bClaims, backgroundColor: '#16A34A' }] },
      options: { responsive: true, maintainAspectRatio: false }
    });

    const catCols = CATEGORIES.map(cat => cols.filter(c => {
      const cust = this.db.customers.find(x => x.name === c.customer);
      return cust && cust.category === cat;
    }).reduce((s,c) => s+Number(c.amount),0));
    this.charts.category = new Chart(document.getElementById('chartCategory'), {
      type: 'doughnut',
      data: { labels: CATEGORIES, datasets: [{ data: catCols, backgroundColor: ['#0F3D2E','#16A34A','#86EFAC'] }] },
      options: { responsive: true, maintainAspectRatio: false }
    });

    const statuses = ['Submitted','Vetted','Adjudicated','Queried','Partially Paid','Paid','Rejected'];
    const sCounts = statuses.map(st => claims.filter(c => c.status === st).length);
    this.charts.status = new Chart(document.getElementById('chartStatus'), {
      type: 'doughnut',
      data: { labels: statuses, datasets: [{ data: sCounts, backgroundColor: ['#0F3D2E','#16A34A','#2563EB','#D97706','#8B5CF6','#059669','#DC2626'] }] },
      options: { responsive: true, maintainAspectRatio: false }
    });
  },

  statusPill(s) {
    if (s === 'Paid' || s === 'Vetted' || s === 'Resolved') return 'pill-green';
    if (s === 'Queried' || s === 'Partially Paid' || s === 'Pending') return 'pill-yellow';
    if (s === 'Rejected') return 'pill-red';
    return 'pill-blue';
  },

  renderClaims() {
    const yr = document.getElementById('claimsYear').value;
    const mo = document.getElementById('claimsMonth').value;
    const br = document.getElementById('claimsBranch').value;
    const cat = document.getElementById('claimsCategory').value;
    const st = document.getElementById('claimsStatus').value;
    const q = document.getElementById('claimsSearch').value.toLowerCase();

    const filtered = this.db.claims.filter(c =>
      String(c.year) === String(yr) &&
      (mo === 'ALL' || c.month === mo) &&
      (br === 'ALL' || c.branch === br) &&
      (cat === 'ALL' || c.category === cat) &&
      (st === 'ALL' || c.status === st) &&
      (!q || c.customer.toLowerCase().includes(q) || c.claimNo.toLowerCase().includes(q))
    );

    let h1 = `<tr><th>Branches -</th>`;
    let h2 = `<tr><th>COMPANIES</th>`;
    this.db.branches.forEach(b => {
      h1 += `<th colspan="2" style="text-align:center;">${b}</th>`;
      h2 += `<th>SUM</th><th>QTY</th>`;
    });
    h1 += `<th colspan="2" style="text-align:center;">TOTAL</th></tr>`;
    h2 += `<th>TOTAL SUM</th><th>TOTAL QTY</th></tr>`;

    let body = '';
    const grand = this.db.branches.map(() => ({ s: 0, q: 0 }));
    CATEGORIES.forEach(g => {
      body += `<tr class="group-row"><td colspan="${this.db.branches.length*2 + 3}">${g}</td></tr>`;
      const sub = this.db.branches.map(() => ({ s: 0, q: 0 }));
      this.db.customers.filter(c => c.category === g).forEach(cu => {
        let rowS = 0, rowQ = 0;
        let tds = `<td>${cu.name}</td>`;
        this.db.branches.forEach((b, i) => {
          const match = filtered.filter(cl => cl.customer === cu.name && cl.branch === b);
          const s = match.reduce((a,x) => a + Number(x.amount||0), 0);
          const qv = match.reduce((a,x) => a + Number(x.qty||0), 0);
          sub[i].s += s; sub[i].q += qv;
          grand[i].s += s; grand[i].q += qv;
          rowS += s; rowQ += qv;
          tds += `<td>${s ? s.toLocaleString() : '-'}</td><td>${qv || '-'}</td>`;
        });
        tds += `<td><strong>${rowS.toLocaleString()}</strong></td><td><strong>${rowQ}</strong></td>`;
        body += `<tr>${tds}</tr>`;
      });
      let sT = 0, qT = 0;
      let stRow = `<td>Subtotal (${g})</td>`;
      sub.forEach(x => { sT += x.s; qT += x.q; stRow += `<td>${x.s.toLocaleString()}</td><td>${x.q}</td>`; });
      stRow += `<td>${sT.toLocaleString()}</td><td>${qT}</td>`;
      body += `<tr class="subtotal-row">${stRow}</tr>`;
    });
    let gS = 0, gQ = 0;
    let gtRow = `<td>GRAND TOTAL</td>`;
    grand.forEach(x => { gS += x.s; gQ += x.q; gtRow += `<td>${x.s.toLocaleString()}</td><td>${x.q}</td>`; });
    gtRow += `<td>${gS.toLocaleString()}</td><td>${gQ}</td>`;
    body += `<tr class="grandtotal-row">${gtRow}</tr>`;
    document.getElementById('claimsMatrixTable').innerHTML = `<thead>${h1}${h2}</thead><tbody>${body}</tbody>`;

    document.querySelector('#claimsDetailTable tbody').innerHTML = filtered.map(c => `
      <tr>
        <td>${c.claimNo}</td><td>${c.customer}</td><td>${c.branch}</td><td>${c.month} ${c.year}</td>
        <td>${this.fmt(c.amount)}</td><td>${c.qty}</td>
        <td><span class="pill ${this.statusPill(c.status)}">${c.status}</span></td>
        <td>${c.errors && c.errors.length ? `<span class="pill pill-red" title="${c.errors.join(', ')}">! ${c.errors.length}</span>` : '<span class="pill pill-green">OK</span>'}</td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="App.editClaimStatus('${c.id}')">Status</button>
          <button class="btn btn-danger btn-sm" onclick="App.deleteClaim('${c.id}')">Del</button>
        </td>
      </tr>
    `).join('');
  },

  openClaimModal() {
    const custOpts = this.db.customers.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
    const brOpts = this.db.branches.map(b => `<option value="${b}">${b}</option>`).join('');
    const mOpts = MONTHS.map(m => `<option value="${m}">${m}</option>`).join('');
    this.openModal('Register New Claim', `
      <form id="modalClaimForm" class="form-grid">
        <div class="form-group"><label>Customer *</label><select id="mcCust" required>${custOpts}</select></div>
        <div class="form-group"><label>Branch *</label><select id="mcBranch">${brOpts}</select></div>
        <div class="form-group"><label>Month *</label><select id="mcMonth">${mOpts}</select></div>
        <div class="form-group"><label>Year *</label><select id="mcYear"><option>2025</option><option selected>2026</option><option>2027</option></select></div>
        <div class="form-group"><label>Claim Number *</label><input id="mcNo" required placeholder="CLM-2026-..." /></div>
        <div class="form-group"><label>Amount *</label><input type="number" step="0.01" id="mcAmt" required /></div>
        <div class="form-group"><label>Qty *</label><input type="number" id="mcQty" value="1" required /></div>
        <div class="form-group"><label>Type</label><input id="mcType" placeholder="OPD / IPD" /></div>
        <div class="form-group"><label>Diagnosis</label><input id="mcDiag" /></div>
        <div class="form-group"><label>Date Submitted</label><input type="date" id="mcDate" value="${this.today()}" /></div>
        <div class="form-group span-2"><label>Items</label><input id="mcItems" /></div>
        <div class="span-2"><button type="submit" class="btn btn-primary">Save Claim</button></div>
      </form>
    `);
    document.getElementById('modalClaimForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const custName = document.getElementById('mcCust').value;
      const cust = this.db.customers.find(x => x.name === custName);
      const claimNo = document.getElementById('mcNo').value.trim();
      const amt = Number(document.getElementById('mcAmt').value);
      const errors = [];
      if (this.db.claims.some(x => x.customer === custName && x.claimNo === claimNo)) errors.push('Duplicate Claim No');
      if (amt <= 0) errors.push('Invalid Amount');
      const newClaim = {
        id: this.uid('cl'), claimNo, customer: custName, category: cust ? cust.category : 'Corporate',
        branch: document.getElementById('mcBranch').value, month: document.getElementById('mcMonth').value,
        year: Number(document.getElementById('mcYear').value), amount: amt, qty: Number(document.getElementById('mcQty').value),
        type: document.getElementById('mcType').value, diagnosis: document.getElementById('mcDiag').value,
        items: document.getElementById('mcItems').value, date: document.getElementById('mcDate').value,
        status: 'Submitted', errors,
        history: [{ date: this.today(), status: 'Submitted', by: this.user.name, note: 'Manual entry' }]
      };
      this.db.claims.unshift(newClaim);
      this.log('Add Claim', `${claimNo} for ${custName} (${this.fmt(amt)})`);
      this.upsertRow('claims', this.mapClaimToRow(newClaim)).catch(err => this.toast(err.message, true));
      this.closeModal();
      this.renderClaims();
      this.toast(errors.length ? 'Saved with warning: ' + errors.join(', ') : 'Claim saved.');
    });
  },

  editClaimStatus(id) {
    const c = this.db.claims.find(x => x.id === id);
    if (!c) return;
    const statuses = ['Submitted','Vetted','Adjudicated','Queried','Resubmitted','Partially Paid','Paid','Rejected'];
    this.openModal('Update Claim Status', `
      <form id="stForm" class="form-grid">
        <div class="form-group span-2"><label>Status</label><select id="stVal">${statuses.map(s => `<option ${s===c.status?'selected':''}>${s}</option>`).join('')}</select></div>
        <div class="form-group span-2"><label>Note / Reason</label><input id="stNote" required placeholder="Reason for change" /></div>
        <div class="span-2"><button type="submit" class="btn btn-primary">Update Status</button></div>
      </form>
      <hr class="sep" />
      <h4>Timeline</h4>
      <div class="mini-list">${(c.history||[]).map(h => `<div class="mini-item"><span>${h.date} - <strong>${h.status}</strong> (${h.by})</span><span>${h.note}</span></div>`).join('')}</div>
    `);
    document.getElementById('stForm').addEventListener('submit', (e) => {
      e.preventDefault();
      c.status = document.getElementById('stVal').value;
      c.history = c.history || [];
      c.history.unshift({ date: this.today(), status: c.status, by: this.user.name, note: document.getElementById('stNote').value });
      this.log('Claim Status', `${c.claimNo} -> ${c.status}`);
      this.upsertRow('claims', this.mapClaimToRow(c)).catch(err => this.toast(err.message, true));
      this.closeModal();
      this.renderClaims();
      this.toast('Status updated.');
    });
  },

  deleteClaim(id) {
    if (!confirm('Delete this claim?')) return;
    this.db.claims = this.db.claims.filter(c => c.id !== id);
    this.saveDB();
    this.deleteRemoteRow('claims', id).catch(err => this.toast(err.message, true));
    this.renderClaims();
    this.toast('Claim deleted.');
  },

  updateUnpaidBreakdown() {
    const custName = document.getElementById('colCustomer').value;
    if (!custName) return;
    const bal = this.customerBalance(custName);
    document.getElementById('colCustomerBalance').textContent = `Current Balance Due: ${this.fmt(bal)}`;
    const claims = this.db.claims.filter(c => c.customer === custName);
    const wrap = document.getElementById('unpaidBreakdownWrap');
    if (!claims.length) { wrap.innerHTML = ''; return; }
    wrap.innerHTML = `<div class="alert alert-warning">Unpaid Months (FIFO auto-allocates oldest first): ${claims.map(c => `${c.month} ${c.year}: ${this.fmt(c.amount)}`).join(' | ')}</div>`;
  },

  saveCollection(e) {
    e.preventDefault();
    const cust = document.getElementById('colCustomer').value;
    const amt = Number(document.getElementById('colAmount').value);
    const receiptNo = document.getElementById('colReceiptNo').value;
    const mo = document.getElementById('colMonth').value;
    const yr = Number(document.getElementById('colYear').value);

    let rem = amt;
    const allocs = [];
    const custClaims = this.db.claims.filter(c => c.customer === cust && c.status !== 'Paid')
      .sort((a,b) => (a.year - b.year) || (this.monthIndex(a.month) - this.monthIndex(b.month)));
    custClaims.forEach(c => {
      if (rem <= 0) return;
      const take = Math.min(rem, Number(c.amount));
      allocs.push({ month: c.month, year: c.year, amount: take });
      if (take >= Number(c.amount)) c.status = 'Paid';
      else c.status = 'Partially Paid';
      this.upsertRow('claims', this.mapClaimToRow(c)).catch(() => {});
      rem -= take;
    });
    if (!allocs.length) allocs.push({ month: mo, year: yr, amount: amt });

    const newRec = {
      id: this.uid('rc'), receiptNo, customer: cust,
      branch: document.getElementById('colBranch').value, month: mo, year: yr,
      amount: amt, method: document.getElementById('colMethod').value,
      ref: document.getElementById('colRef').value, date: document.getElementById('colDate').value,
      receivedBy: document.getElementById('colReceivedBy').value || this.user.name,
      notes: document.getElementById('colNotes').value,
      allocations: allocs,
      balanceAfter: this.customerBalance(cust) - amt
    };
    this.db.collections.unshift(newRec);

    if (this.customerBalance(cust) <= 0) {
      this.db.demandNotices.forEach(d => { if (d.customer === cust) d.status = 'Paid'; });
    }
    this.log('Receive Payment', `${receiptNo} - ${cust} (${this.fmt(amt)})`);
    this.upsertRow('collections', this.mapCollectionToRow(newRec)).catch(err => this.toast(err.message, true));
    e.target.reset();
    this.setDefaultDates();
    this.renderCollections();
    this.updateUnpaidBreakdown();
    this.toast(`Payment saved. Receipt: ${receiptNo}`);
    this.showReceipt(newRec.id);
  },

  renderCollections() {
    const q = document.getElementById('colSearch').value.toLowerCase();
    const br = document.getElementById('colFilterBranch').value;
    const mo = document.getElementById('colFilterMonth').value;
    const rows = this.db.collections.filter(c =>
      (br === 'ALL' || c.branch === br) && (mo === 'ALL' || c.month === mo) &&
      (!q || c.customer.toLowerCase().includes(q) || c.receiptNo.toLowerCase().includes(q))
    );
    document.querySelector('#collectionsTable tbody').innerHTML = rows.map(r => `
      <tr>
        <td>${r.date}</td><td>${r.receiptNo}</td><td>${r.customer}</td><td>${r.branch}</td>
        <td><strong>${this.fmt(r.amount)}</strong></td><td>${r.method}</td>
        <td>${(r.allocations||[]).map(a => `${a.month} ${this.fmt(a.amount)}`).join(' + ')}</td>
        <td>${this.fmt(r.balanceAfter)}</td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="App.showReceipt('${r.id}')">Receipt</button>
          <button class="btn btn-danger btn-sm" onclick="App.deleteCollection('${r.id}')">Del</button>
        </td>
      </tr>
    `).join('');
  },

  showReceipt(id) {
    const r = this.db.collections.find(x => x.id === id);
    if (!r) return;
    const html = `
      <div style="border:2px solid #0F3D2E;padding:20px;border-radius:10px;">
        <div style="text-align:center;border-bottom:2px solid #16A34A;padding-bottom:10px;margin-bottom:14px;">
          <h2 style="color:#0F3D2E;">${this.db.company.name}</h2>
          <p>${this.db.company.address} | ${this.db.company.phone}</p>
          <strong style="color:#16A34A;">OFFICIAL PAYMENT RECEIPT</strong>
        </div>
        <p><strong>Receipt No:</strong> ${r.receiptNo} &nbsp;&nbsp; <strong>Date:</strong> ${r.date}</p>
        <p><strong>Received From:</strong> ${r.customer}</p>
        <p><strong>Amount:</strong> <span style="font-size:18px;font-weight:700;color:#0F3D2E;">${this.fmt(r.amount)}</span></p>
        <p><strong>Payment Method:</strong> ${r.method} ${r.ref ? '('+r.ref+')' : ''}</p>
        <p><strong>Balance After Payment:</strong> ${this.fmt(r.balanceAfter)}</p>
        <p style="margin-top:16px;font-size:11.5px;color:#666;">${this.db.company.receiptFooter}</p>
      </div>
      <div class="btn-row" style="margin-top:12px;">
        <button class="btn btn-primary" onclick="window.print()">Print Receipt</button>
      </div>
    `;
    this.openModal('Receipt ' + r.receiptNo, html);
  },

  deleteCollection(id) {
    if (!confirm('Reverse and delete this payment?')) return;
    this.db.collections = this.db.collections.filter(c => c.id !== id);
    this.saveDB();
    this.deleteRemoteRow('collections', id).catch(err => this.toast(err.message, true));
    this.renderCollections();
    this.toast('Payment reversed.');
  },

  runManualVet(e) {
    e.preventDefault();
    const claimNo = document.getElementById('vetClaimNo').value.trim();
    const diag = document.getElementById('vetDiagnosis').value.trim();
    const amt = Number(document.getElementById('vetAmount').value || 0);
    const items = document.getElementById('vetItems').value.split(',').map(s => s.trim()).filter(Boolean);
    const perItemAmt = items.length ? amt / items.length : 0;

    items.forEach(item => {
      const lower = item.toLowerCase();
      const excl = this.db.exclusions.find(ex => lower.includes(ex.toLowerCase()));
      const tariff = this.db.tariff.find(t => lower.includes(t.item.toLowerCase()));
      let priceCheck = this.db.tariff.length ? 'OK' : 'No tariff loaded';
      let result = 'Matched';
      let reason = 'Matched - covered';

      if (excl) {
        result = 'Unmatched';
        reason = `Excluded - ${excl} not covered`;
      } else if (tariff && perItemAmt > tariff.price) {
        priceCheck = 'Overpriced';
        reason = `Overpriced - Tariff is ${this.fmt(tariff.price)}, Claimed ${this.fmt(perItemAmt)}`;
      }
      this.vetResults.unshift({ claimNo, item, diag, priceCheck, result, reason, amt: perItemAmt });
    });

    this.renderVetResults();
    this.toast('Claim vetted.');
  },

  renderVetResults() {
    document.querySelector('#vetResultsTable tbody').innerHTML = this.vetResults.map(r => `
      <tr>
        <td>${r.claimNo}</td><td>${r.item}</td><td>${r.diag}</td>
        <td><span class="pill ${r.priceCheck==='Overpriced'?'pill-red':'pill-green'}">${r.priceCheck}</span></td>
        <td><span class="pill ${r.result==='Matched'?'pill-green':'pill-red'}">${r.result}</span></td>
        <td>${r.reason}</td>
      </tr>
    `).join('');
    const matched = this.vetResults.filter(r => r.result === 'Matched');
    const unmatched = this.vetResults.filter(r => r.result === 'Unmatched');
    document.getElementById('vetTotalItems').textContent = this.vetResults.length;
    document.getElementById('vetMatchedCount').textContent = matched.length;
    document.getElementById('vetUnmatchedCount').textContent = unmatched.length;
    document.getElementById('vetMatchedAmt').textContent = this.fmt(matched.reduce((s,x)=>s+x.amt,0));
    document.getElementById('vetUnmatchedAmt').textContent = this.fmt(unmatched.reduce((s,x)=>s+x.amt,0));
  },

  searchTariffInstant(q) {
    const res = document.getElementById('vetTariffResult');
    if (!q.trim()) { res.innerHTML = ''; return; }
    const hits = this.db.tariff.filter(t => t.item.toLowerCase().includes(q.toLowerCase()));
    res.innerHTML = hits.length ? hits.map(t => `<div class="mini-item"><span>${t.item} (${t.category})</span><strong>${this.fmt(t.price)}</strong></div>`).join('') : '<span class="helper-text">No match in tariff</span>';
  },

  runBulkVet() {
    const file = document.getElementById('vetBulkFile').files[0];
    if (!file) return this.toast('Select a file first.', true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const wb = XLSX.read(e.target.result, { type: 'binary' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      rows.forEach(r => {
        const item = String(r.Items || r.Item || '');
        const lower = item.toLowerCase();
        const excl = this.db.exclusions.find(ex => lower.includes(ex.toLowerCase()));
        this.vetResults.unshift({
          claimNo: r['Claim Number'] || r.ClaimNo || 'BULK',
          item, diag: r.Diagnosis || '',
          priceCheck: 'OK',
          result: excl ? 'Unmatched' : 'Matched',
          reason: excl ? `Excluded - ${excl} not covered` : 'Matched - covered',
          amt: Number(r.Amount || 0)
        });
      });
      this.renderVetResults();
      this.toast(`Vetted ${rows.length} rows.`);
    };
    reader.readAsBinaryString(file);
  },

  recommendAdjResponse(reason) {
    const map = {
      'Excluded Item': 'Request clinical exception review with supporting medical necessity notes.',
      'Incomplete Documentation': 'Attaching complete claim form, lab results, and doctor signature for reconsideration.',
      'Wrong Diagnosis': 'Resubmitting corrected ICD-10 diagnosis matching clinical notes.',
      'Overpriced': 'Accept tariff price, reclaim difference.',
      'Duplicate Claim': 'Confirmed distinct visit/service date; please review attached encounter log.'
    };
    return map[reason] || 'Please review attached supporting documentation for payment consideration.';
  },

  saveAdjudication(e) {
    e.preventDefault();
    const reason = document.getElementById('adjReason').value;
    const rej = Number(document.getElementById('adjAmtRejected').value);
    const recInput = document.getElementById('adjAmtReclaimed').value;
    this.db.adjudications.unshift({
      id: this.uid('adj'),
      date: document.getElementById('adjDate').value,
      claimNo: document.getElementById('adjClaimNo').value.trim(),
      customer: document.getElementById('adjCustomer').value,
      item: document.getElementById('adjItem').value.trim(),
      reason,
      response: this.recommendAdjResponse(reason),
      amountRejected: rej,
      amountReclaimed: recInput ? Number(recInput) : rej,
      status: document.getElementById('adjStatus').value
    });
    this.saveDB();
    e.target.reset();
    this.setDefaultDates();
    this.renderAdjudications();
    this.toast('Adjudication added with response.');
  },

  renderAdjudications() {
    const r = document.getElementById('adjFilterReason').value;
    const s = document.getElementById('adjFilterStatus').value;
    const c = document.getElementById('adjFilterCustomer').value;
    const rows = this.db.adjudications.filter(a => (r==='ALL'||a.reason===r) && (s==='ALL'||a.status===s) && (c==='ALL'||a.customer===c));
    document.querySelector('#adjTable tbody').innerHTML = rows.map(a => `
      <tr>
        <td>${a.date}</td><td>${a.claimNo}</td><td>${a.customer}</td><td>${a.item}</td>
        <td>${a.reason}</td><td>${a.response}</td><td>${this.fmt(a.amountRejected)}</td>
        <td>${this.fmt(a.amountReclaimed)}</td><td><span class="pill ${this.statusPill(a.status)}">${a.status}</span></td>
        <td><button class="btn btn-danger btn-sm" onclick="App.deleteAdj('${a.id}')">Del</button></td>
      </tr>
    `).join('');
  },

  deleteAdj(id) {
    this.db.adjudications = this.db.adjudications.filter(x => x.id !== id);
    this.saveDB();
    this.renderAdjudications();
  },

  generateAdjLetterPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setTextColor(15, 61, 46);
    doc.text(this.db.company.name, 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(60);
    doc.text(`${this.db.company.address} | ${this.db.company.phone} | ${this.db.company.email}`, 14, 26);
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Date: ${this.today()}`, 14, 38);
    doc.text('SUBJECT: ADJUDICATION RESPONSE LETTER', 14, 46);
    const body = this.db.adjudications.map(a => [a.date, a.claimNo, a.item, a.reason, a.response, this.fmt(a.amountRejected), this.fmt(a.amountReclaimed)]);
    doc.autoTable({ startY: 54, head: [['Date','Claim No','Item','Reason','Response','Rejected','Reclaimed']], body });
    doc.save(`Adjudication_Letter_${this.today()}.pdf`);
    this.toast('Adjudication Letter PDF downloaded.');
  },

  renderSOA() {
    const custName = document.getElementById('soaCustomer').value;
    if (!custName) return;
    const yr = Number(document.getElementById('soaYear').value);
    const cust = this.db.customers.find(c => c.name === custName);
    const claims = this.db.claims.filter(c => c.customer === custName && Number(c.year) === yr).map(c => ({ date: c.date || `${yr}-01-01`, desc: `Claim ${c.claimNo} (${c.month})`, debit: Number(c.amount), credit: 0 }));
    const cols = this.db.collections.filter(c => c.customer === custName && Number(c.year) === yr).map(c => ({ date: c.date, desc: `Payment ${c.receiptNo}`, debit: 0, credit: Number(c.amount) }));
    const adjs = this.db.adjustments.filter(a => a.customer === custName).map(a => ({ date: a.date, desc: `${a.type}: ${a.reason}`, debit: 0, credit: Number(a.amount) }));
    const rows = [...claims, ...cols, ...adjs].sort((a,b) => a.date.localeCompare(b.date));
    let bal = 0;
    const trs = rows.map(r => { bal += r.debit - r.credit; return `<tr><td>${r.date}</td><td>${r.desc}</td><td>${r.debit?this.fmt(r.debit):'-'}</td><td>${r.credit?this.fmt(r.credit):'-'}</td><td><strong>${this.fmt(bal)}</strong></td></tr>`; }).join('');
    document.getElementById('soaOutput').innerHTML = `
      <div class="card soft-card" style="margin-bottom:10px;">
        <strong>${custName}</strong> (${cust ? cust.category : ''}) | Phone: ${cust ? cust.phone : ''} | Credit Period: ${cust ? cust.creditDays : 30} days | Closing Balance: <strong>${this.fmt(bal)}</strong>
      </div>
      <div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Description</th><th>Debit (Claim)</th><th>Credit (Paid/Adj)</th><th>Running Balance</th></tr></thead><tbody>${trs}</tbody></table></div>
    `;
  },

  renderReceivables() {
    const yr = Number(document.getElementById('recYear').value);
    const br = document.getElementById('recBranch').value;
    const cat = document.getElementById('recCategory').value;
    const head = `<thead><tr><th>Customer</th>${MONTHS.map(m => `<th>${m}</th>`).join('')}<th>Total</th></tr></thead>`;
    let body = '';
    const cats = cat === 'ALL' ? CATEGORIES : [cat];
    cats.forEach(g => {
      body += `<tr class="group-row"><td colspan="14">${g}</td></tr>`;
      this.db.customers.filter(c => c.category === g).forEach(cu => {
        let rt = 0;
        let tds = `<td>${cu.name}</td>`;
        MONTHS.forEach(m => {
          const cl = this.db.claims.filter(x => x.customer === cu.name && x.year === yr && x.month === m && (br==='ALL'||x.branch===br)).reduce((s,x)=>s+Number(x.amount),0);
          const co = this.db.collections.filter(x => x.customer === cu.name && x.year === yr && x.month === m && (br==='ALL'||x.branch===br)).reduce((s,x)=>s+Number(x.amount),0);
          const b = cl - co;
          rt += b;
          tds += `<td>${b ? b.toLocaleString() : '-'}</td>`;
        });
        body += `<tr>${tds}<td><strong>${rt.toLocaleString()}</strong></td></tr>`;
      });
    });
    document.getElementById('receivablesTable').innerHTML = head + `<tbody>${body}</tbody>`;
  },

  renderAgeing() {
    const now = new Date();
    const rows = this.db.customers.map(cu => {
      let cur = 0, d30 = 0, d60 = 0, d61 = 0;
      const totPaid = this.db.collections.filter(c => c.customer === cu.name).reduce((s,c)=>s+Number(c.amount),0);
      let remPaid = totPaid;
      this.db.claims.filter(c => c.customer === cu.name).forEach(cl => {
        let amt = Number(cl.amount);
        const take = Math.min(remPaid, amt);
        amt -= take; remPaid -= take;
        if (amt <= 0) return;
        const days = this.daysBetween(this.dueDateFor(cl.year, cl.month, cu.creditDays || 30), now);
        if (days <= 0) cur += amt;
        else if (days <= 30) d30 += amt;
        else if (days <= 60) d60 += amt;
        else d61 += amt;
      });
      const tot = cur + d30 + d60 + d61;
      return `<tr><td>${cu.name}</td><td>${cu.creditDays||30}d</td><td>${this.fmt(cur)}</td><td>${this.fmt(d30)}</td><td>${this.fmt(d60)}</td><td>${this.fmt(d61)}</td><td><strong>${this.fmt(tot)}</strong></td><td>${tot>0?`<button class="btn btn-danger btn-sm" onclick="App.openDemandPreview('${cu.name.replace(/'/g,"\\'")}')">Demand Notice</button>`:'-'}</td></tr>`;
    }).join('');
    document.getElementById('ageingTable').innerHTML = `<thead><tr><th>Company</th><th>Credit</th><th>Current</th><th>1-30 Days</th><th>31-60 Days</th><th>61+ Days</th><th>Total Due</th><th>Action</th></tr></thead><tbody>${rows}</tbody>`;
  },

  renderOverview() {
    const rows = MONTHS.map(m => {
      const cl = this.db.claims.filter(c => c.month === m).reduce((s,c)=>s+Number(c.amount),0);
      const co = this.db.collections.filter(c => c.month === m).reduce((s,c)=>s+Number(c.amount),0);
      const rate = cl ? ((co/cl)*100).toFixed(1) : '0.0';
      return `<tr><td>${m}</td><td>${this.fmt(cl)}</td><td>${this.fmt(co)}</td><td>${this.fmt(cl-co)}</td><td>${rate}%</td></tr>`;
    }).join('');
    document.getElementById('overviewTable').innerHTML = `<thead><tr><th>Month</th><th>Claims</th><th>Collections</th><th>Balance</th><th>Collection Rate %</th></tr></thead><tbody>${rows}</tbody>`;
  },

  renderAdjReport() {
    const tot = this.db.adjudications.reduce((s,a)=>s+Number(a.amountRejected),0);
    const rec = this.db.adjudications.reduce((s,a)=>s+Number(a.amountReclaimed),0);
    document.getElementById('adjReportSummary').innerHTML = `
      <div class="kpi-card"><span>Total Records</span><strong>${this.db.adjudications.length}</strong></div>
      <div class="kpi-card danger"><span>Total Rejected</span><strong>${this.fmt(tot)}</strong></div>
      <div class="kpi-card"><span>Total Reclaimed</span><strong>${this.fmt(rec)}</strong></div>
    `;
  },

  renderDemand() {
    const cat = document.getElementById('dnFilterCat').value;
    const days = document.getElementById('dnFilterDays').value;
    const q = document.getElementById('dnSearch').value.toLowerCase();
    const list = this.getOverdueCustomers().filter(o => {
      if (cat !== 'ALL' && o.cust.category !== cat) return false;
      if (q && !o.cust.name.toLowerCase().includes(q)) return false;
      if (days === '1-30' && o.daysOverdue > 30) return false;
      if (days === '31-60' && (o.daysOverdue < 31 || o.daysOverdue > 60)) return false;
      if (days === '61-90' && (o.daysOverdue < 61 || o.daysOverdue > 90)) return false;
      if (days === '90+' && o.daysOverdue <= 90) return false;
      return true;
    });
    document.querySelector('#demandOverdueTable tbody').innerHTML = list.map(o => `
      <tr>
        <td><input type="checkbox" class="dn-check" value="${o.cust.name}" /></td>
        <td>${o.cust.name}</td><td>${o.cust.category}</td><td>${o.cust.creditDays||30}d</td>
        <td>${o.dueDate}</td><td><span class="pill pill-red">${o.daysOverdue}d</span></td>
        <td>${this.fmt(o.totalClaims)}</td><td>${this.fmt(o.totalCols)}</td>
        <td><strong>${this.fmt(o.balance)}</strong></td>
        <td><button class="btn btn-danger btn-sm" onclick="App.openDemandPreview('${o.cust.name.replace(/'/g,"\\'")}')">Generate</button></td>
      </tr>
    `).join('');

    document.querySelector('#demandLogTable tbody').innerHTML = this.db.demandNotices.map(d => `
      <tr><td>${d.date}</td><td>${d.noticeNo}</td><td>${d.customer}</td><td>${this.fmt(d.amount)}</td><td>${d.deadline}</td><td><span class="pill ${this.statusPill(d.status)}">${d.status}</span></td><td><button class="btn btn-danger btn-sm" onclick="App.deleteDN('${d.id}')">Del</button></td></tr>
    `).join('');
  },

  openDemandPreview(custName) {
    const cust = this.db.customers.find(c => c.name === custName);
    const bal = this.customerBalance(custName);
    const noticeNo = `DN-${new Date().getFullYear()}-${String(this.db.demandNotices.length + 1).padStart(3,'0')}`;
    const dl = new Date(); dl.setDate(dl.getDate() + 14);
    const deadline = dl.toISOString().split('T')[0];

    this.openModal('Demand Notice Preview - ' + noticeNo, `
      <div style="border:1px solid #CBD5E1;padding:18px;border-radius:10px;">
        <h3 style="color:#0F3D2E;">${this.db.company.name}</h3>
        <p>${this.db.company.address} | ${this.db.company.phone}</p>
        <hr class="sep" />
        <p><strong>Ref:</strong> ${noticeNo} | <strong>Date:</strong> ${this.today()}</p>
        <p><strong>TO:</strong> ${custName} ${cust ? `(${cust.phone || ''})` : ''}</p>
        <p><strong>SUBJECT: DEMAND NOTICE - OVERDUE PAYMENT</strong></p>
        <p style="margin-top:8px;">Our records show an overdue balance of <strong>${this.fmt(bal)}</strong>. Please settle this amount by <strong>${deadline}</strong>.</p>
        <p><strong>Payment Details:</strong> ${this.db.company.bankName} - A/C ${this.db.company.accountNo} | MoMo: ${this.db.company.momoNo}</p>
        <p style="color:#DC2626;margin-top:8px;">Failure to pay by ${deadline} may result in suspension of services / legal action.</p>
        <p style="margin-top:14px;">Prepared By: ${this.user.name}</p>
      </div>
      <div class="btn-row" style="margin-top:12px;">
        <button class="btn btn-primary" onclick="App.saveAndDownloadDN('${noticeNo}','${custName.replace(/'/g,"\\'")}',${bal},'${deadline}')">Save &amp; Download PDF</button>
        <button class="btn btn-outline" onclick="window.print()">Print</button>
      </div>
    `);
  },

  saveAndDownloadDN(noticeNo, custName, amount, deadline) {
    this.db.demandNotices.unshift({ id: this.uid('dn'), date: this.today(), noticeNo, customer: custName, amount, deadline, status: 'Sent' });
    this.log('Demand Notice', `${noticeNo} sent to ${custName} (${this.fmt(amount)})`);
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(16); doc.setTextColor(15,61,46); doc.text(this.db.company.name, 14, 20);
    doc.setFontSize(11); doc.setTextColor(0);
    doc.text(`Ref: ${noticeNo} | Date: ${this.today()}`, 14, 34);
    doc.text(`TO: ${custName}`, 14, 42);
    doc.text('SUBJECT: DEMAND NOTICE - OVERDUE PAYMENT', 14, 52);
    doc.text(`Amount Due: ${this.fmt(amount)}`, 14, 64);
    doc.text(`Payment Deadline: ${deadline}`, 14, 72);
    doc.text(`Bank: ${this.db.company.bankName} | A/C: ${this.db.company.accountNo} | MoMo: ${this.db.company.momoNo}`, 14, 82);
    doc.save(`${noticeNo}_${custName}.pdf`);
    this.closeModal();
    this.renderDemand();
    this.toast('Demand Notice saved & PDF downloaded.');
  },

  bulkGenerateDemand() {
    const selected = [...document.querySelectorAll('.dn-check:checked')].map(c => c.value);
    if (!selected.length) return this.toast('Select at least one customer.', true);
    selected.forEach(name => {
      const bal = this.customerBalance(name);
      const no = `DN-${new Date().getFullYear()}-${String(this.db.demandNotices.length + 1).padStart(3,'0')}`;
      this.db.demandNotices.unshift({ id: this.uid('dn'), date: this.today(), noticeNo: no, customer: name, amount: bal, deadline: this.today(), status: 'Sent' });
    });
    this.saveDB();
    this.renderDemand();
    this.toast(`Generated ${selected.length} demand notices.`);
  },

  deleteDN(id) {
    this.db.demandNotices = this.db.demandNotices.filter(x => x.id !== id);
    this.saveDB();
    this.renderDemand();
  },

  saveAdjustment(e) {
    e.preventDefault();
    const newAdj = {
      id: this.uid('adjt'),
      customer: document.getElementById('adjtCustomer').value,
      type: document.getElementById('adjtType').value,
      date: document.getElementById('adjtDate').value,
      amount: Number(document.getElementById('adjtAmount').value),
      reason: document.getElementById('adjtReason').value,
      ref: document.getElementById('adjtRef').value,
      approvedBy: document.getElementById('adjtApprovedBy').value || this.user.name,
      notes: document.getElementById('adjtNotes').value
    };
    this.db.adjustments.unshift(newAdj);
    this.saveDB();
    this.upsertRow('adjustments', this.mapAdjustmentToRow(newAdj)).catch(err => this.toast(err.message, true));
    e.target.reset();
    this.renderAdjustments();
    this.toast('Adjustment recorded.');
  },

  renderAdjustments() {
    document.querySelector('#adjustmentsTable tbody').innerHTML = this.db.adjustments.map(a => `
      <tr><td>${a.date}</td><td>${a.customer}</td><td>${a.type}</td><td>${this.fmt(a.amount)}</td><td>${a.reason}</td><td>${a.ref}</td><td>${a.approvedBy}</td><td><button class="btn btn-danger btn-sm" onclick="App.deleteAdjt('${a.id}')">Del</button></td></tr>
    `).join('');
  },

  deleteAdjt(id) {
    this.db.adjustments = this.db.adjustments.filter(x => x.id !== id);
    this.saveDB();
    this.deleteRemoteRow('adjustments', id).catch(err => this.toast(err.message, true));
    this.renderAdjustments();
  },

  renderReminders() {
    const overdues = this.getOverdueCustomers();
    document.querySelector('#remindersTable tbody').innerHTML = overdues.map(o => `
      <tr><td>${o.cust.name}</td><td>Overdue ${o.daysOverdue}d</td><td>${this.fmt(o.balance)}</td><td>${o.dueDate}</td><td><span class="pill pill-red">Pending</span></td><td><button class="btn btn-danger btn-sm" onclick="App.openDemandPreview('${o.cust.name.replace(/'/g,"\\'")}')">Notice</button></td></tr>
    `).join('');
    document.getElementById('followupList').innerHTML = this.db.followups.map(f => `
      <div class="mini-item"><span><strong>${f.customer}</strong> (${f.via}) - ${f.notes}</span><span>${f.date}</span></div>
    `).join('');
  },

  saveFollowup(e) {
    e.preventDefault();
    this.db.followups.unshift({
      id: this.uid('fu'),
      customer: document.getElementById('fuCustomer').value,
      date: document.getElementById('fuDate').value,
      via: document.getElementById('fuVia').value,
      spokeTo: document.getElementById('fuSpokeTo').value,
      promisedAmt: document.getElementById('fuPromisedAmt').value,
      nextDate: document.getElementById('fuNextDate').value,
      notes: document.getElementById('fuNotes').value
    });
    this.saveDB();
    e.target.reset();
    this.renderReminders();
    this.toast('Follow-up logged.');
  },

  renderPerformance() {
    const rows = this.db.branches.map(b => {
      const cl = this.db.claims.filter(c => c.branch === b).reduce((s,c)=>s+Number(c.amount),0);
      const co = this.db.collections.filter(c => c.branch === b).reduce((s,c)=>s+Number(c.amount),0);
      const rate = cl ? ((co/cl)*100).toFixed(1) : 0;
      return { b, cl, co, bal: cl - co, rate: Number(rate) };
    }).sort((a,b) => b.rate - a.rate);
    document.getElementById('perfBranchTable').innerHTML = `<thead><tr><th>Rank</th><th>Branch</th><th>Claims</th><th>Collections</th><th>Balance</th><th>Rate %</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>#${i+1}</td><td>${r.b}</td><td>${this.fmt(r.cl)}</td><td>${this.fmt(r.co)}</td><td>${this.fmt(r.bal)}</td><td>${r.rate}%</td></tr>`).join('')}</tbody>`;

    document.getElementById('perfStaffTable').innerHTML = `<thead><tr><th>Staff</th><th>Role</th><th>Branch</th><th>Claims</th><th>Collections</th></tr></thead><tbody>${this.db.users.map(u=>`<tr><td>${u.name}</td><td>${u.role}</td><td>${u.branch}</td><td>${this.db.claims.length}</td><td>${this.db.collections.length}</td></tr>`).join('')}</tbody>`;

    if (this.charts.perfB) this.charts.perfB.destroy();
    this.charts.perfB = new Chart(document.getElementById('chartPerfBranch'), { type: 'bar', data: { labels: rows.map(r=>r.b), datasets: [{ label: 'Collection Rate %', data: rows.map(r=>r.rate), backgroundColor: '#16A34A' }] }, options: { responsive:true, maintainAspectRatio:false } });
    if (this.charts.perfS) this.charts.perfS.destroy();
    this.charts.perfS = new Chart(document.getElementById('chartPerfStaff'), { type: 'bar', data: { labels: this.db.users.map(u=>u.name), datasets: [{ label: 'Activity Score', data: this.db.users.map(()=>this.db.claims.length + this.db.collections.length), backgroundColor: '#0F3D2E' }] }, options: { responsive:true, maintainAspectRatio:false } });
  },

  saveVaultDoc(e) {
    e.preventDefault();
    this.db.vault.unshift({
      id: this.uid('v'),
      name: document.getElementById('vaultName').value,
      type: document.getElementById('vaultType').value,
      customer: document.getElementById('vaultCustomer').value,
      claimNo: document.getElementById('vaultClaimNo').value,
      date: this.today(),
      by: this.user.name
    });
    this.saveDB();
    e.target.reset();
    this.renderVault();
    this.toast('Document logged in Vault.');
  },

  renderVault() {
    const q = document.getElementById('vaultSearch').value.toLowerCase();
    const list = this.db.vault.filter(v => !q || v.name.toLowerCase().includes(q) || v.customer.toLowerCase().includes(q));
    document.querySelector('#vaultTable tbody').innerHTML = list.map(v => `<tr><td>${v.name}</td><td>${v.type}</td><td>${v.customer}</td><td>${v.claimNo||'-'}</td><td>${v.date}</td><td>${v.by}</td><td><button class="btn btn-danger btn-sm" onclick="App.deleteVault('${v.id}')">Del</button></td></tr>`).join('');
    document.getElementById('vaultStorageInfo').textContent = `${this.db.vault.length} documents`;
  },

  deleteVault(id) { this.db.vault = this.db.vault.filter(x=>x.id!==id); this.saveDB(); this.renderVault(); },

  renderUsers() {
    document.querySelector('#usersTable tbody').innerHTML = this.db.users.map(u => `
      <tr><td>${u.name}</td><td>${u.email}</td><td>${u.role}</td><td>${u.branch}</td><td><span class="pill ${u.status==='Active'?'pill-green':'pill-red'}">${u.status}</span></td><td>${u.lastLogin||'-'}</td><td><button class="btn btn-danger btn-sm" onclick="App.deleteUser('${u.id}')">Del</button></td></tr>
    `).join('');
    const q = document.getElementById('auditSearch').value.toLowerCase();
    const logs = this.db.audit.filter(a => !q || a.action.toLowerCase().includes(q) || a.detail.toLowerCase().includes(q));
    document.querySelector('#auditTable tbody').innerHTML = logs.slice(0,100).map(a => `<tr><td>${a.date}</td><td>${a.user}</td><td>${a.action}</td><td>${a.detail}</td></tr>`).join('');
  },

  openUserModal() {
    this.openModal('Add User', `
      <form id="uForm" class="form-grid">
        <div class="form-group"><label>Full Name</label><input id="uName" required /></div>
        <div class="form-group"><label>Email</label><input type="email" id="uEmail" required /></div>
        <div class="form-group"><label>Password</label><input type="password" id="uPass" required /></div>
        <div class="form-group"><label>Role</label><select id="uRole"><option>Admin</option><option>Accountant</option><option>Staff</option><option>Viewer</option></select></div>
        <div class="form-group span-2"><label>Branch</label><select id="uBranch">${this.db.branches.map(b=>`<option>${b}</option>`).join('')}</select></div>
        <div class="span-2"><button type="submit" class="btn btn-primary">Create User</button></div>
      </form>
    `);
    document.getElementById('uForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.db.users.push({ id: this.uid('u'), name: document.getElementById('uName').value, email: document.getElementById('uEmail').value, password: document.getElementById('uPass').value, role: document.getElementById('uRole').value, branch: document.getElementById('uBranch').value, status: 'Active', lastLogin: '' });
      this.saveDB();
      this.closeModal();
      this.renderUsers();
      this.toast('User created.');
    });
  },

  deleteUser(id) { if (id === 'u1') return this.toast('Cannot delete default Admin.', true); this.db.users = this.db.users.filter(x=>x.id!==id); this.saveDB(); this.renderUsers(); },
  clearAudit() { if (confirm('Clear audit trail?')) { this.db.audit = []; this.saveDB(); this.renderUsers(); } },

  renderSettings() {
    const c = this.db.company;
    document.getElementById('setCompName').value = c.name || '';
    document.getElementById('setCompTagline').value = c.tagline || '';
    document.getElementById('setCompPhone').value = c.phone || '';
    document.getElementById('setCompEmail').value = c.email || '';
    document.getElementById('setCompTIN').value = c.tin || '';
    document.getElementById('setCurrency').value = c.currency || 'GHS';
    document.getElementById('setDefaultCredit').value = c.defaultCreditPeriod || 30;
    document.getElementById('setCompLocation').value = c.location || '';
    document.getElementById('setCompAddress').value = c.address || '';
    document.getElementById('setBankName').value = c.bankName || '';
    document.getElementById('setAccountNo').value = c.accountNo || '';
    document.getElementById('setMomoNo').value = c.momoNo || '';
    document.getElementById('setReceiptFooter').value = c.receiptFooter || '';
    document.getElementById('aiProvider').value = this.db.ai.provider || 'offline';
    document.getElementById('aiModel').value = this.db.ai.model || '';
    document.getElementById('aiApiKey').value = this.db.ai.apiKey || '';
    document.getElementById('sbUrl').value = this.db.supabase.url || '';
    document.getElementById('sbKey').value = this.db.supabase.key || '';
    document.getElementById('sbEmail').value = this.db.supabase.authEmail || '';
    this.updateSupabaseStatus();

    document.querySelector('#customersTable tbody').innerHTML = this.db.customers.map(cu => `<tr><td>${cu.name}</td><td>${cu.category}</td><td>${cu.phone||'-'}</td><td>${cu.creditDays}d</td><td>${this.fmt(cu.creditLimit)}</td><td>${cu.status}</td><td><button class="btn btn-danger btn-sm" onclick="App.deleteCustomer('${cu.id}')">Del</button></td></tr>`).join('');
    document.querySelector('#branchesTable tbody').innerHTML = this.db.branches.map((b,i) => `<tr><td>${b}</td><td><button class="btn btn-danger btn-sm" onclick="App.deleteBranch(${i})">Del</button></td></tr>`).join('');
    document.getElementById('exclusionsList').innerHTML = this.db.exclusions.map((ex,i) => `<span class="chip">${ex} <button onclick="App.removeExclusion(${i})">&times;</button></span>`).join('');
    document.querySelector('#tariffTable tbody').innerHTML = this.db.tariff.map(t => `<tr><td>${t.item}</td><td>${this.fmt(t.price)}</td><td>${t.category}</td><td><button class="btn btn-danger btn-sm" onclick="App.deleteTariff('${t.id}')">Del</button></td></tr>`).join('');
  },

  saveCompany(e) {
    e.preventDefault();
    this.db.company = {
      ...this.db.company,
      name: document.getElementById('setCompName').value,
      tagline: document.getElementById('setCompTagline').value,
      phone: document.getElementById('setCompPhone').value,
      email: document.getElementById('setCompEmail').value,
      tin: document.getElementById('setCompTIN').value,
      currency: document.getElementById('setCurrency').value,
      defaultCreditPeriod: Number(document.getElementById('setDefaultCredit').value || 30),
      location: document.getElementById('setCompLocation').value,
      address: document.getElementById('setCompAddress').value,
      bankName: document.getElementById('setBankName').value,
      accountNo: document.getElementById('setAccountNo').value,
      momoNo: document.getElementById('setMomoNo').value,
      receiptFooter: document.getElementById('setReceiptFooter').value
    };
    this.saveDB();
    document.getElementById('sidebarCompanyName').textContent = this.db.company.name;
    this.toast('Company profile saved.');
  },

  openCustomerModal() {
    this.openModal('Add Customer', `
      <form id="custModalForm" class="form-grid">
        <div class="form-group"><label>Name *</label><input id="cmName" required /></div>
        <div class="form-group"><label>Category</label><select id="cmCat"><option>NHIS</option><option>Private Insurance</option><option>Corporate</option></select></div>
        <div class="form-group"><label>Phone</label><input id="cmPhone" /></div>
        <div class="form-group"><label>Email</label><input id="cmEmail" /></div>
        <div class="form-group"><label>Credit Period (Days)</label><input type="number" id="cmCredit" value="30" /></div>
        <div class="form-group"><label>Credit Limit</label><input type="number" id="cmLimit" value="50000" /></div>
        <div class="span-2"><button type="submit" class="btn btn-primary">Save Customer</button></div>
      </form>
    `);
    document.getElementById('custModalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const newCust = {
        id: this.uid('c'), name: document.getElementById('cmName').value.trim(),
        category: document.getElementById('cmCat').value, phone: document.getElementById('cmPhone').value,
        email: document.getElementById('cmEmail').value, creditDays: Number(document.getElementById('cmCredit').value),
        creditLimit: Number(document.getElementById('cmLimit').value), status: 'Active'
      };
      this.db.customers.push(newCust);
      this.saveDB();
      this.upsertRow('customers', this.mapCustomerToRow(newCust)).catch(err => this.toast(err.message, true));
      this.populateDropdowns();
      this.closeModal();
      this.renderSettings();
      this.toast('Customer added.');
    });
  },
  deleteCustomer(id) {
    this.db.customers = this.db.customers.filter(x=>x.id!==id);
    this.saveDB();
    this.deleteRemoteRow('customers', id).catch(err => this.toast(err.message, true));
    this.populateDropdowns();
    this.renderSettings();
  },
  addBranch() { const v = document.getElementById('newBranchName').value.trim().toUpperCase(); if (!v) return; this.db.branches.push(v); document.getElementById('newBranchName').value=''; this.saveDB(); this.populateDropdowns(); this.renderSettings(); },
  deleteBranch(i) { this.db.branches.splice(i,1); this.saveDB(); this.populateDropdowns(); this.renderSettings(); },
  addExclusion() { const v = document.getElementById('newExclusionInput').value.trim(); if (!v) return; this.db.exclusions.push(v); document.getElementById('newExclusionInput').value=''; this.saveDB(); this.renderSettings(); },
  removeExclusion(i) { this.db.exclusions.splice(i,1); this.saveDB(); this.renderSettings(); },
  deleteTariff(id) { this.db.tariff = this.db.tariff.filter(x=>x.id!==id); this.saveDB(); this.renderSettings(); },

  handleGlobalSearch(q) {
    const dd = document.getElementById('globalSearchResults');
    if (!q.trim()) { dd.classList.add('hidden'); return; }
    const l = q.toLowerCase();
    const hits = [
      ...this.db.customers.filter(c=>c.name.toLowerCase().includes(l)).map(c=>`<div class="dropdown-item" onclick="App.navigate('reports')">Customer: <strong>${c.name}</strong></div>`),
      ...this.db.claims.filter(c=>c.claimNo.toLowerCase().includes(l)).map(c=>`<div class="dropdown-item" onclick="App.navigate('claims')">Claim: <strong>${c.claimNo}</strong> (${c.customer})</div>`)
    ];
    dd.innerHTML = hits.length ? hits.join('') : '<div class="dropdown-item">No results</div>';
    dd.classList.remove('hidden');
  },

  updateNotifications() {
    const n = this.getOverdueCustomers().length + this.db.adjudications.filter(a=>a.status==='Pending').length;
    const badge = document.getElementById('notifBadge');
    badge.textContent = n;
    badge.classList.toggle('hidden', n === 0);
  },

  toggleNotifications() {
    const dd = document.getElementById('notifDropdown');
    dd.classList.toggle('hidden');
    if (!dd.classList.contains('hidden')) {
      const ov = this.getOverdueCustomers();
      dd.innerHTML = ov.length ? ov.map(o=>`<div class="dropdown-item" onclick="App.openDemandPreview('${o.cust.name.replace(/'/g,"\\'")}')">Overdue: <strong>${o.cust.name}</strong> (${this.fmt(o.balance)})</div>`).join('') : '<div class="dropdown-item">All caught up!</div>';
    }
  },

  openModal(title, bodyHtml) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = bodyHtml;
    document.getElementById('modalOverlay').classList.remove('hidden');
  },
  closeModal() { document.getElementById('modalOverlay').classList.add('hidden'); },

  openPasteModal() {
    this.openModal('Paste from Excel (Tab-separated: Customer, Branch, Month, ClaimNo, Amount, Qty)', `
      <textarea id="pasteArea" rows="6" style="width:100%;" placeholder="NHIS Ashaiman\tASHAIMAN\tJAN\tCLM-999\t5000\t10"></textarea>
      <button class="btn btn-primary" style="margin-top:10px;" onclick="App.processPaste()">Import Pasted Rows</button>
    `);
  },
  processPaste() {
    const lines = document.getElementById('pasteArea').value.split('\n').map(l=>l.trim()).filter(Boolean);
    lines.forEach(line => {
      const [customer, branch, month, claimNo, amount, qty] = line.split('\t');
      if (!customer || !amount) return;
      const newClaim = { id: this.uid('cl'), claimNo: claimNo||'CLM-'+Date.now(), customer: customer.trim(), category: 'Corporate', branch: (branch||'ASHAIMAN').toUpperCase(), month: (month||'JAN').toUpperCase(), year: 2026, amount: Number(amount), qty: Number(qty||1), status: 'Submitted', errors: [], history: [] };
      this.db.claims.unshift(newClaim);
      this.upsertRow('claims', this.mapClaimToRow(newClaim)).catch(() => {});
    });
    this.saveDB();
    this.closeModal();
    this.renderClaims();
    this.toast(`Imported ${lines.length} rows.`);
  },

  openImportModal(type) {
    this.openModal(`Import ${type.toUpperCase()} (Excel / CSV)`, `
      <input type="file" id="impFile" accept=".xlsx,.xls,.csv" />
      <button class="btn btn-primary" style="margin-top:10px;" onclick="App.processImport('${type}')">Upload &amp; Import</button>
    `);
  },
  processImport(type) {
    const file = document.getElementById('impFile').files[0];
    if (!file) return this.toast('Select a file.', true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const wb = XLSX.read(e.target.result, { type: 'binary' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      if (type === 'claims') {
        rows.forEach(r => {
          const cust = r.Customer || r.Company || 'Unknown';
          if (['TOTAL','GRAND TOTAL','%'].includes(String(cust).toUpperCase())) return;
          if (!this.db.customers.some(c => c.name.toLowerCase() === String(cust).toLowerCase())) {
            const newC = { id: this.uid('c'), name: String(cust), category: r.Category || 'Corporate', phone: '', email: '', creditDays: 30, creditLimit: 50000, status: 'Active' };
            this.db.customers.push(newC);
            this.upsertRow('customers', this.mapCustomerToRow(newC)).catch(() => {});
          }
          const newCl = { id: this.uid('cl'), claimNo: r['Claim No']||'CLM-'+Math.floor(Math.random()*9999), customer: String(cust), category: r.Category||'Corporate', branch: (r.Branch||'ASHAIMAN').toUpperCase(), month: (r.Month||'JAN').toUpperCase(), year: Number(r.Year||2026), amount: Number(r.Amount||0), qty: Number(r.Qty||1), status: 'Submitted', errors: [], history: [] };
          this.db.claims.unshift(newCl);
          this.upsertRow('claims', this.mapClaimToRow(newCl)).catch(() => {});
        });
      }
      if (type === 'collections') {
        rows.forEach(r => {
          const cust = r.Customer || r.Company || 'Unknown';
          const newCol = { id: this.uid('rc'), receiptNo: r['Receipt No']||`RCT-${Date.now()}`, customer: String(cust), branch: (r.Branch||'ASHAIMAN').toUpperCase(), month: (r.Month||'JAN').toUpperCase(), year: Number(r.Year||2026), amount: Number(r.Amount||0), method: r.Method||'Bank Transfer', ref: r.Ref||'', date: r.Date||this.today(), receivedBy: this.user.name, notes: r.Notes||'', allocations: [], balanceAfter: this.customerBalance(String(cust)) - Number(r.Amount||0) };
          this.db.collections.unshift(newCol);
          this.upsertRow('collections', this.mapCollectionToRow(newCol)).catch(() => {});
        });
      }
      if (type === 'customers') {
        rows.forEach(r => {
          const newC = { id: this.uid('c'), name: r.Name||r.Customer, category: r.Category||'Corporate', phone: r.Phone||'', email: r.Email||'', creditDays: Number(r['Credit Days']||30), creditLimit: Number(r['Credit Limit']||50000), status: 'Active' };
          this.db.customers.push(newC);
          this.upsertRow('customers', this.mapCustomerToRow(newC)).catch(() => {});
        });
      }
      if (type === 'tariff') {
        rows.forEach(r => this.db.tariff.push({ id: this.uid('t'), item: r.Item, price: Number(r.Price||0), category: r.Category||'General' }));
      }
      this.saveDB();
      this.populateDropdowns();
      this.closeModal();
      this.toast(`Imported ${rows.length} rows into ${type}.`);
    };
    reader.readAsBinaryString(file);
  },

  exportToExcel(data, filename) {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, filename);
  },
  exportClaimsExcel() { this.exportToExcel(this.db.claims, 'Claims_Register.xlsx'); },
  exportCollectionsExcel() { this.exportToExcel(this.db.collections, 'Collections.xlsx'); },
  exportVetExcel() { this.exportToExcel(this.vetResults, 'Vet_Results.xlsx'); },
  exportVetPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text('AI Vetting Results', 14, 16);
    doc.autoTable({ startY: 22, head: [['Claim No','Item','Diagnosis','Price','Result','Reason']], body: this.vetResults.map(r=>[r.claimNo,r.item,r.diag,r.priceCheck,r.result,r.reason]) });
    doc.save('Vet_Results.pdf');
  },
  exportAdjExcel() { this.exportToExcel(this.db.adjudications, 'Adjudications.xlsx'); },
  exportSOAExcel() { this.exportToExcel(this.db.claims, 'SOA.xlsx'); },
  downloadSOAPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text(`Statement of Account - ${document.getElementById('soaCustomer').value}`, 14, 16);
    doc.save('Statement_of_Account.pdf');
  },
  exportReceivablesExcel() { this.exportToExcel(this.db.claims, 'Receivables_Schedule.xlsx'); },
  exportAgeingExcel() { this.exportToExcel(this.getOverdueCustomers().map(o=>({Customer:o.cust.name,Balance:o.balance,DaysOverdue:o.daysOverdue})), 'Ageing.xlsx'); },
  exportDemandExcel() { this.exportToExcel(this.db.demandNotices, 'Demand_Notices.xlsx'); },
  exportAdjustmentsExcel() { this.exportToExcel(this.db.adjustments, 'Adjustments.xlsx'); },
  exportPerformanceExcel() { this.exportToExcel(this.db.branches.map(b=>({Branch:b})), 'Performance.xlsx'); },
  exportAuditExcel() { this.exportToExcel(this.db.audit, 'Audit_Trail.xlsx'); },
  exportTariffExcel() { this.exportToExcel(this.db.tariff, 'Tariff_List.xlsx'); },

  downloadTemplate(type) {
    const templates = {
      claims: [{ Customer:'', Category:'NHIS', Branch:'ASHAIMAN', Month:'JAN', Year:2026, 'Claim No':'', Amount:0, Qty:1 }],
      collections: [{ Customer:'', Branch:'ASHAIMAN', Month:'JAN', Year:2026, Amount:0, Method:'Bank Transfer' }],
      customers: [{ Name:'', Category:'Corporate', Phone:'', Email:'', 'Credit Days':30, 'Credit Limit':50000 }],
      adjudication: [{ Date:'', 'Claim No':'', Customer:'', 'Item Rejected':'', Reason:'', 'Amount Rejected':0 }],
      tariff: [{ Item:'', Price:0, Category:'Drug' }]
    };
    this.exportToExcel(templates[type], `Template_${type}.xlsx`);
  },

  downloadBackup() {
    const blob = new Blob([JSON.stringify(this.db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Derra_Backup_${this.today()}.json`;
    a.click();
  },
  restoreBackup(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      this.db = JSON.parse(ev.target.result);
      this.saveDB();
      this.populateDropdowns();
      this.renderPage('settings');
      this.toast('Backup restored!');
    };
    reader.readAsText(file);
  },
  clearAllData() {
    if (!confirm('Clear ALL local data and reset to defaults?')) return;
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  }
};

window.addEventListener('DOMContentLoaded', () => App.init());
