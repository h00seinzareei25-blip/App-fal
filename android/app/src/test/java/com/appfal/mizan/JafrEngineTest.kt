package com.appfal.mizan

import com.appfal.mizan.engine.JafrEngine
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class JafrEngineTest {
    @Test
    fun tokenizePersianAndArabic() {
        assertEquals(listOf('ع', 'ل', 'ی'), JafrEngine.tokenize("علی"))
        assertEquals(listOf('ک', 'ج', 'ب', 'ز'), JafrEngine.tokenize("گچپژ"))
    }

    @Test
    fun madkhalAli() {
        val mad = JafrEngine.madkhal(JafrEngine.tokenize("علی"))
        assertEquals(110, mad.kabir)
        assertEquals(2, mad.saghir)
        assertEquals(2, mad.wasit)
    }

    @Test
    fun sadrMuakhkharOrder() {
        assertEquals(
            "اوبهجد".toList(),
            JafrEngine.sadrMuakhkhar("ابجدهو".toList())
        )
        assertEquals(
            "واهبدج".toList(),
            JafrEngine.muakhkharSadr("ابجدهو".toList())
        )
    }

    @Test
    fun extractAnswerPipeline() {
        val result = JafrEngine.extractAnswer("آیا این کار خیر است")
        assertTrue(result.questionLetters.isNotEmpty())
        assertTrue(result.madakhil.kabir > 0)
        assertEquals(result.mizanRow.size, result.mustahasala.size)
        assertTrue(result.steps.isNotEmpty())
    }

    @Test
    fun letterTracesExposeTableAndMethod() {
        val result = JafrEngine.extractAnswer("علی")
        assertTrue(result.sections.size >= 8)
        assertTrue(result.letterTableRows.isNotEmpty())

        val malfozi = result.sections.first { it.title.contains("ملفوظی") }
        assertTrue(malfozi.rows.isNotEmpty())
        assertTrue(malfozi.rows.all { it.table.contains("ملفوظی") })
        assertTrue(malfozi.rows.any { it.letter == 'ع' || it.source.contains("ع") })

        val nazira = result.sections.first { it.title.contains("نظیره اساس") }
        assertTrue(nazira.rows.all { it.method.contains("نظیره") && it.formula.contains("نظیره[") })

        val must = result.sections.first { it.title.contains("مستحصله") }
        assertFalse(must.rows.isEmpty())
        assertTrue(must.rows.all { it.formula.contains("وضعی") })
        assertTrue(must.rows.all { it.values.contains("حرف=") })
    }

    @Test
    fun referenceTableMatchesAbjadPrinciples() {
        val result = JafrEngine.extractAnswer("علی")
        val ain = result.letterTableRows.first { it.letter == 'ع' }
        assertEquals(70, ain.kabir)
        assertEquals(16, ain.wadi)
        assertEquals('ب', ain.nazira)
        assertEquals("عین", ain.malfozi)
    }
}
