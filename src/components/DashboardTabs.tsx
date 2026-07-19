"use client";

import { useState } from "react";
import { Nav } from "react-bootstrap";
import { RequestListTable } from "@/components/RequestListTable";
import type { RequestSummaryDTO } from "@/lib/dto";

export function DashboardTabs({
  currentUserId,
  isAdmin,
  myRequests,
  pendingApprovals,
  allRequests,
}: {
  currentUserId: string;
  isAdmin: boolean;
  myRequests: RequestSummaryDTO[];
  pendingApprovals: RequestSummaryDTO[];
  allRequests: RequestSummaryDTO[];
}) {
  const [tab, setTab] = useState<"mine" | "pending" | "all">("mine");

  return (
    <div>
      <Nav variant="tabs" activeKey={tab} className="mb-3">
        <Nav.Item>
          <Nav.Link eventKey="mine" onClick={() => setTab("mine")}>
            自分の申請 ({myRequests.length})
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link eventKey="pending" onClick={() => setTab("pending")}>
            承認待ち ({pendingApprovals.length})
          </Nav.Link>
        </Nav.Item>
        {isAdmin && (
          <Nav.Item>
            <Nav.Link eventKey="all" onClick={() => setTab("all")}>
              すべて ({allRequests.length})
            </Nav.Link>
          </Nav.Item>
        )}
      </Nav>

      {tab === "mine" && (
        <RequestListTable requests={myRequests} currentUserId={currentUserId} />
      )}
      {tab === "pending" && (
        <RequestListTable
          requests={pendingApprovals}
          currentUserId={currentUserId}
        />
      )}
      {tab === "all" && isAdmin && (
        <RequestListTable requests={allRequests} currentUserId={currentUserId} />
      )}
    </div>
  );
}
