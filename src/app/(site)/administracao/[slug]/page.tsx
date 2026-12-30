import { InstitutionalPage, institutionalMetadata } from "@/components/InstitutionalPage";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props) => institutionalMetadata({ section: "administracao", slug: (await params).slug });

export default async function Institutional({ params }: Props) {
  return <InstitutionalPage section="administracao" slug={(await params).slug} />;
}
