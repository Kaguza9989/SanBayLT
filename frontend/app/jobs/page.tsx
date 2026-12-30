import { Listings } from "@/components/listings";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; skill?: string }>;
}) {
  const params = await searchParams;
  return <Listings id={params.id} initSkill={params.skill} />;
}
