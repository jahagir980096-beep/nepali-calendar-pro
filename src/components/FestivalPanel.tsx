import { Sparkles } from 'lucide-react';
import { BS_MONTHS_EN, BS_MONTHS_NP } from '../data/bsData';
import { getFestivalsForMonth } from '../data/festivals';
import {
  SimpleDate,
  bsToAd,
  formatAdDateShort,
  getDaysInBSMonth,
  toNepaliDigits,
} from '../utils/dateConverter';
import { adToHijri, formatHijriShort, getIslamicEventsForDate } from '../utils/hijriConverter';

interface FestivalPanelProps {
  viewYear: number;
  viewMonth: number;
  nepaliMode: boolean;
  onSelectDate: (bs: SimpleDate) => void;
}

interface CombinedEvent {
  day: number;
  titleEn: string;
  titleNp: string;
  isHoliday?: boolean;
  isIslamic?: boolean;
}

export function FestivalPanel({
  viewYear,
  viewMonth,
  nepaliMode,
  onSelectDate,
}: FestivalPanelProps) {
  const nepaliFestivals: CombinedEvent[] = getFestivalsForMonth(viewYear, viewMonth).map((f) => ({
    day: f.day,
    titleEn: f.titleEn,
    titleNp: f.titleNp,
    isHoliday: f.isHoliday,
  }));

  const daysInMonth = getDaysInBSMonth(viewYear, viewMonth);
  const islamicEvents: CombinedEvent[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const ad = bsToAd({ year: viewYear, month: viewMonth, day: d });
    if (!ad) continue;
    for (const evt of getIslamicEventsForDate(ad)) {
      islamicEvents.push({
        day: d,
        titleEn: evt.titleEn,
        titleNp: evt.titleNp,
        isHoliday: evt.isHoliday,
        isIslamic: true,
      });
    }
  }

  const allEvents = [...nepaliFestivals, ...islamicEvents].sort((a, b) => a.day - b.day);

  return (
    <section className="glass-card" aria-label="Monthly Festivals and Holidays">
      <div className="card-header">
        <h2 className="card-title">
          <Sparkles size={16} />
          <span>
            {nepaliMode
              ? `${BS_MONTHS_NP[viewMonth - 1]}का पर्वहरू`
              : `${BS_MONTHS_EN[viewMonth - 1]} Festivals & Holidays`}
          </span>
        </h2>
      </div>

      {allEvents.length === 0 ? (
        <p className="empty-note">
          {nepaliMode
            ? `${BS_MONTHS_NP[viewMonth - 1]} ${toNepaliDigits(viewYear)} का लागि प्रमुख पर्वहरू सूचीबद्ध छैनन्।`
            : `No listed major fixed festivals for ${BS_MONTHS_EN[viewMonth - 1]} ${viewYear}.`}
        </p>
      ) : (
        <ul className="festival-list">
          {allEvents.map((event) => {
            const ad = bsToAd({ year: viewYear, month: viewMonth, day: event.day });
            const hijri = ad ? adToHijri(ad) : null;
            return (
              <li
                key={`${viewYear}-${viewMonth}-${event.day}-${event.titleEn}`}
                className="festival-item"
                style={{ cursor: 'pointer' }}
                onClick={() => onSelectDate({ year: viewYear, month: viewMonth, day: event.day })}
              >
                <div
                  className={`festival-date-badge ${event.isHoliday ? 'holiday' : event.isIslamic ? 'islamic' : ''}`}
                >
                  <span>{nepaliMode ? toNepaliDigits(event.day) : event.day}</span>
                </div>
                <div className="festival-info">
                  <div className="festival-title">
                    {nepaliMode ? event.titleNp : event.titleEn}
                  </div>
                  <div className="festival-sub">
                    {nepaliMode ? event.titleEn : event.titleNp}
                    {ad ? ` · ${formatAdDateShort(ad)}` : ''}
                    {hijri ? ` · ${formatHijriShort(hijri, nepaliMode)}` : ''}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
