window.Jafr = (function () {
  const Abjad = window.Abjad;

  function cleanLetters(text) {
    return Abjad.lettersOf(text).join('');
  }

  function teksir(str) {
    // sadr-akhir until zimaam-ish: interleave front/back repeatedly
    const steps = [];
    let s = str;
    steps.push(['اساس', s]);
    for (let round = 0; round < 8; round++) {
      if (s.length <= 2) break;
      let next = '';
      let i = 0, j = s.length - 1;
      while (i <= j) {
        if (i === j) next += s[i];
        else next += s[i] + s[j];
        i++; j--;
      }
      s = next;
      steps.push([`تکسیر ${round + 1}`, s]);
      if (round > 0 && steps[round][1] === s) break;
    }
    return { final: s, steps };
  }

  function bastMalfuz(str) {
    const steps = [];
    const expanded = Abjad.lettersOf(
      Abjad.lettersOf(str).map(ch => window.DJData.letterNames[ch] || ch).join('')
    ).join('');
    steps.push(['بسط ملفوظی', expanded]);
    // reverse
    const rev = expanded.split('').reverse().join('');
    steps.push(['معکوس', rev]);
    // remove duplicates keeping order
    let uniq = '';
    const seen = new Set();
    for (const ch of rev) {
      if (!seen.has(ch)) { seen.add(ch); uniq += ch; }
    }
    steps.push(['حذف مکرر', uniq]);
    // tansif-ish: take odd positions
    let odd = '';
    for (let i = 0; i < uniq.length; i += 2) odd += uniq[i];
    steps.push(['لقط طروح (فردها)', odd || uniq]);
    return { final: odd || uniq, steps };
  }

  function imtizaj(q, name, father) {
    const a = cleanLetters(q);
    const b = cleanLetters(name + father);
    const steps = [['سؤال', a], ['اسم+پدر', b]];
    let mix = '';
    const n = Math.max(a.length, b.length);
    for (let i = 0; i < n; i++) {
      if (i < a.length) mix += a[i];
      if (i < b.length) mix += b[i];
    }
    steps.push(['امتزاج', mix]);
    const t = teksir(mix);
    return { final: t.final, steps: steps.concat(t.steps) };
  }

  function laqt(str, start, step) {
    const s = cleanLetters(str);
    const steps = [['اساس', s]];
    let out = '';
    if (!s.length) return { final: '', steps };
    let i = ((start % s.length) + s.length) % s.length;
    const seen = new Set();
    while (!seen.has(i) && out.length < s.length) {
      seen.add(i);
      out += s[i];
      i = (i + step) % s.length;
    }
    steps.push([`لقط شروع ${start + 1} گام ${step}`, out]);
    return { final: out, steps };
  }

  function fifteenLines(question, name, father) {
    const now = new Date();
    const timeToken = String(now.getFullYear() + now.getMonth() + now.getDate() + now.getHours() + now.getMinutes());
    const base = cleanLetters(question + name + father) + Abjad.lettersOf(timeToken.replace(/\d/g, d => 'ابجدیوزحطکلمنسعفصقرشتثخذضظغ'[Number(d)] || 'ا')).join('');
    const steps = [];
    let rows = [];
    rows[0] = base || cleanLetters(question) || 'ابجد';
    steps.push(['سطر ۱ اساس', rows[0]]);

    // generate 15 rows with classical-flavored transforms
    for (let r = 1; r < 15; r++) {
      const prev = rows[r - 1];
      let next = '';
      if (r % 5 === 1) {
        // nazira-ish: map by shifting in abjad order
        const order = 'ابجدهوزحطیکلمنسعفصقرشتثخذضظغ';
        next = prev.split('').map(ch => {
          const i = order.indexOf(ch);
          return i >= 0 ? order[(i + 1) % order.length] : ch;
        }).join('');
        steps.push([`سطر ${r + 1} نظیره`, next]);
      } else if (r % 5 === 2) {
        next = teksir(prev).final;
        steps.push([`سطر ${r + 1} تکسیر`, next]);
      } else if (r % 5 === 3) {
        next = prev.split('').reverse().join('');
        steps.push([`سطر ${r + 1} عکس`, next]);
      } else if (r % 5 === 4) {
        next = '';
        for (let i = 0; i < prev.length; i++) if (i % 2 === 0) next += prev[i];
        if (!next) next = prev;
        steps.push([`سطر ${r + 1} لقط`, next]);
      } else {
        // numeric fold via abjad then back to letters
        const sum = Abjad.analyze(prev, false).kabir;
        const order = 'ابجدهوزحطیکلمنسعفصقرشتثخذضظغ';
        let n = sum;
        let built = '';
        while (n > 0 && built.length < Math.max(4, prev.length)) {
          // greedy abjad decomposition
          let placed = false;
          for (let i = order.length - 1; i >= 0; i--) {
            const v = Abjad.kabirMap[order[i]];
            if (v <= n) { built += order[i]; n -= v; placed = true; break; }
          }
          if (!placed) break;
        }
        next = built || prev[0] || 'ا';
        steps.push([`سطر ${r + 1} ردّ عددی`, next + ` ⟨${sum}⟩`]);
      }
      rows[r] = next.replace(/\s⟨.*⟩/, '') || next;
      if (steps[steps.length - 1][1].includes('⟨')) {
        // keep display with number but store clean
      }
    }

    const mustahsala = rows[14];
    const kabir = Abjad.analyze(mustahsala, false);
    const verdict = verdictFromLetters(mustahsala, kabir);
    return { rows, steps, mustahsala, kabir, verdict };
  }

  function verdictFromLetters(letters, kabir) {
    const soft = new Set(['ا','ح','ط','ی','ل','ن','ع','ص','ر','ت','ه','و']);
    const hard = new Set(['ب','ج','د','ز','ک','س','ف','ق','ش','خ','ذ','ض','ظ','غ']);
    let s = 0, h = 0;
    for (const ch of letters) {
      if (soft.has(ch)) s++;
      if (hard.has(ch)) h++;
    }
    const root = kabir.ahade;
    let tone;
    if (s > h + 1) tone = 'جواب مایل به گشایش، لطف و تمکین است.';
    else if (h > s + 1) tone = 'جواب مایل به شدت، مانع یا آزمون است.';
    else tone = 'جواب مختلط است؛ شرط و تدبیر در میان است.';
    const advice = [
      'نیت را پاک نگاه دار و عجله مکن.',
      'زمان را مراعات کن؛ تکرار سؤال در همان روز مکروه عمل است.',
      'حاصل مستحصله را با رمل یا وفق نیز بیازمای.'
    ][root % 3];
    return `مستحصله: ${letters || '—'}\nکبیر: ${kabir.kabir} · آحاد: ${root}\n${tone}\n${advice}`;
  }

  function run(method, question, name, father) {
    const q = question || '';
    const n = name || '';
    const f = father || '';
    if (method === '15') {
      return { type: '15', ...fifteenLines(q, n, f) };
    }
    if (method === 'teksir') {
      const base = cleanLetters(q + n + f);
      const r = teksir(base);
      const kabir = Abjad.analyze(r.final, false);
      return { type: 'teksir', steps: r.steps, final: r.final, kabir, verdict: verdictFromLetters(r.final, kabir) };
    }
    if (method === 'bast') {
      const r = bastMalfuz(q + n);
      const kabir = Abjad.analyze(r.final, false);
      return { type: 'bast', steps: r.steps, final: r.final, kabir, verdict: verdictFromLetters(r.final, kabir) };
    }
    if (method === 'imtizaj') {
      const r = imtizaj(q, n, f);
      const kabir = Abjad.analyze(r.final, false);
      return { type: 'imtizaj', steps: r.steps, final: r.final, kabir, verdict: verdictFromLetters(r.final, kabir) };
    }
    if (method === 'laqt') {
      const start = (Abjad.analyze(n || 'ا', false).ahade || 1) - 1;
      const step = (Abjad.analyze(f || 'ب', false).ahade || 2);
      const r = laqt(q + n + f, start, Math.max(1, step));
      const kabir = Abjad.analyze(r.final, false);
      return { type: 'laqt', steps: r.steps, final: r.final, kabir, verdict: verdictFromLetters(r.final, kabir) };
    }
    throw new Error('روش ناشناخته');
  }

  function render(result) {
    const steps = (result.steps || []).map(([k, v]) => `<li><strong>${k}:</strong> ${v}</li>`).join('');
    return `
<h3>عمل جفر</h3>
<ol class="steps">${steps}</ol>
${result.mustahsala ? `<p><strong>سطر مستحصله:</strong> ${result.mustahsala}</p>` : `<p><strong>حاصل:</strong> ${result.final || ''}</p>`}
<p class="muted">کبیر حاصل: ${result.kabir ? result.kabir.kabir : '—'} · آحاد: ${result.kabir ? result.kabir.ahade : '—'}</p>
<h4>حکم</h4>
<pre>${result.verdict}</pre>
`;
  }

  return { run, render, cleanLetters };
})();
