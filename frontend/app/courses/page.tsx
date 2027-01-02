import { redirect } from "next/navigation";

export default function CoursesRedirectPage() {
  redirect("/jobs?tab=courses");
}
