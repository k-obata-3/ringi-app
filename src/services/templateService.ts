import { ApiError } from "@/lib/apiResponse";
import { templateRepository } from "@/repositories/templateRepository";
import type { TemplateField } from "@/lib/validation/template";

const KEY_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";

function generateRandomKey(): string {
  let random = "";
  for (let i = 0; i < 8; i++) {
    random += KEY_CHARS[Math.floor(Math.random() * KEY_CHARS.length)];
  }
  return `field_${random}`;
}

// クライアントはキーを設定しないため、登録直前にサーバー側で
// 重複しないランダムなキーを割り当てる（既に設定済みのキーはそのまま維持する）
function assignFieldKeys(fields: TemplateField[]): TemplateField[] {
  const usedKeys = new Set(fields.map((f) => f.key).filter((key) => key));

  return fields.map((field) => {
    if (field.key) return field;

    let key = generateRandomKey();
    while (usedKeys.has(key)) {
      key = generateRandomKey();
    }
    usedKeys.add(key);

    return { ...field, key };
  });
}

export const templateService = {
  list() {
    return templateRepository.findAll();
  },

  listActive() {
    return templateRepository.findActive();
  },

  create(input: { name: string; fields: TemplateField[] }) {
    return templateRepository.create({
      name: input.name,
      fields: JSON.stringify(assignFieldKeys(input.fields)),
      isActive: true,
    });
  },

  async update(
    id: string,
    input: { name: string; fields: TemplateField[]; isActive?: boolean }
  ) {
    const existing = await templateRepository.findById(id);
    if (!existing) {
      throw new ApiError("NOT_FOUND", "対象のテンプレートが見つかりません");
    }

    return templateRepository.update(id, {
      name: input.name,
      fields: JSON.stringify(assignFieldKeys(input.fields)),
      ...(input.isActive === undefined ? {} : { isActive: input.isActive }),
    });
  },

  async delete(id: string) {
    const existing = await templateRepository.findById(id);
    if (!existing) {
      throw new ApiError("NOT_FOUND", "対象のテンプレートが見つかりません");
    }
    await templateRepository.delete(id);
  },
};
