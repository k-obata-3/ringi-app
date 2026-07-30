import { z } from "zod";

export const templateFieldInputTypes = ["text", "number", "textarea", "date"] as const;

export const templateFieldSchema = z.object({
  // キーはクライアントでは設定せず、登録直前にサーバー側(templateService)で自動採番する
  key: z.string(),
  label: z.string().min(1, "表示ラベルは必須です"),
  inputType: z.enum(templateFieldInputTypes, {
    errorMap: () => ({ message: "入力タイプが不正です" }),
  }),
  required: z.boolean(),
  value: z.union([z.string(), z.number(), z.null(), z.undefined()]).optional(),
});

export const templateSchema = z.object({
  name: z.string().min(1, "テンプレート名は必須です"),
  fields: z.array(templateFieldSchema).min(1, "項目を1つ以上定義してください"),
  isActive: z.boolean().optional(),
});

export type TemplateField = z.infer<typeof templateFieldSchema>;
export type TemplateInput = z.infer<typeof templateSchema>;
