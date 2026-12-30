import { Phone, User, X } from 'lucide-react';

interface AboutModalProps {
  open: boolean;
  avatarUrl: string;
  nepaliMode: boolean;
  onClose: () => void;
}

export function AboutModal({ open, avatarUrl, nepaliMode, onClose }: AboutModalProps) {
  if (!open) return null;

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

        <div className="about-avatar-wrap">
          <img
            src={avatarUrl}
            alt="Jahagir — Creator of NEPALI CALENDAR PRO"
            className="about-avatar"
          />
        </div>

        <h2 id="about-modal-title" className="about-title">
          NEPALI CALENDAR PRO
        </h2>
        <p className="about-version">
          {nepaliMode ? 'नेपाली पात्रो · संस्करण १.०.०' : 'Bikram Sambat Calendar · v1.0.0'}
        </p>

        <div className="about-creator-card">
          <div className="about-row">
            <span className="about-row-icon" aria-hidden="true">
              <User size={15} />
            </span>
            <div>
              <div className="about-row-label">{nepaliMode ? 'निर्माता (Created by)' : 'Created by'}</div>
              <div className="about-row-value">Jahagir</div>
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

        <p className="about-desc">
          {nepaliMode
            ? 'वि.सं. २०००–२०९० सम्मको सही नेपाली पात्रो, BS ↔ AD मिति रूपान्तरण र चाडपर्वहरूको जानकारीसहित।'
            : 'Accurate Bikram Sambat calendar (2000–2090 BS), BS ↔ AD date converter, festivals, and live clock.'}
        </p>
      </div>
    </div>
  );
}
