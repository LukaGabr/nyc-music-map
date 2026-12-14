import { Fragment, useEffect, useEffectEvent, useId, useRef } from "react";
import { measureCoveredArea, type CoveredArea } from "../lib/coveredArea";
import {
  formatArtists,
  formatDecadeSpan,
  formatSourceName,
  formatStreetAddress,
  splitStoryIntoParagraphs,
} from "../lib/placeFormatting";
import { CATEGORY_LABELS, type Place } from "../types/place";
import "./PlaceCard.css";

interface PlaceCardProps {
  place: Place;
  onClose: () => void;
  // Called with the part of the screen the card covers whenever that changes,
  // and with null when the card goes away.
  onCoveredAreaChange: (coveredArea: CoveredArea | null) => void;
}

// Links that open in a new tab. "noopener" stops the new page from controlling this one
// through window.opener; "noreferrer" also hides which page the visitor came from.
const NEW_TAB_LINK_PROPS = { target: "_blank", rel: "noopener noreferrer" } as const;

function PlaceCard({ place, onClose, onCoveredAreaChange }: PlaceCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  // A unique id for the heading, so <aside aria-labelledby> can point at it.
  // useId avoids clashes if two cards ever render at once.
  const headingId = useId();

  // Always calls the latest onClose, without making the key listener re-subscribe.
  const closeCard = useEffectEvent(() => {
    onClose();
  });

  // Esc closes the card, wherever focus is on the page, unless something else (like the
  // search box clearing its text) already handled that key press.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) closeCard();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const reportCoveredArea = useEffectEvent((coveredArea: CoveredArea | null) => {
    onCoveredAreaChange(coveredArea);
  });

  // Measure how much of the map the card covers, and report it again whenever the card
  // or the map area changes size: content swaps, fonts finishing loading, window
  // resizes, or crossing the mobile breakpoint. A ResizeObserver also reports once right
  // after it starts observing.
  useEffect(() => {
    const cardElement = cardRef.current;
    // The card is `position: absolute` inside the map area, which makes the map area its
    // "offset parent": the box its position is measured from. So we measure against that
    // box, not the window, and the sidebar and navbar are never counted as covered.
    const mapAreaElement = cardElement?.offsetParent;
    if (!cardElement || !(mapAreaElement instanceof HTMLElement)) return;

    const resizeObserver = new ResizeObserver(() => {
      // offsetParent becomes null while the card is hidden (the phone's list view);
      // keep the last measurement instead of reporting a meaningless zero-size box.
      if (cardElement.offsetParent === null) return;
      reportCoveredArea(
        measureCoveredArea(
          cardElement.getBoundingClientRect(),
          mapAreaElement.getBoundingClientRect(),
        ),
      );
    });
    resizeObserver.observe(cardElement);
    resizeObserver.observe(mapAreaElement);

    return () => {
      resizeObserver.disconnect();
      reportCoveredArea(null);
    };
  }, []);

  // Move focus into the card when it opens, so keyboard and screen reader users land on
  // it (the <aside> is announced by its heading). When it closes, put focus back where
  // it was before, instead of letting it fall to the top of the page. Only if focus was
  // actually lost (it falls to <body> when the focused card disappears): if the card
  // closed because you typed in the search box, focus stays in the search box.
  useEffect(() => {
    const previouslyFocusedElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    cardRef.current?.focus({ preventScroll: true });
    return () => {
      const focusWasLost =
        document.activeElement === null || document.activeElement === document.body;
      if (focusWasLost) previouslyFocusedElement?.focus({ preventScroll: true });
    };
  }, []);

  // Each piece is optional; filter out the missing ones so there are no stray separators.
  const metaParts = [
    formatArtists(place.artists),
    formatStreetAddress(place.address),
    formatDecadeSpan(place),
  ].filter((metaPart) => metaPart !== null);

  // Empty when the place has no story, so nothing (not even a gap) is rendered.
  const storyParagraphs = splitStoryIntoParagraphs(place.story);

  return (
    <aside ref={cardRef} className="place-card" aria-labelledby={headingId} tabIndex={-1}>
      {/* Sticks to the top of the card while the story scrolls under it, so the name and
          the ✕ stay visible. (A <header> inside <aside> is not a page-level landmark.) */}
      <header className="place-card__header">
        <div className="place-card__top-row">
          <p className="place-card__kicker">{CATEGORY_LABELS[place.category]}</p>
          <button
            type="button"
            className="place-card__close-button"
            aria-label="Close details"
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </div>

        <h2 id={headingId} className="place-card__name">
          {place.name}
        </h2>
      </header>

      {metaParts.length > 0 && <p className="place-card__meta">{metaParts.join(" · ")}</p>}

      <p className="place-card__teaser">{place.shortDescription}</p>

      {storyParagraphs.length > 0 && (
        <div className="place-card__story">
          {/* The paragraphs never change order within one card (each place gets a fresh
              card), so their position is a stable key. */}
          {storyParagraphs.map((paragraph, paragraphIndex) => (
            <p key={paragraphIndex}>{paragraph}</p>
          ))}
        </div>
      )}

      {place.sources.length > 0 && (
        <p className="place-card__sources">
          Sources:{" "}
          {place.sources.map((source, sourceIndex) => (
            <Fragment key={source.url}>
              {sourceIndex > 0 && " · "}
              <a href={source.url} title={source.label} {...NEW_TAB_LINK_PROPS}>
                {formatSourceName(source)}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </Fragment>
          ))}{" "}
          <span aria-hidden="true">↗</span>
        </p>
      )}

      {place.musicLink && (
        <div className="place-card__actions">
          <a className="place-card__listen-button" href={place.musicLink} {...NEW_TAB_LINK_PROPS}>
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
              <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
            </svg>
            Listen
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </div>
      )}
    </aside>
  );
}

export default PlaceCard;
