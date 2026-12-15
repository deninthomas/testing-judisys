import { ChatThreadPage } from "@/components/shared";

export default async function AdvocateChat({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ChatThreadPage role="advocate" caseId={id} />;
}
