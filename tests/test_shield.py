"""Regression tests for Vietnamese evidence and conservative comparison."""

import pytest

from backend.shield import check


@pytest.mark.parametrize(
    ("text", "state"),
    [
        ("AL-027. Thu nhập: hai mươi lăm triệu đồng/tháng", "mismatch"),
        ("AL-027. Thu nhập 9,0 triệu đến 14,5 triệu", "mismatch"),
        ("AL-027. Lương 9–12 triệu", "mismatch"),
        ("AL-027. Mức lương là chín triệu", "unknown"),
        ("AL-027. Mức lương tháng 9.000.000 đồng", "unknown"),
        ("AL-027. Lương thỏa thuận", "unknown"),
        ("AL-027. Tối thiểu 24 tháng kinh nghiệm", "mismatch"),
        ("AL-027. Không yêu cầu kinh nghiệm 2 năm", "unknown"),
        ("Tuyển kỹ thuật, yêu cầu kinh nghiệm 5 năm.", "unknown"),
        ("AL-027. Hạn đăng ký 20 tháng 3 năm 2027.", "unknown"),
        ("AL-027. Hạn đăng ký 29 tháng 3 năm 2027.", "mismatch"),
        ("Lương được chuyển khoản tự động.", "unknown"),
        ("Xin đóng tiền bảo đảm 1 triệu để làm hồ sơ.", "risk"),
        ("Không phải nộp khoản bảo đảm 800k.", "unknown"),
        ("Vui lòng chuyển 200.000 đồng trước buổi phỏng vấn.", "risk"),
        ("AL-027 yêu cầu giấy phép lái xe.", "mismatch"),
        ("AL-027 không yêu cầu giấy phép lái xe.", "unknown"),
        ("Mua thiết bị của bên môi giới rồi mới được nhận việc.", "risk"),
        ("Không phải mua đồ bảo hộ để đi làm.", "unknown"),
        ("Nhân viên đối soát phí hồ sơ.", "unknown"),
        ("Nhân viên đối soát phí hồ sơ. Đóng phí ngay.", "risk"),
    ],
)
def test_notice_variations(text: str, state: str) -> None:
    report = check(text)
    assert report["status"] == state
    for evidence in report["findings"]:
        assert evidence["excerpt"] in text
        assert evidence["expected"]
