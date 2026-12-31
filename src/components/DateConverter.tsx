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
import { adToHijri, formatHijriDateEn, formatHijriDateNp } from '../utils/hijriConverter';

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
  const activeAd = mode === 'bs-to-ad' ? convertedAd : parsedAd;
  const convertedHijri = activeAd ? adToHijri(activeAd) : null;

  const copyText =
    mode === 'bs-to-ad'
      ? convertedAd
        ? `${formatAdDateEn(convertedAd)} (${formatWeekdayEn(getWeekdayFromAd(convertedAd), true)})${convertedHijri ? ` · ${formatHijriDateEn(convertedHijri)}` : ''}`
        : ''
      : convertedBs && parsedAd
        ? `${formatBsDateEn(convertedBs)} BS (${formatWeekdayEn(getWeekdayFromAd(parsedAd), true)})${convertedHijri ? ` · ${formatHijriDateEn(convertedHijri)}` : ''}`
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
          <span>
            {nepaliMode ? 'मिति रूपान्तरण (वि.सं. · ई.सं. · हि.सं.)' : 'Date Converter (BS · AD · Hijri)'}
          </span>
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
          {nepaliMode ? 'वि.सं. → ई.सं.' : 'BS → AD'}
        </button>
        <button
          id="conv-tab-ad-bs"
          type="button"
          role="tab"
          aria-selected={mode === 'ad-to-bs'}
          className={`mode-tab ${mode === 'ad-to-bs' ? 'active' : ''}`}
          onClick={() => setMode('ad-to-bs')}
        >
          {nepaliMode ? 'ई.सं. → वि.सं.' : 'AD → BS'}
        </button>
      </div>

      {mode === 'bs-to-ad' ? (
        <div className="converter-fields">
          <label className="field-group">
            <span className="field-label">{nepaliMode ? 'वर्ष' : 'Year'}</span>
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
            <span className="field-label">{nepaliMode ? 'महिना' : 'Month'}</span>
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
            <span className="field-label">{nepaliMode ? 'गते' : 'Day'}</span>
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
            <span className="field-label">
              {nepaliMode ? 'अंग्रेजी मिति (ई.सं.)' : 'English Date (AD)'}
            </span>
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
        <div className="converter-result-copy">
          {mode === 'bs-to-ad' ? (
            convertedAd ? (
              <>
                <div className="result-label">
                  {nepaliMode ? 'ई.सं. (अंग्रेजी मिति)' : 'Gregorian (AD)'}
                </div>
                <div className="result-value">{formatAdDateEn(convertedAd)}</div>
                <div className="result-sub">
                  {formatWeekdayNp(getWeekdayFromAd(convertedAd), true)} ·{' '}
                  {formatWeekdayEn(getWeekdayFromAd(convertedAd), true)}
                </div>
                {convertedHijri && (
                  <div className="result-sub result-hijri">
                    {nepaliMode ? 'हिजरी संवत्: ' : 'Hijri: '}
                    {nepaliMode
                      ? formatHijriDateNp(convertedHijri)
                      : formatHijriDateEn(convertedHijri)}
                  </div>
                )}
              </>
            ) : (
              <div className="empty-note">
                {nepaliMode
                  ? 'समर्थित दायरा (वि.सं. २०००–२०९०) भित्रको मिति छान्नुहोस्।'
                  : 'Date outside supported range (2000–2090 BS).'}
              </div>
            )
          ) : convertedBs && parsedAd ? (
            <>
              <div className="result-label">
                {nepaliMode ? 'विक्रम संवत् (वि.सं.)' : 'Bikram Sambat (BS)'}
              </div>
              <div className="result-value">
                {nepaliMode ? formatBsDateNp(convertedBs) : `${formatBsDateEn(convertedBs)} BS`}
              </div>
              <div className="result-sub">
                {nepaliMode ? `${formatBsDateEn(convertedBs)} BS` : formatBsDateNp(convertedBs)} ·{' '}
                {formatWeekdayNp(getWeekdayFromAd(parsedAd), true)}
              </div>
              {convertedHijri && (
                <div className="result-sub result-hijri">
                  {nepaliMode ? 'हिजरी संवत्: ' : 'Hijri: '}
                  {nepaliMode
                    ? formatHijriDateNp(convertedHijri)
                    : formatHijriDateEn(convertedHijri)}
                </div>
              )}
            </>
          ) : (
            <div className="empty-note">
              {nepaliMode
                ? 'कृपया १९४३-०४-१४ देखि २०३४-०४-१३ भित्रको मिति छान्नुहोस्।'
                : 'Pick a valid AD date between 1943-04-14 and 2034-04-13.'}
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
          <span>{copied ? (nepaliMode ? 'कपी भयो' : 'Copied') : nepaliMode ? 'कपी' : 'Copy'}</span>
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
