package com.appfal.mizan

import com.appfal.mizan.engine.JafrEngine
import org.junit.Assert.assertEquals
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
}
