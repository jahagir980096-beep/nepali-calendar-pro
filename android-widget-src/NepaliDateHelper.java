package com.jahangir.nepalicalendarpro.widget;

import java.util.Calendar;
import java.util.Date;
import java.util.TimeZone;

/**
 * Accurate Bikram Sambat (BS) date converter for Android widget & notification.
 * Reference epoch: 2000-01-01 BS === 1943-04-14 AD (identical to web app bsData.ts).
 */
public final class NepaliDateHelper {
    private static final int BS_START_YEAR = 2000;
    private static final int BS_END_YEAR = 2090;
    private static final long MS_PER_DAY = 86_400_000L;
    private static final long REF_DAY_NUM;

    private static final char[] NP_DIGITS = {'०', '१', '२', '३', '४', '५', '६', '७', '८', '९'};
    private static final String[] BS_MONTHS_NP = {
        "वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज",
        "कात्तिक", "मंसिर", "पुष", "माघ", "फागुन", "चैत"
    };
    private static final String[] WEEKDAYS_NP = {
        "आइतबार", "सोमबार", "मंगलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"
    };
    private static final String[] HIJRI_MONTHS_NP = {
        "मुहर्रम", "सफर", "रबीउल अव्वल", "रबीउल सानी", "जमादिउल अव्वल", "जमादिउल सानी",
        "रजब", "शाबान", "रमजान", "शव्वाल", "जिलकादा", "जिलहिज्जा"
    };

    // Exact copy of BS_MONTH_DAYS from src/data/bsData.ts (2000..2090 BS)
    private static final int[][] BS_MONTH_DAYS = {
        {30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31}, // 2000
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2001
        {31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2002
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2003
        {30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31}, // 2004
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2005
        {31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2006
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2007
        {31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31}, // 2008
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2009
        {31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2010
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2011
        {31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30}, // 2012
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2013
        {31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2014
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2015
        {31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30}, // 2016
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2017
        {31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2018
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31}, // 2019
        {31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30}, // 2020
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2021
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30}, // 2022
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31}, // 2023
        {31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30}, // 2024
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2025
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2026
        {30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31}, // 2027
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2028
        {31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30}, // 2029
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2030
        {30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31}, // 2031
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2032
        {31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2033
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2034
        {30, 32, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31}, // 2035
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2036
        {31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2037
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2038
        {31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30}, // 2039
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2040
        {31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2041
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2042
        {31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30}, // 2043
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2044
        {31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2045
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2046
        {31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30}, // 2047
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2048
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30}, // 2049
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31}, // 2050
        {31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30}, // 2051
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2052
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30}, // 2053
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31}, // 2054
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2055
        {31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30}, // 2056
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2057
        {30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31}, // 2058
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2059
        {31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2060
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2061
        {30, 32, 31, 32, 31, 31, 29, 30, 29, 30, 29, 31}, // 2062
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2063
        {31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2064
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2065
        {31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31}, // 2066
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2067
        {31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2068
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2069
        {31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30}, // 2070
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2071
        {31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30}, // 2072
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31}, // 2073
        {31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30}, // 2074
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2075
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30}, // 2076
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31}, // 2077
        {31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30}, // 2078
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2079
        {31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30}, // 2080
        {31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 29, 31}, // 2081
        {31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30}, // 2082
        {31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30}, // 2083
        {31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30}, // 2084
        {31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30}, // 2085
        {30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30}, // 2086
        {31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30}, // 2087
        {30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30}, // 2088
        {30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30}, // 2089
        {30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30}  // 2090
    };

    static {
        Calendar ref = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        ref.clear();
        ref.set(1943, Calendar.APRIL, 14, 0, 0, 0);
        REF_DAY_NUM = Math.floorDiv(ref.getTimeInMillis(), MS_PER_DAY);
    }

    private NepaliDateHelper() {}

    public static final class BsDateParts {
        public final int year;
        public final int month; // 1..12
        public final int day;   // 1..32
        public final int weekdayIndex; // 0=Sun..6=Sat

        public BsDateParts(int year, int month, int day, int weekdayIndex) {
            this.year = year;
            this.month = month;
            this.day = day;
            this.weekdayIndex = weekdayIndex;
        }

        public String yearLabelNp() {
            return "वि.सं. " + toNepaliDigits(String.valueOf(year));
        }

        public String monthDayNp() {
            return BS_MONTHS_NP[month - 1] + " " + toNepaliDigits(String.valueOf(day));
        }

        public String weekdayNp() {
            return WEEKDAYS_NP[weekdayIndex];
        }

        public String monthDayYearWeekdayNp() {
            return BS_MONTHS_NP[month - 1]
                    + " "
                    + toNepaliDigits(String.valueOf(day))
                    + ", "
                    + toNepaliDigits(String.valueOf(year))
                    + " · "
                    + weekdayNp();
        }

        public String fullNp() {
            return yearLabelNp() + " " + monthDayNp() + " · " + weekdayNp();
        }
    }

    public static String toNepaliDigits(String input) {
        StringBuilder sb = new StringBuilder(input.length());
        for (int i = 0; i < input.length(); i++) {
            char ch = input.charAt(i);
            if (ch >= '0' && ch <= '9') {
                sb.append(NP_DIGITS[ch - '0']);
            } else {
                sb.append(ch);
            }
        }
        return sb.toString();
    }

    public static BsDateParts getTodayBs(Date date) {
        Calendar local = Calendar.getInstance();
        local.setTime(date);
        int adYear = local.get(Calendar.YEAR);
        int adMonth = local.get(Calendar.MONTH);
        int adDay = local.get(Calendar.DAY_OF_MONTH);
        int weekday = local.get(Calendar.DAY_OF_WEEK) - 1; // 0=Sun..6=Sat

        Calendar utc = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        utc.clear();
        utc.set(adYear, adMonth, adDay, 0, 0, 0);
        long targetDayNum = Math.floorDiv(utc.getTimeInMillis(), MS_PER_DAY);
        long remaining = targetDayNum - REF_DAY_NUM;

        if (remaining < 0) {
            return new BsDateParts(2083, 9, 15, weekday);
        }

        for (int y = BS_START_YEAR; y <= BS_END_YEAR; y++) {
            int[] months = BS_MONTH_DAYS[y - BS_START_YEAR];
            for (int m = 0; m < 12; m++) {
                int dm = months[m];
                if (remaining < dm) {
                    return new BsDateParts(y, m + 1, (int) remaining + 1, weekday);
                }
                remaining -= dm;
            }
        }
        return new BsDateParts(2083, 9, 15, weekday);
    }

    /**
     * Accurate Hijri date in Nepali (uses ICU IslamicCalendar UMALQURA on Android 7+,
     * with clean tabular Hijri fallback for older devices).
     */
    public static String getHijriNp(Date date) {
        int hy = 0;
        int hm = 0;
        int hd = 0;

        if (android.os.Build.VERSION.SDK_INT >= 24) {
            try {
                android.icu.util.ULocale locale =
                        new android.icu.util.ULocale("en_US@calendar=islamic-umalqura");
                android.icu.util.Calendar hCal = android.icu.util.Calendar.getInstance(locale);
                hCal.setTime(date);
                hy = hCal.get(android.icu.util.Calendar.YEAR);
                hm = hCal.get(android.icu.util.Calendar.MONTH) + 1;
                hd = hCal.get(android.icu.util.Calendar.DAY_OF_MONTH);
            } catch (Throwable ignored) {
                hy = 0;
            }
        }

        if (hy <= 0 || hm < 1 || hm > 12 || hd < 1 || hd > 30) {
            Calendar local = Calendar.getInstance();
            local.setTime(date);
            int y = local.get(Calendar.YEAR);
            int m = local.get(Calendar.MONTH) + 1;
            int d = local.get(Calendar.DAY_OF_MONTH);
            int a = (14 - m) / 12;
            int y1 = y + 4800 - a;
            int m1 = m + 12 * a - 3;
            long jd = d + (153L * m1 + 2) / 5 + 365L * y1 + y1 / 4 - y1 / 100 + y1 / 400 - 32045;
            long l = jd - 1948440L + 10632L;
            long n = (l - 1) / 10631L;
            l = l - 10631L * n + 354L;
            long j = ((10985L - l) / 5316L) * ((50L * l) / 17719L)
                    + (l / 5670L) * ((43L * l) / 15238L);
            l = l - ((30L - j) / 15L) * ((17719L * j) / 50L)
                    - (j / 16L) * ((15238L * j) / 43L) + 29L;
            hm = (int) ((24L * l) / 709L);
            hd = (int) (l - (709L * hm) / 24L);
            hy = (int) (30L * n + j - 30L);
        }

        if (hm < 1) hm = 1;
        if (hm > 12) hm = 12;
        return toNepaliDigits(String.valueOf(hd))
                + " "
                + HIJRI_MONTHS_NP[hm - 1]
                + " "
                + toNepaliDigits(String.valueOf(hy));
    }
}
