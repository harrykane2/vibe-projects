"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  getLeadFormFieldErrors,
  leadFormSchema,
  leadIdSchema,
  readLeadFormData,
  toLeadData,
  type LeadFormState,
} from "@/lib/lead-validation";

export async function createLead(
  _previousState: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  const parsed = leadFormSchema.safeParse(readLeadFormData(formData));

  if (!parsed.success) {
    return { fieldErrors: getLeadFormFieldErrors(parsed.error.issues) };
  }

  const lead = await prisma.lead.create({
    data: toLeadData(parsed.data),
  });

  revalidatePath("/");
  redirect(`/leads/${lead.id}`);
}

export async function updateLead(
  _previousState: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  const parsedId = leadIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { message: parsedId.error.issues[0]?.message ?? "Не удалось определить заявку." };
  }

  const parsed = leadFormSchema.safeParse(readLeadFormData(formData));
  if (!parsed.success) {
    return { fieldErrors: getLeadFormFieldErrors(parsed.error.issues) };
  }

  const result = await prisma.lead.updateMany({
    where: { id: parsedId.data },
    data: toLeadData(parsed.data),
  });

  if (result.count === 0) {
    return { message: "Заявка не найдена или уже удалена." };
  }

  revalidatePath("/");
  revalidatePath(`/leads/${parsedId.data}`);
  redirect(`/leads/${parsedId.data}`);
}
