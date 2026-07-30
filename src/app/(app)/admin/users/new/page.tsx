import { UserForm } from "@/components/UserForm";
import { BackToListButton } from "@/components/BackToListButton";

export default function NewUserPage() {
  return (
    <div>
      <BackToListButton href="/admin/users" />
      <h1 className="h3 mb-4">ユーザー新規登録</h1>
      <UserForm mode="new" />
    </div>
  );
}
