"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

// Coordinates follow terminal.webp's original 2021 × 778 artwork. Each use
// shares the same local resource. The runway never moves with the aircraft.
const contour = `M1042 325 L1066 321 1146 329 1095 204 1125 197 Q1131 196 1135 201 L1234 289 Q1252 300 1279 301 L1277 293 1280 293 1283 299 1357 282 1344 277 1316 282 1326 268 1301 263 1311 257 1225 233 Q1211 229 1204 217 L1179 176 1189 175 1227 211 Q1237 222 1253 225 L1451 260 Q1670 207 1800 177 L1796 169 1799 169 1806 176 Q1864 167 1890 193 Q1940 207 1900 233 Q1884 244 1852 255 L1853 263 1842 267 1845 289 A10 10 0 1 1 1841 289 L1835 270 1828 271 1824 262 1705 291 Q1720 292 1718 327 Q1717 345 1693 347 L1640 354 1635 347 1605 340 1624 325 1573 337 1570 346 1559 349 1562 362 A11 11 0 1 1 1555 382 C1546 397 1526 385 1532 371 Q1535 365 1547 366 L1552 355 1546 353 1549 340 1499 348 C1517 362 1500 376 1489 369 C1474 389 1450 369 1466 356 L1478 348 1442 350 Q1358 372 1296 372 Q1213 371 1112 360 L1110 352 1123 344 Z`;

// The SVG controls geometry. Next supplies a lower bandwidth raster.
export const terminal = getImageProps({
  src: "/terminal.webp",
  width: 600,
  height: 231,
  alt: "",
}).props.src;

export function Airport() {
  const sky = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState(terminal);
  // Keep the small local raster displayed while a wide screen decodes the original.
  useEffect(() => {
    const wide = matchMedia("(min-width:1201px)");
    let active = true;
    const upgrade = () => {
      if (!wide.matches) return;
      const original = new Image();
      original.src = "/terminal.webp";
      original
        .decode()
        .then(() => {
          if (active) setSource("/terminal.webp");
        })
        .catch(() => {
          /* Retain the optimized version. */
        });
      wide.removeEventListener("change", upgrade);
    };
    wide.addEventListener("change", upgrade);
    upgrade();
    return () => {
      active = false;
      wide.removeEventListener("change", upgrade);
    };
  }, []);
  useEffect(() => {
    const el = sky.current;
    if (!el || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) =>
      el.toggleAttribute("data-paused", !entry.isIntersecting),
    );
    observer.observe(el);
    const moveCloud = () => {
      if (!el.hasAttribute("data-paused"))
        el.style.setProperty(
          "--depth",
          Math.min(22, window.scrollY * 0.04) + "px",
        );
    };
    window.addEventListener("scroll", moveCloud, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", moveCloud);
    };
  }, []);
  // Rising arc from Đồng Nai fields toward Long Thành airspace.
  const path = "M745 288 C1065 18 1370 229 1660 105 Q1840 23 2050 54";
  const fieldToRunway = "M520 756 Q820 682 1104 614 T1568 532 L1890 488";
  return (
    <div ref={sky} className="sky" aria-hidden="true">
      <svg
        viewBox="0 0 2021 778"
        preserveAspectRatio="xMaxYMax meet"
        focusable="false"
      >
        <defs>
          <image id="terminal" href={source} width="2021" height="778" />
          <clipPath id="airframe">
            <path d={contour} />
          </clipPath>
          <linearGradient id="horizon" x2="0" y2="1">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset=".505" stopColor="white" stopOpacity="0" />
            <stop offset=".61" stopColor="white" />
          </linearGradient>
          <mask id="ground">
            <rect width="2021" height="778" fill="url(#horizon)" />
            <ellipse cx="2050" cy="453" rx="270" ry="173" fill="url(#vapor)" />
          </mask>
          <radialGradient id="vapor">
            <stop stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="clouds">
            <ellipse cx="880" cy="195" rx="210" ry="95" fill="url(#vapor)" />
            <ellipse cx="1630" cy="71" rx="390" ry="70" fill="url(#vapor)" />
          </mask>
          <linearGradient id="flight" x1="0" x2="1">
            <stop stopColor="#0a7256" stopOpacity="0" />
            <stop offset=".24" stopColor="#2fae7d" stopOpacity="0.92" />
            <stop offset=".62" stopColor="#ffffff" />
            <stop offset=".92" stopColor="#ffcf9e" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="terra-sweep" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#0a7256" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#087a91" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0a56c2" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="high-cloud">
          <use href="#terminal" mask="url(#clouds)" />
        </g>
        <use href="#terminal" mask="url(#ground)" />
        {/* Terraced Đồng Nai fields transitioning toward Long Thành runway corridor */}
        <g opacity="0.86">
          <path
            d="M420 778 C640 692 865 654 1138 618 C1340 591 1532 562 1785 524 L2021 778 Z"
            fill="url(#terra-sweep)"
          />
          <path
            d="M490 778 Q780 712 1086 654"
            fill="none"
            stroke="#2fae7d"
            strokeOpacity="0.45"
            strokeWidth="2.5"
            strokeDasharray="12 10"
          />
          <path
            className="sky-corridor"
            pathLength="1"
            d={fieldToRunway}
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.52"
            strokeWidth="2.2"
          />
        </g>
        <g fill="none" stroke="url(#flight)" strokeLinecap="round">
          <path className="sky-line" pathLength="1" strokeWidth="2.5" d={path} />
          <path className="sky-glint" pathLength="1" strokeWidth="5.5" d={path} />
        </g>
        {[
          [1194, 143],
          [1660, 105],
        ].map(([x, y], i) => (
          <g key={x} className="waypoint">
            <circle cx={x} cy={y} r="17" fill="white" opacity=".26" />
            <circle
              cx={x}
              cy={y}
              r="8.5"
              fill={i ? "#ea6c15" : "#0a7256"}
              stroke="white"
              strokeWidth="3"
            />
          </g>
        ))}
        <g className="jet">
          <use href="#terminal" clipPath="url(#airframe)" />
        </g>
      </svg>
    </div>
  );
}
