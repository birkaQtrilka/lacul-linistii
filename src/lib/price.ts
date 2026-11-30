import { pricing } from '../config/pricing';

export type Tariff = 'hourly' | 'day';
export interface PriceInput { tariff: Tariff; hours: number; adults: number; kids: number }

export function calculatePrice({ tariff, hours, adults, kids }: PriceInput): number {
  const perPerson = tariff === 'day' ? pricing.dayPerPerson : pricing.hourlyPerPerson * hours;
  let total = perPerson * (adults + kids * pricing.kidFactor);
  const guests = adults + kids;
  const discount = pricing.discounts
    .filter((d) => guests >= d.minGuests)
    .sort((a, b) => b.percent - a.percent)[0];
  if (discount) total *= 1 - discount.percent / 100;
  return Math.round(total);
}