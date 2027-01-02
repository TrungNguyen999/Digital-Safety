/* ===== GAME: input, quest flow, dialogue, audio, ending ===== */
(function() {
  const $ = id => document.getElementById(id);
  const T = Lang.t;
  const S = {
    phase: 'title',
    quest: 'talk',
    armed: true,
    near: null,
    moved: false
  };
  const has3D = !!World;

  /* ---------- audio (instrumental loop and synthesized effects) ---------- */
  let muted = false;
  let awaitingGesture = false;
  const Snd = (function() {
    let ac = null;
    const music = $('music');
    music.volume = .3;

    // A browser waiting for input has not changed the player's mute preference.
    function retryMusic(event) {
      if (event.target.closest('[data-sound]') || muted || !music.paused) return;
      if (event.type === 'pointerdown' && event.pointerType !== 'mouse') return;
      syncMusic();
    }

    // A source ZIP may contain only a Git LFS pointer. The opening track is
    // stored in regular Git and also covers stalled requests for the full MP3.
    let stallTimer;
    function useFallback() {
      clearTimeout(stallTimer);
      if (!music.dataset.fallback) {
        if (!muted) toast(T('musicUnavailable'));
        return;
      }
      music.src = music.dataset.fallback;
      delete music.dataset.fallback;
      syncMusic();
    }

    function watchForStall() {
      clearTimeout(stallTimer);
      if (music.dataset.fallback && !music.paused && !document.hidden) {
        stallTimer = setTimeout(useFallback, 8000);
      }
    }

    function syncMusic() {
      if (muted || document.hidden) {
        clearTimeout(stallTimer);
        music.pause();
        return;
      }
      if (music.error && music.dataset.fallback) return useFallback();
      if (!music.paused) return;
      if (music.error) music.load();
      const fallback = music.dataset.fallback;
      music.play().catch(error => {
        if (fallback !== music.dataset.fallback || muted || document.hidden || error.name === 'AbortError') return;
        clearTimeout(stallTimer);
        if (error.name === 'NotAllowedError') {
          awaitingGesture = true;
          soundLabels();
        } else if (!music.error) {
          useFallback();
        }
      });
      watchForStall();
    }
    music.addEventListener('error', useFallback);
    music.addEventListener('waiting', watchForStall);
    music.addEventListener('playing', () => {
      clearTimeout(stallTimer);
      awaitingGesture = false;
      soundLabels();
    });
    // Keep listening for the next interaction after mobile audio interruptions.
    for (const type of ['pointerdown', 'touchend', 'click', 'keydown']) {
      document.addEventListener(type, retryMusic, { capture: true, passive: true });
    }
    document.addEventListener('visibilitychange', syncMusic);
    window.addEventListener('pageshow', syncMusic);
    syncMusic();

    function ctx() {
      if (!ac) {
        try {
          ac = new(window.AudioContext || window.webkitAudioContext)();
        } catch (e) {}
      }
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
      return ac;
    }

    function tone(f, t0, d, type, vol) {
      const a = ctx();
      if (!a) return;
      const o = a.createOscillator(),
        g = a.createGain(),
        t = a.currentTime + t0;
      o.type = type || 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g);
      g.connect(a.destination);
      o.start(t);
      o.stop(t + d + 0.03);
    }
    const S = {
      click: [
        [700, 0, .05, 'square', .05]
      ],
      pop: [
        [520, 0, .07, 'sine', .13],
        [780, .05, .08, 'sine', .11]
      ],
      tick: [
        [330, 0, .07, 'triangle', .1]
      ],
      ok2: [
        [640, 0, .08, 'triangle', .12]
      ],
      ok: [
        [523, 0, .09, 'sine', .13],
        [659, .08, .09, 'sine', .13],
        [784, .16, .14, 'sine', .13]
      ],
      bad: [
        [220, 0, .16, 'sawtooth', .07],
        [165, .14, .22, 'sawtooth', .07]
      ],
      win: [
        [523, 0, .12, 'sine', .14],
        [659, .11, .12, 'sine', .14],
        [784, .22, .12, 'sine', .14],
        [1046, .33, .3, 'sine', .15]
      ],
      zoom: [
        [300, 0, .35, 'sine', .08],
        [600, .12, .3, 'sine', .07]
      ]
    };
    return {
      play(n) {
        if (muted) return;
        if (n === 'blip') {
          tone(380 + Math.random() * 160, 0, .045, 'square', .035);
          return;
        }(S[n] || []).forEach(a => tone(a[0], a[1], a[2], a[3], a[4]));
      },
      unlock() {
        ctx();
        syncMusic();
      },
      toggle() {
        // A paused or blocked track needs a play action on the first press.
        muted = !muted && !awaitingGesture && !music.paused;
        syncMusic();
      }
    };
  })();
  Coder.sfx = n => Snd.play(n);

  /* ---------- helpers ---------- */
  const until = fn => new Promise(res => {
    (function chk() {
      if (fn()) res();
      else requestAnimationFrame(chk);
    })();
  });
  let toastT = null;

  function toast(msg) {
    const t = $('toast');
    t.innerHTML = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('show'), 3200);
  }
  const touch = matchMedia('(pointer:coarse)').matches || ('ontouchstart' in window);
  if (touch) document.body.classList.add('touch');

  /* ---------- HUD ---------- */
  function updateHud() {
    const d = Lab.count();
    const o = {
      talk: ['💬', T('obj.talk')],
      computer: ['💻', T('obj.computer', {
        n: d
      })],
      report: ['🧧', T('obj.report')],
      complete: ['🎉', T('obj.complete')]
    } [S.quest];
    $('objIc').textContent = o[0];
    $('objText').textContent = o[1];
    const p = $('pips');
    p.innerHTML = '<span>' + T('hud.pips') + '</span>';
    for (let i = 0; i < 5; i++) {
      const x = document.createElement('i');
      if (i < d) x.className = 'on';
      p.append(x);
    }
    if (has3D) World.setMarker(S.quest === 'talk' || S.quest === 'report' ? 'bin' : S.quest === 'computer' ?
      'pc' : null);
    updateAct();
  }

  function updateAct() {
    const bin = S.near === 'bin';
    $('actIc').textContent = bin ? '💬' : '💻';
    $('actTx').textContent = bin ? T('act.talk') : T('act.use');
  }

  function soundLabels() {
    document.querySelectorAll('[data-sound]').forEach(button => {
      const showPlay = !muted && awaitingGesture && button.closest('#title') !== null;
      button.classList.toggle('needs-play', showPlay);
      button.textContent = showPlay ? '▶ ' + T('playMusic') : muted ? '🔇' : '🔊';
      button.setAttribute('aria-label', T(showPlay ? 'playMusic' : 'sound'));
      if (showPlay) button.removeAttribute('aria-pressed');
      else button.setAttribute('aria-pressed', String(!muted));
    });
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-sound]')) return;
    Snd.toggle();
    soundLabels();
  });
  Lang.on(soundLabels);
  soundLabels();

  /* ---------- dialogue ---------- */
  const dlg = $('dlg'),
    dTxt = $('dlgTxt'),
    dCh = $('dlgCh'),
    dNx = $('dlgNx');
  let typing = null,
    waiter = null,
    dlgState = null;

  function typeLine(s) {
    return new Promise(res => {
      const chars = Array.from(s);
      let i = 0;
      dTxt.textContent = '';
      const iv = setInterval(() => {
        i++;
        dTxt.textContent = chars.slice(0, i).join('');
        if (i % 3 === 0) Snd.play('blip');
        if (i >= chars.length) {
          clearInterval(iv);
          typing = null;
          res();
        }
      }, 24);
      typing = {
        skip() {
          i = chars.length - 1;
        },
        abort() {
          clearInterval(iv);
          typing = null;
          res();
        }
      };
    });
  }
  /* lines / choices may be arrays or functions returning arrays, so they can be re-read after a language switch */
  function say(lines, choices, who) {
    const LN = typeof lines === 'function' ? lines : () => lines;
    const CH = choices ? (typeof choices === 'function' ? choices : () => choices) : null;
    return new Promise(async resolve => {
      dlg.hidden = false;
      $('dlgWho').textContent = who || 'Bin';
      const n = LN().length;
      for (let i = 0; i < n; i++) {
        const last = i === n - 1;
        dlgState = {
          LN,
          CH,
          i,
          pick: null,
          choicesShown: false
        };
        dCh.innerHTML = '';
        dNx.style.visibility = 'hidden';
        await typeLine(LN()[i]);
        if (last && CH) {
          const idx = await new Promise(r => {
            dlgState.pick = r;
            dlgState.choicesShown = true;
            buildChoices();
            waiter = () => r(0);
          });
          waiter = null;
          dlgState = null;
          dlg.hidden = true;
          dCh.innerHTML = '';
          resolve(idx);
          return;
        }
        dNx.style.visibility = 'visible';
        await new Promise(r => {
          waiter = r;
        });
        waiter = null;
      }
      dlgState = null;
      dlg.hidden = true;
      resolve(0);
    });
  }

  function buildChoices() {
    const st = dlgState;
    if (!st || !st.CH) return;
    dCh.innerHTML = '';
    st.CH().forEach((c, k) => {
      const b = document.createElement('button');
      b.textContent = c;
      if (k > 0) b.className = 'alt';
      b.onclick = e => {
        e.stopPropagation();
        Snd.play('click');
        st.pick(k);
      };
      dCh.append(b);
    });
  }
  Lang.on(() => {
    if (dlg.hidden || !dlgState) return;
    if (typing) typing.abort(); // finish the line instantly in the new language
    const l = dlgState.LN()[dlgState.i];
    if (l !== undefined) dTxt.textContent = l;
    if (dlgState.choicesShown) buildChoices();
  });

  function advance() {
    if (typing) {
      typing.skip();
      return;
    }
    if (waiter) {
      const w = waiter;
      waiter = null;
      w();
    }
  }
  dlg.addEventListener('pointerdown', e => {
    if (!['explore', 'dialogue'].includes(S.phase)) return;
    if (e.target.tagName === 'BUTTON') return;
    advance();
  });

  /* ---------- Bin conversations ---------- */
  async function talkBin() {
    if (S.phase !== 'explore') return;
    S.phase = 'dialogue';
    World.player.speed = 0;
    $('actBtn').hidden = true;
    if (S.quest === 'talk') {
      const c = await say(() => Lang.a('d.intro').map(line => line.replace('{name}', () => Lab.name())), () => Lang.a('d.intro.ch'));
      if (c === 0) {
        S.quest = 'computer';
        updateHud();
        await say(() => Lang.a('d.accept'));
      } else await say(() => Lang.a('d.later'));
    } else if (S.quest === 'computer') {
      const d = Lab.count();
      await say(() => [d ? T('d.remind.n', {
        n: d
      }) : T('d.remind.go'), T('d.remind.2')]);
    } else if (S.quest === 'report') {
      const c = await say(() => Lang.a('d.report'), () => Lang.a('d.report.ch'));
      if (c === 0) {
        await say(() => Lang.a('d.celebrate').map(line => line.replace('{name}', () => Lab.name())));
        S.quest = 'complete';
        updateHud();
        showEnding();
        return;
      }
    } else {
      await say(() => Lang.a('d.after'));
    }
    S.phase = 'explore';
  }

  /* ---------- computer zoom ---------- */
  async function enterPC() {
    if (S.phase !== 'explore') return;
    keys.clear();
    S.phase = 'zoom';
    S.armed = false;
    World.player.speed = 0;
    $('hud').hidden = true;
    $('actBtn').hidden = true;
    Snd.play('zoom');
    World.player.ang = Math.PI;
    World.setZoom(1);
    await until(() => World.zoomT > 0.97);
    Lab.home();
    S.phase = 'coding';
  }
  async function leavePC() {
    Lab.close();
    World.setZoom(0);
    S.phase = 'leaving';
    await until(() => World.zoomT < 0.03);
    World.player.z = -1.4;
    S.armed = true;
    S.phase = 'explore';
    $('hud').hidden = false;
    updateHud();
  }
  // Players choose when to return, so expert tasks can wait until all five apps are clean.
  async function finishLab() {
    if (Lab.count() !== 5) return;
    if (!has3D) {
      Lab.close();
      S.quest = 'complete';
      showEnding();
      return;
    }
    World.setScreen('clean');
    S.quest = 'report';
    await leavePC();
    toast(T('toast.done'));
  }

  /* ---------- ending ---------- */
  let wishN = -1,
    endOpen = false;

  function showEnding() {
    S.phase = 'ending';
    $('hud').hidden = true;
    $('end').hidden = false;
    endOpen = true;
    $('toast').classList.remove('show');
    Snd.play('win');
    renderEnding();
    $('envBtn').focus({
      preventScroll: true
    });
  }

  function renderWish() {
    const wishes = Lang.a('end.wishes');
    $('wish').textContent = wishN < 0 ? T('end.wish0') : wishes[wishN % wishes.length];
  }

  function renderEnding() {
    const tips = T('tips');
    $('end').querySelector('.subtitle').textContent = T('end.sub') + ' · ⭐ ' + Lab.stars();
    $('tips').replaceChildren(...tips.map(text => {
      const item = document.createElement('li');
      item.textContent = text;
      return item;
    }));
    $('envBtn').setAttribute('aria-label', T('end.wish0'));
    renderWish();
  }
  $('envBtn').onclick = () => {
    wishN++;
    renderWish();
    Snd.play('ok');
    Fireworks.burst($('envBtn'));
  };
  $('againBtn').onclick = () => location.reload();
  $('keepBtn').hidden = !has3D;
  $('keepBtn').onclick = () => {
    Fireworks.stop();
    $('end').hidden = true;
    endOpen = false;
    $('hud').hidden = false;
    S.phase = 'explore';
  };
  Lang.on(() => {
    updateHud();
    if (endOpen) renderEnding();
    if (has3D) World.refreshScreen();
    $('startBtn').textContent = has3D ? T('t.start') : T('t.start.no3d');
  });

  /* ---------- input ---------- */
  const keys = new Set();

  function primary() {
    if (S.phase === 'dialogue') {
      advance();
      return;
    }
    if (S.phase !== 'explore') return;
    if (S.near === 'bin') talkBin();
    else if (S.near === 'pc') {
      if (S.quest === 'computer') enterPC();
      else toast(S.quest === 'talk' ? T('toast.ask') : T('toast.clean'));
    }
  }
  window.addEventListener('keydown', e => {
    if (!['explore', 'dialogue'].includes(S.phase)) return;
    if (e.target.tagName === 'BUTTON' && ['Space', 'Enter'].includes(e.code)) return;
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.repeat && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE')) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && (S.phase ===
        'explore' || S.phase === 'dialogue')) e.preventDefault();
    if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {
      if (S.phase === 'explore' || S.phase === 'dialogue') primary();
      return;
    }
    if (S.phase === 'explore') keys.add(e.code);
  });
  window.addEventListener('keyup', e => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());
  $('actBtn').addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    Snd.play('click');
    primary();
  });

  const joy = {
    active: false,
    id: null,
    cx: 0,
    cy: 0,
    x: 0,
    y: 0
  };
  const jz = $('joyzone'),
    jb = $('joybase'),
    jk = $('joyknob');
  jz.addEventListener('pointerdown', e => {
    if (S.phase !== 'explore' || e.pointerType === 'mouse' || joy.active) return;
    joy.active = true;
    joy.id = e.pointerId;
    joy.cx = e.clientX;
    joy.cy = e.clientY;
    const r = jz.getBoundingClientRect();
    jb.style.display = 'block';
    jb.style.left = (e.clientX - r.left) + 'px';
    jb.style.top = (e.clientY - r.top) + 'px';
    jk.style.transform = 'translate(0,0)';
    try {
      jz.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  jz.addEventListener('pointermove', e => {
    if (!joy.active || e.pointerId !== joy.id) return;
    let dx = e.clientX - joy.cx,
      dy = e.clientY - joy.cy;
    const m = Math.hypot(dx, dy) || 1,
      max = 52,
      k = Math.min(1, m / max);
    joy.x = (dx / m) * k;
    joy.y = -(dy / m) * k;
    jk.style.transform = 'translate(' + (dx / m * Math.min(m, max)) + 'px,' + (dy / m * Math.min(m, max)) +
      'px)';
  });
  const joyEnd = e => {
    if (e.pointerId !== joy.id) return;
    joy.active = false;
    joy.x = joy.y = 0;
    jb.style.display = 'none';
  };
  jz.addEventListener('pointerup', joyEnd);
  jz.addEventListener('pointercancel', joyEnd);

  /* ---------- movement + loop ---------- */
  const FWD = {
      x: -3.6 / 10.25,
      z: -9.6 / 10.25
    },
    RGT = {
      x: -FWD.z,
      z: FWD.x
    };

  function blocked(x, z) {
    const B = World.bounds,
      r = 0.38;
    if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) return true;
    for (const o of World.obstacles)
      if (x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r) return true;
    for (const c of World.circles)
      if (Math.hypot(x - c.x, z - c.z) < c.r + r) return true;
    return Math.hypot(x - World.binPos.x, z - World.binPos.z) < 0.95;
  }
  const angDiff = (a, b) => {
    let d = (b - a + Math.PI) % (Math.PI * 2);
    if (d < 0) d += Math.PI * 2;
    return d - Math.PI;
  };
  let binAng = 0.5;

  function update(dt) {
    const p = World.player;
    if (S.phase === 'explore') {
      let ix = 0,
        iy = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) iy += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) iy -= 1;
      ix += joy.x;
      iy += joy.y;
      const len = Math.hypot(ix, iy);
      if (len > 1) {
        ix /= len;
        iy /= len;
      }
      if (len > 0.08) {
        const mx = FWD.x * iy + RGT.x * ix,
          mz = FWD.z * iy + RGT.z * ix,
          sp = 5.4 * Math.min(1, len);
        const nx = p.x + mx * sp * dt,
          nz = p.z + mz * sp * dt;
        if (!blocked(nx, nz)) {
          p.x = nx;
          p.z = nz;
        } else if (!blocked(nx, p.z)) p.x = nx;
        else if (!blocked(p.x, nz)) p.z = nz;
        p.ang += angDiff(p.ang, Math.atan2(mx, mz)) * Math.min(1, dt * 14);
        p.speed = sp;
        if (!S.moved) {
          S.moved = true;
          $('help').classList.add('fade');
        }
      } else p.speed = 0;
    } else p.speed = 0;
    // proximity
    const Z = World.pcZone,
      B = World.binPos;
    const dBin = Math.hypot(p.x - B.x, p.z - B.z),
      inPC = p.x >= Z.x0 && p.x <= Z.x1 && p.z >= Z.z0 && p.z <= Z.z1;
    S.near = S.phase !== 'explore' ? null : (dBin < 2.8 ? 'bin' : (inPC ? 'pc' : null));
    const wantFace = dBin < 7 ? Math.atan2(p.x - B.x, p.z - B.z) : 0.5;
    binAng += angDiff(binAng, wantFace) * Math.min(1, dt * 5);
    World.binFace = binAng;
    World.binWave = (S.quest === 'talk' || S.quest === 'report') && dBin < 9 && S.phase !== 'dialogue' && S
      .phase !== 'coding';
    if (S.phase === 'explore') {
      if (inPC) {
        if (S.armed) {
          S.armed = false;
          if (S.quest === 'computer') enterPC();
          else toast(S.quest === 'talk' ? T('toast.ask') : S.quest === 'report' ? T('toast.clean') : T(
            'toast.clean2'));
        }
      } else S.armed = true;
    }
    const ab = $('actBtn');
    if (S.near) {
      ab.hidden = false;
      updateAct();
    } else ab.hidden = true;
    World.setPlayerVisible(World.zoomT < 0.4);
  }

  /* ---------- start ---------- */
  function startGame(demo) {
    Snd.unlock();
    Snd.play('pop');
    $('title').hidden = true;
    if (has3D) {
      document.body.classList.add('playing');
      World.setMode('play');
    }
    if (demo || !has3D) {
      S.quest = 'computer';
      S.phase = 'coding';
      Lab.home();
    } else {
      $('hud').hidden = false;
      S.phase = 'explore';
      updateHud();
    }
  }
  Lab.init({ start: startGame, exit: leavePC, finish: finishLab, play: Coder.sfx });

  if (has3D) {
    World.setScreen('messy');
    World.setMarker(null);
    let last = performance.now();
    (function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // The monitor and reward screens cover the room. Skip expensive 3D draws while they are open.
      if (!['coding', 'quests', 'ending'].includes(S.phase)) {
        try {
          update(dt);
          World.update(dt);
          World.render();
        } catch (err) {
          console.error(err);
        }
      }
      requestAnimationFrame(frame);
    })(last);
  } else {
    $('noGL').hidden = false;
    $('startBtn').removeAttribute('data-i18n');
    $('startBtn').textContent = T('t.start.no3d');
  }

  Lang.wire();
  window.__game = {
    S,
    Snd,
    talkBin,
    enterPC,
    leavePC,
    update,
    primary
  }; // debug/test hook
})();
