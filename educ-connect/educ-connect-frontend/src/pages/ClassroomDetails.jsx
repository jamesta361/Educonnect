import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import './ClassroomDetails.css';

const ClassroomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [classroom, setClassroom] = useState(null);
  const [loading, setLoading] = useState(true);
  const { cart, addItem } = useCart();
  const toast = useToast();
  const { t } = useTranslation();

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
  const cartIds = new Set(cart.filter(i => i.type === 'supply' || !i.type).map(i => i.id));

  const handlePrint = () => {
    const w = window.open('', '_blank');
    const rows = classroom.supplies?.map((s, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${s.name}</td>
        <td>${parseFloat(s.price || 0).toLocaleString('fr-FR')} XAF</td>
      </tr>`).join('') || '';
    w.document.write(`<!DOCTYPE html><html lang="fr"><head>
      <meta charset="UTF-8"/><title>Fournitures – ${classroom.name}</title>
      <style>
        body{font-family:Arial,sans-serif;padding:2rem;color:#0f172a}
        h1{font-size:1.4rem;margin-bottom:0.25rem}
        p{color:#64748b;font-size:0.85rem;margin-bottom:1.5rem}
        table{width:100%;border-collapse:collapse;font-size:0.9rem}
        th{background:#4f46e5;color:#fff;padding:0.6rem 1rem;text-align:left}
        td{padding:0.55rem 1rem;border-bottom:1px solid #e2e8f0}
        tr:nth-child(even) td{background:#f8fafc}
        tfoot td{font-weight:bold;border-top:2px solid #4f46e5;padding-top:0.75rem}
        .footer{margin-top:2rem;font-size:0.75rem;color:#94a3b8;text-align:center}
      </style>
    </head><body>
      <h1>Liste de fournitures — ${classroom.name}</h1>
      <p>EducConnect · Plateforme scolaire du Cameroun · Imprimé le ${new Date().toLocaleDateString('fr-FR')}</p>
      <table>
        <thead><tr><th>#</th><th>Article</th><th>Prix estimé</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><td colspan="2">Total estimé</td><td>${total.toLocaleString('fr-FR')} XAF</td></tr></tfoot>
      </table>
      <div class="footer">EducConnect — Le portail scolaire numérique du Cameroun</div>
    </body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); w.close(); }, 400);
  };

  const addAll = () => {
    let added = 0;
    classroom.supplies?.forEach(sup => {
      if (!cartIds.has(sup.id)) { addItem({ ...sup, classroomName: classroom.name }); added++; }
    });
    toast.success(`${added} article${added !== 1 ? 's' : ''} ajouté${added !== 1 ? 's' : ''} au panier`);
    navigate('/cart');
  };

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
              <span className="cls-total-label">{t('classroom.articles')}</span>
            </div>
            <div className="cls-total-box primary">
              <span className="cls-total-num">{total.toLocaleString('fr-FR')} XAF</span>
              <span className="cls-total-label">{t('classroom.budget')}</span>
            </div>
          </div>
        </div>

        {/* Liste fournitures */}
        <div className="cls-supply-card">
          <div className="cls-supply-card-header">
            <h2 className="cls-supply-title-inline">{t('classroom.supplies')}</h2>
            {classroom.supplies?.length > 0 && (
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button className="cls-print-btn" onClick={handlePrint}>
                  {t('classroom.print')}
                </button>
                <button className="cls-add-all-btn" onClick={addAll}>
                  {t('classroom.add_all')}
                </button>
              </div>
            )}
          </div>
          {classroom.supplies && classroom.supplies.length > 0 ? (
            <>
              <div className="cls-supply-header-row">
                <span>#</span>
                <span>Article</span>
                <span>Prix</span>
                <span>Panier</span>
              </div>
              <div className="cls-supply-list">
                {classroom.supplies.map((sup, idx) => {
                  const inCart = cartIds.has(sup.id);
                  return (
                    <div key={sup.id} className={`cls-supply-row ${inCart ? 'in-cart' : ''}`}>
                      <span className="cls-supply-idx">{idx + 1}</span>
                      <span className="cls-supply-name">{sup.name}</span>
                      <span className="cls-supply-price">
                        {sup.price ? `${parseFloat(sup.price).toLocaleString('fr-FR')} XAF` : '—'}
                      </span>
                      <button
                        className={`cls-cart-btn ${inCart ? 'added' : ''}`}
                        onClick={() => {
                          if (!inCart) {
                            addItem({ ...sup, classroomName: classroom.name });
                            toast.success(`"${sup.name}" ajouté au panier`);
                          }
                        }}
                        title={inCart ? 'Déjà dans le panier' : 'Ajouter au panier'}
                      >
                        {inCart ? '✓' : '+'}
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="cls-supply-total-row">
                <span>{t('classroom.total')}</span>
                <span>{total.toLocaleString('fr-FR')} XAF</span>
              </div>
            </>
          ) : (
            <div className="cls-empty">
              <span>📋</span>
              <p>{t('classroom.empty')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClassroomDetails;
