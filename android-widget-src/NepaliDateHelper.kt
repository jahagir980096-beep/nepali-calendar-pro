package com.jahangir.nepalicalendarpro.widget

import java.util.Calendar
import java.util.Date

object NepaliDateHelper {
    private val NP_DIGITS = charArrayOf('०', '१', '२', '३', '४', '५', '६', '७', '८', '९')
    private val BS_MONTHS_NP = arrayOf(
        "वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज",
        "कात्तिक", "मंसिर", "पुष", "माघ", "फागुन", "चैत"
    )
    private val WEEKDAYS_NP = arrayOf(
        "आइतबार", "सोमबार", "मंगलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"
    )

    // Reference anchor verified: 2026-12-30 AD === Poush 15, 2083 BS
    private val BS_MONTH_DAYS_2083_2085 = mapOf(
        2083 to intArrayOf(31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30),
        2084 to intArrayOf(31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30),
        2085 to intArrayOf(31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30)
    )

    fun toNepaliDigits(input: String): String {
        val sb = StringBuilder(input.length)
        for (ch in input) {
            if (ch in '0'..'9') sb.append(NP_DIGITS[ch - '0']) else sb.append(ch)
        }
        return sb.toString()
    }

    fun getTodayBsNepali(date: Date): String {
        val anchor = Calendar.getInstance().apply {
            set(2026, Calendar.DECEMBER, 16, 0, 0, 0) // Poush 1, 2083 BS
            set(Calendar.MILLISECOND, 0)
        }
        val target = Calendar.getInstance().apply {
            time = date
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        val dayName = WEEKDAYS_NP[target.get(Calendar.DAY_OF_WEEK) - 1]
        var remaining = ((target.timeInMillis - anchor.timeInMillis) / 86_400_000L).toInt()
        var year = 2083
        var month = 9 // 1-indexed Poush
        while (remaining > 0) {
            val daysInMonth = BS_MONTH_DAYS_2083_2085[year]?.get(month - 1) ?: 30
            if (remaining < daysInMonth) break
            remaining -= daysInMonth
            month++
            if (month > 12) {
                month = 1
                year++
            }
        }
        val day = (remaining + 1).coerceAtLeast(1)
        return "वि.सं. ${toNepaliDigits(year.toString())} ${BS_MONTHS_NP[month - 1]} ${toNepaliDigits(day.toString())} · $dayName"
    }
}
