import { ChatThreadPage } from "@/components/shared";

export default async function PetitionerChat({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ChatThreadPage role="petitioner" caseId={id} />;
}
