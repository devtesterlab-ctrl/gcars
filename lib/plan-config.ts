export type PlanValue = "STARTER" | "PLUS" | "PRO";

export const STARTER_TRIAL_DAYS = 5;

export interface PlanLimits {
  label: string;
  maxActiveVehicles: number;
  maxUsers: number;
  customDomain: boolean;
  canCustomizeLogo: boolean;
  canCustomizeHero: boolean;
  canCustomizeTheme: boolean;
  canCustomizeCardStyle: boolean;
  canCustomizeHeroText: boolean;
}

/** Única fuente de verdad de los límites. Para cambiar un plan se edita solo esta tabla. */
export const PLAN_LIMITS: Record<PlanValue, PlanLimits> = {
  STARTER: {
    label: "Starter",
    maxActiveVehicles: 10,
    maxUsers: 1,
    customDomain: false,
    canCustomizeLogo: false,
    canCustomizeHero: false,
    canCustomizeTheme: false,
    canCustomizeCardStyle: false,
    canCustomizeHeroText: false,
  },
  PLUS: {
    label: "Plus",
    maxActiveVehicles: 20,
    maxUsers: 2,
    customDomain: false,
    canCustomizeLogo: true,
    canCustomizeHero: true,
    canCustomizeTheme: false,
    canCustomizeCardStyle: false,
    canCustomizeHeroText: false,
  },
  PRO: {
    label: "Pro",
    maxActiveVehicles: 45,
    maxUsers: 5,
    customDomain: true,
    canCustomizeLogo: true,
    canCustomizeHero: true,
    canCustomizeTheme: true,
    canCustomizeCardStyle: true,
    canCustomizeHeroText: true,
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
