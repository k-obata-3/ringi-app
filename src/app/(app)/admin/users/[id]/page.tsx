import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { userRepository } from "@/repositories/userRepository";
import { toSafeUser } from "@/lib/sanitize";
import { UserForm } from "@/components/UserForm";
import { BackToListButton } from "@/components/BackToListButton";

export default async function EditUserPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getServerSession(authOptions);
  const currentUser = session!.user;

  const user = await userRepository.findById(params.id);
  if (!user) {
    notFound();
  }

  const safeUser = toSafeUser(user);

  return (
    <div>
      <BackToListButton href="/admin/users" />
      <h1 className="h3 mb-4">ユーザー編集</h1>
      <UserForm
        mode="edit"
        initialUser={{
          id: safeUser.id,
          name: safeUser.name,
          email: safeUser.email,
          role: safeUser.role as "ADMIN" | "EMPLOYEE",
        }}
        isSelf={safeUser.id === currentUser.id}
      />
    </div>
  );
}
