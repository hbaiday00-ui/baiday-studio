/* ============================================================
   Baiday Studio – Customer Authentication (localStorage)
   ============================================================ */

const CustomerAuth = {

    get currentUser() {
        const id = Store.get('cf_session_id');
        if (!id) return null;
        return (Store.get('cf_customers', [])).find(c => c.id === id) || null;
    },

    /* ── Header UI ─────────────────────────────────────── */
    updateHeaderUI() {
        const user = this.currentUser;
        const signInEl = document.getElementById('nav-signin');
        const dashEl = document.getElementById('nav-dashboard');
        const userNameEl = document.getElementById('nav-username');
        if (user) {
            signInEl && signInEl.classList.add('hidden');
            dashEl && dashEl.classList.remove('hidden');
            if (userNameEl) userNameEl.textContent = user.name.split(' ')[0];
        } else {
            signInEl && signInEl.classList.remove('hidden');
            dashEl && dashEl.classList.add('hidden');
        }
    },

    /* ── Sign Up ────────────────────────────────────────── */
    signup(data) {
        const { name, email, age, password, confirm } = data;
        if (!name || !email || !age || !password) return { ok: false, err: 'All fields are required.' };
        if (password.length < 6) return { ok: false, err: 'Password must be at least 6 characters.' };
        if (password !== confirm) return { ok: false, err: 'Passwords do not match.' };
        if (isNaN(age) || age < 1 || age > 120) return { ok: false, err: 'Please enter a valid age.' };

        const list = Store.get('cf_customers', []);
        if (list.find(c => c.email.toLowerCase() === email.toLowerCase())) {
            return { ok: false, err: 'An account with this email already exists.' };
        }
        const customer = {
            id: 'CUS-' + Date.now(),
            name: name.trim(),
            email: email.trim().toLowerCase(),
            age: parseInt(age),
            password,
            createdAt: new Date().toISOString()
        };
        list.push(customer);
        Store.set('cf_customers', list);
        Store.set('cf_session_id', customer.id);
        this.updateHeaderUI();
        return { ok: true, customer };
    },

    /* ── Login ──────────────────────────────────────────── */
    login(email, password) {
        if (!email || !password) return { ok: false, err: 'Email and password are required.' };
        const customer = Store.get('cf_customers', []).find(
            c => c.email.toLowerCase() === email.toLowerCase() && c.password === password
        );
        if (!customer) return { ok: false, err: 'Incorrect email or password.' };
        Store.set('cf_session_id', customer.id);
        this.updateHeaderUI();
        return { ok: true, customer };
    },

    /* ── Logout ─────────────────────────────────────────── */
    logout() {
        Store.remove('cf_session_id');
        this.updateHeaderUI();
        App.show('home');
        toast('👋 Logged out successfully.');
    },

    /* ── Customer orders ───────────────────────────────── */
    getMyOrders() {
        const u = this.currentUser;
        if (!u) return [];
        return getOrders().filter(o => o.customerId === u.id);
    },

    deleteMyOrder(id) {
        const u = this.currentUser;
        if (!u) return false;
        const all = getOrders();
        const o = all.find(x => x.id === id);
        if (!o || o.customerId !== u.id) return false;
        Store.set('cf_orders', all.filter(x => x.id !== id));
        return true;
    }
};

/* ── Customer Dashboard Controller ──────────────────────── */
const CustomerDash = {

    /* Call this to navigate to the dashboard */
    show() {
        const user = CustomerAuth.currentUser;
        if (!user) { App.show('customer-login'); return; }
        App.show('customer-dashboard');  // App.show calls _init for us
    },

    /* Called by App.show when view == customer-dashboard */
    _init() {
        const firstLink = document.querySelector('[data-ctab="profile"]');
        this.tab('profile', firstLink);
    },

    tab(name, linkEl) {
        document.querySelectorAll('.cdash-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.cdash-link').forEach(l => l.classList.remove('active'));
        const tab = document.getElementById('cdash-' + name);
        if (tab) tab.classList.add('active');
        if (linkEl) linkEl.classList.add('active');

        if (name === 'profile') this._renderProfile();
        if (name === 'orders') this._renderOrders();
    },

    _renderProfile() {
        const u = CustomerAuth.currentUser;
        if (!u) return;
        const since = new Date(u.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
        const orders = CustomerAuth.getMyOrders();
        document.getElementById('cdash-profile-body').innerHTML = `
      <div class="profile-avatar">${u.name.slice(0, 2).toUpperCase()}</div>
      <h2 class="profile-name">${u.name}</h2>
      <p class="profile-email">${u.email}</p>
      <div class="profile-stats">
        <div class="pstat"><span>${u.age}</span><label>Age</label></div>
        <div class="pstat"><span>${orders.length}</span><label>Orders</label></div>
        <div class="pstat"><span>${since}</span><label>Member Since</label></div>
      </div>
    `;
    },

    _renderOrders() {
        const orders = CustomerAuth.getMyOrders();
        const el = document.getElementById('cdash-orders-body');
        if (!orders.length) {
            el.innerHTML = `
        <div class="empty-state">
          <div>📭</div>
          <p>No orders yet</p>
          <button class="btn btn-primary" onclick="App.show('templates')">Create Your First Flyer</button>
        </div>`;
            return;
        }
        el.innerHTML = `<div class="recent-card">${orders.map(o => `
      <div class="order-row">
        <div>
          ${o.photoThumb ? `<img src="${o.photoThumb}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:.5rem">` : ''}
          <span class="order-name">${o.name}</span>
          <br><span style="font-size:.75rem;color:var(--text-3)">${o.id}</span>
        </div>
        <div class="order-tmpl">🎨 ${o.templateName}</div>
        <div class="order-date">📅 ${fmtDate(o.submittedAt)}</div>
        <div class="order-actions">
          <button class="btn btn-danger btn-sm" onclick="CustomerDash.deleteOrder('${o.id}')">🗑️ Delete</button>
        </div>
      </div>`).join('')}</div>`;
    },

    deleteOrder(id) {
        if (!confirm('Delete this order from your history?')) return;
        if (CustomerAuth.deleteMyOrder(id)) {
            this._renderOrders();
            toast('🗑️ Order removed from history.');
        }
    }
};

/* ── Signup/Login Form Handlers ──────────────────────────── */
function handleSignup(e) {
    e.preventDefault();
    const errEl = document.getElementById('signup-error');
    const res = CustomerAuth.signup({
        name: document.getElementById('su-name').value.trim(),
        email: document.getElementById('su-email').value.trim(),
        age: document.getElementById('su-age').value.trim(),
        password: document.getElementById('su-pw').value,
        confirm: document.getElementById('su-cpw').value
    });
    if (!res.ok) {
        errEl.textContent = res.err;
        errEl.classList.remove('hidden');
        return;
    }
    errEl.classList.add('hidden');
    toast(`🎉 Welcome, ${res.customer.name}!`);
    CustomerDash.show();
}

function handleLogin(e) {
    e.preventDefault();
    const errEl = document.getElementById('login-error');
    const res = CustomerAuth.login(
        document.getElementById('li-email').value.trim(),
        document.getElementById('li-pw').value
    );
    if (!res.ok) {
        errEl.textContent = res.err;
        errEl.classList.remove('hidden');
        return;
    }
    errEl.classList.add('hidden');
    toast(`👋 Welcome back, ${res.customer.name}!`);
    CustomerDash.show();
}
