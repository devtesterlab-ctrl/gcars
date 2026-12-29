"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { signOut } from "@/auth";
import type { ActionResult } from "@/lib/action-result";
import { invalidateTenantCatalog } from "@/lib/cache";
import { prisma } from "@/lib/db";
import { isRateLimited } from "@/lib/rate-limit";
import { checkUserLimit } from "@/lib/plan-limits";
import {
  canCustomizeAbout,
  canCustomizeCardStyle,
  canCustomizeHero,
  canCustomizeHeroText,
  canCustomizeLogo,
  canCustomizeTheme,
} from "@/lib/plan-config";
import { addTeamMemberSchema } from "@/lib/validators/team";
import { brandingPrefix, deleteObjects, keyFromPublicUrl, publicUrlFor } from "@/lib/r2";
import { hasAllowedImageExtension } from "@/lib/validators/upload";
import { ForbiddenError, getAuthenticatedTenant, getOwnerTenant, UnauthorizedError } from "@/lib/session";
import { passwordChangeSchema, profileSchema, settingsSchema } from "@/lib/validators/settings";
import { firstErrors } from "@/lib/validators/vehicle";

const SESSION_EXPIRED = "Tu sesión expiró. Volvé a ingresar.";

function fail(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

async function authenticateOwner(): Promise<Awaited<ReturnType<typeof getOwnerTenant>> | { error: string }> {
  try {
    return await getOwnerTenant();
  } catch (error) {
    if (error instanceof UnauthorizedError) return { error: SESSION_EXPIRED };
    if (error instanceof ForbiddenError) return { error: error.message };
    throw error;
  }
}

function isValidBrandingKey(key: string | null, tenantId: string): key is string {
  return Boolean(
    key && key.startsWith(brandingPrefix(tenantId)) && hasAllowedImageExtension(key) && !key.includes(".."),
  );
}

/** Ajustes de la agencia (solo OWNER): identidad, contacto, marca y avisos. */
export async function updateTenantSettings(
  input: unknown,
): Promise<ActionResult<{ slug: string; logoUrl: string | null; catalogHeroUrl: string | null; quoterHeroUrl: string | null }>> {
  const ctx = await authenticateOwner();
  if ("error" in ctx) return fail(ctx.error);

  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Revisá los campos marcados.", fieldErrors: firstErrors(parsed.error) };
  }
  const data = parsed.data;
  const { tenant, tenantId } = ctx;

  // Anti-IDOR + validación por plan.
  let logoUrl: string | null | undefined;
  if (canCustomizeLogo(tenant.plan)) {
    if (data.logoAction === "replace") {
      if (!isValidBrandingKey(data.logoKey, tenantId)) return fail("El logo no es válido. Probá subiéndolo de nuevo.");
      logoUrl = publicUrlFor(data.logoKey);
    } else if (data.logoAction === "remove") {
      logoUrl = null;
    }
  }

  let catalogHeroUrl: string | null | undefined;
  let quoterHeroUrl: string | null | undefined;
  if (canCustomizeHero(tenant.plan)) {
    if (data.catalogHeroAction === "replace") {
      if (!isValidBrandingKey(data.catalogHeroKey, tenantId)) return fail("La imagen del hero de catálogo no es válida.");
      catalogHeroUrl = publicUrlFor(data.catalogHeroKey);
    } else if (data.catalogHeroAction === "remove") {
      catalogHeroUrl = null;
    }

    if (data.quoterHeroAction === "same_as_catalog") {
      quoterHeroUrl = catalogHeroUrl !== undefined ? catalogHeroUrl : tenant.catalogHeroUrl;
    } else if (data.quoterHeroAction === "replace") {
      if (!isValidBrandingKey(data.quoterHeroKey, tenantId)) return fail("La imagen del hero de cotizador no es válida.");
      quoterHeroUrl = publicUrlFor(data.quoterHeroKey);
    } else if (data.quoterHeroAction === "remove") {
      quoterHeroUrl = null;
    }
  }

  const themeUpdate = canCustomizeTheme(tenant.plan)
    ? {
        backgroundColor: data.backgroundColor ?? null,
        textColor: data.textColor ?? null,
      }
    : {};

  const cardStyleUpdate = canCustomizeCardStyle(tenant.plan)
    ? { cardStyle: data.cardStyle }
    : {};

  const heroTextUpdate = canCustomizeHeroText(tenant.plan)
    ? {
        catalogHeroTitle: data.catalogHeroTitle || null,
        quoterHeroTitle: data.quoterHeroTitle || null,
      }
    : {};

  const aboutUpdate = canCustomizeAbout(tenant.plan)
    ? {
        aboutText: data.aboutText || null,
        businessHours: data.businessHours || null,
      }
    : {};

  try {
    const updated = await prisma.tenant.update({
      where: { id: tenantId },
      data: {
        name: data.name,
        slug: data.slug,
        whatsappNumber: data.whatsappNumber,
        city: data.city,
        address: data.address || null,
        instagramHandle: data.instagramHandle || null,
        primaryColor: data.primaryColor,
        notifyNewLeads: data.notifyNewLeads,
        notifyEmail: data.notifyEmail || null,
        ...(logoUrl !== undefined ? { logoUrl } : {}),
        ...(catalogHeroUrl !== undefined ? { catalogHeroUrl } : {}),
        ...(quoterHeroUrl !== undefined ? { quoterHeroUrl } : {}),
        ...themeUpdate,
        ...cardStyleUpdate,
        ...heroTextUpdate,
        ...aboutUpdate,
      },
      select: { id: true, slug: true, customDomain: true, logoUrl: true, catalogHeroUrl: true, quoterHeroUrl: true },
    });

    const toDelete: string[] = [];
    if (logoUrl !== undefined && tenant.logoUrl && tenant.logoUrl !== updated.logoUrl) {
      const k = keyFromPublicUrl(tenant.logoUrl);
      if (k && k.startsWith(brandingPrefix(tenantId))) toDelete.push(k);
    }
    if (
      catalogHeroUrl !== undefined &&
      tenant.catalogHeroUrl &&
      tenant.catalogHeroUrl !== updated.catalogHeroUrl &&
      tenant.catalogHeroUrl !== updated.quoterHeroUrl
    ) {
      const k = keyFromPublicUrl(tenant.catalogHeroUrl);
      if (k && k.startsWith(brandingPrefix(tenantId))) toDelete.push(k);
    }
    if (
      quoterHeroUrl !== undefined &&
      tenant.quoterHeroUrl &&
      tenant.quoterHeroUrl !== updated.quoterHeroUrl &&
      tenant.quoterHeroUrl !== updated.catalogHeroUrl
    ) {
      const k = keyFromPublicUrl(tenant.quoterHeroUrl);
      if (k && k.startsWith(brandingPrefix(tenantId))) toDelete.push(k);
    }
    if (toDelete.length > 0) await deleteObjects(toDelete);

    invalidateTenantCatalog(updated, { slug: tenant.slug });
    revalidatePath("/dashboard", "layout");
    return {
      ok: true,
      data: {
        slug: updated.slug,
        logoUrl: updated.logoUrl,
        catalogHeroUrl: updated.catalogHeroUrl,
        quoterHeroUrl: updated.quoterHeroUrl,
      },
    };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, error: "Ese subdominio ya está en uso.", fieldErrors: { slug: "Ese subdominio ya está en uso." } };
    }
    console.error("[updateTenantSettings]", error);
    return fail("No pudimos guardar los ajustes. Probá de nuevo.");
  }
}

export async function updateProfile(input: unknown): Promise<ActionResult<null>> {
  let userId: string;
  try {
    ({
      user: { id: userId },
    } = await getAuthenticatedTenant());
  } catch (error) {
    if (error instanceof UnauthorizedError) return fail(SESSION_EXPIRED);
    throw error;
  }

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Revisá el nombre.", fieldErrors: firstErrors(parsed.error) };
  }

  await prisma.user.update({ where: { id: userId }, data: { name: parsed.data.name } });
  revalidatePath("/dashboard", "layout");
  return { ok: true, data: null };
}

/** Cambia la contraseña, cierra todas las sesiones abiertas y lleva al login. */
export async function changePassword(input: unknown): Promise<ActionResult<null>> {
  let userId: string;
  try {
    ({
      user: { id: userId },
    } = await getAuthenticatedTenant());
  } catch (error) {
    if (error instanceof UnauthorizedError) return fail(SESSION_EXPIRED);
    throw error;
  }

  if (await isRateLimited(`pw-change:${userId}`, 5, 15 * 60 * 1000)) {
    return fail("Demasiados intentos. Esperá unos minutos.");
  }

  const parsed = passwordChangeSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Revisá los campos marcados.", fieldErrors: firstErrors(parsed.error) };
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  if (!user || !(await bcrypt.compare(parsed.data.currentPassword, user.passwordHash))) {
    return { ok: false, error: "La contraseña actual no es correcta.", fieldErrors: { currentPassword: "No es correcta" } };
  }

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await bcrypt.hash(parsed.data.newPassword, 10), sessionVersion: { increment: 1 } },
  });

  await signOut({ redirectTo: "/login?notice=changed" });
  return { ok: true, data: null };
}

/** Da de alta un vendedor en la agencia (solo OWNER), respetando el tope del plan. */
export async function addTeamMember(input: unknown): Promise<ActionResult<null>> {
  const ctx = await authenticateOwner();
  if ("error" in ctx) return fail(ctx.error);

  const parsed = addTeamMemberSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Revisá los campos marcados.", fieldErrors: firstErrors(parsed.error) };
  }

  const limit = await checkUserLimit({ tenantId: ctx.tenantId, plan: ctx.tenant.plan });
  if (!limit.ok) return fail(limit.message);

  try {
    await prisma.user.create({
      data: {
        tenantId: ctx.tenantId,
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash: await bcrypt.hash(parsed.data.password, 10),
        role: "SELLER",
        emailVerifiedAt: new Date(),
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, error: "Ese email ya está registrado.", fieldErrors: { email: "Ese email ya está en uso." } };
    }
    console.error("[addTeamMember]", error);
    return fail("No pudimos agregar al vendedor. Probá de nuevo.");
  }

  revalidatePath("/dashboard/settings");
  return { ok: true, data: null };
}

/** Elimina un vendedor de la agencia (solo OWNER). Nunca puede borrar al dueño. */
export async function removeTeamMember(memberId: unknown): Promise<ActionResult<null>> {
  const ctx = await authenticateOwner();
  if ("error" in ctx) return fail(ctx.error);

  if (typeof memberId !== "string" || memberId.length < 10 || memberId.length > 40) {
    return fail("Usuario inválido.");
  }
  if (memberId === ctx.user.id) {
    return fail("No podés eliminarte a vos mismo.");
  }

  const deleted = await prisma.user.deleteMany({
    where: { id: memberId, tenantId: ctx.tenantId, role: "SELLER" },
  });
  if (deleted.count === 0) {
    return fail("No encontramos ese vendedor en tu agencia.");
  }

  revalidatePath("/dashboard/settings");
  return { ok: true, data: null };
}
