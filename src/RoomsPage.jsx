import {useEffect, useRef, useState} from 'react';
import {formatDateVN} from './formatDate.js';

export default function RoomsPage({date, onDateChange, onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dateInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/rooms?date=${encodeURIComponent(date)}`)
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng họp');
        return response.json();
      })
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch(() => {
        if (active) setError('Không thể tải danh sách phòng họp. Vui lòng thử lại.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [date]);

  const openDatePicker = () => {
    if (dateInputRef.current?.showPicker) {
      try {
        dateInputRef.current.showPicker();
      } catch {
        dateInputRef.current.focus();
      }
    } else {
      dateInputRef.current?.focus();
    }
  };

  return (
    <section>
      <h1 className="page-title">Phòng họp</h1>

      <div className="date-filter-wrap">
        <div className="date-pill" onClick={openDatePicker}>
          <span className="date-pill-text">Ngày: {formatDateVN(date)}</span>
          <input
            ref={dateInputRef}
            type="date"
            aria-label="Chọn ngày xem phòng họp"
            className="date-pill-input"
            value={date}
            onChange={(event) => {
              if (event.target.value) onDateChange(event.target.value);
            }}
          />
        </div>
      </div>

      {loading && <p className="status-text">Đang tải danh sách phòng họp...</p>}
      {error && <p className="feedback-error">{error}</p>}

      {!loading && !error && (
        <div className="card-grid">
          {rooms.map((room) => (
            <article key={room.id} className="card">
              <h2 className="card-title">{room.name}</h2>
              <p className="card-meta">Sức chứa: {room.capacity} người</p>
              <div className="card-slots">
                {room.bookings && room.bookings.length > 0 ? (
                  room.bookings.map((slot) => (
                    <p key={slot.id} className="slot-line">
                      {slot.startTime}–{slot.endTime} đã đặt
                    </p>
                  ))
                ) : (
                  <p className="slot-line">Còn trống cả ngày</p>
                )}
              </div>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onBookRoom(String(room.id), date)}
                >
                  Đặt phòng này
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
