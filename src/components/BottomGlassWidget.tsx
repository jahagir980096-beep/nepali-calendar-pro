import { Clock, Globe } from 'lucide-react';
import { BS_MONTHS_EN, BS_MONTHS_NP } from '../data/bsData';
import {
  SimpleDate,
  formatAdDateShort,
  formatClockWithSeconds,
  toNepaliDigits,
} from '../utils/dateConverter';
import { adToHijri, formatHijriShort } from '../utils/hijriConverter';

interface BottomGlassWidgetProps {
  now: Date;
  todayBs: SimpleDate;
  todayAd: SimpleDate;
  nepaliMode: boolean;
  use24Hour: boolean;
  avatarUrl: string;
  onOpenPhoto: () => void;
}

/**
 * Compact, single-row, four-column Red & White Liquid Glass bottom widget.
 * Part of the main application page (NOT a separate always-on-top desktop window).
 */
export function BottomGlassWidget({
  now,
  todayBs,
  todayAd,
  nepaliMode,
  use24Hour,
  avatarUrl,
  onOpenPhoto,
}: BottomGlassWidgetProps) {
  const clock = formatClockWithSeconds(now, use24Hour);
  const bsLabel = nepaliMode
    ? `${BS_MONTHS_NP[todayBs.month - 1]} ${toNepaliDigits(todayBs.day)}`
    : `${BS_MONTHS_EN[todayBs.month - 1]} ${todayBs.day}`;
  const adLabel = formatAdDateShort(todayAd);
  const hijriLabel = formatHijriShort(adToHijri(todayAd), nepaliMode);
  const displayClockTime = nepaliMode ? toNepaliDigits(clock.time) : clock.time;
  const displayPeriod = nepaliMode
    ? use24Hour
      ? '२४घ'
      : clock.period === 'PM'
        ? 'बेलुका'
        : 'बिहान'
    : clock.period;

  return (
    <div className="bottom-widget-wrapper">
      <footer
        className="bottom-glass-widget"
        id="compact-bottom-widget"
        aria-label="Live date, clock and profile bar"
      >
        {/* Column 1: Nepali BS date and month */}
        <div className="widget-col" id="widget-col-bs">
          <img
            src="./app-icon.png"
            alt=""
            className="widget-mini-logo"
            aria-hidden="true"
          />
          <div className="widget-copy">
            <span className="widget-kicker">
              {nepaliMode ? `वि.सं. ${toNepaliDigits(todayBs.year)}` : `BS ${todayBs.year}`}
            </span>
            <span className="widget-value">{bsLabel}</span>
          </div>
        </div>

        {/* Column 2: Live digital clock with seconds */}
        <div className="widget-col" id="widget-col-clock">
          <span className="widget-icon" aria-hidden="true">
            <Clock size={13} />
          </span>
          <div className="widget-copy">
            <span className="widget-kicker">{nepaliMode ? 'लाइभ समय' : 'Live Time'}</span>
            <span className="widget-value widget-clock-value" aria-live="off">
              <span>{displayClockTime}</span>
              <span className="widget-period">{displayPeriod}</span>
            </span>
          </div>
        </div>

        {/* Column 3: English AD & Hijri date */}
        <div className="widget-col" id="widget-col-ad">
          <span className="widget-icon" aria-hidden="true">
            <Globe size={13} />
          </span>
          <div className="widget-copy">
            <span className="widget-kicker">{nepaliMode ? 'ई.सं. / हि.सं.' : 'AD / Hijri'}</span>
            <span className="widget-value">{adLabel}</span>
            <span className="widget-sub-hijri">{hijriLabel}</span>
          </div>
        </div>

        {/* Column 4: Jahagir profile photo (opens full photo view only) */}
        <div className="widget-col" id="widget-col-profile">
          <button
            id="widget-profile-photo-btn"
            type="button"
            className="widget-avatar-btn"
            onClick={onOpenPhoto}
            title={nepaliMode ? 'फोटो ठूलो हेर्नुहोस्' : 'View full photo'}
            aria-label={nepaliMode ? 'जहाँगीरको फोटो हेर्नुहोस्' : 'View Jahagir photo'}
          >
            <img src={avatarUrl} alt="Jahagir" className="widget-avatar" />
            <span className="widget-copy" style={{ textAlign: 'left' }}>
              <span className="widget-avatar-name">{nepaliMode ? 'जहाँगीर' : 'Jahagir'}</span>
              <span className="widget-avatar-hint">{nepaliMode ? 'फोटो' : 'Photo'}</span>
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
}
