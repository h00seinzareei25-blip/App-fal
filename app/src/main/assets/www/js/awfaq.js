window.Awfaq = (function () {
  // Siamese method for odd-order magic squares
  function oddSquare(n, start) {
    if (n % 2 === 0) throw new Error('فقط مرتبه فرد');
    const grid = Array.from({ length: n }, () => Array(n).fill(0));
    let r = 0;
    let c = Math.floor(n / 2);
    for (let k = 0; k < n * n; k++) {
      grid[r][c] = start + k;
      let nr = (r - 1 + n) % n;
      let nc = (c + 1) % n;
      if (grid[nr][nc] !== 0) {
        r = (r + 1) % n;
      } else {
        r = nr; c = nc;
      }
    }
    return grid;
  }

  function magicConstant(n, start) {
    // for consecutive numbers start .. start+n^2-1
    const sumSeq = n * n * (2 * start + n * n - 1) / 2;
    return sumSeq / n;
  }

  function fromName(name, order) {
    const kabir = window.Abjad.analyze(name || '', false).kabir || 1;
    return { grid: oddSquare(order, Math.max(1, kabir % 97 || 1)), base: Math.max(1, kabir % 97 || 1), kabir };
  }

  function build(order, base, name) {
    order = Number(order);
    let start = Number(base) || 1;
    let kabir = null;
    if (name && name.trim()) {
      kabir = window.Abjad.analyze(name, false).kabir;
      start = Math.max(1, kabir);
      // For large kabir, use digital-ish start so grid remains readable, keep target note
      if (start > 200) start = window.Abjad.digitalRoot(kabir) || 1;
    }
    const grid = oddSquare(order, start);
    return {
      order,
      start,
      kabir,
      constant: magicConstant(order, start),
      grid
    };
  }

  function render(res, name) {
    const cells = res.grid.map(row => row.map(v => `<div class="awfaq-cell">${v}</div>`).join('')).join('');
    return `
<h3>وفق ${res.order}×${res.order}</h3>
${name ? `<p>مبنای عبارت: <strong>${name}</strong>${res.kabir != null ? ` (کبیر ${res.kabir})` : ''}</p>` : ''}
<p class="muted">شروع عددی: ${res.start} · ثابت وفق (مجموع هر سطر): ${res.constant}</p>
<div class="awfaq-wrap"><div class="awfaq-grid" style="grid-template-columns:repeat(${res.order},auto)">${cells}</div></div>
<p>طرز کتابت: از سطر بالا سمت راست به چپ بنویس؛ حول مربع اسماء مناسب نیت را حلقه کن.</p>
`;
  }

  return { build, render, oddSquare };
})();
