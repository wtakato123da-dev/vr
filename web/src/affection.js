// なでなで好感度: per-model affection points, speech bubbles, hearts and greetings.

const KEY = 'vrmviewer.affection';
export const LEVELS = [
  { pts: 0, name: 'はじめまして' },
  { pts: 15, name: 'ともだち' },
  { pts: 40, name: 'なかよし' },
  { pts: 80, name: '親友' },
  { pts: 150, name: '大好き' },
];

const pick = (a) => a[Math.floor(Math.random() * a.length)];

// lines[level] (falls back to the highest defined level below)
const LINES = {
  pet: [
    ['ん…？', 'わっ、びっくりした', 'え、えっと…'],
    ['えへへ', 'くすぐったいよ～', 'なでなで…？'],
    ['えへへ…♪', 'もっとなでて～', 'ふふっ、うれしい'],
    ['あったかい手だね', 'ずっとこうしてたいな', 'ふにゃ～…'],
    ['だいすき…♡', 'しあわせ～♡', 'もっともっと～♡'],
  ],
  head: [
    ['なに？', 'ん？'],
    ['どうしたの？', 'えへへ'],
    ['なになに～？', 'ふふっ'],
    ['呼んだ？', 'にこっ'],
    ['なぁに？♡', 'えへへ♡'],
  ],
  body: [
    ['ひゃっ！', 'つ、つつかないで…'],
    ['こら～', 'くすぐったい！'],
    ['もう、いたずらっ子！', 'わわっ'],
    ['ふふ、なにしてるの', 'くすぐったいってば～'],
    ['もう～♡', 'えいっ、おかえし！'],
  ],
  other: [['？'], ['ん？'], ['なになに？'], ['どうかした？'], ['えへへ♡']],
  angry: ['もう！つつきすぎ！', 'ぷんぷん！', 'やめてってば～！'],
  idle: [
    ['……', 'ここ、どこだろう'],
    ['ねぇねぇ', 'なにしてるの？', 'ひまだな～'],
    ['いっしょに遊ぼ？', 'ダンスしよっか？', 'ねぇ、見て見て！'],
    ['そばにいてくれてうれしい', '今日はなにする？', 'ふふっ、なんでもない'],
    ['ずっといっしょにいてね♡', '大好きだよ♡', 'えへへ、呼んでみただけ♡'],
  ],
};

function greeting(hour) {
  if (hour < 4) return 'まだ起きてるの？夜ふかしさんだね';
  if (hour < 10) return 'おはよう！';
  if (hour < 17) return 'こんにちは！';
  if (hour < 22) return 'こんばんは！';
  return 'こんばんは。そろそろ寝る時間だよ？';
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export class Affection {
  /**
   * @param {object} deps
   *  - headScreenPos(): {x, y} | null   screen position above the head
   *  - playOneShot(id, seconds)        play a motion briefly
   *  - talk(seconds)                   lip flap
   *  - mood(kind, seconds)             'pet' | 'angry' | 'love' face/pose layer
   */
  constructor(deps) {
    this.deps = deps;
    this.enabled = true;
    this.data = {};
    try {
      this.data = JSON.parse(localStorage.getItem(KEY) || '{}');
    } catch {
      this.data = {};
    }
    this.modelId = null;
    this.pokes = [];
    this.petAccum = 0;
    this.petLineAt = 0;
    this.lastHeart = 0;
    this.lastInteract = performance.now();
    this.nextIdle = 30 + Math.random() * 20;
    this.bubbleUntil = 0;

    this.gauge = document.getElementById('aff-gauge');
    this.bubble = document.getElementById('bubble');
    this.layer = document.getElementById('fx-layer');
  }

  save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch {
      /* ignore */
    }
  }

  get rec() {
    if (!this.modelId) return null;
    if (!this.data[this.modelId]) this.data[this.modelId] = { pts: 0, lastDay: '', streak: 0 };
    return this.data[this.modelId];
  }

  level(pts = this.rec ? this.rec.pts : 0) {
    let lv = 0;
    LEVELS.forEach((l, i) => {
      if (pts >= l.pts) lv = i;
    });
    return lv;
  }

  line(kind) {
    const table = LINES[kind];
    const lv = Math.min(this.level(), table.length - 1);
    return pick(table[lv]);
  }

  setEnabled(on) {
    this.enabled = on;
    this.gauge.hidden = !on || !this.modelId;
    if (!on) this.hideBubble();
  }

  onModelLoaded(id) {
    this.modelId = id || 'unsaved';
    const r = this.rec;
    const d = today();
    let msg = greeting(new Date().getHours());
    if (r.lastDay !== d) {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const yesterday = `${y.getFullYear()}-${y.getMonth() + 1}-${y.getDate()}`;
      r.streak = r.lastDay === yesterday ? (r.streak || 0) + 1 : 1;
      const first = !r.lastDay;
      r.lastDay = d;
      if (first) msg = 'はじめまして！よろしくね';
      else if (r.streak >= 2) msg += ` ${r.streak}日連続で来てくれたね！`;
      else msg += ' 今日も来てくれたんだ！';
      this.add(3, false);
    }
    this.save();
    this.renderGauge();
    this.gauge.hidden = !this.enabled;
    if (this.enabled) setTimeout(() => this.say(msg, 3.5), 600);
    this.lastInteract = performance.now();
  }

  add(n, announce = true) {
    const r = this.rec;
    if (!r) return;
    const before = this.level();
    r.pts = Math.max(0, Math.round((r.pts + n) * 10) / 10);
    const after = this.level();
    this.renderGauge();
    this.save();
    if (announce && after > before) this.levelUp(after);
  }

  levelUp(lv) {
    this.say(`「${LEVELS[lv].name}」になったよ！`, 3.5);
    this.petLineAt = performance.now() + 1500; // keep this message up for a while
    this.burst(18);
    this.deps.playOneShot(lv >= 3 ? 'heart' : 'banzai', 2.6);
    this.gauge.classList.add('pop');
    setTimeout(() => this.gauge.classList.remove('pop'), 900);
  }

  renderGauge() {
    const r = this.rec;
    if (!r) return;
    const lv = this.level();
    const cur = LEVELS[lv].pts;
    const next = LEVELS[lv + 1] ? LEVELS[lv + 1].pts : null;
    const ratio = next ? (r.pts - cur) / (next - cur) : 1;
    this.gauge.querySelector('.aff-name').textContent = `Lv.${lv + 1} ${LEVELS[lv].name}`;
    this.gauge.querySelector('.aff-fill').style.width = `${Math.round(Math.min(1, ratio) * 100)}%`;
    this.gauge.querySelector('.aff-pts').textContent = next ? `${Math.floor(r.pts)} / ${next}` : `${Math.floor(r.pts)} MAX`;
  }

  // ---- interactions ----
  onTap(part, x, y) {
    if (!this.enabled || !this.rec) return;
    this.lastInteract = performance.now();
    if (part === 'body') {
      const now = performance.now();
      this.pokes = this.pokes.filter((t) => now - t < 4000);
      this.pokes.push(now);
      if (this.pokes.length >= 4) {
        this.pokes = [];
        this.say(pick(LINES.angry), 2.5);
        this.deps.mood('angry', 2.5);
        return 'angry';
      }
    }
    this.add(part === 'head' ? 0.5 : 0.3);
    this.hearts(x, y, part === 'head' ? 2 : 1);
    this.say(this.line(part), 2.2);
    return null;
  }

  onPetMove(dist, x, y) {
    if (!this.enabled || !this.rec) return;
    const now = performance.now();
    this.lastInteract = now;
    this.deps.mood('pet', 0.6);
    this.petAccum += dist;
    if (this.petAccum > 140) {
      this.petAccum = 0;
      this.add(1);
    }
    if (now - this.lastHeart > 220) {
      this.lastHeart = now;
      this.hearts(x, y, 1);
    }
    if (now - this.petLineAt > 3500) {
      this.petLineAt = now;
      this.say(this.line('pet'), 2.5);
    }
  }

  update(dt) {
    if (!this.enabled || !this.rec) return;
    const now = performance.now();
    // position the bubble over the head
    if (!this.bubble.hidden) {
      if (now > this.bubbleUntil) this.hideBubble();
      else {
        const p = this.deps.headScreenPos();
        if (p) {
          this.bubble.style.left = `${p.x}px`;
          this.bubble.style.top = `${p.y}px`;
        }
      }
    }
    // idle chatter
    if ((now - this.lastInteract) / 1000 > this.nextIdle) {
      this.lastInteract = now;
      this.nextIdle = 30 + Math.random() * 30;
      const lv = this.level();
      this.say(this.line('idle'), 3);
      if (lv >= 2 && Math.random() < 0.6) {
        const acts = lv >= 4 ? ['heart', 'kiss', 'wave', 'bye'] : lv >= 3 ? ['wave', 'heart', 'peace'] : ['wave', 'tilt'];
        this.deps.playOneShot(pick(acts), 2.6);
      }
    }
  }

  // ---- visuals ----
  say(text, seconds = 2.5) {
    if (!this.enabled) return;
    this.bubble.textContent = text;
    this.bubble.hidden = false;
    this.bubble.classList.remove('show');
    void this.bubble.offsetWidth;
    this.bubble.classList.add('show');
    this.bubbleUntil = performance.now() + seconds * 1000;
    this.deps.talk(Math.min(seconds, 0.25 + text.length * 0.09));
    const p = this.deps.headScreenPos();
    if (p) {
      this.bubble.style.left = `${p.x}px`;
      this.bubble.style.top = `${p.y}px`;
    }
  }

  hideBubble() {
    this.bubble.hidden = true;
  }

  hearts(x, y, n) {
    for (let i = 0; i < n; i++) {
      const h = document.createElement('span');
      h.className = 'heart';
      h.textContent = pick(['💕', '💗', '💖', '♥']);
      h.style.left = `${x + (Math.random() - 0.5) * 40}px`;
      h.style.top = `${y + (Math.random() - 0.5) * 20}px`;
      h.style.setProperty('--dx', `${(Math.random() - 0.5) * 60}px`);
      this.layer.append(h);
      setTimeout(() => h.remove(), 1300);
    }
  }

  burst(n) {
    const p = this.deps.headScreenPos() || { x: innerWidth / 2, y: innerHeight / 3 };
    for (let i = 0; i < n; i++) setTimeout(() => this.hearts(p.x + (Math.random() - 0.5) * 160, p.y + 60 + Math.random() * 80, 1), i * 40);
  }

  reset() {
    if (!this.modelId) return;
    delete this.data[this.modelId];
    this.save();
    this.onModelLoaded(this.modelId);
  }
}
