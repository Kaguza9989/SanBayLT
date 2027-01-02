"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, BusFront, GraduationCap, ListChecks, BookOpenCheck, UsersRound } from "lucide-react";
import { api, useApp } from "@/lib/client";
import { money, type Result } from "@/lib/types";
import { example, params, type Schedule } from "@/lib/shiftway";
import type { QuickSession } from "./journey";
import { clock } from "@/lib/shiftway";
import s from "./story.module.css";

export function StoryArc({session}:{session:QuickSession}){
  const {t}=useApp();
  const {sample,skills,job,answer,busy,error,calculate,transfer}=session;
  const [active,choose]=useState(0);
  const schedule=answer?.schedule;
  const steps=[
    {icon:BriefcaseBusiness,short:t("Khám phá nghề","Careers"),title:t("Tôi có thể làm nghề gì?","Which job fits me?"),tag:"AI Career Matching",cta:t("Chọn hồ sơ để thử","Choose a sample")},
    {icon:ListChecks,short:t("Kỹ năng","Skills"),title:t("Tôi còn thiếu kỹ năng nào?","What do I need to learn?"),tag:"Skill Gap Analysis",cta:t("Đối chiếu kỹ năng","Review skills")},
    {icon:GraduationCap,short:t("Học nghề","Training"),title:t("Cần học gì, trong bao lâu?","How long will training take?"),tag:t("Lộ trình đào tạo","Training plan"),cta:t("Xem từng khóa học","View courses")},
    {icon:BusFront,short:t("Chi phí & đi lại","Travel"),title:t("Đủ tiền học và có xe về sau ca?","Can I afford training and get home?"),tag:"ShiftWay",cta:t("Thử đổi lịch và hỗ trợ","Try shifts and grants")},
    {icon:BookOpenCheck,short:"Passport",title:t("Bước tiếp theo của tôi là gì?","What is next for me?"),tag:"Career Passport",cta:t("Xem Passport chuyển nghề","Open Career Passport")}
  ];
  function select(i:number) {
    choose(i);
    if(i && !answer && !busy && skills.length) void calculate(false);
  }
  const step=steps[active];
  const texts=[
    job ? <>{job.title} · {job.score}/100 điểm phù hợp. Có {job.matched.length}/{job.required.length} kỹ năng bắt buộc.</>:
      t("Chọn công việc bạn đã làm. TerraWing giúp tìm nghề, tính tiền học và kiểm tra đường về khi tan ca.","Choose your background to explore jobs, training costs and your trip home."),
    job && <>{job.title} · {job.missing.length?"Cần bổ sung "+job.missing.join(", "):"Đã có đủ kỹ năng bắt buộc"}. {job.missing_certificates.length?"Cần xác minh chứng chỉ "+job.missing_certificates.join(", ")+".":""}</>,
    job && <>{job.plan.courses.map(c=>c.title).join(" → ")||(job.plan.feasible?"Chưa cần học thêm":"Chưa có đủ khóa")}. {job.plan.weeks} tuần · {money(job.plan.cost)} học phí.</>,
    answer && job && <>Quỹ {money(answer.profile.budget)} · học phí {money(job.plan.cost)}. {schedule?"Tan ca "+clock(schedule.work.end)+" · "+(schedule.work.reason || "có xe hai chiều")+".":"Thiếu lịch xe."} Thử đổi giờ xe hoặc mức hỗ trợ để so sánh.</>,
    job && <>{job.title} · Xem lại các điều kiện còn thiếu, lộ trình 30, 60 và 90 ngày. In hoặc lưu PDF để trao đổi với cơ sở đào tạo.</>
  ];
  return <section className={s.story+" wrap"} id="story" aria-label={t("Hành trình chuyển nghề","Career journey")}>
    <div className={s.intro}>
      <h2>{t("Thử trước khi đổi nghề","Try before switching jobs")}</h2>
      <span>{t("Hồ sơ mô phỏng","Simulated profile")} · <a href="#journey" className="link">{t(sample.label,sample.en)}</a></span>
    </div>
    <div className={s.tabs} role="tablist" aria-label={t("Năm bước chuyển nghề","Five steps")}>
      <svg className={s.path} viewBox="0 0 400 6" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3H400" stroke="var(--line)" strokeWidth="2"/>
        <path d="M0 3H400" stroke="var(--green)" strokeWidth="3" pathLength="4" strokeDasharray="4" strokeDashoffset={4-active}/>
      </svg>
      {steps.map(({icon:Icon,short,title},i)=><button key={i} role="tab" aria-selected={i===active} aria-controls="story-detail" title={title} tabIndex={active===i?0:-1} id={"story-0"+(i+1)} onClick={()=>select(i)} data-past={i<active||undefined}
        onKeyDown={event=>{
          const to=({ArrowLeft:(i+steps.length-1)%steps.length,ArrowRight:(i+1)%steps.length,Home:0,End:steps.length-1} as Record<string, number>)[event.key];
          if(to===undefined)return;
          event.preventDefault();select(to);document.getElementById("story-0"+(to+1))?.focus();
        }}>
        <span><Icon size={22} strokeWidth={1.8} aria-hidden="true"/></span><b><i>0{i+1}</i>{" "}{short}</b>
      </button>)}
    </div>
    <div id="story-detail" role="tabpanel" className={s.detail} aria-labelledby={"story-0"+(active+1)}>
      <div key={active}><small>{step.tag}</small><h3>{step.title}</h3></div>
      <div aria-live="polite" aria-busy={busy && !!active}>
        {active>0 && busy ? <p>Đang tính cho hồ sơ đã chọn…</p> :
          active>0 && error ? <p role="alert">{error} <button type="button" className="link" onClick={()=>calculate(false)}>Thử lại</button></p>:
          <>
            <p>{texts[active]??(skills.length?`Đã đổi sang hồ sơ mẫu (${t(sample.label,sample.en)}). Bấm tính nhanh để cập nhật bước này.`:"Chọn kỹ năng bạn đã có trong hồ sơ bên dưới.")}</p>
            {active && answer ? <Link href={active===2?"/career#training-plan":"/career"} prefetch={false} onClick={()=>transfer(active>=3?active+1:0)} className="link">{step.cta}<ArrowRight size={16}/></Link>:
              active && skills.length ? <button type="button" className="link" onClick={()=>calculate(false)}>Tính nhanh cho hồ sơ này<ArrowRight size={16}/></button>:
              <a href="#journey" className="link">{steps[0].cta}<ArrowRight size={16}/></a>}
          </>}
      </div>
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
        <strong className={s.lab}>Policy Lab</strong><h2 id="shared-question">{t("Cùng một quỹ, đổi lịch có giúp thêm người?","Could a different timetable help more people?")}</h2>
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
