import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import './MyEnrollments.css';

const STATUS_CONFIG = {
  PENDING:  { label: 'En attente',  labelEn: 'Pending',  color: '#f59e0b', bg: '#fffbeb', icon: '⏳' },
  ACCEPTED: { label: 'Acceptée',    labelEn: 'Accepted', color: '#16a34a', bg: '#f0fdf4', icon: '✅' },
  REJECTED: { label: 'Refusée',     labelEn: 'Rejected', color: '#dc2626', bg: '#fef2f2', icon: '❌' },
};

const MyEnrollments = () => {
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const lang = i18n.language;

  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const userEmail = localStorage.getItem('userEmail') || '';

  useEffect(() => {
    if (!userEmail) return;
    api.get(`/enrollments/my?email=${encodeURIComponent(userEmail)}`)
      .then(r => setEnrollments(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [userEmail]);

  const t = (fr, en) => lang === 'en' ? en : fr;

  const formatDate = (d) => d
    ? new Date(d).toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—';

  return (
    <div className="enrl-page">
      <Navbar title={t('Mes inscriptions', 'My Enrolments')} />

      <div className="enrl-body">
        <div className="enrl-header">
          <button className="enrl-back" onClick={() => navigate('/dashboard')}>← {t('Retour', 'Back')}</button>
          <div>
            <h1 className="enrl-title">{t('Mes demandes d\'inscription', 'My Enrolment Requests')}</h1>
            <p className="enrl-sub">{t('Suivez l\'état de vos demandes d\'inscription scolaire', 'Track the status of your school enrolment requests')}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="enrl-stats">
          <div className="enrl-stat">
            <span className="enrl-stat-n">{enrollments.length}</span>
            <span className="enrl-stat-l">{t('Demandes envoyées', 'Requests sent')}</span>
          </div>
          <div className="enrl-stat pending">
            <span className="enrl-stat-n">{enrollments.filter(e => e.status === 'PENDING').length}</span>
            <span className="enrl-stat-l">⏳ {t('En attente', 'Pending')}</span>
          </div>
          <div className="enrl-stat accepted">
            <span className="enrl-stat-n">{enrollments.filter(e => e.status === 'ACCEPTED').length}</span>
            <span className="enrl-stat-l">✅ {t('Acceptées', 'Accepted')}</span>
          </div>
        </div>

        {loading ? (
          <div className="enrl-loading">
            {[1,2,3].map(i => <div key={i} className="enrl-skeleton" />)}
          </div>
        ) : enrollments.length === 0 ? (
          <div className="enrl-empty">
            <div className="enrl-empty-icon">🎓</div>
            <h3>{t('Aucune demande d\'inscription', 'No enrolment requests yet')}</h3>
            <p>{t('Visitez une fiche d\'établissement et cliquez sur "S\'inscrire" pour envoyer une demande.',
                   'Visit a school page and click "Enrol" to send a request.')}</p>
            <button className="enrl-btn-primary" onClick={() => navigate('/dashboard')}>
              {t('Parcourir les écoles', 'Browse schools')}
            </button>
          </div>
        ) : (
          <div className="enrl-list">
            {enrollments.slice().reverse().map(enr => {
              const cfg = STATUS_CONFIG[enr.status] || STATUS_CONFIG.PENDING;
              return (
                <div key={enr.id} className="enrl-card">
                  <div className="enrl-card-status-bar" style={{ background: cfg.color }} />
                  <div className="enrl-card-body">
                    <div className="enrl-card-top">
                      <div className="enrl-card-school">
                        <div className="enrl-school-icon">🏫</div>
                        <div>
                          <div className="enrl-school-name">
                            {enr.school?.name || t('École inconnue', 'Unknown school')}
                          </div>
                          <div className="enrl-school-city">
                            📍 {enr.school?.city || '—'}
                          </div>
                        </div>
                      </div>
                      <div className="enrl-status-badge" style={{ color: cfg.color, background: cfg.bg }}>
                        {cfg.icon} {lang === 'en' ? cfg.labelEn : cfg.label}
                      </div>
                    </div>

                    <div className="enrl-card-details">
                      <div className="enrl-detail">
                        <span className="enrl-detail-label">{t('Élève', 'Student')}</span>
                        <span className="enrl-detail-val">{enr.studentName}</span>
                      </div>
                      <div className="enrl-detail">
                        <span className="enrl-detail-label">{t('Classe souhaitée', 'Desired class')}</span>
                        <span className="enrl-detail-val">{enr.desiredClass}</span>
                      </div>
                      <div className="enrl-detail">
                        <span className="enrl-detail-label">{t('Contact parent', 'Parent contact')}</span>
                        <span className="enrl-detail-val">{enr.parentPhone ? `+237 ${enr.parentPhone}` : '—'}</span>
                      </div>
                      <div className="enrl-detail">
                        <span className="enrl-detail-label">{t('Date de demande', 'Request date')}</span>
                        <span className="enrl-detail-val">{formatDate(enr.createdAt)}</span>
                      </div>
                    </div>

                    {enr.status === 'PENDING' && (
                      <div className="enrl-pending-note">
                        ℹ️ {t('Votre demande est en cours d\'examen. L\'établissement vous contactera sous 48-72h.',
                              'Your request is under review. The school will contact you within 48-72h.')}
                      </div>
                    )}
                    {enr.status === 'ACCEPTED' && (
                      <div className="enrl-accepted-note">
                        🎉 {t('Félicitations ! Votre demande a été acceptée. L\'établissement va vous contacter pour la suite.',
                              'Congratulations! Your request has been accepted. The school will contact you for next steps.')}
                      </div>
                    )}
                    {enr.status === 'REJECTED' && (
                      <div className="enrl-rejected-note">
                        {t('Votre demande n\'a pas été retenue pour cette session. Vous pouvez en soumettre une nouvelle.',
                           'Your request was not accepted for this session. You may submit a new one.')}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyEnrollments;
