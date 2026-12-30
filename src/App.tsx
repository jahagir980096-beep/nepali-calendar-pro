import { useEffect, useState } from 'react';
import { CalendarDays, Download, Info, X } from 'lucide-react';
import { CalendarGrid } from './components/CalendarGrid';
import { DateConverter } from './components/DateConverter';
import { FestivalPanel } from './components/FestivalPanel';
import { BottomGlassWidget } from './components/BottomGlassWidget';
import { AboutModal } from './components/AboutModal';
import { SimpleDate, getTodayAd, getTodayBs } from './utils/dateConverter';
import { UpdateInfo, checkForGitHubUpdate } from './utils/updateChecker';

const PROFILE_PHOTO_URL = './jahangir-profile.jpg';

export default function App() {
  const [now, setNow] = useState<Date>(() => new Date());
  const [nepaliMode, setNepaliMode] = useState(true);
  const [use24Hour, setUse24Hour] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);

  const todayAd = getTodayAd(now);
  const todayBs = getTodayBs(now);

  const [viewYear, setViewYear] = useState<number>(todayBs.year);
  const [viewMonth, setViewMonth] = useState<number>(todayBs.month);
  const [selectedBs, setSelectedBs] = useState<SimpleDate>(todayBs);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Automatic GitHub Releases update check on app launch
  useEffect(() => {
    let active = true;
    checkForGitHubUpdate().then((info) => {
      if (active && info) setUpdateInfo(info);
    });
    return () => {
      active = false;
    };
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

  const preferredDownloadUrl =
    updateInfo?.windowsExeUrl || updateInfo?.androidApkUrl || updateInfo?.releaseUrl || '';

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

      {updateInfo && (
        <div
          id="auto-update-banner"
          role="status"
          style={{
            width: '100%',
            maxWidth: 1120,
            margin: '0 auto 6px',
            padding: '0 20px',
          }}
        >
          <div
            className="glass-card"
            style={{
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              borderRadius: 14,
              background: 'rgba(255, 240, 242, 0.9)',
              borderColor: 'rgba(200, 30, 45, 0.32)',
            }}
          >
            <div style={{ fontSize: '0.82rem', color: '#5b0d15', fontWeight: 600 }}>
              {nepaliMode
                ? `नयाँ अपडेट उपलब्ध छ: v${updateInfo.latestVersion} (GitHub Release)`
                : `New update available: v${updateInfo.latestVersion} on GitHub`}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <a
                href={preferredDownloadUrl}
                target="_blank"
                rel="noreferrer"
                className="pill-toggle active"
                style={{
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Download size={13} />
                <span>{nepaliMode ? 'अपडेट डाउनलोड' : 'Download'}</span>
              </a>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 28, height: 28 }}
                aria-label="Dismiss update banner"
                onClick={() => setUpdateInfo(null)}
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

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
        onUpdateFound={(info) => setUpdateInfo(info)}
      />
    </div>
  );
}
