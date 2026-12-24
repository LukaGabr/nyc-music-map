import type { ReactNode } from "react";
import "./SiteHeader.css";

// Which panel shows on all but big screens. Big screens always show the map, never the list.
export type MobileView = "map" | "list";

interface SiteHeaderProps {
  mobileView: MobileView;
  onMobileViewChange: (mobileView: MobileView) => void;
  // The search box, shown between the title and the toggle.
  children: ReactNode;
}

function SiteHeader({ mobileView, onMobileViewChange, children }: SiteHeaderProps) {
  return (
    <header className="site-header">
      {/* The page's one <h1>. The logo is decorative (empty alt), since the name sits right next to it. */}
      <h1 className="site-header__title">
        <img className="site-header__logo" src="/segno-logo-square.svg" alt="" />
        NYC Music Map
      </h1>

      {children}

      {/* Hidden on big screens by CSS: switch between the map and the list.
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
