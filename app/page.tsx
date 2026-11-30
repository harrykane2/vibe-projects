import Link from "next/link";
import { StatusControl } from "@/components/StatusControl";
import { prisma } from "@/lib/prisma";
import { leadStatusLabel } from "@/lib/lead-status";

export const dynamic = "force-dynamic";

export default async function Home() {
  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="container">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Внутренняя CRM «Рядом»</p>
          <h1>Заявки</h1>
          <p className="muted">Всего заявок: {leads.length}</p>
        </div>
        <Link className="button" href="/leads/new">
          Добавить заявку
        </Link>
      </header>

      {leads.length === 0 ? (
        <section className="panel empty-state">
          <h2>Пока нет заявок</h2>
          <p>Добавьте первую карточку, чтобы начать обработку.</p>
        </section>
      ) : (
        <section className="panel">
          <div className="table-wrapper">
            <table className="lead-table">
              <thead>
                <tr>
                  <th scope="col">Район или школа</th>
                  <th scope="col">Возраст</th>
                  <th scope="col">Удобное время</th>
                  <th scope="col">Способ связи</th>
                  <th scope="col">Статус</th>
                  <th scope="col">Комментарий</th>
                  <th scope="col">Карточка</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <Link href={`/leads/${lead.id}`}>{lead.areaOrSchool}</Link>
                    </td>
                    <td>{lead.childAge}</td>
                    <td>{lead.preferredTime}</td>
                    <td>{lead.contactMethod}</td>
                    <td>
                      <span className={`status-badge status-${lead.status.toLowerCase()}`}>
                        {leadStatusLabel(lead.status)}
                      </span>
                      <StatusControl leadId={lead.id} status={lead.status} />
                    </td>
                    <td>{lead.comment || "—"}</td>
                    <td>
                      <Link href={`/leads/${lead.id}`}>Открыть</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
