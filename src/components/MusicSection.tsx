import { NEW_TAB_LINK_PROPS } from "../lib/newTabLinkProps";
import type { Music } from "../types/place";
import "./MusicSection.css";

// A song or album to listen to, inside the details card: a record in its sleeve, the title,
// the artist and a link for each service.
function MusicSection({ music }: { music: Music }) {
  const musicLinks = [
    { serviceName: "Spotify", url: music.spotifyUrl },
    { serviceName: "Apple Music", url: music.appleMusicUrl },
  ];

  return (
    <div className="music-section">
      {/* 108px wide: the 72px sleeve, and 36px for the record to slide out. */}
      <svg viewBox="0 0 108 72" width="108" height="72" aria-hidden="true">
        {/* The record comes first, so the sleeve is drawn over it. */}
        <g className="music-section__record">
          <g className="music-section__spinning-record">
            <circle cx="62" cy="36" r="34" fill="var(--color-ink)" />
            <g fill="none" stroke="var(--color-ink-muted)" strokeWidth="0.75">
              <circle cx="62" cy="36" r="30" />
              <circle cx="62" cy="36" r="26" />
              <circle cx="62" cy="36" r="22" />
              <circle cx="62" cy="36" r="18" />
            </g>
            {/* Two streaks of light, so you can see the record spin. Turned 60 degrees, so one
                is on the visible part of the record when it rests. */}
            <path
              d="M62 36L54 3A34 34 0 0 1 70 3ZM62 36L70 69A34 34 0 0 1 54 69Z"
              transform="rotate(60 62 36)"
              fill="var(--color-surface)"
              fillOpacity="0.2"
            />
            {/* The light ring makes dark labels stand out on the black record. */}
            <circle
              cx="62"
              cy="36"
              r="14"
              fill="var(--category-color)"
              stroke="var(--color-surface)"
            />
            <circle cx="62" cy="36" r="1.8" fill="var(--color-surface)" />
          </g>
        </g>
        {/* Same shape as the logo. The light line separates the sleeve from the record. */}
        <path d="M72.5 0V72" stroke="var(--color-surface)" />
        <rect width="72" height="72" fill="var(--color-ink)" />
        <circle cx="36" cy="36" r="10.5" fill="var(--color-surface)" />
      </svg>

      <div>
        <p className="place-card__kicker">Listen</p>
        <p className="music-section__title">{music.title}</p>
        <p className="music-section__artist">{music.artist}</p>
        <div className="music-section__links">
          {musicLinks.map(({ serviceName, url }) => (
            <a key={serviceName} href={url} {...NEW_TAB_LINK_PROPS}>
              {serviceName}
              <span className="visually-hidden">: {music.title} (opens in a new tab)</span>{" "}
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MusicSection;
