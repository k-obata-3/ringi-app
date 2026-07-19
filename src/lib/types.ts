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
}
