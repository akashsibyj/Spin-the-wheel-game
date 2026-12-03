import { useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import rmsLogo from '../assets/rms-logo.jpg';

/**
 * Organisation logo. Imported through Vite, so a missing file fails the build
 * instead of shipping a broken image. If it still fails at runtime (blocked,
 * corrupted, offline cache miss) we fall back to the plain cross mark.
 */
function OrgLogo() {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef(null);

  // Covers an error that happened before React attached onError (e.g. cached
  // broken response): a "complete" image with no pixels is a failed load.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <span className="header__logo" role="img" aria-label="Royal Medical Services">
        <Plus strokeWidth={4} aria-hidden="true" />
      </span>
    );
  }

  return (
    <span className="header__org">
      <img
        ref={imgRef}
        src={rmsLogo}
        alt="Royal Medical Services"
        width="135"
        height="171"
        decoding="async"
        draggable="false"
        onError={() => setFailed(true)}
      />
    </span>
  );
}

export default function Header() {
  return (
    <header className="header">
      <div className="header__brand">
        <OrgLogo />
        <div className="header__text">
          <h1 className="header__title">Emergency Code Spin</h1>
          <p className="header__subtitle">Spin · name the code · reveal the answer</p>
        </div>
      </div>
    </header>
  );
}
