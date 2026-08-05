window.AbjadFal = (function () {
  const topics = [
    { id: 'name', title: 'طالع اسم', needs: ['name'], dual: false },
    { id: 'marriage', title: 'فال ازدواج / الفت', needs: ['name', 'other'], dual: true },
    { id: 'money', title: 'فال مال و رزق', needs: ['name'], dual: false },
    { id: 'travel', title: 'فال سفر و هجرت', needs: ['name'], dual: false },
    { id: 'work', title: 'فال کسب و کار', needs: ['name'], dual: false },
    { id: 'life', title: 'فال عمر و بقا', needs: ['name', 'mother'], dual: false },
    { id: 'health', title: 'فال صحت و بدن', needs: ['name'], dual: false },
    { id: 'enemy', title: 'فال خصم و بلا', needs: ['name', 'other'], dual: true },
    { id: 'wish', title: 'فال حاجت و مطلوب', needs: ['name', 'wish'], dual: false },
    { id: 'compat', title: 'سازگاری دو اسم', needs: ['name', 'other'], dual: true }
  ];

  const banks = {
    name: [
      'طالع اسم مایل به سکون و حفظ است؛ اهل تدبیر و رازدار.',
      'طالع اسم گشاینده و فعال است؛ اقبال از حرکت و معاشرت.',
      'طالع اسم اهل علم و دقت است؛ تأخیر در تصمیم بهتر از شتاب.',
      'طالع اسم گرم و نافذ است؛ در نزاع و ریاست قوت دارد.',
      'طالع اسم نرم و جاذب است؛ رزق از رابطه و حسن خلق.',
      'طالع اسم سنگین و صبور است؛ نتیجه دیر ولی پایدار.',
      'طالع اسم دوگانه است؛ ظاهر آرام و باطن پرهیجان.',
      'طالع اسم سعد مشروط است؛ با ذکر و انضباط شکوفا می‌شود.',
      'طالع اسم اهل کشف و باطن است؛ از امور پنهان بهره می‌برد.',
      'طالع اسم سفرپذیر است؛ برکت در جابه‌جایی و تغییر مکان.',
      'طالع اسم اهل جمع و کثرت است؛ نفع از مردم و شبکه.',
      'طالع اسم مبارز و سخت‌کوش است؛ فتح بعد از فشار.'
    ],
    marriage: [
      'الفت دشوار و پرمانع است؛ اصلاح نیت و زمان لازم.',
      'ازدواج ممکن ولی با تأخیر و شرط خانوادگی.',
      'الفت سعد است اگر جانب ادب و صداقت نگاه داشته شود.',
      'پیوند گرم اما پر تنش؛ مدارا رکن بقاست.',
      'سازگاری خوب؛ نفع مشترک و آرامش نسبی.',
      'علاقه هست اما ثبات کم؛ عجله مضر است.',
      'امر ازدواج به خیر نزدیک است؛ توکل و مشورت کن.',
      'مانع بیرونی غالب است؛ رفع چشم و خصم مقدم.',
      'پیوند پایدار و پربرکت در صورت عقد شرعی و واضح.',
      'دو طبع مخالف‌اند؛ یکی باید نرم شود تا الفت بماند.',
      'نتیجه مختلط؛ آزمایش زمانی کوتاه پیش از تعهد سنگین.',
      'اقبال نکاح قوی است؛ تأخیر بی‌سبب مکروه عمل است.'
    ],
    money: [
      'رزق تنگ اما کافی؛ اسراف زیان‌بار.',
      'گشایش مالی تدریجی از کسب حلال.',
      'سود از شراکت مشروط؛ طرف را بیازمای.',
      'مال از راه غیرمترقبه؛ حفظ و شکر لازم.',
      'کسب پرفشار؛ صبر تا فصل سعد.',
      'رزق وابسته به سفر یا جابه‌جایی.',
      'برکت در کار ثابت و تکراری.',
      'قرض و ضمانت مکروه؛ نقد را مقدم دار.',
      'اقبال مال خوب است اگر نیت پاک باشد.',
      'رقابت مالی هست؛ تدبیر بر شتاب غلبه کند.',
      'خیر در کالای ضروری و خدمت به مردم.',
      'گشایش پس از یک سختی کوتاه.'
    ],
    travel: [
      'سفر مکروه یا کم‌سود؛ تأخیر اولی.',
      'سفر با خیر متوسط؛ احتیاط در راه.',
      'هجرت/سفر سعد است؛ نیت را روشن کن.',
      'سفر پر حادثه؛ رفیق و حرز همراه باشد.',
      'سفر علمی یا دینی مبارک‌تر از سفر مال.',
      'بازگشت مهم‌تر از رفتن؛ موعد را مشخص کن.',
      'مانع اداری/خانوادگی؛ رفع قبل از حرکت.',
      'سفر دور خیر است اگر عجله نکنی.',
      'سفر نزدیک بهتر از دور در این دور.',
      'برکت سفر در همراهی اهل خیر.',
      'سفر برای فرار از مشکل، مشکل را جابه‌جا می‌کند.',
      'فتح سفر نزدیک است؛ استخاره و توکل.'
    ],
    work: [
      'کار فعلی سنگین است؛ تغییر عجولانه مضر.',
      'باب اشتغال باز است؛ پیگیری مداوم کن.',
      'رئیس/ناظر سخت‌گیر؛ ادب کلید فتح.',
      'شراکت کاری مشروط؛ قرارداد روشن بنویس.',
      'ارتقا بعد از آزمون؛ صبر کن.',
      'کسب مستقل از شغل اداری سعدتر است.',
      'کار با خلق‌الله پربرکت‌تر از کار خلوت.',
      'حسادت محیط هست؛ کم‌گویی مفید.',
      'زمان عقد قرارداد نزدیک به سعد است.',
      'ترک کار فعلی بدون جایگزین مکروه.',
      'مهارت پنهان تو سرمایه اصلی است.',
      'اقبال شغل از مسیر غیرمنتظره می‌آید.'
    ],
    life: [
      'بقا مشروط به پرهیز و نظم بدن است.',
      'عمر به میانه‌روی نزدیک؛ افراط مضر.',
      'قوت بدن خوب؛ غفلت از حفظ زیان دارد.',
      'حساسیت مزاجی هست؛ تدبیر غذایی لازم.',
      'عمر پر برکت با ذکر و صدقه.',
      'خطر از غفلت و شتاب؛ نه از قضا.',
      'نیاز به استراحت دوره‌ای برای دوام.',
      'قوت روح بر بدن غالب است؛ تعادل بساز.',
      'عمر دراز مشروط به دوری از خصومت.',
      'فصل ضعف می‌آید و می‌گذرد؛ هراس مکن.',
      'حفظ والدین/اصول در بقا اثر دارد.',
      'نشان طول عمر با طمأنینه و قناعت.'
    ],
    health: [
      'مزاج مایل به حرارت؛ خنک‌کننده‌ها مفید.',
      'مزاج مایل به برودت؛ حرکت و گرمی لازم.',
      'رطوبت غالب؛ پرهیز از سنگینی غذا.',
      'یبوست مزاجی؛ نرمش و آب‌رسانی.',
      'ضعف عصب/خواب؛ ذکر و نظم خواب.',
      'شکم و گوارش محور شکایت است.',
      'سر و چشم را حفظ کن.',
      'دردهای متناوب؛ پیگیری نه ترس.',
      'سلامت خوب با مراقبت معمولی.',
      'بعد از سختی، بازگشت قوت نزدیک است.',
      'حسد/چشم در ضعف بدن اثر دارد؛ حرز.',
      'علاج با طمأنینه مؤثرتر از شتاب دارویی است.'
    ],
    enemy: [
      'خصم ضعیف‌تر از توست؛ وارد نزاع نشو.',
      'مانع از نزدیکان است نه دشمن آشکار.',
      'چشم‌زخم غالب‌تر از سحر است؛ صدقه و حرز.',
      'دشمن فعال است؛ کم‌گویی و حفظ سر.',
      'خصومت فروکش می‌کند اگر تو آغازگر نباشی.',
      'غلبه با توست در صورت صبر.',
      'خطر از نامه/سخن‌چینی؛ مدارک را حفظ کن.',
      'بلا دور می‌شود با ترک موضع تهمت.',
      'رقیب مالی است؛ معامله را شفاف کن.',
      'شر پنهان در محیط کار/خانه.',
      'دفع نزدیک است؛ عجله در انتقام مکروه.',
      'حریف قوی می‌نماید اما پایدار نیست.'
    ],
    wish: [
      'حاجت دور است؛ زمینه بساز نه فقط دعا.',
      'حاجت نزدیک با تأخیر کوتاه.',
      'مطلوب مشروط به اصلاح نیت.',
      'باب اجابت باز است؛ مداومت کن.',
      'حاجت دو بخش دارد؛ یکی زود یکی دیر.',
      'مانع درونی بیش از بیرونی است.',
      'حاجت از مسیر شخص ثالث برآورده می‌شود.',
      'زمان حاضر برای طلب مناسب نیست.',
      'مطلوب حاصل می‌شود اگر بخل نورزی.',
      'اجابت پس از صدقه و گشایش بر خلق.',
      'حاجت بزرگ است؛ خردش کن تا روان شود.',
      'نشان اجابت قوی است؛ شکر را فراموش مکن.'
    ],
    compat: [
      'سازگاری ضعیف؛ تفاوت طبع زیاد.',
      'سازگاری متوسط با تلاش طرفین.',
      'سازگاری خوب در دوستی؛ در شراکت محتاط.',
      'جذب قوی اما ثبات کم.',
      'تکمیل‌کننده یکدیگر؛ سعد برای پیوند.',
      'یکی غالب و یکی مغلوب؛ عدالت لازم.',
      'هم‌طبع‌اند؛ سوءتفاهم زود رفع می‌شود.',
      'تنافر پنهان؛ آزمون زمانی واجب.',
      'سازگاری مالی بهتر از عاطفی.',
      'سازگاری معنوی بهتر از دنیوی.',
      'پیوند مفید اما کوتاه‌مدت مگر تعهد.',
      'اقبال دو اسم برای همراهی بلندمدت خوب است.'
    ]
  };

  function pick(arr, n) {
    const i = ((n % arr.length) + arr.length) % arr.length;
    return { text: arr[i], index: i + 1, total: arr.length };
  }

  function keyNumber(parts) {
    let sum = 0;
    parts.forEach(p => { sum += window.Abjad.analyze(p || '', false).kabir; });
    return sum;
  }

  function run(topicId, fields) {
    const topic = topics.find(t => t.id === topicId) || topics[0];
    const name = (fields.name || '').trim();
    const mother = (fields.mother || '').trim();
    const other = (fields.other || '').trim();
    const wish = (fields.wish || '').trim();

    if (!name) throw new Error('نام لازم است');
    if (topic.needs.includes('other') && !other) throw new Error('نام طرف مقابل لازم است');
    if (topic.needs.includes('mother') && !mother) throw new Error('نام مادر لازم است');

    const selfAb = window.Abjad.analyze(name, false);
    const motherAb = mother ? window.Abjad.analyze(mother, false) : null;
    const otherAb = other ? window.Abjad.analyze(other, false) : null;
    const wishAb = wish ? window.Abjad.analyze(wish, false) : null;

    let core = selfAb.kabir;
    if (topic.id === 'marriage' || topic.id === 'compat' || topic.id === 'enemy') {
      core = selfAb.kabir + (otherAb ? otherAb.kabir : 0);
    } else if (topic.id === 'life') {
      core = selfAb.kabir + (motherAb ? motherAb.kabir : 0);
    } else if (topic.id === 'wish') {
      core = selfAb.kabir + (wishAb ? wishAb.kabir : selfAb.ahade);
    }

    const saghir = window.Abjad.toSaghir(core);
    const wasit = window.Abjad.toWasit(core);
    const ahade = window.Abjad.digitalRoot(core);
    const gate = ((core % 12) || 12);

    const bank = banks[topic.id] || banks.name;
    const verdict = pick(bank, gate - 1);

    // tone from saghir
    let tone;
    if ([1, 3, 5, 6, 9].includes(saghir)) tone = 'مایل به گشایش';
    else if ([2, 4, 8].includes(saghir)) tone = 'مایل به تأخیر/سنگینی';
    else tone = 'مختلط و مشروط';

    let relation = null;
    if (otherAb) {
      const diff = Math.abs(selfAb.kabir - otherAb.kabir);
      const relGate = (diff % 7) || 7;
      relation = {
        diff,
        relGate,
        note: relGate <= 2 ? 'نزدیکی عددی زیاد' : relGate <= 4 ? 'فاصله متوسط' : 'فاصله طبعی زیاد'
      };
    }

    return {
      topic,
      name,
      mother,
      other,
      wish,
      selfAb,
      motherAb,
      otherAb,
      wishAb,
      core,
      saghir,
      wasit,
      ahade,
      gate,
      verdict,
      tone,
      relation
    };
  }

  function render(res) {
    return `
<h3>${res.topic.title}</h3>
<p><strong>نام:</strong> ${esc(res.name)} <span class="muted">(کبیر ${res.selfAb.kabir})</span>
${res.mother ? `<br/><strong>مادر:</strong> ${esc(res.mother)} <span class="muted">(کبیر ${res.motherAb.kabir})</span>` : ''}
${res.other ? `<br/><strong>طرف:</strong> ${esc(res.other)} <span class="muted">(کبیر ${res.otherAb.kabir})</span>` : ''}
${res.wish ? `<br/><strong>حاجت:</strong> ${esc(res.wish)}` : ''}
</p>
<p class="muted">عدد محور: ${res.core} · صغیر ${res.saghir} · وسیط ${res.wasit} · آحاد ${res.ahade} · باب ${res.gate}/۱۲</p>
${res.relation ? `<p class="muted">نسبت دو اسم: اختلاف ${res.relation.diff} · ${res.relation.note}</p>` : ''}
<div class="verdict-box">
  <strong>حکم موضوعی:</strong> ${esc(res.verdict.text)}
  <div class="muted">لحن کلی: ${res.tone} · شماره فقره ${res.verdict.index}/${res.verdict.total}</div>
</div>
<p class="muted">این فال بر حساب ابجد و ابواب سنتی موضوعی است؛ با رمل/جفر روی همان نیت مقابله کن.</p>
`;
  }

  function plain(res) {
    return `${res.topic.title}\n${res.name}${res.other ? ' / ' + res.other : ''}\nعدد ${res.core} باب ${res.gate}\n${res.verdict.text}\n${res.tone}`;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  return { topics, run, render, plain };
})();
