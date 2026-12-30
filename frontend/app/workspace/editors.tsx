"use client";

import { useId, useState, type FormEvent } from "react";
import { Plus, Sparkles, X } from "lucide-react";
import { Modal } from "@/components/common";
import { Button } from "@/components/ui/button";
import { api, useApp } from "@/lib/client";
import {
  education,
  list,
  type Catalog,
  type Job,
  type Course,
  type Order,
  type User,
} from "@/lib/types";
import styles from "./workspace.module.css";

export type OrganizationDetails = {
  registration: string;
  area: string;
  domain: string;
};
export type Editor =
  | { kind: "jobs"; job?: Job }
  | { kind: "courses"; course?: Course; order?: Order; suggestion?: string }
  | { kind: "requests"; order?: Order; suggestion?: string }
  | { kind: "organization"; details?: OrganizationDetails | null };

function Skills({
  name,
  title,
  catalog,
  initial,
  required,
  suggest,
}: {
  name: string;
  title: string;
  catalog: string[];
  initial: string[];
  required?: boolean;
  suggest?: boolean;
}) {
  const { t, notice } = useApp();
  const id = useId();
  const [selected, select] = useState(initial);
  const [draft, change] = useState("");
  const [description, describe] = useState("");
  const [busy, loading] = useState(false);
  const add = (input: string) => {
    const valid = list(input);
    if (!valid.length) return;
    select((current) => [...new Set([...current, ...valid])]);
    change("");
  };
  async function extract() {
    loading(true);
    try {
      const data = await api<{ skills: string[] }>("infer", {
        text: description,
      });
      if (!data.skills.length)
        notice(
          t(
            "Chưa tìm thấy kỹ năng trong danh mục. Hãy nhập thủ công.",
            "No listed skills found. Add your own.",
          ),
        );
      select((current) => [...new Set([...current, ...data.skills])]);
    } catch (e) {
      notice((e as Error).message);
    } finally {
      loading(false);
    }
  }
  return (
    <fieldset className={styles.skillbox}>
      <legend>{title}</legend>
      {selected.length > 0 && (
        <div className="row tags">
          {selected.map((value) => (
            <button
              key={value}
              type="button"
              className="tag plain"
              onClick={() =>
                select((items) => items.filter((skill) => skill !== value))
              }
              aria-label={t("Bỏ ", "Remove ") + value}
            >
              {value}
              <X size={14} />
            </button>
          ))}
        </div>
      )}
      <div className={styles.entry}>
        <input
          aria-label={title}
          list={id}
          maxLength={120}
          value={draft}
          placeholder={t("Tìm hoặc nhập kỹ năng", "Search or type a skill")}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add(draft);
            }
          }}
          onChange={(e) => change(e.target.value)}
          required={required && !selected.length}
        />
        <datalist id={id}>
          {catalog
            .filter((skill) => !selected.includes(skill))
            .map((skill) => (
              <option key={skill} value={skill} />
            ))}
        </datalist>
        <Button
          type="button"
          size="icon"
          variant="outline"
          disabled={!draft.trim()}
          aria-label={t("Thêm kỹ năng", "Add skill")}
          onClick={() => add(draft)}
        >
          <Plus />
        </Button>
        <input
          type="hidden"
          name={name}
          value={[...selected, draft].join(",")}
        />
      </div>
      {suggest && (
        <details>
          <summary>
            {t(
              "Trích kỹ năng từ mô tả công việc",
              "Extract skills from a job description",
            )}
          </summary>
          <label>
            {t(
              "Chỉ dùng để phân tích, không lưu mô tả.",
              "Analysis only. The description is discarded.",
            )}
            <textarea
              maxLength={5000}
              value={description}
              onChange={(e) => describe(e.target.value)}
            />
          </label>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!description.trim() || busy}
            onClick={extract}
          >
            <Sparkles />
            {busy
              ? t("Đang đọc…", "Reading…")
              : t("Gợi ý để duyệt", "Suggest for review")}
          </Button>
        </details>
      )}
    </fieldset>
  );
}

export function EditorDialog({
  editor,
  catalog,
  close,
  done,
}: {
  editor: Editor;
  catalog: Catalog;
  close: () => void;
  done: () => void;
}) {
  const { t, setUser, user } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, showError] = useState("");
  const job = editor.kind === "jobs" ? editor.job : undefined;
  const course = editor.kind === "courses" ? editor.course : undefined;
  const order = editor.kind === "requests" ? editor.order : undefined;
  const fromOrder = editor.kind === "courses" ? editor.order : undefined;
  const details = editor.kind === "organization" ? editor.details : undefined;
  const suggestion =
    editor.kind === "courses" || editor.kind === "requests"
      ? editor.suggestion
      : undefined;
  const item = job || course || order;
  const title =
    editor.kind === "jobs"
      ? job
        ? t("Sửa tin tuyển dụng", "Edit job")
        : t("Đăng tin tuyển dụng", "Post a job")
      : editor.kind === "courses"
        ? course
          ? t("Cập nhật khóa học", "Edit course")
          : t("Mở khóa học", "Create course")
        : editor.kind === "requests"
          ? order
            ? t("Sửa đơn đào tạo", "Edit training order")
            : t("Đặt hàng đào tạo", "Request training")
          : t("Hồ sơ tổ chức", "Organization profile");
  const qty = (
    name: string,
    label: string,
    value?: number,
    min = 0,
    max = 1000000,
  ) => (
    <label>
      {label}
      <input
        type="number"
        name={name}
        defaultValue={value}
        min={min}
        max={max}
        step="1"
        required
        inputMode="numeric"
      />
    </label>
  );
  const options = (
    name: string,
    label: string,
    values: string[],
    value?: string,
  ) => (
    <label>
      {label}
      <select name={name} defaultValue={value || ""} required>
        <option value="" disabled>
          {t("Chọn…", "Select…")}
        </option>
        {values.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    showError("");
    const payload: Record<string, string | number | string[] | boolean> = {};
    for (const [key, value] of new FormData(event.currentTarget)) {
      const raw = String(value).trim();
      payload[key] = [
        "preferred",
        "required",
        "certificates",
        "skills",
        "prerequisites",
      ].includes(key)
        ? list(raw)
        : [
              "salary",
              "demand",
              "cost",
              "weeks",
              "capacity",
              "enrolled",
              "graduates",
              "employed",
              "hired",
            ].includes(key)
          ? Number(raw)
          : raw;
    }
    if (editor.kind === "jobs") payload.internship = !!payload.internship;
    try {
      if (editor.kind === "organization")
        setUser(await api<User>("organization", payload, "PUT"));
      else
        await api(
          editor.kind + (item ? "/" + item.id : ""),
          payload,
          item ? "PUT" : "POST",
        );
      done();
    } catch (e) {
      showError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const initial =
    course?.skills ||
    order?.skills ||
    fromOrder?.skills ||
    (suggestion ? [suggestion] : []);
  return (
    <Modal title={title} close={close}>
      <form onSubmit={save} className={"stack " + styles.editor}>
        {editor.kind === "organization" ? (
          <>
            <p>{user?.name}</p>
            <label>
              {t(
                "Mã số doanh nghiệp hoặc mã cơ sở đào tạo",
                "Business or institution registration number",
              )}
              <input
                name="registration"
                defaultValue={details?.registration}
                required
                maxLength={120}
              />
            </label>
            <label>
              {t("Tên miền chính thức", "Official domain")}
              <input
                name="domain"
                placeholder="example.edu.vn"
                defaultValue={details?.domain}
                maxLength={150}
                required
              />
            </label>
            {user?.verified && (
              <div className="alert">
                {t(
                  "Thay đổi hồ sơ sẽ tạm ẩn tin của tổ chức đến khi được duyệt lại.",
                  "Changing details hides listings until approval is renewed.",
                )}
              </div>
            )}
          </>
        ) : (
          <label>
            {editor.kind === "jobs"
              ? t("Tên vị trí", "Job title")
              : editor.kind === "courses"
                ? t("Tên khóa học", "Course name")
                : t("Tên chương trình đề xuất", "Proposed program")}
            <input
              required
              name="title"
              maxLength={120}
              defaultValue={item?.title || fromOrder?.title || suggestion}
            />
          </label>
        )}
        <div className={styles.fields}>
          {editor.kind !== "requests" &&
            options(
              "area",
              t("Khu vực", "Area"),
              catalog.areas.map((a) => a.name),
              job?.area || course?.area || details?.area,
            )}
          {editor.kind === "jobs" && (
            <>
              {options(
                "sector",
                t("Lĩnh vực", "Sector"),
                catalog.sectors,
                job?.sector,
              )}
              {options(
                "education",
                t("Trình độ tối thiểu", "Minimum education"),
                education,
                job?.education,
              )}
              <label>
                {t("Hạn nộp hồ sơ", "Application deadline")}
                <input
                  type="date"
                  name="deadline"
                  required
                  defaultValue={job?.deadline}
                />
              </label>
              {qty(
                "salary",
                t("Lương tháng (đồng)", "Monthly salary (VND)"),
                job?.salary,
                0,
                10000000000,
              )}
              {qty(
                "demand",
                t("Số người cần tuyển", "Hiring target"),
                job?.demand,
                1,
              )}
              {qty(
                "hired",
                t("Đã tuyển, có xác nhận", "Confirmed hires"),
                job?.hired || 0,
              )}
              <label>
                <input
                  type="checkbox"
                  name="internship"
                  defaultChecked={job?.internship}
                />
                {t("Chương trình thực tập", "Internship")}
              </label>
            </>
          )}
          {editor.kind === "courses" && (
            <>
              <label>
                {t("Ngành đào tạo", "Major")}
                <input
                  required
                  name="major"
                  defaultValue={course?.major}
                  maxLength={120}
                />
              </label>
              {qty(
                "cost",
                t("Học phí mỗi người (đồng)", "Tuition per learner (VND)"),
                course?.cost,
                0,
                10000000000,
              )}
              {qty(
                "weeks",
                t("Thời lượng (tuần)", "Length (weeks)"),
                course?.weeks,
                1,
                520,
              )}
              <label>
                {t("Lịch học", "Schedule")}
                <input
                  required
                  name="schedule"
                  maxLength={120}
                  defaultValue={course?.schedule}
                  placeholder={t("Ví dụ, buổi tối", "e.g. evenings")}
                />
              </label>
              {qty(
                "capacity",
                t("Sức chứa", "Capacity"),
                course?.capacity || fromOrder?.demand,
                1,
              )}
              {qty(
                "enrolled",
                t("Đã ghi danh", "Enrolled"),
                course?.enrolled || 0,
              )}
              {qty(
                "graduates",
                t("Đã tốt nghiệp", "Graduated"),
                course?.graduates || 0,
              )}
              {qty(
                "employed",
                t("Có việc, đã xác nhận", "Confirmed employment"),
                course?.employed || 0,
              )}
            </>
          )}
          {editor.kind === "requests" &&
            qty("demand", t("Số học viên", "Learners"), order?.demand, 1)}
        </div>
        {editor.kind === "jobs" && (
          <>
            <Skills
              required
              suggest
              name="required"
              title={t("Kỹ năng bắt buộc", "Required skills")}
              catalog={catalog.skills}
              initial={job?.required || []}
            />
            <Skills
              name="preferred"
              title={t("Kỹ năng ưu tiên", "Preferred skills")}
              catalog={catalog.skills}
              initial={job?.preferred || []}
            />
          </>
        )}
        {(editor.kind === "requests" || editor.kind === "courses") && (
          <Skills
            required
            name="skills"
            title={t("Kỹ năng đầu ra", "Learning outcomes")}
            catalog={catalog.skills}
            initial={initial}
          />
        )}
        {editor.kind === "courses" && (
          <Skills
            name="prerequisites"
            title={t("Kỹ năng tiên quyết", "Prerequisites")}
            catalog={catalog.skills}
            initial={course?.prerequisites || []}
          />
        )}
        {(editor.kind === "jobs" || editor.kind === "courses") && (
          <label>
            {editor.kind === "jobs"
              ? t("Chứng chỉ bắt buộc", "Required certificates")
              : t("Chứng chỉ được cấp", "Certificates awarded")}
            <input
              name="certificates"
              defaultValue={(job || course)?.certificates.join(", ")}
              placeholder={t("Phân cách bằng dấu phẩy", "Separate with commas")}
            />
          </label>
        )}
        {error && (
          <div role="alert" className="alert">
            {error}
          </div>
        )}
        <div className="between">
          <Button type="button" onClick={close} variant="ghost">
            {t("Hủy", "Cancel")}
          </Button>
          <Button disabled={busy}>
            {busy
              ? t("Đang lưu…", "Saving…")
              : editor.kind === "organization"
                ? t("Gửi xác minh", "Submit for verification")
                : t("Lưu thay đổi", "Save changes")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
