window.Zayche = (function () {
  const SIGNS = [
    { name: 'حمل', element: 'آتش', quality: 'منقلب', ruler: 'مریخ', nature: 'گرم خشک' },
    { name: 'ثور', element: 'خاک', quality: 'ثابت', ruler: 'زهره', nature: 'سرد خشک' },
    { name: 'جوزا', element: 'باد', quality: 'ذوجسدین', ruler: 'عطارد', nature: 'گرم مرطوب' },
    { name: 'سرطان', element: 'آب', quality: 'منقلب', ruler: 'قمر', nature: 'سرد مرطوب' },
    { name: 'اسد', element: 'آتش', quality: 'ثابت', ruler: 'شمس', nature: 'گرم خشک' },
    { name: 'سنبله', element: 'خاک', quality: 'ذوجسدین', ruler: 'عطارد', nature: 'سرد خشک' },
    { name: 'میزان', element: 'باد', quality: 'منقلب', ruler: 'زهره', nature: 'گرم مرطوب' },
    { name: 'عقرب', element: 'آب', quality: 'ثابت', ruler: 'مریخ', nature: 'سرد مرطوب' },
    { name: 'قوس', element: 'آتش', quality: 'ذوجسدین', ruler: 'مشتری', nature: 'گرم خشک' },
    { name: 'جدی', element: 'خاک', quality: 'منقلب', ruler: 'زحل', nature: 'سرد خشک' },
    { name: 'دلو', element: 'باد', quality: 'ثابت', ruler: 'زحل', nature: 'گرم مرطوب' },
    { name: 'حوت', element: 'آب', quality: 'ذوجسدین', ruler: 'مشتری', nature: 'سرد مرطوب' }
  ];

  const PLANETS = ['شمس', 'قمر', 'عطارد', 'زهره', 'مریخ', 'مشتری', 'زحل'];
  const DAY_RULERS = ['شمس', 'قمر', 'مریخ', 'عطارد', 'مشتری', 'زهره', 'زحل']; // Sun..Sat (JS getDay:0 Sun)

  const HOUR_ORDER = ['زحل', 'مشتری', 'مریخ', 'شمس', 'زهره', 'عطارد', 'قمر'];

  const HOUSES = [
    'طالع / نفس و بدن',
    'مال و کسب',
    'اخوان و نزدیکان',
    'پدر و خانه و اصول',
    'فرزندان و لذت',
    'بیماری و خدمت',
    'ازدواج و خصم آشکار',
    'مرگ و غیب و میراث',
    'سفر و دین و علم',
    'جاه و سلطان و کار',
    'دوستان و آرزو',
    'دشمنان و بلا و زندان'
  ];

  const QUESTIONS = [
    { id: 'general', title: 'سؤال عام / حال سال', houses: [0, 9, 10] },
    { id: 'money', title: 'مال و رزق', houses: [1, 9, 10] },
    { id: 'marriage', title: 'ازدواج و الفت', houses: [6, 4, 0] },
    { id: 'work', title: 'کار و جاه', houses: [9, 5, 10] },
    { id: 'travel', title: 'سفر', houses: [8, 2, 0] },
    { id: 'health', title: 'صحت', houses: [5, 0, 7] },
    { id: 'enemy', title: 'دشمن و بلا', houses: [11, 6, 7] },
    { id: 'lawsuit', title: 'نزاع و دعوا', houses: [6, 9, 11] },
    { id: 'hidden', title: 'امر پنهان', houses: [7, 11, 3] }
  ];

  function norm360(x) {
    x = x % 360;
    if (x < 0) x += 360;
    return x;
  }

  function toJD(y, m, d, hourUT) {
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5 + hourUT / 24;
  }

  function sunLon(jd) {
    const T = (jd - 2451545.0) / 36525;
    let L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    let M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    M = norm360(M) * Math.PI / 180;
    const C = (1.914602 - 0.004817 * T) * Math.sin(M)
      + (0.019993 - 0.000101 * T) * Math.sin(2 * M)
      + 0.000289 * Math.sin(3 * M);
    return norm360(L0 + C);
  }

  function moonLon(jd) {
    const T = (jd - 2451545.0) / 36525;
    let L = 218.3164477 + 481267.88123421 * T;
    let D = 297.8501921 + 445267.1114034 * T;
    let M = 357.5291092 + 35999.0502909 * T;
    let Mp = 134.9633964 + 477198.8675055 * T;
    let F = 93.2720950 + 483202.0175273 * T;
    const dr = Math.PI / 180;
    D *= dr; M *= dr; Mp *= dr; F *= dr;
    const lon = L
      + 6.289 * Math.sin(Mp)
      + 1.274 * Math.sin(2 * D - Mp)
      + 0.658 * Math.sin(2 * D)
      + 0.214 * Math.sin(2 * Mp)
      - 0.186 * Math.sin(M)
      - 0.114 * Math.sin(2 * F);
    return norm360(lon);
  }

  function meanPlanet(jd, n, a, eTerms) {
    const T = (jd - 2451545.0) / 36525;
    let L = n + a * T;
    return norm360(L + (eTerms || 0));
  }

  function planets(jd) {
    // Compact mean longitudes (traditional-workshop accuracy, not Swiss Ephemeris)
    return {
      'شمس': sunLon(jd),
      'قمر': moonLon(jd),
      'عطارد': meanPlanet(jd, 252.250906, 149472.6746358),
      'زهره': meanPlanet(jd, 181.979801, 58517.8156760),
      'مریخ': meanPlanet(jd, 355.433000, 19140.2993039),
      'مشتری': meanPlanet(jd, 34.351519, 3034.9056606),
      'زحل': meanPlanet(jd, 50.077444, 1222.1137942)
    };
  }

  function signOf(lon) {
    const i = Math.floor(norm360(lon) / 30) % 12;
    const deg = norm360(lon) % 30;
    return { index: i, ...SIGNS[i], deg: Math.floor(deg), minute: Math.floor((deg % 1) * 60), lon: norm360(lon) };
  }

  function lstDegrees(jd, lonEast) {
    const T = (jd - 2451545.0) / 36525;
    let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0)
      + 0.000387933 * T * T;
    return norm360(gmst + lonEast);
  }

  function ascendant(jd, lat, lonEast) {
    const ramc = lstDegrees(jd, lonEast) * Math.PI / 180;
    const eps = 23.4392911 * Math.PI / 180;
    const phi = lat * Math.PI / 180;
    const y = Math.cos(ramc);
    const x = -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps));
    let asc = Math.atan2(y, x) * 180 / Math.PI;
    return norm360(asc);
  }

  function houseCuspsEqual(ascLon) {
    const out = [];
    for (let i = 0; i < 12; i++) out.push(norm360(ascLon + i * 30));
    return out;
  }

  function houseOf(lon, cusps) {
    for (let i = 0; i < 12; i++) {
      const a = cusps[i];
      const b = cusps[(i + 1) % 12];
      if (a < b) {
        if (lon >= a && lon < b) return i;
      } else {
        if (lon >= a || lon < b) return i;
      }
    }
    return 0;
  }

  function dayRuler(date) {
    return DAY_RULERS[date.getDay()];
  }

  function planetaryHour(date, lat) {
    // Approximate sunrise/sunset length for mid-latitudes
    const dayLen = 12 + 2 * Math.sin((2 * Math.PI * (date.getMonth() * 30 + date.getDate()) / 365)) * (lat / 90) * 2;
    const nightLen = 24 - dayLen;
    const sunrise = 6 + (12 - dayLen) / 2; // rough local hour
    const sunset = sunrise + dayLen;
    const h = date.getHours() + date.getMinutes() / 60;
    const dayR = dayRuler(date);
    const startIdx = HOUR_ORDER.indexOf(dayR);
    let hourIndex;
    if (h >= sunrise && h < sunset) {
      const slot = Math.floor(((h - sunrise) / dayLen) * 12);
      hourIndex = (startIdx + Math.max(0, Math.min(11, slot))) % 7;
    } else {
      const fromSunset = h >= sunset ? h - sunset : (h + 24 - sunset);
      const slot = Math.floor((fromSunset / nightLen) * 12);
      hourIndex = (startIdx + 12 + Math.max(0, Math.min(11, slot))) % 7;
    }
    return HOUR_ORDER[hourIndex];
  }

  function dignity(planet, signIndex) {
    const domicile = {
      'شمس': [4], 'قمر': [3], 'عطارد': [2, 5], 'زهره': [1, 6],
      'مریخ': [0, 7], 'مشتری': [8, 11], 'زحل': [9, 10]
    };
    const exalt = {
      'شمس': 0, 'قمر': 1, 'عطارد': 5, 'زهره': 11, 'مریخ': 10, 'مشتری': 3, 'زحل': 6
    };
    if ((domicile[planet] || []).includes(signIndex)) return 'بیت';
    if (exalt[planet] === signIndex) return 'شرف';
    // detriment opposite domicile
    const det = (domicile[planet] || []).map(i => (i + 6) % 12);
    if (det.includes(signIndex)) return 'وبال';
    if (((exalt[planet] ?? -1) + 6) % 12 === signIndex) return 'هبوط';
    return 'مسافر';
  }

  function scoreSign(sign) {
    if (sign.element === 'آتش' || sign.element === 'باد') return 1;
    if (sign.element === 'خاک') return 0;
    return 0.5;
  }

  function judge(chart, questionId) {
    const q = QUESTIONS.find(x => x.id === questionId) || QUESTIONS[0];
    let score = 0;
    const notes = [];

    const sun = chart.placements['شمس'];
    const moon = chart.placements['قمر'];
    const asc = chart.ascSign;

    score += scoreSign(sun.sign);
    score += scoreSign(moon.sign);
    score += scoreSign(asc);

    // Benefics / malefics by house of question
    q.houses.forEach((hi, idx) => {
      const cuspSign = signOf(chart.cusps[hi]);
      const w = idx === 0 ? 2 : 1;
      if (cuspSign.ruler === 'مشتری' || cuspSign.ruler === 'زهره') {
        score += 1.5 * w;
        notes.push(`خانه ${hi + 1} (${HOUSES[hi]}) به ${cuspSign.name} با والی ${cuspSign.ruler} — تقویت`);
      } else if (cuspSign.ruler === 'زحل' || cuspSign.ruler === 'مریخ') {
        score -= 1.2 * w;
        notes.push(`خانه ${hi + 1} (${HOUSES[hi]}) به ${cuspSign.name} با والی ${cuspSign.ruler} — تشدید/مانع`);
      } else {
        notes.push(`خانه ${hi + 1} (${HOUSES[hi]}) به ${cuspSign.name} · والی ${cuspSign.ruler}`);
      }
    });

    // Day/hour election
    if (chart.dayRuler === 'مشتری' || chart.dayRuler === 'زهره' || chart.dayRuler === 'قمر') score += 1;
    if (chart.dayRuler === 'زحل' || chart.dayRuler === 'مریخ') score -= 0.8;
    if (chart.hourRuler === chart.dayRuler) score += 0.7;

    // Moon void-ish: if moon far from sun by 180±10 or in late degrees
    const sep = Math.abs(norm360(moon.lon - sun.lon));
    if (moon.sign.deg >= 27) { score -= 0.8; notes.push('قمر در اواخر برج؛ احتیاط در آغاز کار نو'); }
    if (Math.abs(sep - 180) < 8) { score -= 1; notes.push('قمر در حوالی مقابله با شمس؛ امر سنگین'); }
    if (sep < 8) { score -= 0.5; notes.push('قمر نزدیک محاق/اقتران؛ وضوح کم'); }

    const sunDig = dignity('شمس', sun.sign.index);
    const moonDig = dignity('قمر', moon.sign.index);
    if (sunDig === 'بیت' || sunDig === 'شرف') score += 1;
    if (moonDig === 'بیت' || moonDig === 'شرف') score += 1;
    if (sunDig === 'وبال' || sunDig === 'هبوط') score -= 1;
    if (moonDig === 'وبال' || moonDig === 'هبوط') score -= 1;

    const verdict = score >= 3 ? 'اختیار سعد / اقدام با توکل'
      : score <= -2 ? 'اختیار نحس / تأخیر اولی'
      : 'اختیار مختلط / مشروط به تدبیر';

    const advice = score >= 3
      ? 'زمان و طالع با نیت هم‌سوتر است؛ با ذکر و بدون غرور پیش برو.'
      : score <= -2
        ? 'فعلاً انتخاب زمان بهتر یا رفع مانع اولی‌تر از اقدام خام است.'
        : 'یک شرط سعد را تقویت کن (صدقه، مشورت، تأخیر کوتاه) و یک نحس را کم کن.';

    return { question: q, score: Math.round(score * 10) / 10, verdict, advice, notes };
  }

  function build(opts) {
    const y = Number(opts.year);
    const m = Number(opts.month);
    const d = Number(opts.day);
    const hour = Number(opts.hour ?? 12);
    const minute = Number(opts.minute ?? 0);
    const lat = Number(opts.lat ?? 35.7);
    const lon = Number(opts.lon ?? 51.4);
    const tz = Number(opts.tz ?? 3.5); // Iran default
    const name = (opts.name || '').trim();
    const questionId = opts.questionId || 'general';

    if (!y || !m || !d) throw new Error('تاریخ تولد کامل نیست');

    const localDecimal = hour + minute / 60;
    const hourUT = localDecimal - tz;
    const jd = toJD(y, m, d, hourUT);
    const dateLocal = new Date(y, m - 1, d, hour, minute);
    const pls = planets(jd);
    const ascLon = ascendant(jd, lat, lon);
    const cusps = houseCuspsEqual(ascLon);
    const ascSign = signOf(ascLon);

    const placements = {};
    Object.keys(pls).forEach(p => {
      const lonP = pls[p];
      const sign = signOf(lonP);
      placements[p] = {
        lon: lonP,
        sign,
        house: houseOf(lonP, cusps) + 1,
        dig: dignity(p, sign.index)
      };
    });

    const chart = {
      name,
      jd,
      lat,
      lon,
      tz,
      dateLocal,
      cusps,
      ascLon,
      ascSign,
      placements,
      dayRuler: dayRuler(dateLocal),
      hourRuler: planetaryHour(dateLocal, lat),
      mc: signOf(norm360(ascLon + 90)) // equal-house rough Midheaven proxy (asc+90 in this whole-sign-ish equal frame is not classical MC; label as عاشر تقریبی)
    };

    // Better: MC from RAMC
    const ramc = lstDegrees(jd, lon);
    chart.mc = signOf(ramc);
    chart.judgment = judge(chart, questionId);
    return chart;
  }

  function fmtSign(s) {
    return `${s.name} ${s.deg}°${String(s.minute).padStart(2, '0')}′`;
  }

  function render(chart) {
    const j = chart.judgment;
    const rows = PLANETS.map(p => {
      const x = chart.placements[p];
      return `<tr>
        <td>${p}</td>
        <td>${fmtSign(x.sign)}</td>
        <td>${x.house}</td>
        <td>${x.dig}</td>
      </tr>`;
    }).join('');

    const houseRows = chart.cusps.map((c, i) => {
      const s = signOf(c);
      const active = j.question.houses.includes(i) ? ' style="background:rgba(196,163,90,0.22)"' : '';
      return `<tr${active}><td>${i + 1}</td><td>${HOUSES[i]}</td><td>${fmtSign(s)}</td></tr>`;
    }).join('');

    return `
<h3>زایچه / نجوم احکامی</h3>
<p>${chart.name ? `<strong>نام:</strong> ${esc(chart.name)} · ` : ''}
<strong>طالع:</strong> ${fmtSign(chart.ascSign)} ·
<strong>شمس:</strong> ${fmtSign(chart.placements['شمس'].sign)} ·
<strong>قمر:</strong> ${fmtSign(chart.placements['قمر'].sign)}
</p>
<p class="muted">وسط‌السماء تقریبی: ${fmtSign(chart.mc)} · والی روز: ${chart.dayRuler} · والی ساعت: ${chart.hourRuler}</p>
<p class="muted">عرض ${chart.lat}° · طول ${chart.lon}° · اختلاف ساعت ${chart.tz}</p>

<div class="verdict-box">
  <strong>سؤال:</strong> ${j.question.title}<br/>
  <strong>حکم اختیارات:</strong> ${j.verdict}<br/>
  <span class="muted">امتیاز: ${j.score}</span><br/>
  ${j.advice}
</div>

<h4>کواکب</h4>
<div class="table-wrap"><table>
  <thead><tr><th>کوکب</th><th>برج</th><th>خانه</th><th>حظ</th></tr></thead>
  <tbody>${rows}</tbody>
</table></div>

<h4>بیوت دوازده‌گانه (تساوی از طالع)</h4>
<div class="table-wrap"><table>
  <thead><tr><th>#</th><th>معنی</th><th>ابتدای خانه</th></tr></thead>
  <tbody>${houseRows}</tbody>
</table></div>

<details>
  <summary>دلایل حکم</summary>
  ${j.notes.map(n => `<div class="house-read">${esc(n)}</div>`).join('')}
  <p class="muted">محاسبه تقریبی آفلاین برای کارگاه شخصی است؛ برای زیج دقیق به تقویم نجومی مرجع مراجعه کن.</p>
</details>
`;
  }

  function plain(chart) {
    const j = chart.judgment;
    return `زایچه ${chart.name || ''}\nطالع ${chart.ascSign.name}\nشمس ${chart.placements['شمس'].sign.name} · قمر ${chart.placements['قمر'].sign.name}\n${j.question.title}: ${j.verdict} (${j.score})\n${j.advice}`;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  return { QUESTIONS, SIGNS, build, render, plain };
})();
