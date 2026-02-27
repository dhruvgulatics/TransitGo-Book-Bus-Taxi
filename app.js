(function () {
  const page = document.body.dataset.page;

  setupTheme();
  setupCommon();

  if (page === 'home') initHome();
  if (page === 'bus-results') initBusResults();
  if (page === 'seat-selection') initSeatSelection();
  if (page === 'taxi-booking') initTaxiBooking();
  if (page === 'checkout') initCheckout();
  if (page === 'dashboard') initDashboard();
  if (page === 'login') initLogin();
  if (page === 'signup') initSignup();

  function setupTheme() {
    const html = document.documentElement;
    const saved = localStorage.getItem('theme') || 'light';
    html.setAttribute('data-theme', saved);
    const toggles = document.querySelectorAll('#themeToggle');
    toggles.forEach((btn) => btn.addEventListener('click', () => {
      const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      toast('Theme changed to ' + next);
    }));
  }

  function setupCommon() {
    const chat = document.getElementById('chatFab');
    if (chat) chat.addEventListener('click', () => toast('Support chat is currently offline (demo).'));

    const langToggle = document.getElementById('langToggle');
    if (langToggle) {
      const current = localStorage.getItem('lang') || 'en';
      langToggle.textContent = current.toUpperCase();
      applyLanguage(current);
      langToggle.addEventListener('click', () => {
        const next = (localStorage.getItem('lang') || 'en') === 'en' ? 'hi' : 'en';
        localStorage.setItem('lang', next);
        langToggle.textContent = next.toUpperCase();
        applyLanguage(next);
      });
    }
  }

  function applyLanguage(lang) {
    const dict = mockData.i18n[lang] || mockData.i18n.en;
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.dataset.i18n;
      if (dict[key]) node.textContent = dict[key];
    });
  }

  function initHome() {
    const routesWrap = document.getElementById('popularRoutes');
    mockData.routes.forEach((route) => {
      routesWrap.insertAdjacentHTML('beforeend', `
        <article class="card">
          <h3>${route.from} → ${route.to}</h3>
          <p>Starting from ₹${route.price}</p>
          <p>${route.duration}</p>
        </article>
      `);
    });

    const testiWrap = document.getElementById('testimonials');
    mockData.testimonials.forEach((item) => {
      testiWrap.insertAdjacentHTML('beforeend', `
        <article class="card"><h3>${item.name}</h3><p>${item.text}</p></article>
      `);
    });

    const tripButtons = document.querySelectorAll('.trip-btn');
    let trip = 'bus';
    tripButtons.forEach((btn) => btn.addEventListener('click', () => {
      tripButtons.forEach((x) => x.classList.remove('active'));
      btn.classList.add('active');
      trip = btn.dataset.trip;
    }));

    document.getElementById('searchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const from = document.getElementById('from').value.trim();
      const to = document.getElementById('to').value.trim();
      const departure = document.getElementById('departure').value;
      if (!from || !to || !departure) return toast('Please complete required search fields.');
      sessionStorage.setItem('search', JSON.stringify({ from, to, departure, trip }));
      window.location.href = trip === 'bus' ? 'bus-results.html' : 'taxi-booking.html';
    });
  }

  function initBusResults() {
    const list = document.getElementById('busList');
    const skeleton = document.getElementById('busSkeleton');
    const filters = document.getElementById('filters');
    const filterToggle = document.getElementById('filterToggle');
    if (filterToggle) filterToggle.addEventListener('click', () => filters.classList.toggle('show'));

    for (let i = 0; i < 4; i++) skeleton.insertAdjacentHTML('beforeend', '<div class="skeleton"></div>');

    setTimeout(() => {
      skeleton.innerHTML = '';
      renderBuses(mockData.buses);
    }, 900);

    const price = document.getElementById('priceRange');
    const priceValue = document.getElementById('priceValue');
    const depTime = document.getElementById('depTime');
    const rating = document.getElementById('rating');
    const typeChecks = [...filters.querySelectorAll('input[type="checkbox"]')];

    function applyFilter() {
      priceValue.textContent = '₹' + price.value;
      const selectedTypes = typeChecks.filter((c) => c.checked).map((c) => c.value);
      const filtered = mockData.buses.filter((bus) => {
        const byPrice = bus.price <= Number(price.value);
        const byType = selectedTypes.some((type) => bus.type.includes(type));
        const hour = Number(bus.departure.split(':')[0]);
        const byDep = depTime.value === 'all' || (depTime.value === 'morning' && hour < 12) || (depTime.value === 'afternoon' && hour >= 12 && hour < 18) || (depTime.value === 'night' && (hour >= 18 || hour < 5));
        const byRating = bus.rating >= Number(rating.value);
        return byPrice && byType && byDep && byRating;
      });
      renderBuses(filtered);
    }

    [price, depTime, rating, ...typeChecks].forEach((el) => el.addEventListener('input', applyFilter));

    function renderBuses(items) {
      list.innerHTML = '';
      if (!items.length) {
        list.innerHTML = '<article class="card">No buses match your filters.</article>';
        return;
      }
      items.forEach((bus) => {
        list.insertAdjacentHTML('beforeend', `
          <article class="card bus-card">
            <div><h3>${bus.operator}</h3><p>${bus.type}</p><span class="badge">⭐ ${bus.rating}</span></div>
            <div><strong>${bus.departure}</strong><p>Departure</p></div>
            <div><strong>${bus.arrival}</strong><p>Arrival</p></div>
            <div><strong>₹${bus.price}</strong><p>${bus.seats} seats left</p></div>
            <button class="btn btn-primary" data-bus='${JSON.stringify(bus)}'>View Seats</button>
          </article>
        `);
      });

      list.querySelectorAll('button[data-bus]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sessionStorage.setItem('selectedBus', btn.dataset.bus);
          window.location.href = 'seat-selection.html';
        });
      });
    }
  }

  function initSeatSelection() {
    const grid = document.getElementById('seatGrid');
    const selectedState = [];
    const seatPrice = 420;
    const booked = new Set(['A2', 'B4', 'C1', 'D3', 'E2']);
    const rows = ['A', 'B', 'C', 'D', 'E', 'F'];

    rows.forEach((row) => {
      for (let i = 1; i <= 4; i++) {
        const seatId = row + i;
        const btn = document.createElement('button');
        btn.className = 'seat-btn';
        btn.textContent = seatId;
        if (booked.has(seatId)) {
          btn.classList.add('booked');
          btn.disabled = true;
        }
        btn.addEventListener('click', () => {
          btn.classList.toggle('selected');
          const idx = selectedState.indexOf(seatId);
          if (idx >= 0) selectedState.splice(idx, 1);
          else selectedState.push(seatId);
          updateSummary();
        });
        grid.appendChild(btn);
      }
    });

    document.getElementById('continueCheckout').addEventListener('click', () => {
      if (!selectedState.length) return toast('Please select at least one seat.');
      sessionStorage.setItem('seatSelection', JSON.stringify({ seats: selectedState, seatPrice }));
      window.location.href = 'checkout.html';
    });

    function updateSummary() {
      const base = selectedState.length * seatPrice;
      const tax = Math.round(base * 0.08);
      document.getElementById('selectedSeats').textContent = selectedState.length ? selectedState.join(', ') : 'None';
      document.getElementById('baseFare').textContent = '₹' + base;
      document.getElementById('taxFare').textContent = '₹' + tax;
      document.getElementById('totalFare').textContent = '₹' + (base + tax);
    }
  }

  function initTaxiBooking() {
    const cards = document.getElementById('vehicleCards');
    const fare = document.getElementById('fareEstimate');
    let selected = null;

    mockData.taxiVehicles.forEach((vehicle) => {
      cards.insertAdjacentHTML('beforeend', `
        <article class="vehicle-card" data-id="${vehicle.id}" data-base="${vehicle.base}">
          <h3>${vehicle.name}</h3>
          <p>${vehicle.desc}</p>
          <strong>₹${vehicle.base}</strong>
        </article>
      `);
    });

    cards.querySelectorAll('.vehicle-card').forEach((card) => {
      card.addEventListener('click', () => {
        cards.querySelectorAll('.vehicle-card').forEach((c) => c.classList.remove('active'));
        card.classList.add('active');
        selected = { id: card.dataset.id, base: Number(card.dataset.base), name: card.querySelector('h3').textContent };
        const estimate = selected.base + 80;
        fare.textContent = '₹' + estimate;
      });
    });

    document.getElementById('bookTaxi').addEventListener('click', () => {
      const pickup = document.getElementById('pickup').value.trim();
      const drop = document.getElementById('drop').value.trim();
      if (!pickup || !drop || !selected) return toast('Please enter pickup/drop and select a vehicle.');
      sessionStorage.setItem('taxiBooking', JSON.stringify({ pickup, drop, vehicle: selected.name, total: selected.base + 80 }));
      window.location.href = 'checkout.html';
    });
  }

  function initCheckout() {
    const seatData = JSON.parse(sessionStorage.getItem('seatSelection') || 'null');
    const taxiData = JSON.parse(sessionStorage.getItem('taxiBooking') || 'null');
    const selectedBus = JSON.parse(sessionStorage.getItem('selectedBus') || 'null');

    const summaryType = document.getElementById('summaryType');
    const summaryRoute = document.getElementById('summaryRoute');
    const summarySeats = document.getElementById('summarySeats');
    const summaryTotal = document.getElementById('summaryTotal');

    let payload = { type: 'bus', route: '-', seats: '-', total: 0 };
    if (taxiData) {
      payload = { type: 'taxi', route: `${taxiData.pickup} → ${taxiData.drop}`, seats: taxiData.vehicle, total: taxiData.total };
    } else if (seatData && selectedBus) {
      const subtotal = seatData.seats.length * seatData.seatPrice;
      const total = subtotal + Math.round(subtotal * 0.08);
      payload = { type: 'bus', route: `${selectedBus.operator} (${selectedBus.departure}-${selectedBus.arrival})`, seats: seatData.seats.join(', '), total };
    }

    summaryType.textContent = 'Type: ' + payload.type.toUpperCase();
    summaryRoute.textContent = 'Route: ' + payload.route;
    summarySeats.textContent = 'Seats/Vehicle: ' + payload.seats;
    summaryTotal.textContent = 'Total: ₹' + payload.total;

    document.getElementById('checkoutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fullName = document.getElementById('fullName').value.trim();
      const age = Number(document.getElementById('age').value);
      const email = document.getElementById('email').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!fullName || !age || age < 1 || !emailOk || phone.length < 10) {
        return toast('Please enter valid passenger and contact details.');
      }
      const pay = document.querySelector('input[name="pay"]:checked').value;
      const now = new Date().toISOString().slice(0, 10);

      const saved = JSON.parse(localStorage.getItem('userBookings') || '[]');
      saved.push({
        id: 'BK' + Math.floor(Math.random() * 9000 + 1000),
        type: payload.type,
        route: payload.route,
        date: now,
        total: payload.total,
        seats: payload.seats,
        status: 'upcoming',
        payment: pay
      });
      localStorage.setItem('userBookings', JSON.stringify(saved));
      toast('Booking confirmed successfully!');
      setTimeout(() => window.location.href = 'dashboard.html', 900);
    });
  }

  function initDashboard() {
    const upcoming = document.getElementById('upcomingTrips');
    const past = document.getElementById('pastTrips');
    const tabButtons = document.querySelectorAll('.tab-btn');
    let current = 'bus';

    const userBookings = JSON.parse(localStorage.getItem('userBookings') || '[]');
    const allBookings = [...mockData.bookings, ...userBookings];

    tabButtons.forEach((btn) => btn.addEventListener('click', () => {
      tabButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      current = btn.dataset.tab;
      render();
    }));

    function cardTemplate(item) {
      return `
        <article class="card trip-card" data-id="${item.id}">
          <h4>${item.route}</h4>
          <p>ID: ${item.id} • ${item.date}</p>
          <p>Total: ₹${item.total}</p>
          <div class="trip-actions">
            <button class="btn btn-outline download-btn">Download ticket</button>
            ${item.status === 'upcoming' ? '<button class="btn btn-outline cancel-btn">Cancel</button>' : ''}
          </div>
        </article>
      `;
    }

    function render() {
      upcoming.innerHTML = '';
      past.innerHTML = '';
      const filtered = allBookings.filter((b) => b.type === current);
      filtered.filter((b) => b.status === 'upcoming').forEach((b) => upcoming.insertAdjacentHTML('beforeend', cardTemplate(b)));
      filtered.filter((b) => b.status === 'past').forEach((b) => past.insertAdjacentHTML('beforeend', cardTemplate(b)));
      if (!upcoming.innerHTML) upcoming.innerHTML = '<article class="card">No upcoming trips.</article>';
      if (!past.innerHTML) past.innerHTML = '<article class="card">No past trips.</article>';
      attachActions();
    }

    function attachActions() {
      document.querySelectorAll('.download-btn').forEach((btn) => btn.addEventListener('click', () => toast('Ticket download started (demo).')));
      document.querySelectorAll('.cancel-btn').forEach((btn) => btn.addEventListener('click', (e) => {
        const card = e.target.closest('.trip-card');
        const id = card.dataset.id;
        const saved = JSON.parse(localStorage.getItem('userBookings') || '[]');
        const updated = saved.map((b) => b.id === id ? { ...b, status: 'past' } : b);
        localStorage.setItem('userBookings', JSON.stringify(updated));
        toast('Booking canceled.');
        setTimeout(() => location.reload(), 400);
      }));
    }

    render();
  }

  function initLogin() {
    const form = document.getElementById('loginForm');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value.trim();
      if (!email || password.length < 6) return toast('Enter valid login credentials.');
      localStorage.setItem('isLoggedIn', 'true');
      toast('Login successful!');
      setTimeout(() => window.location.href = 'index.html', 700);
    });
  }

  function initSignup() {
    const form = document.getElementById('signupForm');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('signupName').value.trim();
      const email = document.getElementById('signupEmail').value.trim();
      const password = document.getElementById('signupPassword').value.trim();
      if (!name || !email || password.length < 6) return toast('Please fill all fields correctly.');
      localStorage.setItem('isLoggedIn', 'true');
      toast('Account created successfully!');
      setTimeout(() => window.location.href = 'index.html', 700);
    });
  }

  function toast(message) {
    const wrap = document.getElementById('toastContainer');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }
})();