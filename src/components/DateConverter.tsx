import { useState } from 'react';
import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import { BS_END_YEAR, BS_MONTHS_EN, BS_MONTHS_NP, BS_START_YEAR } from '../data/bsData';
import {
  SimpleDate,
  adToBs,
  bsToAd,
  formatAdDateEn,
  formatBsDateEn,
  formatBsDateNp,
  formatWeekdayEn,
  formatWeekdayNp,
  getDaysInBSMonth,
  getWeekdayFromAd,
  parseIsoAdString,
  toIsoAdString,
  toNepaliDigits,
} from '../utils/dateConverter';

interface DateConverterProps {
  todayBs: SimpleDate;
  todayAd: SimpleDate;
  nepaliMode: boolean;
  onJumpToBsDate: (bs: SimpleDate) => void;
}

const BS_YEARS = Array.from(
  { length: BS_END_YEAR - BS_START_YEAR + 1 },
  (_, i) => BS_START_YEAR + i
);

export function DateConverter({
  todayBs,
  todayAd,
  nepaliMode,
  onJumpToBsDate,
}: DateConverterProps) {
  const [mode, setMode] = useState<'bs-to-ad' | 'ad-to-bs'>('bs-to-ad');

  const [bsYear, setBsYear] = useState(todayBs.year);
  const [bsMonth, setBsMonth] = useState(todayBs.month);
  const [bsDay, setBsDay] = useState(todayBs.day);

  const [adInput, setAdInput] = useState(toIsoAdString(todayAd));
  const [copied, setCopied] = useState(false);

  const maxBsDay = getDaysInBSMonth(bsYear, bsMonth);
  const clampedBsDay = Math.min(bsDay, maxBsDay);

  const convertedAd = bsToAd({ year: bsYear, month: bsMonth, day: clampedBsDay });
  const parsedAd = parseIsoAdString(adInput);
  const convertedBs = parsedAd ? adToBs(parsedAd) : null;

  const copyText =
    mode === 'bs-to-ad'
      ? convertedAd
        ? `${formatAdDateEn(convertedAd)} (${formatWeekdayEn(getWeekdayFromAd(convertedAd), true)})`
        : ''
      : convertedBs && parsedAd
        ? `${formatBsDateEn(convertedBs)} BS (${formatWeekdayEn(getWeekdayFromAd(parsedAd), true)})`
        : '';

  const handleCopy = async () => {
    if (!copyText) return;
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="glass-card" aria-label="BS and AD Date Converter">
      <div className="card-header">
        <h2 className="card-title">
          <ArrowLeftRight size={16} />
          <span>{nepaliMode ? 'मिति रूपान्तरण (BS ↔ AD)' : 'BS ↔ AD Date Converter'}</span>
        </h2>
      </div>

      <div className="mode-tabs" role="tablist" aria-label="Conversion direction">
        <button
          id="conv-tab-bs-ad"
          type="button"
          role="tab"
          aria-selected={mode === 'bs-to-ad'}
          className={`mode-tab ${mode === 'bs-to-ad' ? 'active' : ''}`}
          onClick={() => setMode('bs-to-ad')}
        >
          BS → AD
        </button>
        <button
          id="conv-tab-ad-bs"
          type="button"
          role="tab"
          aria-selected={mode === 'ad-to-bs'}
          className={`mode-tab ${mode === 'ad-to-bs' ? 'active' : ''}`}
          onClick={() => setMode('ad-to-bs')}
        >
          AD → BS
        </button>
      </div>

      {mode === 'bs-to-ad' ? (
        <div className="converter-fields">
          <label className="field-group">
            <span className="field-label">Year</span>
            <select
              id="conv-bs-year"
              className="field-input"
              value={bsYear}
              onChange={(e) => setBsYear(Number(e.target.value))}
            >
              {BS_YEARS.map((y) => (
                <option key={y} value={y}>
                  {nepaliMode ? toNepaliDigits(y) : y}
                </option>
              ))}
            </select>
          </label>

          <label className="field-group">
            <span className="field-label">Month</span>
            <select
              id="conv-bs-month"
              className="field-input"
              value={bsMonth}
              onChange={(e) => setBsMonth(Number(e.target.value))}
            >
              {BS_MONTHS_EN.map((m, idx) => (
                <option key={m} value={idx + 1}>
                  {nepaliMode ? BS_MONTHS_NP[idx] : m}
                </option>
              ))}
            </select>
          </label>

          <label className="field-group">
            <span className="field-label">Day</span>
            <select
              id="conv-bs-day"
              className="field-input"
              value={clampedBsDay}
              onChange={(e) => setBsDay(Number(e.target.value))}
            >
              {Array.from({ length: maxBsDay }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {nepaliMode ? toNepaliDigits(d) : d}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : (
        <div style={{ marginBottom: 12 }}>
          <label className="field-group">
            <span className="field-label">English Date (AD)</span>
            <input
              id="conv-ad-input"
              type="date"
              className="field-input"
              min="1943-04-14"
              max="2034-04-13"
              value={adInput}
              onChange={(e) => setAdInput(e.target.value)}
            />
          </label>
        </div>
      )}

      <div className="converter-result" aria-live="polite">
        <div>
          {mode === 'bs-to-ad' ? (
            convertedAd ? (
              <>
                <div className="result-label">Gregorian (AD)</div>
                <div className="result-value">{formatAdDateEn(convertedAd)}</div>
                <div className="result-sub">
                  {formatWeekdayEn(getWeekdayFromAd(convertedAd), true)} ·{' '}
                  {formatWeekdayNp(getWeekdayFromAd(convertedAd), true)}
                </div>
              </>
            ) : (
              <div className="empty-note">Date outside supported range (2000–2090 BS).</div>
            )
          ) : convertedBs && parsedAd ? (
            <>
              <div className="result-label">Bikram Sambat (BS)</div>
              <div className="result-value">
                {nepaliMode ? formatBsDateNp(convertedBs) : `${formatBsDateEn(convertedBs)} BS`}
              </div>
              <div className="result-sub">
                {nepaliMode ? `${formatBsDateEn(convertedBs)} BS` : formatBsDateNp(convertedBs)} ·{' '}
                {formatWeekdayEn(getWeekdayFromAd(parsedAd), true)}
              </div>
            </>
          ) : (
            <div className="empty-note">
              Pick a valid AD date between 1943-04-14 and 2034-04-13.
            </div>
          )}
        </div>

        <button
          id="conv-copy-btn"
          type="button"
          className="copy-btn"
          onClick={handleCopy}
          disabled={!copyText}
          aria-label="Copy converted date"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <button
        id="conv-view-in-cal-btn"
        type="button"
        className="pill-toggle"
        style={{ width: '100%', marginTop: 10 }}
        onClick={() => {
          const target =
            mode === 'bs-to-ad'
              ? { year: bsYear, month: bsMonth, day: clampedBsDay }
              : convertedBs;
          if (target) onJumpToBsDate(target);
        }}
      >
        {nepaliMode ? 'क्यालेन्डरमा हेर्नुहोस्' : 'Show on Calendar'}
      </button>
    </section>
  );
}
