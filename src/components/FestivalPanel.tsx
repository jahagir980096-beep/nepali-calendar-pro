import { Sparkles } from 'lucide-react';
import { BS_MONTHS_EN, BS_MONTHS_NP } from '../data/bsData';
import { getFestivalsForMonth } from '../data/festivals';
import { SimpleDate, bsToAd, formatAdDateShort, toNepaliDigits } from '../utils/dateConverter';

interface FestivalPanelProps {
  viewYear: number;
  viewMonth: number;
  nepaliMode: boolean;
  onSelectDate: (bs: SimpleDate) => void;
}

export function FestivalPanel({
  viewYear,
  viewMonth,
  nepaliMode,
  onSelectDate,
}: FestivalPanelProps) {
  const festivals = getFestivalsForMonth(viewYear, viewMonth);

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

      {festivals.length === 0 ? (
        <p className="empty-note">
          No listed major fixed festivals for {BS_MONTHS_EN[viewMonth - 1]} {viewYear}.
        </p>
      ) : (
        <ul className="festival-list">
          {festivals.map((event) => {
            const ad = bsToAd({ year: viewYear, month: viewMonth, day: event.day });
            return (
              <li
                key={`${viewYear}-${viewMonth}-${event.day}-${event.titleEn}`}
                className="festival-item"
                style={{ cursor: 'pointer' }}
                onClick={() => onSelectDate({ year: viewYear, month: viewMonth, day: event.day })}
              >
                <div className={`festival-date-badge ${event.isHoliday ? 'holiday' : ''}`}>
                  <span>{nepaliMode ? toNepaliDigits(event.day) : event.day}</span>
                </div>
                <div className="festival-info">
                  <div className="festival-title">
                    {nepaliMode ? event.titleNp : event.titleEn}
                  </div>
                  <div className="festival-sub">
                    {nepaliMode ? event.titleEn : event.titleNp}
                    {ad ? ` · ${formatAdDateShort(ad)}` : ''}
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
