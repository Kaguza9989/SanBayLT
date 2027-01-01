"""Negative and incomplete claims must not raise scores or satisfy entry conditions."""

import pytest

from backend import intelligence as ai
from backend.documents import _credentials


@pytest.mark.parametrize(
    "statement",
    [
        "Tôi không có kinh nghiệm làm nông, bán hàng hay giao nhận.",
        "Chưa từng bán hàng, giao nhận hay làm nông.",
        "Không biết lái xe, bán hàng và phục vụ.",
        "Chưa làm nghề nào sau đây: dịch vụ, công nhân sản xuất.",
        "Chưa có kỹ năng: Computer repair.",
        "Muốn học bán hàng, giao nhận và phục vụ.",
        "Tôi muốn chuyển sang dịch vụ, bán hàng.",
        "Tôi định làm phụ kho.",
        "Tôi chưa từng có kinh nghiệm trong lĩnh vực giao nhận.",
    ],
)
def test_denied_occupations_do_not_trigger_transfer_or_semantic_hints(statement):
    assert ai.extract(statement) == []
    assert ai.infer(statement) == []
    result = ai.match({"experience": statement})
    assert result["skills"] == result["inferred"] == []
    assert all(job["score"] == 0 for job in result["matches"])


def test_negative_preference_lists_are_not_positive_signals():
    negative = "Tôi không thích Logistics, Kho vận."
    assert ai.interests_for(negative, ai.CATALOG["jobs"]) == []
    assert all(
        job["score"] == 0 for job in ai.match({"interests": negative})["matches"]
    )
    result = ai.match(
        {
            "skills": ["Quản lý vật tư"],
            "availability": "Không thể học ban ngày, buổi tối.",
        }
    )
    target = next(j for j in result["matches"] if j["id"] == "J01")
    assert target["plan"]["courses"]
    assert target["components"]["schedule"] == 0


def test_explicit_positive_clause_restarts_a_deny_list():
    text = "Chưa từng làm nông, bán hàng, đã dùng Excel nhưng chưa biết SQL."
    assert ai.extract(text) == ["Excel"]
    assert [item["skill"] for item in ai.infer(text)] == ["Excel"]
    assert ai.interests_for(
        "Không muốn làm Logistics, tôi muốn làm Kho vận.", ai.CATALOG["jobs"]
    ) == ["Kho vận"]
    assert ai.interests_for("Kỹ thuật hàng không, Kho vận", ai.CATALOG["jobs"]) == [
        "Kho vận",
        "Kỹ thuật hàng không",
    ]


def test_unissued_credentials_are_not_imported_from_cv_lists():
    assert _credentials("Chưa tốt nghiệp cao đẳng, đại học. Muốn lấy IELTS.") == (
        "",
        [],
    )
    assert _credentials("THPT, đang học đại học. Đã có chứng chỉ ICDL.") == (
        "THPT",
        ["ICDL"],
    )
    assert _credentials("Chứng chỉ: Nghiệp vụ kho. Dự định lấy TOEIC.") == (
        "",
        ["Nghiệp vụ kho"],
    )


def test_positive_detail_next_to_denial_is_preserved():
    assert ai.extract("Tôi biết Excel và chưa biết SQL, Python.") == ["Excel"]
    assert ai.extract("Bán hàng không biết Excel.") == ["Bán hàng"]
    assert ai.interests_for("Tôi thích Kỹ thuật hàng không.", ai.CATALOG["jobs"]) == [
        "Kỹ thuật hàng không"
    ]


def test_repair_does_not_establish_machine_operation():
    assert "Vận hành thiết bị" not in ai.canonical(["Sửa máy"])
    assert "Vận hành thiết bị" not in ai.extract("Tôi làm nghề sửa máy.")
    assert ai.extract("Tôi sửa máy tính.") == ["Sửa chữa máy tính"]
    assert ai.extract("Tôi vận hành máy móc.") == ["Vận hành thiết bị"]


def test_certificate_denial_does_not_hide_an_explicitly_granted_certificate():
    assert _credentials("Chưa có TOEIC, đã có chứng chỉ MOS.") == ("", ["MOS"])
    assert _credentials("Chứng chỉ IELTS, đã hết hạn.") == ("", [])
    assert _credentials("Định thi IELTS. Đang ôn thi TOEIC.") == ("", [])
    assert _credentials("Chứng chỉ Nghiệp vụ kho, Vận hành xe nâng.") == (
        "",
        ["Nghiệp vụ kho", "Vận hành xe nâng"],
    )
