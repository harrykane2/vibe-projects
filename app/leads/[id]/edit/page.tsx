import { notFound } from "next/navigation";
import { updateLead } from "@/app/actions";
import { LeadForm } from "@/components/LeadForm";
import { leadToFormValues } from "@/lib/lead-validation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type EditLeadPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditLeadPage({ params }: EditLeadPageProps) {
  const { id } = await params;
  const lead = await prisma.lead.findUnique({ where: { id } });

  if (!lead) {
    notFound();
  }

  return (
    <main className="container">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Карточка заявки</p>
          <h1>Редактировать заявку</h1>
        </div>
      </header>
      <section className="panel form-panel">
        <LeadForm
          action={updateLead}
          initialValues={leadToFormValues(lead)}
          leadId={lead.id}
          submitLabel="Сохранить изменения"
        />
      </section>
    </main>
  );
}
