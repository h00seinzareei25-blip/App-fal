window.Ramal = (function () {
  const figures = window.DJData.ramalFigures;
  const houses = window.DJData.ramalHouses;
  const topics = window.DJData.ramalTopics;

  function figKey(bits) {
    return bits.join('');
  }

  const byKey = {};
  figures.forEach(f => { byKey[figKey(f.bits)] = f; });

  function randomMotherLine() {
    const n = 4 + Math.floor(Math.random() * 17);
    return n % 2;
  }

  function mothersFromRandom() {
    const lines = [];
    for (let i = 0; i < 16; i++) lines.push(randomMotherLine());
    return [
      lines.slice(0, 4),
      lines.slice(4, 8),
      lines.slice(8, 12),
      lines.slice(12, 16)
    ];
  }

  function mothersFromParity(parities16) {
    if (parities16.length !== 16) throw new Error('نیاز به ۱۶ سطر');
    return [
      parities16.slice(0, 4),
      parities16.slice(4, 8),
      parities16.slice(8, 12),
      parities16.slice(12, 16)
    ];
  }

  function xorBits(a, b) {
    return a.map((v, i) => v ^ b[i]);
  }

  function enrich(bits, idx) {
    const meta = byKey[figKey(bits)] || {
      name: 'نامعلوم', meaning: '—', quality: 'mid', element: '—', mobility: '—'
    };
    const house = houses[idx] || { name: '—', short: '—', topics: [] };
    return {
      house: idx + 1,
      houseName: house.name,
      houseShort: house.short,
      bits,
      name: meta.name,
      meaning: meta.meaning,
      quality: meta.quality || 'mid',
      element: meta.element || '—',
      mobility: meta.mobility || '—'
    };
  }

  function buildChart(mothers) {
    const m = mothers.map(x => x.slice());
    const daughters = [
      [m[0][0], m[1][0], m[2][0], m[3][0]],
      [m[0][1], m[1][1], m[2][1], m[3][1]],
      [m[0][2], m[1][2], m[2][2], m[3][2]],
      [m[0][3], m[1][3], m[2][3], m[3][3]]
    ];
    const first8 = m.concat(daughters);
    const nieces = [
      xorBits(first8[0], first8[1]),
      xorBits(first8[2], first8[3]),
      xorBits(first8[4], first8[5]),
      xorBits(first8[6], first8[7])
    ];
    const w1 = xorBits(nieces[0], nieces[1]);
    const w2 = xorBits(nieces[2], nieces[3]);
    const judge = xorBits(w1, w2);
    const sentence = xorBits(judge, first8[0]);
    return first8.concat(nieces, [w1, w2, judge, sentence]).map(enrich);
  }

  function drawFigure(bits) {
    return bits.map(b => (b ? ' ·' : '· ·')).join('\n');
  }

  function qualityLabel(q) {
    if (q === 'saad') return 'سعد';
    if (q === 'nahs') return 'نحس';
    return 'مختلط';
  }

  function qualityScore(q) {
    if (q === 'saad') return 2;
    if (q === 'nahs') return -2;
    return 0;
  }

  function detectTopic(niyat, topicId) {
    if (topicId && topicId !== 'auto') {
      return topics.find(t => t.id === topicId) || topics[0];
    }
    const t = (niyat || '').toLowerCase();
    const rules = [
      { id: 'love', keys: ['ازدواج', 'عشق', 'محبت', 'زن', 'شوهر', 'خواستگار', 'نامزد', 'ازدواج', 'عروسی', 'دوست‌دختر', 'دوست پسر'] },
      { id: 'money', keys: ['مال', 'پول', 'رزق', 'کسب', 'تجارت', 'سود', 'قرض', 'بدهی', 'معامله', 'خرید', 'فروش'] },
      { id: 'work', keys: ['کار', 'شغل', 'استخدام', 'مقام', 'اداره', 'رئیس', 'پروژه', 'ارتقا'] },
      { id: 'travel', keys: ['سفر', 'هجرت', 'مهاجرت', 'رفتن', 'خارج', 'پرواز', 'مسافرت'] },
      { id: 'enemy', keys: ['دشمن', 'خصم', 'چشم زخم', 'چشم‌زخم', 'جادو', 'دشمنی', 'رقیب', 'حسد'] },
      { id: 'health', keys: ['بیمار', 'سلامت', 'مرض', 'درمان', 'درد', 'عمل', 'شفا'] },
      { id: 'lawsuit', keys: ['دادگاه', 'شکایت', 'نزاع', 'دعوا', 'حکم', 'وکیل', 'پرونده'] },
      { id: 'hidden', keys: ['پنهان', 'سر', 'غیب', 'نهان', 'مخفی', 'راست میگوید', 'دروغ'] }
    ];
    for (const r of rules) {
      if (r.keys.some(k => t.includes(k))) {
        return topics.find(x => x.id === r.id) || topics[0];
      }
    }
    return topics[0];
  }

  // Via puncti: follow single points of the Judge upward through chart
  function viaPuncti(chart) {
    const judge = chart[14];
    const path = [];
    // Traditional simplified pass: houses that share active fire/air points with judge pattern affinity
    for (let i = 0; i < 12; i++) {
      let match = 0;
      for (let b = 0; b < 4; b++) {
        if (judge.bits[b] === 1 && chart[i].bits[b] === 1) match++;
      }
      if (match >= 2) path.push(i);
    }
    return path;
  }

  function elementBalance(chart) {
    const counts = { آتش: 0, باد: 0, آب: 0, خاک: 0 };
    // point-level elements: fire air water earth by row
    chart.forEach(c => {
      if (c.bits[0]) counts['آتش']++;
      if (c.bits[1]) counts['باد']++;
      if (c.bits[2]) counts['آب']++;
      if (c.bits[3]) counts['خاک']++;
    });
    return counts;
  }

  function interpretDetailed(chart, niyat, topicId) {
    const topic = detectTopic(niyat, topicId);
    const self = chart[0];
    const money = chart[1];
    const partner = chart[6];
    const enemy = chart[11];
    const right = chart[12];
    const left = chart[13];
    const judge = chart[14];
    const sentence = chart[15];

    let score = 0;
    score += qualityScore(judge.quality) * 2;
    score += qualityScore(sentence.quality) * 2;
    score += qualityScore(self.quality);
    score += qualityScore(right.quality);
    score += qualityScore(left.quality);

    const focus = topic.houses.map(i => chart[i]);
    focus.forEach((c, idx) => {
      // first three topic houses weigh more
      score += qualityScore(c.quality) * (idx < 3 ? 1.5 : 1);
    });

    // Agreement of witnesses
    if (right.quality === 'saad' && left.quality === 'saad') score += 2;
    if (right.quality === 'nahs' && left.quality === 'nahs') score -= 2;
    if (right.name === left.name) score += 1;

    // Judge agreeing with sentence
    if (judge.quality === sentence.quality && judge.quality !== 'mid') score += 1.5;
    if (judge.quality === 'saad' && sentence.quality === 'nahs') score -= 1;
    if (judge.quality === 'nahs' && sentence.quality === 'saad') score += 0.5; // relief at end

    const yesNo = score >= 3 ? 'مثبت / گشایش غالب'
      : score <= -3 ? 'منفی / منع یا تأخیر غالب'
      : 'مختلط / مشروط';

    const advice = score >= 3
      ? 'اقدام با ذکر و طمأنینه رواست؛ شتاب بی‌حساب مکن.'
      : score <= -3
        ? 'فعلاً درنگ اولی‌تر است؛ رفع مانع و اصلاح نیت مقدم بر اقدام.'
        : 'شرط و تدبیر لازم است؛ یک نشان سعد را تقویت و یک مانع را برطرف کن.';

    const els = elementBalance(chart);
    const via = viaPuncti(chart);

    return {
      topic,
      score: Math.round(score * 10) / 10,
      yesNo,
      advice,
      els,
      via,
      focus,
      self, money, partner, enemy, right, left, judge, sentence
    };
  }

  function badge(q) {
    const cls = q === 'saad' ? 'saad' : q === 'nahs' ? 'nahs' : 'mid';
    return `<span class="badge ${cls}">${qualityLabel(q)}</span>`;
  }

  function houseCard(c, note) {
    return `<div class="house-read">
      <strong>${c.house}. ${c.houseShort || c.houseName}</strong>
      — ${c.name} ${badge(c.quality)}
      <div class="muted">${c.element} · ${c.mobility} · ${c.meaning}</div>
      ${note ? `<div>${note}</div>` : ''}
    </div>`;
  }

  function interpretNotes(c, role) {
    const map = {
      self: 'حال و استعداد سائل نسبت به نیت',
      money: 'وضع مال، سرمایه و امکان مادی',
      partner: 'طرف مقابل، عقد، شراکت یا ارتباط',
      enemy: 'موانع، خصم، چشم‌زخم یا فشار بیرونی',
      right: 'شاهد راست: قرائن موافق ظاهر',
      left: 'شاهد چپ: قرائن باطن و عاقبت نزدیک',
      judge: 'حکم اصلی صفحه رمل',
      sentence: 'نتیجه نهایی پس از طی مسیر'
    };
    return map[role] || '';
  }

  function render(chart, niyat, topicId) {
    const detail = interpretDetailed(chart, niyat, topicId);
    const focusIdx = new Set(detail.topic.houses);

    const board = chart.map((c, i) => `
      <div class="ramal-house${focusIdx.has(i) ? ' highlight' : ''}">
        <div class="num">${c.house}. ${c.houseShort || c.houseName}</div>
        <div class="fig">${drawFigure(c.bits)}</div>
        <div class="name">${c.name}</div>
      </div>`).join('');

    const focusHtml = detail.focus.map((c, i) => {
      const roles = ['محور اول', 'محور دوم', 'محور سوم', 'مکمل', 'مکمل', 'مکمل'];
      return houseCard(c, roles[i] || 'مرتبط با نیت');
    }).join('');

    const viaNames = detail.via.length
      ? detail.via.map(i => chart[i].houseShort).join('، ')
      : 'مسیر شاخص خاصی غالب نیست';

    return `
<h3>صفحه رمل</h3>
<p class="muted">موضوع تشخیص‌داده‌شده: <strong>${detail.topic.title}</strong> · خانه‌های برجسته مشخص شده‌اند</p>
<div class="ramal-board">${board}</div>

<div class="verdict-box">
  <strong>حکم نهایی:</strong> ${detail.yesNo}<br/>
  <span class="muted">امتیاز اشکالی: ${detail.score}</span><br/>
  ${detail.advice}
</div>

<h4>ارکان حکم</h4>
${houseCard(detail.judge, interpretNotes(detail.judge, 'judge'))}
${houseCard(detail.sentence, interpretNotes(detail.sentence, 'sentence'))}
${houseCard(detail.self, interpretNotes(detail.self, 'self'))}
${houseCard(detail.right, interpretNotes(detail.right, 'right'))}
${houseCard(detail.left, interpretNotes(detail.left, 'left'))}

<h4>خوانش موضوعی (${detail.topic.title})</h4>
${focusHtml}

<details open>
  <summary>تفاصيل بیشتر</summary>
  <p><strong>نیت:</strong> ${escapeHtml(niyat || '—')}</p>
  <p><strong>عناصر نقطه‌ای:</strong> آتش ${detail.els['آتش']} · باد ${detail.els['باد']} · آب ${detail.els['آب']} · خاک ${detail.els['خاک']}</p>
  <p><strong>سیر اجمالی نقطه (قرب به قاضی):</strong> ${viaNames}</p>
  ${houseCard(detail.money, interpretNotes(detail.money, 'money'))}
  ${houseCard(detail.partner, interpretNotes(detail.partner, 'partner'))}
  ${houseCard(detail.enemy, interpretNotes(detail.enemy, 'enemy'))}
  <p class="muted">قاعده: اتفاق دو شاهد بر سعد = تقویت؛ اتفاق بر نحس = هشدار. اختلاف شاهدین = امر مشروط.</p>
</details>
`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function plainSummary(chart, niyat, topicId) {
    const d = interpretDetailed(chart, niyat, topicId);
    return `موضوع: ${d.topic.title}\nحکم: ${d.yesNo} (امتیاز ${d.score})\nقاضی: ${d.judge.name}\nعاقبت: ${d.sentence.name}\n${d.advice}`;
  }

  return {
    mothersFromRandom,
    mothersFromParity,
    buildChart,
    render,
    drawFigure,
    detectTopic,
    interpretDetailed,
    plainSummary,
    topics
  };
})();
