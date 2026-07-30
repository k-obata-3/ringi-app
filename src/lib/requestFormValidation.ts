import type { RequestFieldValue } from "@/lib/types";

export function isValidDateString(value: string): boolean {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
}

// <input type="date">はHTML仕様上yyyy-mm-dd固定で値を保持するため、
// 表示専用にyyyy/mm/ddへ変換する（Dateオブジェクトを経由するとタイムゾーンで
// 日付がずれる可能性があるため、文字列置換のみで変換する）。
export function formatDateValueForDisplay(
  inputType: string,
  value: string | number | null | undefined
): string {
  if (
    inputType === "date" &&
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return value.replace(/-/g, "/");
  }
  return String(value ?? "");
}

export function formatFieldValueForDisplay(field: {
  inputType: string;
  value?: string | number | null;
}): string {
  const { inputType, value } = field;
  if (value === undefined || value === null || value === "") return "-";
  return formatDateValueForDisplay(inputType, value);
}

// required: trueの項目のうち、未入力（または日付として不正）なものをラベルの配列で返す。
// クライアント側（ボタン押下時の入力チェック）とサーバー側のAPIバリデーションの両方から共有される。
export function getMissingRequiredFieldLabels(
  fields: RequestFieldValue[]
): string[] {
  const missing: string[] = [];

  for (const field of fields) {
    if (!field.required) continue;
    const value = field.value;
    if (field.inputType === "date") {
      if (typeof value !== "string" || !isValidDateString(value)) {
        missing.push(field.label);
      }
    } else if (
      value === undefined ||
      value === null ||
      String(value).trim() === ""
    ) {
      missing.push(field.label);
    }
  }

  return missing;
}
