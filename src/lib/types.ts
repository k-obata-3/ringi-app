export type RequestStatus = "DRAFT" | "PENDING" | "APPROVED" | "REJECTED" | "SENT_BACK";
export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED" | "SENT_BACK";
export type Role = "ADMIN" | "EMPLOYEE";
export type NotificationType = "INFO" | "SUCCESS" | "ERROR" | "ACTION";

export type TemplateFieldInputType = "text" | "number" | "textarea" | "date";

export interface TemplateFieldDef {
  key: string;
  label: string;
  inputType: TemplateFieldInputType;
  required: boolean;
  value?: string | number | null;
}

export interface RequestFieldValue extends TemplateFieldDef {
  value?: string | number | null;
}

export interface NotificationPayload {
  message: string;
  requestId?: string;
  // 差戻し通知の場合、クリック時に編集モードへ直接遷移させるためのマーカー
  action?: "approve" | "reject" | "sendBack";
}
