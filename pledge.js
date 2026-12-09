// ✈️ 1년 뒤 나의 다짐 전시 — 12/12 워크숍 마무리에 쓴 다짐을 종이비행기로 캠퍼스 위에 날린다.
// 다짐 글은 실습 앱(ssu-character-hunt)이 Supabase에 저장한 것을 읽기만 한다(절대 쓰지 않음).
// 주소에 ?demo=1 을 붙이면 예시 다짐 8개로 미리 볼 수 있다.
const SB_URL = 'https://pgywpdodatjfpivxmymn.supabase.co';
const SB_KEY = 'sb_publishable_FeO3LdfFBB6KEwblcZPa2w_sW9dVuUg';
const REFRESH_MS = 15000;
const AUTO_MS = 9000;          // 자동 펼쳐 보기: 한 다짐을 보여 주는 시간
const MAX_PLANES = 60;
const PLANE_SIZE = 3.2;      // 종이비행기 크기(큰 화면에서도 잘 보이게 실제보다 크게)
// 실습 앱에서 고르는 비행기 색과 같은 목록(ssu-character-hunt lib/content.js PLANE_COLORS)
const PASTEL = ['#ffffff', '#ffc9d2', '#ffe08a', '#bfe8b8', '#b9d8ff', '#d9c6ff', '#ffcfa8', '#b5ece6', '#ff8fa3', '#7fb8ff'];
const okColor = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
// 고를 수 있는 종이비행기 그림 4종(실습 앱 lib/content.js PLANES와 같은 순서, 원장님 그림 12-09)
const PLANE_IDS = ['p1', 'p2', 'p3', 'p4'];
const PLANE_TINT = { p1: '#ffd84a', p2: '#ff9fb5', p3: '#8cc4f0', p4: '#f3e3c3' };   // 이름표 점·카드 색
const NOSE = Math.atan2(-0.3, -1);   // 그림 속 비행기 코 방향(왼쪽 조금 아래)
const okPlane = v => PLANE_IDS.includes(v);

const DEMO = [
  ['예시 선생님1', '아이 한 명 한 명의 이야기를 더 오래 들어 주는 교사가 될래요.'],
  ['예시 선생님2', '1년 뒤에는 AI 도구를 자신 있게 써서 아이들 관찰 기록을 더 따뜻하게 남기고 싶어요.'],
  ['예시 선생님3', '바쁘다는 말 대신 "같이 해 볼까?"를 더 자주 말하는 선생님이 되겠습니다.'],
  ['예시 선생님4', '놀이 속에서 아이들이 스스로 답을 찾을 때까지 기다려 주는 힘을 기를게요.'],
  ['예시 선생님5', '우리 반 부모님들과 매달 한 번은 아이의 작은 성장을 꼭 나누겠습니다.'],
  ['예시 선생님6', '나를 먼저 돌보는 교사가 되어서, 내년 이맘때도 웃으며 아이들을 맞이하고 싶어요.'],
  ['예시 선생님7', '디지털 놀이를 겁내지 않고, 아이들과 함께 배우는 어른이 될래요.'],
  ['예시 선생님8', '오늘 배운 것 중 하나라도 꼭 교실에서 해 보고, 1년 뒤 그 이야기를 들려드릴게요.'],
];

export function createPledge({ THREE, scene, camera, canvas, cur, isPhone, onClose }) {
  const demo = new URLSearchParams(location.search).has('demo');
  const $ = id => document.getElementById(id);

  /* ───── 화면 글(머리줄·세는 글·카드) ───── */
  const ui = document.createElement('div');
  ui.id = 'pledgeUi';
  ui.innerHTML = `
    <div class="pl-top">
      <button class="pl-back" id="plBack">← 캠퍼스로</button>
      <div class="pl-title"><b>✈️ 1년 뒤 나의 다짐</b><span id="plCount">다짐을 불러오는 중이에요…</span></div>
      <button class="pl-auto" id="plAuto"></button>
    </div>
    <p class="pl-empty" id="plEmpty" hidden>아직 날아온 다짐이 없어요.<br>다짐을 쓰면 이곳으로 종이비행기가 날아와요 ✈️</p>
    <p class="pl-hint" id="plHint">비행기를 누르면 다짐을 크게 볼 수 있어요<span class="pc-only"> · 끌어서 둘러보기</span></p>
    <div class="pl-toast" id="plToast"></div>
    <aside class="pl-card" id="plCard" aria-hidden="true">
      <button class="pl-x" id="plX" aria-label="닫기">×</button>
      <p class="pl-kicker">✈️ 1년 뒤 나의 다짐</p>
      <h2 id="plName"></h2>
      <p class="pl-text" id="plText"></p>
      <img class="pl-img" id="plImg" alt="손그림" hidden>
      <div class="pl-nav"><button id="plPrev">‹ 앞 다짐</button><button id="plNext">다음 다짐 ›</button></div>
    </aside>`;
  document.body.appendChild(ui);

  /* ───── 종이비행기 모양(모두 같은 모양을 함께 씀) ───── */
  // 접은 종이비행기: 날개마다 접힌 선(안쪽 판·바깥 판) + 아래로 접힌 몸통 두 장(12-09 종이 질감으로 다시 만듦)
  const planeGeo = new THREE.BufferGeometry();
  {
    const N = [0, 0.02, 1.75];                                 // 코
    const T = [0, 0.0, -1.2];                                  // 꼬리 가운데(접힌 선)
    const Li = [-0.42, 0.06, -1.24], Ri = [0.42, 0.06, -1.24]; // 날개 접힌 선
    const L = [-1.2, 0.3, -1.3], R = [1.2, 0.3, -1.3];         // 날개 끝(살짝 위로 = 상반각)
    const KL = [-0.07, -0.46, -1.12], KR = [0.07, -0.46, -1.12]; // 아래 몸통
    const tri = [
      N, Li, T,  N, L, Li,      // 왼날개 안쪽 · 바깥
      N, T, Ri,  N, Ri, R,      // 오른날개 안쪽 · 바깥
      N, T, KL,  N, KR, T,      // 몸통 두 장
    ];
    const pos = tri.flat();
    const uv = [];
    for (let k = 0; k < pos.length; k += 3) uv.push((pos[k] + 1.25) / 2.5, (pos[k + 2] + 1.35) / 3.15);
    planeGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    planeGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    planeGeo.computeVertexNormals();
  }
  // 종이 질감: 결(섬유)·얼룩·접힌 자국을 그린 그림(색은 곱해져 입혀진다)
  const paperTex = (() => {
    const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const g = cv.getContext('2d');
    g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, S, S);
    const img = g.getImageData(0, 0, S, S), d = img.data;
    for (let k = 0; k < d.length; k += 4) { const n = (Math.random() - 0.5) * 16; d[k] += n; d[k + 1] += n; d[k + 2] += n - 1; }
    g.putImageData(img, 0, 0);
    for (let k = 0; k < 260; k++) {           // 종이 섬유
      g.strokeStyle = `rgba(${Math.random() < 0.5 ? '120,105,80' : '255,255,255'},${0.05 + Math.random() * 0.07})`;
      g.lineWidth = 0.6 + Math.random();
      const x = Math.random() * S, y = Math.random() * S, a = Math.random() * Math.PI, l = 6 + Math.random() * 18;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    for (let k = 0; k < 14; k++) {            // 옅은 얼룩
      const x = Math.random() * S, y = Math.random() * S, r = 30 + Math.random() * 80;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(150,130,95,.06)'); gr.addColorStop(1, 'rgba(150,130,95,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // 접힌 자국: 가운데 선, 날개 접힌 선(코→꼬리)
    const u = x => (x + 1.25) / 2.5 * S, v = z => S - (z + 1.35) / 3.15 * S;
    const crease = (x1, z1, x2, z2, w) => {
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(95,80,55,.28)'; g.lineWidth = w; g.beginPath(); g.moveTo(u(x1), v(z1)); g.lineTo(u(x2), v(z2)); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = w * 0.45; g.beginPath(); g.moveTo(u(x1) + w * 0.7, v(z1)); g.lineTo(u(x2) + w * 0.7, v(z2)); g.stroke();
    };
    crease(0, 1.75, 0, -1.2, 4);
    crease(0, 1.75, -0.42, -1.24, 3); crease(0, 1.75, 0.42, -1.24, 3);
    crease(0, 1.0, -0.2, -1.22, 1.5); crease(0, 1.0, 0.2, -1.22, 1.5);   // 처음 접었다 편 옅은 자국
    // 가장자리 살짝 어둡게(종이 두께감)
    const eg = g.createRadialGradient(S / 2, S / 2, S * 0.3, S / 2, S / 2, S * 0.75); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(90,70,40,.12)');
    g.fillStyle = eg; g.fillRect(0, 0, S, S);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  })();
  // 종이비행기 그림(원본·좌우 뒤집은 것): 날아가는 방향에 맞춰 돌려 붙인다
  const planeTex = {};
  {
    const loader = new THREE.TextureLoader();
    for (const id of PLANE_IDS) {
      const t = loader.load(`planes/${id}.png`, tx => {
        const img = tx.image, cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
        const g = cv.getContext('2d'); g.translate(img.width, 0); g.scale(-1, 1); g.drawImage(img, 0, 0);
        const m = new THREE.CanvasTexture(cv); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4;
        planeTex[id].flip = m; planeTex[id].aspect = img.height / img.width;
        for (const pl of planes) if (pl.plane === id) pl.sprite.scale.set(SPRITE_W, SPRITE_W * planeTex[id].aspect, 1);
      });
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      planeTex[id] = { tex: t, flip: null, aspect: 0.72 };
    }
  }
  const SPRITE_W = 3.0;           // 비행기 메시 크기(PLANE_SIZE)에 곱해진다
  const hiddenMat = new THREE.MeshBasicMaterial({ visible: false });
  const _a = new THREE.Vector3(), _b = new THREE.Vector3();
  const matCache = new Map();
  const planeMat = c => {
    if (!matCache.has(c)) matCache.set(c, new THREE.MeshStandardMaterial({ color: c, map: paperTex, roughness: 0.92, metalness: 0, side: THREE.DoubleSide, flatShading: true, emissive: c, emissiveMap: paperTex, emissiveIntensity: 0.22 }));
    return matCache.get(c);
  };
  const edgeGeo = new THREE.EdgesGeometry(planeGeo, 1);
  const edgeMat = new THREE.LineBasicMaterial({ color: '#6f6350', transparent: true, opacity: 0.55 });
  const hitGeo = new THREE.SphereGeometry(2.2, 8, 6);
  const hitMat = new THREE.MeshBasicMaterial();
  const TRAIL = 26;
  const trailMat = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false });

  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  const planes = [];            // { id, name, text, drawing, mesh, label, trail, card, path, t, ... }
  const byId = new Map();
  const hitables = [];
  let colorNo = 0;

  const rnd = (a, b) => a + Math.random() * (b - a);
  function makePath(i) {
    // 캠퍼스(x -70~74, z -50~45) 위를 8자·고리 모양으로 돈다
    return {
      cx: rnd(-35, 35), cz: rnd(-22, 18),
      ax: rnd(18, 42), az: rnd(12, 26),
      w: rnd(0.08, 0.14) * (Math.random() < 0.5 ? -1 : 1),
      kind: i % 3,               // 0: 8자, 1: 둥근 고리, 2: 길쭉한 8자
      p: rnd(0, Math.PI * 2),
      h: rnd(22, 40), hb: rnd(1.5, 4),
    };
  }
  function pathAt(P, t, out) {
    const a = P.w * t + P.p;
    const x = P.cx + P.ax * Math.sin(a);
    const z = P.kind === 1 ? P.cz + P.az * Math.cos(a) : P.cz + P.az * Math.sin(2 * a) * (P.kind === 2 ? 0.6 : 1);
    return out.set(x, P.h + P.hb * Math.sin(a * 0.5 + 1), z);
  }

  /* 이름표: 이름 + 다짐 앞부분 */
  const short = (s, n) => { const a = [...String(s).replace(/\s+/g, ' ').trim()]; return a.length > n ? a.slice(0, n).join('') + '…' : a.join(''); };
  function labelTex(pl) {   // 이름만 담은 작은 이름표(40명이 함께 날아도 어수선하지 않게, 12-09)
    const cv = document.createElement('canvas'); cv.width = 400; cv.height = 96;
    const g = cv.getContext('2d');
    g.font = '800 44px "Pretendard Variable", sans-serif';
    const name = short(pl.name, 8), tw = Math.min(310, g.measureText(name).width);
    const w = tw + 92, x0 = (400 - w) / 2;
    g.fillStyle = 'rgba(255,253,248,.92)'; g.strokeStyle = 'rgba(42,38,32,.55)'; g.lineWidth = 3;
    g.beginPath(); g.roundRect(x0 + 2, 4, w - 4, 88, 44); g.fill(); g.stroke();
    g.fillStyle = pl.tint; g.strokeStyle = 'rgba(42,38,32,.6)'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(x0 + 40, 48, 15, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#2a2620'; g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillText(name, x0 + 66, 50, 310);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }

  /* 손그림: 흰 테두리 종이 카드로 비행기 뒤를 따라 둥실 */
  function drawingCard(pl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!byId.has(pl.id)) return;
      const cv = document.createElement('canvas'); cv.width = 300; cv.height = 330;
      const g = cv.getContext('2d');
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(0, 0, 300, 330, 18); g.fill();
      g.fillStyle = '#f6f3ec'; g.fillRect(18, 18, 264, 264);
      const s = Math.min(264 / img.width, 264 / img.height), w = img.width * s, h = img.height * s;
      try { g.drawImage(img, 18 + (264 - w) / 2, 18 + (264 - h) / 2, w, h); } catch { return; }
      g.fillStyle = '#5a5246'; g.font = '700 26px "Pretendard Variable", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(short(pl.name, 10) + '의 그림', 150, 306, 270);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, fog: false, toneMapped: false }));
      sp.scale.set(7, 7.7, 1);
      sp.userData.pid = pl.id;
      pl.card = sp; group.add(sp); hitables.push(sp);
    };
    img.onerror = () => {}; // 그림을 못 불러와도 비행기는 그대로 난다
    img.src = pl.drawing;
  }

  function addPlane(d, launchDelay) {
    const i = planes.length;
    const plane = okPlane(d.plane) ? d.plane : PLANE_IDS[colorNo++ % PLANE_IDS.length];
    const tint = PLANE_TINT[plane];
    const pl = { ...d, plane, tint, path: makePath(i), t: rnd(0, 60), paused: false, born: performance.now() + launchDelay * 1000, launch: 0 };
    pl.mesh = new THREE.Mesh(planeGeo, hiddenMat);   // 위치·크기만 맡고, 보이는 건 그림 비행기
    pl.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: planeTex[plane].tex, transparent: true, alphaTest: 0.05, fog: false, toneMapped: false }));
    pl.sprite.scale.set(SPRITE_W, SPRITE_W * planeTex[plane].aspect, 1);
    pl.mesh.add(pl.sprite);
    pl.mesh.scale.setScalar(PLANE_SIZE);
    pl.mesh.castShadow = true;
    const hit = new THREE.Mesh(hitGeo, hitMat); hit.visible = false; hit.userData.pid = d.id;
    pl.mesh.add(hit); hitables.push(hit); pl.hit = hit;
    pl.label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(pl), depthTest: false, transparent: true, sizeAttenuation: false, fog: false, toneMapped: false }));
    pl.label.renderOrder = 5; pl.label.center.set(0.5, -0.15); // 이름표는 비행기 위쪽에(비행기를 가리지 않게) pl.label.userData.pid = d.id; hitables.push(pl.label);
    pl.trailPos = new Float32Array(TRAIL * 3);
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(pl.trailPos, 3));
    pl.trail = new THREE.Line(tg, trailMat); pl.trail.frustumCulled = false; pl.trailInit = false;
    // 땅에서 떠오르는 시작 자리
    pl.ground = new THREE.Vector3(rnd(-50, 50), 0.5, rnd(-35, 30));
    group.add(pl.mesh, pl.label, pl.trail);
    pl.mesh.visible = pl.label.visible = pl.trail.visible = false;
    // 그림 카드는 쓰지 않음 — 글 다짐만 비행기로 날린다(원장님 12-08)
    planes.push(pl); byId.set(pl.id, pl);
    sizeLabels();
    return pl;
  }
  function removePlane(pl) {
    group.remove(pl.mesh, pl.label, pl.trail); if (pl.card) group.remove(pl.card);
    pl.label.material.map?.dispose(); pl.label.material.dispose(); pl.trail.geometry.dispose(); pl.sprite.material.dispose();
    if (pl.card) { pl.card.material.map?.dispose(); pl.card.material.dispose(); }
    for (const o of [pl.hit, pl.label, pl.card]) { const k = hitables.indexOf(o); if (k >= 0) hitables.splice(k, 1); }
    planes.splice(planes.indexOf(pl), 1); byId.delete(pl.id);
    if (sel === pl) closeCard();
  }
  function sizeLabels() {
    const s = isPhone() ? 0.13 : 0.085;   // 이름표 크기(화면 비율) — 작게
    for (const pl of planes) pl.label.scale.set(s, s * 0.24, 1);
  }

  /* ───── 다짐 불러오기 ───── */
  function demoRows() {
    const doodle = (kind) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 256;
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 9;
      if (kind === 0) { g.fillStyle = '#ffcf3f'; g.beginPath(); g.arc(128, 128, 50, 0, 7); g.fill(); g.strokeStyle = '#f39a1e'; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 66, 128 + Math.sin(a) * 66); g.lineTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.stroke(); } g.strokeStyle = '#7a4a10'; g.lineWidth = 6; g.beginPath(); g.arc(128, 135, 22, 0.2, Math.PI - 0.2); g.stroke(); }
      if (kind === 1) { g.fillStyle = '#ff7a8a'; g.beginPath(); g.moveTo(128, 205); g.bezierCurveTo(20, 130, 60, 40, 128, 95); g.bezierCurveTo(196, 40, 236, 130, 128, 205); g.fill(); g.strokeStyle = '#2a8a4a'; g.beginPath(); g.moveTo(30, 230); g.lineTo(226, 230); g.stroke(); }
      if (kind === 2) { g.strokeStyle = '#3a78c2'; g.beginPath(); g.moveTo(40, 200); g.lineTo(128, 60); g.lineTo(216, 200); g.closePath(); g.stroke(); g.fillStyle = '#7cc46a'; g.fillRect(70, 150, 116, 56); g.fillStyle = '#ffd25e'; g.beginPath(); g.arc(200, 50, 26, 0, 7); g.fill(); }
      return cv.toDataURL('image/png');
    };
    return DEMO.map(([name, text], k) => ({ id: 'demo-' + k, name, text, drawing: null, plane: PLANE_IDS[k % PLANE_IDS.length] }));
  }
  async function fetchRows() {
    const out = [];
    for (let offset = 0; offset < 20000; offset += 1000) {
      const r = await fetch(`${SB_URL}/rest/v1/suseong_hub_content?select=id,data&id=like.sch-s-*&order=id&limit=1000&offset=${offset}`,
        { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` }, cache: 'no-store' });
      if (!r.ok) throw new Error('load ' + r.status);
      const rows = await r.json();
      for (const row of rows) {
        const d = row.data || {}, p = d.done && d.done.d1;
        if (d.hidden || !p || !p.answer || !String(p.answer).trim()) continue;
        const drawing = typeof p.drawing === 'string' && /^(https:|data:image\/)/.test(p.drawing) ? p.drawing : null;
        out.push({ id: row.id, name: p.hideName ? '익명의 선생님' : (String(d.name || '선생님').trim().slice(0, 20) || '선생님'), text: String(p.answer).trim(), drawing, plane: okPlane(p.plane) ? p.plane : null });
      }
      if (rows.length < 1000) break;
    }
    return out;
  }
  let first = true, demoExtra = false;
  async function refresh() {
    let rows;
    try { rows = demo ? demoRows() : await fetchRows(); }
    catch { if (first) $('plCount').textContent = '다짐을 불러오지 못했어요. 잠시 뒤 다시 해 볼게요.'; return; }
    if (demo && demoExtra) rows.push({ id: 'demo-new', name: '예시 선생님9', text: '내년에는 동료 선생님들과 배운 것을 나누는 작은 모임을 꼭 만들어 볼래요.', drawing: null });
    const seen = new Set();
    let stagger = 0;
    for (const d of rows.slice(0, MAX_PLANES)) {
      seen.add(d.id);
      const pl = byId.get(d.id);
      if (!pl) {
        const np = addPlane(d, first ? stagger++ * 0.35 : 0);
        if (!first) toast(`✈️ ${np.name}의 다짐이 날아올랐어요!`);
      } else if (pl.text !== d.text || pl.name !== d.name || (d.plane && d.plane !== pl.plane)) {
        pl.text = d.text; pl.name = d.name;
        if (d.plane && d.plane !== pl.plane) { pl.plane = d.plane; pl.tint = PLANE_TINT[d.plane]; pl.flipped = null; pl.sprite.scale.set(SPRITE_W, SPRITE_W * planeTex[d.plane].aspect, 1); }
        pl.label.material.map.dispose(); pl.label.material.map = labelTex(pl); pl.label.material.needsUpdate = true;
        if (sel === pl) fillCard(pl);
      }
    }
    for (const pl of [...planes]) if (!seen.has(pl.id)) removePlane(pl);
    first = false;
    updateCount();
  }
  function updateCount() {
    $('plCount').textContent = planes.length ? `✈️ 다짐 ${planes.length}개가 날고 있어요` : '✈️ 다짐을 기다리고 있어요';
    $('plEmpty').hidden = planes.length > 0;
  }
  let toastT;
  function toast(msg) { const el = $('plToast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 3500); }

  /* ───── 카드(다짐 크게 보기) ───── */
  let sel = null, selManual = false;
  function fillCard(pl) {
    $('plName').textContent = pl.name;
    $('plText').textContent = pl.text;
    $('plText').classList.toggle('long', [...pl.text].length > 70);
    const img = $('plImg');
    if (false && pl.drawing) { img.hidden = false; img.onerror = () => { img.hidden = true; }; img.src = pl.drawing; }
    else { img.hidden = true; img.removeAttribute('src'); }
    $('plCard').style.setProperty('--tint', pl.tint === '#ffffff' ? '#cfe6f7' : pl.tint);
  }
  function openCard(pl, manual) {
    if (sel && sel !== pl) sel.paused = false;
    sel = pl; selManual = manual;
    pl.paused = manual; // 직접 누른 비행기는 잠깐 멈춰 서고, 자동일 땐 날아가는 모습을 따라간다
    fillCard(pl);
    $('plCard').classList.add('open'); $('plCard').setAttribute('aria-hidden', 'false');
    $('plHint').classList.add('hide');
  }
  function closeCard() {
    if (sel) sel.paused = false;
    sel = null;
    $('plCard').classList.remove('open'); $('plCard').setAttribute('aria-hidden', 'true');
  }
  function step(dir) {
    if (!planes.length) return;
    const k = sel ? planes.indexOf(sel) : -1;
    openCard(planes[(k + dir + planes.length) % planes.length], !auto);
    autoNext = performance.now() + AUTO_MS;
  }
  $('plX').onclick = () => { closeCard(); };
  $('plPrev').onclick = () => step(-1);
  $('plNext').onclick = () => step(1);

  /* 자동으로 하나씩 펼쳐 보기 */
  let auto = false, autoNext = 0;
  function setAuto(on) {
    auto = on;
    $('plAuto').textContent = on ? '⏸ 자동 펼쳐 보기 멈추기' : '▶ 자동으로 하나씩 펼쳐 보기';
    $('plAuto').classList.toggle('on', on);
    if (on) autoNext = performance.now() + 1500;
    else if (sel && !selManual) closeCard();
  }
  $('plAuto').onclick = () => setAuto(!auto);

  /* ───── 누르기 · 끌어서 돌려 보기 ───── */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null, dragYaw = 0;
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(hitables, false).find(({ object: o }) => o.isSprite ? o.visible : o.parent.visible);
    return h ? byId.get(h.object.userData.pid) : null;
  }
  const onDown = e => { if (!active) return; down = { x: e.clientX, y: e.clientY, yaw: dragYaw, moved: false }; };
  const onMove = e => {
    if (!active) return;
    if (down) {
      const dx = e.clientX - down.x;
      if (Math.abs(dx) > 6) down.moved = true;
      dragYaw = down.yaw - dx * 0.005;
    } else if (e.pointerType === 'mouse') canvas.style.cursor = pick(e) ? 'pointer' : '';
  };
  const onUp = e => {
    if (!active || !down) return;
    const moved = down.moved; down = null;
    if (moved) return;
    const pl = pick(e);
    if (pl) { if (auto) setAuto(false); openCard(pl, true); }
    else if (sel) closeCard();
  };
  canvas.addEventListener('pointerdown', onDown);
  addEventListener('pointermove', onMove);
  addEventListener('pointerup', onUp);
  const onKey = e => {
    if (!active) return;
    if (e.key === 'Escape') { sel ? closeCard() : close(); }
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  };
  addEventListener('keydown', onKey);

  /* ───── 열기 · 닫기 ───── */
  let active = false, timer = 0, orbit = 0;
  function open(opts = {}) {
    active = true;
    group.visible = true;
    document.body.classList.add('pledge-on');
    ui.classList.add('on');
    orbit = cur.yaw;
    dragYaw = 0;
    setAuto(!!opts.auto);
    refresh();
    clearInterval(timer);
    timer = setInterval(refresh, REFRESH_MS);
    if (demo) setTimeout(() => { if (active) { demoExtra = true; refresh(); } }, 14000); // 예시: 새 다짐이 날아오는 모습
  }
  function close() {
    if (!active) return;
    active = false;
    clearInterval(timer);
    closeCard(); setAuto(false);
    group.visible = false;
    document.body.classList.remove('pledge-on');
    ui.classList.remove('on');
    canvas.style.cursor = '';
    onClose && onClose();
  }
  $('plBack').onclick = close;

  /* ───── 매 장면 ───── */
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), V = new THREE.Vector3(), want = { t: [0, 0, 0], dist: 150, yaw: 0, pitch: 0.8 };
  function update(dt, now) {
    const T = now / 1000;
    // 자동 펼쳐 보기
    if (auto && planes.length && now > autoNext) {
      const ready = planes.filter(p => p.launch >= 1);
      if (ready.length) {
        const k = sel ? ready.indexOf(sel) : -1;
        openCard(ready[(k + 1) % ready.length], false);
      }
      autoNext = now + AUTO_MS;
    }
    for (const pl of planes) {
      if (now < pl.born) continue;
      if (!pl.paused) pl.t += dt;
      pathAt(pl.path, pl.t, P);
      pathAt(pl.path, pl.t + 0.25, Q);
      // 날아오르기: 땅에서 하늘 길까지 3초
      if (pl.launch < 1) {
        pl.launch = Math.min(1, (now - pl.born) / 3000);
        const e = 1 - Math.pow(1 - pl.launch, 3);
        const lift = Math.sin(pl.launch * Math.PI) * 6;
        P.lerpVectors(pl.ground, P, e); P.y += lift;
        pl.mesh.visible = pl.label.visible = pl.trail.visible = true;
      }
      const m = pl.mesh;
      m.position.copy(P);
      if (pl.paused) { // 멈춘 비행기는 제자리에서 살랑
        m.position.y += Math.sin(T * 2.2) * 0.35;
        m.rotation.z = Math.sin(T * 1.6) * 0.12;
      } else {
        m.lookAt(Q);
        // 도는 쪽으로 기울이기
        const h1 = Math.atan2(Q.x - P.x, Q.z - P.z);
        const h2 = Math.atan2(pathAt(pl.path, pl.t + 0.5, V).x - Q.x, V.z - Q.z);
        let turn = h2 - h1; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        pl.bank = (pl.bank || 0) + (Math.max(-0.7, Math.min(0.7, -turn * 6)) - (pl.bank || 0)) * Math.min(1, dt * 3);
        m.rotateZ(pl.bank);
      }
      // 그림 비행기를 화면에서 날아가는 방향으로 돌리기(오른쪽으로 갈 땐 좌우를 뒤집어 늘 바로 서 있게)
      {
        _a.copy(m.position).project(camera); _b.copy(Q).project(camera);
        const dx = _b.x - _a.x, dy = (_b.y - _a.y) * (innerHeight / innerWidth);
        if (Math.abs(dx) + Math.abs(dy) > 1e-5 && !pl.paused) {
          const right = dx > 0;
          const pt = planeTex[pl.plane];
          if (pl.flipped !== right && (!right || pt.flip)) { pl.flipped = right; pl.sprite.material.map = right ? pt.flip : pt.tex; pl.sprite.material.needsUpdate = true; }
          const nose = pl.flipped ? Math.PI - NOSE : NOSE;
          let want = Math.atan2(dy, dx) - nose; want = Math.atan2(Math.sin(want), Math.cos(want));
          want = Math.max(-0.75, Math.min(0.75, want));
          pl.rot = pl.rot == null ? want : pl.rot + Math.atan2(Math.sin(want - pl.rot), Math.cos(want - pl.rot)) * Math.min(1, dt * 4);
        }
        pl.sprite.material.rotation = (pl.rot || 0) + (pl.paused ? Math.sin(T * 1.6) * 0.1 : 0);
      }
      const big = sel === pl ? 1.35 : 1;
      m.scale.setScalar(m.scale.x + (PLANE_SIZE * big - m.scale.x) * Math.min(1, dt * 5));
      pl.label.position.set(m.position.x, m.position.y + 2.2, m.position.z);
      // 꼬리 선
      const a = pl.trailPos;
      if (!pl.trailInit) { for (let k = 0; k < TRAIL; k++) a.set([P.x, P.y, P.z], k * 3); pl.trailInit = true; }
      if (!pl.paused) { a.copyWithin(3, 0, (TRAIL - 1) * 3); a[0] = m.position.x; a[1] = m.position.y; a[2] = m.position.z; pl.trail.geometry.attributes.position.needsUpdate = true; }
      // 손그림 카드: 비행기 조금 뒤에서 둥실
      if (pl.card) {
        pathAt(pl.path, pl.t - 2.2, V);
        if (pl.launch < 1) V.lerpVectors(pl.ground, V, pl.launch);
        pl.card.position.set(V.x, V.y + 4.5 + Math.sin(T * 0.9 + pl.path.p) * 0.8, V.z);
        pl.card.material.rotation = Math.sin(T * 0.7 + pl.path.p) * 0.08;
        pl.card.visible = pl.launch > 0.3 && sel !== pl; // 고른 다짐의 그림은 카드 안에 크게 나오니 하늘에선 잠시 숨김
      }
    }

    // 카메라: 높이서 천천히 빙 돌고, 고른 비행기가 있으면 따라간다
    const phone = isPhone();
    orbit += dt * 0.035;
    if (sel && sel.launch > 0.2) {
      want.t[0] = sel.mesh.position.x; want.t[1] = sel.mesh.position.y; want.t[2] = sel.mesh.position.z;
      want.dist = phone ? 44 : 34; want.pitch = 0.32;
      want.yaw = orbit * 1.5 + dragYaw;
      if (!phone) { // 넓은 화면은 오른쪽에 카드가 있으니 비행기를 왼쪽에 둔다
        const off = want.dist * 0.3;
        want.t[0] += Math.cos(want.yaw) * off; want.t[2] -= Math.sin(want.yaw) * off;
      } else want.t[1] -= want.dist * 0.14; // 휴대폰은 아래에 카드가 있으니 비행기를 위로
    } else {
      want.t[0] = 0; want.t[1] = 10; want.t[2] = -4;
      want.dist = phone ? 190 : 150; want.pitch = phone ? 0.78 : 0.62;
      want.yaw = orbit + dragYaw;
    }
    const k = 1 - Math.exp(-dt * (sel ? 2.4 : 1.4));
    for (let j = 0; j < 3; j++) cur.t[j] += (want.t[j] - cur.t[j]) * k;
    cur.dist += (want.dist - cur.dist) * k;
    let dy = want.yaw - cur.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    cur.yaw += dy * k;
    cur.pitch += (want.pitch - cur.pitch) * k;
    const cp = Math.cos(cur.pitch);
    camera.position.set(cur.t[0] + Math.sin(cur.yaw) * cp * cur.dist, cur.t[1] + Math.sin(cur.pitch) * cur.dist, cur.t[2] + Math.cos(cur.yaw) * cp * cur.dist);
    camera.lookAt(cur.t[0], cur.t[1], cur.t[2]);
  }

  return { open, close, update, resize: sizeLabels, get active() { return active; } };
}
