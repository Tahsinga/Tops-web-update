// Admin: sign in, edit text and photos on the page, manage projects and services.
// The server checks the password and every change (see auth.js).
(() => {
  const { TOPS } = window, KEY = 'adminLoggedIn';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in e ? e[k] = v : e.setAttribute(k, v);
    e.append(...kids);
    return e;
  };
  const ic = n => el('i', { className: 'fas fa-' + n, ariaHidden: 'true' });
  const button = (cls, icon, label, onclick, type = 'button') => el('button', { type, className: cls, onclick }, ...(icon ? [ic(icon)] : []), ...(label ? [label] : []));

  // ---------- server ----------
  let admin = false;
  const post = (url, data) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data || {}) });
  const check = r => { if (r.status === 401) { const e = new Error('logged out'); e.loggedOut = true; throw e; } return r; };
  async function save(key, content) {
    const r = check(await post('/api/content/text', { id: TOPS.PRE + key, content }));
    if (!r.ok || !(await r.json()).success) throw new Error('not saved');
    TOPS.saved[TOPS.PRE + key] = content;
  }
  // Shrinks a photo in the browser, then uploads it. index.js takes the raw file, server.js takes a form.
  async function upload(file) {
    const bmp = await createImageBitmap(file), s = Math.min(1, 1500 / Math.max(bmp.width, bmp.height));
    const c = el('canvas', { width: Math.round(bmp.width * s), height: Math.round(bmp.height * s) }), g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .82));
    let r = await fetch('/api/upload', { method: 'POST', headers: { 'Content-Type': 'image/jpeg', 'Content-Disposition': 'attachment; filename="photo.jpg"' }, body: blob });
    check(r);
    if (!r.ok) { const f = new FormData(); f.append('image', blob, 'photo.jpg'); r = await fetch('/api/upload', { method: 'POST', body: f }); }
    const d = await r.json(), url = d.url || d.imageUrl;
    if (!r.ok || !url) throw new Error('not uploaded');
    return url;
  }
  const pick = () => new Promise(res => { const i = el('input', { type: 'file', accept: 'image/*' }); i.onchange = () => res(i.files[0]); i.click(); });

  // ---------- messages ----------
  const toasts = el('div', { className: 'a-toasts', role: 'status' });
  function toast(text, bad, undo) {
    const t = el('div', { className: 'a-toast' + (bad ? ' bad' : '') }, ic(bad ? 'exclamation-circle' : 'check-circle'), el('span', {}, text));
    if (undo) t.append(button('', '', 'Undo', () => { t.remove(); undo(); }));
    toasts.append(t);
    setTimeout(() => t.remove(), undo ? 7000 : 4000);
  }
  const attempt = async (fn, ok, undo) => { try { await fn(); if (ok) toast(ok, false, undo); return true; } catch (e) { console.error(e); if (e.loggedOut) { admin = false; toast('You were logged out. Log in and try again.', true); login(); } else toast('That did not save. Check your connection and try again.', true); return false; } };

  function dialog(...kids) {
    const d = el('dialog', { className: 'a-dialog' }, ...kids);
    d.addEventListener('close', () => d.remove());
    d.addEventListener('pointerdown', e => { if (e.target === d) d.close(); });
    document.body.append(d); d.showModal();
    return d;
  }
  const confirmBox = (title, text, yes) => new Promise(res => {
    const d = dialog(el('div', { className: 'a-card' }, el('h2', {}, title), el('p', {}, text), el('div', { className: 'a-row' }, button('btn btn-line', '', 'Cancel', () => d.close()), button('btn a-danger', '', yes, () => { res(true); d.close(); }))));
    d.addEventListener('close', () => res(false));
  });

  // ---------- sign in ----------
  function login() {
    if (admin) return openPanel();
    const user = el('input', { id: 'a-user', autocomplete: 'username', required: true }), pass = el('input', { id: 'a-pass', type: 'password', autocomplete: 'current-password', required: true });
    const eye = button('a-eye', 'eye', '', () => { pass.type = pass.type === 'password' ? 'text' : 'password'; }); eye.ariaLabel = 'Show or hide password';
    const err = el('p', { className: 'a-err', role: 'alert' });
    const form = el('form', { className: 'a-card a-login' },
      el('img', { src: '/static/images/logo.png', alt: '', width: 56, height: 56 }), el('h2', {}, 'Admin login'), el('p', {}, 'Sign in to change the website.'),
      el('label', { htmlFor: 'a-user' }, 'Username', user), el('label', { htmlFor: 'a-pass' }, 'Password', el('span', { className: 'a-pass' }, pass, eye)), err,
      button('btn btn-blue', '', 'Log in', null, 'submit'));
    form.onsubmit = async e => {
      e.preventDefault();
      const go = $('[type=submit]', form);
      go.disabled = true; err.textContent = '';
      let problem = 'Could not reach the server. Try again.';
      try { const r = await post('/api/login', { username: user.value, password: pass.value }); problem = r.ok ? '' : (await r.json()).error; } catch (x) { console.error(x); }
      go.disabled = false;
      if (!problem) { admin = true; localStorage.setItem(KEY, '1'); d.close(); start(); openPanel(); toast('You are logged in.'); return; }
      err.textContent = problem; pass.value = ''; pass.focus();
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    };
    const d = dialog(form);
  }

  // ---------- editing on the page ----------
  let editing = null;
  const same = (attr, key) => $$(`[data-${attr}="${CSS.escape(key)}"]`);
  const setText = (key, v) => { same('edit', key).forEach(e => { e.textContent = v; }); TOPS.links(); };
  const tools = el('div', { className: 'a-tools', hidden: true }, button('btn btn-blue', 'check', 'Save', () => finish(true)), button('btn btn-line', '', 'Cancel', () => finish(false)));
  function place() { if (!editing) return; const r = editing.e.getBoundingClientRect(); tools.style.top = Math.min(innerHeight - 140, Math.max(70, r.bottom + 10)) + 'px'; tools.style.left = Math.max(12, Math.min(innerWidth - 240, r.left)) + 'px'; }
  function begin(e) {
    if (editing?.e === e) return;
    if (editing) finish(true);
    editing = { e, before: e.textContent };
    if (e.matches('.say')) e.textContent = editing.before; // plain text is easier to type in
    e.contentEditable = 'true'; e.classList.add('a-editing'); e.focus();
    tools.hidden = false; place();
  }
  async function finish(keep) {
    if (!editing) return;
    const { e, before } = editing, key = e.dataset.edit, now = e.textContent.replace(/\s+/g, ' ').trim();
    editing = null; tools.hidden = true;
    e.contentEditable = 'false'; e.classList.remove('a-editing'); e.blur();
    if (!keep || !now || now === before) { e.textContent = before; if (keep && !now) toast('Text cannot be empty, so it was put back.', true); return; }
    setText(key, now);
    const back = () => attempt(async () => { await save('t:' + key, before); setText(key, before); }, 'Put back.');
    if (!await attempt(() => save('t:' + key, now), 'Saved. Visitors see it now.', back)) setText(key, before);
  }
  async function changePhoto(i) {
    const f = await pick(); if (!f) return;
    i.classList.add('a-busy');
    await attempt(async () => { const u = await upload(f); await save('i:' + i.dataset.img, u); same('img', i.dataset.img).forEach(x => { x.src = u; }); }, 'Photo changed.');
    i.classList.remove('a-busy');
  }
  const on = () => document.documentElement.classList.contains('a-edit');
  addEventListener('click', ev => {
    if (!on() || ev.target.closest('.a-ui, dialog, .nav, .spot')) return;
    const text = ev.target.closest('[data-edit]');
    // Captions and links sit on top of photos, so look through them for an image.
    const photo = !text && document.elementsFromPoint(ev.clientX, ev.clientY).find(x => x.matches('[data-img]'));
    if (ev.target.closest('a, button[type=submit]')) ev.preventDefault();
    if (text) { ev.preventDefault(); ev.stopPropagation(); begin(text); }
    else if (photo) { ev.preventDefault(); ev.stopPropagation(); if (editing) finish(true); changePhoto(photo); }
    else if (ev.target.closest('.project')) openPanel('projects');
    else if (editing) finish(true);
  }, true);
  addEventListener('keydown', e => { if (!editing) return; if (e.key === 'Enter') { e.preventDefault(); finish(true); } if (e.key === 'Escape') finish(false); }, true);
  addEventListener('paste', e => { if (editing) { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); } }, true);
  addEventListener('scroll', place, { passive: true });

  // ---------- panel ----------
  let panel, tab = 'page';
  const body = el('div', { className: 'a-body' });
  const tabs = [['page', 'pen', 'This page'], ['projects', 'images', 'Projects'], ['services', 'th-large', 'Services']];
  const openPanel = t => { if (t) tab = t; panel.inert = false; panel.classList.add('open'); draw(); };
  const closePanel = () => { panel.classList.remove('open'); panel.inert = true; };
  const setEdit = v => { if (!v && editing) finish(true); document.documentElement.classList.toggle('a-edit', v); if (v) $$('details').forEach(d => { d.open = true; }); sessionStorage.setItem('adminEdit', v ? '1' : ''); };
  const toggle = (id, label, checked, onchange) => el('label', { className: 'a-switch', htmlFor: id }, el('span', {}, label), el('input', { id, type: 'checkbox', checked, onchange }));

  async function saveProjects(list, msg) {
    const before = TOPS.projects();
    const put = async l => { await save('projects', JSON.stringify(l)); TOPS.renderProjects(l); draw(); };
    return attempt(() => put(list), msg, () => attempt(() => put(before), 'Put back.'));
  }
  function projectForm(i) {
    const list = TOPS.projects(), p = list[i] || { title: '', desc: '', img: '' };
    let file;
    const title = el('input', { id: 'p-title', value: p.title, required: true }), desc = el('textarea', { id: 'p-desc', value: p.desc, rows: 3, required: true });
    const prev = el('img', { alt: '', src: p.img || '', hidden: !p.img });
    const drop = button('a-drop', 'camera', '', async () => choose(await pick()));
    drop.append(el('span', {}, p.img ? 'Change photo' : 'Choose a photo, or drop one here'), prev);
    const choose = f => { if (f?.type.startsWith('image/')) { file = f; prev.src = URL.createObjectURL(f); prev.hidden = false; } };
    drop.ondragover = e => e.preventDefault(); drop.ondrop = e => { e.preventDefault(); choose(e.dataTransfer.files[0]); };
    const err = el('p', { className: 'a-err', role: 'alert' }), go = button('btn btn-blue', '', i == null ? 'Add project' : 'Save project', null, 'submit');
    const form = el('form', { className: 'a-card' }, el('h2', {}, i == null ? 'Add a project' : 'Edit project'), drop, el('label', { htmlFor: 'p-title' }, 'Title', title), el('label', { htmlFor: 'p-desc' }, 'Short description', desc), err, el('div', { className: 'a-row' }, button('btn btn-line', '', 'Cancel', () => d.close()), go));
    form.onsubmit = async e => {
      e.preventDefault();
      if (!file && !p.img) { err.textContent = 'Choose a photo first.'; return; }
      go.disabled = true;
      let img = p.img;
      if (!file || await attempt(async () => { img = await upload(file); })) {
        const item = { title: title.value.trim(), desc: desc.value.trim(), img }, next = [...list];
        i == null ? next.unshift(item) : next[i] = item;
        if (await saveProjects(next, i == null ? 'Project added.' : 'Project saved.')) d.close();
      }
      go.disabled = false;
    };
    const d = dialog(form);
  }
  const small = (icon, label, fn, disabled = false) => { const b = button('a-ic', icon, '', fn); b.ariaLabel = b.title = label; b.disabled = disabled; return b; };

  const views = {
    page: () => [
      toggle('a-edit', 'Edit mode', on(), e => { setEdit(e.target.checked); draw(); if (on()) { closePanel(); toast('Edit mode is on. Click any text or photo.'); } }),
      el('p', {}, on() ? 'Click any text to change it, or any photo to replace it. Press Enter to save, Esc to cancel.' : 'Turn this on to change text and photos right on the page.'),
      el('h3', {}, 'Go to a page'),
      el('div', { className: 'a-pages' }, ...[['/', 'Home'], ['/services.html', 'Services'], ['/starlink.html', 'Starlink'], ['/about.html', 'About'], ['/contact.html', 'Contact'], ...names()].map(([href, n]) => el('a', { href, className: new URL(href, location).pathname === location.pathname ? 'on' : '' }, n))),
      el('div', { className: 'a-zone' }, el('h3', {}, 'Start over'), el('p', {}, 'Removes every change made here and brings back the standard website.'), button('btn a-danger', 'undo', 'Reset all changes', async () => {
        if (await confirmBox('Reset the whole website?', 'Every edited text, photo and added project will be removed for all visitors. This cannot be undone.', 'Reset everything')) attempt(async () => { const r = check(await post('/api/reset')); if (!r.ok) throw r.status; location.reload(); });
      }))],
    projects: () => {
      if (!$('#project-grid')) return [el('p', {}, 'Projects are shown on the home page.'), el('a', { className: 'btn btn-blue', href: '/#projects', onclick: () => sessionStorage.setItem('adminTab', 'projects') }, 'Go to projects')];
      const list = TOPS.projects();
      const move = (i, by) => { const n = [...list]; n.splice(i + by, 0, n.splice(i, 1)[0]); saveProjects(n, 'Order saved.'); };
      return [button('btn btn-blue', 'plus', 'Add project', () => projectForm()), ...(list.length ? [] : [el('p', {}, 'No projects yet. The section stays hidden until you add one.')]),
        ...list.map((p, i) => el('div', { className: 'a-item' }, el('img', { src: p.img, alt: '' }), el('div', {}, el('strong', {}, p.title), el('div', { className: 'a-acts' },
          small('arrow-up', 'Move up', () => move(i, -1), !i), small('arrow-down', 'Move down', () => move(i, 1), i === list.length - 1), small('pen', 'Edit ' + p.title, () => projectForm(i)),
          small('trash', 'Delete ' + p.title, async () => { if (await confirmBox('Delete this project?', `"${p.title}" will disappear from the website.`, 'Delete')) saveProjects(list.filter((_, n) => n !== i), 'Project deleted.'); })))))];
    },
    services: () => [el('p', {}, 'Switch a service off to hide it from the service lists.'), ...names().map(([href, n]) => {
      const id = href.slice(1, -5);
      return toggle('s-' + id, n, !TOPS.hidden().includes(id), async e => {
        const ids = e.target.checked ? TOPS.hidden().filter(x => x !== id) : [...TOPS.hidden(), id];
        if (await attempt(() => save('hidden', JSON.stringify(ids)), e.target.checked ? n + ' is showing.' : n + ' is hidden.')) TOPS.renderHidden(ids); else draw();
      });
    })]
  };
  const names = () => $$('.footer [data-service]').filter(l => l.dataset.service !== 'starlink').map(l => [`/${l.dataset.service}.html`, l.textContent]);
  function draw() { $$('[role=tab]', panel).forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab)); body.replaceChildren(...views[tab]()); }

  function start() {
    if (panel) return;
    panel = el('aside', { className: 'a-panel a-ui', ariaLabel: 'Admin', inert: true },
      el('header', {}, el('strong', {}, 'Website admin'), small('times', 'Close panel', closePanel)),
      el('div', { className: 'a-tabs', role: 'tablist' }, ...tabs.map(([id, icon, n]) => { const b = button('', icon, n, () => { tab = id; draw(); }); b.dataset.tab = id; b.setAttribute('role', 'tab'); return b; })),
      body, el('footer', {}, button('btn btn-line', 'sign-out-alt', 'Log out', () => attempt(async () => { const r = await post('/api/logout'); if (!r.ok) throw r.status; localStorage.removeItem(KEY); sessionStorage.removeItem('adminEdit'); location.reload(); }))));
    tools.classList.add('a-ui');
    document.body.append(panel, button('a-fab a-ui', 'sliders-h', 'Admin', () => panel.classList.contains('open') ? closePanel() : openPanel()), tools);
    if (sessionStorage.getItem('adminEdit')) setEdit(true);
    const t = sessionStorage.getItem('adminTab'); if (t) { sessionStorage.removeItem('adminTab'); openPanel(t); }
  }

  document.head.append(el('link', { rel: 'stylesheet', href: '/static/css/admin.css' }));
  toasts.classList.add('a-ui'); document.body.append(toasts);
  $$('[data-admin-login]').forEach(b => b.addEventListener('click', login));
  // Visitors never ask for a session; only a browser that has logged in before does.
  if (localStorage.getItem(KEY)) Promise.all([fetch('/api/session').then(r => r.json()), TOPS.ready]).then(([s]) => { if (s.admin) { admin = true; start(); } else localStorage.removeItem(KEY); }).catch(console.error);
})();
