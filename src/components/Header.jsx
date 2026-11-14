import { Plus } from 'lucide-react';

export default function Header() {
  return (
    <header className="header">
      <div className="header__brand">
        <span className="header__logo" aria-hidden="true">
          <Plus strokeWidth={4} />
        </span>
        <div>
          <h1 className="header__title">Emergency Code Spin</h1>
          <p className="header__subtitle">Spin · name the code · reveal the answer</p>
        </div>
      </div>
    </header>
  );
}
