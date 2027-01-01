"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BadgeCheck, BriefcaseBusiness, CircleAlert, GraduationCap, PackageCheck, Sprout, Store, Truck } from "lucide-react";
import { api, useApp } from "@/lib/client";
import { setPlan } from "@/lib/active-plan";
import { empty, money, type Profile, type Result } from "@/lib/types";
import { params, type Schedule } from "@/lib/shiftway";
import { Button } from "./ui/button";
import s from "./journey.module.css";

const samples = [
  {label:"Làm nông", en:"Agriculture", icon:Sprout, area:"Lộc An – Bình Sơn", skills:["Quản lý vật tư","Vận hành thiết bị","Chăm sóc cây xanh"], interests:"Kho vận"},
  {label:"Công nhân sản xuất", en:"Manufacturing", icon:PackageCheck, area:"Nhơn Trạch",skills:["Làm việc theo quy trình","Kiểm soát chất lượng","Đóng gói"], interests:"Sản xuất"},
  {label:"Làm dịch vụ", en:"Services", icon:Store, area:"Long Thành", skills:["Giao tiếp","Chăm sóc khách hàng","Xử lý tình huống"], interests:"Dịch vụ mặt đất"},
  {label:"Làm nghề tự do", en:"Independent work", icon:Truck, area:"Long Thành",skills:["Giao nhận hàng","Sử dụng GPS","Quản lý thời gian"], interests:"Giao nhận"},
  {label:"Sinh viên, mới tìm việc", en:"First job", icon:GraduationCap, area:"Biên Hòa",skills:["Tin học văn phòng","Excel","Tiếng Anh giao tiếp"], interests:"Logistics"},
];

type Suggestion = {profile: Profile; result: Result; rejected: string[]; schedule?: Schedule};
export function Journey(){
  const {t} = useApp();
  const [which,pick]=useState(0);
  const sample=samples[which];
  const [skills,update]=useState(sample.skills.slice(0,2));
  const [budget,limit]=useState(3500000);
  const [hours,choose]=useState("Buổi tối");
  const [answer,display]=useState<Suggestion>();
  const [busy,wait]=useState(false);
  const [error,fail]=useState("");
  const request=useRef<AbortController|null>(null);
  const panel=useRef<HTMLDivElement>(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  useEffect(()=>{
    if(!answer)return;
    panel.current?.focus({preventScroll:true});
    if((panel.current?.getBoundingClientRect().bottom ?? 0)>window.innerHeight) panel.current?.scrollIntoView({block:"nearest"});
  },[answer]);

  function clear(){
    request.current?.abort();
    wait(false); fail("");display(undefined);
  }
  async function calculate(){
    if(!skills.length || busy)return;
    const controller=new AbortController();
    request.current=controller;
    wait(true); fail("");
    const profile={...empty, occupation:sample.label, area:sample.area, interests:sample.interests, skills, budget, education:"THPT", availability:hours};
    const rejected=sample.skills.filter(v=>!skills.includes(v));
    try{
      const result=await api<Result>("demo/match",{profile,rejected,demo:true,mode:"cost"},"POST",controller.signal);
      const role=result.matches?.find(j=>j.id===result.target);
      if(!role)throw Error("Chưa tìm được nghề phù hợp. Hãy kiểm tra kỹ năng đã chọn.");
      const schedules=await api<Schedule[]>("shiftway",params(role),"POST",controller.signal).catch(()=>undefined);
      if(!controller.signal.aborted) display({profile,result,rejected,schedule:schedules?.[0]});
    }catch(e){
      if(!controller.signal.aborted) fail((e as Error).message);
    }finally{if(!controller.signal.aborted) wait(false);}
  }
  const job=answer?.result.matches.find(j=>j.id===answer.result.target);
  const plan=job?.plan;
  const schedule=answer?.schedule;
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
                {[1000000,2000000,3500000,5000000,8000000].map(v=><option key={v} value={v}>{money(v)}</option>)}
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
            <Button disabled={!skills.length || busy} onClick={calculate}>{busy?t("Đang tìm nghề…","Matching…"):t("Xem gợi ý nghề","See career suggestion")} <ArrowRight/></Button>
            <Link prefetch={false} className="link" href="/career">{t("Tự nhập hồ sơ","Customize")}</Link>
          </div>
          {!skills.length && <p role="status">{t("Chọn ít nhất một kỹ năng để thử.","Select at least one skill.")}</p>}
          {error && <p role="alert" className="alert">{error}</p>}
        </div>
        <div className={s.result} tabIndex={-1} ref={panel} aria-live="polite" aria-busy={busy} id={job?"quick-result":undefined}>
          {answer && job && plan ? <>
            <small>{t("Nghề để cân nhắc · Mô phỏng","Consider this role · Simulation")}</small>
            <h3>{job.title}</h3>
            <p>{job.matched.length ? "Bạn đã có "+job.matched.length+"/"+job.required.length+" kỹ năng bắt buộc, gồm "+job.matched.join(", ")+".":"Gợi ý để tìm hiểu thêm. Chưa khớp kỹ năng bắt buộc nào."}</p>
            <dl>
              <dt>Cần bổ sung</dt><dd>{job.missing.join(", ")||"Đã khớp kỹ năng trong mẫu"}</dd>
              <dt>Lộ trình</dt><dd>{plan.courses.map(c=>c.title).join(" → ") || (plan.feasible?"Không cần học thêm trong mẫu":"Chưa tìm được lớp phù hợp")}{plan.weeks>0 && " · "+plan.weeks+" tuần"}</dd>
              <dt>Chi phí</dt><dd>{money(plan.cost)} học phí {plan.cost > budget && " · Vượt quỹ "+money(plan.cost-budget)}</dd>
              <dt>Đi lại</dt><dd>{schedule ? "Ca chiều minh họa · "+(schedule.work.reason || "Có xe hai chiều theo lịch gốc") : "Chưa có lịch xe để đối chiếu."} {schedule?.work.reason && schedule.min_shuttle!=null && "Thử dời xe về "+schedule.min_shuttle+" phút."}</dd>
            </dl>
            {(!job.education_met || job.missing_certificates.length>0 || !plan.feasible || job.schedule_conflicts.length>0) &&
              <p className={s.warning}><CircleAlert size={17} aria-hidden="true"/>{[
                !job.education_met && "Yêu cầu "+job.education,
                job.missing_certificates.length>0 && "Cần chứng chỉ "+job.missing_certificates.join(", "),
                !plan.feasible && "Lộ trình chưa đủ điều kiện nghề",
                job.schedule_conflicts.length>0 && "Lịch lớp chưa khớp giờ rảnh",
              ].filter(Boolean).join(" · ")}</p>}
            <small>Đây là phương án mô phỏng. Hãy kiểm tra lại điều kiện với nơi tuyển dụng.</small>
            <Button asChild><Link href="/career" prefetch={false} onClick={()=>setPlan({profile:answer.profile,result:answer.result,rejected:answer.rejected,fromQuick:true})}>Xem lộ trình đầy đủ <ArrowRight/></Link></Button>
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
