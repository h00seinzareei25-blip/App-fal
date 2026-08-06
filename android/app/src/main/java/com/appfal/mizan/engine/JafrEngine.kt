package com.appfal.mizan.engine

enum class Element(val fa: String) {
    FIRE("آتش"),
    AIR("باد"),
    WATER("آب"),
    EARTH("خاک");
}

data class Madakhil(
    val kabir: Int,
    val wasit: Int,
    val saghir: Int,
    val asghar: Int,
    val letterCount: Int,
    val points: Int
)

data class ElementBalance(
    val count: Int,
    val kabir: Int,
    val mizanMod28: Int
)

/** One letter derived from a named table/method, with exact formula. */
data class LetterTrace(
    val index: Int,
    val letter: Char,
    val method: String,
    val table: String,
    val source: String,
    val formula: String,
    val values: String
)

data class TraceSection(
    val title: String,
    val method: String,
    val table: String,
    val resultRow: String,
    val rows: List<LetterTrace>
)

data class JafrResult(
    val questionLetters: List<Char>,
    val madakhil: Madakhil,
    val asaas: List<Char>,
    val nazira: List<Char>,
    val mizanRow: List<Char>,
    val elemental: Map<Element, ElementBalance>,
    val dominant: Element,
    val natureMod4: Element,
    val mustahasala: List<Char>,
    val spoken: List<Char>,
    val steps: List<String>,
    val sections: List<TraceSection>,
    val letterTableRows: List<LetterTableRow>
) {
    fun joined(chars: List<Char>) = chars.joinToString("")
}

/** Flat row for the full abjad reference of letters used in the question. */
data class LetterTableRow(
    val letter: Char,
    val kabir: Int,
    val wadi: Int,
    val saghir: Int,
    val wasit: Int,
    val element: Element,
    val malfozi: String,
    val nazira: Char
)

object JafrEngine {
    private val kabirMap = linkedMapOf(
        'ا' to 1, 'ب' to 2, 'ج' to 3, 'د' to 4, 'ه' to 5, 'و' to 6, 'ز' to 7, 'ح' to 8,
        'ط' to 9, 'ی' to 10, 'ک' to 20, 'ل' to 30, 'م' to 40, 'ن' to 50, 'س' to 60, 'ع' to 70,
        'ف' to 80, 'ص' to 90, 'ق' to 100, 'ر' to 200, 'ش' to 300, 'ت' to 400, 'ث' to 500,
        'خ' to 600, 'ذ' to 700, 'ض' to 800, 'ظ' to 900, 'غ' to 1000
    )

    private val abjadOrder = kabirMap.keys.toList()
    private val wadiMap = abjadOrder.mapIndexed { i, c -> c to (i + 1) }.toMap()
    private val wadiToChar = wadiMap.entries.associate { (k, v) -> v to k }

    private val extensions = mapOf(
        'پ' to 'ب', 'چ' to 'ج', 'ژ' to 'ز', 'گ' to 'ک', 'ك' to 'ک',
        'ي' to 'ی', 'ى' to 'ی', 'ة' to 'ه', 'ۀ' to 'ه',
        'أ' to 'ا', 'إ' to 'ا', 'آ' to 'ا', 'ؤ' to 'و', 'ئ' to 'ی'
    )

    private val elements = mapOf(
        Element.FIRE to "اهطمفشذ".toList(),
        Element.AIR to "بوینصتض".toList(),
        Element.WATER to "جزکسقثظ".toList(),
        Element.EARTH to "دحلعرخغ".toList()
    )

    private val charElement = elements.flatMap { (el, letters) ->
        letters.map { it to el }
    }.toMap()

    private val natiq = "بتثجخذشضظغفقنی".toSet()

    private val malfozi = mapOf(
        'ا' to "الف".toList(),
        'ب' to "با".toList(),
        'ج' to "جیم".toList(),
        'د' to "دال".toList(),
        'ه' to "ها".toList(),
        'و' to "واو".toList(),
        'ز' to "زا".toList(),
        'ح' to "حا".toList(),
        'ط' to "طا".toList(),
        'ی' to "یا".toList(),
        'ک' to "کاف".toList(),
        'ل' to "لام".toList(),
        'م' to "میم".toList(),
        'ن' to "نون".toList(),
        'س' to "سین".toList(),
        'ع' to "عین".toList(),
        'ف' to "فا".toList(),
        'ص' to "صاد".toList(),
        'ق' to "قاف".toList(),
        'ر' to "را".toList(),
        'ش' to "شین".toList(),
        'ت' to "تا".toList(),
        'ث' to "ثا".toList(),
        'خ' to "خا".toList(),
        'ذ' to "ذال".toList(),
        'ض' to "ضاد".toList(),
        'ظ' to "ظا".toList(),
        'غ' to "غین".toList()
    )

    private val naziraMap = mapOf(
        'ا' to 'س', 'ب' to 'ع', 'ج' to 'ف', 'د' to 'ص', 'ه' to 'ق', 'و' to 'ر', 'ز' to 'ش',
        'ح' to 'ت', 'ط' to 'ث', 'ی' to 'خ', 'ک' to 'ذ', 'ل' to 'ض', 'م' to 'ظ', 'ن' to 'غ',
        'س' to 'ا', 'ع' to 'ب', 'ف' to 'ج', 'ص' to 'د', 'ق' to 'ه', 'ر' to 'و', 'ش' to 'ز',
        'ت' to 'ح', 'ث' to 'ط', 'خ' to 'ی', 'ذ' to 'ک', 'ض' to 'ل', 'ظ' to 'م', 'غ' to 'ن'
    )

    fun tokenize(text: String): List<Char> {
        val out = ArrayList<Char>()
        for (raw in text) {
            if (raw.isWhitespace()) continue
            if (raw in '\u064B'..'\u0652' || raw == '\u0670' || raw == '\u0640') continue
            if (raw == 'ء') continue
            val ch = extensions[raw] ?: raw
            if (ch in kabirMap) out += ch
        }
        return out
    }

    fun kabir(ch: Char) = kabirMap.getValue(ch)
    fun wadi(ch: Char) = wadiMap.getValue(ch)
    fun saghirOf(ch: Char): Int {
        val r = kabir(ch) % 9
        return if (r == 0) 9 else r
    }

    fun wasitOf(ch: Char): Int = kabir(ch) % 12

    fun madkhal(letters: List<Char>): Madakhil {
        val k = letters.sumOf { kabir(it) }
        var saghir = k % 9
        if (saghir == 0 && k > 0) saghir = 9
        val wasit = k % 12
        val asghar = if (k == 0) 0 else ((k - 1) % 9) + 1
        val points = letters.count { it in natiq }
        return Madakhil(k, wasit, saghir, asghar, letters.size, points)
    }

    fun bastMalfozi(letters: List<Char>) = letters.flatMap { malfozi.getValue(it) }

    fun takhlis(letters: List<Char>): List<Char> {
        val seen = LinkedHashSet<Char>()
        letters.forEach { seen += it }
        return seen.toList()
    }

    fun naziraRow(letters: List<Char>) = letters.map { naziraMap.getValue(it) }

    fun sadrMuakhkhar(letters: List<Char>): List<Char> {
        if (letters.isEmpty()) return emptyList()
        val chars = letters.toMutableList()
        val out = ArrayList<Char>()
        var left = 0
        var right = chars.lastIndex
        var takeLeft = true
        while (left <= right) {
            if (takeLeft) out += chars[left++] else out += chars[right--]
            takeLeft = !takeLeft
        }
        return out
    }

    fun muakhkharSadr(letters: List<Char>): List<Char> {
        if (letters.isEmpty()) return emptyList()
        val chars = letters.toMutableList()
        val out = ArrayList<Char>()
        var left = 0
        var right = chars.lastIndex
        var takeRight = true
        while (left <= right) {
            if (takeRight) out += chars[right--] else out += chars[left++]
            takeRight = !takeRight
        }
        return out
    }

    fun elementOf(ch: Char) = charElement.getValue(ch)

    fun elementalBalance(letters: List<Char>): Map<Element, ElementBalance> {
        val acc = Element.entries.associateWith { MutableIntPair() }.toMutableMap()
        for (ch in letters) {
            val el = elementOf(ch)
            val pair = acc.getValue(el)
            pair.count += 1
            pair.kabir += kabir(ch)
        }
        return acc.mapValues { (_, v) ->
            ElementBalance(v.count, v.kabir, v.kabir % 28)
        }
    }

    fun dominantElement(letters: List<Char>): Pair<Element, Map<Element, ElementBalance>> {
        val bal = elementalBalance(letters)
        val dominant = bal.maxWith { a, b ->
            when {
                a.value.kabir != b.value.kabir -> a.value.kabir.compareTo(b.value.kabir)
                else -> a.value.count.compareTo(b.value.count)
            }
        }.key
        return dominant to bal
    }

    fun natureByMod4(totalKabir: Int): Element = when (totalKabir % 4) {
        1 -> Element.FIRE
        2 -> Element.EARTH
        3 -> Element.AIR
        else -> Element.WATER
    }

    private fun letterFromWadi(n: Int): Char {
        val normalized = ((n - 1) % 28) + 1
        return wadiToChar.getValue(normalized)
    }

    data class MustahasalaCalc(
        val letter: Char,
        val a: Int,
        val b: Int,
        val next: Char?,
        val product: Int,
        val mod: Int,
        val element: Element,
        val mizanMod28: Int,
        val beforeNorm: Int,
        val finalWadi: Int,
        val formula: String
    )

    fun measureWithMizanDetailed(
        ch: Char,
        next: Char?,
        elementMizan: Map<Element, ElementBalance>
    ): MustahasalaCalc {
        val a = wadi(ch)
        val b = next?.let { wadi(it) } ?: a
        val product = a * b
        var mod = product % 28
        val overflowNote = if (product > 28) {
            mod = (mod - 1).mod(28)
            "؛ چون حاصل>۲۸ پس mod=(mod-1)"
        } else ""
        if (mod == 0) mod = 28
        val el = elementOf(ch)
        val m28 = elementMizan.getValue(el).mizanMod28
        var value = mod + a - m28
        val beforeNorm = value
        value = ((value - 1).mod(28)) + 1
        val out = letterFromWadi(value)
        val formula =
            "وضعی($ch)=$a × وضعی(${next ?: ch})=$b = $product → %۲۸$overflowNote = $mod؛ " +
                "عنصر=${el.fa} میزان_عنصری=$m28؛ ($mod + $a - $m28)=$beforeNorm → نرمال‌وضعی=$value → جدول وضعی[$value]=$out"
        return MustahasalaCalc(out, a, b, next, product, mod, el, m28, beforeNorm, value, formula)
    }

    fun measureWithMizan(
        ch: Char,
        next: Char?,
        elementMizan: Map<Element, ElementBalance>
    ): Char = measureWithMizanDetailed(ch, next, elementMizan).letter

    fun mustahasalaRow(
        prepared: List<Char>,
        elementMizan: Map<Element, ElementBalance>
    ): List<Char> = prepared.mapIndexed { i, ch ->
        val next = prepared.getOrNull(i + 1)
        measureWithMizan(ch, next, elementMizan)
    }

    private fun buildLetterTable(letters: List<Char>): List<LetterTableRow> {
        return letters.distinct().map { ch ->
            LetterTableRow(
                letter = ch,
                kabir = kabir(ch),
                wadi = wadi(ch),
                saghir = saghirOf(ch),
                wasit = wasitOf(ch),
                element = elementOf(ch),
                malfozi = malfozi.getValue(ch).joinToString(""),
                nazira = naziraMap.getValue(ch)
            )
        }
    }

    private fun traceTokenize(question: String): Pair<List<Char>, TraceSection> {
        val rows = mutableListOf<LetterTrace>()
        val out = ArrayList<Char>()
        var idx = 0
        for (raw in question) {
            if (raw.isWhitespace()) continue
            if (raw in '\u064B'..'\u0652' || raw == '\u0670' || raw == '\u0640' || raw == 'ء') continue
            val mapped = extensions[raw]
            val ch = mapped ?: raw
            if (ch !in kabirMap) continue
            out += ch
            val source = if (mapped != null) "ورودی «$raw» → نگاشت فارسی/عربی" else "ورودی «$raw»"
            rows += LetterTrace(
                index = idx + 1,
                letter = ch,
                method = "نرمال‌سازی حروف",
                table = "جدول ابجد ۲۸حرفی + نگاشت فارسی",
                source = source,
                formula = if (mapped != null) "$raw ∈ نگاشت → $ch" else "$raw ∈ ابجد",
                values = "کبیر=${kabir(ch)} وضعی=${wadi(ch)} عنصر=${elementOf(ch).fa}"
            )
            idx++
        }
        return out to TraceSection(
            title = "۱) حروف سؤال از جدول ابجد",
            method = "tokenize / نرمال‌سازی",
            table = "ابجد کبیر + نگاشت پ/چ/ژ/گ/آ…",
            resultRow = out.joinToString(""),
            rows = rows
        )
    }

    private fun traceAbjadValues(letters: List<Char>): TraceSection {
        val rows = letters.mapIndexed { i, ch ->
            LetterTrace(
                index = i + 1,
                letter = ch,
                method = "خواندن مقادیر جدول",
                table = "ابجد کبیر / وضعی / صغیر / وسیط / اهطم",
                source = "حرف سؤال «$ch»",
                formula = "کبیر از جدول ابجد؛ وضعی=رتبه۱..۲۸؛ صغیر=کبیر%۹ (۰→۹)؛ وسیط=کبیر%۱۲؛ عنصر از دایره اهطم",
                values = "کبیر=${kabir(ch)} | وضعی=${wadi(ch)} | صغیر=${saghirOf(ch)} | وسیط=${wasitOf(ch)} | عنصر=${elementOf(ch).fa} | ملفوظی=${malfozi.getValue(ch).joinToString("")} | نظیره=${naziraMap.getValue(ch)}"
            )
        }
        return TraceSection(
            title = "۲) مقادیر دقیق هر حرف در جداول",
            method = "lookup جدول",
            table = "ابجد کبیر + وضعی + اهطم + ملفوظی + اسبع",
            resultRow = letters.joinToString(""),
            rows = rows
        )
    }

    private fun traceMalfozi(letters: List<Char>): Pair<List<Char>, TraceSection> {
        val out = ArrayList<Char>()
        val rows = mutableListOf<LetterTrace>()
        var idx = 0
        letters.forEach { src ->
            val expanded = malfozi.getValue(src)
            expanded.forEach { ch ->
                out += ch
                rows += LetterTrace(
                    index = ++idx,
                    letter = ch,
                    method = "بسط ملفوظی",
                    table = "جدول ملفوظی (تلفظ عربی حرف)",
                    source = "حرف مبدأ «$src»",
                    formula = "ملفوظی[$src] = ${expanded.joinToString("")} → جزء «$ch»",
                    values = "کبیر($ch)=${kabir(ch)} وضعی=${wadi(ch)}"
                )
            }
        }
        return out to TraceSection(
            title = "۳) بسط ملفوظی از جدول تلفظ",
            method = "bast_malfozi",
            table = "جدول ملفوظی",
            resultRow = out.joinToString(""),
            rows = rows
        )
    }

    private fun traceTakhlis(letters: List<Char>): Pair<List<Char>, TraceSection> {
        val seen = LinkedHashSet<Char>()
        val rows = mutableListOf<LetterTrace>()
        letters.forEachIndexed { i, ch ->
            val first = ch !in seen
            if (first) {
                seen += ch
                rows += LetterTrace(
                    index = seen.size,
                    letter = ch,
                    method = "تخلیص (حذف مکرر)",
                    table = "سطر ملفوظی",
                    source = "اولین وقوع در جایگاه ${i + 1}",
                    formula = "اگر حرف قبلاً نیامده باشد نگه دار، وگرنه حذف",
                    values = "نگه داشته شد"
                )
            } else {
                rows += LetterTrace(
                    index = 0,
                    letter = ch,
                    method = "تخلیص (حذف مکرر)",
                    table = "سطر ملفوظی",
                    source = "تکرار در جایگاه ${i + 1}",
                    formula = "حرف تکراری است → حذف از اساس",
                    values = "حذف شد"
                )
            }
        }
        val kept = seen.toList()
        return kept to TraceSection(
            title = "۴) تخلیص اساس",
            method = "takhlis",
            table = "سطر بسط ملفوظی",
            resultRow = kept.joinToString(""),
            rows = rows
        )
    }

    private fun traceNazira(letters: List<Char>, title: String, stepLabel: String): Pair<List<Char>, TraceSection> {
        val out = letters.map { naziraMap.getValue(it) }
        val rows = letters.mapIndexed { i, src ->
            val dst = naziraMap.getValue(src)
            LetterTrace(
                index = i + 1,
                letter = dst,
                method = "نظیره اسبع",
                table = "دایره اسبع (۱۴+۱۴)",
                source = "حرف «$src»",
                formula = "نظیره[$src] = $dst  (جفت اسبع)",
                values = "مبدأ: کبیر=${kabir(src)} وضعی=${wadi(src)} → نتیجه: کبیر=${kabir(dst)} وضعی=${wadi(dst)}"
            )
        }
        return out to TraceSection(
            title = title,
            method = stepLabel,
            table = "دایره اسبع / نظیره",
            resultRow = out.joinToString(""),
            rows = rows
        )
    }

    private fun traceMizan(letters: List<Char>, useMuakhkharSadr: Boolean): Pair<List<Char>, TraceSection> {
        val chars = letters.toList()
        val out = ArrayList<Char>()
        val rows = mutableListOf<LetterTrace>()
        var left = 0
        var right = chars.lastIndex
        var takeRight = useMuakhkharSadr
        var idx = 0
        val methodName = if (useMuakhkharSadr) "میزان چینشی: مؤخر و صدر" else "میزان چینشی: صدر و مؤخر"
        while (left <= right) {
            val fromEnd = takeRight
            val pickIndex = if (fromEnd) right else left
            val ch = chars[pickIndex]
            if (fromEnd) right-- else left++
            out += ch
            idx++
            rows += LetterTrace(
                index = idx,
                letter = ch,
                method = methodName,
                table = "سطر نظیره (چینش مکانی)",
                source = "برداشت از جایگاه اصلی ${pickIndex + 1}",
                formula = if (fromEnd) "یک حرف از آخر سطر" else "یک حرف از اول سطر",
                values = "ترتیب جدید #$idx ← قدیمی #${pickIndex + 1}"
            )
            takeRight = !takeRight
        }
        return out to TraceSection(
            title = "۶) میزان چینشی",
            method = if (useMuakhkharSadr) "muakhkhar_sadr" else "sadr_muakhkhar",
            table = "سطر نظیره",
            resultRow = out.joinToString(""),
            rows = rows
        )
    }

    private fun traceElements(letters: List<Char>, bal: Map<Element, ElementBalance>, dominant: Element): TraceSection {
        val rows = letters.mapIndexed { i, ch ->
            val el = elementOf(ch)
            val b = bal.getValue(el)
            LetterTrace(
                index = i + 1,
                letter = ch,
                method = "تفکیک عنصری اهطم",
                table = "دایره اهطم (آتش/باد/آب/خاک)",
                source = "حرف میزان «$ch»",
                formula = "حرف در گروه ${el.fa}: ${elements.getValue(el).joinToString(" ")}",
                values = "کبیر حرف=${kabir(ch)} | جمع کبیر ${el.fa}=${b.kabir} | تعداد=${b.count} | میزان%۲۸=${b.mizanMod28}"
            )
        } + listOf(
            LetterTrace(
                index = 0,
                letter = '★',
                method = "غلبه عنصری",
                table = "جمع کبیر عناصر سطر میزان",
                source = "مقایسه چهار عنصر",
                formula = "argmax(جمع کبیر عنصر)؛ در تساوی تعداد حروف",
                values = Element.entries.joinToString(" | ") {
                    val b = bal.getValue(it)
                    "${it.fa}:کبیر=${b.kabir}،تعداد=${b.count}،%۲۸=${b.mizanMod28}"
                } + " → غالب=${dominant.fa}"
            )
        )
        return TraceSection(
            title = "۷) میزان عنصری از جدول اهطم",
            method = "elemental_balance",
            table = "دایره اهطم",
            resultRow = "غالب: ${dominant.fa}",
            rows = rows
        )
    }

    private fun traceMustahasala(
        prepared: List<Char>,
        bal: Map<Element, ElementBalance>
    ): Pair<List<Char>, TraceSection> {
        val out = ArrayList<Char>()
        val rows = mutableListOf<LetterTrace>()
        prepared.forEachIndexed { i, ch ->
            val next = prepared.getOrNull(i + 1)
            val calc = measureWithMizanDetailed(ch, next, bal)
            out += calc.letter
            rows += LetterTrace(
                index = i + 1,
                letter = calc.letter,
                method = "مستحصله با سنجش میزان",
                table = "جدول وضعی ۱..۲۸ + میزان عنصری",
                source = "حرف میزان «$ch»" + (next?.let { " و حرف بعدی «$it»" } ?: " (بدون بعدی→ خودش)"),
                formula = calc.formula,
                values = "وضعی($ch)=${calc.a} وضعی(${next ?: ch})=${calc.b} حاصل=${calc.product} mod=${calc.mod} میزان_${calc.element.fa}=${calc.mizanMod28} → وضعی نهایی=${calc.finalWadi} → حرف=${calc.letter}"
            )
        }
        return out to TraceSection(
            title = "۸) مستحصله — حرف به حرف از جدول وضعی",
            method = "mustahasala / measure_with_mizan",
            table = "ابجد وضعی + میزان عنصری",
            resultRow = out.joinToString(""),
            rows = rows
        )
    }

    fun extractAnswer(
        question: String,
        useTakhlis: Boolean = true,
        useMuakhkharSadr: Boolean = true
    ): JafrResult {
        val sections = mutableListOf<TraceSection>()
        val steps = mutableListOf<String>()

        val (qLetters, sec1) = traceTokenize(question)
        sections += sec1
        steps += "حروف: ${qLetters.joinToString("")}"

        sections += traceAbjadValues(qLetters)

        val mad = madkhal(qLetters)
        steps += "مدخل کبیر=${mad.kabir} (=Σ کبیر) وسیط=${mad.wasit} (=کبیر%۱۲) صغیر=${mad.saghir} (=کبیر%۹)"
        sections += TraceSection(
            title = "۲ب) مداخل از جمع جدول کبیر",
            method = "madkhal",
            table = "ابجد کبیر",
            resultRow = "کبیر=${mad.kabir} وسیط=${mad.wasit} صغیر=${mad.saghir} اصغر=${mad.asghar}",
            rows = qLetters.mapIndexed { i, ch ->
                LetterTrace(
                    index = i + 1,
                    letter = ch,
                    method = "جمع مدخل کبیر",
                    table = "ابجد کبیر",
                    source = "حرف «$ch»",
                    formula = "کبیر[$ch] = ${kabir(ch)}",
                    values = "جمع جاری جزئی از Σ"
                )
            } + LetterTrace(
                index = 0,
                letter = 'Σ',
                method = "فرمول مداخل",
                table = "ابجد کبیر",
                source = "جمع کل حروف سؤال",
                formula = "کبیر=Σ | وسیط=Σ%۱۲ | صغیر=Σ%۹ (۰→۹) | اصغر=((Σ-۱)%۹)+۱",
                values = "Σ=${mad.kabir} وسیط=${mad.wasit} صغیر=${mad.saghir} اصغر=${mad.asghar} تعداد=${mad.letterCount} نقاط=${mad.points}"
            ).let { listOf(it) }
        )

        val (malfoziRow, sec3) = traceMalfozi(qLetters)
        sections += sec3
        steps += "بسط ملفوظی: ${malfoziRow.joinToString("")}"

        val asaas = if (useTakhlis) {
            val (kept, sec4) = traceTakhlis(malfoziRow)
            sections += sec4
            steps += "تخلیص: ${kept.joinToString("")}"
            kept
        } else {
            malfoziRow
        }

        val (naz, sec5) = traceNazira(asaas, "۵) نظیره اساس از دایره اسبع", "nazira")
        sections += sec5
        steps += "نظیره: ${naz.joinToString("")}"

        val (mizanRow, sec6) = traceMizan(naz, useMuakhkharSadr)
        sections += sec6
        steps += "میزان: ${mizanRow.joinToString("")}"

        val (dominant, elemental) = dominantElement(mizanRow)
        sections += traceElements(mizanRow, elemental, dominant)
        steps += "عنصر غالب: ${dominant.fa}"

        val (must, sec8) = traceMustahasala(mizanRow, elemental)
        sections += sec8
        steps += "مستحصله: ${must.joinToString("")}"

        val (spoken, sec9) = traceNazira(must, "۹) نامزد نطق = نظیره مستحصله", "nazira_final")
        sections += sec9
        steps += "نامزد نطق: ${spoken.joinToString("")}"

        val nature = natureByMod4(mad.kabir)
        sections += TraceSection(
            title = "۱۰) طبع مدخل از باقیمانده ۴",
            method = "nature_mod4",
            table = "نگاشت ۱→آتش ۲→خاک ۳→باد ۰→آب",
            resultRow = nature.fa,
            rows = listOf(
                LetterTrace(
                    index = 1,
                    letter = '٪',
                    method = "طبع مدخل",
                    table = "element_from_mod4",
                    source = "مدخل کبیر=${mad.kabir}",
                    formula = "${mad.kabir} % 4 = ${mad.kabir % 4} → ${nature.fa}",
                    values = "۱ آتش | ۲ خاک | ۳ باد | ۰ آب"
                )
            )
        )

        return JafrResult(
            questionLetters = qLetters,
            madakhil = mad,
            asaas = asaas,
            nazira = naz,
            mizanRow = mizanRow,
            elemental = elemental,
            dominant = dominant,
            natureMod4 = nature,
            mustahasala = must,
            spoken = spoken,
            steps = steps,
            sections = sections,
            letterTableRows = buildLetterTable(qLetters)
        )
    }

    private class MutableIntPair(var count: Int = 0, var kabir: Int = 0)
}
