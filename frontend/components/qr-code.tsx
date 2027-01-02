"use client";

import { useMemo } from "react";
import { encodeQrMatrix } from "@/lib/qr";

export function QrCodeSvg({
  value,
  size = 152,
  label,
}: {
  value: string;
  size?: number;
  label: string;
}) {
  const { modules, pathData } = useMemo(() => {
    const matrix = encodeQrMatrix(value);
    const n = matrix.length;
    const parts: string[] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c]) {
          parts.push(`M${c + 2},${r + 2}h1v1h-1z`);
        }
      }
    }
    return { modules: n + 4, pathData: parts.join("") };
  }, [value]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${modules} ${modules}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      style={{
        display: "block",
        borderRadius: 10,
        background: "#ffffff",
        border: "1px solid var(--line)",
        flexShrink: 0,
      }}
    >
      <rect width={modules} height={modules} fill="#ffffff" />
      <path d={pathData} fill="#0b2239" />
    </svg>
  );
}
