import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import './Calendar.css';

const EVENTS = [
  // Trimestre 1
  { date: '2025-09-01', label: 'Rentrée scolaire 2025-2026', type: 'rentree', labelEn: 'Back to school 2025-2026' },
  { date: '2025-10-13', label: 'Début des compositions T1', type: 'examen', labelEn: '1st term exams begin' },
  { date: '2025-10-24', label: 'Fin du 1er trimestre', type: 'fin_trim', labelEn: 'End of 1st term' },
  { date: '2025-10-25', label: 'Début vacances — T1', type: 'vacances', labelEn: 'Holidays — after T1' },
  { date: '2025-11-03', label: 'Reprise des cours — T2', type: 'rentree', labelEn: 'Classes resume — T2' },
  // Trimestre 2
  { date: '2025-12-22', label: 'Vacances de Noël', type: 'vacances', labelEn: 'Christmas holidays' },
  { date: '2026-01-05', label: 'Reprise des cours — T3', type: 'rentree', labelEn: 'Classes resume — T3' },
  { date: '2026-01-19', label: 'Compositions du 2ème trimestre', type: 'examen', labelEn: '2nd term exams' },
  { date: '2026-01-30', label: 'Fin du 2ème trimestre', type: 'fin_trim', labelEn: 'End of 2nd term' },
  { date: '2026-01-31', label: 'Vacances du 2ème trimestre', type: 'vacances', labelEn: 'Mid-year holidays' },
  { date: '2026-02-09', label: 'Reprise des cours', type: 'rentree', labelEn: 'Classes resume' },
  // Trimestre 3 & Examens nationaux
  { date: '2026-03-30', label: 'Début des révisions BEPC', type: 'examen', labelEn: 'BEPC revision begins' },
  { date: '2026-04-06', label: 'Vacances de Pâques', type: 'vacances', labelEn: 'Easter holidays' },
  { date: '2026-04-20', label: 'Reprise — 3ème trimestre', type: 'rentree', labelEn: 'Classes resume — 3rd term' },
  { date: '2026-05-20', label: 'Épreuves BEPC (1ère session)', type: 'bepc', labelEn: 'BEPC exams — 1st session' },
  { date: '2026-05-27', label: 'Fin des épreuves BEPC', type: 'bepc', labelEn: 'BEPC exams end' },
  { date: '2026-06-08', label: 'Probatoire — 1ère partie', type: 'bac', labelEn: 'Probatoire — Part 1' },
  { date: '2026-06-15', label: 'BAC — 1ère partie', type: 'bac', labelEn: 'Baccalauréat — Part 1' },
  { date: '2026-06-22', label: 'BAC — 2ème partie', type: 'bac', labelEn: 'Baccalauréat — Part 2' },
  { date: '2026-07-03', label: 'Fin de l\'année scolaire 2025-2026', type: 'fin_trim', labelEn: 'End of school year 2025-2026' },
];

const TYPE_CONFIG = {
  rentree:   { color: '#2563eb', bg: '#eff6ff', icon: '🏫', label: 'Rentrée / Reprise',    labelEn: 'Back to school' },
  vacances:  { color: '#f59e0b', bg: '#fffbeb', icon: '🌴', label: 'Vacances',              labelEn: 'Holidays' },
  examen:    { color: '#7c3aed', bg: '#f5f3ff', icon: '📝', label: 'Compositions',          labelEn: 'Exams' },
  bepc:      { color: '#dc2626', bg: '#fef2f2', icon: '🎓', label: 'BEPC',                  labelEn: 'BEPC' },
  bac:       { color: '#0f766e', bg: '#f0fdfa', icon: '🏆', label: 'BAC / Probatoire',      labelEn: 'BAC / Probatoire' },
  fin_trim:  { color: '#16a34a', bg: '#f0fdf4', icon: '✅', label: 'Fin de trimestre',      labelEn: 'End of term' },
};

const MONTHS_FR = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const Calendar = () => {
  const { i18n } = useTranslation();
  const lang = i18n.language;

  const today = new Date();
  const [year, setYear] = useState(today.getMonth() >= 8 ? today.getFullYear() : today.getFullYear() - 1);
  const [month, setMonth] = useState(today.getMonth());

  const months = lang === 'en' ? MONTHS_EN : MONTHS_FR;

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  // Days in current month
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const blanks = (firstDay + 6) % 7; // Monday start

  // Events for current month
  const monthEvents = EVENTS.filter(e => {
    const d = new Date(e.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  // Events by day
  const eventsByDay = {};
  monthEvents.forEach(e => {
    const day = new Date(e.date).getDate();
    if (!eventsByDay[day]) eventsByDay[day] = [];
    eventsByDay[day].push(e);
  });

  // Upcoming events (next 90 days)
  const upcoming = EVENTS.filter(e => {
    const d = new Date(e.date);
    const diff = (d - today) / 86400000;
    return diff >= -1 && diff <= 90;
  }).sort((a, b) => new Date(a.date) - new Date(b.date));

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const isToday = (day) => {
    const d = new Date(year, month, day);
    return d.toDateString() === today.toDateString();
  };

  return (
    <div className="cal-page">
      <Navbar title={lang === 'en' ? 'School Calendar' : 'Calendrier scolaire'} />

      <div className="cal-body">
        {/* Header */}
        <div className="cal-top">
          <div>
            <h1 className="cal-title">
              {lang === 'en' ? '📅 Official School Calendar' : '📅 Calendrier scolaire officiel'}
            </h1>
            <p className="cal-sub">
              {lang === 'en'
                ? 'Academic year 2025–2026 — MINESEC Cameroon'
                : 'Année scolaire 2025–2026 — MINESEC Cameroun'}
            </p>
          </div>
          <div className="cal-legend">
            {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
              <span key={key} className="cal-legend-item" style={{ color: cfg.color }}>
                {cfg.icon} {lang === 'en' ? cfg.labelEn : cfg.label}
              </span>
            ))}
          </div>
        </div>

        <div className="cal-grid-layout">
          {/* Calendrier mensuel */}
          <div className="cal-main">
            <div className="cal-nav">
              <button className="cal-nav-btn" onClick={prevMonth}>‹</button>
              <h2 className="cal-month-title">{months[month]} {year}</h2>
              <button className="cal-nav-btn" onClick={nextMonth}>›</button>
            </div>

            <div className="cal-weekdays">
              {(lang === 'en'
                ? ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
                : ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim']
              ).map(d => <div key={d} className="cal-wd">{d}</div>)}
            </div>

            <div className="cal-days">
              {Array(blanks).fill(null).map((_, i) => (
                <div key={`b${i}`} className="cal-day blank" />
              ))}
              {Array(daysInMonth).fill(null).map((_, i) => {
                const day = i + 1;
                const dayEvents = eventsByDay[day] || [];
                return (
                  <div key={day} className={`cal-day ${isToday(day) ? 'today' : ''} ${dayEvents.length > 0 ? 'has-event' : ''}`}>
                    <span className="cal-day-num">{day}</span>
                    {dayEvents.map((e, idx) => {
                      const cfg = TYPE_CONFIG[e.type];
                      return (
                        <div key={idx} className="cal-event-dot" style={{ background: cfg.color }} title={lang === 'en' ? e.labelEn : e.label}>
                          {cfg.icon}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Événements à venir */}
          <aside className="cal-upcoming">
            <h3 className="cal-upcoming-title">
              {lang === 'en' ? '⏰ Upcoming events' : '⏰ Événements à venir'}
            </h3>
            {upcoming.length === 0 ? (
              <p className="cal-no-upcoming">
                {lang === 'en' ? 'No upcoming events in the next 90 days.' : 'Aucun événement dans les 90 prochains jours.'}
              </p>
            ) : (
              <div className="cal-upcoming-list">
                {upcoming.map((e, idx) => {
                  const cfg = TYPE_CONFIG[e.type];
                  const daysLeft = Math.round((new Date(e.date) - today) / 86400000);
                  return (
                    <div key={idx} className="cal-upcoming-item" style={{ borderLeftColor: cfg.color }}>
                      <div className="cal-up-icon" style={{ background: cfg.bg, color: cfg.color }}>{cfg.icon}</div>
                      <div className="cal-up-content">
                        <div className="cal-up-label">{lang === 'en' ? e.labelEn : e.label}</div>
                        <div className="cal-up-date">{formatDate(e.date)}</div>
                      </div>
                      <div className="cal-up-days" style={{ color: daysLeft <= 7 ? '#dc2626' : cfg.color }}>
                        {daysLeft === 0 ? (lang === 'en' ? 'Today' : "Aujourd'hui")
                          : daysLeft < 0 ? (lang === 'en' ? 'Past' : 'Passé')
                          : `J-${daysLeft}`}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Toutes les dates */}
            <details className="cal-all-dates">
              <summary>{lang === 'en' ? 'All dates 2025-2026' : 'Toutes les dates 2025-2026'}</summary>
              <div className="cal-all-list">
                {EVENTS.map((e, idx) => {
                  const cfg = TYPE_CONFIG[e.type];
                  return (
                    <div key={idx} className="cal-all-item">
                      <span className="cal-all-icon">{cfg.icon}</span>
                      <div>
                        <div className="cal-all-label">{lang === 'en' ? e.labelEn : e.label}</div>
                        <div className="cal-all-date">{formatDate(e.date)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </details>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
