import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import './Dashboard.css';

const Dashboard = () => {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSchools = async () => {
      try {
        setLoading(true);
        const response = await api.get('/schools');
        setSchools(response.data);
      } catch (err) {
        console.error("Erreur:", err);
        setError("Impossible de charger les données.");
      } finally {
        setLoading(false);
      }
    };
    fetchSchools();
  }, []);

  if (loading) return <div className="loading-state">Chargement des établissements...</div>;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-title">
          <h1>Établissements</h1>
          <p>Gérez vos écoles et structures académiques</p>
        </div>
        <div className="header-stats">
          <span className="count-badge">{schools.length} Écoles au total</span>
        </div>
      </header>

      <div className="schools-grid">
        {schools.map((school) => (
          <div key={school.id} className="modern-card">
            <div className="card-image-wrapper">
              {school.imageUrl ? (
                <img src={school.imageUrl} alt={school.name} className="card-img" />
              ) : (
                <div className="img-placeholder">🏫</div>
              )}
              <div className="location-tag">📍 {school.city}</div>
            </div>

            <div className="card-content">
              <h3 className="school-title">{school.name}</h3>
              
              <div className="school-info-row">
                <div className="info-item">
                  <span className="info-label">Classes</span>
                  <span className="info-value">{school.classrooms ? school.classrooms.length : 0}</span>
                </div>
                <div className="info-divider"></div>
                <div className="info-item">
                  <span className="info-label">Statut</span>
                  <span className="info-value status-active">Actif</span>
                </div>
              </div>

              <button 
                className="action-btn"
                onClick={() => navigate(`/school/${school.id}`)}
              >
                Ouvrir l'établissement
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;