import {useEffect, useRef, useState} from 'react';
import {formatDateVN} from './dateUtils.js';

const DEFAULT_DATE = '2026-12-14';

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState(DEFAULT_DATE);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dateInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetch(`/api/rooms?date=${encodeURIComponent(date)}`)
      .then((response) => {
        if (!response.ok) throw new Error('Lỗi tải dữ liệu');
        return response.json();
      })
      .then((data) => {
        if (!cancelled) {
          setRooms(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Không thể tải danh sách phòng họp.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [date]);

  const openDatePicker = () => {
    if (dateInputRef.current?.showPicker) {
      try {
        dateInputRef.current.showPicker();
      } catch {
        dateInputRef.current.focus();
      }
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="date-filter-bar">
        <div className="date-pill" onClick={openDatePicker}>
          <span className="date-pill-label">Ngày: {formatDateVN(date)}</span>
          <input
            ref={dateInputRef}
            type="date"
            className="date-pill-input"
            aria-label="Chọn ngày xem phòng họp"
            value={date}
            onChange={(event) => {
              if (event.target.value) setDate(event.target.value);
            }}
          />
        </div>
      </div>

      {error && (
        <p className="feedback-banner feedback-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="empty-state">Đang tải danh sách phòng họp...</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => (
            <article key={room.id} className="card room-card">
              <div className="card-body">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="room-slots">
                  {room.bookings && room.bookings.length > 0 ? (
                    room.bookings.map((booking) => (
                      <p key={booking.id} className="room-slot">
                        {booking.start_time}–{booking.end_time} đã đặt
                      </p>
                    ))
                  ) : (
                    <p className="room-slot room-slot-free">Còn trống cả ngày</p>
                  )}
                </div>
              </div>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onBookRoom(room.id, date)}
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
