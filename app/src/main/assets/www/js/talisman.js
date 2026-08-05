window.Talisman = (function () {
  const types = window.DJData.talismanTypes;

  function build(opts) {
    const type = types.find(t => t.id === opts.typeId) || types[0];
    const name = opts.name || '';
    const mother = opts.mother || '';
    const target = opts.target || '';
    const niyat = opts.niyat || type.intent;

    const selfAb = window.Abjad.analyze(name, false);
    const motherAb = window.Abjad.analyze(mother, false);
    const targetAb = window.Abjad.analyze(target, false);
    const niyatAb = window.Abjad.analyze(niyat, false);

    const keyNumber = selfAb.kabir + motherAb.kabir + (targetAb.kabir || 0);
    const root = window.Abjad.digitalRoot(keyNumber) || 1;
    const order = type.order;
    const awfaq = window.Awfaq.build(order, Math.max(1, root), name || 'ا');

    const ring = buildRing(type, selfAb, targetAb, root);
    const writing = writingInstructions(type, name, mother, target, root, order);
    const dua = composeDua(type, name, mother, target, niyat, root);

    return {
      type,
      selfAb,
      motherAb,
      targetAb,
      niyatAb,
      keyNumber,
      root,
      awfaq,
      ring,
      writing,
      dua,
      niyat
    };
  }

  function buildRing(type, selfAb, targetAb, root) {
    const core = ['یا الله', 'یا رحمان', 'یا رحیم', 'یا حفیظ', 'یا فتاح', 'یا قهار', 'یا لطیف', 'یا عدل'];
    const pick = [];
    for (let i = 0; i < 4; i++) pick.push(core[(root + i) % core.length]);
    if (type.id === 'daf' || type.id === 'fath') pick.push('یا قهار', 'یا عزیز');
    if (type.id === 'jalb' || type.id === 'zawaj') pick.push('یا ودود', 'یا لطیف');
    if (type.id === 'rizq') pick.push('یا رزاق', 'یا غنی');
    return Array.from(new Set(pick));
  }

  function writingInstructions(type, name, mother, target, root, order) {
    const lines = [];
    lines.push(`جنس ورق: ${type.element === 'آتش' ? 'پوست یا کاغذ زرد' : type.element === 'آب' ? 'کاغذ سفید پاک' : type.element === 'باد' ? 'کاغذ نازک' : 'کاغذ ضخیم یا فلز رقیق'}`);
    lines.push(`قلم: مرکب مشک / زعفران / گلاب بر حسب نیت؛ برای دفع مرکب تیره ترجیح دارد.`);
    lines.push(`زمان ترجیحی: ساعت منطبق با عنصر ${type.element}؛ عدد ریشه ${root} را در انتخاب روز لحاظ کن.`);
    lines.push(`در مرکز: وفق ${order}×${order} با اعداد محاسبه‌شده.`);
    lines.push(`پیرامون وفق: اسماء حلقه؛ زیر آن نام ${name || '—'} بن ${mother || '—'}.`);
    if (target) lines.push(`در ظهر ورقه: نام طرف (${target}) به ابجد کبیر و نیت کوتاه.`);
    lines.push(`پس از کتابت: بخور مناسب عنصر؛ حمل به صورت حرز یا دفن/تعليق طبق نیت.`);
    if (type.id === 'daf') lines.push(`هشدار عملی: نیت دفاع از ظلم باشد؛ تعدی ابتدایی در این دفتر توصیه اجرایی ندارد.`);
    return lines;
  }

  function composeDua(type, name, mother, target, niyat, root) {
    const who = name ? `${name}${mother ? ' بن/بنت ' + mother : ''}` : 'صاحب هذا العمل';
    const other = target ? `في شأن ${target}` : '';
    return [
      'بسم الله الرحمن الرحیم',
      `یا من له الخلق والأمر، تقبّل هذا العمل من ${who} ${other}`,
      `على نية: ${niyat}`,
      `بالعدد ${root} وما تفرّع منه من الأوفاق والحروف.`,
      type.id === 'hirz' ? 'اللهم احفظه من بين يديه ومن خلفه وعن يمينه وعن شماله ومن فوقه ومن تحته.' :
      type.id === 'jalb' ? 'اللهم ألّف القلوب على الخير والطاعت، ولا تجعل للسوء فيه نصيباً.' :
      type.id === 'rizq' ? 'اللهم افتح له أبواب رزقك، وبارك له فيما آتيته.' :
      type.id === 'daf' ? 'اللهم ادفع عنه كيد الكائدين، وردّ عنه عين الحاسدين، واكفه شرّ الظالمين.' :
      type.id === 'fath' ? 'اللهم افتح له فتحاً مبيناً، ويسّر له أمراً عسيراً.' :
      type.id === 'nawm' ? 'اللهم أرِه في منامه رشداً، واحفظه من أضغاث الأحلام.' :
      type.id === 'zawaj' ? 'اللهم قدّر له من الأمر خيراً، وألّف بينهما على بركتك إن كان في ذلك خير.' :
      type.id === 'sifr' ? 'اللهم أنت الصاحب في السفر، والخليفة في الأهل، احفظه في حلّه وترحاله.' :
      type.id === 'qada' ? 'اللهم اقض حاجته واكفِه مهمّه، ويسر له كل عسير.' :
      'اللهم بخفيّ لطفك أتمّم هذا العمل على ما تحب وترضى.',
      'وصلى الله على محمد وآله.'
    ].join('\n');
  }

  function render(res) {
    const awfaqHtml = window.Awfaq.render(res.awfaq, res.selfAb.text || '');
    return `
<h3>${res.type.title}</h3>
<p><strong>نیت:</strong> ${escape(res.niyat)}</p>
<p class="muted">عنصر: ${res.type.element} · ریشه عددی: ${res.root} · کلید اسماء: ${res.keyNumber}</p>
<p><strong>ابجد صاحب:</strong> ${res.selfAb.kabir} · <strong>مادر:</strong> ${res.motherAb.kabir}${res.targetAb.text ? ` · <strong>طرف:</strong> ${res.targetAb.kabir}` : ''}</p>
<h4>حلقه اسماء</h4>
<p>${res.ring.join(' · ')}</p>
${awfaqHtml}
<h4>دعا / خطاب عمل</h4>
<pre>${escape(res.dua)}</pre>
<h4>دستور کتابت و اجرا</h4>
<ol class="steps">${res.writing.map(x => `<li>${escape(x)}</li>`).join('')}</ol>
`;
  }

  function escape(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  return { types, build, render };
})();
