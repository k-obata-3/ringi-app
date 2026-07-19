import { z } from "zod";

export const userUpsertSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "氏名は必須です"),
  email: z.string().min(1, "メールアドレスは必須です").email("メールアドレス形式で入力してください"),
  role: z.enum(["ADMIN", "EMPLOYEE"], {
    errorMap: () => ({ message: "ロールは必須です" }),
  }),
  password: z.string().optional(),
});

export type UserUpsertInput = z.infer<typeof userUpsertSchema>;

export const toggleActiveSchema = z.object({
  userId: z.string().min(1),
});
