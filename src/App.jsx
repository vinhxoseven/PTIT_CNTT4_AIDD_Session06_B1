import {useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';

const NAV_ITEMS = [
  {id: 'book', label: 'Đặt phòng'},
  {id: 'rooms', label: 'Phòng họp'},
  {id: 'my-bookings', label: 'Lịch của tôi'},
];

export default function App() {
  const [activeTab, setActiveTab] = useState('book');
  const [roomsDate, setRoomsDate] = useState('2026-12-14');
  const [draftSelection, setDraftSelection] = useState({roomId: '1', date: '2026-12-16', version: 0});

  const handleBookRoom = (roomId, date) => {
    setDraftSelection((prev) => ({roomId, date, version: prev.version + 1}));
    setActiveTab('book');
  };

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="top-nav-inner">
          <span className="brand-title">Đặt phòng họp</span>
          <nav className="nav-tabs" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={activeTab === item.id ? 'nav-tab nav-tab-active' : 'nav-tab'}
                aria-current={activeTab === item.id ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="page-container">
        {activeTab === 'book' && (
          <section>
            <h1 className="page-title">Đặt phòng</h1>
            <BookingForm
              initialRoomId={draftSelection.roomId}
              initialDate={draftSelection.date}
              selectionVersion={draftSelection.version}
            />
          </section>
        )}
        {activeTab === 'rooms' && (
          <RoomsPage
            date={roomsDate}
            onDateChange={setRoomsDate}
            onBookRoom={handleBookRoom}
          />
        )}
        {activeTab === 'my-bookings' && <MyBookingsPage />}
      </main>
    </div>
  );
}
