package com.appfal.mizan.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val Ink = Color(0xFF0B1F1A)
val InkSoft = Color(0xFF143029)
val InkLift = Color(0xFF1C3B32)
val Saffron = Color(0xFFE2A83A)
val SaffronDim = Color(0xFFB8842A)
val Sand = Color(0xFFF3E6C8)
val Mist = Color(0xFF9BB5A8)
val Ember = Color(0xFFC45C26)

private val ColorScheme = darkColorScheme(
    primary = Saffron,
    onPrimary = Ink,
    secondary = Mist,
    onSecondary = Ink,
    background = Ink,
    onBackground = Sand,
    surface = InkSoft,
    onSurface = Sand,
    surfaceVariant = InkLift,
    onSurfaceVariant = Mist,
    outline = Mist.copy(alpha = 0.35f)
)

@Composable
fun MizanTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = ColorScheme,
        typography = androidx.compose.material3.Typography(
            displayLarge = TextStyle(
                fontFamily = FontFamily.Serif,
                fontWeight = FontWeight.Bold,
                fontSize = 54.sp,
                lineHeight = 60.sp,
                letterSpacing = (-0.5).sp,
                color = Sand
            ),
            headlineMedium = TextStyle(
                fontFamily = FontFamily.Serif,
                fontWeight = FontWeight.SemiBold,
                fontSize = 24.sp,
                color = Sand
            ),
            titleMedium = TextStyle(
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.Medium,
                fontSize = 16.sp,
                color = Sand
            ),
            bodyLarge = TextStyle(
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.Normal,
                fontSize = 17.sp,
                lineHeight = 28.sp,
                color = Sand
            ),
            bodyMedium = TextStyle(
                fontFamily = FontFamily.SansSerif,
                fontSize = 14.sp,
                lineHeight = 22.sp,
                color = Mist
            ),
            labelLarge = TextStyle(
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.SemiBold,
                fontSize = 16.sp,
                color = Ink
            )
        ),
        content = content
    )
}
