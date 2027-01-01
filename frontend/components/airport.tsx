"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/lib/client";

// Coordinates follow terminal.webp's original 2021 × 778 artwork. Each use
// shares the same local resource. The runway never moves with the aircraft.
const contour = `M1042 325 L1066 321 1146 329 1095 204 1125 197 Q1131 196 1135 201 L1234 289 Q1252 300 1279 301 L1277 293 1280 293 1283 299 1357 282 1344 277 1316 282 1326 268 1301 263 1311 257 1225 233 Q1211 229 1204 217 L1179 176 1189 175 1227 211 Q1237 222 1253 225 L1451 260 Q1670 207 1800 177 L1796 169 1799 169 1806 176 Q1864 167 1890 193 Q1940 207 1900 233 Q1884 244 1852 255 L1853 263 1842 267 1845 289 A10 10 0 1 1 1841 289 L1835 270 1828 271 1824 262 1705 291 Q1720 292 1718 327 Q1717 345 1693 347 L1640 354 1635 347 1605 340 1624 325 1573 337 1570 346 1559 349 1562 362 A11 11 0 1 1 1555 382 C1546 397 1526 385 1532 371 Q1535 365 1547 366 L1552 355 1546 353 1549 340 1499 348 C1517 362 1500 376 1489 369 C1474 389 1450 369 1466 356 L1478 348 1442 350 Q1358 372 1296 372 Q1213 371 1112 360 L1110 352 1123 344 Z`;

// Use the same asset for both layers at every width. It is small enough for
// the initial request, and the wing and undercarriage stay sharp on mobile.
export const terminal = "/terminal.webp";

export function Airport() {
  const { t } = useApp();
  const sky = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sky.current;
    if (!el) return;
    const device = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    if (device.connection?.saveData || (device.deviceMemory ?? 8) <= 2) {
      el.setAttribute("data-still", "true");
      return;
    }
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) =>
      el.toggleAttribute("data-paused", !entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  // Rising arc from Đồng Nai fields toward Long Thành airspace.
  const path = "M745 288 C1065 18 1370 229 1660 105 Q1840 23 2050 54";
  const fields = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const runway = "M430 736 L1970 675 L1970 682 L760 778 H430Z";
  return (
    <div ref={sky} className="sky" aria-hidden="true">
      <svg
        viewBox="0 0 2021 778"
        preserveAspectRatio="xMaxYMax meet"
        focusable="false"
      >
        <defs>
          <image id="terminal" href={terminal} width="2021" height="778" />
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
          <linearGradient id="soil" x1="0" y1="1" x2="0.9" y2="0.06">
            <stop stopColor="#125641" />
            <stop offset=".52" stopColor="#589644" />
            <stop offset="1" stopColor="#d3c469" />
          </linearGradient>
          <linearGradient id="asphalt" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#254454" />
            <stop offset="1" stopColor="#617279" />
          </linearGradient>
          <clipPath id="field-bank">
            <path d="M215 778V713Q790 660 1250 715 Q1440 730 1750 704V778Z" />
          </clipPath>
          <clipPath id="runway">
            <path d={runway} />
          </clipPath>
          <linearGradient id="near-ground">
            <stop stopColor="white" stopOpacity="0"/>
            <stop offset=".26" stopColor="white"/>
            <stop offset=".72" stopColor="white" stopOpacity=".96" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="into-horizon">
            <rect
              x="200"
              y="640"
              width="1750"
              height="150"
              fill="url(#near-ground)"
            />
          </mask>
        </defs>
        <g className="high-cloud">
          <use href="#terminal" mask="url(#clouds)" />
        </g>
        <use href="#terminal" mask="url(#ground)" />
        {/* Parallel crop rows converge onto the same perspective as the runway. */}
        <g className="fields" mask="url(#into-horizon)">
          <g clipPath="url(#field-bank)">
            <rect x="215" y="660" width="1540" height="128" fill="url(#soil)" />
            {fields.map((i) => (
              <path
                key={i}
                className="furrow"
                pathLength={1}
                d={`M${395 + i * 132} 800 Q${655 + i * 107} ${717 + i * 3} ${897 + i * 88} 672`}
                stroke={i % 2 ? "#f2db84" : "#174f38"}
                strokeWidth={i % 2 ? 5 : 19}
                opacity=".45"
                fill="none"
              />
            ))}
            <path
              d="M300 738Q743 691 1280 725T1760 718"
              stroke="#f3ebc0"
              strokeWidth="3.5"
              fill="none"
              opacity=".7"
            />
          </g>
          <g clipPath="url(#runway)">
            <path d={runway} fill="url(#asphalt)" className="strip" />
            <path
              d="M450 739L1980 675M757 775L1970 681"
              pathLength="1"
              className="sky-corridor"
              stroke="#ffefc4"
              strokeWidth="3"
              fill="none"
            />
            <g className="markings" fill="#fff6cf">
              {Array.from({ length: 15 }, (_, i) => {
                const width = 1400 * Math.pow(0.84, i);
                const x = 1970 - width;
                const y = 678 + width * 0.059;
                const depth = width * 0.006;
                return (
                  <path
                    key={i}
                    d={`M${x} ${y} l${width * 0.088} ${-width * 0.005} v${depth * 0.91} L${x} ${y + depth}Z`}
                  />
                );
              })}
            </g>
          </g>
        </g>
        <g fill="none" stroke="url(#flight)" strokeLinecap="round">
          <path
            className="sky-line"
            pathLength="1"
            strokeWidth="2.5"
            d={path}
          />
          <path
            className="sky-glint"
            pathLength="1"
            strokeWidth="5.5"
            d={path}
          />
        </g>
        {[
          [1194, 143],
          [1660, 105],
        ].map(([x, y], i) => (
          <g key={x} className="waypoint">
            <text className="flight-label" x={x} y={y - 29} textAnchor="middle">
              {i ? t("Đi làm", "Work") : t("Học nghề", "Train")}
            </text>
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
