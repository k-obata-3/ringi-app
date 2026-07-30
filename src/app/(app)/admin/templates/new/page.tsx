import { TemplateForm } from "@/components/TemplateForm";
import { BackToListButton } from "@/components/BackToListButton";

export default function NewTemplatePage() {
  return (
    <div>
      <BackToListButton href="/admin/templates" />
      <h1 className="h3 mb-4">テンプレート新規作成</h1>
      <TemplateForm mode="new" />
    </div>
  );
}
