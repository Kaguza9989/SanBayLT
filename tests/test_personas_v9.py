"""V9 12 labeled synthetic user personas + 1 insufficient-data refusal scenario (Prompt 8+9 Section 27)."""

import json
from pathlib import Path

from backend import intelligence as ai
from backend.shiftway import Scenario, compare


def _active(res):
    return next(j for j in res["matches"] if j["id"] == res["target"])


PERSONAS = [
    {
        "id": "P01",
        "label": "Người làm nông muốn chuyển nghề (Lộc An – Bình Sơn)",
        "profile": {
            "occupation": "Làm vườn, trồng tiêu",
            "experience": "Làm vườn 8 năm, vận hành máy móc, quản lý vật tư, đóng gói nông sản.",
            "skills": ["Quản lý vật tư", "Vận hành thiết bị"],
            "education": "THPT",
            "area": "Lộc An – Bình Sơn",
            "interests": "Kho vận",
            "budget": 3_500_000,
            "availability": "Buổi tối",
            "target": "J01",
        },
        "shift": {"start": 840, "end": 1320, "delay": 30, "shuttle": 30},
        "expect": lambda r, j, sw: j["id"] == "J01" and j["score"] > 0 and sw[0]["work"]["reason"] == "Lỡ lượt về" and sw[3]["work"]["reason"] == "",
    },
    {
        "id": "P02",
        "label": "Người chưa có bằng cấp chuyên môn (THCS)",
        "profile": {
            "occupation": "Phụ kho",
            "experience": "Bốc xếp, đóng gói nông sản, làm việc theo quy trình.",
            "skills": ["Đóng gói", "Làm việc theo quy trình"],
            "education": "THCS",
            "area": "Long Thành",
            "interests": "Kho vận",
            "budget": 2_000_000,
            "target": "J01",
        },
        "shift": {"start": 840, "end": 1320, "delay": 30, "shuttle": 30},
        "expect": lambda r, j, sw: (not j["education_met"]) and any("học vấn" in x.lower() for x in j["reasons"]),
    },
    {
        "id": "P03",
        "label": "Người bị hạn chế thời gian học (chỉ rảnh sáng, lớp tối)",
        "profile": {
            "occupation": "Bán hàng",
            "experience": "Bán hàng tạp hóa, chăm sóc khách hàng.",
            "skills": ["Quản lý vật tư"],
            "education": "THPT",
            "area": "Long Thành",
            "availability": "Không thể học buổi tối",
            "budget": 3_000_000,
            "target": "J01",
        },
        "shift": {"start": 840, "end": 1320, "delay": 0, "shuttle": 30, "conflict": True},
        "expect": lambda r, j, sw: len(j["schedule_conflicts"]) > 0 and sw[0]["lesson"]["reason"] == "Trùng lớp 18:00–18:30",
    },
    {
        "id": "P04",
        "label": "Người không có phương tiện cá nhân (phụ thuộc xe đưa đón)",
        "profile": {
            "occupation": "Lao động phổ thông",
            "experience": "Phụ kho, đóng gói, đi bộ ra trạm đón xa 20 phút.",
            "skills": ["Đóng gói", "An toàn lao động"],
            "education": "THPT",
            "area": "Lộc An – Bình Sơn",
            "interests": "Kho vận",
            "budget": 3_000_000,
            "target": "J01",
        },
        "shift": {"start": 840, "end": 1320, "walk": 20, "delay": 30, "shuttle": 30},
        "expect": lambda r, j, sw: sw[3]["work"]["out"] is not None and (sw[3]["work"]["out"][1] - sw[3]["work"]["out"][0]) == 20,
    },
    {
        "id": "P05",
        "label": "Người chỉ làm được ca ban ngày (07:00–15:00)",
        "profile": {
            "occupation": "Công nhân dây chuyền",
            "experience": "Kiểm soát chất lượng, đóng gói, không làm ca đêm.",
            "skills": ["Kiểm soát chất lượng", "Đóng gói"],
            "education": "THPT",
            "area": "Long Thành",
            "availability": "Ban ngày",
            "budget": 3_500_000,
            "target": "J01",
        },
        "shift": {"start": 420, "end": 900, "delay": 0, "shuttle": 0},
        "expect": lambda r, j, sw: sw[0]["work"]["out"] is not None and sw[0]["work"]["back"] is not None,
    },
    {
        "id": "P06",
        "label": "Người cần làm ca đêm (22:00–06:00 hôm sau)",
        "profile": {
            "occupation": "Nhân viên kho",
            "experience": "Kiểm kê hàng hóa, làm việc theo quy trình, nhận ca đêm.",
            "skills": ["Kiểm kê hàng hóa", "Làm việc theo quy trình"],
            "education": "THPT",
            "area": "Lộc An – Bình Sơn",
            "interests": "Kho vận",
            "budget": 3_500_000,
            "target": "J01",
        },
        "shift": {"start": 1320, "end": 360, "delay": 30, "shuttle": 0},
        "expect": lambda r, j, sw: sw[0]["work"]["end"] == 1800 and sw[0]["work"]["back"][1] == 1810,
    },
    {
        "id": "P07",
        "label": "Người có ngân sách học nghề thấp (1.000.000đ)",
        "profile": {
            "occupation": "Làm nông",
            "experience": "Làm nông nghiệp, quản lý vật tư.",
            "skills": ["Quản lý vật tư"],
            "education": "THPT",
            "area": "Lộc An – Bình Sơn",
            "budget": 1_000_000,
            "target": "J01",
        },
        "shift": {"start": 840, "end": 1320, "delay": 30, "shuttle": 30, "tuition": 2_500_000, "weeks": 12},
        "expect": lambda r, j, sw: j["plan"]["cost"] > 1_000_000 and any("vượt ngân sách" in x.lower() for x in j["reasons"]),
    },
    {
        "id": "P08",
        "label": "Người đã có chứng chỉ liên quan (Nghiệp vụ kho)",
        "profile": {
            "occupation": "Nhân viên kho",
            "experience": "Quản lý vật tư, kiểm kê hàng hóa, quản lý tồn kho, làm việc theo quy trình.",
            "skills": ["Quản lý vật tư", "Kiểm kê hàng hóa", "Quản lý tồn kho", "Làm việc theo quy trình"],
            "certificates": ["Nghiệp vụ kho"],
            "education": "THPT",
            "area": "Long Thành",
            "interests": "Kho vận",
            "budget": 3_000_000,
            "target": "J01",
        },
        "shift": {"start": 840, "end": 1320, "delay": 30, "shuttle": 30, "weeks": 0, "tuition": 0},
        "expect": lambda r, j, sw: j["missing"] == [] and j["missing_certificates"] == [] and j["plan"]["weeks"] == 0,
    },
    {
        "id": "P09",
        "label": "Người có nhiều kỹ năng chuyển đổi (giao hàng + bán lẻ)",
        "profile": {
            "occupation": "Chạy xe tải nhỏ và bán hàng",
            "experience": "Chở hàng, đóng gói nông sản, giao tiếp khách hàng, quản lý thời gian, không có bằng lái xe nâng.",
            "skills": ["Giao tiếp", "Quản lý thời gian", "Đóng gói", "Bảo quản hàng hóa"],
            "education": "THPT",
            "area": "Long Thành",
            "interests": "Kho vận",
            "budget": 4_000_000,
        },
        "shift": {"start": 840, "end": 1320, "delay": 30, "shuttle": 30},
        "expect": lambda r, j, sw: "Vận hành xe nâng" not in {x["skill"] for x in r["inferred"]} and j["score"] > 0,
    },
    {
        "id": "P10",
        "label": "Người thiếu điều kiện tuyển dụng bắt buộc (thiếu chứng chỉ & học vấn)",
        "profile": {
            "occupation": "Tài xế xe tải nhỏ",
            "experience": "Chạy xe tải nhỏ chở hàng, không có bằng lái xe nâng.",
            "skills": ["Sử dụng GPS", "An toàn lao động"],
            "education": "THCS",
            "area": "Lộc An – Bình Sơn",
            "target": "J06",
        },
        "shift": {"start": 840, "end": 1320, "delay": 30, "shuttle": 30},
        "expect": lambda r, j, sw: (not j["education_met"] or len(j["missing_certificates"]) > 0 or len(j["missing"]) > 0),
    },
    {
        "id": "P11",
        "label": "Người không có phương án di chuyển khả thi (ngày nghỉ / không dịch vụ)",
        "profile": {
            "occupation": "Làm nông",
            "experience": "Làm nông nghiệp, quản lý vật tư.",
            "skills": ["Quản lý vật tư"],
            "education": "THPT",
            "area": "Lộc An – Bình Sơn",
            "target": "J01",
        },
        "shift": {"start": 840, "end": 1320, "service": False},
        "expect": lambda r, j, sw: sw[0]["work"]["reason"] == "Thiếu lịch" and sw[3]["methods"][2]["both"] == 0,
    },
    {
        "id": "P12",
        "label": "Người nhập thiếu hoặc mâu thuẫn thông tin",
        "profile": {
            "occupation": "",
            "experience": "Vận hành máy móc. Nhưng tôi chưa biết vận hành thiết bị và chưa biết Excel.",
            "skills": [],
            "education": "",
            "area": "",
            "interests": "",
        },
        "shift": {"start": 840, "end": 840},
        "expect": lambda r, j, sw: "Vận hành thiết bị" not in {x["skill"] for x in r["inferred"]} and sw[0]["work"]["reason"] == "Thiếu lịch",
    },
    {
        "id": "P13_REFUSE",
        "label": "Từ chối kết luận chắc chắn do hoàn toàn thiếu dữ liệu nghề nghiệp",
        "profile": {
            "occupation": "",
            "experience": "",
            "skills": [],
            "education": "",
            "area": "Long Thành",
            "budget": 3_000_000,
            "interests": "",
        },
        "shift": {"start": 840, "end": 1320, "service": False},
        "expect": lambda r, j, sw: all(m["score"] == 0 for m in r["matches"]) and "Chưa đủ thông tin" in j["reasons"][0],
    },
]


def test_all_12_personas_plus_insufficient_data_refusal():
    report = []
    for case in PERSONAS:
        res = ai.match(case["profile"])
        job = _active(res)
        sw = compare(Scenario(**case["shift"]))
        ok = bool(case["expect"](res, job, sw))
        report.append(
            {
                "id": case["id"],
                "label": case["label"],
                "model": res["model"],
                "target": job["id"],
                "title": job["title"],
                "score": job["score"],
                "education_met": job["education_met"],
                "missing_skills": job["missing"],
                "missing_certificates": job["missing_certificates"],
                "plan_cost": job["plan"]["cost"],
                "plan_weeks": job["plan"]["weeks"],
                "shift_baseline_reason": sw[0]["work"]["reason"] or "Khả thi",
                "shift_adjusted_reason": sw[3]["work"]["reason"] or "Khả thi",
                "cp_sat_baseline": sw[0]["methods"][2]["both"],
                "cp_sat_adjusted": sw[3]["methods"][2]["both"],
                "reasons": job["reasons"],
                "passed": ok,
            }
        )
        assert ok, f"Persona {case['id']} ({case['label']}) failed!"

    out = Path("docs/qa/v9/personas_12_results.json")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    assert len(report) == 13
