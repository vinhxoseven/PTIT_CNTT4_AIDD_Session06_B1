import {useEffect, useState} from 'react';
import {formatDateVN} from './formatDate.js';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmBooking, setConfirmBooking] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [feedback, setFeedback] = useState('');

  const loadBookings = () => {
    setLoading(true);
    setError('');
    fetch('/api/bookings?owner=Nam')
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải lịch đặt phòng');
        return response.json();
      })
      .then((data) => setBookings(data))
      .catch(() => setError('Không thể tải lịch của bạn. Vui lòng thử lại.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    if (!confirmBooking) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && cancellingId === null) {
        setConfirmBooking(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmBooking, cancellingId]);

  const handleConfirmCancel = async () => {
    if (!confirmBooking) return;
    setCancellingId(confirmBooking.id);
    setFeedback('');
    setError('');
    try {
      const response = await fetch(`/api/bookings/${confirmBooking.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'Không thể hủy lịch. Vui lòng thử lại.');
      } else {
        setBookings((current) =>
          current.map((item) =>
            item.id === confirmBooking.id ? {...item, status: 'cancelled'} : item,
          ),
        );
        setFeedback('Đã hủy lịch đặt phòng.');
      }
    } catch {
      setError('Không thể hủy lịch. Vui lòng thử lại.');
    } finally {
      setCancellingId(null);
      setConfirmBooking(null);
    }
  };

  return (
    <section>
      <h1 className="page-title">Lịch của tôi</h1>

      {feedback && <p className="feedback-success">{feedback}</p>}
      {error && <p className="feedback-error">{error}</p>}
      {loading && <p className="status-text">Đang tải danh sách lịch đã đặt...</p>}

      {!loading && !error && bookings.length === 0 && (
        <p className="status-text">Bạn chưa có lịch đặt phòng nào.</p>
      )}

      {!loading && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isBooked = booking.status === 'booked';
            return (
              <article key={booking.id} className="card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-time">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>
                <div className="card-status-row">
                  <span className={isBooked ? 'badge badge-booked' : 'badge badge-cancelled'}>
                    {isBooked ? 'Đã đặt' : 'Đã hủy'}
                  </span>
                </div>
                {isBooked && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-danger-outline"
                      onClick={() => setConfirmBooking(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {confirmBooking && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => {
            if (cancellingId === null) setConfirmBooking(null);
          }}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc chắn muốn hủy lịch <strong>{confirmBooking.title}</strong> tại{' '}
              <strong>{confirmBooking.roomName}</strong> ({formatDateVN(confirmBooking.date)} ·{' '}
              {confirmBooking.startTime}–{confirmBooking.endTime}) không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={cancellingId !== null}
                onClick={() => setConfirmBooking(null)}
              >
                Không, giữ lại
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={cancellingId !== null}
                onClick={handleConfirmCancel}
              >
                {cancellingId !== null ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
