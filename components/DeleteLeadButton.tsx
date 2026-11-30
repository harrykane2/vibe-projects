"use client";

import { useActionState } from "react";
import { deleteLead, type StatusActionState } from "@/app/actions";

type DeleteLeadButtonProps = {
  leadId: string;
};

const initialState: StatusActionState = {};

export function DeleteLeadButton({ leadId }: DeleteLeadButtonProps) {
  const [state, formAction, pending] = useActionState(deleteLead, initialState);

  return (
    <form
      action={formAction}
      className="delete-form"
      onSubmit={(event) => {
        if (!window.confirm("Удалить заявку? Это действие нельзя отменить.")) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={leadId} />
      <button className="button danger" type="submit" disabled={pending}>
        {pending ? "Удаляем…" : "Удалить заявку"}
      </button>
      {state.message && (
        <span className="status-message error" role="alert">
          {state.message}
        </span>
      )}
    </form>
  );
}
