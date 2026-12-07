"use client";

import React from "react";

export type RawThreadConcept = "S" | "minimal" | "streetwear" | "monochrome";
export type RawThreadSize = "sm" | "md" | "lg" | "xl";
export type RawThreadVariant = "light" | "dark" | "monochrome";

export interface RawThreadLogoProps {
  /**
   * Logo edition / concept:
   * "S" = Official RT Monogram & RAW THREAD Wordmark (Default)
   * "minimal" = Compact horizontal RT + RAW THREAD lockup
   * "streetwear" = Framed RT Monogram & RAW THREAD lockup
   * "monochrome" = High-contrast single-tone edition
   */
  concept?: RawThreadConcept;
  /**
   * Size scale:
   * "sm" = Compact (for navbar, mobile drawer, welcome card)
   * "md" = Medium standard (footer, cards)
   * "lg" = Large (brand presentation)
   * "xl" = Extra-large (editorial showcase)
   */
  size?: RawThreadSize;
  /**
   * Theme variant:
   * "light" = Crisp white & signature saffron-orange accents (for dark backgrounds)
   * "dark" = Deep charcoal-black & signature saffron-orange accents (for light backgrounds)
   * "monochrome" = Pure single tone (adapts to currentColor / parent)
   */
  variant?: RawThreadVariant;
  /** Legacy prop preserved for API compatibility */
  showSanskrit?: boolean;
  /** Legacy prop preserved for API compatibility */
  showTagline?: boolean;
  /** Display only the RT monogram emblem mark */
  iconOnly?: boolean;
  /** Additional CSS classes */
  className?: string;
}

const SIZE_DIMENSIONS: Record<
  RawThreadSize,
  {
    fullHeight: number;
    fullWidth: number;
    iconSize: number;
    compactHeight: number;
    compactWidth: number;
  }
> = {
  sm: {
    fullHeight: 40,
    fullWidth: 122,
    iconSize: 30,
    compactHeight: 28,
    compactWidth: 152,
  },
  md: {
    fullHeight: 58,
    fullWidth: 178,
    iconSize: 40,
    compactHeight: 34,
    compactWidth: 184,
  },
  lg: {
    fullHeight: 82,
    fullWidth: 252,
    iconSize: 54,
    compactHeight: 44,
    compactWidth: 238,
  },
  xl: {
    fullHeight: 112,
    fullWidth: 344,
    iconSize: 72,
    compactHeight: 56,
    compactWidth: 304,
  },
};

export default function RawThreadLogo({
  concept = "S",
  size = "md",
  variant = "light",
  iconOnly = false,
  className = "",
}: RawThreadLogoProps) {
  const dims = SIZE_DIMENSIONS[size] || SIZE_DIMENSIONS.md;

  const isLight = variant === "light";
  const isDark = variant === "dark";
  const isMono = variant === "monochrome" || concept === "monochrome";

  const primaryColor = isLight
    ? "#FAFAFA"
    : isDark
    ? "#0D0D0D"
    : "currentColor";

  const accentColor = isMono
    ? isLight
      ? "#D4D4D8"
      : isDark
      ? "#3F3F46"
      : "currentColor"
    : "#EA7321";

  const rtMonogramPaths = (
    <>
      {/* Stylized Geometric R */}
      <path
        d="M358 56 H479 C507 56 523 73 523 100 C523 123 508 139 478 145 L529 198 H488 L439 144 H419 V198 H387 V121 H477 C487 121 493 114 493 101 C493 89 487 82 477 82 H384 Z"
        fill={primaryColor}
      />
      {/* Stylized Geometric T */}
      <path
        d="M521 56 H666 L644 82 H610 V198 H579 V82 H537 Z"
        fill={primaryColor}
      />
      {/* Twin Diagonal Signature Orange Slashes */}
      <path d="M568 102 V123 L523 173 L511 164 Z" fill={accentColor} />
      <path d="M568 133 V154 L537 188 L525 179 Z" fill={accentColor} />
    </>
  );

  const wordmarkPaths = (
    <>
      {/* R */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M171 218 H211 C225 218 232 224 232 233 C232 241 226 246 217 248 L234 270 H218 L203 249 H182 V270 H171 V218 Z M182 227 V240 H209 C216 240 221 238 221 233.5 C221 229 216 227 209 227 H182 Z"
        fill={primaryColor}
      />
      {/* A */}
      <path
        d="M274 218 H289 L319 270 H306 L281.5 229 L258 270 H245 L274 218 Z"
        fill={primaryColor}
      />
      <path d="M281.5 248 L293 270 H270 Z" fill={accentColor} />
      {/* W */}
      <path
        d="M310 218 H323 L339 257 L356 218 H369 L386 257 L402 218 H415 L392 270 H380 L362.5 231 L345 270 H333 L310 218 Z"
        fill={primaryColor}
      />
      {/* T */}
      <path
        d="M441 218 H500 V227 H476 V270 H465 V227 H441 V218 Z"
        fill={primaryColor}
      />
      {/* H */}
      <path
        d="M509 218 H520 V240 H558 V218 H569 V270 H558 V249 H520 V270 H509 V218 Z"
        fill={primaryColor}
      />
      {/* R */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M582 218 H622 C636 218 643 224 643 233 C643 241 637 246 628 248 L644 270 H629 L614 249 H593 V270 H582 V218 Z M593 227 V240 H620 C627 240 632 238 632 233.5 C632 229 627 227 620 227 H593 Z"
        fill={primaryColor}
      />
      {/* E */}
      <path
        d="M655 218 H709 V227 H666 V240 H701 V249 H666 V261 H709 V270 H655 V218 Z"
        fill={primaryColor}
      />
      {/* A */}
      <path
        d="M745 218 H760 L789 270 H776 L752.5 229 L728 270 H716 L745 218 Z"
        fill={primaryColor}
      />
      <path d="M752.5 248 L764 270 H741 Z" fill={accentColor} />
      {/* D */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M795 218 H827 C846 218 855 228 855 244 C855 260 846 270 827 270 H795 V218 Z M806 227 V261 H826 C838 261 844 255 844 244 C844 233 838 227 826 227 H806 Z"
        fill={primaryColor}
      />
    </>
  );

  if (iconOnly) {
    return (
      <div
        className={`inline-flex items-center justify-center select-none ${className}`}
        role="img"
        aria-label="RAW THREAD — RT Monogram"
      >
        <svg
          width={dims.iconSize}
          height={Math.round(dims.iconSize * 0.56)}
          viewBox="350 48 324 158"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0 transition-transform duration-300 ease-out hover:scale-105"
          aria-hidden="true"
        >
          {rtMonogramPaths}
        </svg>
      </div>
    );
  }

  if (concept === "minimal") {
    return (
      <div
        className={`inline-flex items-center select-none ${className}`}
        role="img"
        aria-label="RAW THREAD"
      >
        <svg
          width={dims.compactWidth}
          height={dims.compactHeight}
          viewBox="0 0 880 164"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0"
          aria-hidden="true"
        >
          <g transform="translate(-304, -26) scale(0.85)">
            {rtMonogramPaths}
          </g>
          <g transform="translate(150, -125) scale(0.85)">
            {wordmarkPaths}
          </g>
        </svg>
      </div>
    );
  }

  if (concept === "streetwear") {
    return (
      <div
        className={`inline-flex items-center select-none ${className}`}
        role="img"
        aria-label="RAW THREAD"
      >
        <svg
          width={dims.fullWidth}
          height={dims.fullHeight}
          viewBox="146 34 734 258"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0"
          aria-hidden="true"
        >
          <rect
            x="152"
            y="40"
            width="722"
            height="246"
            rx="12"
            stroke={accentColor}
            strokeOpacity="0.65"
            strokeWidth="4"
          />
          {rtMonogramPaths}
          {wordmarkPaths}
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center select-none ${className}`}
      role="img"
      aria-label="RAW THREAD"
    >
      <svg
        width={dims.fullWidth}
        height={dims.fullHeight}
        viewBox="164 48 698 228"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 ease-out"
        aria-hidden="true"
      >
        {rtMonogramPaths}
        {wordmarkPaths}
      </svg>
    </div>
  );
}
