export const CAR_MODELS_BY_BRAND: Record<string, string[]> = {
  Volkswagen: [
    "Gol Trend",
    "Polo",
    "Virtus",
    "Golf",
    "Vento",
    "T-Cross",
    "Nivus",
    "Taos",
    "Amarok",
    "Suran",
    "Fox",
    "Up!",
  ],
  Toyota: ["Etios", "Yaris", "Corolla", "Corolla Cross", "Hilux", "SW4", "RAV4"],
  Ford: ["Ka", "Fiesta", "Focus", "EcoSport", "Territory", "Ranger", "Maverick", "Bronco Sport"],
  Chevrolet: ["Onix", "Prisma", "Cruze", "Tracker", "Spin", "S10", "Trailblazer"],
  Renault: ["Sandero", "Stepway", "Logan", "Kangoo", "Duster", "Oroch", "Alaskan", "Kwid", "Megane"],
  Peugeot: ["208", "207", "308", "408", "2008", "3008", "Partner"],
  Fiat: ["Cronos", "Argo", "Mobi", "Palio", "Siena", "Strada", "Toro", "Pulse", "Fiorino"],
  Citroën: ["C3", "C4 Cactus", "C4 Lounge", "Berlingo", "C5 Aircross"],
  Honda: ["Fit", "City", "Civic", "HR-V", "CR-V"],
  Nissan: ["March", "Versa", "Sentra", "Kicks", "Frontier"],
  Jeep: ["Renegade", "Compass", "Commander"],
  Hyundai: ["HB20", "i10", "Creta", "Tucson"],
  Kia: ["Rio", "Cerato", "Seltos", "Sportage"],
  "Mercedes-Benz": ["Clase A", "Clase C", "GLA", "GLC", "Sprinter"],
  BMW: ["Serie 1", "Serie 3", "X1", "X3"],
  Audi: ["A1", "A3", "A4", "Q3", "Q5"],
};

export const CAR_BRANDS = Object.keys(CAR_MODELS_BY_BRAND);

export function getModelSuggestions(brandInput: string): string[] {
  const normalized = brandInput.trim().toLowerCase();
  if (!normalized) {
    return ["Gol Trend", "Cronos", "208", "Corolla", "Onix", "Hilux", "Amarok", "Ranger"];
  }

  const matchedBrand = CAR_BRANDS.find(
    (brand) => brand.toLowerCase() === normalized || brand.toLowerCase().includes(normalized),
  );

  return matchedBrand ? CAR_MODELS_BY_BRAND[matchedBrand] : [];
}
