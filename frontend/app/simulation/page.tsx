"use client";

import { Heading } from "@/components/common";
import { Simulation } from "@/components/simulation";
import { useApp } from "@/lib/client";

export default function SimulationPage() {
  const { t } = useApp();
  return (
    <>
      <Heading
        title={t("Mô phỏng nhân lực", "Workforce simulation")}
        lead={t(
          "Thay đổi ngân sách và nhu cầu tuyển dụng để so sánh phương án đào tạo.",
          "Explore how funding and hiring needs shape training options.",
        )}
      />
      <Simulation />
    </>
  );
}
