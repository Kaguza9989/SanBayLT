"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BadgeCheck, BriefcaseBusiness, GraduationCap, PackageCheck, Sprout, Store, Truck } from "lucide-react";
import { api, useApp } from "@/lib/client";
import { setPlan } from "@/lib/active-plan";
import { empty, money, number, type Profile, type Result } from "@/lib/types";
import { checkCases, revisedSchedule, type Trial } from "@/lib/decision";
import { TrialPreview } from "./trial-preview";
import { defaults, params, type Schedule } from "@/lib/shiftway";
import { Button } from "./ui/button";
import s from "./journey.module.css";

const samples = [
  {label:"Làm nông", en:"Agriculture", icon:Sprout, area:"Lộc An – Bình Sơn", skills:["Quản lý vật tư","Vận hành thiết bị","Chăm sóc cây xanh"], interests:"Kho vận"},
  {label:"Công nhân sản xuất", en:"Manufacturing", icon:PackageCheck, area:"Nhơn Trạch",skills:["Làm việc theo quy trình","Kiểm soát chất lượng","Đóng gói"], interests:"Sản xuất"},
  {label:"Làm dịch vụ", en:"Services", icon:Store, area:"Long Thành", skills:["Giao tiếp","Chăm sóc khách hàng","Xử lý tình huống"], interests:"Dịch vụ mặt đất"},
  {label:"Làm nghề tự do", en:"Independent work", icon:Truck, area:"Long Thành",skills:["Giao nhận hàng","Sử dụng GPS","Quản lý thời gian"], interests:"Giao nhận"},
  {label:"Sinh viên, mới tìm việc", en:"First job", icon:GraduationCap, area:"Biên Hòa",skills:["Tin học văn phòng","Excel","Tiếng Anh giao tiếp"], interests:"Logistics"},
];

type Suggestion = {profile: Profile; result: Result; rejected: string[]; trial:Trial; baseline?: Schedule; schedule?:Schedule};
export type QuickSession = ReturnType<typeof useQuickJourney>;

export function useQuickJourney(){
  const [which,pick]=useState(0);
  const sample=samples[which];
  const [skills,update]=useState(sample.skills.slice(0,2));
  const [budget,limit]=useState(3500000);
  const [hours,choose]=useState("Buổi tối");
  const [answer,display]=useState<Suggestion>();
  const [busy,wait]=useState(false);
  const [error,fail]=useState("");
  const [scheduleError,report]=useState("");
  const request=useRef<AbortController|null>(null);
  const panel=useRef<HTMLDivElement>(null);
  const focusResult=useRef(false);
  useEffect(()=>()=>request.current?.abort(),[]);
  useEffect(()=>{
    if(!answer || !focusResult.current)return;
    focusResult.current=false;
    panel.current?.focus({preventScroll:true});
    panel.current?.scrollIntoView({block:"start",behavior:"instant"});
  },[answer]);

  function clear(){
    request.current?.abort();
    wait(false); fail(""); report(""); display(undefined);
  }

  function begin(){
    request.current?.abort();
    const controller=new AbortController();
    request.current=controller;
    wait(true);fail("");report("");
    return controller.signal;
  }
  async function loadSchedule(draft:Suggestion,signal:AbortSignal){
    let next=draft;
    try {
      const {p,idx}=draft.trial.current;
      const rows=checkCases(await api<Schedule[]>("shiftway",p,"POST",signal));
      next={...draft,baseline:draft.baseline??rows[0],schedule:rows[idx]};
    } catch {
      if(signal.aborted)return;
      report("Chưa nhận được lịch xe.");
    }
    if(!signal.aborted) { display(next); wait(false); }
  }

  async function calculate(focus=true){
    if(!skills.length || busy)return;
    const signal=begin();
    focusResult.current=focus;
    const profile={...empty, occupation:sample.label, area:sample.area, interests:sample.interests, skills, budget, education:"THPT", availability:hours};
    const rejected=sample.skills.filter(v=>!skills.includes(v));
    try{
      const result=await api<Result>("demo/match",{profile,rejected,demo:true,mode:"cost"},"POST",signal);
      if(signal.aborted)return;
      const role=result.matches?.find(j=>j.id===result.target);
      if(!role)throw Error("Chưa tìm được nghề phù hợp. Hãy kiểm tra kỹ năng đã chọn.");
      const current={p:params(role),c:defaults(role,profile.budget),idx:0};
      await loadSchedule({profile,result,rejected,trial:{current,history:[]}},signal);
    }catch(e){
      if(!signal.aborted) {fail((e as Error).message);wait(false);}
    }
  }

  function changeTrial(minutes?:number){
    if(!answer)return;
    const {current,history}=answer.trial;
    const trial=minutes===undefined?answer.trial:{
      current:{...current,...revisedSchedule(current.p,current.idx,{shuttle:minutes})},
      history:[...history,current]
    };
    void loadSchedule({...answer,trial,schedule:undefined},begin());
  }
  function resetTrial(){
    if(!answer?.trial.history.length)return;
    request.current?.abort(); wait(false);report("");
    display({...answer,schedule:answer.baseline,trial:{current:answer.trial.history[0],history:[]}});
  }
  function transfer(tab=0){
    if(!answer || busy)return;
    const {profile,result,rejected,trial}=answer;
    setPlan({profile,result,rejected,fromQuick:true,trial:{...trial,tab}});
  }
  const job=answer?.result.matches.find(j=>j.id===answer.result.target);
  return {which,pick,sample,skills,update,budget,limit,hours,choose,answer,job,busy,error,scheduleError,panel,clear,calculate,changeTrial,resetTrial,transfer};
}

export function Journey({session}:{session:QuickSession}){
  const {t}=useApp();
  const {which,pick,sample,skills,update,budget,limit,hours,choose,answer,job,busy,error,scheduleError,panel,clear,calculate,changeTrial,resetTrial,transfer}=session;
  const plan=job?.plan;
  return <section id="journey" className={s.journey} aria-labelledby="quick-title">
    <div className="wrap">
      <h2 id="quick-title">{t("Bạn đang làm công việc gì?","What kind of work do you do?")}</h2>
      <p>{t("Thử với một hồ sơ mô phỏng, rồi chọn những kỹ năng bạn muốn dùng để tìm nghề.","Start with a simulated profile and confirm the skills to use.")}</p>
      <div className={s.profiles} role="group" aria-label={t("Chọn hồ sơ mẫu","Choose a sample profile")}>
        {samples.map(({label,en,icon:Icon},i)=><button type="button" key={label} aria-pressed={i===which} onClick={()=>{
          clear();pick(i);update(samples[i].skills.slice(0,2));
        }}><Icon aria-hidden="true" size={22}/>{t(label,en)}</button>)}
      </div>
      <div className={s.workbench}>
        <div>
          <fieldset className={s.skills}>
            <legend>{t("Kỹ năng đã có","Confirmed skills")}</legend>
            {sample.skills.map(v=><label key={v}>
              <input type="checkbox" checked={skills.includes(v)} onChange={()=>{clear();update(skills.includes(v)?skills.filter(x=>x!==v):[...skills,v]);}}/>
              {v}
            </label>)}
          </fieldset>
          <div className={s.conditions}>
            <label>{t("Học phí tối đa","Tuition budget")}
              <select value={budget} onChange={e=>{clear();limit(Number(e.target.value));}}>
                {[0,1000000,2000000,3500000,5000000,8000000].map(v=><option key={v} value={v}>{money(v)}</option>)}
              </select>
            </label>
            <label>{t("Giờ rảnh học","Study times")}
              <select value={hours} onChange={e=>{clear();choose(e.target.value);}}>
                {["Buổi tối","Ban ngày","Cuối tuần"].map(v=><option key={v}>{v}</option>)}
              </select>
            </label>
          </div>
          <small>{t("Mẫu giả định tốt nghiệp THPT tại ","Sample with a high-school education in ")}{sample.area}. {t("Chỉ gửi lựa chọn mẫu để tính, không cần tên hay số điện thoại.","Only the sample choices are sent for calculation.")}</small>
          <div className="row">
            <Button disabled={!skills.length || busy} onClick={()=>calculate()}>{busy?t("Đang tìm nghề…","Matching…"):t("Xem gợi ý nghề","See career suggestion")} <ArrowRight/></Button>
            <Link prefetch={false} className="link" href="/career" onClick={()=>setPlan(null)}>{t("Tự nhập hồ sơ","Customize")}</Link>
          </div>
          {!skills.length && <p role="status">{t("Chọn ít nhất một kỹ năng để thử.","Select at least one skill.")}</p>}
          {error && <p role="alert" className="alert">{error}</p>}
        </div>
        <div className={s.result} tabIndex={-1} ref={panel} aria-live="polite" aria-busy={busy} id={job?"quick-result":undefined}>
          {answer && job && plan ? <>
            <div className={s.head}>
              <div><small>{t("Nghề để cân nhắc · Mô phỏng","Consider this role · Simulation")}</small>
              <h3>{job.title}</h3></div>
              <strong>{Number.isFinite(job.score) ? number(job.score) : "—"}<small>/100</small></strong>
            </div>
            <p>{job.matched.length ? "Bạn đã có "+job.matched.length+"/"+job.required.length+" kỹ năng bắt buộc, gồm "+job.matched.join(", ")+".":"Gợi ý để tìm hiểu thêm. Chưa khớp kỹ năng bắt buộc nào."} Điểm phù hợp không phải xác suất được tuyển.</p>
            <dl>
              <dt>Cần bổ sung</dt><dd>{job.missing.join(", ")||"Đã khớp kỹ năng trong mẫu"}</dd>
              <dt>Lộ trình</dt><dd>{plan.courses.map(c=>c.title).join(" → ") || (plan.feasible?"Không cần học thêm trong mẫu":"Chưa tìm được lớp phù hợp")}{plan.weeks>0 && " · "+plan.weeks+" tuần"}</dd>
              <dt>Chi phí học</dt><dd>{plan.feasible && Number.isFinite(plan.cost) ? money(plan.cost) : "—"}{plan.feasible && Number.isFinite(plan.cost) && plan.cost > budget && " · Vượt quỹ "+money(plan.cost-budget)}</dd>
              <dt>Thu nhập giả định</dt><dd>{Number.isFinite(job.salary)?money(job.salary)+"/tháng":"Chưa có dữ liệu"}</dd>
            </dl>
            <TrialPreview job={job} reserve={budget} current={answer.trial.current}
              changed={!!answer.trial.history.length} busy={busy} item={answer.schedule} baseline={answer.baseline}
              error={scheduleError} onTry={changeTrial} onRetry={()=>changeTrial()} onReset={resetTrial} onUndo={resetTrial}/>
            <Button asChild><Link href="/career" prefetch={false} aria-disabled={busy} onClick={e=>busy?e.preventDefault():transfer()}>Xem lộ trình đầy đủ <ArrowRight/></Link></Button>
          </>:<>
            <BriefcaseBusiness size={36} strokeWidth={1.5} aria-hidden="true"/>
            <h3>{t("Tìm nghề từ việc bạn đã biết làm","Start with what you know")}</h3>
            <p>{t("Sau khi xác nhận, bạn sẽ thấy một nghề để cân nhắc, kỹ năng còn thiếu, học phí và khả năng đi lại theo ca.","Confirm your skills to see a role, any gaps, tuition and commuting options.")}</p>
            <span><BadgeCheck size={19} aria-hidden="true"/>{t("Bạn có thể sửa lựa chọn và thử lại.","Change any selection and try again.")}</span>
          </>}
        </div>
      </div>
    </div>
  </section>;
}
