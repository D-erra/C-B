/* ============================================================================
 * Derra® — Claims Book (Upgraded Patch for app.js)
 * Drop this into your existing App object (replacing matching methods) or use
 * as the complete AI-upload, PWA-install, and scoped-print layer.
 * ============================================================================ */

const AppPatch = {
  // 1. PWA Install (Android Chromium + iOS Safari/fallback instructions)
  bindPWAInstall() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
    });
    const btn = document.getElementById('installAppBtn');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      if (this.deferredInstallPrompt) {
        this.deferredInstallPrompt.prompt();
        const choice = await this.deferredInstallPrompt.userChoice;
        this.deferredInstallPrompt = null;
        if (choice?.outcome === 'accepted') this.toast('Derra® Claims Book installed.');
        return;
      }
      const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
      this.openModal('Install Derra® Claims Book', `
        <div class="alert alert-warning" style="margin-bottom:10px;">
          ${isIOS
            ? 'On iPhone/iPad (Safari): tap <strong>Share</strong> (square with up arrow) → <strong>Add to Home Screen</strong>.'
            : 'On Android/Desktop: open the browser menu (⋮) → <strong>Install App</strong> or <strong>Add to Home Screen</strong>. Requires HTTPS hosting.'}
        </div>
        <p class="helper-text">Make sure <code>manifest.json</code> and <code>sw.js</code> are hosted alongside <code>index.html</code>.</p>
      `);
    });
  },

  // 2. Complete Scoped Print Stage (Letterhead + Landscape Matrix + Auto-Cleanup)
  escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
  },

  printHtml(html, { landscape = false, title = 'Derra® Claims Book' } = {}) {
    const stage = document.getElementById('printStage');
    if (!stage) return window.print();
    this.showBuffer('Preparing print layout...');
    stage.dataset.orientation = landscape ? 'landscape' : 'portrait';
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
      delete stage.dataset.orientation;
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);

    setTimeout(() => {
      this.hideBuffer();
      window.print();
      setTimeout(cleanup, 1200);
    }, 250);
  },

  printElement(tableId, title) {
    const tbl = document.getElementById(tableId);
    if (!tbl) return this.toast('Nothing to print.', true);
    const colCount = tbl.querySelectorAll('thead th').length;
    this.printHtml(`<div class="table-wrap">${tbl.outerHTML}</div>`, {
      landscape: colCount >= 7,
      title
    });
  },

  printSOA() {
    const out = document.getElementById('soaOutput')?.innerHTML || '';
    if (!out.trim()) return this.toast('Generate an SOA first.', true);
    this.printHtml(out, { landscape: false, title: `Statement of Account — ${soaCustomer?.value || ''}` });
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

  // 3. AI Upload: Auto-Create Customer + Multi-Month & Branch Allocation
  normalizeBranch(raw) {
    const clean = String(raw || '').trim().toUpperCase();
    if (!clean) return this.db.branches[0] || 'ASHAIMAN';
    const exact = this.db.branches.find(b => b === clean || b.includes(clean) || clean.includes(b));
    if (exact) return exact;
    this.db.branches.push(clean);
    return clean;
  },

  matchOrCreateCustomer(rawName, categoryHint, autoCreate) {
    const clean = String(rawName || '').trim();
    if (!clean) return null;
    const lower = clean.toLowerCase();
    let cust = this.db.customers.find(c => c.name.toLowerCase() === lower)
      || this.db.customers.find(c => c.name.toLowerCase().includes(lower) || lower.includes(c.name.toLowerCase()));
    if (!cust && autoCreate) {
      const cat = CATEGORIES.includes(categoryHint)
        ? categoryHint
        : /nhis/i.test(clean) ? 'NHIS' : /insur|health|acacia|apex|nationwide|premier/i.test(clean) ? 'Private Insurance' : 'Corporate';
      cust = {
        id: this.uid('c'),
        name: clean,
        category: cat,
        contact: '',
        phone: '',
        email: '',
        address: '',
        creditDays: cat === 'NHIS' ? 60 : 30,
        creditLimit: 100000,
        status: 'Active',
        exclusions: [],
        exclusionFileName: ''
      };
      this.db.customers.push(cust);
    }
    return cust;
  },

  async prepareAIUpload(file) {
    if (!file) return;
    await this.withBuffer('Analyzing columns, branches & monthly allocations...', async () => {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      const cols = Object.keys(rows[0] || {});
      const findCol = (aliases) => cols.find(c => aliases.some(a => c.toLowerCase().includes(a))) || '';

      const monthCols = cols.filter(c => MONTHS.includes(c.trim().toUpperCase().slice(0, 3)));
      const map = {
        customer: findCol(['customer','company','payer','insurer','scheme']),
        category: findCol(['category','scheme type','group']),
        claimNo: findCol(['claim no','claim_no','claimno','ref','invoice']),
        branch: findCol(['branch','facility','clinic','location']),
        month: findCol(['month','period']),
        year: findCol(['year','yr']),
        amount: findCol(['amount','sum','total','value']),
        qty: findCol(['qty','quantity','count']),
        diagnosis: findCol(['diag','icd']),
        items: findCol(['item','drug','service'])
      };

      this.pendingAIUpload = { rows, cols, monthCols, map };

      const preview = rows.slice(0, 8).map(r => {
        const cust = String(r[map.customer] || '').trim();
        const br = String(r[map.branch] || this.db.branches[0] || 'ASHAIMAN').trim();
        const allocSum = monthCols.length
          ? monthCols.reduce((s, m) => s + Number(r[m] || 0), 0)
          : Number(r[map.amount] || 0);
        const existing = this.db.customers.some(c => c.name.toLowerCase() === cust.toLowerCase());
        const status = !cust || allocSum <= 0
          ? '<span class="pill pill-red">Check row</span>'
          : existing
            ? '<span class="pill pill-green">Matched</span>'
            : '<span class="pill pill-yellow">Auto-create</span>';
        return `<tr><td>${this.escapeHtml(r[map.claimNo] || '-')}</td><td>${this.escapeHtml(cust || 'Missing')}</td><td>${this.escapeHtml(br)}</td><td>${monthCols.length ? `${monthCols.length} months` : this.escapeHtml(r[map.month] || 'JAN')}</td><td>${this.fmt(allocSum)}</td><td>${status}</td></tr>`;
      }).join('');

      document.getElementById('aiUploadPreview').innerHTML = `
        <div class="alert alert-warning" style="margin-bottom:10px;">
          Detected <strong>${rows.length}</strong> rows${monthCols.length ? ` and <strong>${monthCols.length} monthly columns</strong> (${monthCols.join(', ')}) for multi-month allocation` : ''}.
        </div>
        <label class="checkbox-inline" style="margin-bottom:8px;">
          <input type="checkbox" id="aiAutoCreateCust" checked />Auto-create missing customers &amp; normalize branches
        </label>
        <div class="table-wrap"><table class="table"><thead><tr><th>Claim No</th><th>Customer</th><th>Branch</th><th>Period</th><th>Allocated</th><th>AI Action</th></tr></thead><tbody>${preview}</tbody></table></div>
        <button type="button" class="btn btn-primary" style="margin-top:12px;" onclick="App.commitAIUpload()">Confirm &amp; Allocate All Rows</button>
      `;
    });
  },

  commitAIUpload() {
    if (!this.pendingAIUpload) return;
    const { rows, monthCols, map } = this.pendingAIUpload;
    const autoCreate = document.getElementById('aiAutoCreateCust')?.checked ?? true;
    let imported = 0, createdCustomers = 0;

    rows.forEach((r, idx) => {
      const custName = String(r[map.customer] || '').trim();
      if (!custName) return;
      const beforeCount = this.db.customers.length;
      const cust = this.matchOrCreateCustomer(custName, r[map.category], autoCreate);
      if (!cust) return;
      if (this.db.customers.length > beforeCount) createdCustomers++;

      const branch = this.normalizeBranch(r[map.branch]);
      const year = Number(r[map.year] || 2026);
      const baseNo = String(r[map.claimNo] || `CLM-${year}-${String(this.db.claims.length + imported + 1).padStart(3,'0')}`);

      const allocations = monthCols.length
        ? monthCols.map(mc => ({ month: mc.trim().toUpperCase().slice(0,3), amount: Number(r[mc] || 0) })).filter(a => a.amount > 0)
        : [{ month: String(r[map.month] || 'JAN').trim().toUpperCase().slice(0,3), amount: Number(r[map.amount] || 0) }].filter(a => a.amount > 0);

      allocations.forEach((alloc, aIdx) => {
        const claimNo = allocations.length > 1 ? `${baseNo}-${alloc.month}` : baseNo;
        this.db.claims.unshift({
          id: this.uid('cl'),
          claimNo,
          customer: cust.name,
          category: cust.category,
          branch,
          month: MONTHS.includes(alloc.month) ? alloc.month : 'JAN',
          year,
          amount: alloc.amount,
          qty: Number(r[map.qty] || 1),
          type: 'OPD',
          diagnosis: String(r[map.diagnosis] || ''),
          items: String(r[map.items] || ''),
          date: this.today(),
          status: 'Submitted',
          errors: [],
          history: [{ date: this.today(), status: 'Submitted', by: this.user?.name || 'AI Upload', note: `Row ${idx + 1} alloc ${aIdx + 1}` }]
        });
        imported++;
      });
    });

    this.pendingAIUpload = null;
    this.saveDB();
    this.populateDropdowns();
    this.renderBranchPicker('vetBranchPicker', ['ALL']);
    this.closeModal();
    this.renderClaims();
    this.renderReceivables();
    this.log('AI Upload', `Allocated ${imported} claim entries; auto-created ${createdCustomers} customers`);
    this.toast(`Allocated ${imported} entries (${createdCustomers} new customers created).`);
  }
};
