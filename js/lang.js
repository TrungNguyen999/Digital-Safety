/* ===== LANG: English / Tiếng Việt ===== */
const Lang = (function() {
  const STR = {
    "en": {
      "sound": "Sound",
      "playMusic": "Play music",
      "musicUnavailable": "The background music couldn't load. Check your connection or the game's audio folder.",
      "m.code": "Build code",
      "m.task": "Mission & files",
      "m.choose": "Choose a block",
      "m.remove": "Remove",
      "m.close": "Close",
      "m.tap": "Tap + to add, ✕ to remove.",
      "m.add": "Add block",
      "m.start": "Start with IF",
      "t.lang": "Language",
      "t.badge": "Digital Safety Quest",
      "t.h1": "Bin's <span>Tết</span><br>Clean-Up",
      "t.desc": "Help Bin get ready for Tết. Clean up five apps and decorate the room!",
      "t.move": "Move",
      "t.move.pc": "WASD or arrow keys",
      "t.move.tc": "Touch & drag on the left",
      "t.talk": "Talk & use",
      "t.talk.pc": "E or Space",
      "t.talk.tc": "Tap the yellow button",
      "t.code": "Code with blocks",
      "t.code.s": "Tap + or drag blocks",
      "t.start": "▶ Let's go!",
      "t.start.no3d": "▶ Open BinOS",
      "t.nogl": "3D is unavailable. All five apps work in BinOS.",
      "hud.obj": "Objective",
      "hud.help": "WASD / arrow keys to move · E or Space to talk & use",
      "hud.pips": "Clean Meter",
      "act.talk": "Talk",
      "act.use": "Use PC",
      "obj.talk": "Talk to Bin",
      "obj.computer": "Walk to the computer · {n}/5",
      "obj.report": "Tell Bin the job is done!",
      "obj.complete": "Explore and enjoy Tết!",
      "m.leave": "Leave computer",
      "m.files": "Messy files",
      "m.blocks": "Blocks",
      "m.dragtap": "drag or tap",
      "m.run": "▶ Run",
      "m.hint": "💡 Hint",
      "m.clear": "↺ Clear",
      "m.sorted": "{n} / {m} sorted",
      "m.hat": "🚩 For each file…",
      "cat.control": "Control",
      "cat.cond": "Conditions",
      "cat.combine": "Combine conditions",
      "cat.act": "Actions",
      "ph.cond": "condition",
      "ph.drop": "drop blocks here",
      "kw.if": "IF",
      "kw.then": "THEN",
      "kw.else": "ELSE",
      "kw.and": "AND",
      "kw.or": "OR",
      "blk.move": "Move to <b>{f}</b>",
      "ty.photo": "photo",
      "ty.document": "document",
      "ty.program": "program",
      "ty.game": "game",
      "from.family": "from family",
      "from.friend": "from friend",
      "from.stranger": "from stranger",
      "priv": "🔑 private",
      "code.file": "file",
      "code.if": "if",
      "code.else": "else",
      "code.move": "move file to",
      "fb.running": "Running your program on each file…",
      "fb.intro": "15 left! Teach the computer to sort them.",
      "fb.new": "Read the note. Build your rule and press Run.",
      "fb.wrong": "❌ {file} → {to}.<br>Use {want} because {why}.",
      "fb.nomatch": "❌ {file} → ?<br>Use {want} because {why}.",
      "fb.show": "🪄 Show me a solution",
      "fb.solution": "Check the blocks and press Run.",
      "fb.cleared": "Try again!",
      "fb.nocond": "Add IF or clear a condition first.",
      "fb.nospot": "Remove a block with ✕ first.",
      "err.empty": "Your program is empty. Choose IF to start!",
      "err.cond": "Choose a condition for IF.",
      "err.op": "Fill both condition slots.",
      "err.then": "Add a move under THEN.",
      "err.act": "Add a move.",
      "req.else": "Use ELSE too.",
      "req.nested": "Put IF inside ELSE.",
      "req.and": "Combine both clues with AND.",
      "req.or": "Use OR for either clue.",
      "md.title": "Great work!",
      "md.tip": "🛡️ Digital safety tip",
      "md.code": "Your code in words",
      "md.next": "Next mission ▶",
      "md.finish": "Back to apps",
      "d.intro": [
        "Happy Tết, {name}!",
        "My computer is messy. Can you help me clean it?"
      ],
      "d.intro.ch": [
        "✅ Sure, I'll help!",
        "⏰ Maybe later"
      ],
      "d.accept": [
        "Thanks! Walk to the desk at the back right.",
        "Choose any app in BinOS. Each one adds a Tết decoration!"
      ],
      "d.later": [
        "No worries! Come back when you are ready. 😊"
      ],
      "d.remind.n": "You finished {n} of 5 apps!",
      "d.remind.go": "If you forget, the computer is on the desk by the back wall, on the right. 💻",
      "d.remind.2": "Try the glowing app or choose another.",
      "d.report": [
        "You are back! Did you finish?"
      ],
      "d.report.ch": [
        "✓ All five apps are clean!"
      ],
      "d.celebrate": [
        "The room looks wonderful! Thank you, {name}.",
        "Here is your red envelope! 🧧"
      ],
      "d.after": [
        "Chúc mừng năm mới! 🎊 Thank you again, my friend!",
        "Remember: keep secrets secret, do not trust strangers, and ask a grown-up when you are not sure."
      ],
      "toast.ask": "That is Bin's computer! Ask Bin first. 💬",
      "toast.clean": "All clean already! Go tell Bin. 🎉",
      "toast.clean2": "Bin's computer is all clean now. ✨",
      "toast.done": "Your decorations are up! Tell Bin.",
      "end.h": "Mission complete!",
      "end.sub": "You are a Digital Safety Hero 🛡️",
      "end.wish0": "Tap the lì xì for your Tết wish!",
      "end.rules": "Five safety tips",
      "end.keep": "🏠 Keep exploring",
      "end.again": "🔁 Play again",
      "end.wishes": [
        "May the new year bring you good health and happy learning! 🌸",
        "Stay curious, stay kind, and stay safe online! 💻",
        "Wishing you luck, laughter and lots of lì xì! 🧧"
      ],
      "scr.messy": "So messy… 😵",
      "scr.clean": "✨ All clean! ✨",
      "pw.title": "Grown-up password",
      "pw.lead": "Hints are locked. Ask a grown-up to type the password.",
      "pw.ph": "Password",
      "pw.unlock": "Unlock",
      "pw.cancel": "Cancel",
      "pw.keep": "Keep hints unlocked for this mission",
      "pw.wrong": "That is not the password. Try again.",
      "pw.wait": "Too many tries. Please wait {s} seconds.",
      "pw.settings": "⚙️ Grown-up settings",
      "pw.s.title": "Grown-up settings",
      "pw.s.lead": "Type the grown-up password to change settings.",
      "pw.s.req": "Ask for the password before showing hints and solutions",
      "pw.s.change": "Change password",
      "pw.s.new": "New password (at least 4 characters)",
      "pw.s.new2": "Repeat new password",
      "pw.s.save": "Save",
      "pw.s.close": "Close",
      "pw.s.saved": "Saved ✔",
      "pw.s.short": "The password needs at least 4 characters.",
      "pw.s.nomatch": "The two passwords do not match.",
      "pw.s.note": "This stops children from tapping Hint. It is a gentle guard for home or class, not high security.",
      "choose": "Choose your role",
      "back": "Back",
      "nickname": "Nickname (optional)",
      "junior": "Ages 6–8",
      "senior": "Ages 9+",
      "demo": "Open teacher demo",
      "skip": "Skip",
      "true": "TRUE",
      "false": "FALSE",
      "apps": [
        "Desktop",
        "Downloads",
        "Messages",
        "Password vault",
        "Photo album"
      ],
      "games": [
        "Teach the computer",
        "Catch the virus",
        "Message detective",
        "Password forge",
        "Check before posting"
      ],
      "roles": [
        "Broom Robot",
        "Detective Lens",
        "Lock Knight"
      ],
      "tools": [
        "Magic broom",
        "Magnifier",
        "Golden key"
      ],
      "gifts": [
        "Apricot blossoms",
        "Tết couplets",
        "Lantern",
        "Bánh chưng",
        "Five-fruit tray"
      ],
      "tips": [
        "Organise precious photos and ask an adult to back them up.",
        "Avoid installing unfamiliar programs, even for a prize.",
        "Ignore surprise prize links. Tell a trusted adult.",
        "Keep passwords private, even from friends. Ask a parent for help.",
        "Check photos for addresses, school names and travel details."
      ],
      "home": "Apps",
      "report": "Tell Bin",
      "reward": "Open your reward",
      "pick": "Choose an app to help Bin",
      "expert": "Optional expert challenges",
      "next": "Continue",
      "done": "Done",
      "try": "Try again",
      "manual": "Drag the highlighted file or tap a folder.",
      "manualDone": "15 left! Can you teach the computer to help?",
      "codeNow": "Build the rule",
      "bonus": "Role bonus",
      "hello": "friend"
    },
    "vi": {
      "sound": "Âm thanh",
      "playMusic": "Bật nhạc",
      "musicUnavailable": "Không tải được nhạc nền. Hãy kiểm tra kết nối mạng hoặc thư mục audio của trò chơi.",
      "m.code": "Lập trình",
      "m.task": "Yêu cầu và tệp",
      "m.choose": "Chọn khối lệnh",
      "m.remove": "Xóa",
      "m.close": "Đóng",
      "m.tap": "Chạm + để thêm, ✕ để xóa.",
      "m.add": "Thêm khối",
      "m.start": "Bắt đầu với NẾU",
      "t.lang": "Ngôn ngữ",
      "t.badge": "Thử thách An toàn số",
      "t.h1": "Dọn máy tính <span>Tết</span><br>cùng Bin",
      "t.desc": "Giúp Bin đón Tết. Dọn 5 ứng dụng để trang trí phòng nhé!",
      "t.move": "Di chuyển",
      "t.move.pc": "Phím WASD hoặc mũi tên",
      "t.move.tc": "Chạm và kéo bên trái",
      "t.talk": "Nói chuyện & dùng",
      "t.talk.pc": "Phím E hoặc phím cách",
      "t.talk.tc": "Chạm nút màu vàng",
      "t.code": "Lập trình bằng khối lệnh",
      "t.code.s": "Chạm + hoặc kéo khối",
      "t.start": "▶ Bắt đầu nào!",
      "t.start.no3d": "▶ Mở BinOS",
      "t.nogl": "Máy không chạy được 3D. Bạn vẫn chơi đủ 5 ứng dụng trong BinOS.",
      "hud.obj": "Mục tiêu",
      "hud.help": "WASD / phím mũi tên để di chuyển · E hoặc phím cách để nói chuyện & dùng",
      "hud.pips": "Độ sạch",
      "act.talk": "Nói chuyện",
      "act.use": "Dùng máy tính",
      "obj.talk": "Nói chuyện với Bin",
      "obj.computer": "Đến máy tính · {n}/5",
      "obj.report": "Báo cho Bin là đã xong!",
      "obj.complete": "Thoải mái khám phá và đón Tết!",
      "m.leave": "Rời máy tính",
      "m.files": "Tệp lộn xộn",
      "m.blocks": "Khối lệnh",
      "m.dragtap": "kéo hoặc chạm",
      "m.run": "▶ Chạy",
      "m.hint": "💡 Gợi ý",
      "m.clear": "↺ Xóa hết",
      "m.sorted": "đã xếp {n} / {m}",
      "m.hat": "🚩 Với mỗi tệp…",
      "cat.control": "Điều khiển",
      "cat.cond": "Điều kiện",
      "cat.combine": "Kết hợp điều kiện",
      "cat.act": "Hành động",
      "ph.cond": "điều kiện",
      "ph.drop": "thả khối vào đây",
      "kw.if": "NẾU",
      "kw.then": "THÌ",
      "kw.else": "NGƯỢC LẠI",
      "kw.and": "VÀ",
      "kw.or": "HOẶC",
      "blk.move": "Chuyển vào <b>{f}</b>",
      "ty.photo": "ảnh",
      "ty.document": "tài liệu",
      "ty.program": "chương trình",
      "ty.game": "trò chơi",
      "from.family": "từ gia đình",
      "from.friend": "từ bạn bè",
      "from.stranger": "từ người lạ",
      "priv": "🔑 riêng tư",
      "code.file": "tệp",
      "code.if": "nếu",
      "code.else": "ngược lại",
      "code.move": "chuyển tệp vào",
      "fb.running": "Đang chạy chương trình trên từng tệp…",
      "fb.intro": "Còn 15 tệp, lâu quá! Dạy máy tự dọn nhé.",
      "fb.new": "Đọc ghi chú, ghép khối rồi nhấn Chạy.",
      "fb.wrong": "❌ {file} → {to}.<br>Chọn {want} vì {why}.",
      "fb.nomatch": "❌ {file} → ?<br>Chọn {want} vì {why}.",
      "fb.show": "🪄 Cho mình xem lời giải",
      "fb.solution": "Xem các khối rồi nhấn Chạy.",
      "fb.cleared": "Thử lại nhé!",
      "fb.nocond": "Thêm NẾU hoặc xóa điều kiện trước.",
      "fb.nospot": "Dùng ✕ để xóa một khối trước.",
      "err.empty": "Chương trình đang trống. Hãy chọn NẾU để bắt đầu!",
      "err.cond": "Chọn điều kiện cho NẾU.",
      "err.op": "Điền cả hai ô điều kiện.",
      "err.then": "Thêm khối di chuyển dưới THÌ.",
      "err.act": "Thêm khối di chuyển.",
      "req.else": "Dùng cả NGƯỢC LẠI.",
      "req.nested": "Đặt NẾU trong NGƯỢC LẠI.",
      "req.and": "Ghép hai dấu hiệu bằng VÀ.",
      "req.or": "Dùng HOẶC để xét một trong hai dấu hiệu.",
      "md.title": "Giỏi lắm!",
      "md.tip": "🛡️ Mẹo an toàn số",
      "md.code": "Chương trình của bạn viết bằng lời",
      "md.next": "Nhiệm vụ tiếp theo ▶",
      "md.finish": "Về màn hình ứng dụng",
      "d.intro": [
        "Chúc mừng năm mới, {name}!",
        "Máy tính của mình bừa bộn quá. Bạn giúp mình dọn nhé?"
      ],
      "d.intro.ch": [
        "✅ Được, mình giúp cậu!",
        "⏰ Để lúc khác nhé"
      ],
      "d.accept": [
        "Cảm ơn nhé! Đến bàn máy tính phía sau bên phải nào.",
        "Chọn ứng dụng nào cũng được. Mỗi ứng dụng tặng một món đồ Tết!"
      ],
      "d.later": [
        "Không sao! Khi nào sẵn sàng thì quay lại nhé. 😊"
      ],
      "d.remind.n": "Bạn đã xong {n}/5 ứng dụng!",
      "d.remind.go": "Máy tính ở trên bàn sát tường phía sau, bên phải. 💻",
      "d.remind.2": "Thử ứng dụng đang sáng hoặc chọn theo ý bạn nhé.",
      "d.report": [
        "Bạn quay lại rồi! Xong hết chưa?"
      ],
      "d.report.ch": [
        "✓ Xong cả 5 ứng dụng rồi!"
      ],
      "d.celebrate": [
        "Phòng đẹp quá! Cảm ơn {name} nhé.",
        "Lì xì cho bạn đây! 🧧"
      ],
      "d.after": [
        "Chúc mừng năm mới! 🎊 Cảm ơn bạn nhiều nhé!",
        "Hãy nhớ: giữ bí mật cho kín, đừng tin người lạ, và hỏi người lớn khi bạn không chắc chắn."
      ],
      "toast.ask": "Đó là máy tính của Bin! Hãy hỏi Bin trước nhé. 💬",
      "toast.clean": "Đã sạch rồi! Hãy báo cho Bin nhé. 🎉",
      "toast.clean2": "Máy tính của Bin đã sạch bong rồi. ✨",
      "toast.done": "Phòng đã được trang trí! Báo cho Bin nhé.",
      "end.h": "Hoàn thành nhiệm vụ!",
      "end.sub": "Bạn là Anh hùng An toàn số 🛡️",
      "end.wish0": "Chạm vào bao lì xì để nhận lời chúc Tết!",
      "end.rules": "5 mẹo an toàn",
      "end.keep": "🏠 Tiếp tục khám phá",
      "end.again": "🔁 Chơi lại",
      "end.wishes": [
        "Chúc bạn năm mới sức khỏe dồi dào và học tập vui vẻ! 🌸",
        "Hãy luôn tò mò, tử tế và an toàn trên mạng nhé! 💻",
        "Chúc bạn may mắn, tiếng cười và thật nhiều lì xì! 🧧"
      ],
      "scr.messy": "Lộn xộn quá… 😵",
      "scr.clean": "✨ Sạch bong! ✨",
      "pw.title": "Mật khẩu của người lớn",
      "pw.lead": "Gợi ý đang bị khóa. Hãy nhờ người lớn nhập mật khẩu.",
      "pw.ph": "Mật khẩu",
      "pw.unlock": "Mở khóa",
      "pw.cancel": "Hủy",
      "pw.keep": "Giữ gợi ý mở trong nhiệm vụ này",
      "pw.wrong": "Sai mật khẩu rồi. Thử lại nhé.",
      "pw.wait": "Thử sai quá nhiều lần. Vui lòng đợi {s} giây.",
      "pw.settings": "⚙️ Cài đặt cho người lớn",
      "pw.s.title": "Cài đặt cho người lớn",
      "pw.s.lead": "Nhập mật khẩu của người lớn để thay đổi cài đặt.",
      "pw.s.req": "Yêu cầu mật khẩu trước khi hiện gợi ý và lời giải",
      "pw.s.change": "Đổi mật khẩu",
      "pw.s.new": "Mật khẩu mới (ít nhất 4 ký tự)",
      "pw.s.new2": "Nhập lại mật khẩu mới",
      "pw.s.save": "Lưu",
      "pw.s.close": "Đóng",
      "pw.s.saved": "Đã lưu ✔",
      "pw.s.short": "Mật khẩu cần ít nhất 4 ký tự.",
      "pw.s.nomatch": "Hai mật khẩu không giống nhau.",
      "pw.s.note": "Cài đặt này chỉ giúp ngăn trẻ bấm Gợi ý. Đây là lớp bảo vệ nhẹ ở nhà hoặc lớp học, không phải bảo mật cao.",
      "f.memories": "Kỷ niệm Tết",
      "f.homework": "Bài tập",
      "f.quarantine": "Khu cách ly",
      "f.safe": "Tệp an toàn",
      "f.trash": "Thùng rác",
      "f.family": "Gia đình",
      "f.friends": "Bạn bè",
      "f.vault": "Két riêng tư",
      "f.share": "Thư mục chia sẻ",
      "f.later": "Giữ lại xem sau",
      "c.type:photo.label": "Tệp là 📷 Ảnh",
      "c.type:photo.txt": "là ảnh",
      "c.type:document.label": "Tệp là 📄 Tài liệu",
      "c.type:document.txt": "là tài liệu",
      "c.type:program.label": "Tệp là 🕹️ Chương trình",
      "c.type:program.txt": "là chương trình",
      "c.type:game.label": "Tệp là 🎮 Trò chơi",
      "c.type:game.txt": "là trò chơi",
      "c.from:family.label": "Tệp đến từ 👪 Gia đình",
      "c.from:family.txt": "đến từ gia đình",
      "c.from:friend.label": "Tệp đến từ 🧑‍🤝‍🧑 Bạn bè",
      "c.from:friend.txt": "đến từ bạn bè",
      "c.from:stranger.label": "Tệp đến từ 👤 Người lạ",
      "c.from:stranger.txt": "đến từ người lạ",
      "c.private.label": "Tệp có 🔑 Thông tin riêng tư",
      "c.private.txt": "có thông tin riêng tư",
      "choose": "Chọn nhân vật",
      "back": "Quay lại",
      "nickname": "Biệt danh (không bắt buộc)",
      "junior": "Bé 6–8",
      "senior": "Bạn 9+",
      "demo": "Mở chế độ trình chiếu",
      "skip": "Bỏ qua",
      "true": "ĐÚNG",
      "false": "SAI",
      "apps": [
        "Màn hình chính",
        "Tải về",
        "Tin nhắn",
        "Két mật khẩu",
        "Album ảnh"
      ],
      "games": [
        "Dạy máy tự dọn",
        "Bắt virus",
        "Thám tử tin nhắn",
        "Lò rèn mật khẩu",
        "Soi ảnh trước khi đăng"
      ],
      "roles": [
        "Robot Chổi",
        "Thám tử Kính Lúp",
        "Hiệp sĩ Ổ Khóa"
      ],
      "tools": [
        "Chổi thần",
        "Kính lúp",
        "Chìa khóa vàng"
      ],
      "gifts": [
        "Cành mai",
        "Câu đối",
        "Đèn lồng",
        "Bánh chưng",
        "Mâm ngũ quả"
      ],
      "tips": [
        "Xếp ảnh quý gọn gàng và nhờ người lớn sao lưu.",
        "Đừng cài chương trình lạ dù được hứa tặng quà.",
        "Đừng bấm liên kết trúng thưởng lạ. Báo người lớn nhé.",
        "Giữ kín mật khẩu, kể cả với bạn thân. Nhờ bố mẹ giúp khi cần.",
        "Soi kỹ ảnh để tránh lộ địa chỉ, tên trường và thông tin vé xe."
      ],
      "home": "Ứng dụng",
      "report": "Báo cho Bin",
      "reward": "Nhận lì xì",
      "pick": "Chọn ứng dụng để giúp Bin",
      "expert": "Thử thách chuyên gia (tự chọn)",
      "next": "Tiếp tục",
      "done": "Đã xong",
      "try": "Thử lại nhé",
      "manual": "Kéo tệp nổi bật hoặc chạm thư mục.",
      "manualDone": "Còn 15 tệp nữa, lâu quá! Bạn dạy máy tự dọn nhé?",
      "codeNow": "Ghép khối lệnh",
      "bonus": "Thưởng sở trường",
      "hello": "bạn"
    }
  };
  let cur = /^vi/i.test((navigator.language || '')) ? 'vi' : 'en';
  try {
    const s = localStorage.getItem('bin-lang');
    if (s === 'vi' || s === 'en') cur = s;
  } catch (e) {}
  const subs = [];
  const raw = k => {
    const v = STR[cur][k];
    return v !== undefined ? v : STR.en[k];
  };

  function t(k, v) {
    let s = raw(k);
    if (s == null) return k;
    if (typeof s === 'string' && v) s = s.replace(/\{(\w+)\}/g, (m, x) => v[x] !== undefined ? v[x] : m);
    return s;
  }

  function apply() {
    document.documentElement.lang = cur;
    for (const id of ['pwIn','pwCur','pwNew','pwNew2']) {
      const input = document.getElementById(id);
      input.setAttribute('aria-label', t(id === 'pwNew' ? 'pw.s.new' : id === 'pwNew2' ? 'pw.s.new2' : 'pw.ph'));
    }
    document.title = cur === 'vi' ? 'Dọn máy tính Tết cùng Bin' : 'Bin’s Tết Clean-Up';
    document.querySelectorAll('.lang').forEach(e => e.setAttribute('aria-label', t('t.lang')));
    document.getElementById('stage').setAttribute('aria-label', cur === 'vi' ? 'Phòng 3D' : '3D room');
    document.getElementById('monitor').setAttribute('aria-label', 'BinOS');
    document.querySelectorAll('[data-i18n]').forEach(e => {
      e.textContent = t(e.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(e => {
      e.innerHTML = t(e.dataset.i18nHtml);
    });
    document.querySelectorAll('.lang button').forEach(b => {
      const on = b.dataset.l === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  }

  function set(l) {
    if (l === cur) return;
    cur = l;
    try {
      localStorage.setItem('bin-lang', l);
    } catch (e) {}
    apply();
    subs.forEach(f => {
      try {
        f();
      } catch (e) {
        console.error(e);
      }
    });
  }

  function wire() {
    document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      set(b.dataset.l);
    }));
    apply();
  }
  return {
    t,
    a: raw,
    get: () => cur,
    set,
    apply,
    wire,
    on: f => subs.push(f),
    has: k => STR.vi[k] !== undefined
  };
})();
