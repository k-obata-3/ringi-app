"use client";

import Link from "next/link";

export function BackToListButton({ href }: { href: string }) {
  return (
    <div className="mb-3">
      <Link href={href} className="btn btn-outline-secondary btn-sm">
        一覧に戻る
      </Link>
    </div>
  );
}
