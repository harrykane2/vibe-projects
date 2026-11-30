"use client";

import { useActionState, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CONTACT_TYPES,
  EMPTY_LEAD_FORM,
  getLeadFormFieldErrors,
  leadFormSchema,
  readLeadFormData,
  type LeadFormField,
  type LeadFormState,
  type LeadFormValues,
} from "@/lib/lead-validation";

type LeadFormProps = {
  action: (state: LeadFormState, formData: FormData) => Promise<LeadFormState>;
  initialValues?: LeadFormValues;
  leadId?: string;
  submitLabel: string;
};

const contactLabels = {
  PHONE: "Телефон",
  TELEGRAM: "Telegram",
  WHATSAPP: "WhatsApp",
  EMAIL: "Email",
} as const;

export function LeadForm({
  action,
  initialValues = EMPTY_LEAD_FORM,
  leadId,
  submitLabel,
}: LeadFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const [clientErrors, setClientErrors] = useState<LeadFormState["fieldErrors"]>({});
  const errors = { ...state.fieldErrors, ...clientErrors };

  function validateBeforeSubmit(event: FormEvent<HTMLFormElement>) {
    const values = readLeadFormData(new FormData(event.currentTarget));
    const parsed = leadFormSchema.safeParse(values);

    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(getLeadFormFieldErrors(parsed.error.issues));
      return;
    }

    setClientErrors({});
  }

  function clearClientError(field: LeadFormField) {
    setClientErrors((current) => ({ ...current, [field]: undefined }));
  }

  return (
    <form action={formAction} onSubmit={validateBeforeSubmit} className="form-grid" noValidate>
      {leadId && <input type="hidden" name="id" value={leadId} />}
      {state.message && (
        <p className="notice error" role="alert">
          {state.message}
        </p>
      )}

      <label className="field">
        <span>Возраст ребёнка</span>
        <input
          name="childAge"
          type="number"
          min="1"
          max="18"
          step="1"
          required
          defaultValue={initialValues.childAge}
          aria-invalid={Boolean(errors?.childAge)}
          aria-describedby={errors?.childAge ? "childAge-error" : undefined}
          onChange={() => clearClientError("childAge")}
        />
        {errors?.childAge && (
          <span className="field-error" id="childAge-error">
            {errors.childAge}
          </span>
        )}
      </label>

      <label className="field">
        <span>Район или школа</span>
        <input
          name="areaOrSchool"
          type="text"
          required
          defaultValue={initialValues.areaOrSchool}
          aria-invalid={Boolean(errors?.areaOrSchool)}
          aria-describedby={errors?.areaOrSchool ? "areaOrSchool-error" : undefined}
          onChange={() => clearClientError("areaOrSchool")}
        />
        {errors?.areaOrSchool && (
          <span className="field-error" id="areaOrSchool-error">
            {errors.areaOrSchool}
          </span>
        )}
      </label>

      <label className="field">
        <span>Удобное время</span>
        <input
          name="preferredTime"
          type="text"
          required
          defaultValue={initialValues.preferredTime}
          aria-invalid={Boolean(errors?.preferredTime)}
          aria-describedby={errors?.preferredTime ? "preferredTime-error" : undefined}
          onChange={() => clearClientError("preferredTime")}
        />
        {errors?.preferredTime && (
          <span className="field-error" id="preferredTime-error">
            {errors.preferredTime}
          </span>
        )}
      </label>

      <label className="field">
        <span>Способ связи</span>
        <select
          name="contactType"
          defaultValue={initialValues.contactType}
          aria-invalid={Boolean(errors?.contactType)}
          aria-describedby={errors?.contactType ? "contactType-error" : undefined}
          onChange={() => clearClientError("contactType")}
        >
          {CONTACT_TYPES.map((type) => (
            <option key={type} value={type}>
              {contactLabels[type]}
            </option>
          ))}
        </select>
        {errors?.contactType && (
          <span className="field-error" id="contactType-error">
            {errors.contactType}
          </span>
        )}
      </label>

      <label className="field">
        <span>Контакт для связи</span>
        <input
          name="contactValue"
          type="text"
          required
          defaultValue={initialValues.contactValue}
          aria-invalid={Boolean(errors?.contactValue)}
          aria-describedby={errors?.contactValue ? "contactValue-error" : undefined}
          onChange={() => clearClientError("contactValue")}
        />
        {errors?.contactValue && (
          <span className="field-error" id="contactValue-error">
            {errors.contactValue}
          </span>
        )}
      </label>

      <label className="field">
        <span>Короткий комментарий <span className="muted">(необязательно)</span></span>
        <textarea
          name="comment"
          rows={4}
          maxLength={500}
          defaultValue={initialValues.comment}
          aria-invalid={Boolean(errors?.comment)}
          aria-describedby={errors?.comment ? "comment-error" : undefined}
          onChange={() => clearClientError("comment")}
        />
        {errors?.comment && (
          <span className="field-error" id="comment-error">
            {errors.comment}
          </span>
        )}
      </label>

      <div className="form-actions">
        <button className="button" type="submit" disabled={pending}>
          {pending ? "Сохраняем…" : submitLabel}
        </button>
        <Link className="button secondary" href={leadId ? `/leads/${leadId}` : "/"}>
          Отмена
        </Link>
      </div>
    </form>
  );
}
