export interface DeliveryPricingConfig {
  restaurantName: string;
  restaurantLat: number;
  restaurantLng: number;
  ratePerKm: number;
  ratePerMinute: number;
  minFee: number;
  maxFee: number;
  freeDeliveryDistanceKm: number;
  averageSpeedKmh: number;
}

export const DEFAULT_DELIVERY_PRICING: DeliveryPricingConfig = {
  restaurantName: "Maqaayad Smart Kitchen (Maka Al-Mukarama)",
  restaurantLat: 2.0469,
  restaurantLng: 45.3182,
  ratePerKm: 0.5,
  ratePerMinute: 0.1,
  minFee: 1.0,
  maxFee: 15.0,
  freeDeliveryDistanceKm: 0.3,
  averageSpeedKmh: 20,
};

export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

export function estimateTravelMinutes(
  distanceKm: number,
  averageSpeedKmh: number
): number {
  if (distanceKm <= 0) return 0;
  const speed = averageSpeedKmh > 0 ? averageSpeedKmh : 20;
  return Math.max(3, Math.round((distanceKm / speed) * 60));
}

export function calculateDeliveryFee(
  distanceKm: number,
  estimatedMinutes: number,
  config: DeliveryPricingConfig
): number {
  if (distanceKm <= config.freeDeliveryDistanceKm) {
    return 0;
  }
  const rawFee =
    distanceKm * config.ratePerKm + estimatedMinutes * config.ratePerMinute;
  const clamped = Math.min(config.maxFee, Math.max(config.minFee, rawFee));
  return Number(clamped.toFixed(2));
}
