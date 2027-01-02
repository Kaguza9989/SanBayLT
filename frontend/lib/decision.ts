import { money, type Recommendation, type Result } from "./types";
import { income, type Params, type Cash, type Schedule } from "./shiftway";

// p holds both adjustments for Policy Lab. idx determines which are applied to this person.
export type Snapshot = { p: Params; c: Cash; idx: number; revision?: Result };
export type Trial = { current: Snapshot; history: Snapshot[]; tab?: number };

export function sameRecord<T extends Record<string, unknown>>(a: T, b: T) {
  return (Object.keys(a) as (keyof T)[]).every((k) => a[k] === b[k]);
}

export function scenario(p: Params, idx: number): Params {
  return {
    ...p,
    delay: p.weeks && idx & 1 ? p.delay : 0,
    shuttle: idx & 2 ? p.shuttle : 0,
  };
}

export function revisedSchedule(p:Params,idx:number,changes:Partial<Params>) {
  const next = {...p, ...changes};
  let selected = idx;
  if (changes.delay !== undefined) {
    if (changes.delay) selected |= 1;
    else {
      selected &= ~1;
      next.delay = p.delay;
    }
  }
  if (changes.shuttle !== undefined) {
    if (changes.shuttle) selected |= 2;
    else {
      selected &= ~2;
      next.shuttle = p.shuttle;
    }
  }
  return {p: sameRecord(next, p) ? p : next, idx: selected};
}

export function checkCases(rows:Schedule[]) {
  if(!Array.isArray(rows) || rows.length!==4 || rows.some((row,i) => row?.key!=="ABCD"[i] ||
    !row.methods?.[2] || !row.work || !row.lesson ||
    [row.work,row.lesson].some(leg=>!Number.isInteger(leg.start)||!Number.isInteger(leg.end)||
       typeof leg.reason!=="string" || [leg.out,leg.back].some(trip=>trip===null?!leg.reason:
         !Array.isArray(trip) || trip.length!==6 || trip.some((v,j)=>!Number.isInteger(v)||(j>0&&v<trip[j-1])))))) {
    throw Error("Thiếu kết quả lịch trình. Hãy tính lại.");
  }
  return rows;
}

export function shuttleOption(schedule:Schedule|undefined, p:Params) {
  const minimum=schedule?.min_shuttle;
  if (!p.bus || !schedule?.work.out || schedule.work.back || minimum==null ||
    !Number.isInteger(minimum) || minimum<0 || minimum>120 || minimum%5 || p.shuttle===minimum) return null;
  return minimum;
}

// The group cap limits the simulated allocation, not the ability to commute independently.
export function feasibility(schedule:Schedule|undefined, job:Recommendation, p:Params, cash:ReturnType<typeof income>) {
  const issues = new Map<string,string>();
  const add = (id:string, label:string) => issues.set(id,label);
  if (job.missing.length) add("skills","Cần học thêm " + job.missing.join(", "));
  if (job.missing_certificates.length) add("credentials","Chưa có chứng chỉ " + job.missing_certificates.join(", "));
  if (!job.education_met) add("education","Chưa xác nhận học vấn " + job.education);
  if (!job.plan.feasible) add("plan","Thiếu khóa học phù hợp");
  if (!p.weeks && job.plan.weeks) add("skipped","Đang bỏ qua đào tạo trong mô phỏng, cần xác minh kỹ năng");
  if (p.weeks && job.schedule_conflicts.length) add("hours","Lịch khóa gốc chưa khớp giờ rảnh");
  if (p.weeks && !p.seats) add("class","Hết chỗ học");
  if (!p.bus) add("seats","Hết ghế xe");
  if (p.weeks && schedule?.lesson.reason) add("lesson","Lớp học · " + schedule.lesson.reason);
  if (schedule?.work.reason) add("work","Ca làm · " + schedule.work.reason);
  if (cash.gap>0) add("funds","Thiếu " + money(cash.gap));
  if (cash.monthly===null) add("income","Chưa rõ thu nhập mới");
  else if(cash.monthly<=0) add("increase","Thu nhập ròng chưa tăng");
  if (cash.afterLiving!==null && cash.afterLiving<0) add("living","Thu nhập mới chưa đủ vé và sinh hoạt");
  const ok = !!schedule && !issues.size;
  return { ok, text:!schedule ? "Chưa có kết quả lịch" : ok ? "Khả thi theo giả định" : "Còn điều kiện cần giải quyết", issues, reasons:[...issues.values()] };
}

export function resolvedIssues(before: ReturnType<typeof feasibility>, after:ReturnType<typeof feasibility>, ignore: readonly string[] = []) {
  return [...before.issues].filter(([key])=>!ignore.includes(key) && !after.issues.has(key)).map(([,reason])=>reason);
}

export function costChange(difference:number){
  return "Chi phí chuyển nghề " + (difference===0?"không đổi": (difference>0?"tăng ":"giảm ")+money(Math.abs(difference)));
}
