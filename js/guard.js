/* ===== GUARD: grown-up password for Hint and "show me a solution" =====
   A gentle guard for home or class (client-side only, not high security).
   Factory password: change DEFAULT_PASSWORD below. Adults can set their own in "Grown-up settings"
   (title screen); the custom password is stored hashed in this browser only. */
const Guard = (function() {
  const T = Lang.t,
    $ = id => document.getElementById(id);
  const DEFAULT_PASSWORD = 'logiscool2027';
  const KEY_PW = 'bin-hint-pw',
    KEY_ON = 'bin-hint-lock',
    KEY_BAN = 'bin-hint-ban';
  const MAX_FAILS = 3,
    BAN_MS = 30000;
  const mem = {};
  const store = {
    get(k) {
      try {
        const v = localStorage.getItem(k);
        return v === null ? (mem[k] === undefined ? null : mem[k]) : v;
      } catch (e) {
        return mem[k] === undefined ? null : mem[k];
      }
    },
    set(k, v) {
      mem[k] = v;
      try {
        localStorage.setItem(k, v);
      } catch (e) {}
    }
  };
  async function hash(s) {
    const data = 'bin-tet|' + s;
    try {
      if (window.crypto && crypto.subtle) {
        const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
        return 's:' + Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) {}
    let h1 = 0xdeadbeef,
      h2 = 0x41c6ce57;
    for (let i = 0; i < data.length; i++) {
      const c = data.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761);
      h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 'c:' + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }
  async function check(pw) {
    pw = (pw || '').trim();
    const st = store.get(KEY_PW);
    return st ? (await hash(pw)) === st : pw === DEFAULT_PASSWORD;
  }
  const locked = () => store.get(KEY_ON) !== '0';
  let unlockedFor = null,
    pending = null,
    fails = 0,
    stage = 'ask',
    settingsOk = false,
    msg = null,
    tick = null;
  const subs = [];
  const needsPw = key => locked() && unlockedFor !== key;
  const notify = () => subs.forEach(f => {
    try {
      f();
    } catch (e) {
      console.error(e);
    }
  });
  const banLeft = () => Math.max(0, Math.ceil((((+store.get(KEY_BAN)) || 0) - Date.now()) / 1000));

  const wrap = $('pwModal'),
    box = wrap.querySelector('.pwbox');
  const askF = $('pwAsk'),
    setF = $('pwSet'),
    msgEl = $('pwMsg'),
    setMsgEl = $('pwSetMsg');

  function setMsg(key, vars, cls) {
    msg = key ? {
      key,
      vars,
      cls
    } : null;
    renderMsg();
  }

  function renderMsg() {
    [msgEl, setMsgEl].forEach(m => {
      m.textContent = msg ? T(msg.key, msg.vars) : '';
      m.className = 'pwmsg' + (msg && msg.cls ? ' ' + msg.cls : '');
    });
  }

  function applyPh() {
    $('pwIn').placeholder = T('pw.ph');
    $('pwCur').placeholder = T('pw.ph');
    $('pwNew').placeholder = T('pw.s.new');
    $('pwNew2').placeholder = T('pw.s.new2');
  }

  function startBanTimer() {
    clearInterval(tick);
    const upd = () => {
      const s = banLeft();
      if (s > 0) {
        setMsg('pw.wait', {
          s
        });
      } else {
        clearInterval(tick);
        tick = null;
        if (msg && msg.key === 'pw.wait') setMsg(null);
      }
      [$('pwIn'), $('pwCur')].forEach(i => i.disabled = s > 0);
    };
    upd();
    if (banLeft() > 0) tick = setInterval(upd, 500);
  }

  function view(v) {
    stage = v;
    askF.hidden = v !== 'ask';
    setF.hidden = v === 'ask';
    $('pwSetLogin').hidden = v !== 'login';
    $('pwSetBody').hidden = v !== 'body';
    $('pwIn').value = '';
    $('pwCur').value = '';
    $('pwNew').value = '';
    $('pwNew2').value = '';
    setMsg(null);
    applyPh();
    startBanTimer();
    setTimeout(() => {
      const f = v === 'ask' ? $('pwIn') : v === 'login' ? $('pwCur') : $('pwNew');
      if (f && !f.disabled) f.focus();
    }, 60);
  }

  function open(v) {
    wrap.hidden = false;
    view(v);
  }

  function close() {
    wrap.hidden = true;
    clearInterval(tick);
    tick = null;
    settingsOk = false;
  }

  function cancel() {
    const p = pending;
    pending = null;
    close();
    if (p) p.res(false);
  }

  function wrong() {
    fails++;
    box.classList.remove('shake');
    void box.offsetWidth;
    box.classList.add('shake');
    if (fails >= MAX_FAILS) {
      fails = 0;
      store.set(KEY_BAN, String(Date.now() + BAN_MS));
      startBanTimer();
    } else setMsg('pw.wrong');
  }
  /* ask for the password; resolves true when hints may be shown */
  function ask(key) {
    if (!needsPw(key)) return Promise.resolve(true);
    if (pending) return Promise.resolve(false);
    return new Promise(res => {
      pending = {
        res,
        key
      };
      $('pwKeep').checked = false;
      open('ask');
    });
  }
  askF.addEventListener('submit', async e => {
    e.preventDefault();
    if (banLeft() > 0 || !pending) return;
    if (await check($('pwIn').value)) {
      fails = 0;
      const p = pending;
      pending = null;
      if ($('pwKeep').checked) unlockedFor = p.key;
      close();
      notify();
      p.res(true);
    } else {
      $('pwIn').value = '';
      wrong();
    }
  });
  setF.addEventListener('submit', async e => {
    e.preventDefault();
    if (stage === 'login') {
      if (banLeft() > 0) return;
      if (await check($('pwCur').value)) {
        fails = 0;
        settingsOk = true;
        $('pwReq').checked = locked();
        view('body');
      } else {
        $('pwCur').value = '';
        wrong();
      }
    } else if (stage === 'body' && settingsOk) saveSettings();
  });
  async function saveSettings() {
    const n1 = $('pwNew').value.trim(),
      n2 = $('pwNew2').value.trim();
    if (n1 || n2) {
      if (n1.length < 4) {
        setMsg('pw.s.short');
        return;
      }
      if (n1 !== n2) {
        setMsg('pw.s.nomatch');
        return;
      }
      store.set(KEY_PW, await hash(n1));
    }
    store.set(KEY_ON, $('pwReq').checked ? '1' : '0');
    $('pwNew').value = '';
    $('pwNew2').value = '';
    unlockedFor = null;
    setMsg('pw.s.saved', null, 'ok');
    notify();
  }

  function openSettings() {
    if (pending) {
      const p = pending;
      pending = null;
      p.res(false);
    }
    open('login');
  }
  // Demo access lasts only for this play session and requires the settings password.
  $('demoBtn').onclick = () => {
    if (!settingsOk) return;
    cancel();
    Lab.enableDemo();
  };
  $('pwCancel').onclick = cancel;
  $('pwClose').onclick = cancel;
  $('pwCancel2').onclick = cancel;
  $('pwToSettings').onclick = openSettings;
  const sb = $('settingsBtn');
  if (sb) sb.onclick = openSettings;
  wrap.addEventListener('pointerdown', e => {
    if (e.target === wrap) cancel();
  });
  wrap.addEventListener('keydown', e => {
    if (e.key === 'Escape') cancel();
  });
  Lang.on(() => {
    applyPh();
    renderMsg();
    if (!wrap.hidden) startBanTimer();
  });
  applyPh();
  return {
    ask,
    needsPw,
    locked,
    openSettings,
    onChange: f => subs.push(f)
  };
})();
