import { MoonStar } from 'lucide-react';
import {
  SimpleDate,
  formatAdDateShort,
  formatBsDateEn,
  formatBsDateNp,
  toNepaliDigits,
} from '../utils/dateConverter';
import { getRamadanInfo } from '../utils/hijriConverter';

interface RamadanPanelProps {
  todayAd: SimpleDate;
  nepaliMode: boolean;
  onSelectDate: (bs: SimpleDate) => void;
}

export function RamadanPanel({ todayAd, nepaliMode, onSelectDate }: RamadanPanelProps) {
  const info = getRamadanInfo(todayAd);

  const formatBsShort = (bs: SimpleDate | null) => {
    if (!bs) return '';
    return nepaliMode ? formatBsDateNp(bs) : `${formatBsDateEn(bs)} BS`;
  };

  const rows: Array<{
    key: string;
    labelEn: string;
    labelNp: string;
    ad: SimpleDate;
    bs: SimpleDate | null;
    highlight?: boolean;
  }> = [];

  if (info.shabeBaratAd) {
    rows.push({
      key: 'shab-e-barat',
      labelEn: "Shab-e-Barat (15 Sha'ban)",
      labelNp: 'शब-ए-बरात (१५ शाबान)',
      ad: info.shabeBaratAd,
      bs: info.shabeBaratBs,
    });
  }

  rows.push(
    {
      key: 'ramadan-start',
      labelEn: 'Ramadan Starts (1st Roza)',
      labelNp: 'रमजान सुरु (पहिलो रोजा)',
      ad: info.startAd,
      bs: info.startBs,
      highlight: true,
    },
    {
      key: 'shab-e-qadr',
      labelEn: 'Shab-e-Qadr (27 Ramadan)',
      labelNp: 'शब-ए-कदर (२७ रमजान)',
      ad: info.shabeQadrAd,
      bs: info.shabeQadrBs,
    },
    {
      key: 'ramadan-end',
      labelEn: `Last Roza (${info.totalDays} Ramadan)`,
      labelNp: `अन्तिम रोजा (${toNepaliDigits(info.totalDays)} रमजान)`,
      ad: info.endAd,
      bs: info.endBs,
    },
    {
      key: 'eid-fitr',
      labelEn: 'Eid-ul-Fitr (1 Shawwal)',
      labelNp: 'ईद उल फित्र (१ शव्वाल)',
      ad: info.eidAd,
      bs: info.eidBs,
      highlight: true,
    }
  );

  return (
    <section className="glass-card ramadan-card" aria-label="Ramadan Calendar and Countdown">
      <div className="card-header">
        <h2 className="card-title ramadan-title">
          <MoonStar size={16} />
          <span>
            {nepaliMode
              ? `रमजान ${toNepaliDigits(info.hijriYear)} हि.सं.`
              : `Ramadan ${info.hijriYear} AH`}
          </span>
        </h2>
        <span className="ramadan-days-pill">
          {nepaliMode
            ? `जम्मा ${toNepaliDigits(info.totalDays)} रोजा`
            : `${info.totalDays} Roza Total`}
        </span>
      </div>

      <div className="ramadan-countdown">
        {info.isRamadan && info.currentDay !== null ? (
          <>
            <div className="ramadan-count-big">
              {nepaliMode
                ? `रोजा दिन ${toNepaliDigits(info.currentDay)} / ${toNepaliDigits(info.totalDays)}`
                : `Roza Day ${info.currentDay} of ${info.totalDays}`}
            </div>
            <div className="ramadan-count-sub">
              {nepaliMode
                ? `ईद उल फित्र आउन ${toNepaliDigits(info.daysUntilEnd)} दिन बाँकी`
                : `Eid-ul-Fitr in ${info.daysUntilEnd} ${info.daysUntilEnd === 1 ? 'day' : 'days'}`}
            </div>
          </>
        ) : (
          <>
            <div className="ramadan-count-big">
              {info.daysUntilStart === 1
                ? nepaliMode
                  ? 'रमजान भोलि सुरु हुँदैछ!'
                  : 'Ramadan Starts Tomorrow!'
                : nepaliMode
                  ? `रमजान सुरु हुन ${toNepaliDigits(info.daysUntilStart)} दिन बाँकी`
                  : `Ramadan Starts in ${info.daysUntilStart} Days`}
            </div>
            <div className="ramadan-count-sub">
              {nepaliMode
                ? `पहिलो रोजा: ${formatBsShort(info.startBs)} · ${formatAdDateShort(info.startAd)}`
                : `1st Roza: ${formatAdDateShort(info.startAd)}${info.startBs ? ` · ${formatBsDateEn(info.startBs)} BS` : ''}`}
            </div>
          </>
        )}
      </div>

      <ul className="ramadan-list">
        {rows.map((row) => (
          <li
            key={row.key}
            className={`ramadan-item ${row.highlight ? 'highlight' : ''}`}
            onClick={() => row.bs && onSelectDate(row.bs)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && row.bs) {
                e.preventDefault();
                onSelectDate(row.bs);
              }
            }}
          >
            <span className="ramadan-item-label">
              {nepaliMode ? row.labelNp : row.labelEn}
            </span>
            <span className="ramadan-item-dates">
              <strong>{formatAdDateShort(row.ad)}</strong>
              <span>{formatBsShort(row.bs)}</span>
            </span>
          </li>
        ))}
      </ul>

      <p className="ramadan-note">
        {nepaliMode
          ? 'चन्द्रमाको दर्शनअनुसार १ दिन तलमाथि हुन सक्छ।'
          : 'Expected dates; may vary by ±1 day based on moon sighting.'}
      </p>
    </section>
  );
}
