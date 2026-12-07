import { pricing } from '../config/pricing';

export type Tariff = 'hourly' | 'day';
export interface PriceInput { tariff: Tariff; hours: number; people: number }

export function calculatePrice({ tariff, hours, people }: PriceInput): number {
  return tariff === 'hourly'
    ? Math.round(pricing.hourlyPerHour * hours)
    : pricing.dayFlatFee;
}