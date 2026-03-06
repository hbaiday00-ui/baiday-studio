/* ============================================================
   Baiday Studio – Database Abstraction Layer
   Uses Firestore when Firebase is configured,
   falls back to localStorage automatically.
   ============================================================ */

const DB = {
    get _fb() { return !!window.fbDB; },

    /* ── ORDERS ──────────────────────────────────────────── */
    async saveOrder(order) {
        if (this._fb) {
            await fbDB.collection('orders').doc(order.id).set(order);
        } else {
            const list = Store.get('cf_orders', []);
            list.unshift(order);
            Store.set('cf_orders', list);
        }
    },

    async getOrders() {
        if (this._fb) {
            const snap = await fbDB.collection('orders').orderBy('submittedAt', 'desc').get();
            return snap.docs.map(d => ({ ...d.data(), id: d.id }));
        }
        return Store.get('cf_orders', []);
    },

    async deleteOrder(id) {
        if (this._fb) {
            await fbDB.collection('orders').doc(id).delete();
        } else {
            Store.set('cf_orders', Store.get('cf_orders', []).filter(o => o.id !== id));
        }
    },

    async getUserOrders(uid) {
        if (this._fb) {
            const snap = await fbDB.collection('orders')
                .where('customerId', '==', uid)
                .orderBy('submittedAt', 'desc').get();
            return snap.docs.map(d => ({ ...d.data(), id: d.id }));
        }
        return Store.get('cf_orders', []).filter(o => o.customerId === uid);
    },

    /* ── CUSTOM TEMPLATES ───────────────────────────────── */
    async getCustomTemplates() {
        if (this._fb) {
            const snap = await fbDB.collection('customTemplates').get();
            return snap.docs.map(d => ({ ...d.data(), id: d.id }));
        }
        return Store.get('cf_custom_templates', []);
    },

    async saveCustomTemplate(tmpl) {
        if (this._fb) {
            await fbDB.collection('customTemplates').doc(tmpl.id).set(tmpl);
        } else {
            const list = Store.get('cf_custom_templates', []);
            const i = list.findIndex(t => t.id === tmpl.id);
            if (i >= 0) list[i] = tmpl; else list.push(tmpl);
            Store.set('cf_custom_templates', list);
        }
    },

    async deleteCustomTemplate(id) {
        if (this._fb) {
            await fbDB.collection('customTemplates').doc(id).delete();
        } else {
            Store.set('cf_custom_templates', Store.get('cf_custom_templates', []).filter(t => t.id !== id));
        }
    },

    /* ── SETTINGS ────────────────────────────────────────── */
    async getSettings(key) {
        if (this._fb) {
            const snap = await fbDB.collection('settings').doc(key).get();
            return snap.exists ? snap.data() : null;
        }
        return Store.get('cf_' + key);
    },

    async saveSettings(key, data) {
        if (this._fb) {
            await fbDB.collection('settings').doc(key).set(data, { merge: true });
        } else {
            Store.set('cf_' + key, data);
        }
    }
};
