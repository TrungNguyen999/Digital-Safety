/* Original vector scenes. Drawing and hit areas use the same viewBox coordinates,
   so circled details remain aligned when a phone rotates or zooms. */
const Album = (() => {
  const tr = (en, vi) => Lang.get() === 'vi' ? vi : en;
  const rect = (x,y,w,h,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const block = (x,y,w,h,c,d=8) => rect(x,y,w,h,c) +
    `<path d="M${x} ${y}l${d} -${d}h${w}l-${d} ${d}Z" fill="${c}"/>
     <path d="M${x+w} ${y}l${d} -${d}v${h}l-${d} ${d}Z" fill="#352547" opacity=".34"/>`;
  const text = (x,y,label,size=25,color='#302143') =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${color}">${label}</text>`;
  const group = (x,y,scale,art) => `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;

  function child(shirt, uniform=false) {
    const brown = '#362541', skin = '#ffcb9a';
    return block(-34,154,29,48,brown) + block(7,154,29,48,brown) +
      block(-42,87,84,85,shirt) + rect(-4,88,8,84,uniform ? '#377ab7' : '#ffc943') +
      [-1,1].map(side => block(side*53-11,93,22,57,shirt) + rect(side*53-11,150,22,13,skin)).join('') +
      block(-49,0,98,87,skin) + block(-55,-5,110,27,brown) + rect(-55,18,14,34,brown) +
      rect(43,18,12,34,brown) + rect(-26,37,10,17,brown) + rect(16,37,10,17,brown) +
      rect(-9,68,18,6,'#c64443') + rect(-43,55,16,8,'#ff8787') + rect(27,55,16,8,'#ff8787');
  }

  function flowers() {
    let art = block(-48,192,96,54,'#c63b4e') + block(-12,22,24,171,'#864630');
    for (const [x,y] of [[-56,113],[42,107],[-30,53],[19,30],[72,65],[-68,26],[67,152],[-32,145]]) {
      art += rect(Math.min(0,x),y,Math.abs(x),9,'#864630');
      art += rect(x-19,y-7,40,17,'#ffd028') + rect(x-8,y-19,17,40,'#ffdf3f') + rect(x-5,y-5,11,11,'#f27e26');
    }
    return art;
  }

  function draw(area, index, easy, found, onFind) {
    const clues = [];
    function clue(x,y,w,h,art,description) {
      const id = clues.push(description) - 1;
      return `<g data-clue="${id}" role="button" tabindex="0" class="${found.includes(id) ? 'found' : ''}"
        aria-label="${tr('Inspect detail','Soi chi tiết')} ${id+1}">${art}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>
        <ellipse cx="${x+w/2}" cy="${y+h/2}" rx="${w*.58}" ry="${h*.61}"/></g>`;
    }
    const sky = rect(0,0,640,300,'#bfeaff') + rect(0,219,640,81,'#a5d29c');
    const room = rect(0,0,640,300,'#ffe5af') + rect(0,225,640,75,'#ce906b');
    const shirt = '#e43e4c';
    let art, reason;
    if (index === 0) {
      const address = tr('The number and street reveal where Bin lives.', 'Số nhà và tên đường làm lộ địa chỉ.');
      art = sky + block(26,50,575,173,'#fff2cb') + block(31,30,572,30,'#db4142') +
        block(77,78,249,160,'#82433c') + rect(196,78,7,160,'#542f39') + rect(179,160,42,10,'#efb538') +
        group(167,65,1.06,child(shirt)) + group(540,153,.5,flowers());
      const number = block(408,80,92,54,'#225387') + text(454,119,'27',37,'white');
      const street = block(345,154,225,50,'#225387') + text(457,187,tr('Peach St','Đường Hoa Đào'),25,'white');
      art += easy ? clue(338,70,240,144,number+street,address) :
        clue(400,68,112,72,number,tr('Hide the house number.', 'Che số nhà nhé.')) +
        clue(338,143,240,70,street,tr('Hide the street name.', 'Che tên đường nhé.'));
      reason = address;
    } else if (index === 1) {
      art = sky + block(24,40,571,148,'#ffeeaf') +
        [44,164,390,505].map(x => block(x,66,84,96,'#67afc7')).join('') +
        group(315,19,1.82,child('#fffcf8',true));
      const badge = block(242,200,55,56,'#185ba1') + text(269,240,'★',34,'#ffdb51');
      const school = block(335,208,164,48,'#ffcf56') + text(417,240,tr('Lotus School','Trường Sen'),23);
      reason = tr('The badge and name identify the school.', 'Huy hiệu và tên cho biết trường của Bin.');
      art += easy ? clue(225,188,287,82,badge+school,reason) :
        clue(230,186,80,83,badge,tr('The badge identifies the school.', 'Huy hiệu cho biết trường học.')) +
        clue(329,196,180,72,school,tr('Hide the school name.', 'Che tên trường nhé.'));
    } else if (index === 2) {
      art = rect(0,0,640,300,'#efbd89') + block(55,40,518,223,'#fff9df') +
        rect(55,40,518,64,'#146961') + text(314,84,tr('BUS TICKET','VÉ XE VỀ QUÊ'),32,'white') +
        rect(447,104,4,159,'#eeb876') +
        Array.from({length:15},(_,i)=>rect(461+i*7,135,2+i%3,92,'#3b3243')).join('');
      const passenger = text(240,165,'Nguyễn An Bình',32);
      const time = text(240,226,tr('Departs 07:30','Khởi hành 07:30'),30);
      reason = tr('Keep travel details in the family.', 'Chỉ chia sẻ lịch đi với gia đình.');
      art += easy ? clue(84,115,313,130,passenger+time,reason) :
        clue(90,119,300,58,passenger,tr('A full name identifies someone.', 'Họ tên là thông tin cá nhân.')) +
        clue(90,183,300,60,time,tr('Departure time reveals travel plans.', 'Giờ khởi hành làm lộ lịch đi.'));
    } else if (index === 3) {
      art = room + block(28,235,568,38,'#a46543') + block(291,195,60,38,'#574372') +
        block(113,26,406,184,'#39304f') + rect(131,45,370,144,'#81d3d3') +
        block(158,80,62,39,'#ffcd3d') + rect(158,70,31,16,'#ffcd3d') +
        text(190,146,'BinOS',20) + block(210,236,222,16,'#fffdf4') + group(73,132,.4,flowers());
      reason = tr('A password is visible. Keep this picture private.', 'Ảnh lộ mật khẩu. Không đăng hay gửi ảnh này.');
      art += clue(339,105,197,106,block(353,114,167,87,'#fff16a') +
        text(437,149,tr('Password','Mật khẩu'),27) + text(437,182,'bin2015',25),reason);
    } else {
      art = room + group(502,12,1.03,flowers()) + group(128,40,1.12,child('#a23873')) +
        group(337,36,1.15,child('#248381')) + group(231,100,.88,child(shirt));
      reason = tr('Everyone agreed and no private clues are visible.', 'Cả nhà đã đồng ý và ảnh không lộ thông tin riêng.');
    }
    const titles = tr(['At home','School uniform','Bus ticket','Study desk','Family photo · everyone agrees'],
      ['Trước cổng nhà','Đồng phục','Vé xe','Góc học tập','Ảnh gia đình · cả nhà đồng ý']);
    area.innerHTML = `<div class="scene"><svg viewBox="0 0 640 300" role="group" aria-label="${titles[index]}">${art}</svg></div>
      <strong>${titles[index]} · <span></span></strong>`;
    const count = () => {
      area.querySelector('span').textContent = tr('Marked ', 'Đã khoanh ') + found.length +
        (easy ? '/' + clues.length : '');
    };
    count();
    area.querySelectorAll('[data-clue]').forEach(g => {
      const id = Number(g.dataset.clue);
      function mark() {
        if (!found.includes(id)) found.push(id);
        g.classList.add('found');
        g.setAttribute('aria-pressed','true');
        onFind(clues[id]);
        count();
      }
      g.onclick = mark;
      g.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mark(); }
      };
    });
    return { count: clues.length, answer: [1,1,2,2,0][index], reason };
  }
  return {draw};
})();
