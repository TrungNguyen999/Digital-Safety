/* ===== CODER: the monitor screen with block programming ===== */
const Coder = (function() {
  const L = Logic,
    T = Lang.t,
    $ = id => document.getElementById(id);
  const el = {
    mon: $('monitor'),
    files: $('files'),
    folders: $('folders'),
    note: $('note'),
    pal: $('palette'),
    ws: $('ws'),
    run: $('runBtn'),
    clear: $('clearBtn'),
    hint: $('hintBtn'),
    fb: $('fb'),
    modal: $('lvlModal'),
    title: $('missionTitle'),
    fcount: $('fcount')
  };
  const C = {
    sfx: () => {},
    onFinish: () => {}
  };
  let li = 0,
    prog = [],
    running = false,
    attempts = 0,
    junior = false,
    active = false,
    pending = false,
    sorted = [],
    modalOpen = false,
    fbState = null;
  const fileEls = {},
    folderEls = {},
    counts = {};
  const elOf = new WeakMap();
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const mk = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const fname = id => L.FOLDERS[id].icon + ' ' + L.folderName(id);
  const kw = k => T('kw.' + k);
  const lv = () => L.LEVELS[li];
  const initialProgram = () => junior ? [{ t: 'if', cond: null, then: [], else: [] }] : [];
  const label = id => junior
    ? (id === 'type:photo' ? '📷 ' + T('ty.photo') : '📄 ' + T('ty.document'))
    : L.condLabel(id);

  // Compact devices devote the screen to either the instructions or the program.
  const compact = matchMedia('(max-width: 820px), (max-height: 580px)');
  const picker = $('picker');

  function view(name) {
    el.mon.dataset.view = name;
    document.querySelectorAll('#views button').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.pane === name);
    });
  }
  document.querySelectorAll('#views button').forEach(button => {
    button.onclick = () => view(button.dataset.pane);
  });
  compact.addEventListener('change', () => {
    view('code');
    drawFb();
  });
  $('closePicker').onclick = () => picker.close();

  /* ---------- left pane ---------- */
  function renderLeft() {
    const v = lv();
    el.title.textContent = 'BinOS · ' + L.lt(li, 'title');
    el.note.textContent = L.lt(li, 'rule');
    const showFrom = v.conds.some(c => L.CONDS[c].k === 'from'),
      showPriv = v.conds.some(c => L.CONDS[c].k === 'private');
    el.files.innerHTML = '';
    el.folders.innerHTML = '';
    v.files.forEach(f => {
      const d = mk('div', 'file');
      let chips = '<span class="c2">' + T('ty.' + f.type) + '</span>';
      if (showFrom) chips += '<span class="c2 from-' + f.from + '">' + T('from.' + f.from) + '</span>';
      if (showPriv && f.private) chips += '<span class="c2 priv">' + T('priv') + '</span>';
      d.innerHTML = '<span class="fi">' + f.icon + '</span><div><div class="nm">' + L.fileName(f.name) +
        '</div><div class="chips">' + chips + '</div></div>';
      el.files.append(d);
      fileEls[f.id] = d;
    });
    v.folders.forEach(id => {
      const F = L.FOLDERS[id],
        d = mk('div', 'fold');
      d.style.background = F.color;
      counts[id] = 0;
      d.innerHTML = '<span class="cnt">0</span><div class="fic">' + F.icon + '</div><b>' + L.folderName(
        id) + '</b><div class="mini"></div>';
      el.folders.append(d);
      folderEls[id] = d;
    });
    applySorted();
  }

  function applySorted() {
    const v = lv();
    sorted.forEach(s => {
      fileEls[s.id].classList.add('done');
      counts[s.to]++;
      folderEls[s.to].querySelector('.cnt').textContent = counts[s.to];
      folderEls[s.to].querySelector('.mini').textContent += s.icon;
    });
    el.fcount.textContent = T('m.sorted', {
      n: sorted.length,
      m: v.files.length
    });
  }

  function resetFiles() {
    // The first three files stay sorted after the manual warm-up, even on retries.
    sorted = li ? [] : lv().files.slice(0, 3);
    el.files.querySelectorAll('.file').forEach(d => d.classList.remove('done', 'bad', 'active'));
    Object.keys(folderEls).forEach(id => {
      counts[id] = 0;
      folderEls[id].querySelector('.cnt').textContent = '0';
      folderEls[id].querySelector('.mini').textContent = '';
    });
    applySorted();
  }

  /* ---------- palette ---------- */
  function protoLabel(p) {
    if (p.kind === 'act') return T('blk.move', {
      f: fname(p.f)
    });
    if (p.kind === 'cnd') return label(p.id);
    if (p.kind === 'and') return '▢ <span class="kw">' + kw('and') + '</span> ▢';
    if (p.kind === 'or') return '▢ <span class="kw">' + kw('or') + '</span> ▢';
    return '<span class="kw">' + kw('if') + '</span> ▢ <span class="kw">' + kw('then') +
      '</span> … <span class="kw">' + kw('else') + '</span> …';
  }

  function protoClass(p) {
    return p.kind === 'if' ? 'blk pbif if-proto' : p.kind === 'act' ? 'blk act' : p.kind === 'cnd' ? 'blk cnd' :
      'blk opr';
  }
  // The desktop palette and slot picker use the same block definitions.
  function groups() {
    const v = lv();
    return [
      ['cat.control', junior ? [] : [{ kind: 'if' }]],
      ['cat.cond', v.conds.map(id => ({ kind: 'cnd', id }))],
      ['cat.combine', v.ops.map(kind => ({ kind }))],
      ['cat.act', v.folders.map(f => ({ kind: 'act', f }))]
    ];
  }

  function renderPalette() {
    el.pal.replaceChildren();
    for (const [title, blocks] of groups()) {
      if (blocks.length) el.pal.append(mk('div', 'cat', T(title)));
      for (const p of blocks) {
        const b = mk('button', protoClass(p) + ' pb', protoLabel(p));
        b.onpointerdown = e => startDrag(e, p, b);
        // Pointer activation is handled on release. Keyboard clicks have no pointer detail.
        b.onclick = event => {
          if (!event.detail && !running) autoPlace(p);
        };
        el.pal.append(b);
      }
    }
  }

  // Empty spaces are real buttons so touch, keyboard and mouse use the same path.
  function addButton(slot, label) {
    const button = mk('button', 'addBlock', '+ ' + label);
    if (!slot.classList.contains('root')) button.setAttribute('aria-haspopup', 'dialog');
    slot.append(button);
    button.onclick = () => {
      if (running) return;
      if (slot.classList.contains('root')) {
        place(slot._slot, {
          kind: 'if'
        });
        C.sfx('pop');
        renderProgram();
        focusNext();
        return;
      }
      $('pickerTitle').textContent = T('m.choose') + ' · ' + label;
      $('closePicker').setAttribute('aria-label', T('m.close'));
      const list = $('options');
      list.replaceChildren();
      for (const [, blocks] of groups()) {
        for (const p of blocks) {
          if (!accepts(slot._slot, p)) continue;
          const choice = mk('button', protoClass(p), protoLabel(p));
          choice.onclick = () => {
            picker.close();
            place(slot._slot, p);
            C.sfx('pop');
            renderProgram();
            focusNext();
          };
          list.append(choice);
        }
      }
      picker.showModal();
      picker.scrollTop = 0;
      list.querySelector('button').focus();
    };
  }

  function focusNext() {
    // Move keyboard focus to the next empty branch after the DOM is rebuilt.
    const next = el.ws.querySelector('.addBlock') || el.run;
    next.focus({
      preventScroll: true
    });
    next.scrollIntoView({
      block: 'nearest'
    });
  }

  /* ---------- program rendering ---------- */
  function xBtn(label, fn) {
    const b = mk('button', 'x', '✕');
    b.setAttribute('aria-label', T('m.remove') + ' ' + label);
    b.onclick = () => {
      if (running) return;
      C.sfx('click');
      fn();
      focusNext();
    };
    return b;
  }

  function condSlot(owner, key) {
    const s = mk('span', 'slot cond');
    s._slot = {
      kind: 'cond',
      get: () => owner[key],
      set: v => {
        owner[key] = v;
      }
    };
    const c = owner[key];
    if (c) s.append(condBlock(c, owner, key));
    else addButton(s, T('ph.cond') + (key === 'cond' ? '' : key === 'a' ? ' 1' : ' 2'));
    return s;
  }

  function condBlock(c, owner, key) {
    if (c.t === 'c') {
      const b = mk('span', 'blk cnd', label(c.id));
      b.append(xBtn(b.textContent, () => {
        owner[key] = null;
        renderProgram();
      }));
      return b;
    }
    const b = mk('span', 'blk opr');
    b.append(condSlot(c, 'a'), mk('span', 'kw', kw(c.t)), condSlot(c, 'b'));
    b.append(xBtn(kw(c.t), () => {
      owner[key] = null;
      renderProgram();
    }));
    return b;
  }

  function stmtSlot(arr, root, branch) {
    const s = mk('div', 'slot stmts' + (root ? ' root' : ''));
    s._slot = {
      kind: 'stmts',
      arr
    };
    arr.forEach((n, i) => s.append(stmtBlock(n, arr, i)));
    if (!arr.length) addButton(s, root ? T('m.start') : kw(branch) + ' · ' + T('m.add'));
    return s;
  }

  function stmtBlock(n, arr, i) {
    if (n.t === 'act') {
      const b = mk('div', 'blk act', T('blk.move', {
        f: fname(n.f)
      }));
      b.append(xBtn(b.textContent, () => {
        arr.splice(i, 1);
        renderProgram();
      }));
      return b;
    }
    const b = mk('div', 'blk if');
    elOf.set(n, b);
    const head = mk('div', 'row head');
    head.append(mk('span', 'kw', kw('if')), condSlot(n, 'cond'), mk('span', 'kw', kw('then')));
    if (!junior) head.append(xBtn(kw("if"), () => {
      arr.splice(i, 1);
      renderProgram();
    }));
    b.append(head, stmtSlot(n.then, false, 'then'), mk('div', 'row', '<span class="kw">' + kw('else') +
      '</span>'), stmtSlot(n.else, false, 'else'));
    return b;
  }

  function renderProgram() {
    const offset = el.ws.scrollTop;
    el.ws.replaceChildren();
    el.ws.append(mk('div', 'hat', T('m.hat')), stmtSlot(prog, true));
    el.ws.scrollTop = offset;
  }

  /* ---------- drag & drop (pointer based: mouse + touch) ---------- */
  let drag = null;
  const mkNode = p => p.kind === 'if' ? {
    t: 'if',
    cond: null,
    then: [],
    else: []
  } : p.kind === 'act' ? {
    t: 'act',
    f: p.f
  } : p.kind === 'cnd' ? {
    t: 'c',
    id: p.id
  } : {
    t: p.kind,
    a: null,
    b: null
  };
  const accepts = (slot, p) => slot.kind === 'stmts' ? (p.kind === 'if' || p.kind === 'act') : (p.kind ===
    'cnd' || p.kind === 'and' || p.kind === 'or');

  function place(slot, p) {
    const n = mkNode(p);
    if (slot.kind === 'stmts') slot.arr.push(n);
    else slot.set(n);
  }

  function slotAt(x, y, p) {
    const els = document.elementsFromPoint(x, y);
    for (const e of els) {
      const s = e.closest && e.closest('.slot');
      if (s && s._slot && accepts(s._slot, p) && el.ws.contains(s)) return s;
    }
    return null;
  }

  function allSlots() {
    const out = [{
      kind: 'stmts',
      arr: prog,
      root: true
    }];
    const condSlots = (owner, key) => {
      out.push({
        kind: 'cond',
        get: () => owner[key],
        set: v => {
          owner[key] = v;
        }
      });
      const c = owner[key];
      if (c && (c.t === 'and' || c.t === 'or')) {
        condSlots(c, 'a');
        condSlots(c, 'b');
      }
    };
    (function walk(arr) {
      arr.forEach(n => {
        if (n.t === 'if') {
          condSlots(n, 'cond');
          out.push({
            kind: 'stmts',
            arr: n.then
          });
          out.push({
            kind: 'stmts',
            arr: n.else
          });
          walk(n.then);
          walk(n.else);
        }
      });
    })(prog);
    return out;
  }

  function autoPlace(p) {
    const slots = allSlots();
    let target = null;
    const isCond = p.kind === 'cnd' || p.kind === 'and' || p.kind === 'or';
    if (isCond) target = slots.find(s => s.kind === 'cond' && !s.get());
    else if (p.kind === 'if') target = slots.find(s => s.kind === 'stmts' && !s.arr.length);
    else {
      const hasIf = prog.some(n => n.t === 'if');
      target = slots.find(s => s.kind === 'stmts' && !s.arr.length && (!s.root || !hasIf));
    }
    if (!target) {
      say(() => T(isCond ? 'fb.nocond' : 'fb.nospot'), 'warn');
      C.sfx('bad');
      return;
    }
    place(target, p);
    C.sfx('pop');
    renderProgram();
  }

  function startDrag(e, p, node) {
    if (running || e.button > 0) return;
    e.preventDefault();
    drag = {
      p,
      node,
      x0: e.clientX,
      y0: e.clientY,
      moved: false,
      ghost: null,
      hot: null,
      id: e.pointerId
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function setHot(s) {
    if (drag.hot && drag.hot !== s) drag.hot.classList.remove('hot');
    drag.hot = s;
    if (s) s.classList.add('hot');
  }

  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) {
      drag.moved = true;
      const g = drag.node.cloneNode(true);
      g.classList.add('ghost');
      document.body.append(g);
      drag.ghost = g;
      C.sfx('click');
    }
    if (drag.moved) {
      const g = drag.ghost;
      g.style.left = (e.clientX - 24) + 'px';
      g.style.top = (e.clientY - 22) + 'px';
      setHot(slotAt(e.clientX, e.clientY, drag.p));
    }
  }

  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    const d = drag;
    drag = null;
    if (d.hot) d.hot.classList.remove('hot');
    if (d.ghost) d.ghost.remove();
    if (e.type === 'pointercancel') return;
    if (!d.moved) {
      autoPlace(d.p);
      return;
    }
    const s = slotAt(e.clientX, e.clientY, d.p);
    if (s) {
      place(s._slot, d.p);
      C.sfx('pop');
      renderProgram();
    } else C.sfx('bad');
  }

  /* ---------- feedback bar (re-drawn on language change) ---------- */
  function say(fn, kind, withShow) {
    fbState = {
      fn,
      kind,
      withShow
    };
    drawFb();
  }

  function drawFb() {
    if (!fbState) return;
    el.fb.scrollTop = 0;
    el.fb.className = fbState.kind || '';
    el.fb.innerHTML = '<span class="av">🧒</span><div>' + fbState.fn() + '</div>';
    if (fbState.withShow) {
      const b = mk('button', null, T('fb.show'));
      b.onclick = () => {
        const k = li;
        Guard.ask(k).then(ok => {
          if (ok && li === k) showSolution();
        });
      };
      el.fb.lastChild.append(b);
    }
  }

  /* ---------- run ---------- */
  function setLocked(b) {
    el.ws.inert = el.pal.inert = b;
    running = b;
    [el.run, el.clear, el.hint, $('homeBtn'), $('skipBtn')].forEach(x => x.disabled = b);
    el.ws.style.pointerEvents = b ? 'none' : '';
    if (!b && pending) {
      pending = false;
      refresh();
    }
  }

  function flyTo(card, fold) {
    if (!card.offsetWidth || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = card.getBoundingClientRect(),
      b = fold.getBoundingClientRect();
    const f = mk('div', 'fly', card.querySelector('.fi').textContent);
    f.style.left = a.left + 'px';
    f.style.top = a.top + 'px';
    document.body.append(f);
    requestAnimationFrame(() => {
      f.style.left = (b.left + b.width / 2 - 14) + 'px';
      f.style.top = (b.top + 8) + 'px';
      f.style.opacity = '.2';
      f.style.transform = 'scale(.6)';
    });
    setTimeout(() => f.remove(), 520);
  }
  async function run() {
    if (running || !active) return;
    const err = L.validate(prog);
    if (err) {
      say(() => '🤔 ' + T(err), 'warn');
      C.sfx('bad');
      return;
    }
    if (compact.matches) view('task');
    setLocked(true);
    resetFiles();
    say(() => T('fb.running'), '');
    const v = lv();
    let ok = sorted.length;
    for (const f of v.files.slice(ok)) {
      if (compact.matches) say(() => T('m.sorted', {
        n: ok,
        m: v.files.length
      }) + ' · ' + L.fileName(f.name), '');
      const card = fileEls[f.id];
      card.classList.add('active');
      card.scrollIntoView({
        block: 'nearest'
      });
      const trace = [];
      const out = L.exec(prog, f, trace);
      ws_clear();
      for (const t of trace) {
        const h = elOf.get(t.s);
        if (h) h.classList.add(t.r ? 'ev-true' : 'ev-false');
        C.sfx(t.r ? 'ok2' : 'tick');
        await sleep(430);
      }
      await sleep(180);
      card.classList.remove('active');
      if (out === f.to) {
        flyTo(card, folderEls[out]);
        card.classList.add('done');
        counts[out]++;
        sorted.push({
          id: f.id,
          to: out,
          icon: f.icon
        });
        folderEls[out].querySelector('.cnt').textContent = counts[out];
        folderEls[out].querySelector('.mini').textContent += f.icon;
        folderEls[out].classList.remove('pulse');
        void folderEls[out].offsetWidth;
        folderEls[out].classList.add('pulse');
        ok++;
        el.fcount.textContent = T('m.sorted', {
          n: ok,
          m: v.files.length
        });
        C.sfx('ok');
        await sleep(260);
      } else {
        card.classList.add('bad');
        C.sfx('bad');
        attempts++;
        const idx = li;
        say(() => T(out ? 'fb.wrong' : 'fb.nomatch', {
          file: L.fileName(f.name),
          to: out ? fname(out) : '',
          want: fname(f.to),
          why: L.why(idx, f.to)
        }), 'bad', attempts >= 3);
        setLocked(false);
        if (compact.matches) view('code');
        return;
      }
    }
    ws_clear();
    setLocked(false);
    say(() => T('m.sorted', {
      n: ok,
      m: v.files.length
    }), 'good');
    const miss = L.missingReq(v, prog);
    if (miss) {
      if (compact.matches) view('code');
      say(() => '🌟 ' + T('req.' + miss), 'warn');
      C.sfx('bad');
      return;
    }
    levelComplete();
  }

  function ws_clear() {
    el.ws.querySelectorAll('.ev-true,.ev-false').forEach(e => e.classList.remove('ev-true', 'ev-false'));
  }

  function showSolution() {
    prog = L.clone(lv().solution);
    renderProgram();
    say(() => T('fb.solution'), 'good');
    C.sfx('pop');
  }

  function renderModal() {
    const last = junior || li !== 0;
    el.modal.hidden = false;
    $('views').inert = true;
    el.mon.querySelector('.cols').inert = true;
    $('homeBtn').disabled = $('skipBtn').disabled = true;
    $('levelResult').textContent = T('md.title');
    $('tipText').textContent = L.lt(li, 'tip');
    $('codeReview').dataset.h = T('md.code');
    $('codeReview').textContent = L.toText(prog).join('\n');
    $('nextBtn').textContent = T(last ? 'md.finish' : 'md.next');
    el.modal.firstElementChild.scrollTop = 0;
    $('nextBtn').focus({
      preventScroll: true
    });
    $('nextBtn').onclick = () => {
      $('views').inert = false;
      el.mon.querySelector('.cols').inert = false;
      $('homeBtn').disabled = $('skipBtn').disabled = false;
      C.sfx('click');
      el.modal.hidden = true;
      modalOpen = false;
      finishLesson();
    };
  }

  function levelComplete() {
    C.sfx('win');
    modalOpen = true;
    renderModal();
  }

  function loadLevel() {
    prog = initialProgram();
    attempts = 0;
    sorted = li ? [] : lv().files.slice(0, 3);
    running = false;
    setLocked(false);
    renderLeft();
    renderPalette();
    renderProgram();
    view('task');
    $('taskPane').scrollTop = el.ws.scrollTop = el.pal.scrollTop = 0;
    say(() => T(compact.matches ? 'm.tap' : li === 0 ? 'fb.intro' : 'fb.new'), '');
    renderHintBtn();
  }
  /* re-draw everything in the current language (keeps the player's program) */
  function refresh() {
    if (!active) return;
    if (running) {
      pending = true;
      return;
    }
    renderLeft();
    renderPalette();
    renderProgram();
    drawFb();
    renderHintBtn();
    if (modalOpen) renderModal();
  }
  /* the Hint button shows a lock while a password is needed */
  function renderHintBtn() {
    el.hint.textContent = T('m.hint') + (Guard.needsPw(li) ? ' 🔒' : '');
  }
  Guard.onChange(() => {
    renderHintBtn();
    drawFb();
  });
  renderHintBtn();
  Lang.on(refresh);

  /* ---------- wire up ---------- */
  el.run.onclick = run;
  el.clear.onclick = () => {
    if (running) return;
    prog = initialProgram();
    renderProgram();
    resetFiles();
    C.sfx('click');
    say(() => T('fb.cleared'), '');
    focusNext();
  };
  el.hint.onclick = () => {
    if (running) return;
    C.sfx('click');
    const idx = li;
    Guard.ask(idx).then(ok => {
      if (ok && li === idx) say(() => '💡 ' + L.lt(idx, 'hint'), 'warn', attempts >= 2);
    });
  };
  // Preserve unfinished programs when players switch apps.
  const drafts = new Map();
  C.open = (index, easy) => {
    li = index;
    junior = easy;
    active = true;
    loadLevel();
    if (drafts.has(li)) {
      prog = drafts.get(li);
      renderProgram();
    }
  };
  C.close = () => {
    if (active) drafts.set(li, prog);
    active = false;
  };
  function finishLesson() {
    drafts.delete(li);
    active = false;
    C.onFinish(li);
  }
  C.skip = () => {
    if (!running && !modalOpen) finishLesson();
  };
  C.level = () => li;
  C._run = run;
  C._program = () => prog;
  C._setProgram = p => {
    prog = p;
    renderProgram();
  }; // for testing
  return C;
})();
