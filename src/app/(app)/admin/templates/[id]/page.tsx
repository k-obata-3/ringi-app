import { notFound } from "next/navigation";
import { templateRepository } from "@/repositories/templateRepository";
import { TemplateForm, type TemplateFieldDraft } from "@/components/TemplateForm";
import { BackToListButton } from "@/components/BackToListButton";

export default async function EditTemplatePage({
  params,
}: {
  params: { id: string };
}) {
  const template = await templateRepository.findById(params.id);
  if (!template) {
    notFound();
  }

  return (
    <div>
      <BackToListButton href="/admin/templates" />
      <h1 className="h3 mb-4">テンプレート編集</h1>
      <TemplateForm
        mode="edit"
        initialTemplate={{
          id: template.id,
          name: template.name,
          isActive: template.isActive,
          fields: JSON.parse(template.fields) as TemplateFieldDraft[],
        }}
      />
    </div>
  );
}
