"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Career } from "@/components/career";
import { Heading, Loading } from "@/components/common";
import { useApp } from "@/lib/client";

function CareerForm() {
  const target = useSearchParams().get("target") || undefined;
  return <Career key={target} target={target} />;
}

export default function Page() {
  const { t } = useApp();
  return (
    <>
      <div className="career-intro">
        <Heading
          title={t("Tư vấn nghề với AI", "AI career guidance")}
          lead={t(
            "Kể về công việc bạn từng làm — chưa cần CV. Hệ thống gợi ý kỹ năng chuyển đổi, lộ trình học nghề, học phí, hoàn vốn và chuyến xe đi–về theo ca quanh sân bay Long Thành.",
            "Describe your work without needing a CV. Get transferable skills, training paths, tuition, payback, and round-trip shift checks around Long Thành Airport.",
          )}
        />
        <ol className="career-steps" aria-label={t("Quy trình 3 bước", "3-step process")}>
          <li>
            <b>01</b>
            <span>
              {t(
                "Chọn hồ sơ mẫu hoặc tự kể công việc đã làm",
                "Pick a sample or describe your experience",
              )}
            </span>
          </li>
          <li>
            <b>02</b>
            <span>
              {t(
                "Xác nhận kỹ năng thực tế hoặc từ chối gợi ý chưa đúng",
                "Confirm real skills or reject inaccurate hints",
              )}
            </span>
          </li>
          <li>
            <b>03</b>
            <span>
              {t(
                "Xem nghề phù hợp, đồ thị kỹ năng, ShiftWay & Passport",
                "Review fit, skill graph, ShiftWay & Passport",
              )}
            </span>
          </li>
        </ol>
      </div>
      <Suspense fallback={<Loading />}>
        <CareerForm />
      </Suspense>
    </>
  );
}
