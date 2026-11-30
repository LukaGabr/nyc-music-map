import "./SiteHeader.css";

// Which panel a phone shows. Desktop always shows both side by side.
export type MobileView = "map" | "list";

interface SiteHeaderProps {
  mobileView: MobileView;
  onMobileViewChange: (mobileView: MobileView) => void;
}

function SiteHeader({ mobileView, onMobileViewChange }: SiteHeaderProps) {
  return (
    <header className="site-header">
      {/* The page's one <h1>. The square is a placeholder for the real logo. */}
      <h1 className="site-header__title">
        <span className="site-header__logo" aria-hidden="true" />
        NYC Music Map
      </h1>

      <nav className="site-header__nav" aria-label="Main">
        <ul className="site-header__nav-list">
          <li>
            {/* aria-current="page" tells screen readers "you are here". */}
            <a className="site-header__nav-link" href="/" aria-current="page">
              Explore the map
            </a>
          </li>
        </ul>
      </nav>

      {/* Phones only (hidden on desktop by CSS): switch between the map and the list.
          aria-pressed marks which of the two toggle buttons is on. */}
      <div className="view-toggle" role="group" aria-label="Show">
        <button
          type="button"
          className="view-toggle__button"
          aria-pressed={mobileView === "map"}
          onClick={() => onMobileViewChange("map")}
        >
          Map
        </button>
        <button
          type="button"
          className="view-toggle__button"
          aria-pressed={mobileView === "list"}
          onClick={() => onMobileViewChange("list")}
        >
          List
        </button>
      </div>
    </header>
  );
}

export default SiteHeader;
