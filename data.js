const mockData = {
  routes: [
    { from: 'Delhi', to: 'Jaipur', price: 599, duration: '5h 30m' },
    { from: 'Bangalore', to: 'Chennai', price: 749, duration: '6h 10m' },
    { from: 'Mumbai', to: 'Pune', price: 399, duration: '3h 40m' }
  ],
  testimonials: [
    { name: 'Aarav', text: 'Clean UI and super-fast booking flow.' },
    { name: 'Mira', text: 'Seat selection and pricing are crystal clear.' },
    { name: 'Rohit', text: 'Taxi fare estimate felt very accurate.' }
  ],
  buses: [
    { id: 'B101', operator: 'ExpressLine', type: 'AC Sleeper', departure: '06:30', arrival: '12:00', duration: '5h 30m', seats: 12, price: 799, rating: 4.3 },
    { id: 'B102', operator: 'CityRide', type: 'Non-AC Seater', departure: '14:00', arrival: '20:30', duration: '6h 30m', seats: 21, price: 520, rating: 3.9 },
    { id: 'B103', operator: 'NightCruise', type: 'AC Seater', departure: '21:30', arrival: '04:30', duration: '7h 0m', seats: 8, price: 980, rating: 4.7 },
    { id: 'B104', operator: 'RoyalBus', type: 'Sleeper', departure: '10:00', arrival: '17:00', duration: '7h 0m', seats: 15, price: 690, rating: 4.1 }
  ],
  taxiVehicles: [
    { id: 'economy', name: 'Economy', desc: 'Affordable city rides', base: 220 },
    { id: 'sedan', name: 'Sedan', desc: 'Comfort with extra space', base: 360 },
    { id: 'suv', name: 'SUV', desc: 'Best for families', base: 520 },
    { id: 'luxury', name: 'Luxury', desc: 'Premium experience', base: 900 }
  ],
  bookings: [
    { id: 'T1001', type: 'bus', route: 'Delhi → Jaipur', date: '2026-03-08', total: 1598, seats: 'A1, A2', status: 'upcoming' },
    { id: 'T1002', type: 'taxi', route: 'Airport → Downtown', date: '2026-02-10', total: 640, seats: '-', status: 'past' }
  ],
  i18n: {
    en: {
      heroTitle: 'Your premium ride, every time.',
      heroDesc: 'Book intercity buses and city taxis in seconds with real-time availability and smooth checkout.'
    },
    hi: {
      heroTitle: 'हर सफर प्रीमियम, हर बार।',
      heroDesc: 'रियल-टाइम उपलब्धता के साथ बस और टैक्सी कुछ सेकंड में बुक करें।'
    }
  }
};