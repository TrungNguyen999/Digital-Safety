/* ===== LOGIC: levels, files, block-program evaluator (no DOM) ===== */
const Logic = (function() {
  const FOLDERS = {
    memories: {
      icon: '🖼️',
      name: 'Tet Memories',
      color: '#ffc2d4'
    },
    homework: {
      icon: '📚',
      name: 'Homework',
      color: '#b5e1ff'
    },
    quarantine: {
      icon: '🛡️',
      name: 'Quarantine',
      color: '#ffd98a'
    },
    safe: {
      icon: '📁',
      name: 'Safe Files',
      color: '#b9f3d8'
    },
    trash: {
      icon: '🗑️',
      name: 'Trash',
      color: '#ddd8e6'
    },
    family: {
      icon: '👪',
      name: 'Family',
      color: '#ffd2b5'
    },
    friends: {
      icon: '🧑‍🤝‍🧑',
      name: 'Friends',
      color: '#d8ccff'
    },
    vault: {
      icon: '🔒',
      name: 'Private Vault',
      color: '#ffe99a'
    },
    share: {
      icon: '📤',
      name: 'Share Folder',
      color: '#bdf1ff'
    },
    later: {
      icon: '🕒',
      name: 'Keep For Now',
      color: '#d3f5c1'
    }
  };
  const CONDS = {
    'type:photo': {
      k: 'type',
      v: 'photo',
      label: 'File is a 📷 Photo',
      txt: 'is a photo'
    },
    'type:document': {
      k: 'type',
      v: 'document',
      label: 'File is a 📄 Document',
      txt: 'is a document'
    },
    'type:program': {
      k: 'type',
      v: 'program',
      label: 'File is a 🕹️ Program',
      txt: 'is a program'
    },
    'type:game': {
      k: 'type',
      v: 'game',
      label: 'File is a 🎮 Game',
      txt: 'is a game'
    },
    'from:family': {
      k: 'from',
      v: 'family',
      label: 'File is from 👪 Family',
      txt: 'is from family'
    },
    'from:friend': {
      k: 'from',
      v: 'friend',
      label: 'File is from 🧑‍🤝‍🧑 a Friend',
      txt: 'is from a friend'
    },
    'from:stranger': {
      k: 'from',
      v: 'stranger',
      label: 'File is from 👤 a Stranger',
      txt: 'is from a stranger'
    },
    'private': {
      k: 'private',
      v: true,
      label: 'File has 🔑 Private info',
      txt: 'has private info'
    }
  };
  const TYPE_ICON = {
    photo: '🖼️',
    document: '📄',
    program: '⚙️',
    game: '🎮'
  };
  const F = (name, type, from, priv, to) => ({
    id: name,
    name,
    type,
    from,
    private: !!priv,
    to,
    icon: TYPE_ICON[type]
  });

  /* program constructors */
  const IF = (cond, then, els) => ({
    t: 'if',
    cond: cond,
    then: then || [],
    else: els || []
  });
  const ACT = f => ({
    t: 'act',
    f
  });
  const C = id => ({
    t: 'c',
    id
  });
  const AND = (a, b) => ({
    t: 'and',
    a,
    b
  });
  const OR = (a, b) => ({
    t: 'or',
    a,
    b
  });

  const LEVELS = [{
    folders: ['memories', 'homework'],
    conds: ['type:photo', 'type:document'],
    ops: [],
    files: [
      F('Tet-Family-Photo.jpg', 'photo', 'family', 0, 'memories'),
      F('Math-Homework.docx', 'document', 'friend', 0, 'homework'),
      F('Fireworks-Night.png', 'photo', 'family', 0, 'memories'),
      F('Science-Report.pdf', 'document', 'friend', 0, 'homework'),
      F('Peach-Blossom.jpg', 'photo', 'family', 0, 'memories'),
      F('English-Essay.docx', 'document', 'friend', 0, 'homework'),
      F('New-Year-Flowers.jpg', 'photo', 'family', 0, 'memories'),
      F('Reading.pdf', 'document', 'friend', 0, 'homework'),
      F('Spring-Picnic.jpg', 'photo', 'family', 0, 'memories'),
      F('Music-Notes.docx', 'document', 'friend', 0, 'homework'),
      F('Lanterns.png', 'photo', 'family', 0, 'memories'),
      F('Writing.docx', 'document', 'friend', 0, 'homework'),
      F('Tet-Cake.jpg', 'photo', 'family', 0, 'memories'),
      F('Geography.pdf', 'document', 'friend', 0, 'homework'),
      F('Family-Dinner.jpg', 'photo', 'family', 0, 'memories'),
      F('Drawing-Task.pdf', 'document', 'friend', 0, 'homework'),
      F('Flower-Market.png', 'photo', 'family', 0, 'memories'),
      F('History.pdf', 'document', 'friend', 0, 'homework')
    ],
    req: {
      else: true
    },
    solution: [IF(C('type:photo'), [ACT('memories')], [ACT('homework')])]
  }, {
    folders: ['vault', 'share'],
    conds: ['private', 'type:photo', 'type:document'],
    ops: [],
    files: [
      F('My-Passwords.txt', 'document', 'family', 1, 'vault'),
      F('Home-Address.docx', 'document', 'family', 1, 'vault'),
      F('Tet-Greeting-Card.png', 'photo', 'friend', 0, 'share'),
      F('Phone-Numbers.xlsx', 'document', 'family', 1, 'vault'),
      F('School-ID-Scan.jpg', 'photo', 'family', 1, 'vault'),
      F('Funny-Cat-Meme.png', 'photo', 'friend', 0, 'share'),
      F('Lion-Dance-Fun.jpg', 'photo', 'friend', 0, 'share')
    ],
    req: {
      else: true
    },
    solution: [IF(C('private'), [ACT('vault')], [ACT('share')])]
  }, {
    folders: ['family', 'friends', 'trash'],
    conds: ['from:family', 'from:friend', 'from:stranger'],
    ops: [],
    files: [
      F('Dad-Lixi-Photo.jpg', 'photo', 'family', 0, 'family'),
      F('Mimi-Birthday-Pic.png', 'photo', 'friend', 0, 'friends'),
      F('Free-Tet-Gift.pdf', 'document', 'stranger', 0, 'trash'),
      F('Mom-Recipe-Book.docx', 'document', 'family', 0, 'family'),
      F('Best-Buddy-Notes.docx', 'document', 'friend', 0, 'friends'),
      F('Unknown-Link-Page.docx', 'document', 'stranger', 0, 'trash'),
      F('Grandpa-Tet-Poem.docx', 'document', 'family', 0, 'family')
    ],
    req: {
      nested: true
    },
    solution: [IF(C('from:family'), [ACT('family')], [IF(C('from:friend'), [ACT('friends')], [ACT(
      'trash')])])]
  }, {
    folders: ['quarantine', 'later'],
    conds: ['type:program', 'from:stranger', 'from:family'],
    ops: ['and'],
    files: [
      F('Free-Diamonds.exe', 'program', 'stranger', 0, 'quarantine'),
      F('Family-Game-Installer.exe', 'program', 'family', 0, 'later'),
      F('Holiday-Snap.jpg', 'photo', 'stranger', 0, 'later'),
      F('Homework-Helper.exe', 'program', 'friend', 0, 'later'),
      F('Secret-Cheat-Tool.apk', 'program', 'stranger', 0, 'quarantine'),
      F('Lion-Dance-Wallpaper.png', 'photo', 'family', 0, 'later'),
      F('Math-Notes.pdf', 'document', 'friend', 0, 'later')
    ],
    req: {
      and: true
    },
    solution: [IF(AND(C('type:program'), C('from:stranger')), [ACT('quarantine')], [ACT('later')])]
  }, {
    folders: ['vault', 'quarantine', 'trash', 'safe'],
    conds: ['private', 'type:program', 'type:game', 'from:stranger', 'from:friend'],
    ops: ['and', 'or'],
    files: [
      F('Bank-Password-Note.txt', 'document', 'family', 1, 'vault'),
      F('Free-Diamonds-Hack.exe', 'program', 'stranger', 0, 'quarantine'),
      F('Tet-Puzzle-Game.apk', 'game', 'friend', 0, 'quarantine'),
      F('You-Won-A-Prize.png', 'photo', 'stranger', 0, 'trash'),
      F('Family-Photo-Tet.jpg', 'photo', 'family', 0, 'safe'),
      F('Math-Homework.docx', 'document', 'friend', 0, 'safe'),
      F('Home-Address-List.xlsx', 'document', 'family', 1, 'vault'),
      F('Lixi-Thank-You-Card.png', 'photo', 'friend', 0, 'safe')
    ],
    req: {
      or: true,
      nested: true
    },
    solution: [IF(C('private'), [ACT('vault')], [IF(OR(C('type:program'), C('type:game')), [ACT(
      'quarantine')], [IF(C('from:stranger'), [ACT('trash')], [ACT('safe')])])])]
  }];
  /* AND and OR can contain other conditions. A leaf compares one file attribute. */
  function evalCond(c, f) {
    if (!c) return false;
    if (c.t === 'and') return evalCond(c.a, f) && evalCond(c.b, f);
    if (c.t === 'or') return evalCond(c.a, f) || evalCond(c.b, f);
    const d = CONDS[c.id];
    return d ? f[d.k] === d.v : false;
  }
  /* run a block program on one file; returns folder id or null. trace collects {s,r} for each IF tested */
  function exec(stmts, f, trace) {
    for (const s of stmts) {
      if (s.t === 'act') return s.f;
      if (s.t === 'if') {
        const r = evalCond(s.cond, f);
        if (trace) trace.push({
          s,
          r
        });
        const out = exec(r ? s.then : s.else, f, trace);
        if (out) return out;
      }
    }
    return null;
  }

  function condComplete(c) {
    if (!c) return false;
    if (c.t === 'and' || c.t === 'or') return condComplete(c.a) && condComplete(c.b);
    return true;
  }

  function validate(prog) {
    if (!prog.length) return 'err.empty';
    let err = null;
    (function walk(arr) {
      for (const s of arr) {
        if (err) return;
        if (s.t === 'if') {
          if (!s.cond) err = 'err.cond';
          else if (!condComplete(s.cond)) err = 'err.op';
          else if (!s.then.length) err = 'err.then';
          if (err) return;
          walk(s.then);
          walk(s.else);
        }
      }
    })(prog);
    if (err) return err;
    let hasAct = false;
    (function w(a) {
      a.forEach(s => {
        if (s.t === 'act') hasAct = true;
        else if (s.t === 'if') {
          w(s.then);
          w(s.else);
        }
      });
    })(prog);
    return hasAct ? null : 'err.act';
  }
  // Correct destinations alone do not complete the lesson. Check the requested blocks too.
  function analyze(prog) {
    const a = {
      else: false,
      nested: false,
      and: false,
      or: false
    };
    const sc = c => {
      if (!c) return;
      if (c.t === 'and') {
        a.and = true;
        sc(c.a);
        sc(c.b);
      } else if (c.t === 'or') {
        a.or = true;
        sc(c.a);
        sc(c.b);
      }
    };
    (function walk(arr, d) {
      for (const s of arr) {
        if (s.t === 'if') {
          if (d > 0) a.nested = true;
          if (s.else.length) a.else = true;
          sc(s.cond);
          walk(s.then, d + 1);
          walk(s.else, d + 1);
        }
      }
    })(prog, 0);
    return a;
  }

  function missingReq(level, prog) {
    const a = analyze(prog);
    for (const k of Object.keys(level.req))
      if (!a[k]) return k;
    return null;
  }
  /* language-aware text accessors (English lives in the data above, Vietnamese in Lang) */
  const vi = () => Lang.get() === 'vi';
  const folderName = id => vi() ? Lang.t('f.' + id) : FOLDERS[id].name;
  const condLabel = id => vi() ? Lang.t('c.' + id + '.label') : CONDS[id].label;
  const condTxt = id => vi() ? Lang.t('c.' + id + '.txt') : CONDS[id].txt;
  // File ids stay stable when the language changes, even midway through a run.
  const names = {
    "Tet-Family-Photo.jpg": "Ảnh-Tết-cả-nhà.jpg",
    "Math-Homework.docx": "Bài-tập-Toán.docx",
    "Fireworks-Night.png": "Đêm-pháo-hoa.png",
    "Science-Report.pdf": "Báo-cáo-Khoa-học.pdf",
    "Peach-Blossom.jpg": "Hoa-đào.jpg",
    "English-Essay.docx": "Bài-văn-Tiếng-Anh.docx",
    "Free-Lucky-Money-Hack.exe": "Hack-lì-xì-miễn-phí.exe",
    "Tet-Cooking-Recipes.pdf": "Công-thức-món-Tết.pdf",
    "Super-Lixi-Generator.apk": "Máy-tạo-lì-xì.apk",
    "Class-Photo.jpg": "Ảnh-cả-lớp.jpg",
    "Tet-Wallpaper.png": "Hình-nền-Tết.png",
    "Win-Gift-Now.exe": "Nhận-quà-ngay.exe",
    "My-Passwords.txt": "Mật-khẩu-của-tớ.txt",
    "Home-Address.docx": "Địa-chỉ-nhà.docx",
    "Tet-Greeting-Card.png": "Thiệp-chúc-Tết.png",
    "Phone-Numbers.xlsx": "Số-điện-thoại.xlsx",
    "School-ID-Scan.jpg": "Thẻ-học-sinh.jpg",
    "Funny-Cat-Meme.png": "Ảnh-mèo-vui.png",
    "Lion-Dance-Fun.jpg": "Múa-lân.jpg",
    "Dad-Lixi-Photo.jpg": "Bố-lì-xì.jpg",
    "Mimi-Birthday-Pic.png": "Sinh-nhật-Mimi.png",
    "Free-Tet-Gift.pdf": "Quà-Tết-miễn-phí.pdf",
    "Mom-Recipe-Book.docx": "Sổ-nấu-ăn-của-mẹ.docx",
    "Best-Buddy-Notes.docx": "Ghi-chép-của-bạn-thân.docx",
    "Unknown-Link-Page.docx": "Đường-link-lạ.docx",
    "Grandpa-Tet-Poem.docx": "Thơ-Tết-của-ông.docx",
    "Free-Diamonds.exe": "Kim-cương-miễn-phí.exe",
    "Family-Game-Installer.exe": "Trò-chơi-cả-nhà.exe",
    "Holiday-Snap.jpg": "Ảnh-đi-chơi.jpg",
    "Homework-Helper.exe": "Trợ-lý-bài-tập.exe",
    "Secret-Cheat-Tool.apk": "Công-cụ-gian-lận.apk",
    "Lion-Dance-Wallpaper.png": "Hình-nền-múa-lân.png",
    "Math-Notes.pdf": "Ghi-chú-Toán.pdf",
    "Bank-Password-Note.txt": "Ghi-chú-mật-khẩu.txt",
    "Free-Diamonds-Hack.exe": "Hack-kim-cương.exe",
    "Tet-Puzzle-Game.apk": "Trò-ghép-hình-Tết.apk",
    "You-Won-A-Prize.png": "Bạn-trúng-thưởng.png",
    "Family-Photo-Tet.jpg": "Ảnh-gia-đình-ngày-Tết.jpg",
    "Home-Address-List.xlsx": "Danh-sách-địa-chỉ.xlsx",
    "Lixi-Thank-You-Card.png": "Thiệp-cảm-ơn-lì-xì.png",
    "New-Year-Flowers.jpg": "Hoa-ngày-Tết.jpg",
    "Reading.pdf": "Bài-đọc.pdf",
    "Spring-Picnic.jpg": "Du-xuân.jpg",
    "Music-Notes.docx": "Bài-tập-Nhạc.docx",
    "Lanterns.png": "Đèn-lồng.png",
    "Writing.docx": "Tập-làm-văn.docx",
    "Tet-Cake.jpg": "Bánh-chưng.jpg",
    "Geography.pdf": "Bài-Địa-lý.pdf",
    "Family-Dinner.jpg": "Bữa-cơm-gia-đình.jpg",
    "Drawing-Task.pdf": "Bài-tập-vẽ.pdf",
    "Flower-Market.png": "Chợ-hoa.png",
    "History.pdf": "Bài-Lịch-sử.pdf",
    "Math-Homework.pdf.exe": "Bài-tập-Toán.pdf.exe",
    "Tet-Photo.jpg.apk": "Ảnh-Tết.jpg.apk"
  };
  const fileName = name => vi() ? names[name] : name;
  const lessons = [
    {
      title: ["Tidy the Desktop","Dọn màn hình"],
      rule: ["📷 → Tet Memories · 📄 → Homework","📷 → Kỷ niệm Tết · 📄 → Bài tập"],
      hint: ["IF Photo → Tet Memories. ELSE → Homework.","NẾU ảnh → Kỷ niệm Tết. NGƯỢC LẠI → Bài tập."],
      tip: ["Back up photos with an adult.","Nhờ người lớn sao lưu ảnh."]
    },
    {
      title: ["Secret Keeper","Người giữ bí mật"],
      rule: ["🔑 → Private Vault · Others → Share","🔑 → Két riêng tư · Còn lại → Chia sẻ"],
      hint: ["IF Private → Vault. ELSE → Share.","NẾU riêng tư → Két. NGƯỢC LẠI → Chia sẻ."],
      tip: ["Keep personal details private.","Giữ kín thông tin cá nhân."]
    },
    {
      title: ["Who Sent It?","Ai gửi vậy?"],
      rule: ["👪 → Family · 🧑‍🤝‍🧑 → Friends · Others → Trash","👪 → Gia đình · 🧑‍🤝‍🧑 → Bạn bè · Còn lại → Rác"],
      hint: ["Check Family first. Test Friend inside ELSE.","Xét gia đình trước. Xét bạn bè trong NGƯỢC LẠI."],
      tip: ["Check who sent each file.","Kiểm tra người gửi tệp."]
    },
    {
      title: ["Double Trouble","Hai lần nguy hiểm"],
      rule: ["🕹️ AND 👤 → Quarantine · Others → Keep For Now","🕹️ VÀ 👤 → Cách ly · Còn lại → Giữ lại"],
      hint: ["Join Program and Stranger with AND.","Ghép Chương trình VÀ Người lạ."],
      tip: ["Check the file type and the sender.","Xem loại tệp và người gửi."]
    },
    {
      title: ["Clean-Up Master","Bậc thầy dọn Tết"],
      rule: ["🔑 → Vault · 🕹️ OR 🎮 → Quarantine · 👤 → Trash · Others → Safe","🔑 → Két · 🕹️ HOẶC 🎮 → Cách ly · 👤 → Rác · Còn lại → An toàn"],
      hint: ["Check private first, then Program OR Game, then Stranger.","Xét riêng tư, rồi Chương trình HOẶC Trò chơi, cuối cùng xét người lạ."],
      tip: ["Ask an adult when unsure.","Hỏi người lớn khi chưa chắc chắn."]
    }
  ];
  const reasons = {
    "memories": [
      "it is a photo",
      "đây là ảnh"
    ],
    "homework": [
      "it is a document",
      "đây là tài liệu"
    ],
    "vault": [
      "it is private",
      "tệp riêng tư"
    ],
    "share": [
      "no private details",
      "không có bí mật"
    ],
    "family": [
      "family sent it",
      "gia đình gửi"
    ],
    "friends": [
      "a friend sent it",
      "bạn bè gửi"
    ],
    "trash": [
      "the sender is unknown",
      "người lạ gửi"
    ],
    "later": [
      "one clue is missing",
      "thiếu dấu hiệu"
    ],
    "quarantine": [
      "it is a risky program",
      "đây là chương trình lạ"
    ],
    "safe": [
      "no rule matched",
      "không khớp dấu hiệu nào"
    ]
  };
  const lt = (i, field) => lessons[i][field][vi() ? 1 : 0];
  const why = (i, folder) => {
    if (folder === 'quarantine' && i === 4) return vi() ? 'là chương trình hoặc trò chơi' : 'it is a program or game';
    return reasons[folder][vi() ? 1 : 0];
  };

  function condText(c) {
    if (!c) return '…';
    if (c.t === 'and') return '(' + condText(c.a) + ' ' + Lang.t('kw.and') + ' ' + condText(c.b) + ')';
    if (c.t === 'or') return '(' + condText(c.a) + ' ' + Lang.t('kw.or') + ' ' + condText(c.b) + ')';
    return Lang.t('code.file') + ' ' + condTxt(c.id);
  }

  function toText(arr, ind) {
    ind = ind || 0;
    const pad = '  '.repeat(ind);
    const out = [];
    for (const s of arr) {
      if (s.t === 'act') {
        out.push(pad + Lang.t('code.move') + ' ' + FOLDERS[s.f].icon + ' ' + folderName(s.f));
      } else {
        out.push(pad + Lang.t('code.if') + ' ' + condText(s.cond) + ':');
        out.push(...toText(s.then, ind + 1));
        if (s.else.length) {
          out.push(pad + Lang.t('code.else') + ':');
          out.push(...toText(s.else, ind + 1));
        }
      }
    }
    return out;
  }
  const clone = o => JSON.parse(JSON.stringify(o));
  return {
    FOLDERS,
    CONDS,
    LEVELS,
    evalCond,
    exec,
    validate,
    analyze,
    missingReq,
    toText,
    clone,
    folderName,
    condLabel,
    fileName,
    condTxt,
    lt,
    why
  };
})();
