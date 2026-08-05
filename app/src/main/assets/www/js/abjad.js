window.Abjad = (function () {
  const kabir = window.DJData.abjadKabir;
  const names = window.DJData.letterNames;

  function normalizeChar(ch) {
    if (kabir[ch] != null) return ch;
    // strip tatweel/diacritics
    return ch.normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640]/g, '');
  }

  function lettersOf(text) {
    const out = [];
    for (const raw of text) {
      const ch = normalizeChar(raw);
      if (kabir[ch] != null) out.push(ch);
    }
    return out;
  }

  function malfuzExpand(text) {
    const out = [];
    for (const ch of lettersOf(text)) {
      const name = names[ch] || ch;
      out.push(...lettersOf(name));
    }
    return out;
  }

  function sumKabir(letters) {
    return letters.reduce((s, ch) => s + (kabir[ch] || 0), 0);
  }

  function toSaghir(n) {
    if (n === 0) return 0;
    let x = n % 9;
    return x === 0 ? 9 : x;
  }

  function toWasit(n) {
    if (n === 0) return 0;
    let x = n % 12;
    return x === 0 ? 12 : x;
  }

  function digitalRoot(n) {
    if (n === 0) return 0;
    let x = Math.abs(n);
    while (x > 9) {
      x = String(x).split('').reduce((a, d) => a + Number(d), 0);
    }
    return x;
  }

  function madkhal(n) {
    // classical-ish madkhal: keep reducing while > 12 for wasit-like portal
    let x = Math.abs(n);
    const steps = [x];
    while (x > 12) {
      x = String(x).split('').reduce((a, d) => a + Number(d), 0);
      steps.push(x);
    }
    return { value: x, steps };
  }

  function analyze(text, malfuz) {
    const sourceLetters = malfuz ? malfuzExpand(text) : lettersOf(text);
    const detail = sourceLetters.map(ch => ({ ch, v: kabir[ch] }));
    const kabirSum = sumKabir(sourceLetters);
    const saghirSum = sourceLetters.reduce((s, ch) => s + toSaghir(kabir[ch]), 0);
    const wasitSum = sourceLetters.reduce((s, ch) => s + toWasit(kabir[ch]), 0);
    return {
      text,
      malfuz: !!malfuz,
      letters: sourceLetters,
      detail,
      kabir: kabirSum,
      saghir: toSaghir(kabirSum),
      saghirParts: saghirSum,
      wasit: toWasit(kabirSum),
      wasitParts: wasitSum,
      ahade: digitalRoot(kabirSum),
      madkhal: madkhal(kabirSum),
      countLetters: sourceLetters.length,
      countDots: countDots(sourceLetters)
    };
  }

  function countDots(letters) {
    const dots = {
      'ب':1,'ج':1,'خ':1,'ذ':1,'ز':1,'ض':1,'ظ':1,'غ':1,'ف':1,'ن':1,
      'ت':2,'ق':2,'ی':2,'ي':2,'ث':3,'ش':3,'پ':3,'چ':3,'ژ':3,'گ':2
    };
    return letters.reduce((s, ch) => s + (dots[ch] || 0), 0);
  }

  function render(result) {
    const rows = result.detail.map(d => `<tr><td>${d.ch}</td><td>${d.v}</td><td>${toSaghir(d.v)}</td></tr>`).join('');
    return `
<h3>نتیجه ابجد</h3>
<p><strong>عبارت:</strong> ${escapeHtml(result.text)}</p>
<p class="muted">${result.malfuz ? 'حساب ملفوظ' : 'حساب مجمل'} · حروف: ${result.countLetters} · نقاط: ${result.countDots}</p>
<div class="table-wrap"><table>
  <thead><tr><th>حرف</th><th>کبیر</th><th>صغیر</th></tr></thead>
  <tbody>${rows || '<tr><td colspan="3">حرف معتبری یافت نشد</td></tr>'}</tbody>
</table></div>
<p><strong>مجموع کبیر:</strong> ${result.kabir}</p>
<p><strong>صغیر (ردّ کبیر):</strong> ${result.saghir} <span class="muted">(جمع اجزا: ${result.saghirParts})</span></p>
<p><strong>وسیط:</strong> ${result.wasit} <span class="muted">(جمع اجزا: ${result.wasitParts})</span></p>
<p><strong>ردّ به آحاد:</strong> ${result.ahade}</p>
<p><strong>مدخل:</strong> ${result.madkhal.value} <span class="muted">[${result.madkhal.steps.join(' ← ')}]</span></p>
`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  return { lettersOf, analyze, render, toSaghir, toWasit, digitalRoot, sumKabir, kabirMap: kabir };
})();
