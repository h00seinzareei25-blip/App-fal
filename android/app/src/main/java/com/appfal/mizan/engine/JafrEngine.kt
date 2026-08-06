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
    val steps: List<String>
) {
    fun joined(chars: List<Char>) = chars.joinToString("")
}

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

    fun measureWithMizan(
        ch: Char,
        next: Char?,
        elementMizan: Map<Element, ElementBalance>
    ): Char {
        val a = wadi(ch)
        val b = next?.let { wadi(it) } ?: a
        val product = a * b
        var mod = product % 28
        if (product > 28) mod = (mod - 1).mod(28)
        if (mod == 0) mod = 28
        var value = mod + a - elementMizan.getValue(elementOf(ch)).mizanMod28
        value = ((value - 1).mod(28)) + 1
        return letterFromWadi(value)
    }

    fun mustahasalaRow(
        prepared: List<Char>,
        elementMizan: Map<Element, ElementBalance>
    ): List<Char> = prepared.mapIndexed { i, ch ->
        val next = prepared.getOrNull(i + 1)
        measureWithMizan(ch, next, elementMizan)
    }

    fun extractAnswer(
        question: String,
        useTakhlis: Boolean = true,
        useMuakhkharSadr: Boolean = true
    ): JafrResult {
        val steps = mutableListOf<String>()
        val qLetters = tokenize(question)
        steps += "حروف: ${qLetters.joinToString("")}"

        val mad = madkhal(qLetters)
        steps += "مدخل کبیر=${mad.kabir} وسیط=${mad.wasit} صغیر=${mad.saghir}"

        var asaas = bastMalfozi(qLetters)
        steps += "بسط ملفوظی: ${asaas.joinToString("")}"
        if (useTakhlis) {
            asaas = takhlis(asaas)
            steps += "تخلیص: ${asaas.joinToString("")}"
        }

        val naz = naziraRow(asaas)
        steps += "نظیره: ${naz.joinToString("")}"

        val mizanRow = if (useMuakhkharSadr) muakhkharSadr(naz) else sadrMuakhkhar(naz)
        steps += "میزان: ${mizanRow.joinToString("")}"

        val (dominant, elemental) = dominantElement(mizanRow)
        steps += "عنصر غالب: ${dominant.fa}"

        val must = mustahasalaRow(mizanRow, elemental)
        steps += "مستحصله: ${must.joinToString("")}"

        val spoken = naziraRow(must)
        steps += "نامزد نطق: ${spoken.joinToString("")}"

        return JafrResult(
            questionLetters = qLetters,
            madakhil = mad,
            asaas = asaas,
            nazira = naz,
            mizanRow = mizanRow,
            elemental = elemental,
            dominant = dominant,
            natureMod4 = natureByMod4(mad.kabir),
            mustahasala = must,
            spoken = spoken,
            steps = steps
        )
    }

    private class MutableIntPair(var count: Int = 0, var kabir: Int = 0)
}
