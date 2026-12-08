// ===== EDIT THESE TWO LINES =====
// Paste the Apps Script Web App URL (ends with /exec). Until you do, pages run in DEMO mode.
const API_URL = 'https://script.google.com/macros/s/AKfycbwL__mzMEa4ZP4W__sVWmMFq6B-8YdeHYkt3prD0udjtVBJ5NrwGLwApigrdsvie8Rd/exec';
const TEMPLE_NAME = 'Arulmigu Dhandayuthapani Swamy Temple';
// =================================

const DEMO = !/^https:\/\/script\.google\.com\//.test(API_URL);

function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function fmtCode(c) { return String(c).slice(0, 3) + ' ' + String(c).slice(3); }
function fmtPhone(p) { const d = String(p || '').replace(/\D/g, ''); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : String(p || ''); }
function localYmd(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

async function api(action, data) {
  if (DEMO) return mockApi(action, data || {});
  const r = await fetch(API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ action: action }, data || {})) });
  return r.json();
}

/* ---------- DEMO mode: lets you try the pages before the backend is set up ---------- */
function mockApi(action, d) {
  const db = JSON.parse(lsGet('pp_demo_db') || '{"passes":[]}');
  const save = () => lsSet('pp_demo_db', JSON.stringify(db));
  const today = localYmd();
  const sat = new Date(); sat.setDate(sat.getDate() + (((6 - sat.getDay()) + 7) % 7 || 7));
  const label = ymd => { const p = ymd.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
  const events = [
    { id: 'DEMO-TODAY', name: 'Demo Event (today)', date: today, spots: 150, slots: ['Between 8AM - 10AM', 'Between 10AM - 12 Noon', 'Between 12 Noon - 2 PM', 'After 2PM'] },
    { id: 'DEMO-SAT', name: 'Demo Saturday Pooja', date: localYmd(sat), spots: 150, slots: [] },
    { id: 'DEMO-PRIVATE', name: 'Demo Private Pooja', date: localYmd(sat), spots: 40, slots: [], private: true }
  ];
  const phoneOk = p => { let x = String(p || '').replace(/\D/g, ''); if (x.length === 11 && x[0] === '1') x = x.slice(1); return x.length === 10 ? x : ''; };
  const out = v => new Promise(res => setTimeout(() => res(v), 300));

  if (action === 'events') {
    const key = String(d.eventId || '').trim().toLowerCase();
    const inv = key ? events.filter(e => e.private && e.id.toLowerCase() === key) : [];
    const shown = inv.length ? inv : events.filter(e => !e.private);
    return out({ ok: true, privateEvent: inv.length > 0, linkNotFound: !!key && !inv.length && !events.some(e => e.id.toLowerCase() === key), events: shown.map(e => Object.assign({ label: label(e.date), isToday: e.date === today }, e)) });
  }

  if (action === 'register') {
    const ev = events.find(e => e.id === d.eventId); const phone = phoneOk(d.phone); const ppl = parseInt(d.people, 10);
    if (!d.name || d.name.trim().length < 2) return out({ ok: false, error: 'Please enter your name.' });
    if (!phone) return out({ ok: false, error: 'Please enter a valid 10-digit phone number.' });
    if (!(ppl >= 0 && ppl <= 20)) return out({ ok: false, error: 'Number of people must be 0 to 20.' });
    const slot = ev.slots.length && ppl > 0 ? (ev.slots.find(s => s === String(d.slot || '').trim()) || '') : '';
    if (ev.slots.length && ppl > 0 && !slot) return out({ ok: false, error: 'Please choose what time you plan to arrive.' });
    let p = db.passes.find(x => x.eventId === ev.id && x.phone === phone);
    const existing = !!p;
    if (ppl === 0 && !p) return out({ ok: false, error: 'There is no pass for this event with this phone number, so there is nothing to cancel.' });
    if (ppl === 0 && p.checkedIn) return out({ ok: false, error: 'This pass was already used at the gate, so it cannot be cancelled.' });
    if (!p) { p = { code: Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join(''), eventId: ev.id, eventName: ev.name, date: ev.date, phone: phone, checkedIn: '' }; db.passes.push(p); }
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) return out({ ok: false, error: 'Please check your email address (or leave it blank).' });
    p.name = d.name.trim(); p.people = ppl; if (slot) p.slot = slot; if (d.email) p.email = d.email.trim().toLowerCase(); if (!existing) p.registered = new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); save();
    return out({ ok: true, code: p.code, eventId: ev.id, eventName: ev.name, date: ev.date, dateLabel: label(ev.date), name: p.name, phone: phone, people: ppl, email: p.email || '', existing: existing, cancelled: ppl === 0, slot: p.slot || '', emailSent: false, emailNote: p.email ? 'Demo mode: no email sent.' : '' });
  }

  if (action === 'checkin') {
    if (String(d.pin) !== '246810') return out({ ok: false, status: 'PIN', error: 'Wrong volunteer PIN. (Demo PIN: 246810)' });
    let p;
    if (d.phone) { const ph = phoneOk(d.phone); p = db.passes.find(x => x.phone === ph && x.date === today && !x.checkedIn) || db.passes.find(x => x.phone === ph && x.date === today); if (!p) return out({ ok: true, status: 'INVALID', message: 'No pass for TODAY with this phone number.' }); }
    else { let c = String(d.code || ''); const m = c.match(/[?&]c=([A-Za-z0-9-]+)/); if (m) c = m[1]; c = c.toUpperCase().replace(/[^A-Z0-9]/g, ''); p = db.passes.find(x => x.code === c); if (!p) return out({ ok: true, status: 'INVALID', message: 'Pass not found.' }); }
    const info = { code: p.code, name: p.name, phone: p.phone, people: p.people, eventName: p.eventName, date: p.date, dateLabel: label(p.date), cancelled: !p.people, slot: p.slot || '' };
    if (p.date !== today) return out(Object.assign({ ok: true, status: 'WRONG_DAY', message: 'This pass is for ' + info.dateLabel + ' (' + p.eventName + '), not today.' }, info));
    if (p.checkedIn) return out(Object.assign({ ok: true, status: 'USED', message: 'Already used at ' + p.checkedIn + '.' }, info));
    p.checkedIn = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); save();
    return out(Object.assign({ ok: true, status: 'OK', message: 'Allow parking' }, info));
  }

  if (action === 'setpeople') {
    if (String(d.pin) !== '246810') return out({ ok: false, status: 'PIN', error: 'Wrong volunteer PIN. (Demo PIN: 246810)' });
    const n = parseInt(d.people, 10); if (!(n >= 1 && n <= 20)) return out({ ok: false, error: 'Number of people must be 1 to 20.' });
    const p = db.passes.find(x => x.code === String(d.code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''));
    if (!p) return out({ ok: false, error: 'Pass not found.' });
    if (p.date !== today) return out({ ok: false, error: 'This pass is not for today.' });
    if (p.people !== n) { if (p.was == null) p.was = p.people; p.people = n; save(); }
    return out({ ok: true, code: p.code, people: n });
  }

  if (action === 'dashboard') {
    if (String(d.pin) !== '975310') return out({ ok: false, status: 'PIN', error: 'Wrong admin PIN. (Demo PIN: 975310)' });
    const list = events.map(e => {
      const all = db.passes.filter(p => p.eventId === e.id); const ps = all.filter(p => p.people || p.checkedIn); const inn = ps.filter(p => p.checkedIn);
      const order = e.slots.slice(); ps.forEach(p => { if (p.slot && order.indexOf(p.slot) < 0) order.push(p.slot); });
      const slotRow = (lab, list) => ({ label: lab, cars: list.length, people: list.reduce((a, p) => a + p.people, 0), carsIn: list.filter(p => p.checkedIn).length });
      const slots = order.map(s => slotRow(s, ps.filter(p => p.slot === s)));
      const none = ps.filter(p => !p.slot); if (slots.length && none.length) slots.push(slotRow('Not chosen', none));
      return { id: e.id, name: e.name, date: e.date, dateLabel: label(e.date), open: true, private: !!e.private, spots: e.spots, cancelled: all.length - ps.length, cars: ps.length, people: ps.reduce((a, p) => a + p.people, 0), carsIn: inn.length, peopleIn: inn.reduce((a, p) => a + p.people, 0), slots: slots };
    });
    const sel = list.some(e => e.id === d.eventId) ? d.eventId : list[0].id;
    const passes = db.passes.filter(p => p.eventId === sel).map(p => ({ code: p.code, name: p.name, phone: p.phone, email: p.email || '', people: p.people, was: p.was == null ? null : p.was, slot: p.slot || '', registered: p.registered || '', arrived: p.checkedIn || '' }));
    return out({ ok: true, today: today, updated: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), events: list, selected: sel, passes: passes });
  }
  return out({ ok: false, error: 'Unknown action' });
}
