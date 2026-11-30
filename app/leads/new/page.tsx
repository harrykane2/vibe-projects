import { createLead } from "@/app/actions";
import { LeadForm } from "@/components/LeadForm";

export default function NewLeadPage() {
  return (
    <main className="container">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Новая карточка</p>
          <h1>Добавить заявку</h1>
          <p className="muted">Новая заявка получит статус «Новая заявка».</p>
        </div>
      </header>
      <section className="panel form-panel">
        <LeadForm action={createLead} submitLabel="Создать заявку" />
      </section>
    </main>
  );
}
