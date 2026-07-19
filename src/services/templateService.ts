import { ApiError } from "@/lib/apiResponse";
import { templateRepository } from "@/repositories/templateRepository";
import type { TemplateField } from "@/lib/validation/template";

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
      fields: JSON.stringify(input.fields),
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
      fields: JSON.stringify(input.fields),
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
