import { SimpleDate, adToBs, bsToAd, toNepaliDigits } from './dateConverter';

export interface HijriDate {
  year: number;
  month: number; // 1-12 (1=Muharram, 9=Ramadan, 10=Shawwal, 12=Dhu al-Hijjah)
  day: number; // 1-30
}

export interface IslamicEvent {
  titleEn: string;
  titleNp: string;
  hijriMonth: number;
  hijriDay: number;
  isHoliday?: boolean;
  isRamadan?: boolean;
}

export interface RamadanInfo {
  hijriYear: number;
  isRamadan: boolean;
  currentDay: number | null;
  totalDays: number;
  daysUntilStart: number;
  daysUntilEnd: number;
  startAd: SimpleDate;
  startBs: SimpleDate | null;
  endAd: SimpleDate;
  endBs: SimpleDate | null;
  eidAd: SimpleDate;
  eidBs: SimpleDate | null;
  shabeQadrAd: SimpleDate;
  shabeQadrBs: SimpleDate | null;
  shabeBaratAd: SimpleDate | null;
  shabeBaratBs: SimpleDate | null;
}

export const HIJRI_MONTHS_EN = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Awwal',
  'Jumada al-Thani',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah',
];

export const HIJRI_MONTHS_NP = [
  'मुहर्रम',
  'सफर',
  'रबीउल अव्वल',
  'रबीउल सानी',
  'जमादिउल अव्वल',
  'जमादिउल सानी',
  'रजब',
  'शाबान',
  'रमजान',
  'शव्वाल',
  'जिलकादा',
  'जिलहिज्जा',
];

const MS_PER_DAY = 86_400_000;

function createHijriFormatter(calendar: string): Intl.DateTimeFormat | null {
  try {
    const fmt = new Intl.DateTimeFormat(`en-u-ca-${calendar}`, {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
    const resolved = fmt.resolvedOptions().calendar;
    if (resolved && resolved.startsWith('islamic')) {
      return fmt;
    }
    return null;
  } catch {
    return null;
  }
}

const hijriFormatter =
  createHijriFormatter('islamic-umalqura') || createHijriFormatter('islamic-civil');

function addUtcDays(ad: SimpleDate, delta: number): SimpleDate {
  const dt = new Date(Date.UTC(ad.year, ad.month - 1, ad.day + delta, 12, 0, 0));
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

function diffUtcDays(from: SimpleDate, to: SimpleDate): number {
  const a = Date.UTC(from.year, from.month - 1, from.day);
  const b = Date.UTC(to.year, to.month - 1, to.day);
  return Math.round((b - a) / MS_PER_DAY);
}

/**
 * Pure tabular Islamic (civil) fallback if Intl Islamic calendar is unavailable.
 */
function adToHijriTabular(ad: SimpleDate): HijriDate {
  let y = ad.year;
  let m = ad.month;
  const d = ad.day;
  if (m < 3) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd =
    Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524;
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hm = Math.floor((24 * l) / 709);
  const hd = l - Math.floor((709 * hm) / 24);
  const hy = 30 * n + j - 30;
  return { year: hy, month: hm, day: hd };
}

export function adToHijri(ad: SimpleDate): HijriDate {
  if (hijriFormatter) {
    const dt = new Date(Date.UTC(ad.year, ad.month - 1, ad.day, 12, 0, 0));
    const parts = hijriFormatter.formatToParts(dt);
    const yearRaw = parts.find((p) => p.type === 'year')?.value ?? '';
    const monthRaw = parts.find((p) => p.type === 'month')?.value ?? '';
    const dayRaw = parts.find((p) => p.type === 'day')?.value ?? '';
    const year = parseInt(yearRaw, 10);
    const month = parseInt(monthRaw, 10);
    const day = parseInt(dayRaw, 10);
    if (
      Number.isFinite(year) &&
      Number.isFinite(month) &&
      Number.isFinite(day) &&
      month >= 1 &&
      month <= 12 &&
      day >= 1 &&
      day <= 30
    ) {
      return { year, month, day };
    }
  }
  return adToHijriTabular(ad);
}

export function formatHijriDateEn(h: HijriDate): string {
  return `${h.day} ${HIJRI_MONTHS_EN[h.month - 1]} ${h.year} AH`;
}

export function formatHijriDateNp(h: HijriDate): string {
  return `${toNepaliDigits(h.day)} ${HIJRI_MONTHS_NP[h.month - 1]} ${toNepaliDigits(h.year)} हि.सं.`;
}

export function formatHijriShort(h: HijriDate, nepaliMode: boolean): string {
  return nepaliMode
    ? `${toNepaliDigits(h.day)} ${HIJRI_MONTHS_NP[h.month - 1]}`
    : `${h.day} ${HIJRI_MONTHS_EN[h.month - 1]}`;
}

export function getHijriSpanForBsMonth(
  bsYear: number,
  bsMonth: number,
  totalBsDays: number,
  nepaliMode: boolean
): string {
  const firstAd = bsToAd({ year: bsYear, month: bsMonth, day: 1 });
  const lastAd = bsToAd({ year: bsYear, month: bsMonth, day: totalBsDays });
  if (!firstAd || !lastAd) return '';
  const h1 = adToHijri(firstAd);
  const h2 = adToHijri(lastAd);
  const months = nepaliMode ? HIJRI_MONTHS_NP : HIJRI_MONTHS_EN;
  const fmtYr = (y: number) => (nepaliMode ? toNepaliDigits(y) : String(y));
  const suffix = nepaliMode ? 'हि.सं.' : 'AH';

  if (h1.year === h2.year && h1.month === h2.month) {
    return `${months[h1.month - 1]} ${fmtYr(h1.year)} ${suffix}`;
  }
  if (h1.year === h2.year) {
    return `${months[h1.month - 1]} – ${months[h2.month - 1]} ${fmtYr(h1.year)} ${suffix}`;
  }
  return `${months[h1.month - 1]} ${fmtYr(h1.year)} – ${months[h2.month - 1]} ${fmtYr(h2.year)} ${suffix}`;
}

const ISLAMIC_EVENTS: IslamicEvent[] = [
  { hijriMonth: 1, hijriDay: 1, titleEn: 'Islamic New Year (1 Muharram)', titleNp: 'हिजरी नयाँ वर्ष (१ मुहर्रम)' },
  { hijriMonth: 1, hijriDay: 10, titleEn: 'Ashura (10 Muharram)', titleNp: 'मुहर्रम / आशुरा' },
  { hijriMonth: 3, hijriDay: 12, titleEn: 'Eid Milad-un-Nabi', titleNp: 'इद मिलादुन्नबी (मुस्लिम समुदाय बिदा)', isHoliday: true },
  { hijriMonth: 7, hijriDay: 27, titleEn: 'Shab-e-Miraj', titleNp: 'शब-ए-मेराज' },
  { hijriMonth: 8, hijriDay: 15, titleEn: 'Shab-e-Barat', titleNp: 'शब-ए-बरात' },
  { hijriMonth: 9, hijriDay: 1, titleEn: 'Ramadan Begins (1st Roza)', titleNp: 'रमजान सुरु (पहिलो रोजा)', isRamadan: true },
  { hijriMonth: 9, hijriDay: 27, titleEn: 'Laylatul Qadr (Shab-e-Qadr)', titleNp: 'शब-ए-कदर (२७ रमजान)', isRamadan: true },
  { hijriMonth: 10, hijriDay: 1, titleEn: 'Eid-ul-Fitr (1 Shawwal)', titleNp: 'ईद उल फित्र', isHoliday: true },
  { hijriMonth: 12, hijriDay: 9, titleEn: 'Day of Arafah', titleNp: 'यौम-ए-अराफा' },
  { hijriMonth: 12, hijriDay: 10, titleEn: 'Eid-ul-Adha (Bakra Eid)', titleNp: 'बकरईद / ईद उल अजहा', isHoliday: true },
];

export function getIslamicEventsForDate(ad: SimpleDate): IslamicEvent[] {
  const h = adToHijri(ad);
  return ISLAMIC_EVENTS.filter((e) => e.hijriMonth === h.month && e.hijriDay === h.day);
}

/**
 * Calculates full active/upcoming Ramadan schedule and exact day countdown from todayAd.
 */
export function getRamadanInfo(todayAd: SimpleDate): RamadanInfo {
  const todayHijri = adToHijri(todayAd);
  let startAd = todayAd;

  if (todayHijri.month === 9) {
    // Walk back to 1 Ramadan of current year
    for (let i = 0; i < 35; i++) {
      const candidate = addUtcDays(todayAd, -i);
      const ch = adToHijri(candidate);
      if (ch.month === 9 && ch.day === 1) {
        startAd = candidate;
        break;
      }
    }
  } else {
    // Walk forward to next 1 Ramadan
    for (let i = 1; i < 400; i++) {
      const candidate = addUtcDays(todayAd, i);
      const ch = adToHijri(candidate);
      if (ch.month === 9 && ch.day === 1) {
        startAd = candidate;
        break;
      }
    }
  }

  const startHijri = adToHijri(startAd);
  // Find exact end (last day of Ramadan) and Eid (1 Shawwal)
  let endAd = addUtcDays(startAd, 28);
  let eidAd = addUtcDays(startAd, 29);
  for (let i = 28; i <= 32; i++) {
    const candidate = addUtcDays(startAd, i);
    const ch = adToHijri(candidate);
    if (ch.month === 10 && ch.day === 1) {
      eidAd = candidate;
      endAd = addUtcDays(candidate, -1);
      break;
    }
  }

  const totalDays = diffUtcDays(startAd, eidAd);
  const shabeQadrAd = addUtcDays(startAd, 26); // 27 Ramadan

  // Find Shab-e-Barat (15 Sha'ban) right before this Ramadan (typically ~14–16 days before 1 Ramadan)
  let shabeBaratAd: SimpleDate | null = null;
  for (let i = 10; i <= 25; i++) {
    const candidate = addUtcDays(startAd, -i);
    const ch = adToHijri(candidate);
    if (ch.month === 8 && ch.day === 15) {
      shabeBaratAd = candidate;
      break;
    }
  }

  const isRamadan = todayHijri.month === 9;
  const daysUntilStart = isRamadan ? 0 : Math.max(0, diffUtcDays(todayAd, startAd));
  const daysUntilEnd = isRamadan ? Math.max(0, diffUtcDays(todayAd, eidAd)) : totalDays;

  return {
    hijriYear: startHijri.year,
    isRamadan,
    currentDay: isRamadan ? todayHijri.day : null,
    totalDays,
    daysUntilStart,
    daysUntilEnd,
    startAd,
    startBs: adToBs(startAd),
    endAd,
    endBs: adToBs(endAd),
    eidAd,
    eidBs: adToBs(eidAd),
    shabeQadrAd,
    shabeQadrBs: adToBs(shabeQadrAd),
    shabeBaratAd,
    shabeBaratBs: shabeBaratAd ? adToBs(shabeBaratAd) : null,
  };
}

/**
 * Finds the exact Gregorian (AD) date corresponding to day 1 of a given Hijri month,
 * and returns all consecutive AD days belonging solely to that single Hijri month (29 or 30 days).
 */
export function getHijriMonthDays(hijriYear: number, hijriMonth: number): SimpleDate[] {
  // Approximate Gregorian date using standard Islamic epoch (JD ~1948439.5) + year/month offset
  const approxMonths = (hijriYear - 1) * 12 + (hijriMonth - 1);
  const approxDays = Math.round(approxMonths * 29.530588853);
  let cursor = addUtcDays({ year: 622, month: 7, day: 16 }, approxDays);

  // Move cursor into the target (hijriYear, hijriMonth) safely
  for (let i = 0; i < 60; i++) {
    const h = adToHijri(cursor);
    const diffMonths = (hijriYear - h.year) * 12 + (hijriMonth - h.month);
    if (diffMonths === 0) break;
    cursor = addUtcDays(cursor, diffMonths > 0 ? 15 : -15);
  }

  // Walk back to day 1 of the exact target month
  let startAd = cursor;
  for (let i = 0; i < 35; i++) {
    const prev = addUtcDays(startAd, -1);
    const ph = adToHijri(prev);
    if (ph.year === hijriYear && ph.month === hijriMonth) {
      startAd = prev;
    } else {
      break;
    }
  }

  // Collect every consecutive day strictly within (hijriYear, hijriMonth)
  const days: SimpleDate[] = [];
  for (let i = 0; i < 31; i++) {
    const d = addUtcDays(startAd, i);
    const h = adToHijri(d);
    if (h.year === hijriYear && h.month === hijriMonth) {
      days.push(d);
    } else if (days.length > 0) {
      break;
    }
  }
  return days;
}

