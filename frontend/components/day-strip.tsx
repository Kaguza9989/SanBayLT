import { clock, type Leg } from "@/lib/shiftway";
import { daySegments, type DayPart } from "@/lib/day";
import s from "./transition.module.css";

export function ShiftBar({leg,isSchool,minute,unavailable,pending,playing}:{
  leg:Leg;isSchool:boolean;minute:number;unavailable:string;pending:boolean;playing:boolean;
}){
  const {segments,totals,first,last}=daySegments(leg,!unavailable);
  const names:Record<DayPart,string>={
    rest:"Nghỉ",walk:"Đi bộ",ride:"Trên xe",transfer:"Đổi xe",wait:"Chờ",main:isSchool?"Học nghề":"Ca làm",unknown:"Chưa rõ"
  };
  const duration=last-first;
  const complete=leg.out && leg.back && !unavailable;
  return <div className={s.shiftStrip} role="group" aria-label="Biểu đồ dòng thời gian ca và hành trình">
    {pending?<span>Đang đối chiếu các mốc giờ…</span>:<>
      <div className={s.stripHead}>
        <b>{first<0||last>1440?"Lịch qua ngày":"Lịch 24 giờ"}</b>
        <span>{isSchool?"Buổi học":"Ca làm"} {clock(leg.start)} – {clock(leg.end)}</span>
      </div>
      <div className={s.dayWindow}>
        <div className={s.stripTrack} aria-hidden="true">
          {segments.map(({part,from,to,returning},i)=>
            <div key={part+i} data-part={part} data-direction={returning?"return":"out"}
              title={names[part]+" · "+clock(from)+" – "+clock(to)}
              style={{width:((to-from)*100/duration)+"%"}}/>
          )}
        </div>
        <div className={s.cursor} aria-hidden="true" data-moving={playing||undefined} style={{transform:"translateX("+((minute-first)*100/duration)+"%)"}}/>
      </div>
      <div className={s.axis} aria-hidden="true">
        {[0,1,2,3,4].map(t=><span key={t}>{t===4 && last===1440?"24:00":clock(Math.round(first+duration*t/4))}</span>)}
      </div>
      <div className={s.times}>
        {(Object.keys(names) as DayPart[]).map(part=>totals[part]>0 && part!=="unknown" &&
          <span key={part}><i data-part={part} aria-hidden="true"/>{names[part]} {totals[part]} phút</span>)}
      </div>
      {!complete && <small className={s.warn}>{unavailable||!leg.out?"Không có hành trình hai chiều · "+(unavailable||leg.reason):"Chưa rõ thời gian về · "+leg.reason}</small>}
      {totals.rest>0 && <small>Nghỉ là thời gian ở nhà ngoài hành trình trong khoảng hiển thị.</small>}
    </>}
  </div>
}
