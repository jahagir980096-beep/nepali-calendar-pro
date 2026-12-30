import {
  AD_MONTHS_EN,
  AD_MONTHS_SHORT,
  AD_REFERENCE_DATE,
  BS_END_YEAR,
  BS_MONTH_DAYS,
  BS_MONTHS_EN,
  BS_MONTHS_NP,
  BS_START_YEAR,
  WEEKDAYS_EN,
  WEEKDAYS_FULL_EN,
  WEEKDAYS_FULL_NP,
  WEEKDAYS_NP,
} from '../data/bsData';

export interface SimpleDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-32
}

const MS_PER_DAY = 86_400_000;
const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toNepaliDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => NEPALI_DIGITS[Number(d)]);
}

export function getDaysInBSMonth(year: number, month: number): number {
  const row = BS_MONTH_DAYS[year];
  if (!row || month < 1 || month > 12) return 30;
  return row[month - 1];
}

function adToUtcDayNumber(ad: SimpleDate): number {
  return Math.floor(Date.UTC(ad.year, ad.month - 1, ad.day) / MS_PER_DAY);
}

function utcDayNumberToAd(dayNum: number): SimpleDate {
  const dt = new Date(dayNum * MS_PER_DAY);
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

const REF_DAY_NUM = adToUtcDayNumber(AD_REFERENCE_DATE);

/**
 * Converts a Bikram Sambat (BS) date (2000–2090) to Gregorian (AD).
 * Returns null if out of supported range or invalid day.
 */
export function bsToAd(bs: SimpleDate): SimpleDate | null {
  if (bs.year < BS_START_YEAR || bs.year > BS_END_YEAR) return null;
  if (bs.month < 1 || bs.month > 12) return null;
  const maxDay = getDaysInBSMonth(bs.year, bs.month);
  if (bs.day < 1 || bs.day > maxDay) return null;

  let totalDays = 0;
  for (let y = BS_START_YEAR; y < bs.year; y++) {
    const months = BS_MONTH_DAYS[y];
    for (let m = 0; m < 12; m++) {
      totalDays += months[m];
    }
  }
  const curMonths = BS_MONTH_DAYS[bs.year];
  for (let m = 0; m < bs.month - 1; m++) {
    totalDays += curMonths[m];
  }
  totalDays += bs.day - 1;

  return utcDayNumberToAd(REF_DAY_NUM + totalDays);
}

/**
 * Converts a Gregorian (AD) date to Bikram Sambat (BS) (2000–2090).
 * Returns null if out of supported range.
 */
export function adToBs(ad: SimpleDate): SimpleDate | null {
  const targetDayNum = adToUtcDayNumber(ad);
  let remaining = targetDayNum - REF_DAY_NUM;
  if (remaining < 0) return null;

  for (let y = BS_START_YEAR; y <= BS_END_YEAR; y++) {
    const months = BS_MONTH_DAYS[y];
    for (let m = 0; m < 12; m++) {
      const daysInMonth = months[m];
      if (remaining < daysInMonth) {
        return {
          year: y,
          month: m + 1,
          day: remaining + 1,
        };
      }
      remaining -= daysInMonth;
    }
  }
  return null;
}

/**
 * Returns day of week index (0 = Sunday ... 6 = Saturday) for an AD date.
 */
export function getWeekdayFromAd(ad: SimpleDate): number {
  return new Date(Date.UTC(ad.year, ad.month - 1, ad.day)).getUTCDay();
}

export function getWeekdayFromBs(bs: SimpleDate): number | null {
  const ad = bsToAd(bs);
  return ad ? getWeekdayFromAd(ad) : null;
}

export function getTodayAd(now = new Date()): SimpleDate {
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export function getTodayBs(now = new Date()): SimpleDate {
  const ad = getTodayAd(now);
  return adToBs(ad) ?? { year: 2083, month: 9, day: 15 };
}

export function isSameDate(a: SimpleDate, b: SimpleDate): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

export function formatBsDateEn(bs: SimpleDate): string {
  return `${BS_MONTHS_EN[bs.month - 1]} ${bs.day}, ${bs.year}`;
}

export function formatBsDateNp(bs: SimpleDate): string {
  return `${BS_MONTHS_NP[bs.month - 1]} ${toNepaliDigits(bs.day)}, ${toNepaliDigits(bs.year)}`;
}

export function formatAdDateEn(ad: SimpleDate): string {
  return `${AD_MONTHS_EN[ad.month - 1]} ${ad.day}, ${ad.year}`;
}

export function formatAdDateShort(ad: SimpleDate): string {
  return `${AD_MONTHS_SHORT[ad.month - 1]} ${ad.day}, ${ad.year}`;
}

export function formatWeekdayEn(weekday: number, full = false): string {
  return full ? WEEKDAYS_FULL_EN[weekday] : WEEKDAYS_EN[weekday];
}

export function formatWeekdayNp(weekday: number, full = false): string {
  return full ? WEEKDAYS_FULL_NP[weekday] : WEEKDAYS_NP[weekday];
}

export function toIsoAdString(ad: SimpleDate): string {
  const mm = String(ad.month).padStart(2, '0');
  const dd = String(ad.day).padStart(2, '0');
  return `${ad.year}-${mm}-${dd}`;
}

export function parseIsoAdString(value: string): SimpleDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() + 1 !== month ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function formatClockWithSeconds(date: Date, use24Hour = false): {
  time: string;
  period: string;
} {
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  if (use24Hour) {
    return {
      time: `${String(hours).padStart(2, '0')}:${minutes}:${seconds}`,
      period: '24H',
    };
  }
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return {
    time: `${String(hours).padStart(2, '0')}:${minutes}:${seconds}`,
    period,
  };
}

export function getAdSpanForBsMonth(bsYear: number, bsMonth: number): string {
  const firstAd = bsToAd({ year: bsYear, month: bsMonth, day: 1 });
  const lastDay = getDaysInBSMonth(bsYear, bsMonth);
  const lastAd = bsToAd({ year: bsYear, month: bsMonth, day: lastDay });
  if (!firstAd || !lastAd) return '';
  if (firstAd.year === lastAd.year) {
    if (firstAd.month === lastAd.month) {
      return `${AD_MONTHS_SHORT[firstAd.month - 1]} ${firstAd.year}`;
    }
    return `${AD_MONTHS_SHORT[firstAd.month - 1]} – ${AD_MONTHS_SHORT[lastAd.month - 1]} ${firstAd.year}`;
  }
  return `${AD_MONTHS_SHORT[firstAd.month - 1]} ${firstAd.year} – ${AD_MONTHS_SHORT[lastAd.month - 1]} ${lastAd.year}`;
}
