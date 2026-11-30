import "dotenv/config";
import { Prisma, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const controlLeads = [
  {
    id: "seed-ryadom-new",
    childAge: 6,
    areaOrSchool: "Пресненский район",
    preferredTime: "Будни после 17:00",
    contactMethod: "Telegram: @parent_new",
    status: "NEW",
    comment: "Ищут занятия недалеко от дома.",
  },
  {
    id: "seed-ryadom-clarifying",
    childAge: 9,
    areaOrSchool: "Школа № 1234, район Хамовники",
    preferredTime: "Вторник или четверг после 16:00",
    contactMethod: "Телефон: +7 900 000-00-01",
    status: "CLARIFYING",
    comment: "Уточняем, какая дорога до занятий будет удобнее.",
  },
  {
    id: "seed-ryadom-closed",
    childAge: 11,
    areaOrSchool: "Район Сокольники",
    preferredTime: "Выходные до обеда",
    contactMethod: "WhatsApp: +7 900 000-00-02",
    status: "CLOSED",
    comment: "Подбор завершён, родитель выбрал подходящий вариант.",
  },
] satisfies Prisma.LeadCreateInput[];

async function main() {
  const reset = process.argv.includes("--reset");

  await prisma.$transaction(async (transaction) => {
    if (reset) {
      await transaction.lead.deleteMany();
    }

    for (const lead of controlLeads) {
      await transaction.lead.upsert({
        where: { id: lead.id },
        create: lead,
        update: lead,
      });
    }
  });

  console.log(
    reset
      ? "База очищена и заполнена тремя контрольными заявками."
      : "Три контрольные заявки созданы или обновлены.",
  );
}

main()
  .catch((error: unknown) => {
    console.error("Не удалось подготовить контрольные заявки:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
