import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id').all();
    const date = url.searchParams.get('date');
    if (!date) {
      return send(response, 200, rooms);
    }
    const activeBookings = db
      .prepare(
        `SELECT id, room_id, start_time, end_time
         FROM bookings
         WHERE date = ? AND status = 'booked'
         ORDER BY start_time ASC, end_time ASC`,
      )
      .all(date);
    const bookingsByRoom = new Map();
    for (const booking of activeBookings) {
      const list = bookingsByRoom.get(booking.room_id) || [];
      list.push({id: booking.id, startTime: booking.start_time, endTime: booking.end_time});
      bookingsByRoom.set(booking.room_id, list);
    }
    return send(
      response,
      200,
      rooms.map((room) => ({...room, bookings: bookingsByRoom.get(room.id) || []})),
    );
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner') || 'Nam';
    const rows = db
      .prepare(
        `SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title,
                b.date, b.start_time AS startTime, b.end_time AS endTime, b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         WHERE b.owner = ?
         ORDER BY CASE WHEN b.status = 'booked' THEN 0 ELSE 1 END, b.date ASC, b.start_time ASC`,
      )
      .all(owner);
    return send(response, 200, rows);
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const {roomId, owner, title, date, startTime, endTime} = payload;
    const cleanTitle = typeof title === 'string' ? title.trim() : '';
    const cleanOwner = typeof owner === 'string' && owner.trim() ? owner.trim() : 'Nam';
    if (!roomId || !cleanTitle || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare(
        `SELECT id FROM bookings
         WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?`,
      )
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare(
      `INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status)
       VALUES (?, ?, ?, ?, ?, ?, 'booked')`,
    ).run(roomId, cleanOwner, cleanTitle, date, startTime, endTime);
    return send(response, 201, {ok: true});
  }
  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const bookingId = Number(cancelMatch[1]);
    const existing = db
      .prepare('SELECT id, status FROM bookings WHERE id = ? AND owner = ?')
      .get(bookingId, 'Nam');
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
    }
    if (existing.status !== 'cancelled') {
      db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
    }
    return send(response, 200, {ok: true, id: bookingId, status: 'cancelled'});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
