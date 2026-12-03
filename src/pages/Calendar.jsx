import { useState } from 'react';
import {
    ChevronLeft,
    ChevronRight,
    CalendarDays,
    Image as ImageIcon
} from 'lucide-react';
import './Calendar.css';

const getLocalDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

function Calendar({ photos = [] }) {
    const today = getLocalDateString(new Date());

    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(today);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const monthName = currentDate.toLocaleString('default', {
        month: 'long'
    });

    const formatDate = (day) => {
        return getLocalDateString(new Date(year, month, day));
    };

    const selectedPhotos = photos.filter(
        (photo) => photo.dateTaken === selectedDate
    );

    const hasMemories = (date) => {
        return photos.some((photo) => photo.dateTaken === date);
    };

    const changeMonth = (newMonth) => {
        setCurrentDate(new Date(year, newMonth, 1));
        setSelectedDate(null);
    };

    const changeYear = (newYear) => {
        setCurrentDate(new Date(newYear, month, 1));
        setSelectedDate(null);
    };

    const goToPreviousMonth = () => {
        setCurrentDate(new Date(year, month - 1, 1));
        setSelectedDate(null);
    };

    const goToNextMonth = () => {
        setCurrentDate(new Date(year, month + 1, 1));
        setSelectedDate(null);
    };

    const goToToday = () => {
        const now = new Date();

        setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
        setSelectedDate(getLocalDateString(now));
    };

    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const years = Array.from(
        { length: 21 },
        (_, index) => year - 10 + index
    );

    const formattedSelectedDate = selectedDate
        ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
            'default',
            {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            }
        )
        : 'Choose a date';

    return (
        <div className="calendar-page">

            <div className="calendar-page-header">
                <p className="greeting">OUR LITTLE TIMELINE ♡</p>
                <h1>Memory Calendar</h1>
                <p>Every date holds a little piece of our adventure.</p>
            </div>

            <div className="calendar-content">

                <section className="calendar-main-card">

                    <div className="calendar-heading">
                        <div>
                            <span className="calendar-label">
                                <CalendarDays size={15} />
                                OUR MEMORIES
                            </span>

                            <div className="calendar-date-selectors">
                                <select
                                    value={month}
                                    onChange={(e) =>
                                        changeMonth(Number(e.target.value))
                                    }
                                    aria-label="Select month"
                                >
                                    {Array.from(
                                        { length: 12 },
                                        (_, index) => (
                                            <option
                                                key={index}
                                                value={index}
                                            >
                                                {new Date(2000, index, 1).toLocaleString(
                                                    'default',
                                                    { month: 'long' }
                                                )}
                                            </option>
                                        )
                                    )}
                                </select>

                                <select
                                    value={year}
                                    onChange={(e) =>
                                        changeYear(Number(e.target.value))
                                    }
                                    aria-label="Select year"
                                >
                                    {years.map((yearOption) => (
                                        <option
                                            key={yearOption}
                                            value={yearOption}
                                        >
                                            {yearOption}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="calendar-navigation">
                            <button
                                onClick={goToPreviousMonth}
                                aria-label="Previous month"
                            >
                                <ChevronLeft size={20} />
                            </button>

                            <button
                                onClick={goToNextMonth}
                                aria-label="Next month"
                            >
                                <ChevronRight size={20} />
                            </button>

                            <button
                                className="calendar-today-button"
                                onClick={goToToday}
                            >
                                Today
                            </button>
                        </div>
                    </div>

                    <div className="calendar-grid">

                        {weekdays.map((day) => (
                            <div className="calendar-weekday" key={day}>
                                {day}
                            </div>
                        ))}

                        {Array.from({ length: firstDay }).map((_, index) => (
                            <div
                                className="calendar-empty"
                                key={`empty-${index}`}
                            />
                        ))}

                        {Array.from({ length: daysInMonth }).map((_, index) => {
                            const day = index + 1;
                            const date = formatDate(day);

                            const isSelected = selectedDate === date;
                            const isToday = today === date;
                            const hasPhoto = hasMemories(date);

                            return (
                                <button
                                    key={day}
                                    className={`calendar-day ${isSelected ? 'selected' : ''
                                        } ${isToday ? 'today' : ''} ${hasPhoto ? 'has-memory' : ''
                                        }`}
                                    onClick={() => setSelectedDate(date)}
                                    aria-label={`${date}${hasPhoto ? ', has memories' : ''
                                        }`}
                                    aria-pressed={isSelected}
                                >
                                    <span>{day}</span>

                                    {hasPhoto && (
                                        <span className="memory-dot" />
                                    )}
                                </button>
                            );
                        })}

                    </div>

                    <div className="calendar-legend">
                        <span className="memory-dot" />
                        <span>Days with memories</span>

                        <span className="today-legend-dot" />
                        <span>Today</span>
                    </div>

                </section>

                <section className="calendar-memories-card">

                    <div className="calendar-memories-heading">
                        <div>
                            <span className="calendar-label">
                                <ImageIcon size={15} />
                                YOUR COLLECTION
                            </span>

                            <h2>{formattedSelectedDate}</h2>
                        </div>
                    </div>

                    {selectedDate && selectedPhotos.length > 0 ? (
                        <>
                            <p className="calendar-photo-count">
                                {selectedPhotos.length}{' '}
                                {selectedPhotos.length === 1
                                    ? 'memory'
                                    : 'memories'}{' '}
                                from this day ♡
                            </p>

                            <div className="calendar-photo-list">

                                {selectedPhotos.map((photo) => (
                                    <div
                                        className="calendar-photo-card"
                                        key={photo.id}
                                    >
                                        <img
                                            src={photo.imageUrl}
                                            alt={photo.title}
                                        />

                                        <div className="calendar-photo-info">
                                            <h3>{photo.title}</h3>

                                            <p>
                                                {photo.map || 'Unknown map'}
                                                {' · '}
                                                {photo.region || 'Unknown region'}
                                            </p>

                                            {photo.location && (
                                                <span>{photo.location}</span>
                                            )}
                                        </div>
                                    </div>
                                ))}

                            </div>
                        </>
                    ) : (
                        <div className="calendar-empty-state">
                            <span>🌷</span>
                            <h3>
                                {selectedDate
                                    ? 'No memories on this day yet'
                                    : 'Choose a date'}
                            </h3>
                            <p>
                                {selectedDate
                                    ? 'Choose another date or add a new memory to this day ♡'
                                    : 'Select a date on the calendar to explore your memories ♡'}
                            </p>
                        </div>
                    )}

                </section>

            </div>
        </div>
    );
}

export default Calendar;
