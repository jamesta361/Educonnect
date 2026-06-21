import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import './SchoolDetails.css';

const SchoolDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/schools/${id}`)
      .then(r => setSchool(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="sd-page">
      <Navbar />
      <div className="sd-loader">Chargement de l'établissement…</div>
    </div>
  );

  if (!school) return (
    <div className="sd-page">
      <Navbar />
      <div className="sd-error">Établissement introuvable.</div>
    </div>
  );

  const totalSupplies = school.classrooms?.reduce((s, c) => s + (c.supplies?.length || 0), 0) ?? 0;

  return (
    <div className="sd-page">
      <Navbar title={school.name} />

      {/* Hero */}
      <div className="sd-hero">
        {school.imageUrl
          ? <img src={school.imageUrl} alt={school.name} className="sd-hero-img" />
          : <div className="sd-hero-placeholder">🏫</div>
        }
        <div className="sd-hero-overlay" />
        <div className="sd-hero-content">
          <span className="sd-city-pill">📍 {school.city}</span>
          <h1 className="sd-hero-title">{school.name}</h1>
          <div className="sd-hero-meta">
            <span>{school.classrooms?.length || 0} classes</span>
            <span className="sd-dot">·</span>
            <span>{totalSupplies} fournitures référencées</span>
          </div>
        </div>
      </div>

      {/* Contenu */}
      <div className="sd-body">
        <div className="sd-grid">

          {/* Colonne principale */}
          <div className="sd-main">
            {/* À propos */}
            <section className="sd-card">
              <h2 className="sd-section-title">À propos</h2>
              <p className="sd-bio">
                {school.biography ||
                  `Bienvenue au ${school.name}, un établissement scolaire de référence à ${school.city}. Cet établissement s'engage à offrir une éducation de qualité dans un environnement propice à l'apprentissage et au développement personnel de chaque élève.`}
              </p>
            </section>

            {/* Localisation */}
            <section className="sd-card">
              <h2 className="sd-section-title">Localisation</h2>
              <div className="sd-map-placeholder">
                <div className="sd-map-icon">📍</div>
                <div>
                  <div className="sd-map-name">{school.name}</div>
                  <div className="sd-map-city">{school.city}, Cameroun</div>
                </div>
              </div>
            </section>

            {/* Classes */}
            <section className="sd-card">
              <h2 className="sd-section-title">
                Salles de classe
                <span className="sd-badge">{school.classrooms?.length || 0}</span>
              </h2>

              {school.classrooms && school.classrooms.length > 0 ? (
                <div className="sd-class-list">
                  {school.classrooms.map((cls, idx) => (
                    <div key={cls.id} className="sd-class-item">
                      <div className="sd-class-num">{idx + 1}</div>
                      <div className="sd-class-info">
                        <span className="sd-class-name">{cls.name}</span>
                        <span className="sd-class-supplies">
                          {cls.supplies?.length || 0} fourniture{(cls.supplies?.length || 0) !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <button
                        className="sd-explore-btn"
                        onClick={() => navigate(`/classroom/${cls.id}`)}
                      >
                        Explorer →
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="sd-empty">Aucune classe enregistrée pour cet établissement.</p>
              )}
            </section>
          </div>

          {/* Sidebar stats */}
          <aside className="sd-sidebar">
            <div className="sd-stat-card">
              <div className="sd-stat-icon">📚</div>
              <span className="sd-stat-num">{school.classrooms?.length || 0}</span>
              <span className="sd-stat-label">Classes</span>
            </div>
            <div className="sd-stat-card">
              <div className="sd-stat-icon">📋</div>
              <span className="sd-stat-num">{totalSupplies}</span>
              <span className="sd-stat-label">Fournitures</span>
            </div>
            <div className="sd-stat-card">
              <div className="sd-stat-icon">📍</div>
              <span className="sd-stat-num" style={{ fontSize: '1rem' }}>{school.city}</span>
              <span className="sd-stat-label">Ville</span>
            </div>
            <div className="sd-stat-card">
              <div className="sd-stat-icon">✅</div>
              <span className="sd-stat-num" style={{ fontSize: '1rem', color: 'var(--secondary)' }}>Actif</span>
              <span className="sd-stat-label">Statut</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default SchoolDetails;
