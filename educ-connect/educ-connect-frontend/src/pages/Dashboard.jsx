import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import './Dashboard.css';

const CITIES = ['Toutes', 'Yaoundé', 'Douala'];

const Dashboard = () => {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('Toutes');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/schools')
      .then(r => setSchools(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => schools.filter(s => {
    const matchCity = city === 'Toutes' || s.city === city;
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
                        s.city?.toLowerCase().includes(search.toLowerCase());
    return matchCity && matchSearch;
  }), [schools, city, search]);

  const stats = useMemo(() => ({
    total: schools.length,
    yaounde: schools.filter(s => s.city === 'Yaoundé').length,
    douala:  schools.filter(s => s.city === 'Douala').length,
    classes: schools.reduce((sum, s) => sum + (s.classrooms?.length || 0), 0),
  }), [schools]);

  return (
    <div className="dash-page">
      <Navbar title="Établissements" />

      <div className="dash-body">
        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card"><span className="stat-n">{stats.total}</span><span className="stat-l">Écoles</span></div>
          <div className="stat-card"><span className="stat-n">{stats.yaounde}</span><span className="stat-l">À Yaoundé</span></div>
          <div className="stat-card"><span className="stat-n">{stats.douala}</span><span className="stat-l">À Douala</span></div>
          <div className="stat-card"><span className="stat-n">{stats.classes}</span><span className="stat-l">Classes au total</span></div>
        </div>

        {/* Barre de recherche + filtres */}
        <div className="search-bar-row">
          <div className="search-input-wrap">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input
              className="search-input"
              type="text"
              placeholder="Rechercher un établissement ou une ville…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
          </div>
          <div className="city-tabs">
            {CITIES.map(c => (
              <button key={c} className={`city-tab ${city === c ? 'active' : ''}`} onClick={() => setCity(c)}>{c}</button>
            ))}
          </div>
        </div>

        {/* Grille ou état vide */}
        {loading ? (
          <div className="dash-loading">
            {[1,2,3,4,5,6].map(i => <div key={i} className="card-skeleton" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="dash-empty">
            <span className="empty-icon">🔍</span>
            <p>Aucun établissement trouvé pour "<strong>{search}</strong>"</p>
            <button onClick={() => { setSearch(''); setCity('Toutes'); }}>Réinitialiser</button>
          </div>
        ) : (
          <div className="schools-grid">
            {filtered.map(school => (
              <div key={school.id} className="school-card" onClick={() => navigate(`/school/${school.id}`)}>
                <div className="card-img-wrap">
                  {school.imageUrl
                    ? <img src={school.imageUrl} alt={school.name} className="card-img" />
                    : <div className="card-img-placeholder">🏫</div>
                  }
                  <span className="card-city-badge">📍 {school.city}</span>
                </div>
                <div className="card-body">
                  <h3 className="card-name">{school.name}</h3>
                  {school.biography && (
                    <p className="card-bio">{school.biography.slice(0, 90)}{school.biography.length > 90 ? '…' : ''}</p>
                  )}
                  <div className="card-meta">
                    <span className="meta-item">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                      {school.classrooms?.length || 0} classe{(school.classrooms?.length || 0) !== 1 ? 's' : ''}
                    </span>
                    <span className="meta-status">Actif</span>
                  </div>
                  <button className="card-btn">Voir l'établissement →</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
