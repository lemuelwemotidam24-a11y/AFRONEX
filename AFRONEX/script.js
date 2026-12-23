const DB_KEY = 'afronex_state_v4';

const defaultState = {
  commissionRate: 5,
  currentUser: null,
  cart: [],
  users: [
    { id: 'u-admin', name: 'Platform Owner', email: 'admin@afronex.africa', pass: 'admin123', role: 'admin', business: 'Afronex HQ', country: 'Ghana', approved: true },
    { id: 'u-buyer', name: 'Kwame Mensah', email: 'buyer@afronex.africa', pass: 'buyer123', role: 'buyer', business: '', country: 'Ghana', approved: true },
    { id: 'u-vendor', name: 'Ama Osei', email: 'vendor@afronex.africa', pass: 'vendor123', role: 'vendor', business: 'Makola Heritage Crafts', country: 'Ghana', approved: true },
    { id: 'u-auto', name: 'Tunde Adeyemi', email: 'auto@afronex.africa', pass: 'auto123', role: 'vendor', business: 'Lagos & Accra Auto, Moto & Homes', country: 'Nigeria', approved: true },
    { id: 'u-company', name: 'Kofi Boateng', email: 'company@afronex.africa', pass: 'company123', role: 'company', business: 'GoldCoast Builders & Plumbing Ltd', country: 'Ghana', approved: true }
  ],
  listings: [
    { id: 'l-1', ownerId: 'u-vendor', ownerName: 'Makola Heritage Crafts', type: 'product', name: 'Handwoven Kente & Textiles', category: 'Fashion', currency: 'GHS', price: null, stock: 1, country: 'Ghana', area: 'Accra', desc: 'Traditional woven fabrics found across West African markets.' },
    { id: 'l-2', ownerId: 'u-vendor', ownerName: 'Makola Heritage Crafts', type: 'product', name: 'Raw Shea Butter & Cocoa Products', category: 'Agriculture & Beauty', currency: 'USD', price: null, stock: 1, country: 'Ghana', area: 'Tamale', desc: 'Unrefined agricultural and skincare goods sourced across Africa.' },
    { id: 'l-3', ownerId: 'u-auto', ownerName: 'Lagos & Accra Auto, Moto & Homes', type: 'vehicle', name: 'Toyota Corolla Saloon (Clean Duty)', category: 'Cars', currency: 'USD', price: null, stock: 2, country: 'Ghana', area: 'Tema & Accra', desc: 'Fuel-efficient sedan ready for city or intercity transport.' },
    { id: 'l-4', ownerId: 'u-auto', ownerName: 'Lagos & Accra Auto, Moto & Homes', type: 'vehicle', name: 'Dispatch & Commuter Motorbikes', category: 'Motorbikes', currency: 'GHS', price: null, stock: 5, country: 'Nigeria', area: 'Lagos', desc: 'Durable motorcycles for delivery riders, errands, and daily commuting.' },
    { id: 'l-5', ownerId: 'u-auto', ownerName: 'Lagos & Accra Auto, Moto & Homes', type: 'property', name: '3-Bedroom Detached House (Sale / Rent)', category: 'Houses', currency: 'USD', price: null, stock: 1, country: 'Ghana', area: 'East Legon, Accra', desc: 'Gated residential house with compound, water tank, and backup power readiness.' },
    { id: 'l-6', ownerId: 'u-company', ownerName: 'GoldCoast Builders & Plumbing Ltd', type: 'service', name: 'Plumbing, Borehole & Pipework', category: 'Plumbing', currency: 'GHS', price: null, stock: 99, country: 'Ghana', area: 'Accra & Kumasi', desc: 'Leak repairs, tank installations, drainage, and full residential/commercial plumbing.' },
    { id: 'l-7', ownerId: 'u-company', ownerName: 'GoldCoast Builders & Plumbing Ltd', type: 'service', name: 'Building & Civil Construction', category: 'Construction', currency: 'USD', price: null, stock: 99, country: 'Kenya', area: 'Nairobi & Pan-African', desc: 'Site inspection, quotes, foundations, and structural contracting.' }
  ],
  orders: [],
  bookings: [],
  history: [
    { time: new Date().toLocaleString(), actor: 'System', action: 'Afronex v4 multi-vendor platform initialized.' }
  ]
};

let state = loadState();
let marketFilter = 'ALL';

function loadState() {
  try {
    const saved = localStorage.getItem(DB_KEY);
    if (!saved) return JSON.parse(JSON.stringify(defaultState));
    const parsed = JSON.parse(saved);
    return { ...JSON.parse(JSON.stringify(defaultState)), ...parsed };
  } catch (err) {
    console.warn('Resetting Afronex local state:', err);
    return JSON.parse(JSON.stringify(defaultState));
  }
}

function saveState() {
  localStorage.setItem(DB_KEY, JSON.stringify(state));
}

function resetDemoState() {
  localStorage.removeItem(DB_KEY);
  state = JSON.parse(JSON.stringify(defaultState));
  saveState();
  updateNav();
  renderMarketplace();
  renderBusinessDirectory();
  toast('Demo data reset to v4.');
}

function logHistory(actor, action) {
  state.history.unshift({ time: new Date().toLocaleString(), actor, action });
  saveState();
}

function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window.__afronexToastTimer);
  window.__afronexToastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
}

function formatPrice(currency, price) {
  if (price === null || price === undefined || price === '' || Number.isNaN(Number(price)) || Number(price) <= 0) {
    return 'Price set by vendor';
  }
  const code = currency === 'GHS' ? 'GHS' : 'USD';
  const symbol = code === 'GHS' ? '₵' : '$';
  return `${symbol}${Number(price).toFixed(2)} ${code}`;
}

function showView(name) {
  const protectedViews = { buyer: 'buyer', vendor: 'vendor', company: 'company', admin: 'admin' };
  if (protectedViews[name] && !state.currentUser) {
    return openAuthModal('login');
  }

  ['market', 'businesses', 'buyer', 'vendor', 'company', 'admin'].forEach(v => {
    const el = document.getElementById(`view-${v}`);
    if (el) el.classList.toggle('hidden', v !== name);
  });

  if (name === 'market') renderMarketplace();
  if (name === 'businesses') renderBusinessDirectory();
  if (name === 'buyer') renderBuyerDashboard();
  if (name === 'vendor') renderVendorDashboard();
  if (name === 'company') renderCompanyDashboard();
  if (name === 'admin') renderAdminDashboard();
}

function updateNav() {
  const area = document.getElementById('authNavArea');
  const countEl = document.getElementById('cartCount');
  if (countEl) {
    countEl.textContent = state.cart.reduce((sum, item) => sum + Number(item.qty || 1), 0);
  }

  if (!state.currentUser) {
    area.innerHTML = `<button class="btn btn-primary" onclick="openAuthModal('login')">Login / Sign Up</button>`;
  } else {
    const u = state.currentUser;
    const dashView = u.role === 'admin' ? 'admin' : u.role === 'vendor' ? 'vendor' : u.role === 'company' ? 'company' : 'buyer';
    const dashLabel = u.role === 'admin' ? 'Admin Panel' : u.role === 'vendor' ? 'Vendor Dashboard' : u.role === 'company' ? 'Company Dashboard' : 'My History';
    const firstName = escapeHTML((u.name || 'User').split(' ')[0]);
    area.innerHTML = `
      <button class="btn btn-primary" onclick="showView('${dashView}')">${dashLabel}</button>
      <button class="btn btn-outline btn-sm" onclick="logout()">Sign Out (${firstName})</button>
    `;
  }
}

function setMarketFilter(type) {
  marketFilter = type;
  ['all', 'product', 'vehicle', 'property', 'service'].forEach(t => {
    const tab = document.getElementById(`tab-${t}`);
    if (tab) tab.classList.remove('active');
  });
  const activeTab = document.getElementById(type === 'ALL' ? 'tab-all' : `tab-${type}`);
  if (activeTab) activeTab.classList.add('active');
  renderMarketplace();
}

function renderMarketplace() {
  const q = (document.getElementById('searchInput')?.value || '').trim().toLowerCase();
  const country = document.getElementById('countryFilter')?.value || 'ALL';
  const grid = document.getElementById('marketGrid');

  const items = state.listings.filter(l => {
    const owner = state.users.find(u => u.id === l.ownerId);
    if (owner && !owner.approved) return false;
    const matchType = marketFilter === 'ALL' || l.type === marketFilter;
    const matchCountry = country === 'ALL' || l.country === country;
    const matchQ = !q ||
      (l.name || '').toLowerCase().includes(q) ||
      (l.category || '').toLowerCase().includes(q) ||
      (l.ownerName || '').toLowerCase().includes(q) ||
      (l.country || '').toLowerCase().includes(q) ||
      (l.desc || '').toLowerCase().includes(q);
    return matchType && matchCountry && matchQ;
  });

  if (!items.length) {
    grid.innerHTML = `<div class="panel full-span" style="text-align:center;">No matching listings found.</div>`;
    return;
  }

  grid.innerHTML = items.map(item => {
    const hasPrice = item.price !== null && item.price !== undefined && !Number.isNaN(Number(item.price)) && Number(item.price) > 0;
    const badgeText = item.type === 'service'
      ? 'Bookable Service'
      : item.type === 'vehicle'
        ? 'Car / Motorbike'
        : item.type === 'property'
          ? 'House / Real Estate'
          : 'African Market Product';
    const priceLabel = item.type === 'service'
      ? 'Bookable Service'
      : formatPrice(item.currency || 'USD', item.price);

    return `
      <div class="card">
        <span class="card-badge ${item.type === 'service' ? 'service' : ''}">${badgeText}</span>
        <h3>${escapeHTML(item.name)}</h3>
        <p class="meta">By <b>${escapeHTML(item.ownerName)}</b> • ${escapeHTML(item.country)}${item.area ? ' (' + escapeHTML(item.area) + ')' : ''}</p>
        <p style="font-size:0.9rem;flex:1;">${escapeHTML(item.desc)}</p>
        <div class="flex-between" style="margin-top:8px;">
          <span class="price ${hasPrice ? '' : 'quote'}">${escapeHTML(priceLabel)}</span>
          ${item.type === 'service'
            ? `<button class="btn btn-accent btn-sm" onclick="openBooking('${item.id}')">Book Now</button>`
            : `<button class="btn btn-primary btn-sm" onclick="addToCart('${item.id}')">Add to Cart</button>`
          }
        </div>
      </div>
    `;
  }).join('');
}

function renderBusinessDirectory() {
  const grid = document.getElementById('businessDirectoryGrid');
  const businesses = state.users.filter(u => u.role === 'vendor' || u.role === 'company');

  if (!businesses.length) {
    grid.innerHTML = `<div class="panel full-span" style="text-align:center;">No businesses registered yet.</div>`;
    return;
  }

  grid.innerHTML = businesses.map(biz => {
    const count = state.listings.filter(l => l.ownerId === biz.id).length;
    const roleLabel = biz.role === 'company' ? 'Service Company' : 'Shop, Auto/Moto & Property Vendor';
    return `
      <div class="card">
        <span class="card-badge ${biz.approved ? 'approved' : 'pending'}">${biz.approved ? 'Approved' : 'Pending Approval'}</span>
        <h3>${escapeHTML(biz.business || biz.name)}</h3>
        <p class="meta">${roleLabel} • <b>${escapeHTML(biz.country)}</b></p>
        <p style="font-size:0.9rem;flex:1;">Active listings on Afronex: <b>${count}</b></p>
        <button class="btn btn-outline btn-sm" onclick="filterByBusiness('${escapeHTML(biz.business || biz.name)}')">View Listings</button>
      </div>
    `;
  }).join('');
}

function filterByBusiness(name) {
  showView('market');
  setMarketFilter('ALL');
  const input = document.getElementById('searchInput');
  if (input) input.value = name;
  renderMarketplace();
}

function openAuthModal(tab) {
  document.getElementById('authModal').classList.remove('hidden');
  switchAuthTab(tab);
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function switchAuthTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('authTabLogin').classList.toggle('active', isLogin);
  document.getElementById('authTabRegister').classList.toggle('active', !isLogin);
  document.getElementById('loginForm').classList.toggle('hidden', !isLogin);
  document.getElementById('registerForm').classList.toggle('hidden', isLogin);
  document.getElementById('authTitle').textContent = isLogin ? 'Login to Afronex' : 'Register Business on Afronex';
}

function toggleBusinessField() {
  const role = document.getElementById('regRole').value;
  document.getElementById('businessNameWrap').classList.toggle('hidden', role === 'buyer');
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass = document.getElementById('loginPass').value;
  const user = state.users.find(u => u.email.toLowerCase() === email && u.pass === pass);
  if (!user) return toast('Invalid email or password.');

  state.currentUser = user;
  saveState();
  logHistory(user.name, `Logged in as ${user.role}`);
  closeModal('authModal');
  updateNav();
  showView(user.role === 'admin' ? 'admin' : user.role === 'vendor' ? 'vendor' : user.role === 'company' ? 'company' : 'market');
  toast(`Welcome back, ${user.name}!`);
}

function handleRegister(e) {
  e.preventDefault();
  const role = document.getElementById('regRole').value;
  const name = document.getElementById('regName').value.trim();
  const business = document.getElementById('regBusiness').value.trim() || name;
  const country = document.getElementById('regCountry').value;
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const pass = document.getElementById('regPass').value;

  if (state.users.some(u => u.email.toLowerCase() === email)) {
    return toast('An account with this email already exists.');
  }

  const newUser = {
    id: 'u-' + Date.now(),
    name,
    email,
    pass,
    role,
    business: role === 'buyer' ? '' : business,
    country,
    approved: role === 'buyer'
  };

  state.users.push(newUser);
  state.currentUser = newUser;
  saveState();
  logHistory(name, `Registered new ${role} account (${business || name}) in ${country}`);
  closeModal('authModal');
  updateNav();
  showView(role === 'vendor' ? 'vendor' : role === 'company' ? 'company' : 'market');
  toast(role === 'buyer' ? 'Account created!' : 'Business registered! Pending Admin approval to appear publicly.');
}

function logout() {
  const actor = state.currentUser ? state.currentUser.name : 'User';
  logHistory(actor, 'Signed out of Afronex');
  state.currentUser = null;
  saveState();
  updateNav();
  showView('market');
  toast('Signed out.');
}

function addToCart(id) {
  const existing = state.cart.find(c => c.id === id);
  if (existing) existing.qty += 1;
  else state.cart.push({ id, qty: 1 });
  saveState();
  updateNav();
  toast('Added to cart.');
}

function openCart() {
  const box = document.getElementById('cartItems');
  if (!state.cart.length) {
    box.innerHTML = `<p class="meta">Your cart is empty.</p>`;
  } else {
    box.innerHTML = state.cart.map(c => {
      const l = state.listings.find(x => x.id === c.id);
      if (!l) return '';
      const priceText = formatPrice(l.currency || 'USD', l.price);
      return `
        <div class="flex-between" style="padding:8px 0;border-bottom:1px solid var(--border);">
          <div>
            <b>${escapeHTML(l.name)}</b>
            <div class="meta">${c.qty} × ${escapeHTML(priceText)} • ${escapeHTML(l.ownerName)} (${escapeHTML(l.country)})</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="removeFromCart('${l.id}')">Remove</button>
        </div>
      `;
    }).join('');
  }
  document.getElementById('cartModal').classList.remove('hidden');
}

function removeFromCart(id) {
  state.cart = state.cart.filter(c => c.id !== id);
  saveState();
  updateNav();
  openCart();
}

function checkoutCart() {
  if (!state.currentUser) {
    closeModal('cartModal');
    return openAuthModal('login');
  }
  if (!state.cart.length) return toast('Cart is empty.');

  const count = state.cart.length;
  state.cart.forEach(c => {
    const l = state.listings.find(x => x.id === c.id);
    if (!l) return;
    const currency = l.currency === 'GHS' ? 'GHS' : 'USD';
    const unitPrice = l.price ? Number(l.price) : 0;
    const total = unitPrice * c.qty;
    const commission = +(total * (state.commissionRate / 100)).toFixed(2);

    state.orders.unshift({
      id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString(),
      buyerId: state.currentUser.id,
      buyerName: state.currentUser.name,
      vendorId: l.ownerId,
      itemName: l.name,
      qty: c.qty,
      currency,
      total,
      commission,
      status: 'Requested'
    });
  });

  state.cart = [];
  saveState();
  logHistory(state.currentUser.name, `Submitted request for ${count} item(s).`);
  updateNav();
  closeModal('cartModal');
  toast('Request submitted! Check your History.');
}

function openBooking(id) {
  if (!state.currentUser) return openAuthModal('login');
  const s = state.listings.find(x => x.id === id);
  if (!s) return;
  document.getElementById('bookingServiceId').value = id;
  document.getElementById('bookingServiceName').textContent = `${s.name} — ${s.ownerName} (${s.country})`;
  document.getElementById('bookingModal').classList.remove('hidden');
}

function confirmBooking(e) {
  e.preventDefault();
  const s = state.listings.find(x => x.id === document.getElementById('bookingServiceId').value);
  if (!s) return;
  const date = document.getElementById('bookingDate').value;
  const notes = document.getElementById('bookingNotes').value.trim();

  state.bookings.unshift({
    id: 'BKG-' + Math.floor(100000 + Math.random() * 900000),
    created: new Date().toLocaleDateString(),
    serviceDate: date,
    buyerId: state.currentUser.id,
    buyerName: state.currentUser.name,
    companyId: s.ownerId,
    companyName: s.ownerName,
    serviceName: s.name,
    notes,
    status: 'Requested'
  });

  saveState();
  logHistory(state.currentUser.name, `Booked "${s.name}" with ${s.ownerName}`);
  closeModal('bookingModal');
  e.target.reset();
  toast('Booking request sent!');
}

function handleAddListing(e, type) {
  e.preventDefault();
  const u = state.currentUser;
  if (!u) return openAuthModal('login');

  const selectedType = document.getElementById('pType')?.value;
  const listingType = type === 'product'
    ? (selectedType === 'vehicle' ? 'vehicle' : selectedType === 'property' ? 'property' : 'product')
    : 'service';

  const item = type === 'product'
    ? {
        id: 'l-' + Date.now(),
        ownerId: u.id,
        ownerName: u.business || u.name,
        type: listingType,
        name: document.getElementById('pName').value.trim(),
        category: document.getElementById('pCategory').value.trim(),
        currency: document.getElementById('pCurrency').value === 'GHS' ? 'GHS' : 'USD',
        price: parseFloat(document.getElementById('pPrice').value),
        stock: parseInt(document.getElementById('pStock').value, 10),
        country: document.getElementById('pCountry').value,
        area: '',
        desc: document.getElementById('pDesc').value.trim()
      }
    : {
        id: 'l-' + Date.now(),
        ownerId: u.id,
        ownerName: u.business || u.name,
        type: 'service',
        name: document.getElementById('sName').value.trim(),
        category: document.getElementById('sCategory').value.trim(),
        currency: 'USD',
        price: null,
        stock: 99,
        country: document.getElementById('sCountry').value,
        area: document.getElementById('sArea').value.trim(),
        desc: document.getElementById('sDesc').value.trim()
      };

  state.listings.unshift(item);
  saveState();
  logHistory(u.business || u.name, `Published new ${listingType}: ${item.name} (${item.country})`);
  e.target.reset();
  if (type === 'product') renderVendorDashboard();
  else renderCompanyDashboard();
  toast(`${listingType === 'service' ? 'Service' : 'Listing'} published!`);
}

function deleteListing(id, view) {
  state.listings = state.listings.filter(l => l.id !== id);
  saveState();
  logHistory(state.currentUser ? state.currentUser.name : 'Owner', `Deleted listing ${id}`);
  if (view === 'vendor') renderVendorDashboard();
  else renderCompanyDashboard();
  toast('Listing removed.');
}

function renderBuyerDashboard() {
  const u = state.currentUser;
  const orders = state.orders.filter(o => o.buyerId === u.id);
  const bookings = state.bookings.filter(b => b.buyerId === u.id);

  document.getElementById('buyerOrdersTable').innerHTML = orders.length
    ? `<table><tr><th>ID</th><th>Date</th><th>Item</th><th>Qty</th><th>Price</th><th>Status</th></tr>
       ${orders.map(o => `<tr><td>${escapeHTML(o.id)}</td><td>${escapeHTML(o.date)}</td><td>${escapeHTML(o.itemName)}</td><td>${o.qty}</td><td>${escapeHTML(formatPrice(o.currency, o.total))}</td><td><span class="card-badge approved">${escapeHTML(o.status)}</span></td></tr>`).join('')}</table>`
    : `<p class="meta">No orders or enquiries yet.</p>`;

  document.getElementById('buyerBookingsTable').innerHTML = bookings.length
    ? `<table><tr><th>Ref</th><th>Company</th><th>Service</th><th>Preferred Date</th><th>Status</th></tr>
       ${bookings.map(b => `<tr><td>${escapeHTML(b.id)}</td><td>${escapeHTML(b.companyName)}</td><td>${escapeHTML(b.serviceName)}</td><td>${escapeHTML(b.serviceDate)}</td><td><span class="card-badge pending">${escapeHTML(b.status)}</span></td></tr>`).join('')}</table>`
    : `<p class="meta">No bookings yet.</p>`;
}

function renderVendorDashboard() {
  const u = state.currentUser;
  const myListings = state.listings.filter(l => l.ownerId === u.id && ['product', 'vehicle', 'property'].includes(l.type));
  const myOrders = state.orders.filter(o => o.vendorId === u.id);

  document.getElementById('vendorStoreSubtitle').innerHTML = `Store / Dealer: <b>${escapeHTML(u.business)}</b> • Country: <b>${escapeHTML(u.country)}</b> • Status: <span class="card-badge ${u.approved ? 'approved' : 'pending'}">${u.approved ? 'Approved & Live' : 'Pending Admin Approval'}</span>`;
  document.getElementById('vendorStats').innerHTML = `
    <div class="stat-card"><div class="num">${myListings.length}</div><div class="lbl">Active Listings</div></div>
    <div class="stat-card"><div class="num">${myOrders.length}</div><div class="lbl">Orders / Enquiries</div></div>
  `;

  document.getElementById('vendorListingsTable').innerHTML = myListings.length
    ? `<table><tr><th>Listing</th><th>Type</th><th>Price</th><th>Stock</th><th>Country</th><th>Action</th></tr>
       ${myListings.map(l => `<tr><td>${escapeHTML(l.name)}</td><td>${escapeHTML(l.type)}</td><td>${escapeHTML(formatPrice(l.currency, l.price))}</td><td>${l.stock}</td><td>${escapeHTML(l.country)}</td><td><button class="btn btn-danger btn-sm" onclick="deleteListing('${l.id}','vendor')">Delete</button></td></tr>`).join('')}</table>`
    : `<p class="meta">No products, vehicles, or houses listed yet.</p>`;

  document.getElementById('vendorOrdersTable').innerHTML = myOrders.length
    ? `<table><tr><th>ID</th><th>Buyer</th><th>Item</th><th>Total</th><th>Status</th></tr>
       ${myOrders.map(o => `<tr><td>${escapeHTML(o.id)}</td><td>${escapeHTML(o.buyerName)}</td><td>${escapeHTML(o.itemName)} (×${o.qty})</td><td>${escapeHTML(formatPrice(o.currency, o.total))}</td><td>${escapeHTML(o.status)}</td></tr>`).join('')}</table>`
    : `<p class="meta">No store orders yet.</p>`;
}

function renderCompanyDashboard() {
  const u = state.currentUser;
  const myServices = state.listings.filter(l => l.ownerId === u.id && l.type === 'service');
  const myBookings = state.bookings.filter(b => b.companyId === u.id);

  document.getElementById('companySubtitle').innerHTML = `Company: <b>${escapeHTML(u.business)}</b> • Country: <b>${escapeHTML(u.country)}</b> • Status: <span class="card-badge ${u.approved ? 'approved' : 'pending'}">${u.approved ? 'Approved & Live' : 'Pending Admin Approval'}</span>`;
  document.getElementById('companyStats').innerHTML = `
    <div class="stat-card"><div class="num">${myServices.length}</div><div class="lbl">Published Services</div></div>
    <div class="stat-card"><div class="num">${myBookings.length}</div><div class="lbl">Booking Requests</div></div>
  `;

  document.getElementById('companyListingsTable').innerHTML = myServices.length
    ? `<table><tr><th>Service</th><th>Area</th><th>Country</th><th>Action</th></tr>
       ${myServices.map(l => `<tr><td>${escapeHTML(l.name)}</td><td>${escapeHTML(l.area)}</td><td>${escapeHTML(l.country)}</td><td><button class="btn btn-danger btn-sm" onclick="deleteListing('${l.id}','company')">Delete</button></td></tr>`).join('')}</table>`
    : `<p class="meta">No services published yet.</p>`;

  document.getElementById('companyBookingsTable').innerHTML = myBookings.length
    ? `<table><tr><th>Ref</th><th>Client</th><th>Service</th><th>Date</th><th>Notes</th><th>Status</th></tr>
       ${myBookings.map(b => `<tr><td>${escapeHTML(b.id)}</td><td>${escapeHTML(b.buyerName)}</td><td>${escapeHTML(b.serviceName)}</td><td>${escapeHTML(b.serviceDate)}</td><td>${escapeHTML(b.notes)}</td><td>${escapeHTML(b.status)}</td></tr>`).join('')}</table>`
    : `<p class="meta">No bookings yet.</p>`;
}

function renderAdminDashboard() {
  const partners = state.users.filter(u => u.role === 'vendor' || u.role === 'company');

  document.getElementById('adminStats').innerHTML = `
    <div class="stat-card"><div class="num">${partners.length}</div><div class="lbl">Registered Businesses</div></div>
    <div class="stat-card"><div class="num">${state.listings.length}</div><div class="lbl">Total Listings</div></div>
    <div class="stat-card"><div class="num">${state.orders.length + state.bookings.length}</div><div class="lbl">Orders &amp; Bookings</div></div>
  `;

  document.getElementById('adminUsersTable').innerHTML = `
    <table><tr><th>Business / Name</th><th>Type</th><th>Country</th><th>Status</th><th>Action</th></tr>
    ${partners.map(p => `<tr>
      <td><b>${escapeHTML(p.business)}</b><div class="meta">${escapeHTML(p.email)}</div></td>
      <td>${escapeHTML(p.role)}</td><td>${escapeHTML(p.country)}</td>
      <td><span class="card-badge ${p.approved ? 'approved' : 'pending'}">${p.approved ? 'Approved' : 'Pending'}</span></td>
      <td><button class="btn ${p.approved ? 'btn-danger' : 'btn-primary'} btn-sm" onclick="toggleApprove('${p.id}')">${p.approved ? 'Suspend' : 'Approve'}</button></td>
    </tr>`).join('')}</table>`;

  document.getElementById('adminHistoryTable').innerHTML = `
    <table><tr><th>Timestamp</th><th>Actor</th><th>Action</th></tr>
    ${state.history.slice(0, 25).map(h => `<tr><td>${escapeHTML(h.time)}</td><td><b>${escapeHTML(h.actor)}</b></td><td>${escapeHTML(h.action)}</td></tr>`).join('')}</table>`;
}

function toggleApprove(userId) {
  const u = state.users.find(x => x.id === userId);
  if (!u) return;
  u.approved = !u.approved;
  saveState();
  logHistory('Platform Owner', `${u.approved ? 'Approved' : 'Suspended'} ${u.business || u.name}`);
  renderAdminDashboard();
  toast(`${u.business || u.name} is now ${u.approved ? 'Approved' : 'Suspended'}.`);
}

function toggleAI() {
  document.getElementById('aiBox').classList.toggle('hidden');
}

function sendAIMessage(e) {
  e.preventDefault();
  const input = document.getElementById('aiText');
  const text = input.value.trim();
  if (!text) return;

  const msgs = document.getElementById('aiMsgs');
  const userMsg = document.createElement('div');
  userMsg.className = 'msg user';
  userMsg.textContent = text;
  msgs.appendChild(userMsg);
  input.value = '';

  const q = text.toLowerCase();
  let reply = `Welcome to Afronex! We cover all 54 African countries with ${state.listings.length} active listings across products, cars, motorbikes, houses, and bookable services.`;

  if (q.includes('car') || q.includes('motorbike') || q.includes('bike') || q.includes('auto')) {
    reply = 'Open the "Cars & Motorbikes" tab to browse vehicles, or register as a vendor/dealer to publish cars and bikes in USD ($) or GHS (₵).';
  } else if (q.includes('house') || q.includes('home') || q.includes('estate') || q.includes('rent')) {
    reply = 'Open the "Houses & Real Estate" tab to browse properties, or publish houses for sale/rent from your vendor dashboard.';
  } else if (q.includes('plumb') || q.includes('construct') || q.includes('book') || q.includes('service')) {
    reply = 'Open "Companies & Services (Bookable)" to book plumbing, civil construction, or other service providers.';
  } else if (q.includes('register') || q.includes('business') || q.includes('vendor') || q.includes('company')) {
    reply = 'Click "Businesses" in the header or "Register Your Business" to sign up multiple shops, auto dealers, or service companies.';
  } else if (q.includes('contact') || q.includes('whatsapp') || q.includes('email') || q.includes('tiktok')) {
    reply = 'Reach Afronex on WhatsApp (0594312479), Email (Wemotidam@gmail.com), or TikTok (FC Barcelona Global).';
  }

  setTimeout(() => {
    const botMsg = document.createElement('div');
    botMsg.className = 'msg bot';
    botMsg.textContent = reply;
    msgs.appendChild(botMsg);
    msgs.scrollTop = msgs.scrollHeight;
  }, 250);
}

updateNav();
renderMarketplace();