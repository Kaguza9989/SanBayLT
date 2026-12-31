"use client";

import { useInView } from "framer-motion";
import { useApp, type Translate } from "@/lib/client";
import type { GraphNode, Result } from "@/lib/types";
import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Check,
  CircleDashed,
  Focus,
  GraduationCap,
  Minus,
  Move,
  Network,
  Plus,
  Target,
  UserRound,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent,
  type KeyboardEvent,
} from "react";
import styles from "./skillgraph.module.css";

type Graph = Result["graph"];
type Point = { x: number; y: number };
type Layout = Record<string, Point>;
type Drag = { start: Point; origin: Point; node?: string; pointer: number };
const zero = { x: 0, y: 0 };
const icons = {
  current: UserRound,
  target: Target,
  company: Building2,
  school: GraduationCap,
  job: BriefcaseBusiness,
  certificate: Award,
  course: BookOpen,
  skill: Check,
};
const types = {
  current: ["Hiện tại", "Current"],
  target: ["Mục tiêu", "Target"],
  company: ["Doanh nghiệp", "Employer"],
  school: ["Cơ sở đào tạo", "School"],
  job: ["Nhu cầu", "Vacancies"],
  certificate: ["Chứng chỉ", "Certificate"],
  course: ["Khóa học", "Course"],
  skill: ["Kỹ năng", "Skill"],
} as const;

function tone(node: GraphNode) {
  if (node.type === "skill" || node.type === "certificate")
    return node.missing ? "missing" : "known";
  return node.type;
}

function describe(node: GraphNode, t: Translate) {
  const en = node.detail
    .replace("Bắt buộc", "Required")
    .replace("Ưu tiên", "Preferred")
    .replace("Đầu vào khóa học", "Course prerequisite")
    .replace("Đã khai báo", "Self-reported")
    .replace("Cần bổ sung hoặc xác nhận", "Learn or confirm")
    .replace("tuần", "weeks")
    .replace("Ban ngày", "Daytime")
    .replace("Buổi tối", "Evening")
    .replace("Cuối tuần", "Weekend")
    .replace(
      "Nghề hiện tại do người học khai báo.",
      "Self-reported occupation.",
    );
  return t(node.detail, en);
}

// Separate skill columns on wide screens. On phones a two-column vertical layout keeps labels readable.
function layout(nodes: GraphNode[], compact: boolean) {
  const find = (type: GraphNode["type"]) =>
    nodes.filter((n) => n.type === type);
  const left = [...nodes.filter((n) => tone(n) === "known"), ...find("course")];
  const right = nodes.filter((n) => tone(n) === "missing");
  const first = [...find("current"), ...find("school")];
  const last = [...find("target"), ...find("job"), ...find("company")];
  const points: Layout = {};
  if (compact) {
    let y = 42;
    function section(list: GraphNode[], single = false) {
      if (!list.length) return;
      list.forEach((node, i) => {
        points[node.id] = {
          x:
            single || (i === list.length - 1 && i % 2 === 0)
              ? 182
              : i % 2
                ? 269
                : 95,
          y: y + (single ? i : Math.floor(i / 2)) * 65,
        };
      });
      y += (single ? list.length : Math.ceil(list.length / 2)) * 65 + 16;
    }
    section(first);
    section(left);
    section(right);
    section(last);
    return { width: 364, height: y - 5, points };
  }
  const groups = [first, left, right, last].filter((list) => list.length > 0);
  const height = Math.max(
    330,
    Math.max(...groups.map((list) => list.length)) * 62 + 35,
  );
  groups.forEach((list, col) => {
    const x = 103 + col * 217;
    const step = Math.min(91, (height - 32) / list.length);
    list.forEach((n, i) => {
      points[n.id] = { x, y: height / 2 + (i - (list.length - 1) / 2) * step };
    });
  });
  return { width: 206 + (groups.length - 1) * 217, height, points };
}

function link(a: Point, b: Point, compact: boolean) {
  const { x, y } = a;
  if (compact || Math.abs(a.x - b.x) < 40) {
    const offset = (b.y - y) * 0.52;
    return (
      "M" +
      x +
      "," +
      y +
      " C" +
      x +
      "," +
      (y + offset) +
      " " +
      b.x +
      "," +
      (b.y - offset) +
      " " +
      b.x +
      "," +
      b.y
    );
  }
  const offset = (b.x - x) * 0.62;
  return (
    "M" +
    x +
    "," +
    y +
    " C" +
    (x + offset) +
    "," +
    y +
    " " +
    (b.x - offset) +
    "," +
    b.y +
    " " +
    b.x +
    "," +
    b.y
  );
}

export function SkillGraph({ graph }: { graph: Graph }) {
  const { t } = useApp();
  const viewport = useRef<HTMLDivElement>(null);
  const visible = useInView(viewport, { amount: "some" });
  const [size, setSize] = useState(820);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const host = viewport.current;
    if (!host) return;
    const observer = new ResizeObserver((entries) =>
      setSize(Math.max(1, entries[0].contentRect.width)),
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);
  const compact = size < 620;
  const focus = graph.nodes.filter(
    (n) =>
      !["school", "company", "job"].includes(n.type) &&
      !(
        n.missing &&
        n.detail.startsWith("Ưu tiên") &&
        !graph.edges.some(
          (e) => e.source === n.id && e.target.startsWith("course:"),
        )
      ),
  );
  const nodes = full ? graph.nodes : focus;
  const groupKey = JSON.stringify([
    compact,
    full,
    nodes.map((n) => [n.id, n.label, n.missing]),
  ]);
  return (
    <div ref={viewport} data-visible={visible} className={styles.host}>
      {nodes.length === 0 ? (
        <p>
          {t(
            "Chọn một nghề để xem đồ thị.",
            "Select a role to view its graph.",
          )}
        </p>
      ) : (
        <Canvas
          key={groupKey}
          graph={{ ...graph, nodes }}
          width={size}
          compact={compact}
          full={full}
          toggle={() => setFull(!full)}
        />
      )}
    </div>
  );
}

function Canvas({
  graph,
  width,
  compact,
  full,
  toggle,
}: {
  graph: Graph;
  width: number;
  compact: boolean;
  full: boolean;
  toggle: () => void;
}) {
  const { t } = useApp();
  const descriptionId = useId();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Point>(zero);
  const [moved, setMoved] = useState<Layout>({});
  const [selection, select] = useState("");
  const drag = useRef<Drag | null>(null);
  const arrangement = layout(graph.nodes, compact);
  const points = { ...arrangement.points, ...moved };
  const fit = Math.max(
    0.68,
    Math.min(
      1.18,
      width / arrangement.width,
      Math.max(0.8, 580 / arrangement.height),
    ),
  );
  const scale = fit * zoom;
  const height = Math.min(
    580,
    Math.max(275, Math.ceil(arrangement.height * fit)),
  );
  const dx = (width - arrangement.width * scale) / 2 + pan.x;
  const dy = (height - arrangement.height * scale) / 2 + pan.y;
  const active = graph.nodes.find((n) => n.id === selection);
  const edges = graph.edges.filter(
    (e) =>
      points[e.source] &&
      points[e.target] &&
      (full ||
        e.source !== "current" ||
        e.target !== "target" ||
        graph.nodes.length === 2),
  );
  const nearby = new Set<string>([selection]);
  const relations: Record<string, string> = {
    "Có nhu cầu tuyển": "Hiring",
    "Vị trí tuyển dụng": "Vacancy",
    "Hướng chuyển đổi để tìm hiểu": "Explore transition",
    "Có thể áp dụng": "Transferable",
    "Bắt buộc": "Required",
    "Ưu tiên": "Preferred",
    "Đào tạo": "Provides",
    "Tiên quyết": "Prerequisite",
    "Bổ sung": "Teaches",
    "Có thể bắt đầu": "Start here",
  };
  for (const edge of edges) {
    if (edge.source === selection) nearby.add(edge.target);
    if (edge.target === selection) nearby.add(edge.source);
  }
  function begin(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || drag.current) return;
    const node = (e.target as Element).closest<HTMLElement>("[data-node]")
      ?.dataset.node;
    drag.current = {
      start: { x: e.clientX, y: e.clientY },
      origin: node ? points[node] : pan,
      node,
      pointer: e.pointerId,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    select(node ?? "");
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    const f = d.node ? scale : 1;
    const next = {
      x: d.origin.x + (e.clientX - d.start.x) / f,
      y: d.origin.y + (e.clientY - d.start.y) / f,
    };
    if (d.node) setMoved({ ...moved, [d.node]: next });
    else setPan(next);
  }
  function handleArrow(e: KeyboardEvent<HTMLButtonElement>, id: string) {
    const directions: Record<string, Point> = {
      ArrowUp: { x: 0, y: -14 },
      ArrowDown: { x: 0, y: 14 },
      ArrowLeft: { x: -14, y: 0 },
      ArrowRight: { x: 14, y: 0 },
    };
    const step = directions[e.key];
    if (!step) return;
    e.preventDefault();
    setMoved({
      ...moved,
      [id]: { x: points[id].x + step.x, y: points[id].y + step.y },
    });
  }
  function center(id: string) {
    select(id);
    const p = points[id];
    const x = dx + p.x * scale,
      y = dy + p.y * scale;
    if (
      x < 84 * scale ||
      x > width - 84 * scale ||
      y < 27 * scale ||
      y > height - 27 * scale
    )
      setPan({
        x: (arrangement.width / 2 - p.x) * scale,
        y: (arrangement.height / 2 - p.y) * scale,
      });
  }
  function magnify(next: number) {
    const ratio = next / zoom;
    setPan({ x: pan.x * ratio, y: pan.y * ratio });
    setZoom(next);
  }
  function reset() {
    setPan(zero);
    setMoved({});
    setZoom(1);
    select("");
  }
  return (
    <>
      <div className={styles.tools}>
        <button type="button" aria-pressed={full} onClick={toggle}>
          <Network size={16} />
          {t("Toàn mạng", "Full graph")}
        </button>
        <div>
          <button
            type="button"
            disabled={zoom <= 0.5}
            aria-label={t("Thu nhỏ", "Zoom out")}
            onClick={() => magnify(Math.max(0.5, zoom - 0.25))}
          >
            <Minus size={16} />
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            disabled={zoom >= 2.5}
            aria-label={t("Phóng to", "Zoom in")}
            onClick={() => magnify(Math.min(2.5, zoom + 0.25))}
          >
            <Plus size={16} />
          </button>
          <button
            type="button"
            aria-label={t("Đặt lại đồ thị", "Reset graph")}
            title={t("Đặt lại đồ thị", "Reset graph")}
            onClick={reset}
          >
            <Focus size={17} />
          </button>
        </div>
      </div>
      <div
        role="group"
        aria-label={t("Đồ thị chuyển đổi nghề", "Career transition graph")}
        className={styles.canvas}
        style={{ height }}
        onPointerDown={begin}
        onPointerMove={move}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div
          className={styles.plane}
          style={{
            width: arrangement.width,
            height: arrangement.height,
            transform:
              "translate(" + dx + "px," + dy + "px) scale(" + scale + ")",
          }}
        >
          <svg
            width={arrangement.width}
            height={arrangement.height}
            className={styles.connectors}
            aria-hidden="true"
          >
            {edges.map((e, index) => {
              const lit =
                selection && (e.source === selection || e.target === selection);
              const color = lit
                ? "var(--blue)"
                : e.target === "target"
                  ? "var(--wire)"
                  : "var(--wire-light)";
              return (
                <path
                  key={e.source + "→" + e.target}
                  d={link(points[e.source], points[e.target], compact)}
                  stroke={color}
                  style={{ animationDelay: Math.min(index, 12) * 30 + "ms" }}
                  pathLength={
                    e.label === "Ưu tiên" || e.label === "Tiên quyết"
                      ? undefined
                      : 1
                  }
                  strokeWidth={lit ? 2.5 : 1.8}
                  opacity={selection && !lit ? 0.28 : 1}
                  strokeDasharray={
                    e.label === "Ưu tiên" || e.label === "Tiên quyết"
                      ? "5 5"
                      : undefined
                  }
                >
                  <title>{e.label}</title>
                </path>
              );
            })}
          </svg>
          {graph.nodes.map((node, index) => {
            const Icon =
              node.type === "skill" && node.missing
                ? CircleDashed
                : icons[node.type];
            const kind = types[node.type];
            const category = t(kind[0], kind[1]);
            const offset = points[node.id];
            return (
              <button
                type="button"
                key={node.id}
                data-node={node.id}
                data-tone={tone(node)}
                aria-describedby={descriptionId + "-" + index}
                aria-pressed={selection === node.id}
                className={styles.node}
                title={node.label + " · " + describe(node, t)}
                style={{
                  left: offset.x,
                  top: offset.y,
                  opacity: selection && !nearby.has(node.id) ? 0.66 : 1,
                }}
                onKeyDown={(e) => handleArrow(e, node.id)}
                onClick={() => select(node.id)}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible"))
                    center(node.id);
                }}
              >
                <span className={styles.icon}>
                  <Icon size={17} />
                </span>
                <span>
                  {["current", "target"].includes(node.type) ? (
                    <small>{category}</small>
                  ) : (
                    <span className="sr-only">{category} </span>
                  )}
                  <b>{node.label}</b>
                  <span id={descriptionId + "-" + index} hidden>
                    {describe(node, t)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className={styles.legend}>
        <span>
          <Check size={15} />
          {t("Đã có", "Known")}
        </span>
        <span>
          <CircleDashed size={15} />
          {t("Cần bổ sung", "Missing")}
        </span>
        <span>
          <BookOpen size={15} />
          {t("Khóa học", "Course")}
        </span>
      </div>
      <div aria-live="polite" className={styles.detail}>
        {active ? (
          <>
            <strong>{active.label}</strong> · {describe(active, t)}
            <div className={styles.connections}>
              {edges
                .filter((e) => e.source === selection || e.target === selection)
                .map((edge) => {
                  const forward = edge.source === selection;
                  const neighbor = graph.nodes.find(
                    (node) => node.id === (forward ? edge.target : edge.source),
                  );
                  return (
                    neighbor && (
                      <button
                        key={edge.source + "→" + edge.target}
                        type="button"
                        onClick={() => center(neighbor.id)}
                      >
                        {t(edge.label, relations[edge.label] ?? edge.label)}{" "}
                        {forward ? "→" : "←"} {neighbor.label}
                      </button>
                    )
                  );
                })}
            </div>
          </>
        ) : (
          <>
            <Move size={16} />
            {t(
              "Kéo để sắp xếp, chọn một nút để xem liên kết.",
              "Drag to rearrange or select a node to see its connections.",
            )}
          </>
        )}
      </div>
    </>
  );
}
