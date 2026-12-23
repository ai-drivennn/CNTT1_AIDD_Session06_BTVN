import {useCallback, useEffect, useState} from 'react';
import {formatDateVN} from './dateUtils.js';

const CURRENT_USER = 'Nam';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [confirmingBooking, setConfirmingBooking] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`);
      if (!response.ok) throw new Error('Lỗi tải dữ liệu');
      const data = await response.json();
      setBookings(data);
    } catch {
      setError('Không thể tải danh sách lịch đặt phòng.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async () => {
    if (!confirmingBooking) return;
    const target = confirmingBooking;
    setCancellingId(target.id);
    setError('');
    setFeedback('');

    try {
      const response = await fetch(`/api/bookings/${target.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'Không thể hủy lịch đặt phòng.');
      } else {
        setBookings((prev) =>
          prev.map((item) => (item.id === target.id ? {...item, status: 'cancelled'} : item)),
        );
        setFeedback(`Đã hủy lịch "${target.title}".`);
      }
    } catch {
      setError('Không thể kết nối tới máy chủ để hủy lịch.');
    } finally {
      setCancellingId(null);
      setConfirmingBooking(null);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {feedback && (
        <p className="feedback-banner feedback-success" role="status">
          {feedback}
        </p>
      )}
      {error && (
        <p className="feedback-banner feedback-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="empty-state">Đang tải lịch của bạn...</p>
      ) : bookings.length === 0 ? (
        <p className="empty-state">Bạn chưa có lịch đặt phòng nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isBooked = booking.status === 'booked';
            return (
              <article key={booking.id} className="card booking-card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.room_name}</p>
                  <p className="card-meta">
                    {formatDateVN(booking.date)} · {booking.start_time}–{booking.end_time}
                  </p>
                  <div className="status-row">
                    <span className={`status-badge ${isBooked ? 'status-booked' : 'status-cancelled'}`}>
                      {isBooked ? 'Đã đặt' : 'Đã hủy'}
                    </span>
                  </div>
                </div>
                {isBooked && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-outline-danger"
                      disabled={cancellingId === booking.id}
                      onClick={() => {
                        setFeedback('');
                        setConfirmingBooking(booking);
                      }}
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

      {confirmingBooking && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => {
            if (!cancellingId) setConfirmingBooking(null);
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
            <p className="modal-text">
              Bạn có chắc chắn muốn hủy lịch <strong>{confirmingBooking.title}</strong> tại{' '}
              {confirmingBooking.room_name} ({formatDateVN(confirmingBooking.date)} ·{' '}
              {confirmingBooking.start_time}–{confirmingBooking.end_time}) không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={Boolean(cancellingId)}
                onClick={() => setConfirmingBooking(null)}
              >
                Không
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={Boolean(cancellingId)}
                onClick={handleConfirmCancel}
              >
                {cancellingId ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
