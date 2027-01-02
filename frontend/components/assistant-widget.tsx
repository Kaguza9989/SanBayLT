"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bot, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { useApp } from "@/lib/client";
import { AREA_MAP } from "@/lib/data/dongnai-ecosystem";
import {
  ASSISTANT_QUICK_PROMPTS,
  replyToAssistant,
  type AssistantAction,
} from "@/lib/engines/assistant-engine";
import { useTerraWingStore } from "@/lib/store";

type ChatMessage = {
  id: string;
  sender: "bot" | "user";
  text: string;
  actions?: AssistantAction[];
  note?: string;
};

export function AssistantWidget() {
  const { t, notice } = useApp();
  const router = useRouter();
  const { state, updateCareerProfile } = useTerraWingStore();

  const [open, setOpen] = useState(false);
  const [useContext, setUseContext] = useState(true);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Xin chào! Tôi là Trợ lý TerraWing. Bạn có thể hỏi về nghề phù hợp, học nghề với ngân sách hiện có, hồ sơ cần chuẩn bị hoặc dán tin tuyển dụng cần kiểm tra.",
      note: "Hoạt động bằng bộ luật & dữ liệu nội bộ, không gửi dữ liệu cá nhân ra dịch vụ bên ngoài.",
    },
  ]);

  const ask = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    const reply = replyToAssistant(trimmed, {
      enabled: useContext,
      areaName: AREA_MAP[state.areaId]?.shortName ?? "Long Thành",
      confirmedSkills: state.confirmedSkills,
      budgetVnd: state.budgetVnd,
      policyTierId: state.finance.policyTierId,
      targetCareerId: state.targetCareerId,
      courses: state.courses,
    });
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: trimmed },
      {
        id: `b-${Date.now() + 1}`,
        sender: "bot",
        text: reply.text,
        actions: reply.actions,
        note: reply.note,
      },
    ]);
    setInput("");
  };

  const runAction = (action: AssistantAction) => {
    if (action.prefillCareerBudget !== undefined) {
      updateCareerProfile({ budgetVnd: action.prefillCareerBudget });
      notice(
        t(
          `Đã điền sẵn ngân sách ${action.prefillCareerBudget.toLocaleString("vi-VN")} ₫ theo yêu cầu của bạn.`,
          "Applied requested budget prefill.",
        ),
      );
    }
    if (action.prefillJobText) {
      updateCareerProfile({ currentJob: action.prefillJobText });
    }
    setOpen(false);
    router.push(action.href);
  };

  return (
    <div className="assistant-root no-print">
      {open && (
        <section
          className="assistant-drawer panel"
          aria-label={t("Trợ lý TerraWing", "TerraWing Assistant")}
        >
          <div className="assistant-head between">
            <div className="row" style={{ gap: 8 }}>
              <span className="assistant-badge">
                <Bot size={18} />
              </span>
              <div>
                <strong>{t("Trợ lý TerraWing", "TerraWing Assistant")}</strong>
                <small style={{ display: "block" }}>
                  {t("Tra cứu nội bộ · Không dùng khóa API bên ngoài", "Offline rule-based helper")}
                </small>
              </div>
            </div>
            <button
              type="button"
              className="plain"
              aria-label={t("Đóng trợ lý", "Close assistant")}
              onClick={() => setOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          <label style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
            <input
              type="checkbox"
              checked={useContext}
              onChange={(e) => setUseContext(e.target.checked)}
            />
            {t(
              "Cho phép trợ lý tham khảo khu vực, ngân sách & kỹ năng hiện tại của tôi",
              "Allow assistant to use my current area, budget & skills",
            )}
          </label>

          <div className="assistant-quick">
            <small className="row" style={{ gap: 5 }}>
              <Sparkles size={13} />
              {t("Câu hỏi gợi ý:", "Quick questions:")}
            </small>
            <div className="assistant-chips">
              {ASSISTANT_QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="assistant-chip"
                  onClick={() => ask(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="assistant-messages" role="log" aria-live="polite">
            {messages.map((m) => (
              <div key={m.id} className={`chat-bubble chat-${m.sender}`}>
                <p style={{ whiteSpace: "pre-line" }}>{m.text}</p>
                {m.note && (
                  <small style={{ display: "block", marginTop: 4, opacity: 0.85 }}>
                    {m.note}
                  </small>
                )}
                {m.actions && m.actions.length > 0 && (
                  <div className="row" style={{ gap: 6, marginTop: 8 }}>
                    {m.actions.map((act) => (
                      <button
                        key={act.href + act.label}
                        type="button"
                        className="tag"
                        onClick={() => runAction(act)}
                      >
                        {act.label} →
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            className="assistant-form"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t(
                "Hỏi về nghề, ngân sách 2 triệu, hồ sơ hoặc dán tin tuyển dụng…",
                "Ask about careers, budget, documents, or paste a job ad…",
              )}
              aria-label={t("Nhập câu hỏi cho Trợ lý TerraWing", "Ask TerraWing Assistant")}
            />
            <button
              type="submit"
              className="btn primary small"
              aria-label={t("Gửi câu hỏi", "Send")}
            >
              <Send size={15} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="assistant-fab"
        aria-expanded={open}
        aria-label={t("Mở Trợ lý TerraWing", "Open TerraWing Helper")}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={20} /> : <MessageCircle size={20} />}
        <span>{t("Trợ lý", "Helper")}</span>
      </button>
    </div>
  );
}
