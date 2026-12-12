// 첫 화면 일정 안내 팝업 — 12/11(금)까지는 Zoom 안내, 12/12(토)부터는 대면·캠퍼스 실습 사용법이 먼저 열린다.
// ▼ 정해지면 여기만 바꾸면 된다
const ZOOM_URL = '';                                   // 11일 Zoom 링크(비어 있으면 「곧 안내」로 보임)
const ZOOM_INFO = '';                                  // 예: '회의 ID 123 456 7890 · 암호 1212'
const PLACE_12 = '조만식기념관 3층 12327호';                                   // 12일 모이는 곳(비어 있으면 「추후 안내」)
const PRACTICE_URL = 'https://ssu-character-hunt.vercel.app';
const SCHEDULE_URL = 'https://ssu-schedule-2026.vercel.app';

const day1Rows = [
  ['19:00 ~ 19:30', '오프닝', 'host'], ['19:30 ~ 19:55', '사례발표 ①', 'talk'], ['19:55 ~ 20:20', '사례발표 ②', 'talk'],
  ['20:20 ~ 20:30', '질문 · 정리', ''], ['20:30 ~ 20:40', '쉬는 시간', ''], ['20:40 ~ 21:05', '사례발표 ③', 'talk'],
  ['21:05 ~ 21:30', '사례발표 ④', 'talk'], ['21:30 ~ 21:35', '질문', ''], ['21:35 ~ 22:00', '마무리', 'host'],
];
const day2Rows = [
  ['13:00 ~ 13:40', '디지털역량 강의 · 체험', 'host'], ['13:40 ~ 15:00', '사례발표 ⑤ ~ ⑧ (1인 20분)', 'talk'],
  ['15:00 ~ 17:00', '캠퍼스 실습 (2시간 자유 실습)', 'field'], ['17:00 ~ 18:00', '마무리 정리', 'host'],
];

const table = rows => `<ol class="nt-tl">${rows.map(([t, w, c]) => `<li class="${c}"><span>${t}</span><b>${w}</b></li>`).join('')}</ol>`;
const place12 = PLACE_12 ? `📍 ${PLACE_12}` : '📍 조만식기념관(예정) · 강의실은 정해지면 안내드릴게요.';
const zoomBtn = ZOOM_URL
  ? `<a class="nt-btn zoom" href="${ZOOM_URL}" target="_blank" rel="noopener">🎥 Zoom 들어가기</a>${ZOOM_INFO ? `<p class="nt-small">${ZOOM_INFO}</p>` : ''}`
  : '<span class="nt-btn zoom off">🎥 Zoom 링크는 곧 올라와요</span>';

const day1 = `
  <p class="nt-kicker">12월 11일 (금) 19:00 ~ 22:00 · Zoom 비대면</p>
  <h2>오늘 저녁 Zoom으로 만나요</h2>
  ${zoomBtn}
  ${table(day1Rows)}
  <div class="nt-next">
    <b>12월 12일 (토) 13:00 ~ 18:00 · 대면</b>
    <p>${place12}</p>
    <p class="nt-small">디지털역량 강의 · 사례발표 4명 · 캠퍼스 실습 2시간 · 마무리 정리</p>
  </div>`;

const day2 = `
  <p class="nt-kicker">12월 12일 (토) 13:00 ~ 18:00 · 숭실대학교 대면</p>
  <h2>오늘은 캠퍼스에서 만나요</h2>
  <p class="nt-place">${place12}</p>
  ${table(day2Rows)}
  <h3>📱 캠퍼스 실습 사용법 (15:00 ~ 17:00)</h3>
  <ol class="nt-steps">
    <li><b>아래 「캠퍼스 실습 시작」을 눌러요.</b> 홈 화면에 추가하면 앱처럼 쓸 수 있어요.</li>
    <li class="key"><b>학번과 이름을 꼭 정확히 넣어요.</b> 실습 시간이 학번·이름으로 기록돼요.</li>
    <li><b>「실습 시작」을 누르면 시간이 재져요.</b> 30분마다 「30분 지났어요」 알림이 떠요.</li>
    <li><b>지도를 보고 나의 2시간 계획을 세워요.</b> 식사·차 마시기도 괜찮아요.</li>
    <li><b>미션을 골라서 해요.</b> 🎬 영상 · ❓ 질문 · 🎙 짝 토론 · 👥 토론방 · 🏫 숭실대 찾기 · 📸 사진 전시회 · ✈️ 1년 뒤 다짐</li>
    <li><b>꼭 해 보세요:</b> 생각 나누기 1개(혼자 생각 / 짝 토론 / 토론방 중) · 숭실대 찾기 「최고의 한 컷」 · 사진 전시회 1장 · 1년 뒤 다짐. 증명서는 <b>실습 96분 + 교실 QR</b>이면 나와요.</li>
    <li><b>💬 토론 쉼터에서 발문을 놓고 생각을 나눠요.</b> 글 · 녹음 · 사진 모두 돼요. 카페에서 함께 들어가도 돼요.</li>
    <li class="key"><b>17:00까지 교실로 돌아와 QR을 찍어요.</b> 96분(80%) 이상이면 <b>실습 인정 패스 증명서</b>가 나와요.</li>
  </ol>
  <p class="nt-note">📌 토론과 미션에서 나눈 이야기는 17:00 마무리 정리 시간에 함께 정리합니다.</p>
  <a class="nt-btn" href="${PRACTICE_URL}" target="_blank" rel="noopener">🎓 캠퍼스 실습 시작</a>`;

function seoulDate() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  return p; // 2026-12-11
}

function showNotice(which) {
  let box = document.getElementById('notice');
  if (!box) {
    box = document.createElement('div');
    box.id = 'notice';
    box.innerHTML = `
      <div class="nt-card" role="dialog" aria-modal="true" aria-label="일정 안내">
        <button class="nt-close" aria-label="닫기">×</button>
        <img class="nt-logo" src="https://ssu-schedule-2026.vercel.app/img/ssu-logo.png" alt="숭실대학교">
        <div class="nt-tabs"><button data-d="1">12/11 (금) Zoom</button><button data-d="2">12/12 (토) 대면·실습</button></div>
        <div class="nt-body"></div>
        <div class="nt-foot">
          <label><input type="checkbox" id="ntToday"> 오늘 하루 그만 보기</label>
          <a href="${SCHEDULE_URL}" target="_blank" rel="noopener">전체 일정표 보기 →</a>
        </div>
      </div>`;
    document.body.appendChild(box);
    const close = () => {
      if (box.querySelector('#ntToday').checked) { try { localStorage.setItem('ssu-notice-hide', seoulDate()); } catch {} }
      box.classList.remove('on');
    };
    box.querySelector('.nt-close').onclick = close;
    box.addEventListener('click', e => { if (e.target === box) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('on')) close(); });
    box.querySelectorAll('.nt-tabs button').forEach(b => { b.onclick = () => show(b.dataset.d); });
  }
  function show(d) {
    box.querySelector('.nt-body').innerHTML = d === '1' ? day1 : day2;
    box.querySelectorAll('.nt-tabs button').forEach(b => b.classList.toggle('on', b.dataset.d === d));
    box.querySelector('.nt-body').scrollTop = 0;
  }
  show(which);
  box.classList.add('on');
}

const today = seoulDate();
const which = today >= '2026-12-12' ? '2' : '1';
window.openNotice = () => showNotice(which);
let hidden = '';
try { hidden = localStorage.getItem('ssu-notice-hide'); } catch {}
if (hidden !== today && !location.hash.includes('classroom') && !location.hash.includes('pledge')) setTimeout(() => showNotice(which), 400);
