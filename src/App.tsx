import { useEffect, useRef, useState } from 'react';
import { Download, Info, X } from 'lucide-react';
import { CalendarGrid } from './components/CalendarGrid';
import { DateConverter } from './components/DateConverter';
import { FestivalPanel } from './components/FestivalPanel';
import { RamadanPanel } from './components/RamadanPanel';
import { BottomGlassWidget } from './components/BottomGlassWidget';
import { AboutModal } from './components/AboutModal';
import { SimpleDate, getTodayAd, getTodayBs, isSameDate } from './utils/dateConverter';
import { UpdateInfo, checkForGitHubUpdate } from './utils/updateChecker';

const PROFILE_PHOTO_URL = './jahangir-profile.jpg';

export default function App() {
  const [now, setNow] = useState<Date>(() => new Date());
  const [nepaliMode, setNepaliMode] = useState(true);
  const [use24Hour, setUse24Hour] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [updateProgress, setUpdateProgress] = useState<NcpUpdateProgress>({
    status: 'idle',
    percent: 0,
  });

  const todayAd = getTodayAd(now);
  const todayBs = getTodayBs(now);

  const [viewYear, setViewYear] = useState<number>(todayBs.year);
  const [viewMonth, setViewMonth] = useState<number>(todayBs.month);
  const [selectedBs, setSelectedBs] = useState<SimpleDate>(todayBs);
  const prevTodayBsRef = useRef<SimpleDate>(todayBs);

  useEffect(() => {
    const syncNow = () => setNow(new Date());
    const id = window.setInterval(syncNow, 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncNow();
    };
    window.addEventListener('focus', syncNow);
    window.addEventListener('pageshow', syncNow);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', syncNow);
      window.removeEventListener('pageshow', syncNow);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Automatically follow the real system date when midnight passes or clock is corrected
  useEffect(() => {
    const prev = prevTodayBsRef.current;
    if (!isSameDate(prev, todayBs)) {
      if (viewYear === prev.year && viewMonth === prev.month) {
        setViewYear(todayBs.year);
        setViewMonth(todayBs.month);
      }
      if (isSameDate(selectedBs, prev)) {
        setSelectedBs(todayBs);
      }
      prevTodayBsRef.current = todayBs;
    }
  }, [todayBs, viewYear, viewMonth, selectedBs]);

  useEffect(() => {
    if (!photoOpen && !aboutOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (photoOpen) setPhotoOpen(false);
        else setAboutOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [photoOpen, aboutOpen]);

  const isElectron =
    typeof navigator !== 'undefined' && /Electron/i.test(navigator.userAgent);
  const isCapacitorNative =
    typeof window !== 'undefined' &&
    Boolean(
      (
        window as unknown as {
          Capacitor?: { isNativePlatform?: () => boolean };
        }
      ).Capacitor?.isNativePlatform?.()
    );
  const isMobile =
    typeof navigator !== 'undefined' &&
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  // Automatic app update check on launch (installed PC/Android apps only, not web preview)
  useEffect(() => {
    if (!isElectron && !isCapacitorNative) return;
    let active = true;
    checkForGitHubUpdate().then((info) => {
      if (active && info) setUpdateInfo(info);
    });
    return () => {
      active = false;
    };
  }, [isElectron, isCapacitorNative]);

  useEffect(() => {
    const cleanups: Array<() => void> = [];
    if (window.ncpUpdater) {
      cleanups.push(
        window.ncpUpdater.onProgress((payload) => {
          setUpdateProgress(payload);
        })
      );
    }
    const prevAndroidCb = window.__ncpAndroidUpdateProgress;
    window.__ncpAndroidUpdateProgress = (payload) => {
      setUpdateProgress(payload);
    };
    cleanups.push(() => {
      window.__ncpAndroidUpdateProgress = prevAndroidCb;
    });
    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  const hasAndroidUpdater = Boolean(isCapacitorNative && window.ncpAndroidUpdater);
  const hasElectronUpdater = Boolean(isElectron && window.ncpUpdater);
  const hasInAppUpdater = hasAndroidUpdater || hasElectronUpdater;

  const handleStartInAppUpdate = async () => {
    if (!updateInfo) return;
    if (hasAndroidUpdater && window.ncpAndroidUpdater) {
      const apkUrl = updateInfo.androidApkUrl;
      if (!apkUrl) {
        setUpdateProgress({
          status: 'error',
          percent: 0,
          error: nepaliMode ? 'नयाँ APK फाइल फेला परेन।' : 'APK file not found.',
        });
        return;
      }
      setUpdateProgress({ status: 'downloading', percent: 0, downloadedBytes: 0, totalBytes: 0 });
      window.ncpAndroidUpdater.startDownload(apkUrl);
      return;
    }

    const exeUrl = updateInfo.windowsExeUrl;
    if (!window.ncpUpdater || !exeUrl) {
      setUpdateProgress({
        status: 'error',
        percent: 0,
        error: nepaliMode ? 'नयाँ सेटअप फाइल फेला परेन।' : 'Setup file not found.',
      });
      return;
    }
    setUpdateProgress({ status: 'downloading', percent: 0, downloadedBytes: 0, totalBytes: 0 });
    await window.ncpUpdater.startDownload(exeUrl);
  };

  const handleCancelInAppUpdate = () => {
    if (hasAndroidUpdater && window.ncpAndroidUpdater) {
      window.ncpAndroidUpdater.cancelDownload();
    } else if (window.ncpUpdater) {
      window.ncpUpdater.cancelDownload();
    }
  };

  const handleInstallInAppUpdate = () => {
    if (hasAndroidUpdater && window.ncpAndroidUpdater) {
      window.ncpAndroidUpdater.installPending();
    } else if (window.ncpUpdater) {
      window.ncpUpdater.installAndRestart();
    }
  };

  const formatMb = (bytes?: number) => {
    if (!bytes || bytes <= 0) return '0';
    return (bytes / (1024 * 1024)).toFixed(1);
  };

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
    isCapacitorNative || isMobile
      ? updateInfo?.androidApkUrl || updateInfo?.releaseUrl || ''
      : updateInfo?.windowsExeUrl || updateInfo?.releaseUrl || '';

  return (
    <div className="app-backdrop">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark">
            <img
              src="./logo.png"
              alt="नेपाली पात्रो प्रो लोगो"
              className="brand-logo-img"
            />
          </div>
          <div className="brand-text">
            <h1>{nepaliMode ? 'नेपाली पात्रो प्रो' : 'NEPALI CALENDAR PRO'}</h1>
            <p className="brand-subtitle">
              {nepaliMode
                ? 'विक्रम संवत् · ई.सं. · हिजरी संवत् पात्रो'
                : 'नेपाली पात्रो · BS, AD & Hijri Calendar'}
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
              flexDirection: 'column',
              gap: 8,
              borderRadius: 14,
              background: 'rgba(255, 240, 242, 0.94)',
              borderColor: 'rgba(200, 30, 45, 0.34)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ fontSize: '0.82rem', color: '#5b0d15', fontWeight: 700 }}>
                {updateProgress.status === 'downloading'
                  ? nepaliMode
                    ? `अपडेट डाउनलोड हुँदैछ... ${updateProgress.percent}%`
                    : `Downloading update... ${updateProgress.percent}%`
                  : updateProgress.status === 'ready' && updateProgress.error === 'PERMISSION_NEEDED'
                    ? nepaliMode
                      ? 'कृपया "यो स्रोतबाट इन्स्टल अनुमति" खोलेर इन्स्टल गर्नुहोस्।'
                      : 'Please enable "Allow from this source", then tap Install.'
                    : updateProgress.status === 'installing' || updateProgress.status === 'ready'
                      ? nepaliMode
                        ? 'डाउनलोड पूरा भयो! इन्स्टल हुँदैछ...'
                        : 'Download complete! Installing...'
                      : updateProgress.status === 'error'
                        ? nepaliMode
                          ? `डाउनलोड असफल भयो: ${updateProgress.error || 'फेरि प्रयास गर्नुहोस्'}`
                          : `Download failed: ${updateProgress.error || 'Please try again'}`
                        : nepaliMode
                          ? `नयाँ अपडेट उपलब्ध छ: v${updateInfo.latestVersion}`
                          : `New update available: v${updateInfo.latestVersion}`}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {hasInAppUpdater ? (
                  updateProgress.status === 'downloading' ? (
                    <button
                      id="cancel-inapp-update-btn"
                      type="button"
                      className="pill-toggle"
                      onClick={handleCancelInAppUpdate}
                    >
                      {nepaliMode ? 'रद्द गर्नुहोस्' : 'Cancel'}
                    </button>
                  ) : updateProgress.status === 'ready' ? (
                    <button
                      id="install-inapp-update-btn"
                      type="button"
                      className="pill-toggle active"
                      onClick={handleInstallInAppUpdate}
                    >
                      {nepaliMode ? 'इन्स्टल गर्नुहोस्' : 'Install & Restart'}
                    </button>
                  ) : updateProgress.status === 'installing' ? null : (
                    <button
                      id="start-inapp-update-btn"
                      type="button"
                      className="pill-toggle active"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                      onClick={handleStartInAppUpdate}
                    >
                      <Download size={13} />
                      <span>
                        {updateProgress.status === 'error'
                          ? nepaliMode
                            ? 'फेरि डाउनलोड'
                            : 'Retry'
                          : nepaliMode
                            ? 'एपमै अपडेट गर्नुहोस्'
                            : 'Update Now'}
                      </span>
                    </button>
                  )
                ) : (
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
                )}
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 28, height: 28 }}
                  aria-label="Dismiss update banner"
                  onClick={() => {
                    if (updateProgress.status === 'downloading') {
                      handleCancelInAppUpdate();
                    }
                    setUpdateInfo(null);
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {updateProgress.status === 'downloading' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div
                  style={{
                    width: '100%',
                    height: 8,
                    borderRadius: 999,
                    background: 'rgba(200, 30, 45, 0.14)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.max(2, updateProgress.percent)}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: 'linear-gradient(90deg, #dc2c3c, #a51624)',
                      transition: 'width 0.15s ease',
                    }}
                  />
                </div>
                {updateProgress.totalBytes ? (
                  <div style={{ fontSize: '0.7rem', color: '#7d4a50', textAlign: 'right' }}>
                    {formatMb(updateProgress.downloadedBytes)} MB / {formatMb(updateProgress.totalBytes)} MB
                  </div>
                ) : null}
              </div>
            )}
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
          <FestivalPanel
            viewYear={viewYear}
            viewMonth={viewMonth}
            nepaliMode={nepaliMode}
            onSelectDate={handleJumpToBsDate}
          />
          <RamadanPanel
            todayAd={todayAd}
            nepaliMode={nepaliMode}
            onSelectDate={handleJumpToBsDate}
          />
          <DateConverter
            todayBs={todayBs}
            todayAd={todayAd}
            nepaliMode={nepaliMode}
            onJumpToBsDate={handleJumpToBsDate}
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
        onOpenPhoto={() => {
          setAboutOpen(false);
          setPhotoOpen(true);
        }}
      />

      <AboutModal
        open={aboutOpen}
        avatarUrl={PROFILE_PHOTO_URL}
        nepaliMode={nepaliMode}
        onClose={() => setAboutOpen(false)}
        onUpdateFound={(info) => {
          setUpdateInfo(info);
          setAboutOpen(false);
        }}
        onOpenPhoto={() => {
          setAboutOpen(false);
          setPhotoOpen(true);
        }}
      />

      {photoOpen && (
        <div
          id="photo-lightbox-backdrop"
          className="photo-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={nepaliMode ? 'जहाँगीरको फोटो' : 'Jahagir Photo'}
          onClick={() => setPhotoOpen(false)}
        >
          <div className="photo-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              id="photo-lightbox-close-btn"
              type="button"
              className="icon-btn photo-lightbox-close"
              onClick={() => setPhotoOpen(false)}
              aria-label={nepaliMode ? 'बन्द गर्नुहोस्' : 'Close'}
            >
              <X size={16} />
            </button>
            <img
              src={PROFILE_PHOTO_URL}
              alt="Jahagir"
              className="photo-lightbox-img"
            />
            <div className="photo-lightbox-meta">
              <div className="photo-lightbox-name">
                {nepaliMode ? 'जहाँगीर (Jahagir)' : 'Jahagir'}
              </div>
              <a href="tel:+9779800961009" className="photo-lightbox-phone">
                +9779800961009
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
