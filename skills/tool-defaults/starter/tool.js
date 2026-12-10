// Tool starter behaviour: collapsing sides, a draggable right panel, tabs, Figma style number fields,
// autosave and the hand back dialog. Wire it with data attributes; see the Starter section of the tool-defaults SKILL.md.
(function () {
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => [...r.querySelectorAll(s)];

  // ---- autosave: state lives in localStorage under one key; every change saves at once
  function store(key, defaults) {
    let s = { ...defaults };
    try { const raw = localStorage.getItem(key); if (raw) s = { ...defaults, ...JSON.parse(raw) }; } catch (e) {}
    const saved = q('[data-saved]');
    let t;
    const save = () => {
      try {
        localStorage.setItem(key, JSON.stringify(s));
        if (saved) { saved.textContent = 'Saved'; clearTimeout(t); t = setTimeout(() => (saved.textContent = 'All changes saved'), 1200); }
      } catch (e) { if (saved) saved.textContent = 'Could not save in this browser'; }
    };
    return { get: () => s, set: (patch) => { s = { ...s, ...patch }; save(); return s; }, save };
  }

  // ---- shell: [data-collapse=side|panel] hides it to its rail, [data-open=side|panel] brings it back
  function shell(st) {
    const apply = () => {
      const s = st.get();
      for (const k of ['side', 'panel']) {
        const el = q(`[data-part=${k}]`), rail = q(`[data-rail=${k}]`), off = !!s[k + 'Hidden'];
        if (!el) continue;
        el.hidden = off; if (rail) rail.hidden = !off;
        if (k === 'panel') { const g = q('[data-grip]'); if (g) g.hidden = off; }
        qa(`[data-collapse=${k}]`).forEach((b) => b.setAttribute('aria-expanded', String(!off)));
      }
      const p = q('[data-part=panel]'); if (p && s.panelW) p.style.width = s.panelW + 'px';
    };
    document.addEventListener('click', (e) => {
      const c = e.target.closest('[data-collapse]'), o = e.target.closest('[data-open]');
      if (c) { st.set({ [c.dataset.collapse + 'Hidden']: true }); apply(); }
      if (o) { st.set({ [o.dataset.open + 'Hidden']: false }); apply(); }
    });
    const grip = q('[data-grip]'), panel = q('[data-part=panel]');
    if (grip && panel) {
      const setW = (w) => { w = Math.max(280, Math.min(w, Math.round(innerWidth * 0.5))); panel.style.width = w + 'px'; return w; };
      grip.addEventListener('pointerdown', (e) => {
        e.preventDefault(); grip.setPointerCapture(e.pointerId); grip.classList.add('on');
        const x0 = e.clientX, w0 = panel.getBoundingClientRect().width;
        const move = (m) => setW(w0 + (x0 - m.clientX));
        const up = () => {
          grip.classList.remove('on'); grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up);
          st.set({ panelW: Math.round(panel.getBoundingClientRect().width) });
        };
        grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up);
      });
      grip.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault(); st.set({ panelW: setW(panel.getBoundingClientRect().width + (e.key === 'ArrowLeft' ? 24 : -24)) });
      });
    }
    apply();
  }

  // ---- tabs: role=tab buttons with aria-controls; the open tab is remembered
  function tabs(st) {
    for (const list of qa('[role=tablist]')) {
      const all = qa('[role=tab]', list);
      const show = (tab) => {
        all.forEach((t) => {
          const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
          const p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = !on;
        });
      };
      const keep = st.get()['tab:' + list.id];
      show(all.find((t) => t.id === keep) || all.find((t) => t.getAttribute('aria-selected') === 'true') || all[0]);
      list.addEventListener('click', (e) => { const t = e.target.closest('[role=tab]'); if (t) { show(t); st.set({ ['tab:' + list.id]: t.id }); } });
      list.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        const i = all.indexOf(document.activeElement); if (i < 0) return;
        const n = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length]; n.focus(); n.click();
      });
    }
  }

  // ---- number fields: drag the label to scrub, Shift for steps of 10; colour swatch and hex in step
  function numbers() {
    for (const nf of qa('.nf')) {
      const lab = q('.nl', nf), inp = q('input', nf);
      if (!lab || !inp || inp.type !== 'number') continue;
      lab.addEventListener('pointerdown', (e) => {
        e.preventDefault(); lab.setPointerCapture(e.pointerId);
        const x0 = e.clientX, v0 = +inp.value || 0, step = +inp.step || 1;
        const lo = inp.min === '' ? -Infinity : +inp.min, hi = inp.max === '' ? Infinity : +inp.max;
        const move = (m) => {
          const d = Math.round((m.clientX - x0) / 2) * step * (m.shiftKey ? 10 : 1);
          inp.value = Math.max(lo, Math.min(hi, +(v0 + d).toFixed(4)));
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        };
        const up = () => { lab.removeEventListener('pointermove', move); lab.removeEventListener('pointerup', up); };
        lab.addEventListener('pointermove', move); lab.addEventListener('pointerup', up);
      });
    }
    for (const cf of qa('.cf')) {
      const sw = q('input[type=color]', cf), hex = q('input[type=text]', cf);
      if (!sw || !hex) continue;
      sw.addEventListener('input', () => { hex.value = sw.value; hex.dispatchEvent(new Event('input', { bubbles: true })); });
      hex.addEventListener('change', () => {
        if (/^#?[0-9a-f]{6}$/i.test(hex.value)) { sw.value = hex.value.startsWith('#') ? hex.value : '#' + hex.value; sw.dispatchEvent(new Event('input', { bubbles: true })); }
      });
    }
  }

  // ---- bind: every control with data-key reads from and writes to the state
  function bind(st, onChange) {
    for (const el of qa('[data-key]')) {
      const k = el.dataset.key, v = st.get()[k];
      if (v !== undefined) { if (el.type === 'checkbox') el.checked = !!v; else el.value = v; }
      el.addEventListener('input', () => {
        st.set({ [k]: el.type === 'checkbox' ? el.checked : el.type === 'number' ? +el.value : el.value });
        if (onChange) onChange(st.get());
      });
    }
    if (onChange) onChange(st.get());
  }

  // ---- hand back: one dialog with the values as plain text and a copy button
  function send(title, text) {
    let d = q('#sendDialog');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'sendDialog'; d.className = 'send';
      d.innerHTML = '<h2></h2><p>Copy this and paste it into the chat. It is also saved here.</p><pre></pre>' +
        '<div class="acts"><button class="ghost" type="button" data-close>Close</button><button class="solid" type="button" data-copy>Copy</button></div>';
      d.addEventListener('click', async (e) => {
        if (e.target.closest('[data-close]') || e.target === d) d.close();
        const c = e.target.closest('[data-copy]');
        if (!c) return;
        try { await navigator.clipboard.writeText(q('pre', d).textContent); c.textContent = 'Copied'; }
        catch (er) { const r = document.createRange(); r.selectNodeContents(q('pre', d)); getSelection().removeAllRanges(); getSelection().addRange(r); c.textContent = 'Selected, press copy'; }
        setTimeout(() => (c.textContent = 'Copy'), 1500);
      });
      document.body.appendChild(d);
    }
    q('h2', d).textContent = title; q('pre', d).textContent = text; d.showModal();
  }

  window.Tool = { store, shell, tabs, numbers, bind, send };
})();
