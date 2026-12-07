export const pricing = {
  currencyLabel: 'lei',
  hourlyPerHour: 150,
  dayFlatFee: 1700,
  minHours: 2,
  maxHours: 12,
  maxGuests: 16,
  // Form is pre-filled with these
  defaults: { tariff: 'hourly' as 'hourly' | 'day', hours: 4, people: 12 },
};