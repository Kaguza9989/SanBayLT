"use client";
import { ArrowRight, BusFront, CircleCheck, RotateCcw, Undo2 } from "lucide-react";
import { costChange, feasibility, scenario, shuttleOption, type Snapshot } from "@/lib/decision";
import { clock, defaults, income, params, type Schedule } from "@/lib/shiftway";
import { money, type Recommendation } from "@/lib/types";
import { Button } from "./ui/button";
import s from "./trial-preview.module.css";

type Props = {
  current: Snapshot;
  job: Recommendation;
  reserve:number;
  item?: Schedule;
  baseline?: Schedule;
  changed:boolean;
  canUndo?:boolean;
  busy:boolean;
  error:string;
  onTry:(minutes:number)=>void;
  onRetry:()=>void;
  onUndo:()=>void;
  onReset:()=>void;
  onMore?:()=>void;
};

function returnLabel(row:Schedule, bus:number) {
  const leg=row.work;
  if(!bus) return "Hết ghế xe";
  if(leg.reason || !leg.back || !leg.out) return leg.reason || "Chưa có xe hai chiều";
  return "Xe về " + clock(leg.back[1]);
}

export function TrialPreview({current,job,reserve,item,baseline,changed,canUndo=changed,busy,error,onTry,onRetry,onUndo,onReset,onMore}:Props){
  const active=current.revision?.matches.find(m=>m.id===job.id)??job;
  const p=scenario(current.p,current.idx);
  const before=income(params(job),defaults(job,reserve),100);
  const after=income(p,current.c,100);
  const option=shuttleOption(item,p);
  const check=feasibility(item,active,p,after);
  const remaining=[...check.issues].filter(([id])=>id!=="skills" && id!=="work" && id!=="seats" && (!onMore || (id!=="credentials" && id!=="education"))).map(([,reason])=>reason);
  const deferred=[
    check.issues.has("skills")?"kỹ năng":"",
    onMore && check.issues.has("credentials")?"chứng chỉ":"",
    onMore && check.issues.has("education")?"học vấn":"",
  ].filter(Boolean);
  const deferredText=deferred.length
    ? (deferred.length>1 ? deferred.slice(0,-1).join(", ")+" và "+deferred.at(-1) : deferred[0]).replace(/^./,c=>c.toUpperCase())+" vẫn cần xác minh."
    : "";
  const canReturn=!!(p.bus && item?.work.out && item.work.back && !item.work.reason);
  const fixed=canReturn && !!baseline?.work.reason;
  return <div className={s.trial} aria-busy={busy} data-resolved={fixed||undefined}>
    <div className={s.label}><BusFront size={18} aria-hidden="true"/> Thử trước khi đổi nghề</div>
    <div aria-live="polite" className={s.reading}>
      {error ? <div role="alert">{error} <button type="button" className="link" onClick={onRetry}>Tính lại lịch</button></div>:
        busy || !item || !baseline?<span>Đang đối chiếu ca làm với giờ xe…</span>:<>
          <div className={s.pair}>
            <div><small>Đi lại · Lịch gốc</small><strong>{returnLabel(baseline,params(job).bus)}</strong></div>
            {changed && <><ArrowRight size={17} aria-hidden="true"/><div key={item.key}><small>Đang thử · {item.key}</small><strong>{returnLabel(item,p.bus)}</strong></div></>}
          </div>
          {canReturn && item.work.back && <div className={s.success}><CircleCheck size={17} aria-hidden="true"/>{fixed?"Đã có xe hai chiều":"Có xe hai chiều"} · về nhà {clock(item.work.back[5])}</div>}
          {option!==null && <span>{option?"Thử dời xe về "+option+" phút. Cần đơn vị vận tải phối hợp.":"Thử trở về giờ xe gốc để kịp chuyến về."}</span>}
          {option===null && !canReturn && <span>Chỉ dời xe về chưa giải quyết được. Kiểm tra ca, lịch tuyến và số ghế.</span>}
          {changed && <span>{costChange(after.cost-before.cost)}. Chưa tính phí dời lịch.</span>}
          {check.ok ? <span>Khả thi theo giả định. Cần xác nhận với nơi tuyển.</span>:<span className={s.remaining}>
            <b>{fixed?"Đã khớp xe, còn điều kiện khác":"Còn điều kiện cần giải quyết"}</b>{remaining.length>0 && " · "+remaining.join(" · ")}
            {deferredText && (changed || remaining.length===0) && <span> · {deferredText}</span>}
          </span>}
        </>}
    </div>
    <div className={s.actions}>
      {(option!==null || busy) && <Button type="button" size="sm" disabled={busy || option===null} onClick={()=>option!==null && onTry(option)}>Thử phương án này <ArrowRight size={16}/></Button>}
      {changed && <>
        {canUndo && <Button type="button" variant="outline" size="sm" onClick={onUndo}><Undo2 size={15}/>Hoàn tác</Button>}
        <button type="button" className="link" onClick={onReset}><RotateCcw aria-hidden="true" size={15}/>Khôi phục phương án gốc</button>
      </>}
      {onMore && <button type="button" className="link" onClick={onMore}>Thử đổi ca, lịch học và hỗ trợ <ArrowRight size={15} aria-hidden="true"/></button>}
    </div>
    <small>Vé giả định {money(p.fare)}/lượt · {money(after.travel)}/22 ca. Cần xác nhận tuyến thực tế.</small>
  </div>;
}
