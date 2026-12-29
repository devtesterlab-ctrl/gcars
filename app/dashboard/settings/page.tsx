import { PlanBanner } from "@/components/dashboard/PlanBanner";
import { AccountForm } from "@/components/settings/AccountForm";
import { InstagramIntegrationCard } from "@/components/settings/InstagramIntegrationCard";
import { SettingsForm } from "@/components/settings/SettingsForm";
import { TeamSection } from "@/components/settings/TeamSection";
import { prisma } from "@/lib/db";
import { canUseInstagram } from "@/lib/plan-config";
import { getPlanUsage } from "@/lib/plan-limits";
import { requireTenant } from "@/lib/session";

const IG_ERRORS: Record<string, string> = {
  forbidden: "Solo el dueño de la agencia puede conectar o desconectar integraciones.",
  denied: "Cancelaste la autorización en Meta.",
  invalid_state: "La sesión de autorización venció. Probá conectar de nuevo.",
  no_business_account:
    "No encontramos una cuenta de Instagram Business vinculada a tus Páginas de Facebook.",
  config: "Faltan configurar META_APP_ID, META_APP_SECRET o ENCRYPTION_KEY en el servidor.",
  oauth: "No pudimos completar la conexión con Meta. Probá de nuevo.",
};

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ ig_connected?: string; ig_error?: string; ig_detail?: string }>;
}) {
  const { tenant, user, db } = await requireTenant();
  const isOwner = user.role === "OWNER";

  const [usage, integration, members, params] = await Promise.all([
    getPlanUsage(db, tenant.id, tenant.plan),
    isOwner
      ? db.socialIntegration.findFirst({
          select: {
            instagramAccountId: true,
            instagramUsername: true,
            tokenExpiresAt: true,
          },
        })
      : Promise.resolve(null),
    prisma.user.findMany({
      where: { tenantId: tenant.id },
      orderBy: [{ role: "asc" }, { createdAt: "asc" }],
      select: { id: true, name: true, email: true, role: true },
    }),
    searchParams,
  ]);

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <h1>Ajustes</h1>

      <PlanBanner usage={usage} agencyName={tenant.name} />

      {isOwner ? (
        <>
          <SettingsForm
            rootDomain={process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000"}
            customDomain={tenant.customDomain}
            plan={tenant.plan}
            initial={{
              name: tenant.name,
              slug: tenant.slug,
              whatsappNumber: tenant.whatsappNumber ?? "",
              city: tenant.city ?? "",
              address: tenant.address ?? "",
              instagramHandle: tenant.instagramHandle ?? "",
              primaryColor: tenant.primaryColor,
              logoUrl: tenant.logoUrl,
              catalogHeroUrl: tenant.catalogHeroUrl,
              quoterHeroUrl: tenant.quoterHeroUrl,
              catalogHeroTitle: tenant.catalogHeroTitle ?? "",
              quoterHeroTitle: tenant.quoterHeroTitle ?? "",
              aboutText: tenant.aboutText ?? "",
              businessHours: tenant.businessHours ?? "",
              backgroundColor: tenant.backgroundColor ?? "",
              textColor: tenant.textColor ?? "",
              cardStyle: (tenant.cardStyle as "classic" | "minimal" | "glass") ?? "classic",
              notifyNewLeads: tenant.notifyNewLeads,
              notifyEmail: tenant.notifyEmail ?? "",
            }}
          />

          <div className="max-w-2xl">
            <InstagramIntegrationCard
              allowInstagram={canUseInstagram(tenant.plan)}
              connected={Boolean(integration?.instagramAccountId)}
              username={integration?.instagramUsername ?? null}
              accountId={integration?.instagramAccountId ?? null}
              expiresAt={integration?.tokenExpiresAt?.toISOString() ?? null}
              notice={params.ig_connected === "1" ? "connected" : null}
              errorMessage={
                params.ig_error
                  ? params.ig_detail
                    ? `${IG_ERRORS[params.ig_error] ?? IG_ERRORS.oauth} (${params.ig_detail})`
                    : (IG_ERRORS[params.ig_error] ?? IG_ERRORS.oauth)
                  : null
              }
            />
          </div>
        </>
      ) : (
        <p className="border border-neutral-200 p-4 rounded-2xl bg-white">
          Los ajustes de la agencia los edita el dueño. Acá podés cambiar tus datos y tu contraseña.
        </p>
      )}

      <div className="max-w-xl">
        <AccountForm name={user.name} email={user.email} />
      </div>

      <TeamSection
        members={members}
        maxUsers={usage.maxUsers}
        currentUserId={user.id}
        isOwner={isOwner}
      />
    </main>
  );
}
