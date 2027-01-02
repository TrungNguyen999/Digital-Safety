/* BinOS owns the lesson order and rewards. Individual apps keep their own drafts. */
const Lab = (() => {
  const $ = id => document.getElementById(id);
  const T = Lang.t;
  const icons = ['🗂️', '📥', '💬', '🔐', '🖼️'];
  const roles = ['🧹', '🔍', '🛡️'];
  const skills = [[0, 1], [2, 4], [3]];
  const gifts = ['🌼', '🧧', '🏮', '🍙', '🍊'];
  const complete = new Set();
  const expert = new Set();
  const states = Array.from({length: 5}, () => ({}));
  let age = 'junior', role = 0, demo = false, page = 'home', app = 0;
  let start, exit, finish, play;
  const junior = () => age === 'junior';
  const name = () => $('nickname').value.trim() || T('hello');
  const stars = () => complete.size + skills[role].filter(i => complete.has(i)).length + expert.size;

  // Only the age band and role are saved. A nickname lasts for this play session.
  try {
    age = localStorage.getItem('bin-age') === 'senior' ? 'senior' : 'junior';
    const saved = Number(localStorage.getItem('bin-role'));
    if (roles[saved]) role = saved;
  } catch {}

  function profile() {
    document.body.classList.toggle('junior', junior());
    document.querySelectorAll('[data-age]').forEach(b => b.setAttribute('aria-pressed', b.dataset.age === age));
    $('roles').replaceChildren(...roles.map((icon, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', i === role);
      b.innerHTML = '<span>' + icon + '</span><b>' + T('roles')[i] + '</b><small>' + T('tools')[i] +
        '</small><small>⭐ ' + skills[i].map(id => T('apps')[id]).join(' · ') + '</small>';
      b.onclick = () => { role = i; profile(); $('roles').children[i].focus(); };
      return b;
    }));
  }

  function choose(visible) {
    $('title').classList.toggle('choosing', visible);
    $('setup').hidden = !visible;
    $('title').querySelector('.box').scrollTop = 0;
    if (visible) profile();
  }

  function launch() {
    try {
      localStorage.setItem('bin-age', age);
      localStorage.setItem('bin-role', role);
    } catch {}
    if (World) World.setRole(role, $('nickname').value.trim());
    start(demo);
  }

  function init(callbacks) {
    ({ start, exit, finish, play } = callbacks);
    $('chooseBtn').onclick = () => choose(true);
    $('setupBack').onclick = () => choose(false);
    $('setup').onsubmit = event => { event.preventDefault(); launch(); };
    document.querySelectorAll('[data-age]').forEach(b => {
      b.onclick = () => { age = b.dataset.age; profile(); };
    });
    $('homeBtn').onclick = home;
    $('exitPC').onclick = exit;
    $('skipBtn').onclick = () => {
      if (!demo) return;
      if (page === 'code') Coder.skip();
      else if (page === 'activity') Quests.skip();
    };
    Coder.onFinish = level => {
      if (level >= 2) {
        expert.add(level);
        home();
      } else if (level === 0 && !junior()) {
        states[0].level = 1;
        code(1);
      } else award();
    };
    profile();
  }

  function enableDemo() {
    demo = true;
    if (!$('title').hidden) {
      if ($('setup').hidden) choose(true);
      launch();
    } else home();
  }

  function toolbar() {
    const desktop = page === 'home';
    $('missionTitle').textContent = desktop ? 'BinOS' : 'BinOS · ' + T('apps')[app];
    $('homeBtn').hidden = desktop;
    $('homeBtn').setAttribute('aria-label', T('home'));
    $('homeBtn').title = T('home');
    $('exitPC').hidden = !desktop || !World;
    $('exitPC').setAttribute('aria-label', T('m.leave'));
    $('skipBtn').hidden = !demo || !['activity', 'code'].includes(page);
    $('lvlPips').innerHTML = '<strong>' + T('hud.pips') + ' ' + complete.size + '/5</strong>' +
      icons.map((_, i) => '<i class="' + (i < complete.size ? 'done' : '') + '"></i>').join('') +
      '<strong>⭐ ' + stars() + '</strong>';
  }

  function show(next) {
    Quests.stop();
    Coder.close();
    page = next;
    $('monitor').classList.add('on');
    $('monitor').dataset.page = next;
    $('desktop').hidden = page !== 'home';
    $('activity').hidden = page !== 'activity' && page !== 'award';
    $('views').hidden = document.querySelector('.cols').hidden = page !== 'code';
    $('activity').scrollTop = 0;
    toolbar();
  }

  function home() {
    show('home');
    const root = $('desktop');
    root.innerHTML = '<div class="deskHead"><span></span><h2>' + T('pick') + '</h2></div>' +
      '<div class="apps"></div><div id="extras"></div><div id="return"></div>';
    root.querySelector('.deskHead span').textContent =
      roles[role] + ' ' + name() + ' · ' + T('roles')[role] + ' · ' + T(age) + (demo ? ' · ' + T('demo') : '');
    const next = icons.findIndex((_, i) => !complete.has(i));
    icons.forEach((icon, i) => {
      const b = document.createElement('button');
      b.dataset.app = i;
      b.classList.toggle('suggested', i === next);
      b.classList.toggle('finished', complete.has(i));
      const bonus = skills[role].includes(i);
      b.innerHTML = '<span>' + icon + '</span><b>' + T('apps')[i] + '</b><small>' + T('games')[i] +
        '</small><strong>' + (complete.has(i) ? '✓ ' + T('done') : i === next ? '➜ ' + T('next') : '') +
        (bonus ? ' ⭐' : '') + '</strong>';
      b.onclick = () => openApp(i);
      root.querySelector('.apps').append(b);
    });
    if (!junior()) {
      $('extras').innerHTML = '<b>⭐ ' + T('expert') + '</b>';
      for (const level of [2, 3, 4]) {
        const b = document.createElement('button');
        b.dataset.expert = level;
        b.textContent = (expert.has(level) ? '✓ ' : '') + Logic.lt(level, 'title');
        b.onclick = () => { app = 0; code(level); };
        $('extras').append(b);
      }
    }
    if (complete.size === 5) {
      const b = document.createElement('button');
      b.className = 'bigbtn';
      b.textContent = '🧧 ' + T(World ? 'report' : 'reward');
      b.onclick = finish;
      $('return').append(b);
      $('exitPC').hidden = true;
    }
    root.scrollTop = 0;
  }

  function code(level) {
    show('code');
    Coder.open(level, junior());
  }

  function openApp(i) {
    app = i;
    const state = states[i];
    if (i === 0 && state.level !== undefined) return code(state.level);
    show('activity');
    Quests.start({
      app, state, play, junior: junior(), name: $('nickname').value.trim(),
      finish: () => {
        if (app === 0) { state.level = 0; code(0); }
        else award();
      }
    });
  }

  function award() {
    complete.add(app);
    states[app] = {};
    if (World) World.decorate(app);
    play('win');
    show('award');
    renderAward();
  }

  function renderAward() {
    toolbar();
    const bonus = skills[role].includes(app);
    $('appTitle').textContent = icons[app] + ' ' + T('apps')[app];
    $('appCount').textContent = complete.size + '/5';
    $('instruction').textContent = '🛡️ ' + T('tips')[app];
    $('playArea').innerHTML = '<div class="prize">' + gifts[app] + '</div><h2>' + T('gifts')[app] + '</h2>';
    $('response').className = 'success';
    $('response').textContent = bonus ? '⭐⭐ ' + T('bonus') : '⭐ ' + T('done');
    $('actions').innerHTML = '<button class="primary">' + T('home') + '</button>';
    $('actions').firstChild.onclick = home;
  }

  Lang.on(() => {
    profile();
    if (!$('monitor').classList.contains('on')) return;
    if (page === 'home') home();
    else if (page === 'award') renderAward();
    else if (page === 'activity') { toolbar(); Quests.refresh(); }
    else if (page === 'code') {
      const title = $('missionTitle').textContent;
      toolbar();
      $('missionTitle').textContent = title;
    }
  });

  return { init, home, name, enableDemo, count: () => complete.size, stars,
    close() { Quests.stop(); Coder.close(); $('monitor').classList.remove('on'); } };
})();
