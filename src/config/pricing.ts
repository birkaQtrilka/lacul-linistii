export const pricing = {
  currencyLabel: 'lei',
  hourlyPerPerson: 150,   // price per person per hour
  dayPerPerson: 180,     // one-time price per person for the whole day
  kidFactor: 0.5,        // children pay half
  minHours: 2,
  maxHours: 12,
  maxGuests: 16,
  // Largest matching discount is applied
  discounts: [{ minGuests: 15, percent: 5 }],
  // Form is pre-filled with these
  defaults: { tariff: 'hourly' as 'hourly' | 'day', hours: 4, adults: 10, kids: 2 },
};