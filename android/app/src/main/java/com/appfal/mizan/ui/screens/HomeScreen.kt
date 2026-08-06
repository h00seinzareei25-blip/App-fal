package com.appfal.mizan.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.slideInVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.appfal.mizan.engine.JafrEngine
import com.appfal.mizan.engine.JafrResult
import com.appfal.mizan.ui.theme.Ember
import com.appfal.mizan.ui.theme.Ink
import com.appfal.mizan.ui.theme.InkLift
import com.appfal.mizan.ui.theme.InkSoft
import com.appfal.mizan.ui.theme.Mist
import com.appfal.mizan.ui.theme.Saffron
import com.appfal.mizan.ui.theme.SaffronDim
import com.appfal.mizan.ui.theme.Sand

@Composable
fun HomeScreen() {
    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
        var question by remember { mutableStateOf("") }
        var result by remember { mutableStateOf<JafrResult?>(null) }
        var error by remember { mutableStateOf<String?>(null) }
        val heroAlpha by animateFloatAsState(
            targetValue = if (result == null) 1f else 0.72f,
            animationSpec = tween(500, easing = FastOutSlowInEasing),
            label = "heroAlpha"
        )

        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.linearGradient(
                        colors = listOf(Ink, InkSoft, InkLift),
                        start = Offset(0f, 0f),
                        end = Offset(900f, 1600f)
                    )
                )
        ) {
            Atmosphere()
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .statusBarsPadding()
                    .navigationBarsPadding()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 24.dp, vertical = 20.dp)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .alpha(heroAlpha),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "میزان",
                        color = Sand,
                        fontSize = 56.sp,
                        lineHeight = 62.sp,
                        textAlign = TextAlign.Center
                    )
                    Spacer(Modifier.height(8.dp))
                    Text(
                        text = "جواب سؤال را از تراز حروف بخوان",
                        color = Mist,
                        fontSize = 16.sp,
                        textAlign = TextAlign.Center
                    )
                }

                Spacer(Modifier.height(28.dp))

                QuestionField(
                    value = question,
                    onValueChange = {
                        question = it
                        error = null
                    }
                )

                if (error != null) {
                    Spacer(Modifier.height(8.dp))
                    Text(text = error!!, color = Ember, fontSize = 13.sp)
                }

                Spacer(Modifier.height(16.dp))

                Button(
                    onClick = {
                        val trimmed = question.trim()
                        if (trimmed.isEmpty()) {
                            error = "لطفاً سؤال را وارد کنید"
                            result = null
                        } else {
                            result = JafrEngine.extractAnswer(trimmed)
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(54.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Saffron,
                        contentColor = Ink
                    )
                ) {
                    Text(text = "استخراج جواب", fontSize = 17.sp)
                }

                Spacer(Modifier.height(28.dp))

                AnimatedVisibility(
                    visible = result != null,
                    enter = fadeIn(tween(420)) + slideInVertically(
                        animationSpec = tween(420),
                        initialOffsetY = { it / 6 }
                    )
                ) {
                    result?.let { ResultPanel(it) }
                }

                Spacer(Modifier.height(40.dp))
            }
        }
    }
}

@Composable
private fun Atmosphere() {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.radialGradient(
                    colors = listOf(Saffron.copy(alpha = 0.10f), Ink.copy(alpha = 0f)),
                    center = Offset(280f, 180f),
                    radius = 520f
                )
            )
    )
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.radialGradient(
                    colors = listOf(Mist.copy(alpha = 0.08f), Ink.copy(alpha = 0f)),
                    center = Offset(900f, 1400f),
                    radius = 700f
                )
            )
    )
}

@Composable
private fun QuestionField(value: String, onValueChange: (String) -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, Saffron.copy(alpha = 0.35f), RoundedCornerShape(16.dp))
            .background(Ink.copy(alpha = 0.35f), RoundedCornerShape(16.dp))
            .padding(horizontal = 16.dp, vertical = 14.dp)
    ) {
        Text(text = "سؤال", color = Saffron, fontSize = 13.sp)
        Spacer(Modifier.height(8.dp))
        BasicTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier
                .fillMaxWidth()
                .height(110.dp),
            textStyle = androidx.compose.ui.text.TextStyle(
                color = Sand,
                fontSize = 18.sp,
                lineHeight = 30.sp,
                textAlign = TextAlign.Right
            ),
            cursorBrush = SolidColor(Saffron),
            decorationBox = { inner ->
                if (value.isEmpty()) {
                    Text(
                        text = "مثلاً: آیا این کار خیر است؟",
                        color = Mist.copy(alpha = 0.7f),
                        fontSize = 16.sp
                    )
                }
                inner()
            }
        )
    }
}

@Composable
private fun ResultPanel(result: JafrResult) {
    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(text = "نتیجه میزان", color = Saffron, fontSize = 22.sp)

        MetricRow(
            "مدخل کبیر" to result.madakhil.kabir.toString(),
            "وسیط" to result.madakhil.wasit.toString(),
            "صغیر" to result.madakhil.saghir.toString()
        )

        ValueBlock("عنصر غالب", result.dominant.fa)
        ValueBlock("طبع مدخل (٪۴)", result.natureMod4.fa)
        ValueBlock("مستحصله", result.joined(result.mustahasala), emphasize = true)
        ValueBlock("نامزد نطق", result.joined(result.spoken), emphasize = true)

        Text(text = "مراحل", color = Mist, fontSize = 14.sp)
        result.steps.forEach { step ->
            Text(
                text = "• $step",
                color = Sand.copy(alpha = 0.88f),
                fontSize = 13.sp,
                lineHeight = 22.sp,
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Ink.copy(alpha = 0.28f), RoundedCornerShape(10.dp))
                    .padding(horizontal = 12.dp, vertical = 8.dp)
            )
        }

        Text(
            text = "نامزد نطق پیشنهاد خام حروفی است؛ تفسیر نهایی به قاعده و زبان سؤال وابسته است.",
            color = Mist.copy(alpha = 0.85f),
            fontSize = 12.sp,
            lineHeight = 20.sp
        )
    }
}

@Composable
private fun MetricRow(vararg items: Pair<String, String>) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        items.forEach { (label, value) ->
            Column(
                modifier = Modifier
                    .weight(1f)
                    .border(1.dp, Mist.copy(alpha = 0.25f), RoundedCornerShape(12.dp))
                    .padding(10.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(text = label, color = Mist, fontSize = 11.sp)
                Spacer(Modifier.height(4.dp))
                Text(text = value, color = Sand, fontSize = 18.sp)
            }
        }
    }
}

@Composable
private fun ValueBlock(label: String, value: String, emphasize: Boolean = false) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .border(
                width = 1.dp,
                color = if (emphasize) SaffronDim.copy(alpha = 0.55f) else Mist.copy(alpha = 0.22f),
                shape = RoundedCornerShape(14.dp)
            )
            .background(
                if (emphasize) Saffron.copy(alpha = 0.08f) else Ink.copy(alpha = 0.25f),
                RoundedCornerShape(14.dp)
            )
            .padding(14.dp)
    ) {
        Text(text = label, color = Mist, fontSize = 12.sp)
        Spacer(Modifier.height(6.dp))
        Text(
            text = value.ifEmpty { "—" },
            color = if (emphasize) Saffron else Sand,
            fontSize = if (emphasize) 22.sp else 16.sp,
            lineHeight = 32.sp
        )
    }
}
