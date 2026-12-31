"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { emailVerificationEmail } from "@/lib/email-templates";
import { generateToken, hashToken } from "@/lib/password-reset";
import { isRateLimited } from "@/lib/rate-limit";
import { getAppOrigin } from "@/lib/site-url";

const emailSchema = z.string().trim().toLowerCase().email().max(120);

export async function resendVerificationEmailAction(
  _prevState: { sent: boolean; message: string } | null,
  formData: FormData,
): Promise<{ sent: boolean; message: string }> {
  const generic = {
    sent: true,
    message: "Si ese email está registrado y todavía no fue confirmado, te enviamos un nuevo link de verificación.",
  };

  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { sent: false, message: "Ingresá un email válido." };
  }

  const email = parsed.data;
  const requestHeaders = await headers();
  const ip =
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") ||
    "unknown";

  if (
    (await isRateLimited(`verify-resend-ip:${ip}`, 5, 15 * 60 * 1000)) ||
    (await isRateLimited(`verify-resend-email:${email}`, 3, 60 * 60 * 1000))
  ) {
    return generic;
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, emailVerifiedAt: true, tenant: { select: { isActive: true } } },
  });

  if (user && user.tenant.isActive && !user.emailVerifiedAt) {
    const token = generateToken();
    await prisma.$transaction([
      prisma.emailVerificationToken.deleteMany({ where: { userId: user.id } }),
      prisma.emailVerificationToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      }),
    ]);

    const link = `${getAppOrigin()}/verify-email?token=${token}`;
    await sendEmail({ to: email, ...emailVerificationEmail({ name: user.name, link }), category: "VERIFICATION" });
  }

  return generic;
}
