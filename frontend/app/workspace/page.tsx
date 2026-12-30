"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Check,
  CircleDashed,
  GraduationCap,
  Layers3,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Gate, Loading, Metric, Tags } from "@/components/common";
import { Button } from "@/components/ui/button";
import { api, useApp, useCatalog, useData } from "@/lib/client";
import {
  money,
  number,
  personal,
  roles,
  type User,
  type Workspace,
  type Stat,
} from "@/lib/types";
import { EditorDialog, type Editor, type OrganizationDetails } from "./editors";
import styles from "./workspace.module.css";

type Data = Omit<Workspace, "organizations"> & {
  details?: OrganizationDetails;
  organizations: (Workspace["organizations"][number] & {
    demo: boolean;
    details?: OrganizationDetails;
  })[];
};

export default function WorkspacePage() {
  const { user, t, loading } = useApp();
  if (loading) return <Loading />;
  if (!user || personal(user.role))
    return (
      <div className="stack">
        <h1>{t("Cổng tổ chức", "Organization portal")}</h1>
        <p>
          {t(
            "Doanh nghiệp quản lý tin tuyển dụng, trường tiếp nhận đơn đào tạo và cơ quan quản lý xác minh tổ chức.",
            "Employers manage listings, schools review training orders and city managers verify organizations.",
          )}
        </p>
        <Gate />
      </div>
    );
  return <Desk key={user.id} user={user} />;
}

function Desk({ user }: { user: User }) {
  const { t, notice, setUser } = useApp();
  const [version, refresh] = useState(0);
  const [editor, edit] = useState<Editor | null>(null);
  const [busy, working] = useState(false);
  const { data, error } = useData<Data>("workspace", version);
  const catalog = useCatalog();
  const stats = useData<Stat>(user.verified ? "dashboard" : "", version);
  const employer = user.role === "employer",
    school = user.role === "school",
    admin = user.role === "admin";
  const Icon = employer
    ? BriefcaseBusiness
    : school
      ? GraduationCap
      : ShieldCheck;
  function update(message: string) {
    edit(null);
    refresh((value) => value + 1);
    notice(message);
  }
  async function perform(
    path: string,
    method: string,
    question?: string,
    body?: unknown,
  ) {
    if (question && !window.confirm(question)) return;
    working(true);
    try {
      await api(path, body, method);
      update(t("Đã cập nhật dữ liệu.", "Changes saved."));
    } catch (e) {
      notice((e as Error).message);
    } finally {
      working(false);
    }
  }
  async function reload() {
    working(true);
    try {
      setUser(await api<User | null>("me"));
      refresh((v) => v + 1);
    } catch (e) {
      notice((e as Error).message);
    } finally {
      working(false);
    }
  }
  const controls = (title: string, path: string, item: Editor) => (
    <div className="row">
      <Button size="sm" variant="outline" onClick={() => edit(item)}>
        <Pencil />
        {t("Chỉnh sửa", "Edit")}
      </Button>
      <Button
        size="icon"
        className={"danger " + styles.remove}
        variant="ghost"
        disabled={busy}
        aria-label={t("Xóa ", "Delete ") + title}
        onClick={() =>
          perform(
            path,
            "DELETE",
            t("Xóa vĩnh viễn", "Permanently delete") + " “" + title + "”?",
          )
        }
      >
        <Trash2 />
      </Button>
    </div>
  );
  if (!data || !catalog.data) return <Loading error={error || catalog.error} />;
  const { jobs, courses, requests, organizations } = data;
  const pending = requests.filter((r) => r.status === "pending").length;
  const gaps = stats.data?.skills.filter((s) => s.gap > 0).slice(0, 4) || [];
  const coverage = new Set(
    stats.data?.skills.filter((s) => s.demand).map((s) => s.name),
  );
  const title = admin
    ? t("Xác minh tổ chức", "Verify organizations")
    : school
      ? t("Quản lý đào tạo", "Training management")
      : t("Quản lý tuyển dụng", "Hiring management");
  return (
    <div className={"stack " + styles.desk}>
      <div className={"between " + styles.head}>
        <div>
          <div className={styles.identity}>
            <Icon size={19} />
            {user.name}
            {user.verified && (
              <BadgeCheck size={18} aria-label={t("Đã duyệt", "Verified")} />
            )}
          </div>
          <h1>{title}</h1>
        </div>
        <div className="row">
          {!admin && (
            <Button
              variant="outline"
              onClick={() =>
                edit({ kind: "organization", details: data.details })
              }
            >
              <Building2 />
              <span className={styles.wide}>
                {t("Hồ sơ tổ chức", "Organization profile")}
              </span>
              <span className={styles.compact}>{t("Hồ sơ", "Profile")}</span>
            </Button>
          )}
          {user.verified && (
            <Button asChild variant="outline">
              <Link prefetch={false} href="/dashboard">
                <BarChart3 />
                <span className={styles.wide}>
                  {t("Phân tích nhân lực", "Workforce insights")}
                </span>
                <span className={styles.compact}>
                  {t("Phân tích", "Insights")}
                </span>
              </Link>
            </Button>
          )}
          <Button
            size="icon"
            variant="outline"
            aria-label={t("Làm mới", "Refresh")}
            disabled={busy}
            onClick={reload}
          >
            <RefreshCw />
          </Button>
        </div>
      </div>
      {!user.verified ? (
        <section className="panel stack">
          <h2>
            {t("Chờ xác minh tổ chức", "Organization verification pending")}
          </h2>
          <p>
            {data.details
              ? t(
                  "Quản lý đô thị sẽ đối chiếu hồ sơ. Làm mới sau khi hồ sơ được duyệt.",
                  "City managers will review your details. Refresh after approval.",
                )
              : t(
                  "Gửi mã đăng ký, địa bàn và tên miền chính thức để quản lý đô thị đối chiếu trước khi đăng tin hoặc tiếp nhận đơn.",
                  "Submit your registration number, location and official domain for review before publishing or accepting orders.",
                )}
          </p>
          {data.details && (
            <strong>
              {data.details.registration} · {data.details.domain} ·{" "}
              {data.details.area}
            </strong>
          )}
          <div className="row">
            <Button
              onClick={() =>
                edit({ kind: "organization", details: data.details })
              }
            >
              {data.details
                ? t("Sửa hồ sơ", "Edit details")
                : t("Bổ sung hồ sơ", "Add details")}
              <ArrowUpRight />
            </Button>
          </div>
        </section>
      ) : (
        <>
          <div className={"metrics " + styles.metrics}>
            {employer ? (
              <>
                <Metric
                  label={t("Tin tuyển dụng", "Job posts")}
                  value={jobs.length}
                />
                <Metric
                  label={t("Nhu cầu nhân lực", "Hiring target")}
                  value={number(jobs.reduce((s, j) => s + j.demand, 0))}
                />
                <Metric
                  label={t("Đã tuyển", "Confirmed hires")}
                  value={number(jobs.reduce((s, j) => s + (j.hired || 0), 0))}
                />
              </>
            ) : school ? (
              <>
                <Metric
                  label={t("Khóa học", "Courses")}
                  value={courses.length}
                />
                <Metric
                  label={t("Học viên", "Enrolled")}
                  value={number(
                    courses.reduce((s, c) => s + (c.enrolled || 0), 0),
                  )}
                />
                <Metric
                  label={t("Có việc theo báo cáo lớp", "Reported employment")}
                  value={number(
                    courses.reduce((s, c) => s + (c.employed || 0), 0),
                  )}
                />
              </>
            ) : (
              <>
                <Metric
                  label={t("Tổ chức", "Organizations")}
                  value={organizations.length}
                />
                <Metric
                  label={t("Chờ xác minh", "Pending")}
                  value={organizations.filter((o) => !o.verified).length}
                />
                <Metric
                  label={t("Đã duyệt", "Verified")}
                  value={organizations.filter((o) => o.verified).length}
                />
              </>
            )}
            <Metric
              label={t("Đơn chờ tiếp nhận", "Pending orders")}
              value={pending}
            />
          </div>
          <div className={styles.columns}>
            <div className="stack">
              <section className="panel stack">
                <div className="between">
                  <h2>
                    {admin
                      ? t("Danh sách tổ chức", "Organizations")
                      : employer
                        ? t("Tin và thực tập", "Jobs and internships")
                        : t("Chương trình đào tạo", "Course catalog")}
                  </h2>
                  {!admin && (
                    <Button
                      onClick={() =>
                        edit(employer ? { kind: "jobs" } : { kind: "courses" })
                      }
                    >
                      <Plus />
                      {employer
                        ? t("Đăng tin", "Post a job")
                        : t("Mở khóa học", "Create course")}
                    </Button>
                  )}
                </div>
                {admin && (
                  <small>
                    {t(
                      "Đối chiếu thủ công qua kênh độc lập trước khi duyệt. Việc duyệt tổ chức không xác nhận từng tin.",
                      "Verify independently before approving. Approval does not verify individual listings.",
                    )}
                  </small>
                )}
                {((employer && !jobs.length) ||
                  (school && !courses.length) ||
                  (admin && !organizations.length)) && (
                  <p>{t("Chưa có bản ghi.", "No records yet.")}</p>
                )}
                {organizations
                  .slice()
                  .sort((a, b) => Number(a.verified) - Number(b.verified))
                  .map((o) => (
                    <article className={"between " + styles.item} key={o.id}>
                      <div className={styles.meta}>
                        <h3>{o.name}</h3>
                        <div className="row">
                          <small>{t(roles[o.role][0], roles[o.role][1])}</small>
                          <span
                            className={"tag " + (o.verified ? "ok" : "warn")}
                          >
                            {o.verified
                              ? t("Đã duyệt", "Verified")
                              : t("Chờ duyệt", "Pending")}
                          </span>
                        </div>
                        {o.details && (
                          <small>
                            {o.details.registration} · {o.details.domain} ·{" "}
                            {o.details.area}
                          </small>
                        )}
                        {!o.details && !o.verified && (
                          <small>
                            {t(
                              "Chưa bổ sung hồ sơ tổ chức.",
                              "Organization details not yet submitted.",
                            )}
                          </small>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant={o.verified ? "outline" : "default"}
                        disabled={
                          busy || (!o.verified && !o.details && !o.demo)
                        }
                        onClick={() =>
                          perform(
                            "organizations/" + o.id,
                            "PUT",
                            (o.verified
                              ? t(
                                  "Tạm ẩn tin và thu hồi quyền của",
                                  "Hide listings and revoke approval for",
                                )
                              : t(
                                  "Bạn đã đối chiếu và muốn duyệt",
                                  "Verified independently and ready to approve",
                                )) +
                              " " +
                              o.name +
                              "?",
                            { verified: !o.verified },
                          )
                        }
                      >
                        {o.verified
                          ? t("Thu hồi", "Revoke")
                          : t("Xác minh", "Verify")}
                      </Button>
                    </article>
                  ))}
                {jobs.map((j) => (
                  <article className={"stack " + styles.item} key={j.id}>
                    <div className="between">
                      <div className={styles.meta}>
                        <h3>{j.title}</h3>
                        <small>
                          {j.sector} · {j.area} · {money(j.salary)} /{" "}
                          {t("tháng", "month")}
                        </small>
                      </div>
                      <span className="tag">
                        {j.internship
                          ? t("Thực tập", "Internship")
                          : t("Việc làm", "Job")}
                      </span>
                    </div>
                    <Tags items={j.required} />
                    <div className={styles.progress}>
                      <div className="between">
                        <small>
                          {t("Đã tuyển", "Hired")}{" "}
                          <b>
                            {j.hired || 0} / {j.demand}
                          </b>
                        </small>
                        <small>
                          {t("Hạn nộp", "Deadline")}{" "}
                          {j.deadline.split("-").reverse().join("/")}
                        </small>
                      </div>
                      <progress
                        aria-label={t("Tiến độ tuyển dụng", "Hiring progress")}
                        max={j.demand}
                        value={j.hired || 0}
                      />
                    </div>
                    {controls(j.title, "jobs/" + j.id, {
                      kind: "jobs",
                      job: j,
                    })}
                  </article>
                ))}
                {courses.map((c) => {
                  const relevant = c.skills.filter((s) => coverage.has(s));
                  return (
                    <article className={"stack " + styles.item} key={c.id}>
                      <div className="between">
                        <div className={styles.meta}>
                          <h3>{c.title}</h3>
                          <small>
                            {c.major} · {c.area} · {c.weeks}{" "}
                            {t("tuần", "weeks")} · {c.schedule}
                          </small>
                        </div>
                        <b>{money(c.cost)}</b>
                      </div>
                      <Tags items={c.skills} />
                      {stats.data && (
                        <small>
                          {relevant.length}/{c.skills.length}{" "}
                          {t(
                            "kỹ năng thuộc yêu cầu bắt buộc của ít nhất một tin.",
                            "skills required in at least one listing.",
                          )}
                        </small>
                      )}
                      <div className={styles.progress}>
                        <div className="between">
                          <small>
                            {t("Ghi danh", "Enrolled")}{" "}
                            <b>
                              {c.enrolled || 0} / {c.capacity}
                            </b>
                          </small>
                          <small>
                            {t("Tốt nghiệp", "Graduates")} {c.graduates || 0} ·{" "}
                            {t("Có việc", "Employed")} {c.employed || 0}
                          </small>
                        </div>
                        <progress
                          aria-label={t("Sức chứa lớp", "Capacity")}
                          max={c.capacity}
                          value={c.enrolled || 0}
                        />
                      </div>
                      {controls(c.title, "courses/" + c.id, {
                        kind: "courses",
                        course: c,
                      })}
                    </article>
                  );
                })}
              </section>
              <section className="panel stack">
                <div className="between">
                  <h2>{t("Đơn đào tạo", "Training orders")}</h2>
                  {employer && (
                    <Button
                      variant="outline"
                      onClick={() => edit({ kind: "requests" })}
                    >
                      <Plus />
                      {t("Đặt hàng đào tạo", "Request training")}
                    </Button>
                  )}
                </div>
                {!requests.length && (
                  <p>
                    {t(
                      "Chưa có đề xuất chương trình.",
                      "No training requests yet.",
                    )}
                  </p>
                )}
                {requests.map((r) => (
                  <article key={r.id} className={"stack " + styles.item}>
                    <div className="between">
                      <div className={styles.meta}>
                        <h3>{r.title}</h3>
                        <small>
                          {r.company} · {r.demand} {t("học viên", "learners")}
                        </small>
                      </div>
                      <span
                        className={
                          "tag plain " +
                          (r.status === "accepted" ? "ok" : "warn")
                        }
                      >
                        {r.status === "accepted" ? (
                          <>
                            <Check size={15} />
                            {r.school}
                          </>
                        ) : (
                          <>
                            <CircleDashed size={15} />
                            {t("Chờ tiếp nhận", "Pending")}
                          </>
                        )}
                      </span>
                    </div>
                    <Tags items={r.skills} />
                    {school && r.status === "pending" && (
                      <div className="row">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() =>
                            perform(
                              "requests/" + r.id + "/accept",
                              "POST",
                              t(
                                "Xác nhận tiếp nhận đơn ",
                                "Accept this order ",
                              ) +
                                r.title +
                                "?",
                            )
                          }
                        >
                          <Check />
                          {t("Tiếp nhận", "Accept order")}
                        </Button>
                      </div>
                    )}
                    {school && r.status === "accepted" && r.accepted_by_me && (
                      <div className="row">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => edit({ kind: "courses", order: r })}
                        >
                          <BookOpen />
                          {t("Soạn khóa học", "Draft course")}
                        </Button>
                      </div>
                    )}
                    {employer &&
                      r.status === "pending" &&
                      controls(r.title, "requests/" + r.id, {
                        kind: "requests",
                        order: r,
                      })}
                  </article>
                ))}
              </section>
            </div>
            <aside className="stack">
              <section className="panel stack">
                <h2>{t("Khoảng trống kỹ năng", "Skill gaps")}</h2>
                <p>
                  {t(
                    "Số lượt yêu cầu bắt buộc vượt nguồn cung trong bộ dữ liệu mô phỏng.",
                    "Required skill occurrences above simulated supply.",
                  )}
                </p>
                {!stats.data ? (
                  <Loading error={stats.error} />
                ) : !gaps.length ? (
                  <small>
                    {t(
                      "Không có thiếu hụt trong dữ liệu.",
                      "No recorded gaps.",
                    )}
                  </small>
                ) : (
                  gaps.map((s) => (
                    <div key={s.name} className={styles.progress}>
                      <div className="between">
                        <strong>{s.name}</strong>
                        <b>{number(s.gap)}</b>
                      </div>
                      <progress
                        value={s.gap}
                        max={gaps[0].gap}
                        aria-label={s.name}
                      />
                      <small>
                        {t("Cung", "Supply")} {number(s.supply)} ·{" "}
                        {t("Cầu", "Demand")} {number(s.demand)}
                      </small>
                    </div>
                  ))
                )}
                {!admin && gaps.length > 0 && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      edit(
                        school
                          ? { kind: "courses", suggestion: gaps[0].name }
                          : { kind: "requests", suggestion: gaps[0].name },
                      )
                    }
                  >
                    <Plus />
                    {school
                      ? t(
                          "Soạn lớp cho kỹ năng thiếu nhất",
                          "Draft a priority course",
                        )
                      : t(
                          "Đề xuất đào tạo ưu tiên",
                          "Request priority training",
                        )}
                  </Button>
                )}
                <Link prefetch={false} className="link" href="/dashboard">
                  {t("Xem phân tích chi tiết", "Detailed insights")}
                  <ArrowUpRight size={16} />
                </Link>
              </section>
              <Link
                prefetch={false}
                className={styles.simulation}
                href="/simulation"
              >
                <Layers3 size={22} />
                {t("Mô phỏng ngân sách đào tạo", "Simulate training budgets")}
                <ArrowUpRight size={18} />
              </Link>
              {school && (
                <small>
                  {t(
                    "Giao diện thử nghiệm cho DNTU. Chưa có quan hệ hợp tác được xác nhận.",
                    "DNTU demonstration only. No confirmed partnership.",
                  )}
                </small>
              )}
            </aside>
          </div>
        </>
      )}
      {editor && (
        <EditorDialog
          editor={editor}
          close={() => edit(null)}
          done={() => update(t("Đã lưu thay đổi.", "Changes saved."))}
          catalog={catalog.data}
        />
      )}
    </div>
  );
}
