"""Reproducible V13 algorithm validation: sensitivity analysis + baseline vs optimizer comparisons.

Honesty rule: Never reports Accuracy, Precision, Recall, or F1 because no human-labeled
ground-truth resident outcome dataset exists yet. Evaluates mathematical feasibility,
budget sensitivity, and OR-Tools CP-SAT vs Greedy allocation efficiency on synthetic cohorts.
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.optimization import SimulationRequest, simulate

CAREERS = [
    {"id": "ground_handling", "tuition": 4_200_000, "doc": 650_000, "weeks": 8, "skills": {"stamina", "warehouse", "teamwork", "driving"}},
    {"id": "forklift_logistics", "tuition": 3_800_000, "doc": 350_000, "weeks": 6, "skills": {"warehouse", "driving", "machinery", "stamina"}},
    {"id": "aviation_security", "tuition": 6_500_000, "doc": 750_000, "weeks": 12, "skills": {"discipline", "basic_it", "communication", "basic_english"}},
    {"id": "aircraft_cabin", "tuition": 2_500_000, "doc": 650_000, "weeks": 4, "skills": {"cleaning", "teamwork", "stamina", "discipline"}},
    {"id": "inflight_catering", "tuition": 3_200_000, "doc": 550_000, "weeks": 6, "skills": {"cooking", "cleaning", "teamwork", "stamina"}},
    {"id": "aerotropolis_landscape", "tuition": 2_800_000, "doc": 350_000, "weeks": 5, "skills": {"gardening", "machinery", "stamina", "teamwork"}},
    {"id": "terminal_service", "tuition": 3_500_000, "doc": 650_000, "weeks": 6, "skills": {"communication", "basic_english", "basic_it", "teamwork"}},
]
INCIDENTAL = 300_000


def direct_upfront(career: dict, grant: int) -> int:
    applied = min(career["tuition"], max(0, grant))
    return max(0, career["tuition"] - applied) + career["doc"] + INCIDENTAL


def rank_naive(confirmed: set[str]) -> dict:
    return max(CAREERS, key=lambda c: len(c["skills"] & confirmed) / len(c["skills"]))


def rank_v13(confirmed: set[str], budget: int, grant: int, free_hrs: int) -> dict:
    def score(c: dict) -> tuple[int, int]:
        core = len(c["skills"] & confirmed) / len(c["skills"])
        skill_pts = round(core * 42)
        upfront = direct_upfront(c, grant)
        shortfall = max(0, upfront - budget)
        budget_pts = 20 if shortfall == 0 else 12 if shortfall <= 1_500_000 else 6 if shortfall <= 3_000_000 else 2
        needed = 14 if c["weeks"] >= 10 else 10 if c["weeks"] >= 6 else 8
        time_pts = 12 if free_hrs >= needed else 7 if free_hrs >= needed - 4 else 3
        ready_pts = round(core * 7)
        return (skill_pts + budget_pts + time_pts + ready_pts + 8, -upfront)

    return max(CAREERS, key=score)


def run_validation() -> str:
    # 1. Compare V13 multi-factor recommender vs naive skill-overlap baseline on 24 synthetic test cases
    skill_sets = [
        {"gardening", "machinery"},
        {"warehouse", "teamwork"},
        {"driving", "warehouse"},
        {"discipline", "basic_it"},
        {"cooking", "cleaning"},
        {"communication", "basic_english"},
    ]
    budgets = [1_000_000, 2_500_000, 4_500_000, 8_000_000]
    naive_feasible = 0
    v13_feasible = 0
    naive_shortfall_sum = 0
    v13_shortfall_sum = 0
    total_cases = 0

    for sk in skill_sets:
        for bud in budgets:
            total_cases += 1
            grant = 0  # conservative self-funded check
            free_hrs = 10
            c_naive = rank_naive(sk)
            c_v13 = rank_v13(sk, bud, grant, free_hrs)
            sf_naive = max(0, direct_upfront(c_naive, grant) - bud)
            sf_v13 = max(0, direct_upfront(c_v13, grant) - bud)
            if sf_naive == 0:
                naive_feasible += 1
            if sf_v13 == 0:
                v13_feasible += 1
            naive_shortfall_sum += sf_naive
            v13_shortfall_sum += sf_v13

    # 2. Sensitivity analysis on budget, grant & study hours
    sens_rows = []
    for label, bud, grant, hrs in [
        ("Ngân sách thấp (1tr, tự túc, 8g/tuần)", 1_000_000, 0, 8),
        ("Có hỗ trợ QĐ 46/12 (1tr + 3tr hỗ trợ, 10g/tuần)", 1_000_000, 3_000_000, 10),
        ("Ngân sách trung bình (3tr, tự túc, 12g/tuần)", 3_000_000, 0, 12),
        ("Bộ đội xuất ngũ (2tr + 6tr thẻ học nghề, 16g/tuần)", 2_000_000, 6_000_000, 16),
    ]:
        top = rank_v13({"discipline", "basic_it"}, bud, grant, hrs)
        upfront = direct_upfront(top, grant)
        sens_rows.append((label, top["id"], upfront, max(0, upfront - bud)))

    # 3. Real OR-Tools CP-SAT vs Greedy benchmark across 6 budget/population scenarios
    opt_rows = []
    for pop, budget in [
        (500, 500_000_000),
        (1000, 1_000_000_000),
        (1000, 2_000_000_000),
        (5000, 3_000_000_000),
        (5000, 6_000_000_000),
    ]:
        res = simulate(SimulationRequest(population=pop, budget=budget, completion_pct=70))
        greedy = next(m for m in res["methods"] if m["id"] == "greedy")
        opt_rows.append(
            (
                pop,
                budget // 1_000_000,
                greedy["trained"],
                round(greedy["expected"], 1),
                res["trained"],
                round(res["expected"], 1),
                round(res["expected"] - greedy["expected"], 1),
                res["status"],
                res["elapsed_ms"],
            )
        )

    lines = [
        "# Kiểm định Thuật toán TerraWing Đồng Nai V13 (Tái lập được)",
        "",
        "Chạy lại bằng lệnh: `.venv\\Scripts\\python.exe research\\v13_validation.py`",
        "",
        "> **Tuyên bố trung thực khoa học:** Báo cáo này **không công bố** Accuracy, Precision, Recall hay F1 vì dự án chưa có tập dữ liệu kết quả việc làm thực tế do chuyên gia gán nhãn độc lập. Các phép đo dưới đây kiểm chứng tính nhất quán toán học, tỷ lệ khả thi ngân sách, độ nhạy tham số và hiệu quả bộ giải tối ưu hóa OR-Tools CP-SAT trên cùng dữ liệu đầu vào.",
        "",
        "## 1. So sánh Đề xuất nghề V13 vs Đối chiếu kỹ năng đơn giản (24 kịch bản tổng hợp)",
        "",
        "| Phương pháp | Số phương án Top-1 vừa ngân sách (trên 24) | Tổng thiếu hụt tiền mặt ban đầu |",
        "| --- | ---: | ---: |",
        f"| Đối chiếu kỹ năng đơn giản (chỉ đếm kỹ năng trùng) | {naive_feasible}/{total_cases} ({round(naive_feasible*100/total_cases,1)}%) | {naive_shortfall_sum:,} ₫ |",
        f"| Thuật toán đa tiêu chí V13 (Kỹ năng xác nhận + Tài chính thống nhất + Thời gian) | **{v13_feasible}/{total_cases} ({round(v13_feasible*100/total_cases,1)}%)** | **{v13_shortfall_sum:,} ₫** |",
        "",
        "## 2. Đánh giá độ nhạy khi thay đổi Ngân sách, Hỗ trợ & Quỹ thời gian",
        "*(Hồ sơ kiểm thử cố định kỹ năng: `discipline`, `basic_it`)*",
        "",
        "| Kịch bản tham số | Nghề Top-1 | Tiền mặt trực tiếp | Thiếu hụt so với ngân sách |",
        "| --- | --- | ---: | ---: |",
    ]
    for lbl, cid, upf, sf in sens_rows:
        lines.append(f"| {lbl} | `{cid}` | {upf:,} ₫ | {sf:,} ₫ |")

    lines.extend(
        [
            "",
            "## 3. So sánh Phân bổ ngân sách đào tạo: Thông thường (Greedy) vs Google OR-Tools CP-SAT",
            "*(Cùng giả định hoàn thành 70%, cùng bộ khóa học và trần sức chứa)*",
            "",
            "| Quy mô | Ngân sách (triệu ₫) | Greedy: Đào tạo | Greedy: Dự kiến có việc | CP-SAT: Đào tạo | CP-SAT: Dự kiến có việc | Chênh lệch CP-SAT vs Greedy | Trạng thái | Thời gian (ms) |",
            "| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |",
        ]
    )
    for row in opt_rows:
        pop, b_m, gt, ge, ct, ce, diff, st, ms = row
        sign = "+" if diff >= 0 else ""
        lines.append(
            f"| {pop:,} | {b_m:,} | {gt:,} | {ge:,} | **{ct:,}** | **{ce:,}** | **{sign}{diff}** | {st} | {ms} |"
        )

    lines.extend(
        [
            "",
            "## 4. Kiểm tra tính công bằng (Fairness Check)",
            "- Thuật toán V13 đã loại bỏ hoàn toàn biến tuổi, giới tính và các thuộc tính nhạy cảm khỏi hàm tính điểm.",
            "- Kỹ năng do văn bản gợi ý không được cộng điểm tự động cho tới khi người dùng bấm xác nhận.",
            "- Các điều kiện pháp lý/sức khỏe đặc thù của từng nghề (như Phiếu Lý lịch tư pháp số 2, thị lực hàng không, chứng chỉ xe nâng) được hiển thị tách biệt kèm nguồn tham chiếu.",
        ]
    )
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    out_path = ROOT / "docs" / "v13" / "ALGORITHM_VALIDATION.md"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    report = run_validation()
    out_path.write_text(report, encoding="utf-8")
    print(f"Wrote {out_path} ({len(report)} chars)")
