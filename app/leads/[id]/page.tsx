import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteLeadButton } from "@/components/DeleteLeadButton";
import { StatusControl } from "@/components/StatusControl";
import { prisma } from "@/lib/prisma";
import { leadStatusLabel } from "@/lib/lead-status";

export const dynamic = "force-dynamic";

type LeadPageProps = {
  params: Promise<{ id: string }>;
};

const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default async function LeadPage({ params }: LeadPageProps) {
  const { id } = await params;
  const lead = await prisma.lead.findUnique({ where: { id } });

  if (!lead) {
    notFound();
  }

  return (
    <main className="container">
      <nav className="breadcrumbs" aria-label="Навигация">
        <Link href="/">← К списку заявок</Link>
      </nav>

      <header className="page-heading">
        <div>
          <p className="eyebrow">Карточка заявки</p>
          <h1>{lead.areaOrSchool}</h1>
          <span className={`status-badge status-${lead.status.toLowerCase()}`}>
            {leadStatusLabel(lead.status)}
          </span>
        </div>
        <div className="page-actions">
          <Link className="button secondary" href={`/leads/${lead.id}/edit`}>
            Редактировать
          </Link>
          <DeleteLeadButton leadId={lead.id} />
        </div>
      </header>

      <section className="panel">
        <dl className="detail-grid">
          <div className="detail-item">
            <dt>Возраст ребёнка</dt>
            <dd>{lead.childAge}</dd>
          </div>
          <div className="detail-item">
            <dt>Район или школа</dt>
            <dd>{lead.areaOrSchool}</dd>
          </div>
          <div className="detail-item">
            <dt>Удобное время</dt>
            <dd>{lead.preferredTime}</dd>
          </div>
          <div className="detail-item">
            <dt>Способ связи</dt>
            <dd>{lead.contactMethod}</dd>
          </div>
          <div className="detail-item">
            <dt>Статус заявки</dt>
            <dd>
              <StatusControl leadId={lead.id} status={lead.status} />
            </dd>
          </div>
          <div className="detail-item detail-wide">
            <dt>Короткий комментарий</dt>
            <dd>{lead.comment || "Комментарий не указан."}</dd>
          </div>
          <div className="detail-item">
            <dt>Создана</dt>
            <dd>{dateFormatter.format(lead.createdAt)}</dd>
          </div>
          <div className="detail-item">
            <dt>Обновлена</dt>
            <dd>{dateFormatter.format(lead.updatedAt)}</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
