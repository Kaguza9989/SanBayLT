import { Sample } from "@/components/transition";
import Link from "next/link";
export default function ShiftWay() {
  return (
    <div className="stack">
      <div className="heading between">
        <div>
          <h1>ShiftWay · Từ cánh đồng đến cánh bay</h1>
          <p>
            Mô phỏng khả năng đi học và đi làm hai chiều theo ca quanh sân bay
            Long Thành. Kéo thanh trượt giờ học, giờ xe về, ngân sách và quan
            sát tác động trực tiếp từ thuật toán.
          </p>
        </div>
        <div className="row">
          <Link prefetch={false} href="/career" className="link">
            Dùng hồ sơ của bạn →
          </Link>
        </div>
      </div>
      <Sample />
    </div>
  );
}
