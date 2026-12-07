import { pricing } from '../config/pricing';

export type Tariff = 'hourly' | 'day';
export interface PriceInput { tariff: Tariff; hours: number; people: number }
export interface PricedMenuItem { unitPrice: number; quantity: number }

export function calculatePrice(
  { tariff, hours }: PriceInput,
  menuItems: readonly PricedMenuItem[] = [],
): number {
  const reservationPrice = tariff === 'hourly'
    ? Math.round(pricing.hourlyPerHour * hours)
    : pricing.dayFlatFee;
  return reservationPrice + menuItems.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
}