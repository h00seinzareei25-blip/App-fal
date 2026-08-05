window.Ramal = (function () {
  const figures = window.DJData.ramalFigures;
  const houses = window.DJData.ramalHouses;

  function figKey(bits) {
    return bits.join('');
  }

  const byKey = {};
  figures.forEach(f => { byKey[figKey(f.bits)] = f; });

  function randomMotherLine() {
    // odd -> 1 (dot), even -> 0 (line)
    const n = 4 + Math.floor(Math.random() * 17);
    return n % 2;
  }

  function mothersFromRandom() {
    const lines = [];
    for (let i = 0; i < 16; i++) lines.push(randomMotherLine());
    return [
      [lines[0], lines[1], lines[2], lines[3]],
      [lines[4], lines[5], lines[6], lines[7]],
      [lines[8], lines[9], lines[10], lines[11]],
      [lines[12], lines[13], lines[14], lines[15]]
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

  // Classical geomancy generation:
  // Mothers 1-4, Daughters 5-8 from horizontal reading of mothers,
  // Nieces 9-12 from pairs, Witnesses 13-14, Judge 15, Sentence 16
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
    const all = first8.concat(nieces, [w1, w2, judge, sentence]);
    return all.map((bits, idx) => {
      const meta = byKey[figKey(bits)] || { name: 'نامعلوم', meaning: '—' };
      return {
        house: idx + 1,
        houseName: houses[idx],
        bits,
        name: meta.name,
        meaning: meta.meaning
      };
    });
  }

  function drawFigure(bits) {
    // 1 = single dot, 0 = two dots (line)
    return bits.map(b => (b ? ' ●' : '● ●')).join('\n');
  }

  function interpret(chart, niyat) {
    const judge = chart[14];
    const sentence = chart[15];
    const self = chart[0];
    const lines = [];
    lines.push(`نیت: ${niyat || '—'}`);
    lines.push('');
    lines.push(`نفس سائل (${self.name}): ${self.meaning}`);
    lines.push(`قاضی‌الرمل (${judge.name}): ${judge.meaning}`);
    lines.push(`عاقبت (${sentence.name}): ${sentence.meaning}`);
    lines.push('');
    const fire = chart.filter(c => c.bits[0] === 1).length;
    const air = chart.filter(c => c.bits[1] === 1).length;
    const water = chart.filter(c => c.bits[2] === 1).length;
    const earth = chart.filter(c => c.bits[3] === 1).length;
    lines.push(`غلبه عناصر نقطه‌ای → آتش:${fire} باد:${air} آب:${water} خاک:${earth}`);
    const tone = (judge.bits.reduce((a,b)=>a+b,0) + sentence.bits.reduce((a,b)=>a+b,0));
    if (tone >= 5) lines.push('حکم کلی: گشایش و حرکت غالب است؛ اقدام با ذکر و طمأنینه.');
    else if (tone <= 3) lines.push('حکم کلی: درنگ و تحفظ؛ عجله مضر است.');
    else lines.push('حکم کلی: امر مختلط؛ تدبیر و صبر شرط فتح است.');
    return lines.join('\n');
  }

  function render(chart, niyat) {
    const board = chart.map(c => `
      <div class="ramal-house">
        <div class="num">${c.house}. ${c.houseName}</div>
        <div class="fig">${drawFigure(c.bits)}</div>
        <div class="name">${c.name}</div>
      </div>`).join('');
    return `
<h3>صفحه رمل</h3>
<div class="ramal-board">${board}</div>
<h4>تفسیر اشکالی</h4>
<pre>${interpret(chart, niyat)}</pre>
<details>
  <summary>سیر اجمالی نقطه (خانه ۱۵ و ۱۶)</summary>
  <p class="muted">از قاضی به عاقبت و نسبت با نفس سائل نظر کن. شکل‌های سعد در خانه‌های ۱، ۲، ۷، ۱۰ تقویت نیت‌اند؛ در ۱۲ و ۸ هشدار.</p>
</details>
`;
  }

  return { mothersFromRandom, mothersFromParity, buildChart, render, drawFigure };
})();
