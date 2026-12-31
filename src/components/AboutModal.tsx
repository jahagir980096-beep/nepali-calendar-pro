import { useState } from 'react';
import { Download, Phone, RefreshCw, X } from 'lucide-react';
import {
  CURRENT_APP_VERSION,
  UpdateInfo,
  checkForGitHubUpdate,
} from '../utils/updateChecker';

interface AboutModalProps {
  open: boolean;
  avatarUrl: string;
  nepaliMode: boolean;
  onClose: () => void;
  onUpdateFound: (info: UpdateInfo) => void;
  onOpenPhoto: () => void;
}

export function AboutModal({
  open,
  avatarUrl,
  nepaliMode,
  onClose,
  onUpdateFound,
  onOpenPhoto,
}: AboutModalProps) {
  const [checking, setChecking] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleManualCheck = async () => {
    setChecking(true);
    setStatusMsg(null);
    const info = await checkForGitHubUpdate();
    setChecking(false);
    if (info) {
      onUpdateFound(info);
      setStatusMsg(
        nepaliMode
          ? `नयाँ अपडेट उपलब्ध छ: v${info.latestVersion}`
          : `New update available: v${info.latestVersion}`
      );
    } else {
      setStatusMsg(
        nepaliMode
          ? `तपाईंसँग नयाँ संस्करण (v${CURRENT_APP_VERSION}) छ।`
          : `You are up to date (v${CURRENT_APP_VERSION}).`
      );
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      onClick={onClose}
    >
      <div className="about-modal glass-card" onClick={(e) => e.stopPropagation()}>
        <button
          id="about-close-btn"
          type="button"
          className="icon-btn about-close-btn"
          onClick={onClose}
          aria-label="Close About"
        >
          <X size={16} />
        </button>

        <div className="about-logo-wrap">
          <img
            src="./logo.png"
            alt="नेपाली पात्रो प्रो लोगो"
            className="about-logo-img"
          />
        </div>

        <h2 id="about-modal-title" className="about-title">
          {nepaliMode ? 'नेपाली पात्रो प्रो' : 'NEPALI CALENDAR PRO'}
        </h2>
        <p className="about-version">
          {nepaliMode
            ? `नेपाली पात्रो · संस्करण ${CURRENT_APP_VERSION}`
            : `Bikram Sambat Calendar · v${CURRENT_APP_VERSION}`}
        </p>

        <button
          id="about-photo-preview-btn"
          type="button"
          className="about-avatar-btn"
          onClick={onOpenPhoto}
          title={nepaliMode ? 'फोटो ठूलो हेर्नुहोस्' : 'View full photo'}
          aria-label={nepaliMode ? 'फोटो ठूलो हेर्नुहोस्' : 'View full photo'}
        >
          <span className="about-avatar-wrap">
            <img
              src={avatarUrl}
              alt="Jahagir"
              className="about-avatar"
            />
          </span>
          <span className="about-avatar-tap-hint">
            {nepaliMode ? 'फोटो ठूलो हेर्न क्लिक गर्नुहोस्' : 'Click to enlarge photo'}
          </span>
        </button>

        <div className="about-creator-card">
          <div className="about-row">
            <button
              type="button"
              className="about-row-avatar-btn"
              onClick={onOpenPhoto}
              aria-label={nepaliMode ? 'फोटो ठूलो हेर्नुहोस्' : 'View full photo'}
            >
              <img
                src={avatarUrl}
                alt="Jahagir"
                className="about-row-avatar"
              />
            </button>
            <div>
              <div className="about-row-label">
                {nepaliMode ? 'निर्माता (Created by)' : 'Created by'}
              </div>
              <div className="about-row-value">{nepaliMode ? 'जहाँगीर (Jahagir)' : 'Jahagir'}</div>
            </div>
          </div>

          <a href="tel:+9779800961009" className="about-row about-phone-link">
            <span className="about-row-icon" aria-hidden="true">
              <Phone size={15} />
            </span>
            <div>
              <div className="about-row-label">{nepaliMode ? 'सम्पर्क नम्बर' : 'Contact'}</div>
              <div className="about-row-value">+9779800961009</div>
            </div>
          </a>
        </div>

        <button
          id="check-update-btn"
          type="button"
          className="pill-toggle"
          style={{
            width: '100%',
            marginBottom: 8,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
          onClick={handleManualCheck}
          disabled={checking}
        >
          {checking ? <RefreshCw size={13} /> : <Download size={13} />}
          <span>
            {checking
              ? nepaliMode
                ? 'जाँच हुँदैछ...'
                : 'Checking...'
              : nepaliMode
                ? 'अपडेट जाँच गर्नुहोस्'
                : 'Check for Updates'}
          </span>
        </button>

        {statusMsg && (
          <p className="about-version" style={{ margin: '0 0 10px', color: '#a51624', fontWeight: 700 }}>
            {statusMsg}
          </p>
        )}

        <p className="about-desc">
          {nepaliMode
            ? 'वि.सं. २०००–२०९० सम्मको सही नेपाली पात्रो, ई.सं. र हिजरी संवत् (रमजान सहित) तथा मिति रूपान्तरण र चाडपर्वहरूको जानकारी।'
            : 'Accurate Bikram Sambat (2000–2090 BS), English (AD), and Hijri calendar with Ramadan countdown, date converter, and festivals.'}
        </p>
      </div>
    </div>
  );
}
