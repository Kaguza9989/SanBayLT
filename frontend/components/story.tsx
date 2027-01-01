"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BusFront, Wallet, Sprout, UsersRound } from "lucide-react";
import { api, useApp } from "@/lib/client";
import { money, type Result } from "@/lib/types";
import { example, params, type Schedule } from "@/lib/shiftway";
import s from "./story.module.css";

export function StoryArc(){
  const {t}=useApp();
  const [active,choose]=useState(0);
  const questions=[
    {icon:Sprout,short:t("Kỹ năng","Skills"),title:t("Từng làm vườn, có thể làm ở kho?","From farm to warehouse?"),
      text:t("Nếu bạn từng kiểm đếm vật tư, hãy thử so việc đó với kiểm kê hàng trong kho. Đối chiếu từng kỹ năng và chứng chỉ trước khi chọn lớp.","Experience counting supplies can help with stocktaking. Check the required skills and certificates before choosing a class."),cta:t("Thử với kỹ năng của bạn","Explore your skills"),href:"#journey"},
    {icon:Wallet,short:t("Chi phí","Costs"),title:t("Học phí vừa túi tiền, còn sinh hoạt thì sao?","Can you afford the time in training?"),
      text:t("Tính thêm vé xe, lệ phí chứng chỉ và phần thu nhập giảm trong lúc học. Thử đổi quỹ dự phòng để biết tháng nào cần thêm hỗ trợ.","Include travel, certificates and lost wages. Adjust your savings to see if the plan is affordable."),cta:t("Thử tính chi phí","Try the income planner"),href:"/shiftway#income"},
    {icon:BusFront,short:t("Đi lại","Travel"),title:t("Có xe đến chỗ làm, có xe về nhà?","Can you also get home?"),
      text:t("Một ca làm có thể khớp kỹ năng nhưng lệch giờ xe. Thử đổi ca và giờ đón trên lịch mô phỏng để xem cả hai chiều.","Try a different shift and pickup time on the simulated timetable and check both directions."),cta:t("Xem lịch mô phỏng","Try a timetable"),href:"/shiftway"}
  ];
  const current=questions[active];
  return <section className={s.story+" wrap"} id="story" aria-label={t("Những điều cần cân nhắc","Things to consider")}>
    <div>
      <h2>{t("Trước khi đổi nghề","Before changing jobs")}</h2>
      <div className={s.tabs} role="tablist" aria-label={t("Chọn một vấn đề","Pick a concern")}>
        {questions.map(({short,icon:Icon},i)=><button key={i} role="tab" aria-selected={i===active} aria-controls="story-detail" tabIndex={active===i?0:-1} id={"story-0"+(i+1)} onClick={()=>choose(i)}
          onKeyDown={event=>{
            const to=({ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2} as Record<string, number>)[event.key];
            if(to===undefined)return;
            event.preventDefault();choose(to);document.getElementById("story-0"+(to+1))?.focus();
          }}>
          <Icon size={19} aria-hidden="true"/>{short}
        </button>)}
      </div>
    </div>
    <div id="story-detail" role="tabpanel" aria-labelledby={"story-0"+(active+1)}>
      <h3 key={active}>{current.title}</h3><p>{current.text}</p>
      <Link href={current.href} prefetch={false} className="link">{current.cta} <ArrowRight size={16}/></Link>
    </div>
  </section>;
}

export function Community(){
  const {t}=useApp();
  const ref=useRef<HTMLElement>(null);
  const [visible,reveal]=useState(false);
  const [budget,change]=useState(16);
  const [response,save]=useState<{budget:number;cases:Schedule[];fee:number;weeks:number}>();
  const [error,fail]=useState("");
  const [attempt,retry]=useState(0);
  const role=useRef<ReturnType<typeof params>|null>(null);
  useEffect(()=>{
    if(!ref.current)return;
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){reveal(true);observer.disconnect();}
    },{rootMargin:"160px"});
    observer.observe(ref.current);
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if(!visible)return;
    const c=new AbortController();
    async function compare(){
      try{
        if(!role.current){
          const r=await api<Result>("demo/match",{profile:example,target:example.target,demo:true,mode:"cost"},"POST",c.signal);
          const job=r.matches?.find(j=>j.id===r.target);
          if(!job)throw Error("Chưa có lộ trình mẫu.");
          role.current=params(job);
        }
        const p={...role.current,budget:budget*1000000};
        const cases=await api<Schedule[]>("shiftway",p,"POST",c.signal);
        if(cases.length!==4||cases.some(row=>!row.methods?.[2]))throw Error("Chưa có đủ lịch so sánh.");
        if(!c.signal.aborted)save({budget,cases,fee:p.tuition,weeks:p.weeks});
      }catch(e){if(!c.signal.aborted)fail((e as Error).message);}
    }
    const timer=setTimeout(compare,120);
    return ()=>{clearTimeout(timer);c.abort();};
  },[budget,visible,attempt]);
  const data=error||response?.budget!==budget?undefined:response;
  const first=data?.cases[0].methods[2],last=data?.cases[3].methods[2];
  return <section ref={ref} className={s.community} aria-labelledby="shared-question">
    <div className="wrap">
      <div>
        <UsersRound size={32} strokeWidth={1.7} aria-hidden="true"/>
        <h2 id="shared-question">{t("Cùng một quỹ, đổi lịch có giúp thêm người?","Could a different timetable help more people?")}</h2>
        <p>{t("Thử dùng một quỹ cho 12 hồ sơ mô phỏng. Đổi giờ học, giờ xe hoặc cả hai, rồi xem có bao nhiêu hồ sơ được bố trí đủ chỗ học và xe hai chiều.","Compare how many of 12 simulated profiles could receive training and round-trip travel within one budget.")}</p>
        <Link className="link" href="/shiftway#policy" prefetch={false}>{t("Tự đổi lịch và sức chứa","Adjust times and capacity")} <ArrowRight size={17}/></Link>
      </div>
      <div className={s.chart}>
        <label htmlFor="home-fund">{t("Quỹ hỗ trợ","Training fund")} <strong>{money(budget*1000000)}</strong></label>
        <input id="home-fund" type="range" min={0} max={30} step={1} value={budget} aria-valuetext={money(budget*1000000)} onChange={e=>{fail("");change(Number(e.target.value));}}/>
        <div className={s.bars} aria-busy={!error&&!data}>
          {[t("Giữ nguyên","Original"),t("Dời lớp","Class only"),t("Dời xe","Bus only"),t("Phối hợp","Both")].map((label,i)=>{
            const m=data?.cases[i].methods[2];
            return <div key={label}><span>{label}</span><i aria-hidden="true"><i style={{transform:"scaleX("+((m?.both??0)/12)+")"}}/></i><b>{m?m.both+" / 12":"—"}</b></div>
          })}
        </div>
        {error?<p role="alert">{error} <button className="link" onClick={()=>{fail("");retry(n=>n+1)}}>Thử lại</button></p>:<p role="status">
          {first&&last&&data ? <>Giờ gốc có {first.both} suất. Khi dời cả lớp và xe 30 phút, có {last.both} suất, dùng {money(last.spent)}.</>:"Đang đối chiếu các phương án…"}
        </p>}
        <small>{data && <>Lớp mẫu {data.weeks} tuần, học phí {money(data.fee)}. </>}Chưa tính phí dời lịch. Số suất hỗ trợ không phải số người có việc làm.</small>
      </div>
    </div>
  </section>;
}
