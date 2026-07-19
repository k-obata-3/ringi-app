import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { requestRepository } from "@/repositories/requestRepository";
import { toSummaryDTO } from "@/lib/dto";
import { DashboardTabs } from "@/components/DashboardTabs";
import { NotificationPanel } from "@/components/NotificationPanel";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const user = session!.user;

  const [myRequests, pendingApprovals, allRequests] = await Promise.all([
    requestRepository.findByRequester(user.id),
    requestRepository.findPendingForApprover(user.id),
    user.role === "ADMIN" ? requestRepository.findAll() : Promise.resolve([]),
  ]);

  return (
    <div>
      <h1 className="h3 mb-4">ダッシュボード</h1>
      <NotificationPanel />
      <DashboardTabs
        currentUserId={user.id}
        isAdmin={user.role === "ADMIN"}
        myRequests={myRequests.map(toSummaryDTO)}
        pendingApprovals={pendingApprovals.map(toSummaryDTO)}
        allRequests={allRequests.map(toSummaryDTO)}
      />
    </div>
  );
}
