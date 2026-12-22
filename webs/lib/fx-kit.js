/* FX Kit — shared behaviours for every section page. Everything is data-attribute driven and delegated,
   so any snippet works as soon as it's in the DOM (including content injected with innerHTML). */
(function () {
  const FX = window.FX = window.FX || {}; FX.sections = FX.sections || {};
  FX.add = (k, d) => { FX.sections[k] = d; window.dispatchEvent(new CustomEvent('fx-section', { detail: k })); };
  if (FX._kitInit) return; FX._kitInit = true;
  const demo = el => el.closest('.fx-demo') || document.body;
  const setP = (el, e) => { const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px'); el.style.setProperty('--mx', (x / r.width - .5) * 2); el.style.setProperty('--my', (y / r.height - .5) * 2); };
  const flip = el => { if ('on' in el.dataset) delete el.dataset.on; else el.dataset.on = ''; };

  document.addEventListener('pointermove', e => { const el = e.target.closest && e.target.closest('.fx-btn, .fx-holo-card, [data-track]'); if (el) setP(el, e); }, { passive: true });
  document.addEventListener('pointerout', e => { const el = e.target.closest && e.target.closest('.fx-btn, .fx-holo-card, [data-track]'); if (el && !el.contains(e.relatedTarget)) { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); } });
  document.addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest('.fx-btn'); if (!el) return; setP(el, e); el.removeAttribute('data-rip'); void el.offsetWidth; el.setAttribute('data-rip', ''); });
  /* táctil: tocar un tooltip lo muestra; mantener pulsado abre el menú contextual */
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || !e.target.closest) return;
    const k = e.target.closest('.fx-tip'); document.querySelectorAll('.fx-tip.show').forEach(x => x !== k && x.classList.remove('show')); if (k) k.classList.toggle('show');
    const a = e.target.closest('[data-ctx]'); if (a) { clearTimeout(FX._lp); const x = e.clientX, y = e.clientY; FX._lp = setTimeout(() => a.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y })), 480); }
  });
  ['pointerup', 'pointercancel', 'pointermove'].forEach(t => document.addEventListener(t, e => { if (t !== 'pointermove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 6) clearTimeout(FX._lp); }, { passive: true }));

  function behave(el) {
    const b = el.dataset.behavior;
    if (b === 'load' || b === 'fill') { if (el.dataset.state) return; el.dataset.state = b === 'load' ? 'loading' : 'fill'; setTimeout(() => el.dataset.state = 'done', b === 'load' ? 1300 : 1450); setTimeout(() => delete el.dataset.state, b === 'load' ? 2800 : 3000); }
    else if (b === 'flash') { el.dataset.on = ''; clearTimeout(el._t); el._t = setTimeout(() => delete el.dataset.on, 1800); }
    else if (b === 'toggle') flip(el);
    else if (b === 'count') el.dataset.n = (+el.dataset.n || 0) + 1;
  }
  function toast(btn) {
    const stack = demo(btn).querySelector('.fx-toast-stack'); if (!stack) return;
    const n = document.createElement('div'); n.className = 'fx-toast ' + (btn.dataset.kind || '');
    n.innerHTML = '<i class="ph ' + (btn.dataset.icon || 'ph-check-circle') + '"></i><span><b>' + btn.dataset.toast + '</b>' + (btn.dataset.sub ? '<small>' + btn.dataset.sub + '</small>' : '') + '</span><i class="ph ph-x fx-toast-x" data-dismiss></i>';
    stack.prepend(n); while (stack.children.length > 3) stack.lastElementChild.remove();
    const kill = () => { n.classList.add('out'); setTimeout(() => n.remove(), 420); }; n._k = setTimeout(kill, 3400); n.querySelector('[data-dismiss]').onclick = () => { clearTimeout(n._k); kill(); };
  }
  function sort(th) {
    const tb = th.closest('[data-table]'), body = tb.querySelector('[data-body]'), i = +th.dataset.sort, dir = th.dataset.dir === 'asc' ? 'desc' : 'asc';
    tb.querySelectorAll('[data-sort]').forEach(x => delete x.dataset.dir); th.dataset.dir = dir;
    const rows = [...body.querySelectorAll('[data-row]')], top = new Map(rows.map(r => [r, r.getBoundingClientRect().top]));
    const val = r => { const t = r.children[i].textContent.replace(/[^\d,.-]/g, '').replace(',', '.'); return t && !isNaN(+t) ? +t : r.children[i].textContent.toLowerCase(); };
    rows.sort((a, b) => (val(a) > val(b) ? 1 : -1) * (dir === 'asc' ? 1 : -1)).forEach(r => body.appendChild(r));
    rows.forEach(r => { const d = top.get(r) - r.getBoundingClientRect().top; if (!d) return; r.style.transition = 'none'; r.style.transform = 'translateY(' + d + 'px)'; requestAnimationFrame(() => { r.style.transition = 'transform .5s cubic-bezier(.3,1.2,.5,1)'; r.style.transform = ''; }); });
  }

  document.addEventListener('click', e => {
    const t = e.target; if (!t.closest) return;
    document.querySelectorAll('.fx-ctx.open').forEach(m => { if (!m.contains(t)) m.classList.remove('open'); });
    const sp = t.closest('.fx-btn[data-behavior]'); if (sp) behave(sp);
    const ut = t.closest('[data-untag]'); if (ut) { const c = ut.closest('.fx-field-tag'); c.classList.add('out'); setTimeout(() => c.remove(), 300); }
    const tg = t.closest('[data-toggle]'); if (tg) { const s = tg.dataset.toggle, el = s ? demo(tg).querySelector(s) : tg; if (el) flip(el); }
    const op = t.closest('[data-open]'); if (op) { const el = demo(op).querySelector(op.dataset.open); if (el) { el.classList.toggle('open'); e.stopPropagation(); } }
    const cl = t.closest('[data-close]'); if (cl && (cl === t || cl.dataset.close || !t.closest('[data-stop]'))) { const el = cl.dataset.close ? demo(cl).querySelector(cl.dataset.close) : cl.closest('.open'); if (el && (cl.dataset.close || cl === t || cl.tagName === 'BUTTON')) el.classList.remove('open'); }
    const tab = t.closest('[data-tab]'); if (tab) { const g = tab.closest('[data-tabs]'), all = [...g.querySelectorAll('[data-tab]')], i = all.indexOf(tab); all.forEach(x => x.classList.toggle('on', x === tab)); g.style.setProperty('--k', i); g.dataset.k = i; const pn = g.closest('.fx-demo')?.querySelectorAll('[data-panel]'); pn && pn.forEach((p, j) => p.classList.toggle('on', j === i)); }
    const pk = t.closest('[data-pick]'); if (pk) { const g = pk.closest('[data-group]'); g.querySelectorAll('[data-pick]').forEach(x => x.classList.toggle('on', x === pk)); g.querySelectorAll('[data-out]').forEach(o => o.textContent = pk.dataset.pick); g.classList.remove('open'); }
    const mu = t.closest('[data-multi]'); if (mu) mu.classList.toggle('on');
    const ex = t.closest('[data-expand]'); if (ex) { const it = ex.closest('[data-item]'), acc = it.closest('[data-acc]'), was = it.classList.contains('open'); if (acc && acc.dataset.acc === 'one') acc.querySelectorAll('[data-item]').forEach(x => x.classList.remove('open')); it.classList.toggle('open', !was); }
    const ts = t.closest('[data-toast]'); if (ts) toast(ts);
    const del = t.closest('[data-del]'); if (del) { const row = del.closest('[data-row]'); row.classList.add('out'); setTimeout(() => row.remove(), 450); }
    const so = t.closest('[data-sort]'); if (so) sort(so);
    const st = t.closest('[data-step]'); if (st) { const g = st.closest('[data-steps]'), max = +g.dataset.max || 3; let k = (+g.dataset.k || 0) + (+st.dataset.step); k = Math.max(0, Math.min(max, k)); g.dataset.k = k; g.style.setProperty('--k', k); g.querySelectorAll('[data-kout]').forEach(o => o.textContent = k + 1); }
    const pe = t.closest('[data-peek]'); if (pe) { const i = pe.closest('[data-field]').querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; flip(pe); }
    const rt = t.closest('[data-rate]'); if (rt) { const g = rt.closest('[data-rating]'); g.dataset.v = rt.dataset.rate; g.style.setProperty('--r', rt.dataset.rate); g.querySelectorAll('[data-out]').forEach(o => o.textContent = rt.dataset.rate + ' de 5'); }
    const rs = t.closest('[data-replay]'); if (rs) { const d = demo(rs); d.innerHTML = d.innerHTML; d.querySelectorAll('[data-split-done]').forEach(x => delete x.dataset.splitDone); scan(d, true); }
  });
  document.addEventListener('input', e => {
    const t = e.target, f = t.closest && t.closest('[data-field]');
    if (t.matches('[data-otp]')) { t.value = t.value.replace(/\D/g, '').slice(-1); const g = t.closest('[data-otpg]'), all = [...g.querySelectorAll('input')], i = all.indexOf(t); if (t.value && all[i + 1]) all[i + 1].focus({ preventScroll: true }); g.dataset.state = all.every(x => x.value) ? 'done' : ''; }
    if (t.matches('[data-pass]') && f) { const v = t.value; let s = 0; if (v.length >= 6) s++; if (/[A-Z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^\w]/.test(v)) s++; f.style.setProperty('--s', s); f.dataset.s = v ? s : ''; }
    if (t.matches('[data-email]') && f) f.dataset.st = !t.value ? '' : /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(t.value) ? 'ok' : 'err';
    if (t.matches('input[type=range]')) { t.style.setProperty('--v', ((t.value - (t.min || 0)) / ((t.max || 100) - (t.min || 0)) * 100) + '%'); f && f.querySelectorAll('[data-out]').forEach(o => o.textContent = t.value); }
    if (t.matches('[data-max]') && f) { f.querySelector('[data-counter]').textContent = t.value.length + '/' + t.dataset.max; f.dataset.over = t.value.length > +t.dataset.max ? '1' : ''; }
    if (t.matches('[data-filter]')) { const q = t.value.toLowerCase(); demo(t).querySelectorAll('[data-fi]').forEach(x => x.classList.toggle('hid', !x.textContent.toLowerCase().includes(q))); }
    if (f && t.matches('input,textarea')) f.classList.toggle('filled', !!t.value);
  });
  document.addEventListener('keydown', e => {
    const t = e.target;
    if (e.key === 'Backspace' && t.matches && t.matches('[data-otp]') && !t.value) { const all = [...t.closest('[data-otpg]').querySelectorAll('input')], i = all.indexOf(t); all[i - 1] && all[i - 1].focus({ preventScroll: true }); }
    if (e.key === 'Enter' && t.matches && t.matches('[data-tags]') && t.value.trim()) { e.preventDefault(); const c = document.createElement('span'); c.className = 'fx-field-tag'; c.innerHTML = t.value.trim() + '<i class="ph ph-x" data-untag></i>'; t.before(c); t.value = ''; }
    if (e.key === 'Backspace' && t.matches && t.matches('[data-tags]') && !t.value) { const p = t.previousElementSibling; p && p.classList.contains('fx-field-tag') && p.remove(); }
    if (e.key === 'Escape') document.querySelectorAll('.fx-demo .open').forEach(x => x.classList.remove('open'));
  });
  document.addEventListener('contextmenu', e => {
    const a = e.target.closest && e.target.closest('[data-ctx]'); if (!a) return; e.preventDefault();
    const d = demo(a), m = d.querySelector('.fx-ctx'), r = d.getBoundingClientRect(); m.style.left = Math.min(e.clientX - r.left, r.width - 190) + 'px'; m.style.top = Math.min(e.clientY - r.top, r.height - 180) + 'px';
    m.classList.remove('open'); void m.offsetWidth; m.classList.add('open');
  });

  /* ── text effects + counters ── */
  const GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>/';
  function scramble(el) { const fin = el.dataset.scramble || el.textContent; el.dataset.scramble = fin; let f = 0; clearInterval(el._s); el._s = setInterval(() => { el.textContent = [...fin].map((c, i) => c === ' ' ? ' ' : i < f / 2 ? c : GL[(Math.random() * GL.length) | 0]).join(''); if (++f > fin.length * 2) { clearInterval(el._s); el.textContent = fin; } }, 34); }
  function count(el) { const to = +el.dataset.count, dec = +(el.dataset.dec || 0), dur = +(el.dataset.dur || 1600), t0 = performance.now(); cancelAnimationFrame(el._r);
    const fmt = v => (el.dataset.pre || '') + v.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (el.dataset.suf || '');
    const tick = now => { const p = Math.min(1, (now - t0) / dur), k = 1 - Math.pow(1 - p, 4); el.textContent = fmt(to * k); if (p < 1) el._r = requestAnimationFrame(tick); }; el._r = requestAnimationFrame(tick); }
  function typer(el) { if (el._ty) return; el._ty = 1; const words = el.dataset.type.split('|'); let w = 0, i = 0, del = false;
    const step = () => { if (!el.isConnected) return; const s = words[w]; el.textContent = s.slice(0, i); if (!del && i < s.length) i++; else if (!del) { del = true; return setTimeout(step, 1400); } else if (i > 0) i--; else { del = false; w = (w + 1) % words.length; } setTimeout(step, del ? 40 : 85); }; step(); }
  function rotator(el) { if (el._ro) return; el._ro = 1; const items = [...el.children]; let i = 0; items.forEach((x, j) => x.classList.toggle('on', !j));
    setInterval(() => { if (!el.isConnected) return; items[i].classList.remove('on'); items[i].classList.add('off'); const p = items[i]; setTimeout(() => p.classList.remove('off'), 600); i = (i + 1) % items.length; items[i].classList.add('on'); }, 2000); }
  function split(el) { if (el.dataset.splitDone) return; el.dataset.splitDone = 1; const mode = el.dataset.split; const txt = el.textContent;
    el.innerHTML = mode === 'w' ? txt.split(' ').map((w, i) => '<span class="w" style="--i:' + i + '">' + w + '</span>').join(' ') : [...txt].map((c, i) => '<span class="c" style="--i:' + i + '">' + (c === ' ' ? '&nbsp;' : c) + '</span>').join(''); }
  const io = new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting) return; const el = x.target; if (el.dataset.count !== undefined) count(el); if (el.dataset.scramble !== undefined) scramble(el); el.classList.add('in'); }), { threshold: .4 });
  function scan(root, replay) {
    root.querySelectorAll('[data-split]').forEach(split);
    root.querySelectorAll('[data-type]').forEach(typer);
    root.querySelectorAll('[data-rotate]').forEach(rotator);
    root.querySelectorAll('[data-count], [data-scramble], [data-inview]').forEach(el => { if (replay) { el.dataset.count !== undefined && count(el); el.dataset.scramble !== undefined && scramble(el); } if (!el._io) { el._io = 1; io.observe(el); } });
    root.querySelectorAll('[data-cursor]').forEach(cursorArea);
    root.querySelectorAll('[data-scroller]').forEach(scroller);
    root.querySelectorAll('[data-cc-slot]').forEach(ccMount);
  }
  /* ── Claude Code slots: fx-cc/<id>.js registers FXCC[id] = { mount(el, ctx), unmount(el) } ── */
  function ccMount(el) {
    const id = el.dataset.ccSlot, impl = window.FXCC && window.FXCC[id]; if (!impl || el._cc) return; el._cc = 1;
    el.classList.remove('empty'); el.innerHTML = '';
    const css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim();
    try { impl.mount(el, { id, theme: { acc: v('--sp-acc'), acc2: v('--sp-acc2'), bg: v('--sp-bg'), ink: v('--sp-ink'), glass: 'rgb(' + v('--sp-w') + ' / .12)' } }); } catch (err) { el.innerHTML = '<div class="fx-cc-ph"><b>Error en ' + id + '</b><span class="fx-cc-spec">' + err.message + '</span></div>'; }
  }
  window.addEventListener('fx-cc', () => scan(document));
  document.addEventListener('pointerover', e => { const el = e.target.closest && e.target.closest('[data-scramble][data-hover]'); if (el && !el.contains(e.relatedTarget)) scramble(el); });
  new MutationObserver(() => { clearTimeout(FX._sc); FX._sc = setTimeout(() => scan(document), 30); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => scan(document));

  /* ── scroll-driven demos (inside a scrollable box) ── */
  function scroller(el) { if (el._scr) return; el._scr = 1; const upd = () => { const p = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight); el.style.setProperty('--p', p.toFixed(4)); el.querySelectorAll('[data-reveal]').forEach(r => { const rr = r.getBoundingClientRect(), er = el.getBoundingClientRect(); r.classList.toggle('in', rr.top < er.bottom - 30); }); }; el.addEventListener('scroll', upd, { passive: true }); upd(); }

  /* ── cursors ── */
  const areas = new Set();
  function cursorArea(a) {
    if (a._cu) return; a._cu = { cx: 0, cy: 0, lx: 0, ly: 0, in: false, pts: [], type: a.dataset.cursor }; areas.add(a); const s = a._cu;
    a.addEventListener('pointermove', e => { const r = a.getBoundingClientRect(); s.cx = e.clientX - r.left; s.cy = e.clientY - r.top; if (!s.in) { s.lx = s.cx; s.ly = s.cy; } s.in = true; a.classList.add('cin');
      const lab = e.target.closest('[data-label]'); a.style.setProperty('--lab', lab ? '"' + lab.dataset.label + '"' : '""'); a.classList.toggle('clab', !!lab);
      const lb = a.querySelector('.fx-cur-label'); if (lb) lb.textContent = lab ? lab.dataset.label : '';
      const stick = e.target.closest('[data-stick]'); s.stick = stick || null;
      if (s.type === 'sparkle' && Math.random() < .5) { const p = document.createElement('i'); p.className = 'fx-cur-spark'; p.style.left = s.cx + 'px'; p.style.top = s.cy + 'px'; p.style.setProperty('--dx', (Math.random() - .5) * 60 + 'px'); p.style.setProperty('--dy', (Math.random() * 40 + 10) + 'px'); a.appendChild(p); setTimeout(() => p.remove(), 900); }
      s.pts.push({ x: s.cx, y: s.cy, t: performance.now() }); });
    a.addEventListener('pointerleave', () => { s.in = false; a.classList.remove('cin', 'cdown'); });
    a.addEventListener('pointerdown', () => a.classList.add('cdown')); a.addEventListener('pointerup', () => a.classList.remove('cdown'));
    if (!FX._craf) { FX._craf = 1; requestAnimationFrame(loop); }
  }
  function loop(now) {
    areas.forEach(a => { if (!a.isConnected) { areas.delete(a); return; } const s = a._cu; if (!s.in) return; const k = s.type === 'ring' || s.type === 'stick' ? .16 : .22;
      let tx = s.cx, ty = s.cy, w = '', h = ''; if (s.stick) { const r = s.stick.getBoundingClientRect(), ar = a.getBoundingClientRect(); tx = r.left - ar.left + r.width / 2; ty = r.top - ar.top + r.height / 2; w = r.width + 12 + 'px'; h = r.height + 12 + 'px'; }
      s.lx += (tx - s.lx) * k; s.ly += (ty - s.ly) * k;
      a.style.setProperty('--cx', s.cx + 'px'); a.style.setProperty('--cy', s.cy + 'px'); a.style.setProperty('--lx', s.lx + 'px'); a.style.setProperty('--ly', s.ly + 'px'); a.style.setProperty('--sw', w || '36px'); a.style.setProperty('--sh', h || '36px'); a.classList.toggle('cstick', !!s.stick);
      const v = Math.min(1, Math.hypot(s.cx - s.lx, s.cy - s.ly) / 60); a.style.setProperty('--vel', v.toFixed(3)); a.style.setProperty('--ang', Math.atan2(s.cy - s.ly, s.cx - s.lx) + 'rad');
      a.querySelectorAll('[data-mag]').forEach(m => { const r = m.getBoundingClientRect(), ar = a.getBoundingClientRect(), mx = r.left - ar.left + r.width / 2, my = r.top - ar.top + r.height / 2, d = Math.hypot(s.cx - mx, s.cy - my), f = Math.max(0, 1 - d / 120);
        m.style.transform = 'translate(' + (s.cx - mx) * f * .35 + 'px,' + (s.cy - my) * f * .35 + 'px)'; });
      const cv = a.querySelector('canvas.fx-cur-trail'); if (cv) { const c = cv.getContext('2d'), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== W) { cv.width = W; cv.height = H; }
        s.pts = s.pts.filter(p => now - p.t < 500); c.clearRect(0, 0, W, H); const col = getComputedStyle(document.documentElement).getPropertyValue('--sp-accrgb').trim().split(/\s+/).join(',');
        for (let i = 1; i < s.pts.length; i++) { const p = s.pts[i], q = s.pts[i - 1], age = 1 - (now - p.t) / 500; c.strokeStyle = 'rgba(' + col + ',' + age + ')'; c.lineWidth = age * 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(p.x, p.y); c.stroke(); } } });
    requestAnimationFrame(loop);
  }
})();
