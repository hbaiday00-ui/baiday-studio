/* ================================================================
   Baiday Studio – Main App + Canvas Engine + Admin Panel
   ================================================================ */

// ── Storage helpers ──────────────────────────────────────────────
const Store = {
    get(key, fallback = null) {
        try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
    },
    set(key, val) { localStorage.setItem(key, JSON.stringify(val)); },
    remove(key) { localStorage.removeItem(key); }
};

// ── Toast ────────────────────────────────────────────────────────
function toast(msg, dur = 3000) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.classList.add('hidden'), 350); }, dur);
}

// ── Order helpers ────────────────────────────────────────────────
function saveOrder(order) {
    const orders = Store.get('cf_orders', []);
    orders.unshift(order);
    Store.set('cf_orders', orders);
}
function getOrders() { return Store.get('cf_orders', []); }
function fmtDate(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function isToday(iso) { const d = new Date(iso), n = new Date(); return d.toDateString() === n.toDateString(); }
function isThisWeek(iso) { const d = new Date(iso), n = new Date(); return d >= new Date(n.getTime() - 7 * 86400000); }
function isThisMonth(iso) { const d = new Date(iso), n = new Date(); return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear(); }

// ── DOB days dropdown ────────────────────────────────────────────
function populateDays() {
    const sel = document.getElementById('inp-dob-day');
    if (!sel) return;
    for (let i = 1; i <= 31; i++) {
        const o = document.createElement('option');
        o.value = i;
        o.textContent = i;
        sel.appendChild(o);
    }
}

function getDOBString() {
    const day = document.getElementById('inp-dob-day')?.value;
    const month = document.getElementById('inp-dob-month')?.value;
    if (!day || !month) return '';
    return `${day} ${month}`;          // e.g. "15 March"
}

// ================================================================
//  CANVAS ENGINE
// ================================================================
const Canvas = {
    el: null, ctx: null,
    userPhoto: null,   // HTMLImageElement
    originalUserPhoto: null, // Before BG removal
    photoOffsetX: 0,
    photoOffsetY: 0,
    photoScale: 1,

    init() {
        this.el = document.getElementById('flyer-canvas');
        this.ctx = this.el.getContext('2d');
    },

    render(templateId, userData) {
        const tmpl = Templates.getById(templateId);
        if (!tmpl) return;
        const W = this.el.width, H = this.el.height;
        this.ctx.clearRect(0, 0, W, H);

        if (tmpl.draw) {
            tmpl.draw(this.ctx, W, H);
        } else if (tmpl.imageDataUrl) {
            const img = new Image();
            img.onload = () => { this.ctx.drawImage(img, 0, 0, W, H); this._overlayContent(tmpl, userData, W, H); };
            img.src = tmpl.imageDataUrl;
            return;
        }
        this._overlayContent(tmpl, userData, W, H);
    },

    _overlayContent(tmpl, userData, W, H) {
        const ctx = this.ctx;
        const ps = tmpl.photoSlot;

        if (this.userPhoto) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(ps.cx, ps.cy, ps.radius, 0, Math.PI * 2);
            ctx.clip();
            const img = this.userPhoto;
            const ar = img.width / img.height;
            const scaledR = ps.radius * this.photoScale;
            let dw, dh;
            if (ar > 1) { dh = scaledR * 2; dw = dh * ar; }
            else { dw = scaledR * 2; dh = dw / ar; }
            const dx = ps.cx - dw / 2 + this.photoOffsetX;
            const dy = ps.cy - dh / 2 + this.photoOffsetY;
            ctx.drawImage(img, dx, dy, dw, dh);
            ctx.restore();
        } else {
            ctx.save();
            ctx.beginPath();
            ctx.arc(ps.cx, ps.cy, ps.radius, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = 'rgba(255,255,255,0.07)';
            ctx.fillRect(ps.cx - ps.radius, ps.cy - ps.radius, ps.radius * 2, ps.radius * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.15)';
            ctx.font = `${ps.radius * 0.8}px serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('👤', ps.cx, ps.cy + 4);
            ctx.textBaseline = 'alphabetic';
            ctx.restore();
        }

        if (tmpl.draw) this._drawPhotoFrame(tmpl, ps);

        const ts = tmpl.textSlots;
        const name = userData.name || '';
        const message = userData.message || '';
        const dob = userData.dob || '';

        ctx.save();
        ctx.textBaseline = 'alphabetic';

        if (name && ts.name) {
            const s = ts.name;
            ctx.font = s.font; ctx.fillStyle = s.color; ctx.textAlign = s.align || 'center';
            if (s.shadowColor) { ctx.shadowColor = s.shadowColor; ctx.shadowBlur = s.shadowBlur || 0; }
            ctx.fillText(name.toUpperCase(), s.x, s.y);
        }
        if (message && ts.message) {
            const s = ts.message;
            ctx.font = s.font; ctx.fillStyle = s.color; ctx.textAlign = s.align || 'center';
            ctx.shadowBlur = 0;
            wrapText(ctx, message, s.x, s.y, s.maxWidth || 460, s.lineHeight || 26);
        }
        if (ts.date && dob) {
            ctx.font = ts.date.font; ctx.fillStyle = ts.date.color;
            ctx.textAlign = ts.date.align || 'center'; ctx.shadowBlur = 0;
            ctx.fillText('🎂 ' + dob, ts.date.x, ts.date.y);
        }
        ctx.restore();
    },

    _drawPhotoFrame(tmpl, ps) {
        const ctx = this.ctx;
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(ps.cx, ps.cy, ps.radius + 1, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    },

    download(fmt, quality, filename) {
        const link = document.createElement('a');
        const type = fmt === 'png' ? 'image/png' : 'image/jpeg';
        link.download = (filename || 'birthday-flyer') + '.' + fmt;
        link.href = this.el.toDataURL(type, quality);
        link.click();
    },

    getDataUrl() { return this.el.toDataURL('image/png'); }
};

// ================================================================
//  MAIN APP CONTROLLER
// ================================================================
const App = {
    selectedTemplateId: null,
    _rendered: false,
    _currentWish: '',

    init() {
        Templates.init();
        Canvas.init();
        populateDays();
        this._renderHomeTemplates();
        this._renderTemplatesPage();
        this._loadAdminSettings();
        CustomerAuth.updateHeaderUI();
        this.show('home');
    },

    show(viewId) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        const el = document.getElementById('view-' + viewId);
        if (el) el.classList.add('active');
        if (viewId === 'admin-dashboard') Admin.refresh();
        if (viewId === 'templates') this._renderTemplatesPage();
        if (viewId === 'customer-dashboard') CustomerDash._init();
        window.scrollTo(0, 0);
    },

    // ── Template rendering ──────────────────────────────────────
    _renderHomeTemplates() {
        const grid = document.getElementById('home-template-grid');
        grid.innerHTML = '';
        Templates.getAll().forEach(tmpl => grid.appendChild(this._makeTemplateCard(tmpl, true)));
    },

    _renderTemplatesPage() {
        const grid = document.getElementById('templates-grid');
        grid.innerHTML = '';
        Templates.getAll().forEach(tmpl => grid.appendChild(this._makeTemplateCard(tmpl, false)));
    },

    _makeTemplateCard(tmpl, small) {
        const card = document.createElement('div');
        card.className = 'tmpl-card' + (this.selectedTemplateId === tmpl.id ? ' selected' : '');
        card.id = 'tmpl-card-' + tmpl.id;
        const W = small ? 240 : 300, H = Math.round(W * 4 / 3);
        const canvasWrap = document.createElement('div');
        canvasWrap.className = 'tmpl-canvas-wrap';
        const cvs = document.createElement('canvas');
        cvs.width = W; cvs.height = H;
        const badge = document.createElement('div');
        badge.className = 'tmpl-selected-badge';
        badge.textContent = '✓ Selected';
        canvasWrap.append(cvs, badge);
        const info = document.createElement('div');
        info.className = 'tmpl-info';
        info.innerHTML = `<h3>${tmpl.name}</h3><p>${tmpl.category}</p>`;
        const btn = document.createElement('button');
        btn.className = 'btn btn-primary tmpl-select-btn';
        btn.textContent = this.selectedTemplateId === tmpl.id ? '✓ Selected' : 'Use This Template';
        btn.onclick = () => this.selectTemplate(tmpl.id);
        card.append(canvasWrap, info, btn);
        requestAnimationFrame(() => {
            if (tmpl.draw) tmpl.draw(cvs.getContext('2d'), W, H);
            else if (tmpl.imageDataUrl) {
                const img = new Image();
                img.onload = () => cvs.getContext('2d').drawImage(img, 0, 0, W, H);
                img.src = tmpl.imageDataUrl;
            }
        });
        return card;
    },

    selectTemplate(id) {
        this.selectedTemplateId = id;
        this._renderHomeTemplates();
        this._renderTemplatesPage();
        this._updateChosenTemplateInfo();
        this.show('customize');
        this._initCanvasPlaceholder();
        this.updatePreview();
    },

    _initCanvasPlaceholder() {
        const ph = document.getElementById('canvas-ph');
        if (this.selectedTemplateId) {
            ph.classList.add('hidden');
            Canvas.render(this.selectedTemplateId, this._getUserData());
            this._rendered = true;
        }
    },

    _updateChosenTemplateInfo() {
        const el = document.getElementById('chosen-template');
        const tmpl = Templates.getById(this.selectedTemplateId);
        if (!tmpl) { el.innerHTML = '<span style="color:var(--text-3)">No template selected</span>'; return; }
        const W = 50, H = 67;
        const cvs = document.createElement('canvas');
        cvs.width = W; cvs.height = H;
        el.innerHTML = '';
        el.append(cvs, Object.assign(document.createElement('span'), { textContent: tmpl.name }));
        requestAnimationFrame(() => {
            if (tmpl.draw) tmpl.draw(cvs.getContext('2d'), W, H);
            else if (tmpl.imageDataUrl) {
                const img = new Image();
                img.onload = () => cvs.getContext('2d').drawImage(img, 0, 0, W, H);
                img.src = tmpl.imageDataUrl;
            }
        });
    },

    // ── Photo upload ────────────────────────────────────────────
    onPhoto(event) {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                Canvas.userPhoto = img;
                Canvas.originalUserPhoto = img;
                Canvas.photoOffsetX = 0; Canvas.photoOffsetY = 0; Canvas.photoScale = 1;
                this._resetSliders();
                document.getElementById('upload-ph').classList.add('hidden');
                const thumb = document.getElementById('photo-thumb');
                thumb.src = e.target.result;
                thumb.classList.remove('hidden');
                document.getElementById('photo-controls').classList.remove('hidden');
                const removeBgBtn = document.getElementById('remove-bg-btn');
                if (removeBgBtn) removeBgBtn.textContent = '✂️ Remove Background';
                this.updatePreview();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    },

    // ── Photo position controls ──────────────────────────────────
    updatePhotoPos() {
        Canvas.photoOffsetX = parseInt(document.getElementById('ctrl-x').value);
        Canvas.photoOffsetY = parseInt(document.getElementById('ctrl-y').value);
        Canvas.photoScale = parseInt(document.getElementById('ctrl-z').value) / 100;
        this.updatePreview();
    },

    resetPhotoPos() {
        Canvas.photoOffsetX = 0; Canvas.photoOffsetY = 0; Canvas.photoScale = 1;
        this._resetSliders();
        this.updatePreview();
    },

    _resetSliders() {
        const x = document.getElementById('ctrl-x');
        const y = document.getElementById('ctrl-y');
        const z = document.getElementById('ctrl-z');
        if (x) x.value = 0;
        if (y) y.value = 0;
        if (z) z.value = 100;
    },

    // ── Background Removal ───────────────────────────────────────
    async removeBg() {
        if (!Canvas.userPhoto) { toast('⚠️ Please upload a photo first'); return; }
        if (!window._bgRemoval) { toast('⏳ BG removal is loading, please try again in a moment'); return; }

        const btn = document.getElementById('remove-bg-btn');
        btn.textContent = '⏳ Processing…';
        btn.disabled = true;

        try {
            const tmpCvs = document.createElement('canvas');
            tmpCvs.width = Canvas.userPhoto.width;
            tmpCvs.height = Canvas.userPhoto.height;
            tmpCvs.getContext('2d').drawImage(Canvas.userPhoto, 0, 0);
            const blob = await new Promise(res => tmpCvs.toBlob(res, 'image/png'));
            const result = await window._bgRemoval(blob, {
                publicPath: 'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.4.5/dist/'
            });
            const url = URL.createObjectURL(result);
            const img = new Image();
            img.onload = () => {
                Canvas.userPhoto = img;
                URL.revokeObjectURL(url);
                this.updatePreview();
                toast('✅ Background removed!');
                btn.textContent = '✔️ BG Removed';
                btn.disabled = false;
            };
            img.src = url;
        } catch (e) {
            console.error(e);
            toast('❌ Background removal failed. Please try again.');
            btn.textContent = '✂️ Remove Background';
            btn.disabled = false;
        }
    },

    // ── Form helpers ────────────────────────────────────────────
    _getUserData() {
        return {
            name: document.getElementById('inp-name').value.trim(),
            dob: getDOBString(),
            message: document.getElementById('inp-msg').value.trim()
        };
    },

    countChars() {
        const val = document.getElementById('inp-msg').value;
        document.getElementById('char-n').textContent = val.length;
    },

    updatePreview() {
        if (!this.selectedTemplateId) return;
        document.getElementById('canvas-ph').classList.add('hidden');
        Canvas.render(this.selectedTemplateId, this._getUserData());
        this._rendered = true;
    },

    // ── Wish Generator ───────────────────────────────────────────
    openWishModal() {
        const relSel = document.getElementById('wish-rel');
        const toneSel = document.getElementById('wish-tone');
        if (!relSel.options.length) {
            WishGen.relationships.forEach(r => { const o = new Option(r.label, r.value); relSel.add(o); });
            WishGen.tones.forEach(t => { const o = new Option(t.label, t.value); toneSel.add(o); });
        }
        this.previewWish();
        document.getElementById('wish-modal').classList.remove('hidden');
    },

    previewWish() {
        const name = document.getElementById('inp-name').value.trim();
        const rel = document.getElementById('wish-rel')?.value || 'general';
        const tone = document.getElementById('wish-tone')?.value || 'heartfelt';
        this._currentWish = WishGen.generate({ name, relationship: rel, tone });
        document.getElementById('wish-preview').textContent = this._currentWish;
    },

    nextWish() {
        const name = document.getElementById('inp-name').value.trim();
        this._currentWish = WishGen.next(name);
        document.getElementById('wish-preview').textContent = this._currentWish;
    },

    applyWish() {
        const ta = document.getElementById('inp-msg');
        ta.value = this._currentWish.slice(0, 160);
        this.countChars();
        this.closeWishModal();
        this.updatePreview();
        toast('✅ Wish applied!');
    },

    closeWishModal() { document.getElementById('wish-modal').classList.add('hidden'); },

    // ── Download Modal ───────────────────────────────────────────
    openDownloadModal() {
        if (!this._rendered) { toast('⚠️ Generate your flyer first'); return; }
        document.getElementById('dl-modal').classList.remove('hidden');
    },

    closeDownloadModal() { document.getElementById('dl-modal').classList.add('hidden'); },

    download(fmt, quality) {
        const name = (document.getElementById('inp-name').value.trim() || 'birthday')
            .toLowerCase().replace(/\s+/g, '-');
        Canvas.download(fmt, quality, name + '-flyer');
        this.closeDownloadModal();
        toast('✅ Flyer downloaded!');
    },

    // ── Generate (show download buttons) ───────────────────────
    generateFlyer() {
        if (!this.selectedTemplateId) { toast('⚠️ Please select a template first'); this.show('templates'); return; }
        this.updatePreview();
        document.getElementById('preview-btns').classList.remove('hidden');
        toast('🎉 Your flyer is ready! Download or submit your order.');
        document.getElementById('preview-btns').scrollIntoView({ behavior: 'smooth' });
    },

    // ── Submit Order ────────────────────────────────────────────
    submitOrder() {
        if (!this._rendered) { toast('⚠️ Generate your flyer first'); return; }
        const data = this._getUserData();
        if (!data.name) { toast('⚠️ Please enter a name'); return; }
        const tmpl = Templates.getById(this.selectedTemplateId);
        const user = CustomerAuth.currentUser;
        const order = {
            id: 'ORD-' + Date.now(),
            name: data.name,
            dob: data.dob,
            message: data.message,
            templateId: this.selectedTemplateId,
            templateName: tmpl ? tmpl.name : this.selectedTemplateId,
            photo: null,
            submittedAt: new Date().toISOString(),
            status: 'pending',
            customerId: user ? user.id : null,
            customerName: user ? user.name : null
        };
        try {
            const tc = document.createElement('canvas');
            tc.width = 80; tc.height = 80;
            if (Canvas.userPhoto) {
                const ctx = tc.getContext('2d');
                ctx.beginPath(); ctx.arc(40, 40, 40, 0, Math.PI * 2); ctx.clip();
                ctx.drawImage(Canvas.userPhoto, 0, 0, 80, 80);
                order.photoThumb = tc.toDataURL('image/jpeg', 0.6);
            }
        } catch (e) { }
        saveOrder(order);
        this._notifyAdmin(order);
        document.getElementById('success-info').innerHTML = `
          <strong>Order ID:</strong> ${order.id}<br>
          <strong>Name:</strong> ${order.name}<br>
          <strong>Template:</strong> ${order.templateName}<br>
          <strong>Submitted:</strong> ${fmtDate(order.submittedAt)}
        `;
        this.show('success');
    },

    _notifyAdmin(order) {
        const cfg = Store.get('cf_email_settings');
        if (cfg && cfg.serviceId && cfg.templateId && cfg.publicKey) {
            if (typeof emailjs !== 'undefined') {
                emailjs.init(cfg.publicKey);
                emailjs.send(cfg.serviceId, cfg.templateId, {
                    to_email: cfg.adminEmail || '',
                    order_id: order.id,
                    customer_name: order.name,
                    template_name: order.templateName,
                    submitted_at: fmtDate(order.submittedAt)
                }).catch(console.warn);
            }
        }
    },

    _loadAdminSettings() {
        const biz = Store.get('cf_biz_settings');
        if (biz && biz.name) {
            document.querySelector('.logo-text').textContent = biz.name;
            document.title = biz.name + ' – Birthday Flyers';
        }
        const email = Store.get('cf_email_settings');
        if (email) {
            const map = { serviceId: 'ejs-service', templateId: 'ejs-template', publicKey: 'ejs-key', adminEmail: 'admin-email' };
            Object.entries(map).forEach(([key, id]) => {
                const el = document.getElementById(id);
                if (el) el.value = email[key] || '';
            });
        }
    }
};

// ================================================================
//  ADMIN PANEL
// ================================================================
const Admin = {
    _pw: null,
    _pendingTmplFile: null,

    get password() { return Store.get('cf_admin_pw') || 'admin123'; },
    set password(v) { Store.set('cf_admin_pw', v); },

    login(e) {
        e.preventDefault();
        const pw = document.getElementById('admin-pw').value;
        const errEl = document.getElementById('admin-error');
        if (pw === this.password) {
            errEl.classList.add('hidden');
            document.getElementById('admin-pw').value = '';
            App.show('admin-dashboard');
            this.refresh();
        } else {
            errEl.classList.remove('hidden');
        }
    },

    logout() { App.show('home'); toast('Logged out.'); },

    tab(tabId, linkEl) {
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.admin-link').forEach(l => l.classList.remove('active'));
        document.getElementById('tab-' + tabId).classList.add('active');
        if (linkEl) linkEl.classList.add('active');
        if (tabId === 'overview') this._renderOverview();
        if (tabId === 'orders') this._renderOrders();
        if (tabId === 'templates') this._renderAdminTemplates();
        if (tabId === 'settings') this._loadSettings();
    },

    refresh() { this._renderOverview(); this._updateOrdersBadge(); },

    _renderOverview() {
        const orders = getOrders();
        const today = orders.filter(o => isToday(o.submittedAt)).length;
        const week = orders.filter(o => isThisWeek(o.submittedAt)).length;
        const cards = [
            { icon: '📦', val: orders.length, lbl: 'Total Orders' },
            { icon: '📅', val: today, lbl: 'Orders Today' },
            { icon: '📈', val: week, lbl: 'This Week' },
            { icon: '🎨', val: Templates.getAll().length, lbl: 'Templates' }
        ];
        document.getElementById('analytics-grid').innerHTML = cards.map(c => `
          <div class="analytics-card"><div class="icon">${c.icon}</div><div class="val">${c.val}</div><div class="lbl">${c.lbl}</div></div>
        `).join('');
        this._drawOrdersChart(orders);
        this._renderPopular(orders);
        const recentEl = document.getElementById('recent-orders');
        const recent = orders.slice(0, 5);
        recentEl.innerHTML = recent.length
            ? recent.map(o => this._orderRow(o)).join('')
            : '<div class="empty-state"><div>📭</div><p>No orders yet</p></div>';
    },

    _drawOrdersChart(orders) {
        const canvas = document.getElementById('orders-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date(); d.setDate(d.getDate() - i);
            days.push({ label: d.toLocaleDateString('en', { weekday: 'short' }), date: d.toDateString(), count: 0 });
        }
        orders.forEach(o => { const d = days.find(x => x.date === new Date(o.submittedAt).toDateString()); if (d) d.count++; });
        const maxCount = Math.max(...days.map(d => d.count), 1);
        const barW = (W - 60) / 7;
        const chartH = H - 40;
        ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(0, 0, W, H);
        days.forEach((day, i) => {
            const x = 30 + i * barW + barW * 0.15;
            const bw = barW * 0.7;
            const bh = (day.count / maxCount) * (chartH - 20);
            const y = chartH - bh;
            const grad = ctx.createLinearGradient(0, y, 0, chartH);
            grad.addColorStop(0, '#7C3AED'); grad.addColorStop(1, '#EC4899');
            ctx.fillStyle = grad;
            ctx.beginPath(); roundRect(ctx, x, y, bw, bh, 4); ctx.fill();
            if (day.count > 0) { ctx.fillStyle = '#E2E8F0'; ctx.font = '11px Outfit,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(day.count, x + bw / 2, y - 5); }
            ctx.fillStyle = '#64748B'; ctx.font = '10px Outfit,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(day.label, x + bw / 2, H - 5);
        });
    },

    _renderPopular(orders) {
        const counts = {};
        orders.forEach(o => { counts[o.templateName] = (counts[o.templateName] || 0) + 1; });
        const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
        const maxC = sorted[0]?.[1] || 1;
        const el = document.getElementById('popular-list');
        if (!sorted.length) { el.innerHTML = '<p style="color:var(--text-3);font-size:.9rem">No data yet</p>'; return; }
        el.innerHTML = sorted.map(([name, cnt]) => `
          <div class="popular-item">
            <span class="popular-label">${name}</span>
            <div class="popular-bar-wrap"><div class="popular-bar" style="width:${(cnt / maxC) * 100}%"></div></div>
            <span class="popular-count">${cnt}</span>
          </div>`).join('');
    },

    _updateOrdersBadge() {
        const badge = document.getElementById('orders-badge');
        const today = getOrders().filter(o => isToday(o.submittedAt)).length;
        badge.textContent = today > 0 ? today : '';
    },

    _renderOrders(filter = 'all') {
        let orders = getOrders();
        if (filter === 'today') orders = orders.filter(o => isToday(o.submittedAt));
        else if (filter === 'week') orders = orders.filter(o => isThisWeek(o.submittedAt));
        else if (filter === 'month') orders = orders.filter(o => isThisMonth(o.submittedAt));
        const el = document.getElementById('orders-list');
        el.innerHTML = orders.length
            ? `<div class="recent-card">${orders.map(o => this._orderRow(o, true)).join('')}</div>`
            : '<div class="empty-state"><div>📭</div><p>No orders found</p></div>';
    },

    filterOrders() {
        this._renderOrders(document.getElementById('order-filter').value);
    },

    _orderRow(order, showDelete = false) {
        return `<div class="order-row">
          <div>
            ${order.photoThumb ? `<img src="${order.photoThumb}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:.5rem">` : ''}
            <span class="order-name">${order.name}</span>
            <br><span style="font-size:.75rem;color:var(--text-3)">${order.id}</span>
          </div>
          <div class="order-tmpl">🎨 ${order.templateName}</div>
          <div class="order-date">📅 ${fmtDate(order.submittedAt)}</div>
          <div class="order-actions">
            <button class="btn btn-ghost btn-sm" onclick="Admin.viewOrder('${order.id}')">View</button>
            ${showDelete ? `<button class="btn btn-danger btn-sm" onclick="Admin.deleteOrder('${order.id}')">Delete</button>` : ''}
          </div>
        </div>`;
    },

    viewOrder(id) {
        const order = getOrders().find(o => o.id === id);
        if (!order) return;
        document.getElementById('order-detail').innerHTML = `
          <div style="display:flex;gap:1.5rem;align-items:flex-start;flex-wrap:wrap">
            ${order.photoThumb ? `<img src="${order.photoThumb}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:3px solid var(--purple)">` : ''}
            <div style="flex:1"><table style="border-collapse:collapse;width:100%">
              ${[['Order ID', order.id], ['Name', order.name], ['Birthday', order.dob || '—'],
            ['Template', order.templateName], ['Message', order.message || '—'],
            ['Submitted', fmtDate(order.submittedAt)], ['Status', order.status],
            ['Customer', order.customerName || '(guest)']
            ].map(([k, v]) => `<tr><td style="padding:.5rem 1rem .5rem 0;color:var(--text-3);font-size:.85rem;white-space:nowrap">${k}</td><td style="padding:.5rem 0;font-size:.9rem">${v}</td></tr>`).join('')}
            </table></div>
          </div>`;
        document.getElementById('order-modal').classList.remove('hidden');
    },

    closeOrderModal() { document.getElementById('order-modal').classList.add('hidden'); },

    deleteOrder(id) {
        if (!confirm('Delete this order?')) return;
        Store.set('cf_orders', getOrders().filter(o => o.id !== id));
        this._renderOrders(document.getElementById('order-filter')?.value || 'all');
        this._updateOrdersBadge();
        toast('🗑️ Order deleted');
    },

    _renderAdminTemplates() {
        const grid = document.getElementById('admin-tmpl-grid');
        grid.innerHTML = '';
        Templates.getAll().forEach(tmpl => {
            const card = document.createElement('div');
            card.className = 'admin-tmpl-card';
            const W = 180, H = 240;
            const cvs = document.createElement('canvas');
            cvs.width = W; cvs.height = H;
            const isBuiltIn = !tmpl.imageDataUrl;
            const info = document.createElement('div');
            info.className = 'admin-tmpl-info';
            info.innerHTML = `
              <h4>${tmpl.name}</h4><p>${tmpl.category} ${isBuiltIn ? '• Built-in' : '• Custom'}</p>
              <div class="tmpl-actions">
                ${!isBuiltIn ? `<button class="btn btn-danger btn-sm" onclick="Admin.deleteTmpl('${tmpl.id}')">Delete</button>`
                    : `<span style="font-size:.75rem;color:var(--text-3)">Cannot delete built-in</span>`}
              </div>`;
            card.append(cvs, info);
            grid.appendChild(card);
            requestAnimationFrame(() => {
                if (tmpl.draw) tmpl.draw(cvs.getContext('2d'), W, H);
                else if (tmpl.imageDataUrl) {
                    const img = new Image();
                    img.onload = () => cvs.getContext('2d').drawImage(img, 0, 0, W, H);
                    img.src = tmpl.imageDataUrl;
                }
            });
        });
    },

    openModal() {
        document.getElementById('upload-modal').classList.remove('hidden');
        document.getElementById('tmpl-name').value = '';
        document.getElementById('tmpl-preview').classList.add('hidden');
        this._pendingTmplFile = null;
    },
    closeModal() { document.getElementById('upload-modal').classList.add('hidden'); this._pendingTmplFile = null; },

    previewTmpl(event) {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            this._pendingTmplFile = e.target.result;
            const img = document.getElementById('tmpl-preview');
            img.src = e.target.result;
            img.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    },

    saveTmpl() {
        const name = document.getElementById('tmpl-name').value.trim();
        const pos = document.querySelector('input[name="ppos"]:checked')?.value || 'top-center';
        if (!name) { toast('⚠️ Please enter a template name'); return; }
        if (!this._pendingTmplFile) { toast('⚠️ Please select an image'); return; }
        const W = 600, H = 800;
        let photoSlot;
        if (pos === 'top-center') photoSlot = { cx: 300, cy: 260, radius: 110 };
        else if (pos === 'center') photoSlot = { cx: 300, cy: 390, radius: 110 };
        else photoSlot = { cx: 160, cy: 260, radius: 100 };
        const tmpl = {
            id: 'custom-' + Date.now(), name, category: 'Custom',
            imageDataUrl: this._pendingTmplFile, photoSlot,
            textSlots: {
                name: { x: 300, y: 490, font: 'bold 32px Outfit,sans-serif', color: '#FFFFFF', align: 'center', maxWidth: 480 },
                message: { x: 300, y: 535, font: '500 17px Outfit,sans-serif', color: '#E2E8F0', align: 'center', maxWidth: 480, lineHeight: 26 },
                date: { x: 300, y: 640, font: '600 15px Outfit,sans-serif', color: '#FDE68A', align: 'center', maxWidth: 400 }
            }
        };
        Templates.addCustom(tmpl);
        this.closeModal();
        this._renderAdminTemplates();
        App._renderTemplatesPage();
        App._renderHomeTemplates();
        toast('✅ Template "' + name + '" uploaded!');
    },

    deleteTmpl(id) {
        if (!confirm('Delete this template?')) return;
        Templates.removeCustom(id);
        this._renderAdminTemplates();
        App._renderTemplatesPage();
        App._renderHomeTemplates();
        toast('🗑️ Template deleted');
    },

    _loadSettings() {
        const email = Store.get('cf_email_settings') || {};
        const map = { serviceId: 'ejs-service', templateId: 'ejs-template', publicKey: 'ejs-key', adminEmail: 'admin-email' };
        Object.entries(map).forEach(([key, id]) => { const el = document.getElementById(id); if (el) el.value = email[key] || ''; });
        const biz = Store.get('cf_biz_settings') || {};
        const bn = document.getElementById('biz-name'); if (bn) bn.value = biz.name || '';
        const bt = document.getElementById('biz-tag'); if (bt) bt.value = biz.tagline || '';
    },

    changePassword(e) {
        e.preventDefault();
        const cur = document.getElementById('cur-pw').value;
        const nw = document.getElementById('new-pw').value;
        const cf = document.getElementById('cfg-pw').value;
        if (cur !== this.password) { toast('⚠️ Current password is incorrect'); return; }
        if (nw !== cf) { toast('⚠️ New passwords do not match'); return; }
        if (nw.length < 6) { toast('⚠️ Password must be at least 6 characters'); return; }
        this.password = nw;
        ['cur-pw', 'new-pw', 'cfg-pw'].forEach(id => document.getElementById(id).value = '');
        toast('✅ Password updated!');
    },

    saveEmail() {
        Store.set('cf_email_settings', {
            serviceId: document.getElementById('ejs-service').value.trim(),
            templateId: document.getElementById('ejs-template').value.trim(),
            publicKey: document.getElementById('ejs-key').value.trim(),
            adminEmail: document.getElementById('admin-email').value.trim()
        });
        toast('✅ Email settings saved!');
    },

    testEmail() {
        const cfg = Store.get('cf_email_settings');
        if (!cfg || !cfg.serviceId) { toast('⚠️ Please save email settings first'); return; }
        if (typeof emailjs === 'undefined') { toast('ℹ️ EmailJS not loaded. Add the script to index.html.'); return; }
        emailjs.init(cfg.publicKey);
        emailjs.send(cfg.serviceId, cfg.templateId, { to_email: cfg.adminEmail, order_id: 'TEST', customer_name: 'Test', template_name: 'Test Template', submitted_at: new Date().toLocaleString() })
            .then(() => toast('✅ Test email sent!'))
            .catch(err => toast('❌ Email failed: ' + err.text));
    },

    saveBiz() {
        const settings = {
            name: document.getElementById('biz-name').value.trim(),
            tagline: document.getElementById('biz-tag').value.trim()
        };
        Store.set('cf_biz_settings', settings);
        if (settings.name) {
            document.querySelector('.logo-text').textContent = settings.name;
            document.title = settings.name + ' – Birthday Flyers';
        }
        toast('✅ Business info saved!');
    }
};

// ── BOOT ──────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => App.init());
