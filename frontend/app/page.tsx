"use client";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CirclePlay, MapPin, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import { Airport, terminal } from "@/components/airport";
import { StoryArc, Community } from "@/components/story";
import { Journey, useQuickJourney } from "@/components/journey";
import { SurveyInvitation } from "@/components/survey";

export default function Home(){
  const {t}=useApp();
  const session=useQuickJourney();
  return <>
    <link rel="preload" as="image" fetchPriority="high" href={terminal}/>
    <section className="hero" aria-labelledby="home-title">
      <Airport />
      <div className="wrap">
        <div className="hero-copy">
          <span className="location"><MapPin size={17} aria-hidden="true"/> Long Thành · Đồng Nai</span>
          <h1 id="home-title">{t("Từ cánh đồng","From Fields")}<br/>{t("đến ","to ")}<em>{t("cánh bay.","Flight.")}</em></h1>
          <p>{t("Tìm nghề hợp với kỹ năng của bạn, biết cần học gì và tính chi phí để đi làm quanh sân bay Long Thành.","Find work that uses your skills. Plan the training and travel you need to work near Long Thành Airport.")}</p>
          <div className="row">
            <Button size="lg" asChild><Link href="#journey" prefetch={false}>{t("Tìm nghề phù hợp","Find a career")}<ArrowRight/></Link></Button>
            <Button size="lg" variant="outline" asChild><Link href="/demo" prefetch={false}><CirclePlay/>{t("Trải nghiệm 90 giây","90-second experience")}</Link></Button>
          </div>
          <div className="hero-proof"><span><ShieldCheck size={17} aria-hidden="true"/>{t("Bản trải nghiệm sử dụng dữ liệu mô phỏng.","This experience uses simulated data.")}</span></div>
        </div>
      </div>
    </section>
    <StoryArc session={session}/>
    <Journey session={session}/>
    <Community/>
    <section className="wrap home-close" aria-labelledby="proof-title">
      <div className="proof-invite">
        <div><h2 id="proof-title">{t("Các gợi ý dựa trên điều gì?","What informs the suggestions?")}</h2>
          <p>{t("Xem nghề nào gắn với Long Thành, đối chiếu nguồn địa phương và tìm hiểu giới hạn của mô hình.","Explore roles linked to Long Thành, check local sources and understand the model’s limits.")}</p>
        </div>
        <Button asChild variant="outline"><Link prefetch={false} href="/sources#proof">{t("Xem minh chứng","Review evidence")} <ArrowUpRight/></Link></Button>
      </div>
      <nav className="home-tools" aria-label={t("Tra cứu theo nhu cầu","Browse tools")}>
        {[
          ["/career",t("Tự lập lộ trình","Build a plan")],
          ["/jobs",t("Danh mục nghề","Sample jobs")],
          ["/courses",t("Khóa học","Training")],
          ["/map",t("Bản đồ việc làm","Job map")],
          ["/shield",t("Kiểm tra tin","Check a notice")]
        ].map(([url,label])=><Link className="link" key={url} href={url} prefetch={false}>{label}<ArrowRight size={16}/></Link>)}
      </nav>
      <SurveyInvitation/>
    </section>
  </>;
}
