"use client";
import { useState } from "react";
import { useApp } from "@/lib/client";
import { type Recommendation, money, number } from "@/lib/types";
import { Plus, Minus } from "lucide-react";
import s from "./career-compare.module.css";
import { Button } from "./ui/button";
export function CareerCompare({
  jobs,
  active,
  select,
  busy,
  budget,
}: {
  jobs: Recommendation[];
  active: Recommendation;
  select: (id: string) => void;
  busy: boolean;
  budget: number;
}) {
  const { t } = useApp();
  const [second, choose]=useState("");
  const [third, add]=useState<string | null>(null);
  const choices=jobs.filter(j=>j.id!==active.id);
  const other=choices.find(j=>j.id===second) ?? choices.find(j=>j.id!==third) ?? choices[0];
  if(!other)return null;
  const remaining=choices.filter(j=>j.id!==other.id);
  const extra=third===null?undefined:remaining.find(j=>j.id===third)??remaining[0];
  const selected=extra?[active,other,extra]:[active,other];
  const headers=[t("Nghề","Role"), t("Điểm / 100","Score / 100"),t("Kỹ năng và điều kiện","Skills & requirements"),t("Cần học","Training"),t("Học phí","Tuition"),t("Di chuyển / lượt","Trip estimate"),t("Thu nhập / tháng","Monthly pay")];
  const options=(list:Recommendation[])=>list.map(j=><option key={j.id} value={j.id}>{j.title} · {j.area}</option>);
  return <details id="career-compare" className={"panel no-print "+s.compare}>
    <summary>{t("So sánh với nghề khác","Compare another career")}</summary>
    <div className="stack">
      <div className={s.form}>
        <label>{t("Nghề đối chiếu","Compare with")}
          <select aria-label={t("Nghề đối chiếu","Compare with")} value={other.id} disabled={busy} onChange={e=>choose(e.target.value)}>
            {options(choices.filter(j=>j.id!==extra?.id))}
          </select>
        </label>
        {extra && <label>{t("Nghề thứ ba","Third role")}
          <select aria-label={t("Nghề thứ ba","Third role")} value={extra.id} disabled={busy} onChange={e=>add(e.target.value)}>
            {options(remaining)}
          </select>
        </label>}
        {remaining.length>0 && <Button type="button" disabled={busy} variant="outline" onClick={()=>add(extra?null:remaining[0].id)}>
          {extra?<><Minus/>{t("Bỏ nghề thứ ba","Remove third role")}</>:<><Plus/>{t("Thêm nghề thứ ba","Add third role")}</>}
        </Button>}
      </div>
      <table aria-label={t("So sánh nghề theo cùng hồ sơ","Career comparison for the same profile")}>
        <thead><tr>{headers.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {selected.map(j=>{
            const {plan}=j;
            const required=[...j.missing,...j.missing_certificates.map(c=>t("Chứng chỉ · ","Credential · ")+c),...(!j.education_met?[j.education]:[])];
            return <tr key={j.id}>
              <th scope="row">{j.title}<small>{j.area}</small></th>
              <td data-label={headers[1]}><strong>{Number.isFinite(j.score)?number(j.score):"—"}</strong><span className={s.track} aria-hidden="true"><span style={{transform:"scaleX("+(Number.isFinite(j.score)?Math.max(0,Math.min(100,j.score))/100:0)+")"}}/></span></td>
              <td data-label={headers[2]}>
                <b>{t("Đã có","Matched")} {j.matched.length}/{j.required.length}</b> {j.matched.join(", ")}
                {required.length>0 && <small>{t("Thiếu","Missing")} · {required.join(", ")}</small>}
                {j.schedule_conflicts.length>0 && <small>{t("Cần đối chiếu lịch lớp","Check lesson times")}</small>}
              </td>
              <td data-label={headers[3]}>{plan.feasible?<><b>{plan.weeks} {t("tuần","weeks")}</b><small>{plan.courses.map(c=>c.title).join(" → ")||t("Đã đủ yêu cầu đào tạo","Training complete")}</small></>:t("Chưa đủ khóa học","Incomplete")}</td>
              <td data-label={headers[4]}>{plan.feasible && Number.isFinite(plan.cost)?money(plan.cost):"—"}{plan.feasible && Number.isFinite(plan.cost) && plan.cost>budget && <small>{t("Vượt quỹ","Over budget")} {money(plan.cost-budget)}</small>}</td>
              <td data-label={headers[5]}>{Number.isFinite(j.commute_cost)?"≈ "+money(j.commute_cost as number):"—"}{Number.isFinite(j.distance) && <small>{number(j.distance as number)} km</small>}</td>
              <td data-label={headers[6]}>{Number.isFinite(j.salary)?money(j.salary):"—"}</td>
            </tr>;
          })}
        </tbody>
      </table>
      <small>{t("Điểm phù hợp không dự báo xác suất được tuyển. Thu nhập là giả định. Chi phí mỗi lượt ước tính theo khoảng cách thẳng × 1,3 × 1.500 ₫/km. ShiftWay dùng giá vé bạn chọn.","Scores are not hiring probabilities. Pay is illustrative. Trip estimate uses straight-line distance × 1.3 × 1,500 ₫/km. ShiftWay uses your fare.")}</small>
      <div className="row">
        {selected.slice(1).map((j,i)=><Button key={j.id} disabled={busy} variant="outline" onClick={()=>{
          if (i===0)choose(active.id);
          else add(active.id);
          select(j.id);
        }}>{t("Xem đồ thị của","View graph for")} {j.title}</Button>)}
      </div>
    </div>
  </details>;
}
