"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="panel stack wrap">
      <h2>Không thể hiển thị nội dung</h2>
      <p>Kiểm tra kết nối đến máy chủ TerraWing rồi thử lại.</p>
      <Button onClick={reset}>Thử lại</Button>
    </div>
  );
}
