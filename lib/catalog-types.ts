import type { CurrencyValue, FuelValue, TransmissionValue } from "@/lib/validators/vehicle";

export interface PublicVehicle {
  id: string;
  brand: string;
  model: string;
  version: string | null;
  year: number;
  mileage: number;
  price: number;
  currency: CurrencyValue;
  transmission: TransmissionValue | null;
  fuelType: FuelValue | null;
  status: "AVAILABLE" | "RESERVED";
  isFeatured: boolean;
  isNew: boolean;
  promoBadge: string | null;
  coverUrl: string | null;
}

export interface PublicVehicleDetail {
  id: string;
  brand: string;
  model: string;
  version: string | null;
  year: number;
  mileage: number;
  price: number;
  currency: CurrencyValue;
  transmission: TransmissionValue | null;
  fuelType: FuelValue | null;
  color: string | null;
  description: string | null;
  features: string[];
  promoBadge: string | null;
  status: "AVAILABLE" | "RESERVED";
  videoUrl: string | null;
  images: { id: string; url: string }[];
}
