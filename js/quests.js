/* Four interactive apps and the warm-up before coding. Each app owns its state.
   Only the visible activity may run timers. Switching apps pauses the current round. */
const Quests = (() => {
  const $ = id => document.getElementById(id);
  const T = Lang.t;
  const tr = (en, vi) => Lang.get() === 'vi' ? vi : en;
  const area = $('playArea'), actions = $('actions'), response = $('response');
  let ctx, s, timer, skipStep;

  function button(label, fn, parent = actions, cls = '') {
    const b = document.createElement('button');
    b.textContent = label;
    b.className = cls;
    b.onclick = fn;
    parent.append(b);
    return b;
  }

  function feedback(message, good = false) {
    response.className = good ? 'success' : 'retry';
    response.textContent = (good ? '✓ ' : '💬 ') + message;
    ctx.play(good ? 'ok' : 'tick');
  }

  function note(message, count = '') {
    $('instruction').textContent = message;
    $('appCount').textContent = count;
  }

  function stop() {
    clearInterval(timer);
    if ($('practice')) $('practice').value = '';
    skipStep = null;
  }

  function refresh() {
    stop();
    area.replaceChildren();
    actions.replaceChildren();
    response.textContent = '';
    response.className = '';
    $('appTitle').textContent = T('games')[ctx.app];
    [manual, downloads, messages, vault, album][ctx.app]();
  }

  function next() {
    s.index++;
    s.found = [];
    s.solved = false;
    if (s.index >= s.total) ctx.finish();
    else {
      refresh();
      $('activity').scrollTop = 0;
    }
  }

  // A correct decision also requires spotting the relevant details.
  function decision(labels, correct, needed, reason) {
    skipStep = next;
    const confirm = () => {
      actions.replaceChildren();
      button(T('next') + ' ▶', next, actions, 'primary');
      feedback(reason, true);
    };
    if (s.solved) return confirm();
    labels.forEach((label, i) => button(label, () => {
      if (s.found.length < needed) {
        feedback(tr('Find the clues first.', 'Hãy tìm đủ dấu hiệu trước.'));
      } else if (i !== correct) feedback(reason);
      else {
        s.solved = true;
        confirm();
      }
    }));
  }

  function hintAfter(seconds) {
    if (!ctx.junior || s.solved) return;
    timer = setTimeout(() => {
      area.querySelectorAll('[data-clue]:not(.found)').forEach(b => b.classList.add('hinted'));
    }, seconds * 1000);
  }

  function fly(source, target) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'fly';
    el.textContent = source.textContent.split(' ')[0];
    el.style.left = a.x + 'px';
    el.style.top = a.y + 'px';
    document.body.append(el);
    requestAnimationFrame(() => {
      el.style.transform = 'translate(' + (b.x + b.width / 2 - a.x) + 'px,' +
        (b.y + b.height / 2 - a.y) + 'px) scale(.4)';
      el.style.opacity = '.2';
    });
    setTimeout(() => el.remove(), 520);
  }

  function manual() {
    skipStep = ctx.finish;
    const files = Logic.LEVELS[0].files;
    if (s.index === 3) {
      note(T('manualDone'), '3 / 18');
      area.innerHTML = '<div class="prize">🧒 💻</div>';
      button(T('codeNow') + ' ▶', ctx.finish, actions, 'primary');
      return;
    }
    note(T('manual'), s.index + ' / 3');
    const current = files[s.index];
    const grid = document.createElement('div');
    grid.className = 'fileGrid';
    area.append(grid);
    const source = button(current.icon + ' ' + Logic.fileName(current.name), () => {
      actions.firstChild.focus();
    }, grid, 'selectedFile');
    files.slice(s.index + 1).forEach(f => {
      const tile = document.createElement('span');
      tile.textContent = f.icon + ' ' + Logic.fileName(f.name);
      grid.append(tile);
    });
    for (const folder of Logic.LEVELS[0].folders) {
      const target = button(Logic.FOLDERS[folder].icon + ' ' + Logic.folderName(folder), () => {
        if (current.to !== folder) return feedback(T('fb.wrong', {
          file: Logic.fileName(current.name), to: Logic.folderName(folder),
          want: Logic.folderName(current.to), why: Logic.why(0, current.to)
        }).replace('<br>', ' '));
        fly(source, target);
        ctx.play('pop');
        s.index++;
        refresh();
      });
      target.dataset.folder = folder;
    }

    // Pointer capture keeps a drag usable on both touch screens and desktop.
    source.onpointerdown = e => {
      source.setPointerCapture(e.pointerId);
      const ghost = source.cloneNode(true);
      const rect = source.getBoundingClientRect();
      ghost.classList.add('manualGhost');
      ghost.style.left = rect.left + 'px';
      ghost.style.top = rect.top + 'px';
      ghost.style.width = rect.width + 'px';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.tabIndex = -1;
      document.body.append(ghost);
      const x = e.clientX, y = e.clientY;
      source.onpointermove = event => {
        ghost.style.transform = 'translate(' + (event.clientX - x) + 'px,' + (event.clientY - y) + 'px)';
      };
      source.onlostpointercapture = () => ghost.remove();
      source.onpointerup = source.onpointercancel = event => {
        source.onpointermove = null;
        ghost.remove();
        if (event.type === 'pointercancel') return;
        const target = document.elementsFromPoint(event.clientX, event.clientY).find(el => el.dataset.folder);
        if (target) target.click();
      };
    };
  }

  const risky = ['Free-Lucky-Money-Hack.exe', 'Super-Lixi-Generator.apk', 'Win-Gift-Now.exe',
    'Free-Diamonds.exe', 'Secret-Cheat-Tool.apk'];
  const safe = ['Class-Photo.jpg', 'Tet-Cooking-Recipes.pdf', 'Tet-Wallpaper.png', 'Math-Homework.docx'];
  const disguised = ['Math-Homework.pdf.exe', 'Tet-Photo.jpg.apk'];

  function downloads() {
    const round = s.index;
    const shield = '🛡️ ' + Logic.folderName('quarantine');
    note(tr('Tap .exe and .apk only. Check the last ending!', 'Chỉ bắt .exe và .apk. Xem đuôi cuối cùng!'),
      tr('Round ', 'Vòng ') + (round + 1) + '/3');
    const advance = () => {
      s.index++;
      s.phase = 'ready';
      if (s.index === 3) ctx.finish();
      else refresh();
    };
    skipStep = advance;
    if (s.phase === 'result') {
      area.innerHTML = '<h2>' + shield + '</h2><h2>' + tr('Score ', 'Điểm ') + s.score +
        '</h2><p>' + tr('Caught ', 'Đã bắt ') + s.caught + '/' + s.total + ' · ' +
        tr('Wrong taps ', 'Bấm nhầm ') + s.mistakes + '</p>';
      button(T('next') + ' ▶', advance, actions, 'primary');
      return;
    }
    if (s.phase !== 'playing') {
      area.innerHTML = '<div class="prize">🛡️</div><p>' +
        tr('Leave photos and documents alone.', 'Để yên ảnh và tài liệu.') + '</p>' +
        (ctx.junior ? '' : '<p>' + tr('Watch for .pdf.exe! Wrong taps cost 1 point.', 'Coi chừng .pdf.exe! Bấm nhầm trừ 1 điểm.') + '</p>');
      button('▶ ' + tr('Play', 'Chơi') + ' · 45s', () => {
        Object.assign(s, { phase: 'playing', remaining: 45000, score: 0, mistakes: 0, caught: 0,
          total: 0, wave: 0, untilWave: 0, tiles: [] });
        refresh();
      }, actions, 'primary');
      return;
    }

    const status = document.createElement('b');
    const grid = document.createElement('div');
    grid.className = 'downloadGrid';
    area.append(grid);
    actions.append(status);
    const pick = list => list[Math.floor(Math.random() * list.length)];
    function draw() {
      grid.replaceChildren();
      s.tiles.forEach(item => {
        const b = button('📄 ' + Logic.fileName(item.name), () => {
          if (item.hit) return;
          item.hit = b.disabled = true;
          if (/\.(exe|apk)$/.test(item.name)) {
            fly(b, status);
            s.score++;
            s.caught++;
            ctx.play('pop');
            b.classList.add('caught');
            response.textContent = '';
          } else {
            if (!ctx.junior) s.score--;
            s.mistakes++;
            feedback(tr('Leave this file. Check the last ending.', 'Để tệp này lại nhé. Nhìn đuôi cuối cùng.'));
          }
          update();
        }, grid);
        b.style.gridArea = item.cell;
        if (item.hit) {
          b.disabled = true;
          b.classList.toggle('caught', /\.(exe|apk)$/.test(item.name));
        }
      });
    }
    function update() {
      status.textContent = shield + ' · ' + tr('Score ', 'Điểm ') + s.score + ' · ⏱ ' + Math.ceil(s.remaining / 1000) + 's';
    }
    function wave() {
      const cells = ['1 / 1','1 / 2','2 / 1','2 / 2','3 / 1','3 / 2'];
      const names = [pick(safe), !ctx.junior && s.wave % 3 === 0 ? pick(disguised) : pick(risky)];
      if (round > 0) names.push(pick(safe.filter(n => n !== names[0])));
      if (round > 1) names.push(pick(risky.filter(n => n !== names[1])));
      s.tiles = names.map(name => ({ name, cell: cells.splice(Math.floor(Math.random() * cells.length), 1)[0] }));
      s.total += round === 2 ? 2 : 1;
      s.wave++;
      s.untilWave = (ctx.junior ? [6000, 5000, 4000] : [4500, 3500, 2500])[round];
      draw();
    }
    if (!s.tiles.length) wave();
    else draw();
    update();
    let last = performance.now();
    timer = setInterval(() => {
      const now = performance.now(), dt = now - last;
      last = now;
      if (document.hidden) return;
      s.remaining -= dt;
      s.untilWave -= dt;
      if (s.remaining <= 0) {
        s.phase = 'result';
        refresh();
      } else {
        if (s.untilWave <= 0 && s.remaining > 1000) wave();
        update();
      }
    }, 150);
  }

  // An asterisk marks a clue. The displayed links are inert classroom examples.
  function messages() {
    const cards = [
      [tr('Mum', 'Mẹ'), tr('Remember your warm coat |when we visit home!', 'Con nhớ mang áo ấm |khi về quê nhé!'),
        0, tr('It is a family reminder.', 'Mẹ chỉ nhắc mang áo ấm.')],
      [tr('Unknown number', 'Số lạ'), tr('Congratulations! |*You won |1,000,000₫. |*Click now |*lixi-free.xyz',
        'Chúc mừng! |*Bạn trúng |lì xì 1.000.000đ. |*Bấm link nhận ngay |*lixi-free.xyz'),
        1, tr('A surprise prize and an unfamiliar link are warning signs.', 'Quà bất ngờ và liên kết lạ là dấu hiệu lừa đảo.')],
      [tr('Mimi · classmate', 'Mimi · bạn cùng lớp'), tr('Want to go to the flower market |with us tomorrow?',
        'Mai đi chợ hoa |với tụi mình không?'), 2, tr('Ask a parent before making plans.', 'Đi chơi cần xin phép bố mẹ trước.')],
      [tr('“Game admin”', '“Quản trị trò chơi”'), tr('*Send your password |for 999 diamonds!',
        '*Gửi mật khẩu |để nhận 999 kim cương!'), 1, tr('Never send a password for a prize.', 'Không gửi mật khẩu để đổi quà.')],
      [tr('Unknown account', 'Tài khoản lạ'), tr('*Send a photo of your home |so I can see your Tết decorations!',
        '*Gửi ảnh nhà bạn |cho mình xem trang trí Tết đi!'), 1, tr('A photo can reveal where you live.', 'Ảnh nhà có thể làm lộ địa chỉ.')],
      [tr('Grandparents', 'Ông bà'), tr('Happy New Year! |Good luck at school!', 'Ông bà chúc cháu |năm mới học giỏi!'),
        0, tr('It is a family greeting.', 'Đây là lời chúc của ông bà.')]
    ];
    s.total = ctx.junior ? 4 : 6;
    const [sender, message, correct, reason] = cards[s.index];
    const parts = message.split('|');
    const needed = parts.filter(word => word.startsWith('*')).length;
    note(tr('🔍 Tap suspicious words, if any. Then choose a response.',
      '🔍 Chạm chữ đáng ngờ nếu có. Sau đó chọn cách xử lý.'), (s.index + 1) + '/' + s.total);
    area.innerHTML = '<div class="chat"><b>💬 ' + sender + '</b><p></p><small></small></div>';
    const progress = () => {
      area.querySelector('small').textContent = tr('Clues marked ', 'Đã đánh dấu ') + s.found.length +
        (ctx.junior ? '/' + needed : '');
    };
    parts.forEach((part, i) => {
      const b = button(part.replace(/^\*/, ''), () => {
        if (s.solved || s.found.includes(i)) return;
        if (!part.startsWith('*')) return feedback(tr('That phrase looks ordinary.', 'Cụm từ này bình thường nhé.'));
        s.found.push(i);
        b.classList.add('found');
        ctx.play('pop');
        progress();
        response.textContent = '';
      }, area.querySelector('p'));
      if (part.startsWith('*')) b.dataset.clue = 'yes';
      if (s.found.includes(i)) b.classList.add('found');
    });
    progress();
    decision([tr('💬 Reply', '💬 Trả lời'), tr('🚫 Block and tell an adult', '🚫 Chặn và báo người lớn'),
      tr('🙋 Ask parents first', '🙋 Hỏi bố mẹ trước')], correct, needed, reason);
    hintAfter(15);
  }

  function vault() {
    const guesses = ['123456', 'bin2015', 'matkhau'];
    if (s.index < 3) {
      note(tr('Watch Bin try three easy guesses.', 'Xem Bin đoán 3 mật khẩu yếu.'), (s.index + 1) + '/3');
      area.innerHTML = '<div class="prize">' + (s.open ? '🔓' : '🔒') + '</div><h2>' + guesses[s.index] + '</h2>';
      skipStep = () => { s.index = 3; refresh(); };
      if (s.open) {
        response.textContent = tr('Bin opened it on the first try!', 'Bin đoán một lần là mở được!');
        button(T('next'), () => { s.open = false; s.index++; refresh(); }, actions, 'primary');
      } else button(tr('Let Bin guess', 'Để Bin đoán'), () => {
        s.open = true;
        ctx.play('pop');
        refresh();
      }, actions, 'primary');
      return;
    }
    if (s.index === 4) {
      note(tr('Your best friend asks for your password. What do you do?', 'Bạn thân xin mật khẩu thì sao?'));
      area.innerHTML = '<div class="prize">🤝 🔐</div>';
      s.total = 5;
      decision([tr('Send it', 'Gửi cho bạn'), tr('Keep it private', 'Giữ bí mật'), tr('Share just once', 'Chỉ gửi một lần')],
        1, 0, T('tips')[3]);
      return;
    }
    const forge = () => {
      s.cards = [];
      $('playArea').replaceChildren();
      if (ctx.junior) ctx.finish();
      else { s.index++; refresh(); }
    };
    skipStep = forge;
    note(ctx.junior ? tr('Use three cards to reach Strong.', 'Ghép 3 thẻ để đạt Mạnh.') :
      tr('Type a pretend password to reach Super strong.', 'Gõ mật khẩu giả để đạt Siêu mạnh.'));
    area.innerHTML = '<div id="lock">🔐</div><div id="meter"><i></i><i></i><i></i><i></i></div>' +
      '<b id="strength" role="status"></b><p>' +
      tr('8+ characters · letter · digit · symbol. Avoid names and birthdays.',
        'Từ 8 ký tự · chữ · số · ký hiệu. Tránh tên và ngày sinh.') + '</p>' +
      '<label for="practice">' + tr('Practice only. Never use a real password.', 'Chỉ luyện tập. Đừng dùng mật khẩu thật.') + '</label>' +
      '<input type="text" id="practice" maxlength="80" autocomplete="off" autocapitalize="none" spellcheck="false">';
    const input = $('practice');
    input.readOnly = ctx.junior;
    s.cards ||= [];
    const submit = button(tr('Forge 🔐', 'Rèn khóa 🔐'), forge, actions, 'primary');
    const labels = tr(['Weak','Fair','Strong','Super strong'], ['Yếu','Khá','Mạnh','Siêu mạnh']);
    function trap(value) {
      const lower = value.toLowerCase(), nickname = ctx.name.toLowerCase().trim();
      if (lower.includes('bin') || (nickname.length >= 2 && (ctx.junior
          ? lower === nickname : lower.includes(nickname))))
        return tr('A name is easy to guess.', 'Tên rất dễ đoán.');
      if (/15[./-]?03|\d{1,2}[./-]\d{1,2}/.test(value))
        return tr('Avoid birthdays.', 'Đừng dùng ngày sinh.');
      if (/123456|matkhau|password|mật khẩu/i.test(value))
        return tr('This is a common guess.', 'Cụm này rất dễ đoán.');
      return '';
    }
    function measure() {
      const v = input.value;
      const warning = trap(v);
      const score = [Array.from(v).length >= 8, /\p{L}/u.test(v), /\d/.test(v), /[\p{P}\p{S}]/u.test(v)]
        .filter(Boolean).length;
      // A short entry or a missing category never earns a Strong rating.
      const level = warning || score < 2 ? 0 : score < 4 ? 1 :
        ctx.junior && v.length < 10 ? 2 : 3;
      $('strength').textContent = labels[level];
      $('lock').style.fontSize = (36 + level * 10) + 'px';
      $('lock').classList.toggle('spark', level === 3);
      $('meter').dataset.level = level;
      Array.from($('meter').children).forEach((bar, i) => bar.classList.toggle('lit', i <= level));
      response.textContent = warning || (ctx.junior && s.cards.length === 3 && score < 4
        ? tr('Use one word, one number and one symbol. Reach 8 characters.', 'Chọn một từ, một số và một ký hiệu. Ghép đủ 8 ký tự nhé.') : '');
      submit.disabled = ctx.junior ? s.cards.length !== 3 || level < 2 : level < 3;
    }
    if (ctx.junior) {
      const deck = document.createElement('div');
      deck.className = 'deck';
      area.append(deck);
      const cards = ['hoamai', 'conde', 'banhchung', 'phaohoa', '2027', '7', '15', '!', '@', '#', 'Bin', '15/03', '123456', 'matkhau'];
      for (const card of cards) button(card, () => {
        if (trap(card)) return feedback(trap(card));
        if (s.cards.length === 3) return feedback(tr('Undo a card to change it.', 'Bỏ một thẻ để đổi nhé.'));
        s.cards.push(card);
        input.value = s.cards.join('');
        measure();
      }, deck);
      button(tr('↶ Undo', '↶ Bỏ thẻ'), () => {
        s.cards.pop();
        input.value = s.cards.join('');
        measure();
      });
      input.value = s.cards.join('');
    }
    input.oninput = measure;
    measure();
  }

  function album() {
    s.total = 5;
    note(tr('Tap private details before deciding.', 'Chạm vào chi tiết riêng tư trước khi chọn.'), (s.index + 1) + '/5');
    const photo = Album.draw(area, s.index, ctx.junior, s.found, explanation => {
      if (s.solved) return;
      feedback(explanation, true);
    });
    const labels = [tr('Post', 'Đăng'), tr('Cover details, then post', 'Che chi tiết rồi đăng'),
      s.index === 3 ? tr('Do not post', 'Không đăng') : tr('Family only', 'Chỉ gửi gia đình')];
    decision(labels, photo.answer, photo.count, photo.reason);
    hintAfter(20);
  }

  return {
    start(options) {
      ctx = options;
      s = ctx.state;
      s.index ??= 0;
      s.found ||= [];
      refresh();
    },
    stop,
    refresh() {
      // Preserve a typed practice entry only while switching the interface language.
      const practice = $('practice')?.value;
      refresh();
      if (practice && $('practice')) {
        $('practice').value = practice;
        $('practice').oninput();
      }
    },
    skip: () => skipStep?.()
  };
})();
