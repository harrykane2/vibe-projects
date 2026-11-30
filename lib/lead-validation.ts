import { z } from "zod";
import type { Lead } from "@prisma/client";
import type { ZodIssue } from "zod";
import { LEAD_STATUS_VALUES } from "@/lib/lead-status";

export const CONTACT_TYPES = ["PHONE", "TELEGRAM", "WHATSAPP", "EMAIL"] as const;

export type ContactType = (typeof CONTACT_TYPES)[number];
export type LeadFormField =
  | "childAge"
  | "areaOrSchool"
  | "preferredTime"
  | "contactType"
  | "contactValue"
  | "comment";

export type LeadFormValues = {
  childAge: string;
  areaOrSchool: string;
  preferredTime: string;
  contactType: string;
  contactValue: string;
  comment: string;
};

export type LeadFormState = {
  fieldErrors?: Partial<Record<LeadFormField, string>>;
  message?: string;
};

export const EMPTY_LEAD_FORM: LeadFormValues = {
  childAge: "",
  areaOrSchool: "",
  preferredTime: "",
  contactType: "PHONE",
  contactValue: "",
  comment: "",
};

const CONTACT_LABELS: Record<ContactType, string> = {
  PHONE: "Телефон",
  TELEGRAM: "Telegram",
  WHATSAPP: "WhatsApp",
  EMAIL: "Email",
};

export const leadFormSchema = z
  .object({
    childAge: z
      .string()
      .trim()
      .min(1, "Укажите возраст ребёнка от 1 до 18.")
      .regex(/^-?\d+$/, "Возраст ребёнка нужно указать целым числом.")
      .transform(Number)
      .pipe(
        z
          .number()
          .int()
          .min(1, "Укажите возраст ребёнка от 1 до 18.")
          .max(18, "Укажите возраст ребёнка от 1 до 18."),
      ),
    areaOrSchool: z.string().trim().min(1, "Укажите район или школу."),
    preferredTime: z.string().trim().min(1, "Укажите удобное время."),
    contactType: z.enum(CONTACT_TYPES, {
      error: "Выберите способ связи.",
    }),
    contactValue: z.string().trim().min(1, "Укажите контакт для связи."),
    comment: z
      .string()
      .trim()
      .max(500, "Комментарий должен быть не длиннее 500 символов.")
      .transform((value) => value || null),
  })
  .superRefine((values, context) => {
    const value = values.contactValue.trim();
    let message: string | undefined;

    switch (values.contactType) {
      case "PHONE":
      case "WHATSAPP": {
        const digits = value.replace(/\D/g, "");
        if (!/^\+?[0-9][0-9\s()-]{5,18}$/.test(value) || digits.length < 7 || digits.length > 15) {
          message = "Введите корректный номер телефона.";
        }
        break;
      }
      case "TELEGRAM":
        if (!/^@?[A-Za-z][A-Za-z0-9_]{4,31}$/.test(value)) {
          message = "Укажите имя пользователя Telegram длиной от 5 до 32 символов.";
        }
        break;
      case "EMAIL":
        if (!z.email().safeParse(value).success) {
          message = "Введите корректный адрес электронной почты.";
        }
        break;
    }

    if (message) {
      context.addIssue({
        code: "custom",
        path: ["contactValue"],
        message,
      });
    }
  });

export const leadStatusSchema = z.enum(LEAD_STATUS_VALUES, {
  error: "Выберите допустимый статус заявки.",
});

export const leadIdSchema = z.string().trim().min(1, "Не удалось определить заявку.");

export function readLeadFormData(formData: FormData): LeadFormValues {
  const readString = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };

  return {
    childAge: readString("childAge"),
    areaOrSchool: readString("areaOrSchool"),
    preferredTime: readString("preferredTime"),
    contactType: readString("contactType"),
    contactValue: readString("contactValue"),
    comment: readString("comment"),
  };
}

export function getLeadFormFieldErrors(
  issues: readonly ZodIssue[],
): Partial<Record<LeadFormField, string>> {
  const fieldErrors: Partial<Record<LeadFormField, string>> = {};

  for (const issue of issues) {
    const field = issue.path[0];
    if (isLeadFormField(field) && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }

  return fieldErrors;
}

export function toLeadData(values: z.output<typeof leadFormSchema>) {
  const { contactType, contactValue, ...leadFields } = values;

  return {
    ...leadFields,
    contactMethod: `${CONTACT_LABELS[contactType]}: ${contactValue}`,
  };
}

export function leadToFormValues(
  lead: Pick<Lead, "childAge" | "areaOrSchool" | "preferredTime" | "contactMethod" | "comment">,
): LeadFormValues {
  const separator = lead.contactMethod.indexOf(": ");
  const label = separator === -1 ? "" : lead.contactMethod.slice(0, separator);
  const contactValue = separator === -1 ? lead.contactMethod : lead.contactMethod.slice(separator + 2);
  const contactType =
    label === "Telegram"
      ? "TELEGRAM"
      : label === "WhatsApp"
        ? "WHATSAPP"
        : label === "Email"
          ? "EMAIL"
          : "PHONE";

  return {
    childAge: String(lead.childAge),
    areaOrSchool: lead.areaOrSchool,
    preferredTime: lead.preferredTime,
    contactType,
    contactValue,
    comment: lead.comment ?? "",
  };
}

function isLeadFormField(value: unknown): value is LeadFormField {
  return (
    value === "childAge" ||
    value === "areaOrSchool" ||
    value === "preferredTime" ||
    value === "contactType" ||
    value === "contactValue" ||
    value === "comment"
  );
}
