"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Form, Nav } from "react-bootstrap";
import { RequestListTable } from "@/components/RequestListTable";
import type { RequestSummaryDTO } from "@/lib/dto";

export function DashboardTabs({
  currentUserId,
  isAdmin,
  myRequests,
  pendingApprovals,
  allRequests,
  syncToUrl = false,
}: {
  currentUserId: string;
  isAdmin: boolean;
  myRequests: RequestSummaryDTO[];
  pendingApprovals: RequestSummaryDTO[];
  allRequests: RequestSummaryDTO[];
  // true の場合、タブ・スイッチの状態をURLクエリ(tab/onlyMine)と同期する（稟議一覧画面から詳細/編集へ遷移して戻った際に状態を保持するため）
  syncToUrl?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlTab = syncToUrl ? searchParams.get("tab") : null;
  const [tab, setTab] = useState<"mine" | "pending" | "all">(
    urlTab === "mine" || urlTab === "pending" || urlTab === "all"
      ? urlTab
      : isAdmin
      ? "all"
      : "mine"
  );
  // 「すべて」タブ内の切り替え: オフ=すべての稟議（自分の稟議も含む）、オン=自分の稟議のみ
  const [showOnlyMine, setShowOnlyMine] = useState(
    syncToUrl ? searchParams.get("onlyMine") === "1" : false
  );

  const updateQuery = (nextTab: typeof tab, nextOnlyMine: boolean) => {
    if (!syncToUrl) return;
    const params = new URLSearchParams();
    params.set("tab", nextTab);
    if (nextOnlyMine) params.set("onlyMine", "1");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleTabChange = (next: "mine" | "pending" | "all") => {
    setTab(next);
    updateQuery(next, showOnlyMine);
  };

  const handleOnlyMineChange = (checked: boolean) => {
    setShowOnlyMine(checked);
    updateQuery(tab, checked);
  };

  const allTabRequests = showOnlyMine ? myRequests : allRequests;
  const listLinkQuery = syncToUrl
    ? `tab=${tab}${showOnlyMine ? "&onlyMine=1" : ""}`
    : undefined;

  return (
    <div>
      <div className="dashboard-tabs-scroll mb-3">
        <Nav variant="tabs" activeKey={tab} className="flex-nowrap">
          {isAdmin ? (
            <>
              <Nav.Item>
                <Nav.Link
                  eventKey="all"
                  className="text-nowrap"
                  onClick={() => handleTabChange("all")}
                >
                  すべて
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link
                  eventKey="pending"
                  className="text-nowrap"
                  onClick={() => handleTabChange("pending")}
                >
                  承認待ち
                </Nav.Link>
              </Nav.Item>
            </>
          ) : (
            <>
              <Nav.Item>
                <Nav.Link
                  eventKey="mine"
                  className="text-nowrap"
                  onClick={() => handleTabChange("mine")}
                >
                  自分の申請
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link
                  eventKey="pending"
                  className="text-nowrap"
                  onClick={() => handleTabChange("pending")}
                >
                  承認待ち
                </Nav.Link>
              </Nav.Item>
            </>
          )}
        </Nav>
      </div>

      {tab === "all" && isAdmin && (
        <div>
          <div className="d-flex justify-content-end align-items-center flex-wrap gap-3 mb-2">
            <Form.Check
              type="switch"
              id="dashboard-show-only-mine-switch"
              className="mb-0"
              label="自分の稟議のみ表示する"
              checked={showOnlyMine}
              onChange={(e) => handleOnlyMineChange(e.target.checked)}
            />
            {allTabRequests.length > 0 && (
              <span className="text-muted small">
                {allTabRequests.length}件
              </span>
            )}
          </div>
          <RequestListTable
            requests={allTabRequests}
            currentUserId={currentUserId}
            linkQuery={listLinkQuery}
          />
        </div>
      )}

      {tab === "mine" && !isAdmin && (
        <div>
          {myRequests.length > 0 && (
            <div className="d-flex justify-content-end mb-2">
              <span className="text-muted small">{myRequests.length}件</span>
            </div>
          )}
          <RequestListTable
            requests={myRequests}
            currentUserId={currentUserId}
            linkQuery={listLinkQuery}
          />
        </div>
      )}

      {tab === "pending" && (
        <div>
          {pendingApprovals.length > 0 && (
            <div className="d-flex justify-content-end mb-2">
              <span className="text-muted small">
                {pendingApprovals.length}件
              </span>
            </div>
          )}
          <RequestListTable
            requests={pendingApprovals}
            currentUserId={currentUserId}
            linkQuery={listLinkQuery}
          />
        </div>
      )}
    </div>
  );
}
