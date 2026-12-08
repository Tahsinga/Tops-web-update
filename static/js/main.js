// Site behaviour: saved content, menu, hero tour, scroll reveals, quote form.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- saved content (shared with editor.js through window.TOPS) ----------
  const PRE = 'v2:';
  const TOPS = window.TOPS = { saved: {}, PRE };
  const safeImg = s => {
    s = String(s || '').replace(/\\/g, '/').replace(/^https?:\/\/localhost(:\d+)?/, '');
    return /^(\/(?!\/)|https:\/\/|data:image\/(png|jpe?g|webp|gif);)/.test(s) ? s : '';
  };
  const parse = (key, fallback) => { try { return JSON.parse(TOPS.saved[PRE + key]) || fallback; } catch { return fallback; } };

  const cardData = root => $$('.project, .project-card', root).map(c => ({
    title: $('h3, h4', c)?.textContent.trim() || '',
    desc: $('p', c)?.textContent.trim() || '',
    img: safeImg($('img', c)?.getAttribute('src')).replace(/^\/static\/images\/recent_projects\/([\w-]+)\.\w+$/, '/static/images/web/$1.jpg')
  }));
  const oldDoc = key => TOPS.saved[key] && new DOMParser().parseFromString(TOPS.saved[key], 'text/html');

  // Projects saved by the old admin were stored as HTML; read them so nothing is lost.
  const grid = $('#project-grid');
  const builtIn = grid ? cardData(grid) : [];
  TOPS.projects = () => {
    const list = parse('projects', null);
    if (Array.isArray(list)) return list;
    const old = oldDoc('projects-grid-desktop');
    return old ? cardData(old) : builtIn;
  };
  TOPS.hidden = () => {
    const list = parse('hidden', null);
    if (Array.isArray(list)) return list;
    const old = oldDoc('services-grid-desktop');
    if (!old) return [];
    const kept = $$('[data-url]', old).map(b => b.dataset.url);
    return ['cctv', 'electric_fence', 'gate_automation', 'access_control', 'vehicle_tracking', 'video_audio_intercom'].filter(id => !kept.includes(id + '.html'));
  };
  TOPS.renderProjects = list => {
    if (!grid) return;
    grid.replaceChildren(...list.map(p => {
      const f = document.createElement('figure'), i = new Image(), c = document.createElement('figcaption'), h = document.createElement('h3'), d = document.createElement('p');
      f.className = 'project in';
      i.loading = 'lazy'; i.src = safeImg(p.img); i.alt = p.title;
      h.textContent = p.title; d.textContent = p.desc;
      c.append(h, d); f.append(i, c);
      return f;
    }));
    $('#projects').hidden = !list.length;
    layProjects();
  };

  // The first six projects show (one large, two beside it, three below); the button opens three more at a time.
  const TOP = 3, FIRST = 6, STEP = 3, moreBtn = $('#more-projects');
  let showing = FIRST;
  function layProjects() {
    const all = $$('.project', grid), open = all.slice(0, showing), odd = Math.max(0, open.length - TOP) % 3;
    all.forEach((f, i) => {
      f.hidden = i >= showing;
      f.classList.toggle('first', i === 0 && open.length >= TOP);
      // Six columns. A last row of one or two projects is stretched so there is never a gap.
      f.style.setProperty('--span', open.length < TOP ? 6 / open.length : i === 0 ? 4 : i >= open.length - odd ? 6 / odd : 2);
    });
    const done = showing >= all.length;
    moreBtn.hidden = all.length <= FIRST;
    moreBtn.classList.toggle('up', done);
    $('span', moreBtn).textContent = done ? 'Show fewer' : 'See more projects';
  }
  if (grid) {
    layProjects();
    moreBtn.addEventListener('click', () => {
      const all = $$('.project', grid), from = showing;
      if (showing >= all.length) { showing = FIRST; layProjects(); $('#projects').scrollIntoView(); return; }
      showing += STEP;
      layProjects();
      all.slice(from, showing).forEach((f, i) => {
        f.classList.add('in', 'pop');
        f.style.setProperty('--n', i);
        f.addEventListener('animationend', () => f.classList.remove('pop'), { once: true });
      });
    });
  }
  TOPS.renderHidden = ids => {
    $$('[data-service]').forEach(e => { e.hidden = ids.includes(e.dataset.service); });
    // With a service hidden the mosaic would have a hole, so its tiles share each row instead.
    $$('.mosaic').forEach(g => { if ($('.big', g)) g.classList.toggle('even', $$('.mo', g).some(x => x.hidden)); });
  };

  const intl = s => s.replace(/\D/g, '').replace(/^0/, '263');
  const valueOf = key => $(`[data-edit="${key}"]`)?.textContent.trim() || '';
  TOPS.links = () => $$('[data-link]').forEach(a => {
    const [kind, key] = a.dataset.link.split(':'), v = valueOf(key);
    if (v) a.href = kind === 'tel' ? 'tel:+' + intl(v) : kind === 'wa' ? 'https://wa.me/' + intl(v) : 'mailto:' + v;
  });
  // Splits the home headline into sentences and words so they can be animated (same markup as pages.js)
  function say(h) {
    const all = h.textContent.match(/[^.!?]+[.!?]*/g) || [];
    let w = 0;
    h.style.setProperty('--n', all.length);
    h.replaceChildren(...all.flatMap((s, i) => {
      const line = document.createElement('span');
      line.style.setProperty('--s', i);
      s.trim().split(/\s+/).forEach((x, k) => {
        const b = document.createElement('b');
        b.style.setProperty('--w', w++); b.textContent = x;
        line.append(...(k ? [' ', b] : [b]));
      });
      return i ? [' ', line] : [line];
    }));
  }
  TOPS.ready = fetch('/api/content').then(r => r.json()).then(data => {
    TOPS.saved = data.text || {};
    $$('[data-edit]').forEach(e => { const v = TOPS.saved[PRE + 't:' + e.dataset.edit]; if (typeof v === 'string') { e.dataset.original ??= e.textContent; if (e.textContent !== v) { e.textContent = v; if (e.matches('.say')) say(e); } } });
    $$('[data-img]').forEach(e => { const v = safeImg(TOPS.saved[PRE + 'i:' + e.dataset.img]); if (v) e.src = v; });
    if (TOPS.saved[PRE + 'projects'] || TOPS.saved['projects-grid-desktop']) TOPS.renderProjects(TOPS.projects());
    TOPS.renderHidden(TOPS.hidden());
    TOPS.links();
  }).catch(() => {}); // the pages already hold the standard content

  // ---------- menu ----------
  const nav = $('.nav'), btn = $('.menu-btn');
  const menu = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', () => menu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('nav a, [data-admin-login]')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  $$('nav a', nav).forEach(a => { if (a.pathname === location.pathname && !a.hash) a.setAttribute('aria-current', 'page'); });
  $$('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });

  // ---------- home photo follows the mouse a little ----------
  const hero = $('.hero');
  if (hero && !calm && matchMedia('(hover:hover) and (min-width:921px)').matches) {
    hero.addEventListener('pointermove', e => hero.style.setProperty('--x', (.5 - e.clientX / innerWidth) * 2 + '%'));
    hero.addEventListener('pointerleave', () => hero.style.setProperty('--x', '0%'));
  }

  // ---------- hero tour: each stop plays its own animation ----------
  const svg = $('.scene');
  if (svg) {
    const spots = $$('.spot', svg), order = ['cctv', 'gate', 'fence', 'starlink', 'vehicle', 'intercom', 'access'];
    const size = () => spots.forEach(s => {
      const w = $('text', s).getComputedTextLength() + 34, r = $('rect', s), f = parseFloat(getComputedStyle($('text', s)).fontSize);
      r.setAttribute('x', -w / 2); r.setAttribute('width', w); r.setAttribute('height', f + 22); r.setAttribute('y', -f - 22);
      $('text', s).setAttribute('y', -f * .3 - 9);
    });
    const show = id => { svg.dataset.on = id; spots.forEach(s => s.classList.toggle('on', s.dataset.spot === id)); };
    let n = 0, timer;
    const run = () => { clearInterval(timer); if (!calm) timer = setInterval(() => show(order[++n % order.length]), 3600); };
    size(); document.fonts?.ready.then(size); addEventListener('resize', size);
    show(order[0]);
    spots.forEach(s => ['pointerenter', 'focus'].forEach(ev => s.addEventListener(ev, () => { clearInterval(timer); n = order.indexOf(s.dataset.spot); show(s.dataset.spot); })));
    svg.addEventListener('pointerleave', run); svg.addEventListener('focusout', run);
    new IntersectionObserver(([e]) => { svg.classList.toggle('away', !e.isIntersecting); e.isIntersecting ? run() : clearInterval(timer); }).observe(svg);
  }

  // ---------- reveals and photo panels ----------
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-r]').forEach(e => io.observe(e));
  const panels = $$('.panel');
  panels.forEach(p => ['pointerenter', 'focus', 'click'].forEach(ev => p.addEventListener(ev, () => panels.forEach(x => x.classList.toggle('on', x === p)))));

  // ---------- quote form ----------
  $('form.quote')?.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const msg = `Hello Tops Systems, I would like a quote.\n\nName: ${d.get('name')}\nService: ${d.get('service')}\nLocation: ${d.get('place')}${d.get('more') ? '\nDetails: ' + d.get('more') : ''}`;
    if (e.submitter?.value === 'mail') location.href = `mailto:${valueOf('email')}?subject=${encodeURIComponent('Quote request: ' + d.get('service'))}&body=${encodeURIComponent(msg)}`;
    else window.open(`https://wa.me/${intl(valueOf('phone1'))}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
})();
