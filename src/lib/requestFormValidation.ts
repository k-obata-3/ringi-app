import type { RequestFieldValue } from "@/lib/types";

export function isValidDateString(value: string): boolean {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
}

export function canSubmitRequest({
  title,
  typeId,
  approverIds,
  fields,
  approversLocked,
}: {
  title: string;
  typeId: string;
  approverIds: string[];
  fields: RequestFieldValue[];
  approversLocked: boolean;
}): boolean {
  if (title.trim().length === 0 || title.length > 100) return false;
  if (!typeId) return false;
  if (!approversLocked && approverIds.length === 0) return false;

  for (const field of fields) {
    if (!field.required) continue;
    const value = field.value;
    if (field.inputType === "date") {
      if (typeof value !== "string" || !isValidDateString(value)) return false;
    } else {
      if (value === undefined || value === null || String(value).trim() === "") {
        return false;
      }
    }
  }

  return true;
}
