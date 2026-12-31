# Kiểm định ShiftWay 24h & 19 Trường hợp Biên (08_SHIFTWAY_VALIDATION.md)

**Tệp mã nguồn:** [backend/shiftway.py](file:///c:/SanBayLT/backend/shiftway.py), [frontend/components/transit.tsx](file:///c:/SanBayLT/frontend/components/transit.tsx), [frontend/components/shiftway-map.tsx](file:///c:/SanBayLT/frontend/components/shiftway-map.tsx).
**Bộ kiểm thử tự động:** [tests/test_shiftway.py](file:///c:/SanBayLT/tests/test_shiftway.py), [tests/test_shiftway_v5.py](file:///c:/SanBayLT/tests/test_shiftway_v5.py), [tests/test_shiftway_v9.py](file:///c:/SanBayLT/tests/test_shiftway_v9.py).

## 1. Nâng cấp ShiftWay 24h (V9)

- **Thanh thời gian 24 giờ (`00:00 → 23:59`, tự mở rộng sang `(+1)` cho ca qua đêm):** Có nút Chạy 24h / Tạm dừng, kéo thời gian trực tiếp, trạng thái Ngày/Đêm, trạng thái hành trình theo phút và nút Đặt lại / Toàn màn hình.
- **Thao tác nhanh cho giám khảo:** Nút `Gốc 0p`, `+5p`, `+10p`, `+15p`, `+30p` gọi trực tiếp `/api/shiftway` và tính lại kết quả thực (ở ca 14:00–22:00: `0p` và `+5p` đều báo trung thực **Lỡ lượt về**; `+10p` là mức tối thiểu vừa kịp chuyến `22:05`; `+30p` đón xe `22:25` và về nhà `23:08`). Không có số liệu hardcode hay hiệu ứng tăng giả.
- **Thống nhất bản đồ Leaflet ODbL & Sơ đồ 2D ngoại tuyến:** Người dùng chuyển tức thì giữa **Sơ đồ 2D** (hoạt động 100% không cần bản đồ nền) và **Bản đồ Long Thành** (Leaflet + `/roads.json` OpenStreetMap ODbL cục bộ) với phương tiện di chuyển đồng bộ theo đồng hồ 24h và nhãn rõ *"Tuyến mô phỏng — không phải live tracking"*.

## 2. Kết quả kiểm định 19 trường hợp biên & múi giờ (`tests/test_shiftway_v9.py` — 19/19 PASS)

| STT | Trường hợp biên kiểm định | Kết quả kiểm thử thực tế |
|---:|---|---|
| 1 | Đến sớm trong khung 10–90 phút | PASS (`test_01_early_arrival_within_90m_window`) |
| 2 | Đến đúng sát mức đệm 10 phút | PASS (`test_02_exact_on_time_boundary_equals_buffer`) |
| 3 | Trễ 1 phút (cả lượt đi lẫn lượt về `1311 → 1316 > 1315`) | PASS (`test_03_one_minute_late_misses_bus`) |
| 4 | Lỡ chuyến đầu ngày (`05:20`) | PASS (`test_04_miss_first_bus_of_day`) |
| 5 | Lỡ chuyến cuối ngày (`22:00` vs `21:55`) | PASS (`test_05_miss_last_bus_of_day`) |
| 6 | Có chuyến đi nhưng không có chuyến về (`+5p`) | PASS (`test_06_outbound_exists_but_no_return`) |
| 7 | Có chuyến về nhưng không có chuyến đi (`09:00–15:00`) | PASS (`test_07_return_exists_but_no_outbound`) |
| 8 | Ca đêm `22:00–06:00` (`end=1800`, xe về `1810 = 06:10 +1`) | PASS (`test_08_night_shift_22_to_06`) |
| 9 | Ca qua nửa đêm `23:00–05:00` | PASS (`test_09_shift_crossing_midnight_23_to_05`) |
| 10 | Ca kết thúc ngày kế tiếp + thứ tự thời gian đơn điệu + `Asia/Ho_Chi_Minh` | PASS (`test_10_shift_ending_next_day_monotonic_order`) |
| 11 | Thời gian đi bộ (`5p` vs `25p`) dịch đúng giờ rời nhà & về nhà | PASS (`test_11_walk_time_shifts_door_departure_and_arrival`) |
| 12 | Thời gian chuyển tuyến vượt 5 phút (`transfer=6`) | PASS (`test_12_transfer_time_violation`) |
| 13 | Thời gian đệm (`20p` vs `25p`) đổi chuyến khả thi | PASS (`test_13_buffer_time_changes_feasibility`) |
| 14 | Ngày nghỉ không có xe (`holiday=True`) | PASS (`test_14_holiday_no_service`) |
| 15 | Thiếu dữ liệu lịch hoặc `start == end` | PASS (`test_15_missing_timetable_data`) |
| 16 | Lớp học trùng khung `18:00–18:30` kể cả đi–về (`conflict=True`) | PASS (`test_16_class_schedule_conflict_1800_1830`) |
| 17 | Hết ghế xe (`bus=0`) chặn phân bổ về 0 | PASS (`test_17_zero_bus_seats_prevents_allocation`) |
| 18 | Payload sai kiểu/khóa thừa bị API từ chối `HTTP 422` | PASS (`test_18_invalid_payload_rejected_422`) |
| 19 | Không tồn tại phương án khả thi (`eligible=0`, giữ nguyên quỹ) | PASS (`test_19_infeasible_zero_candidates_and_exhaustive_cpsat_proof`) |
