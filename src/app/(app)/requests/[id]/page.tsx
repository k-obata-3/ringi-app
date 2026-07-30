import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { requestRepository } from "@/repositories/requestRepository";
import { auditLogRepository } from "@/repositories/auditLogRepository";
import { templateRepository } from "@/repositories/templateRepository";
import { userRepository } from "@/repositories/userRepository";
import { toDetailDTO } from "@/lib/dto";
import { RequestFormWizard } from "@/components/RequestFormWizard";
import { RequestDetailView } from "@/components/RequestDetailView";
import { BackToListButton } from "@/components/BackToListButton";
import { Alert } from "react-bootstrap";

export default async function RequestDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { mode?: string; tab?: string; onlyMine?: string };
}) {
  const session = await getServerSession(authOptions);
  const user = session!.user;

  const backParams = new URLSearchParams();
  if (searchParams.tab) backParams.set("tab", searchParams.tab);
  if (searchParams.onlyMine) backParams.set("onlyMine", searchParams.onlyMine);
  const backHref = backParams.toString()
    ? `/requests?${backParams.toString()}`
    : "/requests";

  const request = await requestRepository.findById(params.id);
  if (!request) {
    notFound();
  }

  const isRequester = request.requestedById === user.id;
  const isApprover = request.approvals.some((a) => a.approverId === user.id);
  const isAdmin = user.role === "ADMIN";

  if (!isRequester && !isApprover && !isAdmin) {
    return (
      <Alert variant="danger">この稟議を閲覧する権限がありません。</Alert>
    );
  }

  if (request.status === "DRAFT" && !isRequester) {
    return (
      <Alert variant="danger">この稟議を閲覧する権限がありません。</Alert>
    );
  }

  const canEdit =
    isRequester && (request.status === "DRAFT" || request.status === "SENT_BACK");
  const editMode = searchParams.mode === "edit" && canEdit;

  if (editMode) {
    const [templates, candidates] = await Promise.all([
      templateRepository.findActive(),
      userRepository.findActiveExcluding(user.id),
    ]);

    const detail = toDetailDTO(request);
    const templateList = templates.map((t) => ({
      id: t.id,
      name: t.name,
      fields: JSON.parse(t.fields),
    }));

    // Ensure the currently-assigned template is selectable even if it has
    // since been deactivated, so existing drafts remain editable.
    if (!templateList.some((t) => t.id === detail.typeId)) {
      const current = await templateRepository.findById(detail.typeId);
      if (current) {
        templateList.push({
          id: current.id,
          name: current.name,
          fields: JSON.parse(current.fields),
        });
      }
    }

    return (
      <div>
        <BackToListButton href={backHref} />
        <h1 className="h3 mb-4">稟議申請 編集</h1>
        <RequestFormWizard
          mode="edit"
          requestId={detail.id}
          status={detail.status as "DRAFT" | "SENT_BACK"}
          templates={templateList}
          approverCandidates={candidates.map((c) => ({
            id: c.id,
            name: c.name,
            email: c.email,
          }))}
          initialTitle={detail.title}
          initialTypeId={detail.typeId}
          initialFields={detail.jsonData}
          initialApproverIds={detail.approvals
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((a) => a.approverId)}
          existingApprovals={detail.approvals}
        />
      </div>
    );
  }

  const auditLogs = await auditLogRepository.findByRequestId(params.id);

  return (
    <div>
      <BackToListButton href={backHref} />
      <RequestDetailView
        request={toDetailDTO(request)}
        auditLogs={auditLogs.map((log) => ({
          id: log.id,
          createdAt: log.createdAt.toISOString(),
          action: log.action,
          userName: log.user?.name ?? null,
        }))}
        currentUserId={user.id}
      />
    </div>
  );
}
