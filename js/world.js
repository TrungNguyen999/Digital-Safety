/* ===== WORLD: Three.js voxel room (display only; game rules live in Game) ===== */
const World = (function() {
  if (!window.THREE) return null;
  try {
    return build();
  } catch (err) {
    console.error(err);
    return null;
  }

  function build() {
    const T = window.THREE;
    const canvas = document.getElementById('stage');
    const coarse = matchMedia('(pointer:coarse)').matches;
    const W = {
      zoomT: 0,
      mode: 'title',
      ready: false
    };

    /* ---------- renderer / scene / camera ---------- */
    const renderer = new T.WebGLRenderer({
      canvas,
      antialias: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    scene.background = new T.Color('#bfe8ff');
    scene.fog = new T.Fog('#cdeeff', 42, 90);
    const FOV = 38;
    const camera = new T.PerspectiveCamera(FOV, 1, 0.1, 200);
    scene.add(new T.HemisphereLight(0xffffff, 0xffd9b0, 0.72));
    const sun = new T.DirectionalLight(0xfff1dc, 0.6);
    sun.position.set(9, 16, 9);
    sun.castShadow = true;
    const sm = coarse ? 1024 : 2048;
    sun.shadow.mapSize.set(sm, sm);
    const sc = sun.shadow.camera;
    sc.left = -15;
    sc.right = 15;
    sc.top = 15;
    sc.bottom = -15;
    sc.near = 1;
    sc.far = 50;
    sun.shadow.bias = -0.0006;
    scene.add(sun);

    /* ---------- voxel helpers ---------- */
    const unit = new T.BoxGeometry(1, 1, 1);
    const col = new T.Color();

    function rng(seed) {
      return function() {
        seed |= 0;
        seed = seed + 0x6D2B79F5 | 0;
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    /* boxes: [cx, bottomY, cz, w, h, d, color] -> one merged vertex-coloured mesh */
    function vox(boxes, mat, hideFace) {
      const P = [],
        N = [],
        C = [],
        I = [];
      let off = 0;
      const bp = unit.attributes.position,
        bn = unit.attributes.normal,
        bi = unit.index;
      boxes.forEach((b, n) => {
        col.set(b[6]);
        const j = 1 + (((n * 2654435761) >>> 0) % 1000 / 1000 - 0.5) * 0.07;
        // Each group of the unit box has four vertices and two triangles.
        for (const { start, count } of unit.groups) {
          const first = bi.getX(start);
          const nx = bn.getX(first), ny = bn.getY(first), nz = bn.getZ(first);
          if (hideFace && hideFace(b, nx, ny, nz)) continue;
          for (let i = first; i < first + 4; i++) {
            P.push(bp.getX(i) * b[3] + b[0], bp.getY(i) * b[4] + b[1] + b[4] / 2, bp.getZ(i) * b[5] + b[2]);
            N.push(nx, ny, nz);
            C.push(Math.min(1, col.r * j), Math.min(1, col.g * j), Math.min(1, col.b * j));
          }
          for (let i = start; i < start + count; i++) I.push(off + bi.getX(i) - first);
          off += 4;
        }
      });
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
      g.setIndex(I);
      const m = new T.Mesh(g, new T.MeshLambertMaterial(Object.assign({
        vertexColors: true
      }, mat || {})));
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    }

    function put(mesh, x, y, z, parent) {
      mesh.position.set(x, y, z);
      (parent || scene).add(mesh);
      return mesh;
    }

    function canvasTex(w, h, draw) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      draw(ctx, w, h);
      const t = new T.CanvasTexture(c);
      return {
        tex: t,
        ctx,
        canvas: c,
        draw,
        w,
        h
      };
    }
    const FONT = "'Baloo 2','Fredoka',system-ui,sans-serif";
    const redraws = [];

    function texPlane(w, h, cw, ch, draw, lit) {
      const ct = canvasTex(cw, ch, draw);
      redraws.push(ct);
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({
        map: ct.tex,
        transparent: true
      }));
      m.userData.ct = ct;
      return m;
    }

    function roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    /* ---------- room shell ---------- */
    const RED = '#e8383d',
      GOLD = '#ffc83d',
      CREAM = '#fff0cf';
    const shell = [];
    // Keep the walkable surface at y = 0. The tiles and both walls rest on the wood.
    const tileThickness = 0.035;
    const woodTop = -tileThickness;
    const wallHeight = 6.2 - woodTop;
    const skirtingHeight = 1.1 - woodTop;
    shell.push([0, woodTop - 2.3, 0, 15.4, 1.1, 11.6, '#b9703f']); // lower base
    // Extend the plinth to the outer faces of the left and back walls.
    shell.push([-0.05, woodTop - 1.2, -0.05, 16.9, 1.2, 12.9, '#e0a46b']);
    for (let ix = 0; ix < 16; ix++)
      for (let iz = 0; iz < 12; iz++) {
        shell.push([-7.5 + ix, woodTop, -5.5 + iz, 0.96, tileThickness, 0.96, ((ix + iz) % 2) ? '#fff4dc' : '#ffe3b3']);
      }
    // back wall (inner face z = -6)
    shell.push([0, woodTop, -6.25, 16.8, wallHeight, 0.5, CREAM]);
    shell.push([0, woodTop, -5.95, 16.6, skirtingHeight, 0.1, RED]);
    shell.push([0, 1.1, -5.95, 16.6, 0.12, 0.14, GOLD]);
    shell.push([0, 6.2, -6.25, 17.2, 0.25, 0.8, RED]);
    // left wall (inner face x = -8)
    shell.push([-8.25, woodTop, 0, 0.5, wallHeight, 12.8, CREAM]);
    shell.push([-7.95, woodTop, 0, 0.1, skirtingHeight, 12, RED]);
    shell.push([-7.95, 1.1, 0, 0.14, 0.12, 12, GOLD]);
    shell.push([-8.25, 6.2, 0, 0.8, 0.25, 13.2, RED]);
    // window on back wall
    shell.push([-2.6, 1.9, -5.93, 2.9, 2.3, 0.14, '#ffffff']);
    shell.push([-2.6, 2.0, -5.85, 2.5, 2.1, 0.1, '#aee6ff']);
    shell.push([-2.6, 2.0, -5.78, 0.12, 2.1, 0.1, '#ffffff']);
    shell.push([-2.6, 3.0, -5.78, 2.5, 0.12, 0.1, '#ffffff']);
    shell.push([-2.6, 1.78, -5.75, 3.2, 0.14, 0.4, '#ffffff']);
    scene.add(vox(shell));

    /* ---------- decor planes (banner, Tet sign) ---------- */
    function drawBanner(ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = RED;
      roundRect(ctx, 6, 6, w - 12, h - 12, 28);
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = GOLD;
      roundRect(ctx, 16, 16, w - 32, h - 32, 22);
      ctx.stroke();
      ctx.fillStyle = GOLD;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 ' + Math.round(h * 0.52) + 'px ' + FONT;
      ctx.fillText('Chúc Mừng Năm Mới', w / 2, h / 2 + 6);
    }
    const banner = texPlane(6.0, 1.0, 1500, 250, drawBanner);
    put(banner, 0.2, 5.5, -5.96);

    function drawSign(ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = RED;
      ctx.fillRect(-w * 0.3, -w * 0.3, w * 0.6, w * 0.6);
      ctx.lineWidth = 12;
      ctx.strokeStyle = GOLD;
      ctx.strokeRect(-w * 0.26, -w * 0.26, w * 0.52, w * 0.52);
      ctx.restore();
      ctx.fillStyle = GOLD;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 ' + Math.round(w * 0.27) + 'px ' + FONT;
      ctx.fillText('Tết', w / 2, h / 2 + 8);
    }
    const sign = texPlane(3.4, 3.4, 512, 512, drawSign);
    sign.rotation.y = Math.PI / 2;
    put(sign, -7.92, 3.7, 1.6);

    /* ---------- rug, sofa, tables ---------- */
    const rug = [
      [-1.0, 0, 0.8, 8.4, 0.05, 4.8, GOLD],
      [-1.0, 0.05, 0.8, 7.8, 0.04, 4.2, '#ff7a7a']
    ];
    for (let i = -3; i <= 3; i++) rug.push([-1.0 + i * 1.0, 0.09, 0.8, 0.5, 0.03, 0.5, (i % 2) ? '#ffd36b' :
      '#ffb0b0'
    ]);
    scene.add(vox(rug));
    const sofa = [
      [0, 0.0, 0, 2.0, 0.8, 4.2, '#6cc6ff'],
      [-0.8, 0.8, 0, 0.5, 1.1, 4.2, '#55b4f2'],
      [0, 0.8, -1.85, 2.0, 0.55, 0.5, '#55b4f2'],
      [0, 0.8, 1.85, 2.0, 0.55, 0.5, '#55b4f2'],
      [0.1, 0.8, -0.7, 1.0, 0.25, 1.2, '#ff9fb8'],
      [0.1, 0.8, 0.7, 1.0, 0.25, 1.2, '#ffd36b']
    ];
    put(vox(sofa), -6.95, 0, 1.6);
    const ctab = [
      [0, 0.8, 0, 2.2, 0.2, 1.5, '#d99a62'],
      [-0.9, 0, -0.55, 0.22, 0.8, 0.22, '#b9703f'],
      [0.9, 0, -0.55, 0.22, 0.8, 0.22, '#b9703f'],
      [-0.9, 0, 0.55, 0.22, 0.8, 0.22, '#b9703f'],
      [0.9, 0, 0.55, 0.22, 0.8, 0.22, '#b9703f'],
      [-0.4, 1.0, 0, 0.5, 0.1, 0.35, RED],
      [-0.35, 1.1, 0.05, 0.5, 0.1, 0.35, RED],
      [0.5, 1.0, 0, 0.5, 0.28, 0.5, '#fff'],
      [0.5, 1.28, 0, 0.4, 0.05, 0.4, '#7a4a2b']
    ];
    put(vox(ctab), -4.2, 0, 3.0);

    /* ---------- altar table with offerings ---------- */
    const alt = [
      [0, 0, 0, 3.0, 1.1, 1.3, '#8b4a2b'],
      [0, 1.1, 0, 3.1, 0.1, 1.4, '#a85f38'],
      [0, 1.2, 0, 2.9, 0.04, 0.9, RED]
    ];
    put(vox(alt), 0.2, 0, -5.15);
    alt.length = 0;
    [-1.0, -0.1].forEach(x => {
      const y = 1.24;
      alt.push([x, y, 0.0, 0.8, 0.5, 0.8, '#3fae6a']);
      alt.push([x, y + 0.5, 0.0, 0.86, 0.05, 0.1, '#2b6b3f']);
      alt.push([x, y + 0.5, 0.0, 0.1, 0.05, 0.86, '#2b6b3f']);
    });
    const cakes = put(vox(alt), 0.2, 0, -5.15);
    alt.length = 0;
    alt.push([0.9, 1.24, 0.0, 1.1, 0.12, 0.9, GOLD]);
    ['#ff5a5f', '#ffd23f', '#ff9f43', '#8fd14f', '#ff8fb8'].forEach((c, i) => {
      const a = i / 5 * Math.PI * 2;
      alt.push([0.9 + Math.cos(a) * 0.3, 1.36, Math.sin(a) * 0.25, 0.34, 0.34, 0.34, c]);
    });
    alt.push([0.9, 1.7, 0, 0.3, 0.3, 0.3, '#ff5a5f']);
    const fruit = put(vox(alt), 0.2, 0, -5.15);

    /* ---------- computer desk ---------- */
    const DESK_X = 4.5,
      DESK_Z = -4.9;
    const desk = [
      [0, 1.35, 0, 4.4, 0.2, 2.2, '#e9b27a'],
      [-2.0, 0, -0.9, 0.25, 1.35, 0.25, '#c98a52'],
      [-2.0, 0, 0.9, 0.25, 1.35, 0.25, '#c98a52'],
      [2.0, 0, -0.9, 0.25, 1.35, 0.25, '#c98a52'],
      [2.0, 0, 0.9, 0.25, 1.35, 0.25, '#c98a52'],
      [1.55, 0, 0, 1.2, 1.35, 2.0, '#d99a62'],
      [1.55, 0.8, 1.02, 0.9, 0.08, 0.05, GOLD],
      [1.55, 0.3, 1.02, 0.9, 0.08, 0.05, GOLD]
    ];
    put(vox(desk), DESK_X, 0, DESK_Z);
    const mon = [
      [0, 0, 0, 1.4, 0.08, 0.9, '#cfc6e0'],
      [0, 0.08, -0.2, 0.4, 0.55, 0.25, '#cfc6e0'],
      [0, 0.63, -0.1, 3.9, 2.5, 0.3, '#2f2547'],
      [0, 0.63, -0.1, 3.9, 0.12, 0.32, '#ffc83d']
    ];
    put(vox(mon), DESK_X, 1.55, DESK_Z + 0.0);
    const kb = [
      [0, 0, 0, 1.9, 0.1, 0.62, '#ffffff']
    ];
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 9; c++) kb.push([-0.8 + c * 0.2, 0.1, -0.17 + r * 0.17, 0.15, 0.05, 0.13, (r + c) %
        3 ? '#e6dcf5' : '#ffd1dc'
      ]);
    put(vox(kb), DESK_X - 0.3, 1.55, DESK_Z + 0.65);
    put(vox([
      [0, 0, 0, 0.3, 0.1, 0.44, '#ffd1dc']
    ]), DESK_X + 1.0, 1.55, DESK_Z + 0.65);
    put(vox([
      [0, 0, 0, 0.5, 0.45, 0.5, RED],
      [0, 0.45, 0, 0.08, 0.5, 0.08, '#3f8f4f'],
      [-0.2, 0.85, 0, 0.3, 0.3, 0.3, '#ff9fb8'],
      [0.2, 0.95, 0, 0.3, 0.3, 0.3, '#ffb3c7'],
      [0, 1.05, 0.1, 0.3, 0.3, 0.3, '#ff86a5']
    ]), DESK_X - 1.8, 1.55, DESK_Z + 0.25);
    put(vox([
      [0, 0, 0, 0.5, 0.12, 0.8, RED],
      [0, 0.12, 0, 0.5, 0.12, 0.8, '#ff6b6b'],
      [0.02, 0.24, 0.02, 0.5, 0.12, 0.8, RED],
      [0, 0.12, 0, 0.12, 0.14, 0.2, GOLD]
    ]), DESK_X + 1.7, 1.55, DESK_Z + 0.5);

    /* screen */
    const SCR_W = 3.4,
      SCR_H = 2.1,
      SCR_Y = 3.5,
      SCR_Z = DESK_Z - 0.0 + 0.06;
    let screenState = 'messy';

    function drawScreen(ctx, w, h) {
      const r = rng(7);
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#7bd3ff');
      g.addColorStop(1, '#d3b8ff');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fffdf5cc';
      ctx.fillRect(0, 0, w, 46);
      ctx.fillStyle = '#3a2a4d';
      ctx.font = '800 28px ' + FONT;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText('BinOS', 16, 24);
      ctx.textAlign = 'center';
      if (screenState === 'messy') {
        const ic = ['📄', '🖼️', '⚙️', '🎮', '🔑', '📁', '📄', '🖼️', '⚙️', '📄', '🔑', '🖼️', '🎮', '📁', '⚙️', '📄', '🖼️',
          '⚙️', '📄', '🎮', '🖼️', '📄'
        ];
        ic.forEach(e => {
          ctx.save();
          ctx.translate(40 + r() * (w - 80), 80 + r() * (h - 150));
          ctx.rotate((r() - 0.5) * 0.9);
          ctx.font = (52 + r() * 30) + 'px ' + FONT;
          ctx.fillText(e, 0, 0);
          ctx.restore();
        });
        [
          [180, 200, Lang.get() === 'vi' ? 'LÌ XÌ!!!' : 'FREE LIXI!!!'],
          [700, 330, Lang.get() === 'vi' ? 'TRÚNG QUÀ!' : 'YOU WON! 🎁'],
          [470, 120, Lang.get() === 'vi' ? '⚠ VI-RÚT?!' : '⚠ VIRUS?!']
        ].forEach(([x, y, t]) => {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((r() - 0.5) * 0.2);
          ctx.fillStyle = '#fff';
          ctx.strokeStyle = '#e8383d';
          ctx.lineWidth = 6;
          roundRect(ctx, -120, -42, 240, 84, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e8383d';
          ctx.font = '800 34px ' + FONT;
          ctx.fillText(t, 0, 2);
          ctx.restore();
        });
        ctx.fillStyle = '#3a2a4d';
        ctx.font = '800 40px ' + FONT;
        ctx.fillText(Lang.t('scr.messy'), w / 2, h - 34);
      } else {
        const fo = ['🖼️', '📚', '🛡️', '🔒', '🗑️', '📁'];
        fo.forEach((e, i) => {
          const x = 130 + (i % 3) * (w - 260) / 2,
            y = 190 + Math.floor(i / 3) * 170;
          ctx.font = '96px ' + FONT;
          ctx.fillText(e, x, y);
        });
        ctx.fillStyle = '#3a2a4d';
        ctx.font = '800 56px ' + FONT;
        ctx.fillText(Lang.t('scr.clean'), w / 2, h - 70);
        ctx.font = '800 28px ' + FONT;
        ctx.fillText('Chúc Mừng Năm Mới', w / 2, h - 26);
      }
    }
    const screen = texPlane(SCR_W, SCR_H, 1024, 640, drawScreen);
    put(screen, DESK_X, SCR_Y, SCR_Z - 0.0);
    screen.position.z = DESK_Z - 0.1 + 0.17;
    const SCREEN_FACE_Z = screen.position.z;

    /* ---------- Tet trees ---------- */
    function peachTree() {
      const r = rng(11),
        b = [
          [0, 0, 0, 1.7, 0.9, 1.7, RED],
          [0, 0.9, 0, 1.9, 0.16, 1.9, GOLD],
          [0, 0.9, 0, 1.5, 0.08, 1.5, '#6b4423'],
          [0, 1.0, 0, 0.5, 1.7, 0.5, '#7a4a2b'],
          [0.55, 2.2, 0, 0.9, 0.28, 0.3, '#7a4a2b'],
          [-0.6, 2.5, 0.1, 0.9, 0.28, 0.3, '#7a4a2b'],
          [0, 2.5, -0.3, 0.3, 0.28, 0.8, '#7a4a2b']
        ];
      const pal = ['#ff9fb8', '#ffb3c7', '#ff86a5', '#ffd0dc', '#ffc2d4'];
      for (let x = -2; x <= 2; x += 0.62)
        for (let y = 0; y <= 2.6; y += 0.62)
          for (let z = -1.6; z <= 1.6; z += 0.62) {
            const e = (x * x) / 4.2 + ((y - 1.3) * (y - 1.3)) / 2.1 + (z * z) / 2.6;
            if (e < 1 && r() > 0.22) b.push([x + (r() - 0.5) * 0.12, 2.4 + y, z + (r() - 0.5) * 0.12, 0.64,
              0.64, 0.64, pal[Math.floor(r() * pal.length)]
            ]);
          }
      for (let i = 0; i < 7; i++) {
        const a = r() * Math.PI * 2;
        b.push([Math.cos(a) * 1.9, 2.4 + r() * 1.6, Math.sin(a) * 1.4, 0.3, 0.46, 0.08, RED], [Math.cos(a) *
          1.9, 2.4 + r() * 1.6 + 0.2, Math.sin(a) * 1.4 + 0.05, 0.1, 0.1, 0.06, GOLD
        ]);
      }
      return vox(b);
    }
    put(peachTree(), -5.9, 0, -4.2);

    function kumquat() {
      const r = rng(5),
        b = [
          [0, 0, 0, 1.3, 0.85, 1.3, GOLD],
          [0, 0.85, 0, 1.45, 0.14, 1.45, RED],
          [0, 0.95, 0, 0.34, 0.9, 0.34, '#7a4a2b']
        ];
      // Match cube size to grid spacing. Shared edges meet exactly, without
      // overlapping strips on the visible surfaces or faces inside the canopy.
      const step = 0.5, baseY = 1.7;
      const leaves = new Map();
      const key = (x, y, z) => `${x},${y},${z}`;
      for (let x = -1; x <= 1; x += step) {
        for (let y = 0; y <= 1.5; y += step) {
          for (let z = -1; z <= 1; z += step) {
            if (x * x + (y - 0.8) ** 2 + z * z >= 1.25 || r() <= 0.15) continue;
            const leaf = [x, baseY + y, z, step, step, step, r() > 0.5 ? '#4fbf6a' : '#3fae6a'];
            leaves.set(key(x, y, z), leaf);
            b.push(leaf);
          }
        }
      }
      const hidden = (box, dx, dy, dz) => {
        // The rim covers the entire top of the planter.
        if (box === b[0]) return dy === 1;
        const [x, bottom, z] = box;
        const y = Math.round((bottom - baseY) / step) * step;
        return leaves.get(key(x, y, z)) === box &&
          leaves.has(key(x + dx * step, y + dy * step, z + dz * step));
      };

      // Place the fruit on outward-facing sides, slightly embedded in the leaves.
      const sites = [];
      for (const leaf of leaves.values()) {
        const [x, y, z] = leaf;
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (x * dx + z * dz <= 0 || hidden(leaf, dx, 0, dz)) continue;
          sites.push([x + dx * 0.35, y + 0.05 + r() * 0.1, z + dz * 0.35]);
        }
      }
      const fruit = [];
      while (sites.length && fruit.length < 16) {
        const [site] = sites.splice(Math.floor(r() * sites.length), 1);
        if (fruit.some(other => site.every((v, i) => Math.abs(v - other[i]) < 0.32))) continue;
        fruit.push(site);
        b.push([...site, 0.3, 0.3, 0.3, '#ff9f1c']);
      }
      return vox(b, undefined, hidden);
    }
    put(kumquat(), 7.0, 0, -0.4);

    /* ---------- lanterns (swing) ---------- */
    const lanterns = [];
    [
      [-0.7, 4.9],
      [0.7, 4.9],
      [2.0, 4.9],
      [7.3, 5.9]
    ].forEach(([x, top], i) => {
      const g = new T.Group();
      g.position.set(x, top, -5.3);
      const lm = vox([
        [0, -0.3, 0, 0.05, 0.3, 0.05, '#7a4a2b'],
        [0, -0.4, 0, 1.0, 0.12, 1.0, GOLD],
        [0, -1.2, 0, 0.9, 0.8, 0.9, RED],
        [0, -1.27, 0, 0.98, 0.08, 0.98, GOLD],
        [0, -1.8, 0, 0.08, 0.55, 0.08, GOLD]
      ], {
        emissive: new T.Color(0x5a1010)
      });
      lm.castShadow = false;
      g.add(lm);
      g.userData.ph = i * 1.3;
      scene.add(g);
      lanterns.push(g);
    });
    // These meshes are revealed once per app, even when the apps are played out of order.
    const branch = [[0, 0, 0, .46, .65, .46, '#267999'], [0, .62, 0, .1, 1.55, .1, '#743f33']];
    for (const [x,y] of [[-.43,1.1],[.33,1.3],[-.23,1.72],[.43,1.96],[0,2.24]]) {
      branch.push([x/2,y,0,Math.abs(x)+.08,.09,.08,'#743f33'],
        [x,y-.08,0,.52,.22,.25,GOLD], [x,y-.2,0,.22,.48,.25,'#ffed55'], [x,y,.14,.13,.14,.06,'#e56522']);
    }
    const blossoms = put(vox(branch), -1.04, 1.24, -5.65);
    const couplets = new T.Group();
    scene.add(couplets);
    ['An Khang','Thịnh Vượng'].forEach((words, i) => {
      const scroll = texPlane(.72, 3, 144, 600, (ctx,w,h) => {
        ctx.fillStyle = RED;
        ctx.fillRect(0,0,w,h);
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 7;
        ctx.strokeRect(5,5,w-10,h-10);
        ctx.fillStyle = GOLD;
        ctx.textAlign = 'center';
        ctx.font = '800 72px ' + FONT;
        ctx.translate(w/2,h/2);
        ctx.rotate(-Math.PI/2);
        ctx.fillText(words,0,26);
      });
      put(scroll, i ? 2.23 : -1.89, 3.17, -5.89, couplets);
    });
    const rewards = [blossoms, couplets, lanterns[2], cakes, fruit];
    rewards.forEach(mesh => mesh.visible = false);
    W.decorate = id => { rewards[id].visible = true; };

    /* ---------- clouds ---------- */
    const clouds = [];
    {
      const r = rng(3);
      for (let i = 0; i < 9; i++) {
        const b = [];
        const n = 3 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) b.push([k * 1.5 - n * 0.7, 0, (r() - 0.5) * 1.2, 1.8 + r() * 1.2, 1.0 +
        r() * 0.8, 1.6, '#ffffff'
        ]);
        b.push([0, 0.8, 0, 2.0, 0.9, 1.6, '#ffffff']);
        const m = vox(b);
        m.castShadow = false;
        m.receiveShadow = false;
        m.position.set(-34 + r() * 68, 8 + r() * 9, -14 - r() * 18);
        scene.add(m);
        clouds.push({
          m,
          v: 0.25 + r() * 0.35
        });
      }
    }

    /* ---------- characters ---------- */
    const sleeveLength = 0.5, handLength = 0.32;
    const palmY = -sleeveLength - handLength / 2;

    function makeChar(o) {
      const g = new T.Group(),
        parts = {};
      const mk = (boxes, x, y, z) => {
        const m = vox(boxes);
        m.position.set(x, y, z);
        g.add(m);
        return m;
      };
      const leg = [
        [0, -0.8, 0, 0.4, 0.8, 0.42, o.pants],
        [0, -0.8, 0.08, 0.44, 0.16, 0.56, o.shoes]
      ];
      parts.legL = mk(leg, -0.24, 0.8, 0);
      parts.legR = mk(leg, 0.24, 0.8, 0);
      const body = [
        [0, 0, 0, 1.0, 0.9, 0.6, o.shirt],
        [0, 0, 0.31, 0.18, 0.9, 0.03, o.trim],
        [0, 0, 0.0, 1.04, 0.1, 0.64, o.trim]
      ];
      if (o.buttons)
        for (let i = 0; i < 3; i++) body.push([0.0, 0.2 + i * 0.25, 0.33, 0.1, 0.1, 0.03, '#ffd23f']);
      parts.body = mk(body, 0, 0.8, 0);
      const arm = [
        [0, -sleeveLength, 0, 0.32, sleeveLength, 0.34, o.shirt],
        [0, -sleeveLength - handLength, 0, 0.28, handLength, 0.3, o.skin]
      ];
      parts.armL = mk(arm, -0.68, 1.62, 0);
      parts.armR = mk(arm, 0.68, 1.62, 0);
      const head = [
        [0, 0, 0, 1.0, 1.0, 0.95, o.skin],
        [-0.24, 0.5, 0.48, 0.14, 0.22, 0.04, '#2b1d3a'],
        [0.24, 0.5, 0.48, 0.14, 0.22, 0.04, '#2b1d3a'],
        [-0.21, 0.62, 0.5, 0.05, 0.07, 0.03, '#ffffff'],
        [0.27, 0.62, 0.5, 0.05, 0.07, 0.03, '#ffffff'],
        [-0.36, 0.3, 0.48, 0.2, 0.12, 0.04, '#ff9fb8'],
        [0.36, 0.3, 0.48, 0.2, 0.12, 0.04, '#ff9fb8'],
        [0, 0.26, 0.48, 0.2, 0.06, 0.04, '#c0392b'],
        [0, 0.9, -0.02, 1.1, 0.22, 1.05, o.hair],
        [0, 0.0, -0.5, 1.1, 1.0, 0.12, o.hair],
        [-0.55, 0.35, 0, 0.1, 0.6, 0.95, o.hair],
        [0.55, 0.35, 0, 0.1, 0.6, 0.95, o.hair],
        [0, 0.78, 0.45, 1.04, 0.2, 0.1, o.hair]
      ];
      if (o.glasses) {
        [-1, 1].forEach(s => {
          const x = s * 0.24;
          head.push([x, 0.7, 0.51, 0.38, 0.04, 0.03, '#3a2a4d'], [x, 0.32, 0.51, 0.38, 0.04, 0.03,
            '#3a2a4d'], [x - 0.19, 0.32, 0.51, 0.04, 0.42, 0.03, '#3a2a4d'], [x + 0.19, 0.32, 0.51,
            0.04, 0.42, 0.03, '#3a2a4d'
          ]);
        });
        head.push([0, 0.52, 0.51, 0.1, 0.04, 0.03, '#3a2a4d']);
      }
      if (o.hat) head.push([0, 0.92, 0, 1.14, 0.32, 1.08, o.hat], [0, 1.22, 0, 0.3, 0.3, 0.3, '#ffffff']);
      parts.head = mk(head, 0, 1.7, 0);
      if (o.envelope) {
        const e = vox([
          [0, 0, 0, 0.3, 0.42, 0.08, RED],
          [0, 0.14, 0.05, 0.1, 0.1, 0.03, GOLD]
        ]);
        e.position.set(0.0, -0.95, 0.2);
        parts.armL.add(e);
      }
      g.scale.set(o.scale || 0.9, o.scale || 0.9, o.scale || 0.9);
      g.userData.parts = parts;
      return g;
    }

    function animChar(g, t, speed, wave) {
      const p = g.userData.parts;
      const s = Math.min(1, speed);
      const sw = Math.sin(t * 11) * 0.85 * s;
      p.legL.rotation.x = sw;
      p.legR.rotation.x = -sw;
      p.armL.rotation.x = -sw * 0.8;
      if (p.grip) {
        // Hold the hand forward and slightly out. Counter the shoulder rotation
        // at the palm so the tool travels with the hand without swinging through the body.
        p.armR.rotation.set(-0.9 + sw * 0.2, 0, 0.32);
        p.grip.quaternion.copy(p.armR.quaternion).invert();
      } else {
        p.armR.rotation.x = wave ? 0 : sw * 0.8;
        p.armR.rotation.z = wave ? 2.5 + Math.sin(t * 9) * 0.35 : 0;
      }
      g.position.y = Math.abs(Math.sin(t * 11)) * 0.09 * s;
      p.head.position.y = 1.7 + Math.sin(t * 2.2) * 0.02 * (1 - s);
      p.head.rotation.z = Math.sin(t * 1.7) * 0.03 * (1 - s);
    }
    let player = makeChar({
      skin: '#ffd8b8',
      hair: '#3a2a4d',
      shirt: '#34c2a6',
      trim: '#ffffff',
      pants: '#4a6fd1',
      shoes: '#ffffff',
      hat: '#ffc83d',
      scale: 0.9
    });
    player.position.set(0, 0, 3.8);
    scene.add(player);
    const bin = makeChar({
      skin: '#ffd8b8',
      hair: '#1f1730',
      shirt: RED,
      trim: GOLD,
      pants: '#2f2547',
      shoes: '#ffc83d',
      glasses: true,
      buttons: true,
      envelope: true,
      scale: 0.88
    });
    const BIN_POS = {
      x: -3.4,
      z: -1.2
    };
    bin.position.set(BIN_POS.x, 0, BIN_POS.z);
    bin.rotation.y = 0.5;
    scene.add(bin);

    function nameTag(text, color) {
      const ct = canvasTex(256, 96, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = color;
        roundRect(ctx, 6, 10, w - 12, h - 26, 26);
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#3a2a4d';
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = '800 48px ' + FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, w / 2, h / 2 - 6, w - 30);
      });
      redraws.push(ct);
      const s = new T.Sprite(new T.SpriteMaterial({
        map: ct.tex,
        transparent: true
      }));
      s.scale.set(1.5, 0.56, 1);
      return s;
    }
    const tagBin = nameTag('Bin', '#e8383d');
    tagBin.position.set(0, 3.25, 0);
    bin.add(tagBin);

    // Each handle passes through its local origin, centered inside the fist.
    W.setRole = (role, nickname) => {
      scene.remove(player);
      player = makeChar({
        skin: role === 0 ? '#a8eeef' : '#ffd8b8',
        hair: ['#315782', '#482832', '#667298'][role],
        shirt: ['#24afac', '#e98834', '#6978cb'][role],
        trim: GOLD, pants: '#383466', shoes: '#ffffff',
        glasses: role === 1, hat: ['#3c6b91','#8a4221','#acb5eb'][role], scale: .9
      });
      const p = player.userData.parts;
      const metal = '#334566';
      const tools = [
        { // Broom — angle the bristles away from the feet.
          tilt: 0.12,
          boxes: [
            [0, -.76, 0, .09, 1.64, .09, '#8b4a2b'],
            [0, -1.12, 0, .55, .45, .22, GOLD],
            [0, -.76, 0, .54, .11, .23, RED]
          ]
        },
        { // Magnifier — keep the lens above the knuckles and clear of the face.
          tilt: -0.34,
          boxes: [
            [0, -.28, 0, .12, .68, .1, metal],
            [0, .40, 0, .69, .09, .11, metal],
            [0, .97, 0, .69, .09, .11, metal],
            [-.3, .49, 0, .09, .48, .11, metal],
            [.3, .49, 0, .09, .48, .11, metal],
            [0, .49, 0, .52, .48, .05, '#b9f9ff']
          ]
        },
        { // Key — leave both teeth visible below the fist.
          tilt: -0.3,
          boxes: [
            [0, -.66, 0, .16, 1.26, .16, GOLD],
            [.15, -.64, 0, .35, .14, .17, GOLD],
            [.15, -.38, 0, .32, .13, .17, GOLD],
            [0, .58, 0, .62, .53, .18, GOLD],
            [0, .71, .1, .29, .26, .06, metal]
          ]
        }
      ];
      const tool = tools[role];
      p.grip = put(new T.Group(), 0, palmY, 0, p.armR);
      put(vox(tool.boxes), 0, 0, 0, p.grip).rotation.z = tool.tilt;
      animChar(player, 0, 0, false);
      if (role === 0) put(vox([[0,1.52,0,.09,.34,.09,metal],[0,1.8,0,.26,.26,.26,RED],
        [0,.3,.53,.94,.48,.03,metal],[-.24,.41,.56,.14,.22,.05,'#7effeb'],[.24,.41,.56,.14,.22,.05,'#7effeb']]),0,0,0,p.head);
      if (role === 2) put(vox([[0,.76,.53,1.15,.18,.22,metal],[0,1.28,0,.18,.42,.6,RED]]),0,0,0,p.head);
      if (nickname) put(nameTag(nickname,'#275389'),0,3.67,0,player);
      scene.add(player);
    };

    /* ---------- quest marker ---------- */
    const marker = new T.Group();
    marker.add(vox([
      [0, 0.9, 0, 0.4, 0.7, 0.4, GOLD],
      [0, 0.6, 0, 1.0, 0.3, 1.0, GOLD],
      [0, 0.3, 0, 0.66, 0.3, 0.66, GOLD],
      [0, 0, 0, 0.3, 0.3, 0.3, GOLD]
    ], {
      emissive: new T.Color(0x6a4a00)
    }));
    marker.children[0].castShadow = false;
    marker.visible = false;
    scene.add(marker);
    const ring = new T.Mesh(new T.RingGeometry(1.0, 1.35, 32), new T.MeshBasicMaterial({
      color: 0xffc83d,
      transparent: true,
      opacity: 0.8,
      side: T.DoubleSide
    }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(4.5, 0.12, -2.6);
    ring.visible = false;
    scene.add(ring);
    let markerTarget = null;

    /* ---------- public state ---------- */
    const obstacles = [ // AABB {x0,x1,z0,z1}
      {
        x0: -8.1,
        x1: -5.9,
        z0: -0.6,
        z1: 3.8
      }, // sofa
      {
        x0: -1.6,
        x1: 1.9,
        z0: -5.9,
        z1: -4.4
      }, // altar
      {
        x0: 2.2,
        x1: 6.8,
        z0: -6.0,
        z1: -3.75
      }, // desk
      {
        x0: -5.4,
        x1: -3.0,
        z0: 2.2,
        z1: 3.8
      } // coffee table
    ];
    const circles = [{
      x: -5.9,
      z: -4.2,
      r: 1.0
    }, {
      x: 7.0,
      z: -0.4,
      r: 0.85
    }];
    W.obstacles = obstacles;
    W.circles = circles;
    W.bounds = {
      x0: -7.5,
      x1: 7.6,
      z0: -5.5,
      z1: 5.6
    };
    W.binPos = BIN_POS;
    W.pcZone = {
      x0: 3.2,
      x1: 5.8,
      z0: -3.75,
      z1: -1.9
    };
    W.player = {
      x: 0,
      z: 3.8,
      ang: Math.PI,
      speed: 0
    };
    W.binFace = 0.5;
    W.binWave = false;
    W.setScreen = function(s) {
      screenState = s;
      screen.userData.ct.draw(screen.userData.ct.ctx, 1024, 640);
      screen.userData.ct.tex.needsUpdate = true;
    };
    W.refreshScreen = function() {
      W.setScreen(screenState);
    };
    W.setMarker = function(t) {
      markerTarget = t;
      marker.visible = !!t;
      ring.visible = (t === 'pc');
    };
    W.setZoom = function(v) {
      zoomGoal = v;
    };
    W.setMode = function(m) {
      W.mode = m;
      if (m === 'play') {
        introT = 0;
      }
    };
    W.setPlayerVisible = function(v) {
      player.visible = v;
    };

    /* ---------- camera ---------- */
    let zoomGoal = 0,
      introT = 0,
      time = 0,
      focus = {
        x: 0,
        z: 2
      };
    const OFF = {
      x: 3.6,
      y: 9.4,
      z: 9.6
    };
    let aspect = 1;

    function viewScale() {
      return aspect < 1.15 ? 1 + (1.15 - aspect) * 1.15 : 1;
    }
    const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    function camPose() {
      const a = 0.5 + 0.5 * Math.sin(time * 0.18);
      const orbit = {
        px: Math.sin(a * 1.0 + 0.1) * 17 * viewScale(),
        py: 11.5 * viewScale(),
        pz: Math.cos(a * 1.0 + 0.1) * 17 * viewScale(),
        lx: 0,
        ly: 1.6,
        lz: 0
      };
      const s = viewScale();
      const fol = {
        px: focus.x + OFF.x * s,
        py: OFF.y * s,
        pz: focus.z + OFF.z * s,
        lx: focus.x,
        ly: 1.2,
        lz: focus.z
      };
      const k = ease(Math.min(1, introT));
      const base = W.mode === 'title' ? orbit : {
        px: orbit.px + (fol.px - orbit.px) * k,
        py: orbit.py + (fol.py - orbit.py) * k,
        pz: orbit.pz + (fol.pz - orbit.pz) * k,
        lx: orbit.lx + (fol.lx - orbit.lx) * k,
        ly: orbit.ly + (fol.ly - orbit.ly) * k,
        lz: orbit.lz + (fol.lz - orbit.lz) * k
      };
      const tf = Math.tan(FOV * Math.PI / 360);
      const dist = Math.max((SCR_H / 2) / tf, (SCR_W / 2) / (tf * aspect)) * 1.1;
      const mon = {
        px: DESK_X,
        py: SCR_Y,
        pz: SCREEN_FACE_Z + dist,
        lx: DESK_X,
        ly: SCR_Y,
        lz: SCREEN_FACE_Z
      };
      const z = ease(W.zoomT);
      return {
        px: base.px + (mon.px - base.px) * z,
        py: base.py + (mon.py - base.py) * z,
        pz: base.pz + (mon.pz - base.pz) * z,
        lx: base.lx + (mon.lx - base.lx) * z,
        ly: base.ly + (mon.ly - base.ly) * z,
        lz: base.lz + (mon.lz - base.lz) * z
      };
    }

    /* ---------- update / render ---------- */
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    W.update = function(dt) {
      if (!reduced.matches) time += dt;
      else { introT = 1; W.zoomT = zoomGoal; }
      if (W.mode === 'play') introT = Math.min(1, introT + dt / 1.4);
      const dz = zoomGoal - W.zoomT;
      W.zoomT += Math.sign(dz) * Math.min(Math.abs(dz), dt / 1.1);
      const p = W.player;
      player.position.x = p.x;
      player.position.z = p.z;
      player.rotation.y = p.ang;
      animChar(player, time, p.speed / 5, false);
      bin.rotation.y = W.binFace;
      animChar(bin, time + 1.3, 0, W.binWave);
      const k = 1 - Math.pow(0.002, dt);
      focus.x += (p.x * 0.75 - focus.x) * k;
      focus.z += (p.z * 0.8 - focus.z) * k;
      const c = camPose();
      camera.position.set(c.px, c.py, c.pz);
      camera.lookAt(c.lx, c.ly, c.lz);
      lanterns.forEach(l => {
        l.rotation.z = Math.sin(time * 1.3 + l.userData.ph) * 0.07;
      });
      clouds.forEach(o => {
        o.m.position.x += o.v * dt;
        if (o.m.position.x > 38) o.m.position.x = -38;
      });
      if (markerTarget) {
        const bob = Math.sin(time * 3.2) * 0.25;
        if (markerTarget === 'bin') marker.position.set(BIN_POS.x, 3.9 + bob, BIN_POS.z);
        else marker.position.set(DESK_X, 5.0 + bob, DESK_Z + 1.0);
        marker.rotation.y = time * 1.6;
        ring.material.opacity = 0.45 + 0.35 * Math.sin(time * 4);
        ring.scale.setScalar(1 + 0.06 * Math.sin(time * 4));
      }

    };
    W.render = function() {
      renderer.render(scene, camera);
    };
    W.resize = function() {
      const w = window.innerWidth,
        h = window.innerHeight;
      aspect = w / h;
      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', W.resize);
    W.resize();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
      redraws.forEach(ct => {
        ct.draw(ct.ctx, ct.w, ct.h);
        ct.tex.needsUpdate = true;
      });
    });
    W.ready = true;
    return W;
  }
})();
