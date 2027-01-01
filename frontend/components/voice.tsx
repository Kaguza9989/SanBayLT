"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, Square, X, Check, Volume2, AlertCircle } from "lucide-react";
import { Button } from "./ui/button";
import {
  VOICE_SAMPLES,
  parseVoiceTranscript,
  type VoiceExtracted,
} from "@/lib/voice-parser";
import { money } from "@/lib/types";
import { useApp } from "@/lib/client";

type SpeechRecognitionCtor = new () => {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult:
    ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

const emptySubscribe = () => () => {};
function speechAvailable() {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function VoiceToCareer({
  onApply,
}: {
  onApply: (data: VoiceExtracted) => void;
}) {
  const { t } = useApp();
  const supported = useSyncExternalStore(
    emptySubscribe,
    speechAvailable,
    () => false,
  );
  const canRead = useSyncExternalStore(
    emptySubscribe,
    () => Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance),
    () => false,
  );
  const saying = useRef<SpeechSynthesisUtterance | null>(null);
  const [listening, setListening] = useState(false);
  const [raw, setRaw] = useState("");
  const [parsed, setParsed] = useState<VoiceExtracted | null>(null);
  const [err, setErr] = useState("");
  const recRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);

  useEffect(() => {
    return () => {
      const active = recRef.current;
      recRef.current = null;
      active?.abort();
      if (saying.current) window.speechSynthesis.cancel();
    };
  }, []);

  function startMic() {
    setErr("");
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setErr(
        t(
          "Trình duyệt này chưa hỗ trợ nhận dạng giọng nói vi-VN. Bạn có thể gõ trực tiếp hoặc chọn một ví dụ mẫu mô phỏng bên dưới.",
          "Browser speech recognition is unavailable. Type directly or pick a simulated example below.",
        ),
      );
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = "vi-VN";
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event) => {
        if (recRef.current !== rec) return;
        const text = Array.from(event.results)
          .map((r) => r[0].transcript)
          .join(" ")
          .trim()
          .slice(0, 500);
        setRaw(text);
        setParsed(text ? parseVoiceTranscript(text) : null);
      };
      rec.onerror = (event) => {
        if (recRef.current !== rec) return;
        recRef.current = null;
        setListening(false);
        setErr(
          event.error === "not-allowed"
            ? t(
                "Chưa được cấp quyền micro. Bạn vẫn có thể nhập chữ hoặc thử ví dụ mẫu.",
                "Microphone permission denied. You can type or use a simulated sample.",
              )
            : t(
                "Không thể thu giọng nói (có thể do mất mạng hoặc lỗi micro). Hãy gõ văn bản hoặc chọn mẫu dự phòng.",
                "Voice capture unavailable (offline or mic error). Use typing or a fallback sample.",
              ),
        );
      };
      rec.onend = () => {
        if (recRef.current === rec) {
          recRef.current = null;
          setListening(false);
        }
      };
      recRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      recRef.current = null;
      setListening(false);
      setErr(
        t(
          "Không mở được micro. Hãy dùng khung nhập chữ hoặc hai ví dụ mẫu dự phòng.",
          "Could not start microphone. Use text input or sample profiles.",
        ),
      );
    }
  }

  function stopMic() {
    recRef.current?.stop();
    setListening(false);
    if (raw.trim()) setParsed(parseVoiceTranscript(raw));
  }

  function cancelAll() {
    const active = recRef.current;
    recRef.current = null;
    active?.abort();
    if (saying.current) window.speechSynthesis.cancel();
    setListening(false);
    setRaw("");
    setParsed(null);
    setErr("");
  }

  function speakBack() {
    if (
      !raw.trim() ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    )
      return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(raw);
    u.lang = "vi-VN";
    saying.current = u;
    u.onend = () => {
      if (saying.current === u) saying.current = null;
    };
    u.onerror = (event) => {
      if (saying.current === u) {
        saying.current = null;
        if (event.error !== "canceled" && event.error !== "interrupted")
          setErr(
            t(
              "Trình duyệt không đọc được đoạn này. Bạn vẫn có thể xem văn bản.",
              "Read aloud is unavailable.",
            ),
          );
      }
    };
    window.speechSynthesis.speak(u);
  }

  function updateRaw(nextText: string) {
    setRaw(nextText);
    setErr("");
    setParsed(nextText.trim() ? parseVoiceTranscript(nextText) : null);
  }

  return (
    <section
      id="voice-career"
      className="panel stack"
      aria-label={t("Kể công việc bằng giọng nói", "Voice to career input")}
      style={{
        background: "color-mix(in srgb, var(--surface) 88%, var(--paper))",
        borderColor: "color-mix(in srgb, var(--blue) 28%, var(--line))",
      }}
    >
      <div className="between" style={{ gap: 10 }}>
        <div>
          <strong style={{ fontSize: "1.02rem" }}>
            {t(
              "Kể khoảng 15 giây về công việc và mong muốn của bạn",
              "Speak for ~15 seconds about your work and goals",
            )}
          </strong>
          <small style={{ display: "block", marginTop: 2 }}>
            {t(
              "Chỉ nhập tình huống giả định. Không cung cấp tên, số điện thoại hoặc giấy tờ cá nhân.",
              "Use fictional examples only. Avoid names, phone numbers or IDs.",
            )}
          </small>
          <small style={{ display: "block", marginTop: 5 }}>
            {supported
              ? t(
                  "Micro chỉ bật khi bạn bấm. Trình duyệt có thể gửi âm thanh tới dịch vụ nhận dạng trên mạng. TerraWing không lưu âm thanh.",
                  "The microphone starts only on request. Your browser may process audio online. TerraWing does not store it.",
                )
              : t(
                  "Trình duyệt chưa hỗ trợ nhận dạng giọng nói. Bạn có thể gõ chữ hoặc chọn một ví dụ bên dưới.",
                  "Speech recognition unavailable. Type directly or try an example.",
                )}
          </small>
        </div>
        <div className="row">
          {!listening ? (
            <Button type="button" onClick={startMic} disabled={!supported}>
              <Mic size={17} />
              {t("Bắt đầu nói", "Start speaking")}
            </Button>
          ) : (
            <Button type="button" variant="outline" onClick={stopMic}>
              <Square size={15} />
              {t("Dừng ghi", "Stop")}
            </Button>
          )}
          {(raw || listening) && (
            <Button type="button" size="sm" variant="ghost" onClick={cancelAll}>
              <X size={15} />
              {t("Hủy", "Cancel")}
            </Button>
          )}
        </div>
      </div>

      <div className="row" style={{ gap: 8 }}>
        <small className="muted">
          {t(
            "Ví dụ mẫu dự phòng (dữ liệu mô phỏng):",
            "Fallback samples (simulated):",
          )}
        </small>
        {VOICE_SAMPLES.map((sample) => (
          <Button
            key={sample.id}
            type="button"
            size="sm"
            variant="outline"
            disabled={listening}
            onClick={() => updateRaw(sample.transcript)}
          >
            {sample.id === "V1"
              ? t(
                  "Mẫu 1: Chú ở Lộc An (làm vườn, 3tr)",
                  "Sample 1: Lộc An farmer (3M)",
                )
              : t(
                  "Mẫu 2: Chị ở Long Thành (về trước 22h)",
                  "Sample 2: Long Thành packer (home <22:00)",
                )}
          </Button>
        ))}
      </div>

      {err && (
        <p
          role="alert"
          className="alert"
          style={{ display: "flex", alignItems: "center", gap: 8 }}
        >
          <AlertCircle size={16} aria-hidden="true" />
          {err}
        </p>
      )}

      <div className="stack" style={{ gap: 10 }}>
        <label>
          {t(
            "Kể bằng chữ hoặc sửa nội dung đã nghe",
            "Type here or edit your transcript",
          )}
          <textarea
            rows={2}
            maxLength={500}
            readOnly={listening}
            value={raw}
            onChange={(e) => updateRaw(e.target.value)}
            placeholder={VOICE_SAMPLES[0].transcript}
          />
        </label>
        {parsed && (
          <div className="note stack" style={{ gap: 6 }}>
            <strong>
              {t(
                "Thông tin trích xuất dự kiến (chưa tự xác nhận kỹ năng):",
                "Extracted draft fields (skills still need confirmation):",
              )}
            </strong>
            <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
              <span className="tag">
                {t("Khu vực:", "Area:")}{" "}
                {parsed.area || t("Chưa rõ", "Unspecified")}
              </span>
              <span className="tag">
                {t("Kinh nghiệm:", "Work:")}{" "}
                {parsed.occupation || t("Theo lời kể", "From text")}
              </span>
              <span className="tag">
                {t("Ngân sách:", "Budget:")}{" "}
                {parsed.budget !== null
                  ? money(parsed.budget)
                  : t("Chưa rõ", "Unspecified")}
              </span>
              <span className="tag">
                {t("Khung giờ:", "Schedule:")}{" "}
                {parsed.availability || t("Chưa rõ", "Unspecified")}
              </span>
              {parsed.constraints.map((c) => (
                <span key={c} className="tag warn">
                  {c}
                </span>
              ))}
            </div>
            {parsed.timeNote && <small>{parsed.timeNote}</small>}
            {parsed.licenceWarning && (
              <small style={{ color: "var(--orange)", fontWeight: 600 }}>
                {parsed.licenceWarning}
              </small>
            )}
            {parsed.clarification && (
              <small style={{ color: "var(--blue)", fontWeight: 600 }}>
                {t("Cần làm rõ thêm:", "Quick follow-up:")}{" "}
                {parsed.clarification}
              </small>
            )}
            <div className="row" style={{ marginTop: 4 }}>
              <Button
                type="button"
                size="sm"
                disabled={listening}
                onClick={() => {
                  onApply(parsed);
                }}
              >
                <Check size={15} />
                {t("Xác nhận & điền vào hồ sơ", "Confirm & fill profile")}
              </Button>
              {canRead && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={listening}
                  onClick={speakBack}
                >
                  <Volume2 size={15} />
                  {t("Nghe lại", "Read aloud")}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
