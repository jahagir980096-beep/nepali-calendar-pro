import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  BS_END_YEAR,
  BS_MONTHS_EN,
  BS_MONTHS_NP,
  BS_START_YEAR,
  WEEKDAYS_EN,
  WEEKDAYS_NP,
} from '../data/bsData';
import { getFestivalsForDate } from '../data/festivals';
import {
  SimpleDate,
  adToBs,
  bsToAd,
  formatAdDateEn,
  formatBsDateEn,
  formatBsDateNp,
  formatWeekdayEn,
  formatWeekdayNp,
  getAdSpanForBsMonth,
  getDaysInBSMonth,
  getWeekdayFromAd,
  isSameDate,
  toNepaliDigits,
} from '../utils/dateConverter';
import {
  HIJRI_MONTHS_EN,
  HIJRI_MONTHS_NP,
  adToHijri,
  formatHijriDateEn,
  formatHijriDateNp,
  getHijriMonthDays,
  getHijriSpanForBsMonth,
  getIslamicEventsForDate,
} from '../utils/hijriConverter';

const AD_MONTHS_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const AD_YEARS = Array.from({ length: 2034 - 1944 + 1 }, (_, i) => 1944 + i);
const HIJRI_YEARS = Array.from({ length: 1456 - 1363 + 1 }, (_, i) => 1363 + i);
const BS_YEARS = Array.from(
  { length: BS_END_YEAR - BS_START_YEAR + 1 },
  (_, i) => BS_START_YEAR + i
);

type CalendarViewMode = 'all' | 'bs' | 'ad' | 'hijri';

interface CalendarGridProps {
  viewYear: number;
  viewMonth: number;
  todayBs: SimpleDate;
  selectedBs: SimpleDate;
  nepaliMode: boolean;
  onChangeMonth: (year: number, month: number) => void;
  onSelectDate: (bs: SimpleDate) => void;
  onJumpToday: () => void;
}

interface DayCellModel {
  key: string;
  id: string;
  bs: SimpleDate | null;
  ad: SimpleDate;
  hijri: { year: number; month: number; day: number };
  weekday: number;
  mainLabel: string;
  isToday: boolean;
  isSelected: boolean;
  isRamadanDay: boolean;
  events: ReturnType<typeof getFestivalsForDate>;
  islamicEvents: ReturnType<typeof getIslamicEventsForDate>;
}

export function CalendarGrid({
  viewYear,
  viewMonth,
  todayBs,
  selectedBs,
  nepaliMode,
  onChangeMonth,
  onSelectDate,
  onJumpToday,
}: CalendarGridProps) {
  const [viewMode, setViewMode] = useState<CalendarViewMode>('all');

  const todayAd = bsToAd(todayBs) ?? { year: 2026, month: 12, day: 31 };
  const todayHijri = adToHijri(todayAd);
  const selectedAd = bsToAd(selectedBs);
  const selectedHijri = selectedAd ? adToHijri(selectedAd) : null;

  // Independent month/year state for full single AD & Hijri month views
  const [adViewYear, setAdViewYear] = useState<number>(selectedAd?.year ?? todayAd.year);
  const [adViewMonth, setAdViewMonth] = useState<number>(selectedAd?.month ?? todayAd.month);
  const [hijriViewYear, setHijriViewYear] = useState<number>(
    selectedHijri?.year ?? todayHijri.year
  );
  const [hijriViewMonth, setHijriViewMonth] = useState<number>(
    selectedHijri?.month ?? todayHijri.month
  );
  const prevTodayAdRef = useRef(todayAd);
  const prevTodayHijriRef = useRef(todayHijri);

  useEffect(() => {
    const prevAd = prevTodayAdRef.current;
    if (!isSameDate(prevAd, todayAd)) {
      if (adViewYear === prevAd.year && adViewMonth === prevAd.month) {
        setAdViewYear(todayAd.year);
        setAdViewMonth(todayAd.month);
      }
      prevTodayAdRef.current = todayAd;
    }
    const prevH = prevTodayHijriRef.current;
    if (
      prevH.year !== todayHijri.year ||
      prevH.month !== todayHijri.month ||
      prevH.day !== todayHijri.day
    ) {
      if (hijriViewYear === prevH.year && hijriViewMonth === prevH.month) {
        setHijriViewYear(todayHijri.year);
        setHijriViewMonth(todayHijri.month);
      }
      prevTodayHijriRef.current = todayHijri;
    }
  }, [todayAd, todayHijri, adViewYear, adViewMonth, hijriViewYear, hijriViewMonth]);

  const handleModeChange = (nextMode: CalendarViewMode) => {
    setViewMode(nextMode);
    if (nextMode === 'ad') {
      const target = selectedAd ?? bsToAd({ year: viewYear, month: viewMonth, day: 1 }) ?? todayAd;
      setAdViewYear(target.year);
      setAdViewMonth(target.month);
    } else if (nextMode === 'hijri') {
      const targetAd = selectedAd ?? bsToAd({ year: viewYear, month: viewMonth, day: 1 }) ?? todayAd;
      const targetH = adToHijri(targetAd);
      setHijriViewYear(targetH.year);
      setHijriViewMonth(targetH.month);
    }
  };

  const handlePrev = () => {
    if (viewMode === 'ad') {
      if (adViewMonth === 1) {
        if (adViewYear > AD_YEARS[0]) {
          setAdViewYear(adViewYear - 1);
          setAdViewMonth(12);
        }
      } else {
        setAdViewMonth(adViewMonth - 1);
      }
      return;
    }
    if (viewMode === 'hijri') {
      if (hijriViewMonth === 1) {
        if (hijriViewYear > HIJRI_YEARS[0]) {
          setHijriViewYear(hijriViewYear - 1);
          setHijriViewMonth(12);
        }
      } else {
        setHijriViewMonth(hijriViewMonth - 1);
      }
      return;
    }
    if (viewMonth === 1) {
      if (viewYear > BS_START_YEAR) onChangeMonth(viewYear - 1, 12);
    } else {
      onChangeMonth(viewYear, viewMonth - 1);
    }
  };

  const handleNext = () => {
    if (viewMode === 'ad') {
      if (adViewMonth === 12) {
        if (adViewYear < AD_YEARS[AD_YEARS.length - 1]) {
          setAdViewYear(adViewYear + 1);
          setAdViewMonth(1);
        }
      } else {
        setAdViewMonth(adViewMonth + 1);
      }
      return;
    }
    if (viewMode === 'hijri') {
      if (hijriViewMonth === 12) {
        if (hijriViewYear < HIJRI_YEARS[HIJRI_YEARS.length - 1]) {
          setHijriViewYear(hijriViewYear + 1);
          setHijriViewMonth(1);
        }
      } else {
        setHijriViewMonth(hijriViewMonth + 1);
      }
      return;
    }
    if (viewMonth === 12) {
      if (viewYear < BS_END_YEAR) onChangeMonth(viewYear + 1, 1);
    } else {
      onChangeMonth(viewYear, viewMonth + 1);
    }
  };

  const handleTodayClick = () => {
    onJumpToday();
    setAdViewYear(todayAd.year);
    setAdViewMonth(todayAd.month);
    setHijriViewYear(todayHijri.year);
    setHijriViewMonth(todayHijri.month);
  };

  // Build cells strictly for the active calendar's SINGLE full month
  let firstWeekday = 0;
  let cells: DayCellModel[] = [];

  if (viewMode === 'ad') {
    const daysCount = new Date(Date.UTC(adViewYear, adViewMonth, 0)).getUTCDate();
    firstWeekday = new Date(Date.UTC(adViewYear, adViewMonth - 1, 1)).getUTCDay();
    cells = Array.from({ length: daysCount }, (_, i) => {
      const ad: SimpleDate = { year: adViewYear, month: adViewMonth, day: i + 1 };
      const bs = adToBs(ad);
      const hijri = adToHijri(ad);
      const weekday = getWeekdayFromAd(ad);
      return {
        key: `ad-${ad.year}-${ad.month}-${ad.day}`,
        id: `cal-day-ad-${ad.year}-${ad.month}-${ad.day}`,
        bs,
        ad,
        hijri,
        weekday,
        mainLabel: String(ad.day),
        isToday: isSameDate(ad, todayAd),
        isSelected: selectedAd ? isSameDate(ad, selectedAd) : false,
        isRamadanDay: hijri.month === 9,
        events: bs ? getFestivalsForDate(bs.year, bs.month, bs.day) : [],
        islamicEvents: getIslamicEventsForDate(ad),
      };
    });
  } else if (viewMode === 'hijri') {
    const hijriDays = getHijriMonthDays(hijriViewYear, hijriViewMonth);
    firstWeekday = hijriDays.length > 0 ? getWeekdayFromAd(hijriDays[0]) : 0;
    cells = hijriDays.map((ad, idx) => {
      const bs = adToBs(ad);
      const hDay = idx + 1;
      const hijri = { year: hijriViewYear, month: hijriViewMonth, day: hDay };
      const weekday = getWeekdayFromAd(ad);
      return {
        key: `hijri-${hijriViewYear}-${hijriViewMonth}-${hDay}`,
        id: `cal-day-hijri-${hijriViewYear}-${hijriViewMonth}-${hDay}`,
        bs,
        ad,
        hijri,
        weekday,
        mainLabel: nepaliMode ? toNepaliDigits(hDay) : String(hDay),
        isToday: isSameDate(ad, todayAd),
        isSelected: selectedAd ? isSameDate(ad, selectedAd) : false,
        isRamadanDay: hijriViewMonth === 9,
        events: bs ? getFestivalsForDate(bs.year, bs.month, bs.day) : [],
        islamicEvents: getIslamicEventsForDate(ad),
      };
    });
  } else {
    const daysInMonth = getDaysInBSMonth(viewYear, viewMonth);
    const firstAd = bsToAd({ year: viewYear, month: viewMonth, day: 1 });
    firstWeekday = firstAd ? getWeekdayFromAd(firstAd) : 0;
    cells = Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const bs: SimpleDate = { year: viewYear, month: viewMonth, day };
      const ad = bsToAd(bs) ?? todayAd;
      const hijri = adToHijri(ad);
      const weekday = getWeekdayFromAd(ad);
      return {
        key: `bs-${viewYear}-${viewMonth}-${day}`,
        id: `cal-day-${viewYear}-${viewMonth}-${day}`,
        bs,
        ad,
        hijri,
        weekday,
        mainLabel: nepaliMode ? toNepaliDigits(day) : String(day),
        isToday: isSameDate(bs, todayBs),
        isSelected: isSameDate(bs, selectedBs),
        isRamadanDay: hijri.month === 9,
        events: getFestivalsForDate(viewYear, viewMonth, day),
        islamicEvents: getIslamicEventsForDate(ad),
      };
    });
  }

  const bsDaysInView = getDaysInBSMonth(viewYear, viewMonth);
  const adSpan = getAdSpanForBsMonth(viewYear, viewMonth);
  const hijriSpan = getHijriSpanForBsMonth(viewYear, viewMonth, bsDaysInView, nepaliMode);

  const selectedWeekday = selectedAd ? getWeekdayFromAd(selectedAd) : 0;
  const selectedFestivals = getFestivalsForDate(
    selectedBs.year,
    selectedBs.month,
    selectedBs.day
  );
  const selectedIslamicEvents = selectedAd ? getIslamicEventsForDate(selectedAd) : [];

  return (
    <section className="glass-card" aria-label="Nepali BS Calendar">
      <div className="cal-toolbar">
        <div className="cal-title-block">
          {viewMode === 'ad' ? (
            <h2 className="cal-heading">
              <span>
                {AD_MONTHS_FULL[adViewMonth - 1]} {adViewYear} AD
              </span>
            </h2>
          ) : viewMode === 'hijri' ? (
            <h2 className="cal-heading">
              <span className="cal-heading-hijri">
                {nepaliMode
                  ? `${HIJRI_MONTHS_NP[hijriViewMonth - 1]} ${toNepaliDigits(hijriViewYear)} हि.सं.`
                  : `${HIJRI_MONTHS_EN[hijriViewMonth - 1]} ${hijriViewYear} AH`}
              </span>
            </h2>
          ) : (
            <>
              <h2 className="cal-heading">
                <span>
                  {BS_MONTHS_EN[viewMonth - 1]} {viewYear}
                </span>
                <span className="cal-heading-np">
                  {BS_MONTHS_NP[viewMonth - 1]} {toNepaliDigits(viewYear)}
                </span>
              </h2>
              {viewMode === 'all' && (
                <span className="cal-span">
                  {adSpan} AD{hijriSpan ? ` · ${hijriSpan}` : ''}
                </span>
              )}
            </>
          )}
        </div>

        <div className="cal-controls">
          {viewMode === 'ad' ? (
            <>
              <select
                id="ad-year-select"
                className="glass-select"
                aria-label="Select AD year"
                value={adViewYear}
                onChange={(e) => setAdViewYear(Number(e.target.value))}
              >
                {AD_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <select
                id="ad-month-select"
                className="glass-select"
                aria-label="Select AD month"
                value={adViewMonth}
                onChange={(e) => setAdViewMonth(Number(e.target.value))}
              >
                {AD_MONTHS_FULL.map((name, idx) => (
                  <option key={name} value={idx + 1}>
                    {name.slice(0, 3)}
                  </option>
                ))}
              </select>
            </>
          ) : viewMode === 'hijri' ? (
            <>
              <select
                id="hijri-year-select"
                className="glass-select"
                aria-label="Select Hijri year"
                value={hijriViewYear}
                onChange={(e) => setHijriViewYear(Number(e.target.value))}
              >
                {HIJRI_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {nepaliMode ? toNepaliDigits(y) : y}
                  </option>
                ))}
              </select>
              <select
                id="hijri-month-select"
                className="glass-select"
                aria-label="Select Hijri month"
                value={hijriViewMonth}
                onChange={(e) => setHijriViewMonth(Number(e.target.value))}
              >
                {HIJRI_MONTHS_EN.map((name, idx) => (
                  <option key={name} value={idx + 1}>
                    {nepaliMode ? HIJRI_MONTHS_NP[idx] : name}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <>
              <select
                id="bs-year-select"
                className="glass-select"
                aria-label="Select BS year"
                value={viewYear}
                onChange={(e) => onChangeMonth(Number(e.target.value), viewMonth)}
              >
                {BS_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {nepaliMode ? toNepaliDigits(y) : y}
                  </option>
                ))}
              </select>
              <select
                id="bs-month-select"
                className="glass-select"
                aria-label="Select BS month"
                value={viewMonth}
                onChange={(e) => onChangeMonth(viewYear, Number(e.target.value))}
              >
                {BS_MONTHS_EN.map((name, idx) => (
                  <option key={name} value={idx + 1}>
                    {nepaliMode ? BS_MONTHS_NP[idx] : name}
                  </option>
                ))}
              </select>
            </>
          )}

          <button
            id="cal-prev-btn"
            type="button"
            className="icon-btn"
            onClick={handlePrev}
            aria-label="Previous month"
          >
            <ChevronLeft size={16} />
          </button>

          <button
            id="cal-today-btn"
            type="button"
            className="btn-today"
            onClick={handleTodayClick}
          >
            {nepaliMode ? 'आज' : 'Today'}
          </button>

          <button
            id="cal-next-btn"
            type="button"
            className="icon-btn"
            onClick={handleNext}
            aria-label="Next month"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="cal-system-bar" role="tablist" aria-label="Calendar date system">
        {([
          { id: 'all', labelEn: 'All', labelNp: 'सबै' },
          { id: 'bs', labelEn: 'BS', labelNp: 'वि.सं.' },
          { id: 'ad', labelEn: 'AD', labelNp: 'ई.सं.' },
          { id: 'hijri', labelEn: 'Hijri', labelNp: 'हि.सं.' },
        ] as const).map((opt) => (
          <button
            key={opt.id}
            id={`cal-mode-${opt.id}`}
            type="button"
            role="tab"
            aria-selected={viewMode === opt.id}
            className={`cal-mode-pill ${opt.id === 'hijri' ? 'hijri' : ''} ${viewMode === opt.id ? 'active' : ''}`}
            onClick={() => handleModeChange(opt.id)}
          >
            {nepaliMode ? opt.labelNp : opt.labelEn}
          </button>
        ))}
      </div>

      <div className="weekday-row" role="row">
        {WEEKDAYS_EN.map((day, i) => (
          <div
            key={day}
            className={`weekday-cell ${i === 6 ? 'saturday' : ''}`}
            role="columnheader"
          >
            {nepaliMode ? WEEKDAYS_NP[i] : day}
            <span className="weekday-sub">{nepaliMode ? day : WEEKDAYS_NP[i]}</span>
          </div>
        ))}
      </div>

      <div className={`days-grid ${viewMode !== 'all' ? 'single-mode' : ''}`} role="grid">
        {Array.from({ length: firstWeekday }, (_, i) => (
          <div key={`empty-${i}`} className="day-cell empty" aria-hidden="true" />
        ))}

        {cells.map((cell) => {
          const isSat = cell.weekday === 6;
          const isHoliday =
            cell.events.some((e) => e.isHoliday) ||
            cell.islamicEvents.some((e) => e.isHoliday);
          const hasAnyEvent = cell.events.length > 0 || cell.islamicEvents.length > 0;
          const badgeTitleEn = cell.events[0]?.titleEn ?? cell.islamicEvents[0]?.titleEn ?? '';
          const badgeTitleNp = cell.events[0]?.titleNp ?? cell.islamicEvents[0]?.titleNp ?? '';

          return (
            <button
              key={cell.key}
              type="button"
              id={cell.id}
              className={[
                'day-cell',
                viewMode !== 'all' ? 'single-mode' : '',
                isSat ? 'saturday' : '',
                isHoliday ? 'holiday' : '',
                cell.isRamadanDay ? 'ramadan' : '',
                cell.isToday ? 'today' : '',
                cell.isSelected && !cell.isToday ? 'selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => {
                if (cell.bs) onSelectDate(cell.bs);
              }}
              aria-label={`${cell.bs ? formatBsDateEn(cell.bs) + ', ' : ''}${formatAdDateEn(cell.ad)}, ${formatHijriDateEn(cell.hijri)}`}
            >
              {hasAnyEvent && (
                <span
                  className={`day-event-dot ${cell.events.length === 0 && cell.islamicEvents.length > 0 ? 'islamic' : ''}`}
                  aria-hidden="true"
                />
              )}
              <span
                className={`day-bs ${nepaliMode && viewMode !== 'ad' ? 'np' : ''} ${viewMode === 'hijri' ? 'hijri-main' : ''}`}
              >
                {cell.mainLabel}
              </span>
              {hasAnyEvent && (
                <span
                  className={`day-holiday-label ${cell.events.length === 0 && cell.islamicEvents.length > 0 ? 'islamic' : ''}`}
                  title={nepaliMode ? badgeTitleNp : badgeTitleEn}
                >
                  {nepaliMode ? badgeTitleNp : badgeTitleEn}
                </span>
              )}
              {viewMode === 'all' && (
                <div className="day-sub-row">
                  <span className="day-ad">{cell.ad.day}</span>
                  <span
                    className={`day-hijri ${cell.isRamadanDay ? 'ramadan' : ''}`}
                    title={formatHijriDateEn(cell.hijri)}
                  >
                    {cell.isRamadanDay
                      ? nepaliMode
                        ? `र${toNepaliDigits(cell.hijri.day)}`
                        : `R${cell.hijri.day}`
                      : nepaliMode
                        ? toNepaliDigits(cell.hijri.day)
                        : cell.hijri.day}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="selected-day-bar" aria-live="polite">
        <div>
          {viewMode === 'ad' ? (
            <div className="selected-day-primary">
              {selectedAd ? `${formatAdDateEn(selectedAd)} AD` : ''} ·{' '}
              {nepaliMode
                ? formatWeekdayNp(selectedWeekday, true)
                : formatWeekdayEn(selectedWeekday, true)}
            </div>
          ) : viewMode === 'hijri' ? (
            <div className="selected-day-primary" style={{ color: '#0b5a46' }}>
              {selectedHijri
                ? nepaliMode
                  ? formatHijriDateNp(selectedHijri)
                  : formatHijriDateEn(selectedHijri)
                : ''}{' '}
              ·{' '}
              {nepaliMode
                ? formatWeekdayNp(selectedWeekday, true)
                : formatWeekdayEn(selectedWeekday, true)}
            </div>
          ) : (
            <>
              <div className="selected-day-primary">
                {nepaliMode ? formatBsDateNp(selectedBs) : formatBsDateEn(selectedBs)} BS ·{' '}
                {nepaliMode
                  ? formatWeekdayNp(selectedWeekday, true)
                  : formatWeekdayEn(selectedWeekday, true)}
              </div>
              {viewMode === 'all' && (
                <div className="selected-day-secondary">
                  {selectedAd ? `${formatAdDateEn(selectedAd)} AD` : ''}
                  {selectedHijri
                    ? ` · ${nepaliMode ? formatHijriDateNp(selectedHijri) : formatHijriDateEn(selectedHijri)}`
                    : ''}
                  {!nepaliMode
                    ? ` · ${formatBsDateNp(selectedBs)}`
                    : ` · ${formatBsDateEn(selectedBs)}`}
                </div>
              )}
            </>
          )}
        </div>
        {(selectedFestivals.length > 0 ||
          selectedIslamicEvents.length > 0 ||
          selectedHijri?.month === 9) && (
          <div className="selected-chips">
            {selectedHijri?.month === 9 && (
              <div className="event-chip ramadan">
                {nepaliMode
                  ? `रमजान दिन ${toNepaliDigits(selectedHijri.day)}`
                  : `Ramadan Day ${selectedHijri.day}`}
              </div>
            )}
            {selectedFestivals.map((evt) => (
              <div key={evt.titleEn} className="event-chip">
                {nepaliMode ? evt.titleNp : evt.titleEn}
              </div>
            ))}
            {selectedIslamicEvents.map((evt) => (
              <div key={evt.titleEn} className="event-chip islamic">
                {nepaliMode ? evt.titleNp : evt.titleEn}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
