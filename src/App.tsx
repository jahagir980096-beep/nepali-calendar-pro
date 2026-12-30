import { useEffect, useState } from 'react';
import { CalendarDays, Info } from 'lucide-react';
import { CalendarGrid } from './components/CalendarGrid';
import { DateConverter } from './components/DateConverter';
import { FestivalPanel } from './components/FestivalPanel';
import { BottomGlassWidget } from './components/BottomGlassWidget';
import { AboutModal } from './components/AboutModal';
import { SimpleDate, getTodayAd, getTodayBs } from './utils/dateConverter';

const PROFILE_PHOTO_URL = './jahangir-profile.jpg';

export default function App() {
  const [now, setNow] = useState<Date>(() => new Date());
  const [nepaliMode, setNepaliMode] = useState(true);
  const [use24Hour, setUse24Hour] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const todayAd = getTodayAd(now);
  const todayBs = getTodayBs(now);

  const [viewYear, setViewYear] = useState<number>(todayBs.year);
  const [viewMonth, setViewMonth] = useState<number>(todayBs.month);
  const [selectedBs, setSelectedBs] = useState<SimpleDate>(todayBs);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleChangeMonth = (year: number, month: number) => {
    setViewYear(year);
    setViewMonth(month);
  };

  const handleJumpToday = () => {
    const freshBs = getTodayBs(new Date());
    setViewYear(freshBs.year);
    setViewMonth(freshBs.month);
    setSelectedBs(freshBs);
  };

  const handleJumpToBsDate = (bs: SimpleDate) => {
    setViewYear(bs.year);
    setViewMonth(bs.month);
    setSelectedBs(bs);
  };

  return (
    <div className="app-backdrop">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <CalendarDays size={20} />
          </div>
          <div className="brand-text">
            <h1>{nepaliMode ? 'नेपाली पात्रो प्रो' : 'NEPALI CALENDAR PRO'}</h1>
            <p className="brand-subtitle">
              {nepaliMode
                ? 'विक्रम संवत् पात्रो · वि.सं. ↔ ई.सं. मिति रूपान्तरण'
                : 'नेपाली पात्रो · Bikram Sambat & BS/AD Converter'}
            </p>
          </div>
        </div>

        <div className="header-actions">
          <button
            id="toggle-lang-btn"
            type="button"
            className={`pill-toggle ${nepaliMode ? 'active' : ''}`}
            onClick={() => setNepaliMode((v) => !v)}
          >
            {nepaliMode ? 'नेपाली' : 'EN / ने'}
          </button>
          <button
            id="toggle-24h-btn"
            type="button"
            className={`pill-toggle ${use24Hour ? 'active' : ''}`}
            onClick={() => setUse24Hour((v) => !v)}
          >
            {use24Hour ? '24H' : '12H'}
          </button>
          <button
            id="header-about-btn"
            type="button"
            className="pill-toggle"
            onClick={() => setAboutOpen(true)}
            aria-label="About NEPALI CALENDAR PRO"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
          >
            <Info size={13} />
            <span>{nepaliMode ? 'बारेमा' : 'About'}</span>
          </button>
        </div>
      </header>

      <main className="app-main">
        <CalendarGrid
          viewYear={viewYear}
          viewMonth={viewMonth}
          todayBs={todayBs}
          selectedBs={selectedBs}
          nepaliMode={nepaliMode}
          onChangeMonth={handleChangeMonth}
          onSelectDate={setSelectedBs}
          onJumpToday={handleJumpToday}
        />

        <div className="side-stack">
          <DateConverter
            todayBs={todayBs}
            todayAd={todayAd}
            nepaliMode={nepaliMode}
            onJumpToBsDate={handleJumpToBsDate}
          />
          <FestivalPanel
            viewYear={viewYear}
            viewMonth={viewMonth}
            nepaliMode={nepaliMode}
            onSelectDate={handleJumpToBsDate}
          />
        </div>
      </main>

      <BottomGlassWidget
        now={now}
        todayBs={todayBs}
        todayAd={todayAd}
        nepaliMode={nepaliMode}
        use24Hour={use24Hour}
        avatarUrl={PROFILE_PHOTO_URL}
        onOpenAbout={() => setAboutOpen(true)}
      />

      <AboutModal
        open={aboutOpen}
        avatarUrl={PROFILE_PHOTO_URL}
        nepaliMode={nepaliMode}
        onClose={() => setAboutOpen(false)}
      />
    </div>
  );
}
