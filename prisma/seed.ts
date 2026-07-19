import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULT_PASSWORD = "password1234";

async function main() {
  console.log("Seeding database...");

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.approval.deleteMany();
  await prisma.request.deleteMany();
  await prisma.requestTemplate.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: "管理 太郎",
      email: "admin@example.com",
      passwordHash,
      role: "ADMIN",
    },
  });

  const employee1 = await prisma.user.create({
    data: {
      name: "山田 花子",
      email: "yamada@example.com",
      passwordHash,
      role: "EMPLOYEE",
    },
  });

  const employee2 = await prisma.user.create({
    data: {
      name: "佐藤 次郎",
      email: "sato@example.com",
      passwordHash,
      role: "EMPLOYEE",
    },
  });

  const employee3 = await prisma.user.create({
    data: {
      name: "鈴木 三郎",
      email: "suzuki@example.com",
      passwordHash,
      role: "EMPLOYEE",
    },
  });

  await prisma.requestTemplate.create({
    data: {
      name: "汎用申請",
      isActive: true,
      fields: JSON.stringify([
        { key: "summary", label: "件名", inputType: "text", required: true, value: "" },
        { key: "detail", label: "詳細内容", inputType: "textarea", required: true, value: "" },
        { key: "desiredDate", label: "希望日", inputType: "date", required: false, value: "" },
      ]),
    },
  });

  const purchaseTemplate = await prisma.requestTemplate.create({
    data: {
      name: "物品購入",
      isActive: true,
      fields: JSON.stringify([
        { key: "itemName", label: "品名", inputType: "text", required: true, value: "" },
        { key: "quantity", label: "数量", inputType: "number", required: true, value: "" },
        { key: "unitPrice", label: "単価（円）", inputType: "number", required: true, value: "" },
        { key: "reason", label: "purchase理由", inputType: "textarea", required: true, value: "" },
        { key: "purchaseDate", label: "購入予定日", inputType: "date", required: true, value: "" },
      ]),
    },
  });

  const travelTemplate = await prisma.requestTemplate.create({
    data: {
      name: "出張経費",
      isActive: true,
      fields: JSON.stringify([
        { key: "destination", label: "出張先", inputType: "text", required: true, value: "" },
        { key: "purpose", label: "出張目的", inputType: "textarea", required: true, value: "" },
        { key: "departureDate", label: "出発日", inputType: "date", required: true, value: "" },
        { key: "returnDate", label: "帰着日", inputType: "date", required: true, value: "" },
        { key: "estimatedCost", label: "見積費用（円）", inputType: "number", required: true, value: "" },
      ]),
    },
  });

  await prisma.requestTemplate.create({
    data: {
      name: "研修参加",
      isActive: true,
      fields: JSON.stringify([
        { key: "trainingName", label: "研修名", inputType: "text", required: true, value: "" },
        { key: "provider", label: "主催者", inputType: "text", required: false, value: "" },
        { key: "trainingDate", label: "開催日", inputType: "date", required: true, value: "" },
        { key: "cost", label: "参加費用（円）", inputType: "number", required: false, value: "" },
        { key: "reason", label: "参加目的", inputType: "textarea", required: true, value: "" },
      ]),
    },
  });

  // サンプル稟議1: 下書き状態
  const draftJsonData = JSON.stringify([
    { key: "itemName", label: "品名", inputType: "text", required: true, value: "ノートPC" },
    { key: "quantity", label: "数量", inputType: "number", required: true, value: 2 },
    { key: "unitPrice", label: "単価（円）", inputType: "number", required: true, value: 150000 },
    { key: "reason", label: "purchase理由", inputType: "textarea", required: true, value: "" },
    { key: "purchaseDate", label: "購入予定日", inputType: "date", required: true, value: "" },
  ]);

  const draftRequest = await prisma.request.create({
    data: {
      title: "ノートPC購入の稟議（下書き）",
      status: "DRAFT",
      type: purchaseTemplate.name,
      typeId: purchaseTemplate.id,
      requestedById: employee1.id,
      jsonData: draftJsonData,
    },
  });

  await prisma.approval.createMany({
    data: [
      { requestId: draftRequest.id, approverId: employee2.id, order: 1, status: "PENDING" },
      { requestId: draftRequest.id, approverId: admin.id, order: 2, status: "PENDING" },
    ],
  });

  await prisma.auditLog.create({
    data: {
      userId: employee1.id,
      requestId: draftRequest.id,
      action: "REQUEST_DRAFT_CREATED",
      detail: JSON.stringify({ title: draftRequest.title }),
    },
  });

  // サンプル稟議2: 承認待ち状態
  const pendingJsonData = JSON.stringify([
    { key: "destination", label: "出張先", inputType: "text", required: true, value: "大阪支社" },
    { key: "purpose", label: "出張目的", inputType: "textarea", required: true, value: "定例会議への出席" },
    { key: "departureDate", label: "出発日", inputType: "date", required: true, value: "2026-08-01" },
    { key: "returnDate", label: "帰着日", inputType: "date", required: true, value: "2026-08-02" },
    { key: "estimatedCost", label: "見積費用（円）", inputType: "number", required: true, value: 35000 },
  ]);

  const pendingRequest = await prisma.request.create({
    data: {
      title: "大阪出張の稟議",
      status: "PENDING",
      type: travelTemplate.name,
      typeId: travelTemplate.id,
      requestedById: employee3.id,
      jsonData: pendingJsonData,
      submittedAt: new Date(),
    },
  });

  await prisma.approval.createMany({
    data: [
      { requestId: pendingRequest.id, approverId: employee1.id, order: 1, status: "PENDING" },
      { requestId: pendingRequest.id, approverId: admin.id, order: 2, status: "PENDING" },
    ],
  });

  await prisma.auditLog.create({
    data: {
      userId: employee3.id,
      requestId: pendingRequest.id,
      action: "REQUEST_SUBMITTED",
      detail: JSON.stringify({ title: pendingRequest.title }),
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: employee1.id,
        type: "ACTION",
        payload: JSON.stringify({
          message: `新しい申請が承認待ちです: ${pendingRequest.title}`,
          requestId: pendingRequest.id,
        }),
      },
      {
        userId: admin.id,
        type: "ACTION",
        payload: JSON.stringify({
          message: `新しい申請が承認待ちです: ${pendingRequest.title}`,
          requestId: pendingRequest.id,
        }),
      },
    ],
  });

  console.log("Seed complete.");
  console.log(`Login accounts (password: ${DEFAULT_PASSWORD}):`);
  console.log(`  管理者: ${admin.email}`);
  console.log(`  社員: ${employee1.email}, ${employee2.email}, ${employee3.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
