// DOM heads-up display. Writes only when a value changes.
const $ = (id) => document.getElementById(id);
const fmt = (n) => Math.round(n).toLocaleString('ko-KR');

// Display text only. Original trick names stay unchanged for scoring and stats.
const ko = new Map(Object.entries({
  'Skis': '스키', 'Snowboard': '스노보드', 'Sound off': '소리 꺼짐', 'Sound on': '소리 켜짐',
  'Powder Bowl': '파우더 분지', 'Pine Glades': '소나무 숲', 'Broken Cliffs': '깎아지른 절벽',
  'Ice Chute': '얼음 협곡', 'Backcountry Lifts': '산악 리프트',
  'Stomped': '깔끔한 착지', 'Speed boost': '속도 증가', 'Cleared the ridge': '능선 돌파',
  'Avalanche loses ground': '눈사태와 거리가 벌어졌어요', 'Tree shave': '나무 아슬아슬!', 'Close shave': '가까스로 회피',
  'Wipeout': '넘어졌어요!', 'Back on your feet': '다시 일어섰어요', 'Snowmobile': '스노모빌',
  'Crossing the run': '활강로를 가로질러요', 'Coming up at you': '맞은편에서 올라와요', 'Rival on your shoulder': '옆에서 따라와요',
  'Sled dodge': '스노모빌 회피', 'Over the snowmobile': '스노모빌 뛰어넘기', 'Bigfoot': '빅풋', 'Do not stop': '멈추지 마세요',
  'Over Bigfoot': '빅풋 뛰어넘기', 'Caught': '붙잡혔어요!', 'He is hungry': '빅풋이 배고픈가 봐요',
  'Juked Bigfoot': '빅풋을 속여 따돌렸어요', 'Outran Bigfoot': '빅풋을 따돌렸어요',
  'Avalanche': '눈사태', 'Tuck and run': '몸을 낮추고 속도를 내세요',
  'Airborne over the avalanche': '눈사태 위로 점프', 'Avalanche outrun': '눈사태 따돌리기',
  'Skis on': '스키 장착', 'Strapped in': '스노보드 장착', 'Quick edges, fast tuck': '빠른 에지 전환, 웅크려 가속',
  'Deep carves, big pop': '깊은 카빙, 큰 점프', 'Drop in': '출발',
  'Clipped the kicker': '점프대에 걸렸어요', 'Under-rotated: nose first': '회전이 모자라 앞쪽부터 닿았어요',
  'Landed on your back': '등부터 떨어졌어요', 'Still inverted': '몸이 거꾸로 된 채로 떨어졌어요',
  'Landed sideways': '옆으로 착지했어요', 'Landed too flat': '너무 평평하게 착지했어요', 'Lost the rail': '레일에서 균형을 잃었어요',
  'Hugged a pine': '소나무에 부딪쳤어요', 'Met a dead tree': '고사목에 부딪쳤어요', 'Kissed a boulder': '바위에 부딪쳤어요',
  'Nobody home': '산장에 부딪쳤어요', 'Lift tower, padded': '리프트 기둥에 부딪쳤어요',
  'Bigfoot spat you out': '빅풋이 뱉어냈어요', 'Run over by a snowmobile': '스노모빌에 치였어요',
  'Swallowed by the avalanche': '눈사태에 파묻혔어요',
}));
const terms = new Map(Object.entries({
  'Double cork': '더블 코크', 'Rail slide': '레일 슬라이드', 'Tail grab': '테일 그랩', 'Mute grab': '뮤트 그랩',
  'Safety grab': '세이프티 그랩', 'Japan air': '재팬 에어', 'Spread eagle': '스프레드 이글',
  'Cliff drop': '절벽 점프', 'Huge air': '대형 점프', 'Frontflip': '앞 공중제비', 'Backflip': '뒤 공중제비',
  'Boardslide': '보드슬라이드', 'Stalefish': '스테일피시', 'Frontside': '프론트사이드', 'Backside': '백사이드',
  'Flatspin': '플랫스핀', 'Switch': '스위치', 'Triple': '트리플', 'Double': '더블',
  'Misty': '미스티', 'Rodeo': '로데오', 'Cork': '코크', 'Indy': '인디', 'Melon': '멜론',
  'Mute': '뮤트', 'Method': '메서드', 'Daffy': '대피', 'Left': '왼쪽', 'Right': '오른쪽', 'Front': '앞 회전',
  'Back': '뒤 회전', 'Air': '공중 점프',
}));
const termPattern = new RegExp(`\\b(?:${[...terms.keys()].join('|')})\\b`, 'gi');
const termLabels = new Map([...terms].map(([key, value]) => [key.toLowerCase(), value]));
export function label(text) {
  const exact = ko.get(text);
  if (exact !== undefined) return exact;
  const detail = /^(.+?)(\s{2,}\+[\d,]+)$/.exec(text);
  if (detail) return label(detail[1]) + detail[2];
  return text.replace(termPattern, (term) => termLabels.get(term.toLowerCase()))
    .replace(/^(\d+) to /, '$1° 회전 후 ')
    .replace(/(\d+(?:\.\d+)?) m away\b/, '거리 $1 m');
}

export class Hud {
  constructor() { this.cache = {}; this.visible = true; }
  set(id, text) { if (this.cache[id] === text) return; this.cache[id] = text; $(id).textContent = text; }
  style(id, prop, v) { const k = id + prop; if (this.cache[k] === v) return; this.cache[k] = v; $(id).style[prop] = v; }
  flag(id, cls, on) { const k = id + '.' + cls; if (this.cache[k] === on) return; this.cache[k] = on; $(id).classList.toggle(cls, on); }
  toggle() { this.visible = !this.visible; document.body.classList.toggle('cinematic', !this.visible); }
  playing(on) { document.body.classList.toggle('playing', on); }
  paused(on) { document.body.classList.toggle('paused', on); }
  mode(m) {
    document.body.dataset.mode = m;
    $('mode').textContent = m === 'ski' ? '스키' : '스노보드';
    for (const b of document.querySelectorAll('[data-mode-pick]')) b.setAttribute('aria-pressed', String(b.dataset.modePick === m));
  }
  muted(m) { $('mute').textContent = m ? '소리 꺼짐' : '소리 켜짐'; $('mute').setAttribute('aria-pressed', String(m)); }

  update(r, score, zone, alt) {
    this.set('speed', String(Math.round(r.speed * 3.6)));
    this.set('zone', label(zone));
    this.set('alt', `${fmt(alt)} m`);
    this.set('dist', score.dist < 1000 ? `${Math.round(score.dist)} m` : `${(score.dist / 1000).toFixed(1)} km`);
    this.set('score', fmt(score.total));
    this.set('best', '최고 ' + fmt(Math.max(score.best, score.total)));
    this.set('combo', '×' + String(+score.combo.toFixed(1)));
    this.flag('combo', 'hot', score.combo > 1);
    this.style('combobar', 'transform', `scaleX(${(score.combo > 1 ? score.left : 0).toFixed(2)})`);
    const g = r.state === 'grind';
    this.flag('balance', 'on', g);
    if (g) this.style('needle', 'left', `${(50 + r.bal * 46).toFixed(1)}%`);
  }
  live(text) { if (this.cache.live === text) return; this.cache.live = text; $('live').textContent = label(text); $('live').classList.toggle('on', !!text); }
  /** Avalanche meter: metres between you and the front, or null. */
  danger(gap) {
    this.flag('danger', 'on', gap !== null);
    if (gap === null) return;
    this.set('gap', `${Math.max(0, Math.round(gap))} m`);
    this.style('gapbar', 'transform', `scaleX(${Math.max(0, Math.min(1, 1 - gap / 110)).toFixed(2)})`);
    this.flag('danger', 'close', gap < 30);
  }
  callout(title, detail = '', tone = '') {
    const box = $('callouts'), el = document.createElement('div'), a = document.createElement('b'), b = document.createElement('span');
    el.className = 'callout ' + tone;
    a.textContent = label(title); b.textContent = label(detail);
    el.append(a, b);
    box.append(el);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => el.remove(), tone === 'bad' || tone === 'alert' ? 2600 : 1900);
  }
}
