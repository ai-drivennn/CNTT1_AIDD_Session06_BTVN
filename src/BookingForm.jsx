import {useEffect, useState} from 'react';
import {formatDateVN} from './dateUtils.js';

const DEFAULT_FORM = {
  roomId: '1',
  owner: 'Nam',
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({initialRoomId, initialDate}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => ({
    ...DEFAULT_FORM,
    ...(initialRoomId ? {roomId: String(initialRoomId)} : {}),
    ...(initialDate ? {date: initialDate} : {}),
  }));
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms)
      .catch(() => {
        setIsError(true);
        setMessage('Không thể tải danh sách phòng họp.');
      });
  }, []);

  useEffect(() => {
    if (initialRoomId || initialDate) {
      setForm((prev) => ({
        ...prev,
        ...(initialRoomId ? {roomId: String(initialRoomId)} : {}),
        ...(initialDate ? {date: initialDate} : {}),
      }));
      setMessage('');
      setIsError(false);
    }
  }, [initialRoomId, initialDate]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => {
      setForm({...form, [name]: event.target.value});
      if (message) setMessage('');
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      setIsError(!response.ok);
      setMessage(response.ok ? 'Đã đặt phòng' : result.error || 'Không thể đặt phòng');
      if (response.ok) {
        setForm((prev) => ({...prev, title: ''}));
      }
    } catch {
      setIsError(true);
      setMessage('Không thể kết nối tới máy chủ.');
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Đặt phòng</h1>
      <div className="card form-card">
        <form onSubmit={submit} className="booking-form">
          <label className="form-field">
            <span>Phòng</span>
            <select {...field('roomId')}>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>Nội dung</span>
            <input {...field('title')} placeholder="Nhập nội dung cuộc họp" />
          </label>
          <label className="form-field">
            <span>Ngày ({formatDateVN(form.date)})</span>
            <input type="date" {...field('date')} />
          </label>
          <div className="form-row">
            <label className="form-field">
              <span>Từ</span>
              <input type="time" {...field('startTime')} />
            </label>
            <label className="form-field">
              <span>Đến</span>
              <input type="time" {...field('endTime')} />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary">
              Đặt phòng
            </button>
          </div>
          {message && (
            <p className={`form-message ${isError ? 'form-message-error' : 'form-message-success'}`} role="status">
              {message}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
