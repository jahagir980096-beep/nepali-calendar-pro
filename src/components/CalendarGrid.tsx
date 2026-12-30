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

const YEARS = Array.from({ length: BS_END_YEAR - BS_START_YEAR + 1 }, (_, i) => BS_START_YEAR + i);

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
  const daysInMonth = getDaysInBSMonth(viewYear, viewMonth);
  const firstAd = bsToAd({ year: viewYear, month: viewMonth, day: 1 });
  const firstWeekday = firstAd ? getWeekdayFromAd(firstAd) : 0;
  const adSpan = getAdSpanForBsMonth(viewYear, viewMonth);

  const handlePrev = () => {
    if (viewMonth === 1) {
      if (viewYear > BS_START_YEAR) onChangeMonth(viewYear - 1, 12);
    } else {
      onChangeMonth(viewYear, viewMonth - 1);
    }
  };

  const handleNext = () => {
    if (viewMonth === 12) {
      if (viewYear < BS_END_YEAR) onChangeMonth(viewYear + 1, 1);
    } else {
      onChangeMonth(viewYear, viewMonth + 1);
    }
  };

  const selectedAd = bsToAd(selectedBs);
  const selectedWeekday = selectedAd ? getWeekdayFromAd(selectedAd) : 0;
  const selectedFestivals = getFestivalsForDate(
    selectedBs.year,
    selectedBs.month,
    selectedBs.day
  );

  return (
    <section className="glass-card" aria-label="Nepali BS Calendar">
      <div className="cal-toolbar">
        <div className="cal-title-block">
          <h2 className="cal-heading">
            <span>
              {BS_MONTHS_EN[viewMonth - 1]} {viewYear}
            </span>
            <span className="cal-heading-np">
              {BS_MONTHS_NP[viewMonth - 1]} {toNepaliDigits(viewYear)}
            </span>
          </h2>
          <span className="cal-span">{adSpan} AD</span>
        </div>

        <div className="cal-controls">
          <select
            id="bs-year-select"
            className="glass-select"
            aria-label="Select BS year"
            value={viewYear}
            onChange={(e) => onChangeMonth(Number(e.target.value), viewMonth)}
          >
            {YEARS.map((y) => (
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
            onClick={onJumpToday}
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

      <div className="days-grid" role="grid">
        {Array.from({ length: firstWeekday }, (_, i) => (
          <div key={`empty-${i}`} className="day-cell empty" aria-hidden="true" />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const cellBs: SimpleDate = { year: viewYear, month: viewMonth, day };
          const cellAd = bsToAd(cellBs);
          const weekday = cellAd ? getWeekdayFromAd(cellAd) : (firstWeekday + i) % 7;
          const isSat = weekday === 6;
          const isToday = isSameDate(cellBs, todayBs);
          const isSelected = isSameDate(cellBs, selectedBs);
          const events = getFestivalsForDate(viewYear, viewMonth, day);
          const isHoliday = events.some((e) => e.isHoliday);

          return (
            <button
              key={day}
              type="button"
              id={`cal-day-${viewYear}-${viewMonth}-${day}`}
              className={[
                'day-cell',
                isSat ? 'saturday' : '',
                isHoliday ? 'holiday' : '',
                isToday ? 'today' : '',
                isSelected && !isToday ? 'selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => onSelectDate(cellBs)}
              aria-label={`${formatBsDateEn(cellBs)}, ${cellAd ? formatAdDateEn(cellAd) : ''}`}
            >
              {events.length > 0 && <span className="day-event-dot" aria-hidden="true" />}
              <span className={`day-bs ${nepaliMode ? 'np' : ''}`}>
                {nepaliMode ? toNepaliDigits(day) : day}
              </span>
              {events.length > 0 && (
                <span className="day-holiday-label" title={events[0].titleEn}>
                  {nepaliMode ? events[0].titleNp : events[0].titleEn}
                </span>
              )}
              <span className="day-ad">{cellAd ? cellAd.day : ''}</span>
            </button>
          );
        })}
      </div>

      <div className="selected-day-bar" aria-live="polite">
        <div>
          <div className="selected-day-primary">
            {nepaliMode ? formatBsDateNp(selectedBs) : formatBsDateEn(selectedBs)} BS ·{' '}
            {nepaliMode ? formatWeekdayNp(selectedWeekday, true) : formatWeekdayEn(selectedWeekday, true)}
          </div>
          <div className="selected-day-secondary">
            {selectedAd ? `${formatAdDateEn(selectedAd)} AD` : ''}
            {!nepaliMode ? ` · ${formatBsDateNp(selectedBs)}` : ` · ${formatBsDateEn(selectedBs)}`}
          </div>
        </div>
        {selectedFestivals.length > 0 && (
          <div className="event-chip">
            {nepaliMode ? selectedFestivals[0].titleNp : selectedFestivals[0].titleEn}
          </div>
        )}
      </div>
    </section>
  );
}
