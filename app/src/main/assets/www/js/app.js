(function () {
  const titles = {
    home: ['دفتر جفر', 'کارگاه خصوصی علوم غریبه'],
    abjad: ['ابجدخانه', 'کبیر · صغیر · وسیط · ملفوظ'],
    abjadFal: ['فال ابجد موضوعی', 'ازدواج · مال · سفر · عمر · سازگاری'],
    sheikh: ['فال شیخ بهایی', 'جدول حروف · شمارش شش‌شش'],
    varagh: ['فال ورق', 'پاسور · سه و هفت کارتی'],
    zayche: ['زایچه نجومی', 'طالع · کواکب · بیوت · اختیارات'],
    ramal: ['علم رمل', 'امّهات تا عاقبت'],
    jafr: ['جفر سنگین', 'تکسیر · بسط · مستحصله'],
    awfaq: ['اوفاق', 'مربع‌های وفق'],
    talisman: ['طلسم‌ساز', 'حرز · وفق · دعا'],
    khatm: ['ختم و ادعیه', 'کتابخانه عملی'],
    journal: ['دفتر اعمال', 'آرشیو شخصی'],
    library: ['دانشنامه', 'جداول و قواعد']
  };

  let current = 'home';
  const journalKey = 'daftar_jafr_journal_v1';

  function $(id) { return document.getElementById(id); }

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => { t.hidden = true; }, 2200);
  }

  function go(view) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const el = $('view-' + view);
    if (!el) return;
    el.classList.add('active');
    current = view;
    const meta = titles[view] || titles.home;
    $('pageTitle').textContent = meta[0];
    $('pageSub').textContent = meta[1];
    $('btnBack').hidden = view === 'home';
    if (view === 'journal') renderJournal();
    if (view === 'khatm') renderKhatmCats();
    if (view === 'library') $('libraryContent').innerHTML = window.DJData.libraryHtml;
    if (view === 'sheikh') refreshSheikhTable();
    window.scrollTo(0, 0);
  }

  window.appBack = function () {
    if (current !== 'home') {
      go('home');
      return true;
    }
    return false;
  };

  function loadJournal() {
    try { return JSON.parse(localStorage.getItem(journalKey) || '[]'); }
    catch { return []; }
  }

  function saveJournalEntry(module, title, body) {
    const list = loadJournal();
    list.unshift({
      id: Date.now(),
      module,
      title,
      body,
      at: new Date().toLocaleString('fa-IR')
    });
    localStorage.setItem(journalKey, JSON.stringify(list.slice(0, 300)));
    showToast('در دفتر اعمال ذخیره شد');
  }

  function appendSaveButton(container, module, title, getBody) {
    const old = container.querySelector('.save-btn');
    if (old) old.remove();
    const btn = document.createElement('button');
    btn.className = 'btn save-btn';
    btn.textContent = 'ذخیره در دفتر اعمال';
    btn.onclick = () => saveJournalEntry(module, title, getBody());
    container.appendChild(btn);
  }

  function renderJournal() {
    const list = loadJournal();
    const box = $('journalList');
    if (!list.length) {
      box.innerHTML = '<p class="hint">هنوز عملی ذخیره نشده است.</p>';
      return;
    }
    box.innerHTML = list.map(item => `
      <article class="journal-card">
        <div class="meta">${item.at} · ${item.module}</div>
        <strong>${escapeHtml(item.title)}</strong>
        <pre>${escapeHtml(item.body)}</pre>
      </article>
    `).join('');
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  // ---- Abjad ----
  $('abjadCalc').onclick = () => {
    const text = $('abjadInput').value.trim();
    const malfuz = $('abjadMalfuz').checked;
    const res = window.Abjad.analyze(text, malfuz);
    const html = window.Abjad.render(res);
    $('abjadResult').innerHTML = html;
    appendSaveButton($('abjadResult'), 'ابجد', text || 'محاسبه ابجد', () =>
      `کبیر ${res.kabir} | صغیر ${res.saghir} | وسیط ${res.wasit} | آحاد ${res.ahade}`
    );
  };

  // ---- Abjad topical fal ----
  function syncAfFields() {
    const id = $('afTopic').value;
    const topic = (window.AbjadFal.topics || []).find(t => t.id === id);
    const needs = topic ? topic.needs : ['name'];
    $('afMotherWrap').hidden = !needs.includes('mother');
    $('afOtherWrap').hidden = !needs.includes('other');
    $('afWishWrap').hidden = !needs.includes('wish');
  }

  function initAfTopics() {
    $('afTopic').innerHTML = window.AbjadFal.topics.map(t =>
      `<option value="${t.id}">${t.title}</option>`
    ).join('');
    $('afTopic').onchange = syncAfFields;
    syncAfFields();
  }

  $('afRun').onclick = () => {
    try {
      const res = window.AbjadFal.run($('afTopic').value, {
        name: $('afName').value,
        mother: $('afMother').value,
        other: $('afOther').value,
        wish: $('afWish').value
      });
      $('afResult').innerHTML = window.AbjadFal.render(res);
      appendSaveButton($('afResult'), 'فال ابجد', res.topic.title, () => window.AbjadFal.plain(res));
    } catch (e) {
      showToast(e.message || 'خطا در فال');
    }
  };

  // ---- Sheikh Baha'i ----
  let sbPrepared = null;

  function initSheikhTopics() {
    $('sbTopic').innerHTML = window.SheikhBahai.TOPICS.map(t =>
      `<option value="${t.id}">${t.title} — ${t.cat}</option>`
    ).join('');
    $('sbTopic').onchange = () => {
      $('sbResult').innerHTML = '';
      refreshSheikhTable();
    };
  }

  function refreshSheikhTable() {
    sbPrepared = window.SheikhBahai.prepare($('sbTopic').value);
    $('sbPoem').textContent = sbPrepared.poem;
    $('sbTable').innerHTML = window.SheikhBahai.renderTable(sbPrepared, -1);
    bindSheikhCells();
  }

  function bindSheikhCells() {
    $('sbTable').querySelectorAll('.sb-cell').forEach(btn => {
      btn.onclick = () => {
        const r = Number(btn.dataset.r);
        const c = Number(btn.dataset.c);
        const reading = window.SheikhBahai.readAt(sbPrepared, r, c);
        $('sbTable').innerHTML = window.SheikhBahai.renderTable(sbPrepared, reading.index);
        bindSheikhCells();
        $('sbResult').innerHTML = window.SheikhBahai.renderResult(sbPrepared, reading);
        appendSaveButton($('sbResult'), 'شیخ بهایی', sbPrepared.topic.title, () =>
          `${sbPrepared.topic.title}\nحرف ${reading.letter}\n${reading.answer}\n${reading.tone}`
        );
      };
    });
  }

  // ---- Varagh ----
  function initVaraghSpreads() {
    $('vrSpread').innerHTML = window.Varagh.SPREADS.map(s =>
      `<option value="${s.id}">${s.title}</option>`
    ).join('');
  }

  $('vrRun').onclick = () => {
    const niyat = $('vrNiyat').value.trim();
    const reading = window.Varagh.draw($('vrSpread').value);
    $('vrResult').innerHTML = window.Varagh.render(reading, niyat);
    appendSaveButton($('vrResult'), 'فال ورق', reading.spread.title, () =>
      window.Varagh.plain(reading, niyat)
    );
  };

  // ---- Zayche ----
  function initZyQuestions() {
    $('zyQuestion').innerHTML = window.Zayche.QUESTIONS.map(q =>
      `<option value="${q.id}">${q.title}</option>`
    ).join('');
  }

  $('zyRun').onclick = () => {
    try {
      const chart = window.Zayche.build({
        name: $('zyName').value,
        year: $('zyYear').value,
        month: $('zyMonth').value,
        day: $('zyDay').value,
        hour: $('zyHour').value,
        minute: $('zyMinute').value,
        tz: $('zyTz').value,
        lat: $('zyLat').value,
        lon: $('zyLon').value,
        questionId: $('zyQuestion').value
      });
      $('zyResult').innerHTML = window.Zayche.render(chart);
      appendSaveButton($('zyResult'), 'زایچه', chart.name || 'زایچه', () => window.Zayche.plain(chart));
    } catch (e) {
      showToast(e.message || 'خطا در زایچه');
    }
  };

  // ---- Ramal ----
  let manualParities = [];
  let currentDots = 0;

  function initRamalTopics() {
    const sel = $('ramalTopic');
    const extras = (window.Ramal.topics || []).map(t =>
      `<option value="${t.id}">${t.title}</option>`
    ).join('');
    sel.innerHTML = `<option value="auto">تشخیص خودکار از متن نیت</option>${extras}`;
  }

  function runRamal(chart, modeLabel) {
    const niyat = $('ramalNiyat').value.trim();
    const topicId = $('ramalTopic').value;
    $('ramalResult').innerHTML = window.Ramal.render(chart, niyat, topicId);
    appendSaveButton($('ramalResult'), 'رمل', niyat || modeLabel, () =>
      window.Ramal.plainSummary(chart, niyat, topicId)
    );
  }

  function updateManualStatus() {
    $('ramalManualStatus').textContent = `سطرهای ثبت‌شده: ${manualParities.length}/16 · نقاط سطر جاری: ${currentDots}`;
    $('ramalDotsPad').textContent = '· '.repeat(currentDots).trim() || '—';
  }

  $('ramalAuto').onclick = () => {
    $('ramalManualBox').hidden = true;
    const mothers = window.Ramal.mothersFromRandom();
    const chart = window.Ramal.buildChart(mothers);
    runRamal(chart, 'رمل خودکار');
  };

  $('ramalManual').onclick = () => {
    $('ramalManualBox').hidden = false;
    manualParities = [];
    currentDots = 0;
    updateManualStatus();
  };

  $('ramalDotAdd').onclick = () => { currentDots++; updateManualStatus(); };
  $('ramalResetManual').onclick = () => { manualParities = []; currentDots = 0; updateManualStatus(); $('ramalResult').innerHTML = ''; };

  $('ramalLineDone').onclick = () => {
    if (manualParities.length >= 16) return;
    manualParities.push(currentDots % 2); // odd=1, even=0
    currentDots = 0;
    updateManualStatus();
    if (manualParities.length === 16) {
      const mothers = window.Ramal.mothersFromParity(manualParities);
      const chart = window.Ramal.buildChart(mothers);
      runRamal(chart, 'رمل دستی');
      showToast('شانزده سطر کامل شد');
    }
  };

  // ---- Jafr ----
  $('jafrRun').onclick = () => {
    const q = $('jafrQuestion').value.trim();
    const name = $('jafrName').value.trim();
    const father = $('jafrFather').value.trim();
    const method = $('jafrMethod').value;
    if (!q) { showToast('سؤال را بنویس'); return; }
    const res = window.Jafr.run(method, q, name, father);
    $('jafrResult').innerHTML = window.Jafr.render(res);
    appendSaveButton($('jafrResult'), 'جفر', q, () => res.verdict);
  };

  // ---- Awfaq ----
  $('awfaqBuild').onclick = () => {
    const order = $('awfaqOrder').value;
    const base = $('awfaqBase').value;
    const name = $('awfaqName').value.trim();
    const res = window.Awfaq.build(order, base, name);
    $('awfaqResult').innerHTML = window.Awfaq.render(res, name);
    appendSaveButton($('awfaqResult'), 'اوفاق', `وفق ${res.order}×${res.order}`, () =>
      `شروع ${res.start} | ثابت ${res.constant} | ${name || 'بدون نام'}`
    );
  };

  // ---- Talisman ----
  function initTalTypes() {
    const sel = $('talType');
    sel.innerHTML = window.Talisman.types.map(t =>
      `<option value="${t.id}">${t.title}</option>`
    ).join('');
  }

  $('talBuild').onclick = () => {
    const res = window.Talisman.build({
      typeId: $('talType').value,
      name: $('talName').value.trim(),
      mother: $('talMother').value.trim(),
      target: $('talTarget').value.trim(),
      niyat: $('talNiyat').value.trim()
    });
    $('talResult').innerHTML = window.Talisman.render(res);
    appendSaveButton($('talResult'), 'طلسم', res.type.title, () =>
      `${res.niyat}\nریشه ${res.root}\n${res.ring.join(' · ')}`
    );
  };

  // ---- Khatm ----
  function renderKhatmCats() {
    const cats = Object.keys(window.DJData.khatm);
    const sel = $('khatmCat');
    if (!sel.options.length) {
      sel.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
      sel.onchange = renderKhatmList;
    }
    renderKhatmList();
  }

  function renderKhatmList() {
    const cat = $('khatmCat').value;
    const items = window.DJData.khatm[cat] || [];
    $('khatmDetail').hidden = true;
    $('khatmList').innerHTML = items.map((it, idx) => `
      <button class="khatm-item" data-idx="${idx}">
        <strong>${escapeHtml(it.title)}</strong>
        <span class="muted">تعداد پیشنهادی: ${it.count}</span>
      </button>
    `).join('');
    $('khatmList').querySelectorAll('.khatm-item').forEach(btn => {
      btn.onclick = () => {
        const it = items[Number(btn.dataset.idx)];
        const box = $('khatmDetail');
        box.hidden = false;
        box.innerHTML = `
          <h3>${escapeHtml(it.title)}</h3>
          <pre>${escapeHtml(it.text)}</pre>
          <p><strong>روش:</strong> ${escapeHtml(it.method)}</p>
          <p class="muted">تعداد: ${it.count}</p>
        `;
        appendSaveButton(box, 'ختم', it.title, () => `${it.text}\n\nروش: ${it.method}\nتعداد: ${it.count}`);
      };
    });
  }

  // ---- Journal tools ----
  $('journalClear').onclick = () => {
    if (confirm('همهٔ دفتر اعمال پاک شود؟')) {
      localStorage.removeItem(journalKey);
      renderJournal();
      showToast('پاک شد');
    }
  };

  $('journalExport').onclick = () => {
    const list = loadJournal();
    const text = list.map(i => `# ${i.at} | ${i.module} | ${i.title}\n${i.body}\n`).join('\n----\n');
    const blob = new Blob([text || 'خالی'], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'daftar-jafr-export.txt';
    a.click();
  };

  // ---- Nav ----
  document.querySelectorAll('[data-go]').forEach(btn => {
    btn.addEventListener('click', () => go(btn.getAttribute('data-go')));
  });
  $('btnBack').onclick = () => go('home');

  initTalTypes();
  initRamalTopics();
  initAfTopics();
  initZyQuestions();
  initSheikhTopics();
  initVaraghSpreads();
  go('home');
})();
