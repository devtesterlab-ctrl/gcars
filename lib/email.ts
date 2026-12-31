import "server-only";
import type { EmailCategory } from "@prisma/client";
import { prisma } from "@/lib/db";

export const EMAIL_CATEGORY_LABELS: Record<EmailCategory, string> = {
  QUOTE: "Cotizaciones",
  VERIFICATION: "Verificación de cuenta",
  PASSWORD_RESET: "Recupero de clave",
  SYSTEM_TEST: "Pruebas del sistema",
  OTHER: "Otros",
};

export interface EmailMessage {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  category?: EmailCategory;
}

async function recordEmailLog(category: EmailCategory, recipientCount: number, success: boolean): Promise<void> {
  try {
    await prisma.emailLog.create({
      data: { category, recipientCount: Math.max(1, recipientCount), success },
    });
  } catch (error) {
    console.error("[email] No se pudo registrar el envío en email_logs", error);
  }
}

/**
 * Envía por Resend (https://resend.com). Sin RESEND_API_KEY (desarrollo) el email se imprime en la
 * terminal, con el link incluido, para poder probar los flujos sin configurar nada.
 */
export async function sendEmail(message: EmailMessage): Promise<boolean> {
  const recipients = Array.isArray(message.to) ? message.to : [message.to];
  const category = message.category ?? "OTHER";
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.log(`\n[email — modo desarrollo]\nPara: ${recipients.join(", ")}\nAsunto: ${message.subject}\n\n${message.text}\n`);
    await recordEmailLog(category, recipients.length, true);
    return true;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? "GZCars <onboarding@resend.dev>",
        to: recipients,
        subject: message.subject,
        html: message.html,
        text: message.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error("[email] Resend respondió", response.status, await response.text());
      await recordEmailLog(category, recipients.length, false);
      return false;
    }
    await recordEmailLog(category, recipients.length, true);
    return true;
  } catch (error) {
    console.error("[email] No se pudo enviar", error);
    await recordEmailLog(category, recipients.length, false);
    return false;
  }
}
