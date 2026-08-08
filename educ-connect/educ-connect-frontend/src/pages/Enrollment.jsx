import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import { useToast } from '../context/ToastContext';
import api from '../api/axiosConfig';
import './Enrollment.css';

const Enrollment = () => {
  const { schoolId, schoolName } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const toast = useToast();

  const [form, setForm] = useState({
    studentName: '', parentName: '', parentPhone: '', parentEmail: '', desiredClass: ''
  });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/enrollments', { ...form, schoolId });
      setDone(true);
      toast.success(t('enrollment.success'));
    } catch {
      toast.error(t('enrollment.error'));
    } finally { setLoading(false); }
  };

  return (
    <div className="enr-page">
      <Navbar />
      <div className="enr-body">
        <button className="enr-back" onClick={() => navigate(-1)}>← Retour</button>

        {done ? (
          <div className="enr-success">
            <div className="enr-success-icon">✅</div>
            <h2>Demande envoyée !</h2>
            <p>{t('enrollment.success')}</p>
            <button className="enr-btn" onClick={() => navigate('/dashboard')}>Retour à l'accueil</button>
          </div>
        ) : (
          <div className="enr-card">
            <div className="enr-header">
              <div className="enr-header-icon">🎓</div>
              <div>
                <h1 className="enr-title">{t('enrollment.title')}</h1>
                {schoolName && <p className="enr-school-name">📍 {decodeURIComponent(schoolName)}</p>}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="enr-form">
              <div className="enr-section-title">Informations de l'élève</div>
              <div className="enr-field">
                <label>{t('enrollment.student_name')} *</label>
                <input name="studentName" value={form.studentName} onChange={handleChange} required placeholder="Prénom et Nom de l'élève" />
              </div>
              <div className="enr-field">
                <label>{t('enrollment.desired_class')} *</label>
                <select name="desiredClass" value={form.desiredClass} onChange={handleChange} required>
                  <option value="">-- Sélectionner une classe --</option>
                  <optgroup label="Système francophone">
                    <option>6ème</option><option>5ème</option><option>4ème</option>
                    <option>3ème</option><option>2nde</option><option>1ère</option><option>Terminale</option>
                  </optgroup>
                  <optgroup label="Système anglophone">
                    <option>Form 1</option><option>Form 2</option><option>Form 3</option>
                    <option>Form 4</option><option>Form 5</option>
                    <option>Lower Sixth</option><option>Upper Sixth</option>
                  </optgroup>
                </select>
              </div>

              <div className="enr-section-title">Informations du parent / tuteur</div>
              <div className="enr-field">
                <label>{t('enrollment.parent_name')} *</label>
                <input name="parentName" value={form.parentName} onChange={handleChange} required placeholder="Prénom et Nom du parent" />
              </div>
              <div className="enr-row">
                <div className="enr-field">
                  <label>{t('enrollment.parent_phone')} *</label>
                  <div className="enr-phone-wrap">
                    <span>+237</span>
                    <input name="parentPhone" value={form.parentPhone} onChange={handleChange}
                      required placeholder="6XXXXXXXX" maxLength={9}
                      pattern="[0-9]{9}" />
                  </div>
                </div>
                <div className="enr-field">
                  <label>{t('enrollment.parent_email')}</label>
                  <input type="email" name="parentEmail" value={form.parentEmail} onChange={handleChange} placeholder="parent@email.com" />
                </div>
              </div>

              <div className="enr-info-box">
                ℹ️ Votre demande sera examinée par l'établissement. Vous serez contacté par téléphone ou email pour la suite de la procédure.
              </div>

              <button type="submit" className="enr-btn" disabled={loading}>
                {loading ? 'Envoi en cours…' : t('enrollment.submit')}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Enrollment;
