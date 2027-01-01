import type { Leg } from "./shiftway";

// Route coordinates are measured in legs of the sketch, not kilometres.
// 0 = home, 1 = feeder stop, 2 = interchange, 3 = destination.
// The last short walk begins close to the destination. The five-minute
// interchange has identical coordinates at arrival and departure.
const outward = [0, 1, 2, 2, 2.85, 3];
const inbound = [...outward].reverse();
function during(times: number[], minute: number, returning: boolean) {
  const stops = returning ? inbound : outward;
  let i = 0;
  while (i < 5 && minute >= times[i + 1]) i++;
  if (i === 5)
    return {
      point: stops[5],
      ok: true,
      label: returning ? "Đã về nhà" : "Đã đến nơi",
    };
  const t = (minute - times[i]) / Math.max(1, times[i + 1] - times[i]);
  const label =
    i === 2
      ? "Đổi xe · 5 phút"
      : i === 0 || i === 4
        ? "Đang đi bộ"
        : returning
          ? "Đang về"
          : "Đang đi";
  return { point: stops[i] + (stops[i + 1] - stops[i]) * t, ok: true, label };
}

export function travelAt(leg: Leg, minute: number, isSchool: boolean) {
  const { out, back, start, end } = leg;
  if (!out)
    return { point: 0, ok: false, label: leg.reason || "Chưa có lượt đi" };
  if (minute < out[0]) return { point: 0, ok: true, label: "Tại nơi ở" };
  if (minute < out[5]) return during(out, minute, false);
  if (minute < start)
    return {
      point: 3,
      ok: true,
      label: isSchool ? "Chờ vào lớp" : "Chờ vào ca",
    };
  if (minute < end)
    return {
      point: 3,
      ok: true,
      label: isSchool ? "Đang học nghề" : "Đang trong ca làm",
    };
  if (!back) return { point: 3, ok: false, label: "Chưa có chuyến về phù hợp" };
  if (minute < back[0]) return { point: 3, ok: true, label: "Chờ về" };
  if (minute <= back[5]) return during(back, minute, true);
  return { point: 0, ok: true, label: "Đã về nhà" };
}

// Same quadratic and straight segments as the SVG in Transit.
export function schematicPoint(point: number, school: boolean) {
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const curve = (a: number, b: number, c: number, t: number) =>
    lerp(lerp(a, b, t), lerp(b, c, t), t);
  if (point < 1)
    return [curve(56, 94, 138, point), curve(140, 164, 156, point)];
  if (point < 1.65)
    return [
      lerp(138, 206, (point - 1) / 0.65),
      lerp(156, 112, (point - 1) / 0.65),
    ];
  if (point < 2)
    return [
      curve(206, 222, 246, (point - 1.65) / 0.35),
      curve(112, 102, 102, (point - 1.65) / 0.35),
    ];
  if (school) return [lerp(246, 374, point - 2), lerp(102, 52, point - 2)];
  if (point < 2.5)
    return [
      curve(246, 284, 304, (point - 2) * 2),
      curve(102, 114, 162, (point - 2) * 2),
    ];
  return [lerp(304, 392, (point - 2.5) * 2), lerp(162, 188, (point - 2.5) * 2)];
}
