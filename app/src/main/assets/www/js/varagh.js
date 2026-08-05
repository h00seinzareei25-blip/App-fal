window.Varagh = (function () {
  const SUITS = [
    { id: 'hearts', name: 'دل', symbol: '♥', theme: 'عشق، احساس، خانه، روابط' },
    { id: 'diamonds', name: 'خشت', symbol: '♦', theme: 'مال، معامله، رزق، دنیا' },
    { id: 'clubs', name: 'گشنیز', symbol: '♣', theme: 'کار، تلاش، رشد، عمل' },
    { id: 'spades', name: 'پیک', symbol: '♠', theme: 'چالش، فکر، مانع، هشدار' }
  ];

  const RANKS = [
    { id: 'A', name: 'آس', label: 'A' },
    { id: '2', name: '۲', label: '2' },
    { id: '3', name: '۳', label: '3' },
    { id: '4', name: '۴', label: '4' },
    { id: '5', name: '۵', label: '5' },
    { id: '6', name: '۶', label: '6' },
    { id: '7', name: '۷', label: '7' },
    { id: '8', name: '۸', label: '8' },
    { id: '9', name: '۹', label: '9' },
    { id: '10', name: '۱۰', label: '10' },
    { id: 'J', name: 'سرباز', label: 'J' },
    { id: 'Q', name: 'بی‌بی', label: 'Q' },
    { id: 'K', name: 'شاه', label: 'K' }
  ];

  // Compact meanings: [upright]
  const MEANINGS = {
    hearts: {
      A: 'آغاز عشق یا خبر خوش خانگی؛ دل روشن',
      '2': 'پیوند عاطفی، دوستی یا نامه‌ای از محبوب',
      '3': 'جشن کوچک، دیدار، شادی جمعی',
      '4': 'ملال عاطفی یا بی‌میلی موقت؛ نیاز به تنوع',
      '5': 'پشیمانی، حسرت، جدایی کوتاه',
      '6': 'گذشته عاطفی بازمی‌گردد؛ خاطره و مهربانی',
      '7': 'انتخاب احساسی؛ خیال یا وسوسه',
      '8': 'ترک موقعیت عاطفی؛ فاصله برای رشد',
      '9': 'آرزو برآورده؛ رضایت قلبی',
      '10': 'سعادت خانوادگی، پیوند پایدار',
      J: 'جوان احساساتی؛ پیام عشق یا خبر دلی',
      Q: 'زن مهربان و حامی؛ مادر/شریک دلسوز',
      K: 'مرد بالغ عاطفی؛ حمایت و ثبات احساسی'
    },
    diamonds: {
      A: 'فرصت مالی نو؛ پیشنهاد یا شروع درآمد',
      '2': 'تعادل پول؛ جابه‌جایی یا تصمیم مالی',
      '3': 'کار تیمی برای سود؛ مهارت به ثمر',
      '4': 'امساک یا ترس از فقر؛ حفظ سرمایه',
      '5': 'زیان جزئی، نیاز، احساس کمبود',
      '6': 'بخشش، قرض‌الحسنه، تعادل بده/بستان',
      '7': 'صبر برای نتیجه مالی؛ بذر کاشته شده',
      '8': 'مهارت‌آموزی؛ کار برای پول پایدار',
      '9': 'استقلال مالی نزدیک؛ خودکفایی',
      '10': 'ثروت خانوادگی یا موفقیت مالی بزرگ',
      J: 'پیام مالی؛ جوان اهل حساب و خبر سود',
      Q: 'زن عملی و مدیر مال؛ مشاور اقتصادی',
      K: 'مرد صاحب مال/قدرت اقتصادی؛ قرارداد مهم'
    },
    clubs: {
      A: 'ایده یا پروژه نو؛ انرژی شروع کار',
      '2': 'برنامه و نقشه؛ صبر قبل از اقدام بزرگ',
      '3': 'همکاری، رشد تدریجی، پیشرفت جمعی',
      '4': 'ثبات کاری یا رکود موقت؛ نیاز به انگیزه',
      '5': 'رقابت، تنش کاری، اختلاف نظر',
      '6': 'پیروزی پس از تلاش؛ مسیر رو به جلو',
      '7': 'پافشاری بر عقیده؛ چالش اراده',
      '8': 'کار سریع و زیاد؛ پیام یا سفر کاری',
      '9': 'استقامت؛ نزدیک به فتح اما خسته',
      '10': 'بار مسئولیت سنگین؛ موفقیت با فشار',
      J: 'جوان اهل کار و خبر؛ پیشنهاد شغلی',
      Q: 'زن کارآمد و مطمئن؛ حامی حرفه‌ای',
      K: 'مرد صاحب کسب/مدیر؛ تصمیم کاری قطعی'
    },
    spades: {
      A: 'حقیقت تلخ یا شروع ذهنی نو؛ تصمیم قاطع',
      '2': 'دودلی، بن‌بست، نیاز به انتخاب سخت',
      '3': 'دل‌شکستگی، جدایی، حرف ناگوار',
      '4': 'استراحت اجباری؛ بازیابی نیرو',
      '5': 'شکست جزئی، غرور زخمی، درس سخت',
      '6': 'گذار از سختی؛ حرکت به سوی آرامش',
      '7': 'فریب یا استراتژی پنهان؛ هشیار باش',
      '8': 'محدودیت ذهنی؛ احساس حبس یا ترس',
      '9': 'اضطراب شبانه؛ نگرانی بزرگ‌نمایی‌شده',
      '10': 'پایان یک دور سخت؛ تحویل صفحه جدید',
      J: 'جوان تیز و بی‌قرار؛ خبر ناگهانی یا رقیب',
      Q: 'زن قاطع و سرد؛ حقیقت‌گو یا منتقد',
      K: 'مرد مقتدر و سخت‌گیر؛ قانون یا فشار بالا'
    }
  };

  const SPREADS = [
    {
      id: 'three',
      title: 'فال سه‌کارتی',
      positions: ['گذشته', 'حال', 'آینده / نتیجه']
    },
    {
      id: 'seven',
      title: 'فال هفت‌کارتی',
      positions: ['گذشته', 'حال', 'مانع', 'پنهان', 'فرصت', 'روند نزدیک', 'نتیجه نهایی']
    },
    {
      id: 'love',
      title: 'فال احساس / عشق',
      positions: ['حال تو', 'حال طرف', 'رابطه اکنون', 'مانع', 'آینده رابطه']
    }
  ];

  function buildDeck() {
    const deck = [];
    SUITS.forEach(suit => {
      RANKS.forEach(rank => {
        deck.push({
          id: `${suit.id}_${rank.id}`,
          suit,
          rank,
          meaning: MEANINGS[suit.id][rank.id]
        });
      });
    });
    return deck;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function draw(spreadId) {
    const spread = SPREADS.find(s => s.id === spreadId) || SPREADS[0];
    const cards = shuffle(buildDeck()).slice(0, spread.positions.length);
    return { spread, cards };
  }

  function overallTone(cards) {
    let score = 0;
    cards.forEach(c => {
      if (c.suit.id === 'hearts' || c.suit.id === 'diamonds') score += 1;
      if (c.suit.id === 'clubs') score += 0.5;
      if (c.suit.id === 'spades') score -= 1;
      if (c.rank.id === 'A' || c.rank.id === '10' || c.rank.id === '9') score += 0.4;
      if (['3', '5', '9'].includes(c.rank.id) && c.suit.id === 'spades') score -= 0.5;
    });
    if (score >= 2) return 'جمع کارت‌ها مایل به گشایش و حرکت مثبت است.';
    if (score <= -1.5) return 'جمع کارت‌ها هشدار و احتیاط می‌دهد؛ عجله مضر است.';
    return 'جمع کارت‌ها مختلط است؛ تدبیر و صبر نتیجه را روشن می‌کند.';
  }

  function renderCard(card) {
    const color = (card.suit.id === 'hearts' || card.suit.id === 'diamonds') ? 'red' : 'black';
    return `
      <div class="card-face ${color}">
        <div class="card-tl">${card.rank.label}<br/>${card.suit.symbol}</div>
        <div class="card-mid">${card.suit.symbol}</div>
        <div class="card-br">${card.rank.label}</div>
      </div>`;
  }

  function render(reading, niyat) {
    const items = reading.cards.map((card, i) => `
      <div class="card-slot">
        <div class="card-pos">${i + 1}. ${reading.spread.positions[i]}</div>
        ${renderCard(card)}
        <div class="card-meta"><strong>${card.rank.name} ${card.suit.name}</strong></div>
        <div class="muted">${card.suit.theme}</div>
        <div class="house-read">${esc(card.meaning)}</div>
      </div>
    `).join('');

    return `
<h3>${reading.spread.title}</h3>
<p class="muted">نیت: ${esc(niyat || '—')}</p>
<div class="cards-row">${items}</div>
<div class="verdict-box">
  <strong>جمع‌بندی:</strong> ${overallTone(reading.cards)}
</div>
`;
  }

  function plain(reading, niyat) {
    const lines = reading.cards.map((c, i) =>
      `${reading.spread.positions[i]}: ${c.rank.name} ${c.suit.name} — ${c.meaning}`
    );
    return `${reading.spread.title}\nنیت: ${niyat || '—'}\n${lines.join('\n')}\n${overallTone(reading.cards)}`;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  return { SPREADS, SUITS, draw, render, plain };
})();
