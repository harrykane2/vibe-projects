"use client";

import { useActionState, useEffect, useState } from "react";
import type { LeadStatus } from "@prisma/client";
import { updateLeadStatus, type StatusActionState } from "@/app/actions";
import { LEAD_STATUS_VALUES, leadStatusLabel } from "@/lib/lead-status";
import { leadStatusSchema } from "@/lib/lead-validation";

type StatusControlProps = {
  leadId: string;
  status: LeadStatus;
};

const initialState: StatusActionState = {};

export function StatusControl({ leadId, status }: StatusControlProps) {
  const [state, formAction, pending] = useActionState(updateLeadStatus, initialState);
  const [selectedStatus, setSelectedStatus] = useState<LeadStatus>(status);

  useEffect(() => {
    setSelectedStatus(status);
  }, [status]);

  return (
    <form action={formAction} className="status-control">
      <input type="hidden" name="id" value={leadId} />
      <div className="status-control-row">
        <label className="visually-hidden" htmlFor={`status-${leadId}`}>
          Статус заявки
        </label>
        <select
          id={`status-${leadId}`}
          name="status"
          value={selectedStatus}
          onChange={(event) => {
            const parsed = leadStatusSchema.safeParse(event.currentTarget.value);
            if (parsed.success) {
              setSelectedStatus(parsed.data);
            }
          }}
        >
          {LEAD_STATUS_VALUES.map((value) => (
            <option key={value} value={value}>
              {leadStatusLabel(value)}
            </option>
          ))}
        </select>
        <button className="button secondary" type="submit" disabled={pending}>
          {pending ? "Сохраняем…" : "Сохранить"}
        </button>
      </div>
      {state.message && (
        <span className={state.isError ? "status-message error" : "status-message"} role="status">
          {state.message}
        </span>
      )}
    </form>
  );
}
