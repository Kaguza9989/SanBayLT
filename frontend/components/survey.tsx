import { ExternalLink } from "lucide-react";

export const SURVEY_URL = "https://forms.gle/Kmvwy9Giiq8DvqGb9";

export function SurveyLink({ compact = false }: {compact?: boolean}) {
  return (
    <a className={compact ? "link" : "btn outline-btn medium inline-flex items-center justify-center gap-2"}
      href={SURVEY_URL} target="_blank" rel="noopener noreferrer">
      Góp ý cho TerraWing <ExternalLink size={16} aria-hidden="true" />
    </a>
  );
}

export function SurveyInvitation() {
  return (
    <div className="survey-invite no-print">
      <div>
        <h3>Hai phút chia sẻ cùng nhóm TerraWing</h3>
        <p>Bạn có thể dành 2 phút giúp chúng mình hiểu rõ hơn nhu cầu học nghề và tìm việc của người dân Đồng Nai không?</p>
        <small>Khảo sát tự nguyện trên Google Forms. TerraWing không gửi kèm hồ sơ của bạn.</small>
      </div>
      <SurveyLink />
    </div>
  );
}
