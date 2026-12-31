import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { getMaxDailyQuoteEmails } from "@/lib/plan-config";
import { buildQuoteEmailHtml, buildQuoteEmailText } from "@/lib/quote-email";
import { quoteSchema } from "@/lib/quote-schema";
import { isRateLimited } from "@/lib/rate-limit";
import { getTenantByDomain } from "@/lib/tenant";
import { verifyTurnstileToken } from "@/lib/turnstile";

const requestSchema = quoteSchema.and(
  z.object({
    domain: z.string().trim().min(1).max(253),
    turnstileToken: z.string().max(2048).optional(),
  }),
);

function getArgentinaTimestamp(): { fecha: string; hora: string } {
  const now = new Date();
  const timeZone = "America/Argentina/Buenos_Aires";

  const fecha = new Intl.DateTimeFormat("es-AR", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(now);

  const horaRaw = new Intl.DateTimeFormat("es-AR", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);

  return { fecha, hora: `${horaRaw} hs` };
}

function generateSolicitudId(): string {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `GZ-${random}`;
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "El formato de la solicitud no es válido." },
      { status: 400 },
    );
  }

  const parsed = requestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      { ok: false, message: "Revisá los campos marcados antes de enviar.", fieldErrors },
      { status: 400 },
    );
  }

  const { domain, turnstileToken, ...data } = parsed.data;
  const tenant = await getTenantByDomain(domain);
  if (!tenant || !tenant.hasQuoter) {
    return NextResponse.json(
      { ok: false, message: "El cotizador no está habilitado para esta agencia." },
      { status: 404 },
    );
  }

  // Honeypot anti-spam
  if (data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, solicitudId: "AV-0000" });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (await isRateLimited(`cotizar:${tenant.id}:${ip}`, 6, 10 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, message: "Enviaste varias solicitudes seguidas. Esperá unos minutos." },
      { status: 429 },
    );
  }

  if (!(await verifyTurnstileToken(turnstileToken, ip))) {
    return NextResponse.json(
      { ok: false, message: "Completá la verificación de seguridad e intentá nuevamente." },
      { status: 400 },
    );
  }

  const targetTenant = await prisma.tenant.findUnique({
    where: { id: tenant.id },
    select: {
      quoterEmail: true,
      notifyEmail: true,
      users: { where: { role: "OWNER" }, select: { email: true } },
    },
  });

  const recipients = targetTenant?.quoterEmail
    ? [targetTenant.quoterEmail]
    : targetTenant?.notifyEmail
      ? [targetTenant.notifyEmail]
      : (targetTenant?.users.map((u) => u.email) ?? []);

  const solicitudId = generateSolicitudId();
  const { fecha, hora } = getArgentinaTimestamp();

  // Registrar primero la solicitud en la base para que aparezca en el panel aunque falle el envío de email.
  await prisma.quoteRequest.create({
    data: {
      tenantId: tenant.id,
      solicitudId,
      nombre: data.nombre,
      telefono: data.telefono || null,
      email: data.email || null,
      marca: data.marca,
      modelo: data.modelo,
      anio: Number(data.anio) || 0,
      km: Number(String(data.km).replace(/\D/g, "")) || 0,
      detalles: data.detalles || null,
    },
  });

  if (recipients.length > 0) {
    const arOffsetMs = 3 * 3_600_000;
    const nowAr = new Date(Date.now() - arOffsetMs);
    const startOfArDayUtc = new Date(
      Date.UTC(nowAr.getUTCFullYear(), nowAr.getUTCMonth(), nowAr.getUTCDate()) + arOffsetMs,
    );
    const maxDailyEmails = getMaxDailyQuoteEmails(tenant.plan);
    const todayQuotesCount = await prisma.quoteRequest.count({
      where: { tenantId: tenant.id, createdAt: { gte: startOfArDayUtc } },
    });

    if (todayQuotesCount <= maxDailyEmails) {
      const ctx = { agencyName: tenant.name, solicitudId, fecha, hora, data };
      const sent = await sendEmail({
        to: recipients,
        subject: `[${tenant.name}] Nueva cotización: ${data.marca} ${data.modelo} (${data.anio})`,
        html: buildQuoteEmailHtml(ctx),
        text: buildQuoteEmailText(ctx),
        category: "QUOTE",
      });
      if (!sent) {
        console.error("[cotizar] Falló el envío de email, pero la solicitud quedó guardada:", solicitudId);
      }
    } else {
      console.info(
        `[cotizar] Límite diario de ${maxDailyEmails} emails alcanzado para ${tenant.slug}; guardada solo en panel: ${solicitudId}`,
      );
    }
  }

  return NextResponse.json({ ok: true, solicitudId, fecha, hora });
}
