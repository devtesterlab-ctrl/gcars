import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuoterView } from "@/components/quoter/QuoterSection";
import { getTenantByDomain } from "@/lib/tenant";

type PageProps = { params: Promise<{ domain: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { domain } = await params;
  const tenant = await getTenantByDomain(domain);
  if (!tenant || !tenant.hasQuoter) return { title: "Cotizador no disponible" };

  return {
    title: "Cotizá tu auto",
    description: `Cotizá tu vehículo rápido y sin vueltas con ${tenant.name}.`,
  };
}

export default async function SiteQuoterPage({ params }: PageProps) {
  const { domain } = await params;
  const tenant = await getTenantByDomain(domain);
  if (!tenant || !tenant.hasQuoter) notFound();

  return (
    <main>
      <QuoterView domain={domain} agencyName={tenant.name} />
    </main>
  );
}
