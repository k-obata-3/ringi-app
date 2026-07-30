import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { templateRepository } from "@/repositories/templateRepository";
import { userRepository } from "@/repositories/userRepository";
import { RequestFormWizard } from "@/components/RequestFormWizard";

export default async function NewRequestPage() {
  const session = await getServerSession(authOptions);
  const user = session!.user;

  const [templates, candidates] = await Promise.all([
    templateRepository.findActive(),
    userRepository.findActiveExcluding(user.id),
  ]);

  return (
    <div>
      <h1 className="h3 mb-4">稟議申請 新規作成</h1>
      <RequestFormWizard
        mode="new"
        templates={templates.map((t) => ({
          id: t.id,
          name: t.name,
          fields: JSON.parse(t.fields),
        }))}
        approverCandidates={candidates.map((c) => ({
          id: c.id,
          name: c.name,
          email: c.email,
        }))}
      />
    </div>
  );
}
