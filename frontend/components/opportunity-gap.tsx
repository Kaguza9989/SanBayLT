"use client";

import {
  CheckCircle2,
  Wrench,
  XCircle,
  HelpCircle,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { Button } from "./ui/button";
import {
  clock,
  income,
  type Cash,
  type Params,
  type Schedule,
} from "@/lib/shiftway";
import { shuttleOption } from "@/lib/decision";
import { money, type Profile, type Recommendation } from "@/lib/types";

export type BarrierStatus = "met" | "fixable" | "unmet" | "insufficient";

export type BarrierItem = {
  id: string;
  group: string;
  status: BarrierStatus;
  statusLabel: string;
  cause: string;
  current: string;
  target: string;
  action: string;
  basis: string;
  priority: number;
};

export function evaluateOpportunityGap(
  job: Recommendation,
  profile: Profile,
  item: Schedule | undefined,
  p: Params,
  c: Cash,
): { items: BarrierItem[]; decisive: BarrierItem | null } {
  const cash = income(p, c, 100);
  const items: BarrierItem[] = [];

  // 1. Kỹ năng
  items.push({
    id: "skills",
    group: "Kỹ năng chuyên môn",
    status:
      job.missing.length === 0
        ? "met"
        : job.plan.feasible
          ? "fixable"
          : "unmet",
    statusLabel:
      job.missing.length === 0
        ? "Đáp ứng"
        : job.plan.feasible
          ? "Có thể khắc phục"
          : "Chưa đáp ứng",
    cause:
      job.missing.length === 0
        ? "Đã xác nhận đủ kỹ năng bắt buộc trong danh mục mẫu."
        : `Thiếu ${job.missing.length}/${job.required.length} kỹ năng bắt buộc: ${job.missing.join(", ")}.`,
    current: `${job.matched.length}/${job.required.length} kỹ năng đã xác nhận`,
    target: `${job.required.length}/${job.required.length} kỹ năng bắt buộc`,
    action: job.plan.feasible
      ? `Học lộ trình ${job.plan.courses.length} khóa (${job.plan.weeks} tuần).`
      : "Chưa đủ khóa học trong danh mục mô phỏng; cần tìm lớp bổ sung bên ngoài.",
    basis: job.plan.feasible && Number.isFinite(job.plan.cost) ? `${job.plan.weeks} tuần · ${money(job.plan.cost)}` : "Danh mục mẫu",
    priority: job.missing.length === 0 ? 0 : job.plan.feasible ? 3 : 8,
  });

  // 2. Bằng cấp và chứng chỉ
  const missingCert = job.missing_certificates;
  const certInPlan = job.plan.feasible && missingCert.length > 0;
  items.push({
    id: "credentials",
    group: "Bằng cấp & chứng chỉ",
    status:
      job.education_met && missingCert.length === 0
        ? "met"
        : !profile.education && job.education
          ? "insufficient"
          : !job.education_met
            ? "unmet"
            : certInPlan
              ? "fixable"
              : "unmet",
    statusLabel:
      job.education_met && missingCert.length === 0
        ? "Đáp ứng"
        : !profile.education && job.education
          ? "Chưa đủ dữ liệu"
          : !job.education_met
            ? "Chưa đáp ứng"
            : certInPlan
              ? "Có thể khắc phục"
              : "Chưa đáp ứng",
    cause: !profile.education && job.education
      ? "Chưa khai báo trình độ học vấn nên chưa thể xác nhận điều kiện bắt buộc."
      : !job.education_met
        ? `Học vấn khai báo (${profile.education}) thấp hơn yêu cầu (${job.education}).`
        : missingCert.length > 0
          ? `Cần chứng chỉ bắt buộc: ${missingCert.join(", ")}.`
          : "Khớp học vấn và chứng chỉ yêu cầu trong bản mẫu.",
    current: `${profile.education || "Chưa khai báo"}${profile.certificates.length ? " · " + profile.certificates.join(", ") : ""}`,
    target: `${job.education || "Chưa rõ"}${job.certificates.length ? " · " + job.certificates.join(", ") : ""}`,
    action: !job.education_met
      ? "Xác minh trực tiếp với doanh nghiệp xem có nhận tương đương hoặc đổi sang vị trí phù hợp học vấn."
      : missingCert.length > 0
        ? "Hoàn thành khóa cấp chứng chỉ và xác minh đơn vị sát hạch được công nhận."
        : "Giữ giấy tờ gốc khi đối chiếu nhà tuyển dụng.",
    basis: "Điều kiện bắt buộc kiểm độc lập với điểm AI",
    priority: !job.education_met ? 9 : missingCert.length > 0 ? 5 : 0,
  });

  // 3. Chi phí đào tạo
  const fees = cash.tuition + cash.certCost;
  const funds = c.reserve + cash.grant;
  const overBudget = fees > funds;
  items.push({
    id: "tuition",
    group: "Chi phí đào tạo",
    status: overBudget ? "fixable" : "met",
    statusLabel: overBudget ? "Có thể khắc phục" : "Đáp ứng",
    cause: overBudget
      ? `Thiếu ${money(fees - funds)} để trả học phí và phí chứng chỉ.`
      : `Đủ chi trả ${money(fees)} tiền học và chứng chỉ. Vé, sinh hoạt và thu nhập giảm được tính riêng trong mục tài chính.`,
    current: `Quỹ ${money(c.reserve)} + hỗ trợ ${money(cash.grant)}`,
    target: `Học phí ${money(cash.tuition)}${(c.certCost ?? 0) > 0 ? ` + chứng chỉ ${money(c.certCost ?? 0)}` : ""}`,
    action: overBudget
      ? "Thử tăng hỗ trợ một lần hoặc chọn phương án lộ trình ít học phí hơn trong What If."
      : "Xác nhận lại học phí thực tế với cơ sở đào tạo.",
    basis: money(fees),
    priority: overBudget ? 6 : 0,
  });

  // 4. Thời gian học
  const unknownClass = p.weeks > 0 && (!item || !p.service);
  const skipped = !p.weeks && (job.plan.weeks > 0 || !job.plan.feasible);
  const full = p.weeks > 0 && p.seats === 0;
  const conflict = p.weeks > 0 && (job.schedule_conflicts.length > 0 || Boolean(item?.lesson.reason));
  items.push({
    id: "study_time",
    group: "Thời gian & lịch học",
    status: full || skipped ? "unmet" : unknownClass ? "insufficient" : conflict ? "fixable" : "met",
    statusLabel: full || skipped ? "Chưa đáp ứng" : unknownClass ? "Chưa đủ dữ liệu" : conflict ? "Có thể khắc phục" : "Đáp ứng",
    cause:
      full ? "Hết chỗ học theo sức chứa đã chọn." : skipped ? "Bạn đang bỏ qua đào tạo, điều kiện nghề vẫn cần xác nhận." : unknownClass ? "Chưa có lịch xe để kiểm tra giờ học." :
      p.weeks === 0
        ? "Không cần bổ sung khóa học bắt buộc trong kịch bản hiện tại."
        : item?.lesson.reason
          ? `Lịch học gặp rào cản: ${item.lesson.reason}.`
          : job.schedule_conflicts.length > 0
            ? `Lịch khóa mẫu (${job.schedule_conflicts.join(", ")}) khác khung giờ rảnh khai báo.`
            : `Thời lượng ${p.weeks} tuần khớp lịch di chuyển hai chiều.`,
    current: profile.availability || "Chưa giới hạn khung giờ",
    target: p.weeks > 0 ? `${p.weeks} tuần · 3 buổi/tuần` : "0 tuần",
    action: full ? "Kiểm tra số chỗ học hoặc đổi lớp." : skipped ? "Xem lại khóa học cần bổ sung." : conflict
      ? "Dời giờ học trong ShiftWay hoặc hỏi cơ sở đào tạo về lớp cuối tuần/buổi tối."
      : "Xác nhận lịch khai giảng thực tế.",
    basis: `${p.weeks} tuần`,
    priority: full || skipped ? 8 : unknownClass || conflict ? 6 : 0,
  });

  // 5. Điều kiện tuyển dụng
  items.push({
    id: "hiring",
    group: "Điều kiện tuyển dụng thực tế",
    status: "insufficient",
    statusLabel: "Chưa đủ dữ liệu",
    cause: "Đây là phương án tham khảo. Cần xác minh vị trí còn tuyển và điều kiện cụ thể.",
    current: `Mã tin mẫu ${job.id} (${job.source})`,
    target: "Thông báo tuyển dụng còn hiệu lực có xác nhận của doanh nghiệp",
    action: "Đối chiếu trực tiếp yêu cầu sức khỏe, ngoại ngữ, lý lịch và hạn nộp với nhà tuyển dụng.",
    basis: "Xem Trung tâm minh chứng",
    priority: 1,
  });

  // 6. Phương tiện & ghế xe
  const noBus = !p.service || p.holiday || p.bus === 0;
  items.push({
    id: "transport",
    group: "Phương tiện & sức chứa xe",
    status: !p.service ? "insufficient" : noBus ? "unmet" : "met",
    statusLabel: !p.service ? "Chưa đủ dữ liệu" : noBus ? "Chưa đáp ứng" : "Đáp ứng",
    cause: !p.service
      ? "Chưa có dữ liệu tuyến xe cho hành lang này."
      : p.holiday
        ? "Ngày nghỉ không có xe vận hành trong kịch bản."
        : p.bus === 0
          ? "Số ghế mỗi chuyến đang bằng 0."
          : `Đang mô phỏng ${p.bus} ghế/chuyến, đi bộ ${p.walk} phút và đổi xe ${p.transfer} phút.`,
    current: p.service && !p.holiday ? `${p.bus} ghế/chuyến · đi bộ ${p.walk}p` : "Không có dịch vụ",
    target: "Có chuyến hai chiều còn ghế trống",
    action: noBus
      ? "Kiểm tra lịch xe trong ShiftWay, số ghế trong Policy Lab hoặc hỏi phương tiện khác."
      : "Xác nhận điểm đón thực tế với đơn vị vận chuyển.",
    basis: `Vé giả định ${money(p.fare)}/lượt`,
    priority: noBus ? 8 : 0,
  });

  // 7. Giờ xe (đi và về)
  const busBlocked = Boolean(item?.work.reason);
  const min=shuttleOption(item,p);
  items.push({
    id: "bus_timing",
    group: "Giờ xe đi & xe về sau ca",
    status: !item
      ? "insufficient"
      : !p.service
        ? "insufficient"
        : busBlocked
          ? "fixable"
          : "met",
    statusLabel: !item || !p.service
      ? "Chưa đủ dữ liệu"
      : busBlocked
        ? "Có thể khắc phục"
        : "Đáp ứng",
    cause: !item
      ? "Đang tải kết quả ShiftWay."
      : busBlocked
        ? `Rào cản di chuyển theo ca: ${item.work.reason} (ca ${clock(item.work.start)}–${clock(item.work.end)}).`
        : `Đủ hai chiều: đi ${item.work.out ? clock(item.work.out[0]) : "—"} và xe về ${item.work.back ? clock(item.work.back[1]) : "—"}.`,
    current: item?.work.back
      ? `Xe về ${clock(item.work.back[1])} → nhà ${clock(item.work.back[5])}`
      : item?.work.reason || "Chưa có chuyến",
    target: item ? `Có xe sau ${clock(item.work.end + 5)} và chờ ≤ 90 phút` : "Đủ 2 chiều",
    action: busBlocked
      ? min === null
        ? "Chỉ đổi giờ xe về chưa đủ. Kiểm tra giờ đi, ca, chuyển tuyến và số ghế."
        : min === 0
          ? "Trở về giờ xe gốc (0 phút) để kịp chuyến về."
          : "Thử dời giờ xe về " + min + " phút so với lịch gốc. Cần đơn vị vận tải phối hợp."
      : "Kiểm tra khả năng trễ chuyến và ngày lễ.",
    basis: `Dời xe hiện tại: ${p.shuttle >= 0 ? "+" : ""}${p.shuttle} phút`,
    priority: busBlocked ? 10 : 0,
  });

  // 8. Ca làm việc
  const overnight = p.end < p.start;
  items.push({
    id: "shift",
    group: "Khung ca làm việc",
    status: p.start === p.end ? "insufficient" : overnight && busBlocked ? "unmet" : "met",
    statusLabel: p.start === p.end ? "Chưa đủ dữ liệu" : overnight && busBlocked ? "Chưa đáp ứng" : "Đáp ứng",
    cause:
      p.start === p.end
        ? "Giờ bắt đầu trùng giờ kết thúc nên chưa xác định ca làm."
        : overnight
          ? `Ca qua đêm ${clock(p.start)} – ${clock(p.end + 1440)} cần kiểm tra kỹ sức khỏe và chuyến về sáng hôm sau.`
          : `Ca làm ${clock(p.start)} – ${clock(p.end)} (${Math.round(((p.end - p.start + 1440) % 1440) / 60 * 10) / 10} giờ).`,
    current: `${clock(p.start)} – ${clock(p.end < p.start ? p.end + 1440 : p.end)}`,
    target: "Khớp sức khỏe, thời gian chăm sóc gia đình và chuyến xe",
    action: "Thử đổi sang ca ngày 07:00–15:00 hoặc ca chiều có xe về phù hợp.",
    basis: "Tính theo phút liên tục, không sai thứ tự qua nửa đêm",
    priority: p.start === p.end ? 7 : 0,
  });

  // 9. Khả năng tài chính & sinh kế
  const shortLiving = cash.afterLiving!==null && cash.afterLiving<0;
  items.push({
    id: "finance",
    group: "Khả năng tài chính & hoàn vốn",
    status:
      cash.monthly === null
        ? "insufficient"
        : cash.monthly <= 0 || shortLiving
          ? "unmet"
          : cash.gap > 0
            ? "fixable"
            : "met",
    statusLabel:
      cash.monthly === null
        ? "Chưa đủ dữ liệu"
        : cash.monthly <= 0 || shortLiving
          ? "Chưa đáp ứng"
          : cash.gap > 0
            ? "Có thể khắc phục"
            : "Đáp ứng",
    cause:
      cash.monthly === null
        ? "Chưa nhập thu nhập mới giả định nên không tính được hoàn vốn."
        : shortLiving ? "Thu nhập mới sau vé còn thiếu "+money(-(cash.afterLiving??0))+"/tháng để trang trải sinh hoạt."
        : cash.monthly <= 0
          ? `Chênh lệch thu nhập ròng sau vé là ${money(cash.monthly)}/tháng (không hoàn vốn).`
          : cash.gap > 0
            ? `Thiếu hụt dòng tiền trong giai đoạn học khoảng ${money(cash.gap)}.`
            : `Đủ quỹ đệm. Dự tính hoàn vốn sau ${cash.payback} tháng kể từ khi học xong, gồm thời gian chờ.`,
    current: `Quỹ đệm ${money(c.reserve)} · thiếu kỳ học ${money(cash.gap)}`,
    target: `Tổng chi phí sau hỗ trợ ${money(cash.cost)} · chênh ròng > 0`,
    action:
      shortLiving ? "Đối chiếu lại thu nhập, tiền vé và sinh hoạt hằng tháng trước khi quyết định." : cash.gap > 0
        ? `Cần bổ sung hỗ trợ/quỹ tối thiểu ${money(cash.gap)} hoặc giảm phí phát sinh.`
        : cash.monthly !== null && cash.monthly <= 0
          ? "Cân nhắc nghề khác có mức lương ròng tốt hơn sau tiền vé."
          : "Theo dõi sát thu nhập giảm thực tế trong thời gian học.",
    basis: `Tổng kinh tế ${money(cash.gross)} · hoàn vốn ${cash.payback !== null ? cash.payback + " tháng" : cash.monthly === null ? "chưa xác định" : "không đạt"}`,
    priority: cash.monthly===null ? 6 : shortLiving || cash.monthly <= 0 ? 8 : cash.gap > 0 ? 7 : 0,
  });

  const nonMet = items.filter((x) => x.status !== "met" && x.priority >= 2);
  nonMet.sort((a, b) => b.priority - a.priority);
  return { items, decisive: nonMet[0] || null };
}

export function OpportunityGapPanel({
  job,
  profile,
  item,
  p,
  c,
  onOpenWhatIf,
}: {
  job: Recommendation;
  profile: Profile;
  item?: Schedule;
  p: Params;
  c: Cash;
  onOpenWhatIf?: () => void;
}) {
  const { items, decisive } = evaluateOpportunityGap(job, profile, item, p, c);
  const iconFor = (st: BarrierStatus) =>
    st === "met" ? (
      <CheckCircle2 size={16} color="var(--green)" aria-hidden="true" />
    ) : st === "fixable" ? (
      <Wrench size={16} color="var(--orange)" aria-hidden="true" />
    ) : st === "unmet" ? (
      <XCircle size={16} color="var(--red)" aria-hidden="true" />
    ) : (
      <HelpCircle size={16} color="var(--muted)" aria-hidden="true" />
    );

  const toneFor = (st: BarrierStatus) =>
    st === "met" ? "ok" : st === "fixable" || st === "unmet" ? "warn" : "";

  return (
    <section className="stack" aria-label="Phân tích khoảng cách cơ hội (Opportunity Gap)">
      <div className="between" style={{ gap: 10 }}>
        <div>
          <h3>Khoảng cách cơ hội (Opportunity Gap) · 9 nhóm rào cản</h3>
          <small>
            Tách riêng mức phù hợp kỹ năng với 9 điều kiện thực tế để đi học, đi làm và trở về nhà.
          </small>
        </div>
        {onOpenWhatIf && (
          <Button type="button" size="sm" onClick={onOpenWhatIf}>
            Thử giải pháp trong What If <ArrowRight size={15} />
          </Button>
        )}
      </div>

      {decisive && (
        <div
          className="alert"
          role="status"
          style={{ display: "flex", flexDirection: "column", gap: 6 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={17} aria-hidden="true" />
            <strong>Rào cản quyết định: {decisive.group} ({decisive.statusLabel})</strong>
          </div>
          <p style={{ margin: 0 }}>{decisive.cause}</p>
          <small>
            <b>Gợi ý khắc phục:</b> {decisive.action} ({decisive.basis})
          </small>
        </div>
      )}

      <div className="table">
        <table>
          <thead>
            <tr>
              <th>Nhóm rào cản</th>
              <th>Trạng thái</th>
              <th>Hiện tại → Cần đạt</th>
              <th>Nguyên nhân & Hướng khắc phục</th>
            </tr>
          </thead>
          <tbody>
            {items.map((b) => (
              <tr key={b.id}>
                <td>
                  <strong>{b.group}</strong>
                  <br />
                  <small>{b.basis}</small>
                </td>
                <td>
                  <span
                    className={`tag ${toneFor(b.status)}`}
                    style={{ display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" }}
                  >
                    {iconFor(b.status)}
                    {b.statusLabel}
                  </span>
                </td>
                <td>
                  <small>
                    <b>Hiện:</b> {b.current}
                    <br />
                    <b>Cần:</b> {b.target}
                  </small>
                </td>
                <td>
                  <small>
                    {b.cause} <b>→</b> {b.action}
                  </small>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
