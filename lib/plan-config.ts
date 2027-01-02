export type PlanValue = "STARTER" | "PLUS" | "PRO";

export const STARTER_TRIAL_DAYS = 5;

export interface PlanLimits {
  label: string;
  maxActiveVehicles: number;
  maxUsers: number;
  maxDailyQuoteEmails: number;
  maxImagesPerVehicle: number;
  canUploadVehicleVideo: boolean;
  maxFeaturedVehicles: number | null;
  canUseInstagram: boolean;
  canExportQuotes: boolean;
  canDownloadQr: boolean;
  isWhiteLabel: boolean;
  customDomain: boolean;
  canCustomizeLogo: boolean;
  canCustomizeHero: boolean;
  canCustomizeTheme: boolean;
  canCustomizeCardStyle: boolean;
  canCustomizeHeroText: boolean;
  canCustomizeAbout: boolean;
  canUsePromoBadge: boolean;
  hasFooterMap: boolean;
}

/** Única fuente de verdad de los límites. Para cambiar un plan se edita solo esta tabla. */
export const PLAN_LIMITS: Record<PlanValue, PlanLimits> = {
  STARTER: {
    label: "Starter",
    maxActiveVehicles: 6,
    maxUsers: 1,
    maxDailyQuoteEmails: 1,
    maxImagesPerVehicle: 2,
    canUploadVehicleVideo: false,
    maxFeaturedVehicles: 0,
    canUseInstagram: false,
    canExportQuotes: false,
    canDownloadQr: false,
    isWhiteLabel: false,
    customDomain: false,
    canCustomizeLogo: false,
    canCustomizeHero: false,
    canCustomizeTheme: false,
    canCustomizeCardStyle: false,
    canCustomizeHeroText: false,
    canCustomizeAbout: false,
    canUsePromoBadge: false,
    hasFooterMap: false,
  },
  PLUS: {
    label: "Plus",
    maxActiveVehicles: 20,
    maxUsers: 2,
    maxDailyQuoteEmails: 5,
    maxImagesPerVehicle: 5,
    canUploadVehicleVideo: false,
    maxFeaturedVehicles: 5,
    canUseInstagram: false,
    canExportQuotes: true,
    canDownloadQr: true,
    isWhiteLabel: false,
    customDomain: false,
    canCustomizeLogo: true,
    canCustomizeHero: true,
    canCustomizeTheme: false,
    canCustomizeCardStyle: false,
    canCustomizeHeroText: false,
    canCustomizeAbout: false,
    canUsePromoBadge: true,
    hasFooterMap: false,
  },
  PRO: {
    label: "Pro",
    maxActiveVehicles: 45,
    maxUsers: 5,
    maxDailyQuoteEmails: 20,
    maxImagesPerVehicle: 10,
    canUploadVehicleVideo: true,
    maxFeaturedVehicles: null,
    canUseInstagram: true,
    canExportQuotes: true,
    canDownloadQr: true,
    isWhiteLabel: true,
    customDomain: true,
    canCustomizeLogo: true,
    canCustomizeHero: true,
    canCustomizeTheme: true,
    canCustomizeCardStyle: true,
    canCustomizeHeroText: true,
    canCustomizeAbout: true,
    canUsePromoBadge: true,
    hasFooterMap: true,
  },
};

/** Un vehículo "activo" es el que cuenta contra el límite del plan. */
export const ACTIVE_VEHICLE_STATUSES = ["AVAILABLE", "RESERVED"] as const;

export const NEXT_PLAN: Record<PlanValue, PlanValue | null> = {
  STARTER: "PLUS",
  PLUS: "PRO",
  PRO: null,
};

export const CUSTOM_DOMAIN_PLANS: PlanValue[] = (Object.keys(PLAN_LIMITS) as PlanValue[]).filter(
  (plan) => PLAN_LIMITS[plan].customDomain,
);

export function canUseCustomDomain(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.customDomain ?? false;
}

export function canCustomizeLogo(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.canCustomizeLogo ?? false;
}

export function canCustomizeHero(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.canCustomizeHero ?? false;
}

export function canCustomizeTheme(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.canCustomizeTheme ?? false;
}

export function canCustomizeCardStyle(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.canCustomizeCardStyle ?? false;
}

export function canCustomizeHeroText(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.canCustomizeHeroText ?? false;
}

export function getMaxDailyQuoteEmails(plan: PlanValue): number {
  return PLAN_LIMITS[plan]?.maxDailyQuoteEmails ?? PLAN_LIMITS.STARTER.maxDailyQuoteEmails;
}

/** Inicio del día actual en hora Argentina (UTC-3) expresado en UTC para consultas Prisma. */
export function getStartOfArgentinaDayUtc(nowMs = Date.now()): Date {
  const arOffsetMs = 3 * 3_600_000;
  const nowAr = new Date(nowMs - arOffsetMs);
  return new Date(Date.UTC(nowAr.getUTCFullYear(), nowAr.getUTCMonth(), nowAr.getUTCDate()) + arOffsetMs);
}

export function getMaxImagesPerVehicle(plan: PlanValue): number {
  return PLAN_LIMITS[plan]?.maxImagesPerVehicle ?? PLAN_LIMITS.STARTER.maxImagesPerVehicle;
}

export function canUploadVehicleVideo(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.canUploadVehicleVideo ?? false;
}

export function getMaxFeaturedVehicles(plan: PlanValue): number | null {
  return PLAN_LIMITS[plan]?.maxFeaturedVehicles ?? null;
}

export function canUseInstagram(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.canUseInstagram ?? false;
}

export function canExportQuotes(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.canExportQuotes ?? false;
}

export function canDownloadQr(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.canDownloadQr ?? false;
}

export function isWhiteLabel(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.isWhiteLabel ?? false;
}

export function canCustomizeAbout(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.canCustomizeAbout ?? false;
}

export function canUsePromoBadge(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.canUsePromoBadge ?? false;
}

export function hasFooterMap(plan: PlanValue): boolean {
  return PLAN_LIMITS[plan]?.hasFooterMap ?? false;
}

export function isTrialExpired(plan: PlanValue, trialEndsAt: Date | string | null | undefined): boolean {
  if (plan !== "STARTER" || !trialEndsAt) return false;
  const end = typeof trialEndsAt === "string" ? new Date(trialEndsAt) : trialEndsAt;
  return Number.isFinite(end.getTime()) && end.getTime() <= Date.now();
}

export function getTrialDaysRemaining(trialEndsAt: Date | string | null | undefined): number | null {
  if (!trialEndsAt) return null;
  const end = typeof trialEndsAt === "string" ? new Date(trialEndsAt) : trialEndsAt;
  if (!Number.isFinite(end.getTime())) return null;
  const diff = end.getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86_400_000));
}

export function isActiveStatus(status: string): boolean {
  return (ACTIVE_VEHICLE_STATUSES as readonly string[]).includes(status);
}

export interface PlanUsage {
  plan: PlanValue;
  label: string;
  activeVehicles: number;
  maxActiveVehicles: number;
  users: number;
  maxUsers: number;
  atVehicleLimit: boolean;
  nearVehicleLimit: boolean;
  nextPlan: PlanValue | null;
}
