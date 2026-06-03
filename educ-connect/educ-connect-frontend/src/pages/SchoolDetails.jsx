import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import './SchoolDetails.css';

const SchoolDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchoolDetails = async () => {
      try {
        const response = await api.get(`/schools/${id}`);
        setSchool(response.data);
      } catch (err) {
        console.error("Erreur détails:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSchoolDetails();
  }, [id]);

  if (loading) return <div className="details-loader">Chargement des informations...</div>;
  if (!school) return <div className="details-error">Établissement introuvable.</div>;

  return (
    <div className="school-details-page">
      {/* Bouton retour flottant */}
      <button className="floating-back-btn" onClick={() => navigate('/dashboard')}>
        ← Dashboard
      </button>

      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-image-container">
          <img src={school.imageUrl} alt={school.name} className="hero-full-img" />
          <div className="hero-gradient"></div>
        </div>
        <div className="hero-content">
          <span className="location-pill">📍 {school.city}</span>
          <h1>{school.name}</h1>
        </div>
      </div>

      <div className="content-wrapper">
        <div className="main-info-grid">
          
          {/* Colonne Gauche : Biographie */}
          <section className="info-card bio-card">
            <h2 className="section-title">À propos</h2>
            <p className="bio-content">
              {school.biography || "Bienvenue au " + school.name + ". Cet établissement s'engage à fournir une éducation de qualité et un environnement d'apprentissage stimulant pour tous ses élèves."}
            </p>
          </section>

          {/* Colonne Droite : Statistiques rapides */}
          <aside className="stats-sidebar">
            <div className="stat-box">
              <span className="stat-number">{school.classrooms?.length || 0}</span>
              <span className="stat-label">Classes</span>
            </div>
            <div className="stat-box">
              <span className="stat-number">24/7</span>
              <span className="stat-label">Accès Portail</span>
            </div>
          </aside>
        </div>

        {/* Section Salles de classe */}
        <section className="classrooms-section">
          <h2 className="section-title">Salles de classe</h2>
          <div className="classrooms-list">
            {school.classrooms && school.classrooms.length > 0 ? (
              school.classrooms.map((cls) => (
                <div key={cls.id} className="modern-class-item">
                  <div className="class-icon-wrapper">📖</div>
                  <div className="class-details">
                    <h3>{cls.name}</h3>
                    <p>{cls.supplies?.length || 0} Fournitures listées</p>
                  </div>
                  <button className="enter-class-btn">Explorer →</button>
                </div>
              ))
            ) : (
              <p className="empty-msg">Aucune classe n'est encore enregistrée pour cet établissement.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default SchoolDetails;