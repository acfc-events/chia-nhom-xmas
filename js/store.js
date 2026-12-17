// Lớp dữ liệu: Firebase Firestore (thật) hoặc localStorage (DEMO, test trên 1 máy nhiều tab)
const C = window.APP_CONFIG;
const params = new URLSearchParams(location.search);
export const IS_DEMO = params.has('demo') || !C.firebase || !C.firebase.apiKey;
export const EID = C.eventId || 'event';

export const store = IS_DEMO ? createDemoStore() : await createFirebaseStore();

// ---------------------------------------------------------------- FIREBASE
async function createFirebaseStore() {
  const V = '10.12.2';
  const base = `https://www.gstatic.com/firebasejs/${V}`;
  const [{ initializeApp }, fs] = await Promise.all([
    import(`${base}/firebase-app.js`),
    import(`${base}/firebase-firestore.js`)
  ]);
  const { getFirestore, doc, collection, onSnapshot, addDoc, setDoc, updateDoc,
          deleteDoc, getDocs, getDoc, writeBatch, serverTimestamp } = fs;
  const app = initializeApp(C.firebase);
  const db = getFirestore(app);
  const eventRef = doc(db, 'events', EID);
  const playersCol = collection(db, 'events', EID, 'players');
  let authMod = null, auth = null;
  async function getAuthMod() {
    if (!authMod) {
      authMod = await import(`${base}/firebase-auth.js`);
      auth = authMod.getAuth(app);
    }
    return authMod;
  }
  const chunks = (arr, n) => { const o = []; for (let i = 0; i < arr.length; i += n) o.push(arr.slice(i, i + n)); return o; };

  return {
    onEvent: cb => onSnapshot(eventRef, s => cb(s.exists() ? s.data() : null), e => console.error(e)),
    onPlayer: (id, cb) => onSnapshot(doc(playersCol, id), s => cb(s.exists() ? { id: s.id, ...s.data() } : null), e => console.error(e)),
    onPlayers: cb => onSnapshot(playersCol, qs => cb(qs.docs.map(d => ({ id: d.id, ...d.data() }))), e => console.error(e)),
    async join(name, dept) {
      const ref = await addDoc(playersCol, { name, dept, createdAt: serverTimestamp() });
      return ref.id;
    },
    async initEvent(groups) {
      const s = await getDoc(eventRef);
      if (!s.exists()) await setDoc(eventRef, { status: 'waiting', groups, round: 1, updatedAt: serverTimestamp() });
    },
    saveGroups: groups => updateDoc(eventRef, { groups, updatedAt: serverTimestamp() }),
    async draw(assign, groups) {
      // assign: [{id, group}] — ghi tối đa 450 thao tác / batch
      const parts = chunks(assign, 450);
      for (let i = 0; i < parts.length; i++) {
        const b = writeBatch(db);
        parts[i].forEach(a => b.update(doc(playersCol, a.id), { group: a.group }));
        if (i === parts.length - 1) b.update(eventRef, { status: 'running', groups, updatedAt: serverTimestamp() });
        await b.commit();
      }
    },
    reveal: () => updateDoc(eventRef, { status: 'reveal', updatedAt: serverTimestamp() }),
    async regroup() {
      const qs = await getDocs(playersCol);
      for (const part of chunks(qs.docs, 450)) {
        const b = writeBatch(db);
        part.forEach(d => b.update(d.ref, { group: null }));
        await b.commit();
      }
      await updateDoc(eventRef, { status: 'waiting', updatedAt: serverTimestamp() });
    },
    async resetAll() {
      await updateDoc(eventRef, { status: 'closed', updatedAt: serverTimestamp() });
      const qs = await getDocs(playersCol);
      for (const part of chunks(qs.docs, 450)) {
        const b = writeBatch(db);
        part.forEach(d => b.delete(d.ref));
        await b.commit();
      }
      const s = await getDoc(eventRef);
      await updateDoc(eventRef, { status: 'waiting', round: ((s.data() || {}).round || 0) + 1, updatedAt: serverTimestamp() });
    },
    deletePlayer: id => deleteDoc(doc(playersCol, id)),
    async addFake() { throw new Error('Chỉ dùng trong chế độ DEMO'); },
    async onAuth(cb) { const m = await getAuthMod(); return m.onAuthStateChanged(auth, u => cb(u ? { email: u.email } : null)); },
    async signIn() { const m = await getAuthMod(); await m.signInWithPopup(auth, new m.GoogleAuthProvider()); },
    async signOut() { const m = await getAuthMod(); await m.signOut(auth); }
  };
}

// ---------------------------------------------------------------- DEMO
function createDemoStore() {
  const KEY = 'chianhom_demo_' + EID;
  const listeners = new Set();
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { event: null, players: {} }; } catch { return { event: null, players: {} }; } };
  const save = st => { localStorage.setItem(KEY, JSON.stringify(st)); listeners.forEach(f => f()); };
  window.addEventListener('storage', e => { if (e.key === KEY) listeners.forEach(f => f()); });
  const sub = fn => { const f = () => fn(load()); listeners.add(f); setTimeout(f, 0); return () => listeners.delete(f); };
  const mut = fn => { const st = load(); fn(st); save(st); };
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

  const HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Ngô', 'Dương', 'Lý'];
  const DEM = ['Thị', 'Văn', 'Minh', 'Ngọc', 'Thanh', 'Hoài', 'Gia', 'Bảo', 'Khánh', 'Quốc', 'Thuỳ', 'Đức'];
  const TEN = ['An', 'Bình', 'Chi', 'Dung', 'Giang', 'Hà', 'Hân', 'Hùng', 'Huy', 'Khoa', 'Lan', 'Linh', 'Long', 'Mai', 'My', 'Nam', 'Ngân', 'Nhi', 'Phúc', 'Phương', 'Quân', 'Quyên', 'Sơn', 'Tâm', 'Thảo', 'Thư', 'Trang', 'Trí', 'Tú', 'Uyên', 'Vy', 'Yến', 'Khang', 'Đạt', 'Hiếu', 'Loan'];
  const PB = ['HR', 'Marketing', 'Finance', 'IT', 'Merchandising', 'Supply Chain', 'Retail Ops', 'E-commerce', 'Legal', 'Admin'];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  return {
    onEvent: cb => sub(st => cb(st.event)),
    onPlayer: (id, cb) => sub(st => cb(st.players[id] ? { id, ...st.players[id] } : null)),
    onPlayers: cb => sub(st => cb(Object.entries(st.players).map(([id, p]) => ({ id, ...p })))),
    async join(name, dept) {
      const st = load();
      if (!st.event || st.event.status !== 'waiting') throw new Error('closed');
      const id = uid();
      mut(s => { s.players[id] = { name, dept, createdAt: Date.now() }; });
      return id;
    },
    async initEvent(groups) { mut(s => { if (!s.event) s.event = { status: 'waiting', groups, round: 1 }; }); },
    async saveGroups(groups) { mut(s => { s.event.groups = groups; }); },
    async draw(assign, groups) { mut(s => { assign.forEach(a => { if (s.players[a.id]) s.players[a.id].group = a.group; }); s.event.status = 'running'; s.event.groups = groups; }); },
    async reveal() { mut(s => { s.event.status = 'reveal'; }); },
    async regroup() { mut(s => { Object.values(s.players).forEach(p => p.group = null); s.event.status = 'waiting'; }); },
    async resetAll() { mut(s => { s.players = {}; s.event.status = 'waiting'; s.event.round = (s.event.round || 0) + 1; }); },
    async deletePlayer(id) { mut(s => { delete s.players[id]; }); },
    async addFake(n = 200) {
      mut(s => { for (let i = 0; i < n; i++) s.players[uid()] = { name: `${pick(HO)} ${pick(DEM)} ${pick(TEN)}`, dept: pick(PB), createdAt: Date.now() + i }; });
    },
    async onAuth(cb) { cb({ email: 'demo@local' }); return () => {}; },
    async signIn() {}, async signOut() {}
  };
}
