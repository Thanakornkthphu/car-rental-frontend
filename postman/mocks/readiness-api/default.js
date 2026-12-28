const http = require('node:http');

// UI simulation only. Nest validation, transactions and Cloudinary need separate real-backend checks.
const PHOTO = '/images/brand/prompt-drive-icon.png';
const PASSWORD = 'FlowCheck123!';
let mode = 'normal';
let calls = 0;
let sequence = 100;
let supportsSearch = true;
let users, cars, bookings, payments, requests;
const id = () => (++sequence).toString(16).padStart(24, '0');

function reset() {
  sequence = 100;
  requests = {};
  supportsSearch = true;
  users = ['driver', 'other', 'admin'].map(name => ({ _id: id(), name, email: `${name}@prompt-drive.test`, role: name === 'admin' ? 'admin' : 'user', avatarUrl: null, createdAt: new Date().toISOString() }));
  cars = ['Corolla', 'Camry', 'Yaris'].map(model => ({ _id: id(), brand: 'Toyota', model, year: 2027, licensePlate: `TEST-${model}`, pricePerDay: 1000, color: 'white', seats: 5, transmission: 'auto', fuelType: 'petrol', status: 'available', image: null, images: [], createdAt: new Date().toISOString() }));
  const startDate = new Date(Date.now() + 30 * 86400000).toISOString();
  const endDate = new Date(Date.now() + 31 * 86400000).toISOString();
  bookings = ['pending', 'confirmed', 'cancelled'].map(status => ({ _id: id(), user: users[0]._id, car: cars[0]._id, startDate, endDate, status, totalPrice: 1000, expiresAt: new Date(Date.now() + 900000).toISOString(), createdAt: new Date().toISOString() }));
  payments = [];
}
reset();

async function readBody(request) {
  if (request.body !== undefined) return request.body;
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 6 * 1024 * 1024) throw new Error('Test payload too large');
    chunks.push(chunk);
  }
  return request.headers['content-type']?.includes('application/json') ? JSON.parse(Buffer.concat(chunks).toString() || '{}') : {};
}

http.createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const path = url.pathname;
  const method = request.method;
  function json(status, value) {
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(value));
  }
  let body;
  try { body = await readBody(request); }
  catch { return json(400, { message: 'Invalid test request body' }); }
  if (path === '/__control') {
    if (method === 'POST') {
      if (body.reset) reset();
      if (body.legacySearch !== undefined) supportsSearch = !body.legacySearch;
      if (body.mode !== undefined) {
        if (!['normal', 'error', 'html', 'slow', 'challenge'].includes(body.mode)) return json(400, { message: 'Unknown test mode' });
        mode = body.mode;
      }
      if (body.pendingExpiresInMs !== undefined) bookings.find(item => item.status === 'pending').expiresAt = new Date(Date.now() + body.pendingExpiresInMs).toISOString();
      if (body.bookingCount) {
        while (bookings.length < Math.min(body.bookingCount, 100)) bookings.push({ ...bookings[1], _id: id(), status: 'confirmed' });
      }
    }
    return json(200, { mode, calls, requests, users, cars, bookings });
  }
  requests[`${method} ${path}`] = (requests[`${method} ${path}`] || 0) + 1;
  if (mode === 'challenge') {
    calls++;
    response.writeHead(429, { 'Content-Type': 'text/html; charset=UTF-8', 'cf-mitigated': 'challenge' });
    return response.end('<!doctype html><title>Just a moment...</title><p>Browser verification required</p>');
  }
  if (method === 'GET' && path.startsWith('/cars')) {
    calls++;
    if (mode === 'error') return json(503, { message: 'Service unavailable' });
    if (mode === 'html') {
      response.writeHead(502, { 'Content-Type': 'text/html' });
      return response.end('<h1>Upstream unavailable</h1>');
    }
    if (mode === 'slow') {
      const timer = setTimeout(() => json(200, []), 32000);
      response.on('close', () => clearTimeout(timer));
      return;
    }
  }
  for (const booking of bookings) {
    if (booking.status === 'pending' && Date.parse(booking.expiresAt) <= Date.now()) booking.status = 'cancelled';
  }
  if (method === 'POST' && path === '/auth/signup') {
    if (users.some(item => item.email === body.email)) return json(400, { message: 'Email already in use' });
    users.push({ _id: id(), name: body.name, email: body.email, role: 'user', avatarUrl: null, createdAt: new Date().toISOString() });
    return json(201, { message: 'Account created' });
  }
  if (method === 'POST' && path === '/auth/login') {
    if (!body.email || !body.password) return json(400, { message: 'Email and password are required' });
    const user = users.find(item => item.email === body.email);
    return user && body.password === PASSWORD ? json(201, { accessToken: `test-${user._id}`, user }) : json(401, { message: 'Invalid credentials' });
  }
  if (method === 'GET' && path === '/cars') {
    const start = url.searchParams.get('startDate');
    const end = url.searchParams.get('endDate');
    return json(200, cars.filter(car => !start || !end || !bookings.some(item => item.car === car._id && item.status !== 'cancelled' && item.startDate <= end && item.endDate >= start)));
  }
  if (method === 'GET' && /^\/cars\//.test(path)) return json(cars.some(item => item._id === path.split('/')[2]) ? 200 : 404, cars.find(item => item._id === path.split('/')[2]) || { message: 'Car not found' });
  const user = users.find(item => `Bearer test-${item._id}` === request.headers.authorization);
  if (!user) return json(401, { message: 'Unauthorized' });
  if (path === '/user/profile/me') {
    if (method === 'PATCH') Object.assign(user, { name: body.name, email: body.email });
    if (method === 'GET' || method === 'PATCH') return json(200, user);
  }
  if (method === 'POST' && path === '/user/profile/me/avatar') {
    user.avatarUrl = PHOTO;
    return json(201, user);
  }
  if (method === 'GET' && path === '/user/allUsers') return json(user.role === 'admin' ? 200 : 403, user.role === 'admin' ? users : { message: 'Forbidden' });
  if (path === '/booking' && method === 'GET') {
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const limit = Math.max(1, Number(url.searchParams.get('limit') || 10));
    const status = url.searchParams.get('status');
    const search = supportsSearch ? (url.searchParams.get('search') || '').toLowerCase() : '';
    const data = bookings.filter(item => (user.role === 'admin' || item.user === user._id) && (!status || item.status === status) && (!search || item._id.includes(search) || cars.some(car => car._id === item.car && `${car.brand} ${car.model}`.toLowerCase().includes(search))));
    return json(200, { data: data.slice((page - 1) * limit, page * limit), meta: { page, total: data.length, totalPages: Math.ceil(data.length / limit), searchApplied: supportsSearch ? Boolean(search) : undefined } });
  }
  if (path === '/booking' && method === 'POST') {
    const car = cars.find(item => item._id === body.car);
    if (!car || Date.parse(body.endDate) <= Date.parse(body.startDate)) return json(400, { message: 'Invalid booking' });
    if (bookings.some(item => item.car === car._id && item.status !== 'cancelled' && item.startDate <= body.endDate && item.endDate >= body.startDate)) return json(400, { message: 'Car is already booked' });
    const booking = { _id: id(), user: user._id, car: car._id, startDate: body.startDate, endDate: body.endDate, totalPrice: Math.ceil((Date.parse(body.endDate) - Date.parse(body.startDate)) / 86400000) * car.pricePerDay, status: 'pending', expiresAt: new Date(Date.now() + 900000).toISOString(), createdAt: new Date().toISOString() };
    bookings.push(booking);
    return json(201, { booking });
  }
  if (path.startsWith('/booking/')) {
    const booking = bookings.find(item => item._id === path.split('/')[2]);
    if (!booking) return json(404, { message: 'Booking not found' });
    if (booking.user !== user._id && user.role !== 'admin') return json(403, { message: 'Forbidden' });
    if (method === 'DELETE' || method === 'PATCH') {
      if (['cancelled', 'completed'].includes(booking.status)) return json(400, { message: 'Booking closed' });
      booking.status = method === 'DELETE' ? 'cancelled' : body.status;
    }
    return json(200, booking);
  }
  if (method === 'POST' && path === '/payment/pay') {
    const booking = bookings.find(item => item._id === body.bookingId && item.user === user._id);
    if (!booking || booking.status !== 'pending') return json(400, { message: 'Booking is not payable' });
    const payment = { _id: id(), booking: booking._id, cardLast4: body.cardNumber.slice(-4), cardHolder: body.cardHolder, amount: booking.totalPrice, status: body.cardNumber === '4111111111111111' ? 'success' : 'failed', createdAt: new Date().toISOString() };
    if (payment.status === 'success') booking.status = 'confirmed';
    payments.push(payment);
    return json(201, { payment });
  }
  if (method === 'GET' && path.startsWith('/payment/')) {
    const booking = bookings.find(item => item._id === path.split('/')[2]);
    if (booking && booking.user !== user._id && user.role !== 'admin') return json(403, { message: 'Forbidden' });
    const payment = payments.findLast(item => item.booking === booking?._id);
    return json(payment ? 200 : 404, payment || { message: 'Payment not found' });
  }
  if (path.startsWith('/cars') && user.role !== 'admin') return json(403, { message: 'Forbidden' });
  if (method === 'POST' && path === '/cars/images') return json(201, { url: PHOTO });
  if (method === 'POST' && path === '/cars') {
    const car = { ...body, _id: id(), createdAt: new Date().toISOString() };
    cars.push(car);
    return json(201, car);
  }
  if (path.startsWith('/cars/')) {
    const car = cars.find(item => item._id === path.split('/')[2]);
    if (!car) return json(404, { message: 'Car not found' });
    if (method === 'PUT' || method === 'PATCH') Object.assign(car, body);
    if (method === 'DELETE') cars = cars.filter(item => item !== car);
    return json(200, car);
  }
  return json(501, { message: 'This readiness mock does not model that operation' });
}).listen(process.env.PORT || 4500, '127.0.0.1');
