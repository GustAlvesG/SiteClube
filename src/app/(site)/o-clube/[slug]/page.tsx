import { InstitutionalPage, institutionalMetadata } from "@/components/InstitutionalPage";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props) => institutionalMetadata({ section: "o-clube", slug: (await params).slug });

export default async function Institutional({ params }: Props) {
  return <InstitutionalPage section="o-clube" slug={(await params).slug} />;
}
