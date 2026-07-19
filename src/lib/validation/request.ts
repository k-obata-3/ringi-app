import { z } from "zod";
import { templateFieldSchema } from "./template";

const requestDataFieldSchema = templateFieldSchema.extend({
  value: z.union([z.string(), z.number(), z.null()]).optional(),
});

export const saveDraftSchema = z.object({
  action: z.literal("saveDraft"),
  requestId: z.string().optional(),
  title: z.string().min(1, "タイトルは必須です").max(100, "タイトルは100文字以内です"),
  type: z.string().min(1, "申請種類は必須です"),
  typeId: z.string().min(1, "申請種類は必須です"),
  jsonData: z.array(requestDataFieldSchema),
  approverIds: z.array(z.string()).min(1, "承認者を1人以上指定してください"),
});

export const submitSchema = z.object({
  action: z.enum(["submit", "resubmit"]),
  requestId: z.string().optional(),
  title: z.string().min(1, "タイトルは必須です").max(100, "タイトルは100文字以内です"),
  type: z.string().min(1, "申請種類は必須です"),
  typeId: z.string().min(1, "申請種類は必須です"),
  jsonData: z.array(requestDataFieldSchema),
  approverIds: z.array(z.string()).min(1, "承認者を1人以上指定してください"),
});

export const deleteDraftSchema = z.object({
  action: z.literal("deleteDraft"),
  requestId: z.string().min(1),
});

export const requestActionSchema = z.discriminatedUnion("action", [
  saveDraftSchema,
  submitSchema,
  deleteDraftSchema,
]);

export type RequestActionInput = z.infer<typeof requestActionSchema>;

export const approvalActionSchema = z.object({
  action: z.enum(["approve", "reject", "sendBack"]),
  requestId: z.string().min(1),
  comment: z.string().optional(),
});

export type ApprovalActionInput = z.infer<typeof approvalActionSchema>;
