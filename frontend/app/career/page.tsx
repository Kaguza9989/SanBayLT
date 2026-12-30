import { Career } from "@/components/career";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ target?: string }>;
}) {
  return <Career target={(await searchParams).target} />;
}
