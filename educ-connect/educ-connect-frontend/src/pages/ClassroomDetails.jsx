import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import './ClassroomDetails.css';

const ClassroomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [classroom, setClassroom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/classrooms/${id}`)
      .then(r => setClassroom(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="cls-page"><Navbar /><div className="cls-loader">Chargement de la classe…</div></div>
  );
  if (!classroom) return (
    <div className="cls-page"><Navbar /><div className="cls-error">Classe introuvable.</div></div>
  );

  const total = classroom.supplies?.reduce((s, sup) => s + parseFloat(sup.price || 0), 0) ?? 0;

  return (
    <div className="cls-page">
      <Navbar title={classroom.name} />

      <div className="cls-body">
        {/* Header */}
        <div className="cls-header-card">
          <button className="cls-back" onClick={() => navigate(-1)}>← Retour</button>
          <div className="cls-header-content">
            <div className="cls-header-icon">📖</div>
            <div>
              <h1 className="cls-title">{classroom.name}</h1>
              <p className="cls-sub">{classroom.supplies?.length || 0} fourniture{(classroom.supplies?.length || 0) !== 1 ? 's' : ''} référencée{(classroom.supplies?.length || 0) !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="cls-totals">
            <div className="cls-total-box">
              <span className="cls-total-num">{classroom.supplies?.length || 0}</span>
              <span className="cls-total-label">Articles</span>
            </div>
            <div className="cls-total-box primary">
              <span className="cls-total-num">{total.toLocaleString('fr-FR')} XAF</span>
              <span className="cls-total-label">Budget estimé</span>
            </div>
          </div>
        </div>

        {/* Liste fournitures */}
        <div className="cls-supply-card">
          <h2 className="cls-supply-title">Liste des fournitures scolaires</h2>
          {classroom.supplies && classroom.supplies.length > 0 ? (
            <>
              <div className="cls-supply-header-row">
                <span>#</span>
                <span>Article</span>
                <span>Prix</span>
              </div>
              <div className="cls-supply-list">
                {classroom.supplies.map((sup, idx) => (
                  <div key={sup.id} className="cls-supply-row">
                    <span className="cls-supply-idx">{idx + 1}</span>
                    <span className="cls-supply-name">{sup.name}</span>
                    <span className="cls-supply-price">
                      {sup.price ? `${parseFloat(sup.price).toLocaleString('fr-FR')} XAF` : '—'}
                    </span>
                  </div>
                ))}
              </div>
              <div className="cls-supply-total-row">
                <span>Total estimé</span>
                <span>{total.toLocaleString('fr-FR')} XAF</span>
              </div>
            </>
          ) : (
            <div className="cls-empty">
              <span>📋</span>
              <p>Aucune fourniture enregistrée pour cette classe.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClassroomDetails;
