import { PageContainer } from "@/components/PageContainer";
import { profile } from "@/content/profile";

export default function Home() {
  return (
    <PageContainer className="py-24">
      <h1 className="m-0 text-section">{profile.name}</h1>
    </PageContainer>
  );
}
