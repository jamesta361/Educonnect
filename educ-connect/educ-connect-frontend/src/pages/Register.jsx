import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axiosConfig';
import Logo from '../components/Logo';
import './Login.css';

const Register = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ nom: '', email: '', telephone: '', password: '' });
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleInit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/register/init', { email: formData.email });
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'envoi du code.");
    } finally { setLoading(false); }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register/verify', { ...formData, otp, role: 'USER' });
      const { token, role, email, nom } = res.data;
      localStorage.setItem('accessToken', token);
      localStorage.setItem('userRole', role);
      localStorage.setItem('userEmail', email);
      localStorage.setItem('userName', nom);
      navigate(role === 'ADMIN' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Code incorrect ou expiré.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-layout">
      <aside className="auth-hero">
        <div className="hero-inner">
          <div className="hero-logo">
            <Logo size={56} />
            <span className="hero-brand"><span>Educ</span><span className="hero-connect">Connect</span></span>
          </div>
          <h1 className="hero-headline">Rejoignez la communauté EducConnect</h1>
          <p className="hero-sub">Inscription simple et sécurisée en 2 étapes — votre adresse email est vérifiée par code OTP.</p>
          <ul className="hero-features">
            <li><span className="feat-icon">✅</span> Inscription gratuite et rapide</li>
            <li><span className="feat-icon">📧</span> Vérification par email (OTP)</li>
            <li><span className="feat-icon">🎓</span> Accès aux listes de toutes les classes</li>
            <li><span className="feat-icon">🗺️</span> Carte des établissements du Cameroun</li>
          </ul>
        </div>
        <div className="hero-bg-circles">
          <div className="circle c1" /><div className="circle c2" /><div className="circle c3" />
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>{step === 1 ? t('auth.register_title') : t('auth.verify_title')}</h2>
            <p>{step === 1 ? t('auth.register_sub') : `Code envoyé à ${formData.email}`}</p>
          </div>

          {/* Indicateur d'étapes */}
          <div className="step-track">
            <div className={`step-dot ${step >= 1 ? 'active' : 'idle'}`}>1</div>
            <div className={`step-line ${step === 2 ? 'done' : ''}`} />
            <div className={`step-dot ${step === 2 ? 'active' : 'idle'}`}>2</div>
          </div>

          {error && <div className="auth-error">{error}</div>}

          {step === 1 ? (
            <form onSubmit={handleInit} className="auth-form">
              <div className="field">
                <label>{t('auth.fullname')}</label>
                <input type="text" name="nom" placeholder="Jean Dupont" required onChange={handleChange} />
              </div>
              <div className="field">
                <label>{t('auth.email')}</label>
                <input type="email" name="email" placeholder="vous@exemple.com" required onChange={handleChange} />
              </div>
              <div className="field">
                <label>{t('auth.phone')}</label>
                <input type="tel" name="telephone" placeholder="6XXXXXXXX" required pattern="[0-9]{9}" onChange={handleChange} />
                <small style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>9 chiffres sans espaces ni indicatif</small>
              </div>
              <div className="field">
                <label>{t('auth.password')}</label>
                <input type="password" name="password" placeholder="••••••••" required minLength={6} onChange={handleChange} />
              </div>
              <button type="submit" className="auth-btn" disabled={loading}>
                {loading ? <span className="btn-spinner" /> : t('auth.send_otp')}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="auth-form">
              <p className="otp-hint">
                Un code à 6 chiffres a été envoyé à <strong>{formData.email}</strong>. Entrez-le ci-dessous pour finaliser votre inscription.
              </p>
              <div className="field otp-input">
                <label>{t('auth.otp_label')}</label>
                <input type="text" inputMode="numeric" maxLength={6} placeholder="000000" required onChange={e => setOtp(e.target.value)} />
              </div>
              <button type="submit" className="auth-btn" disabled={loading}>
                {loading ? <span className="btn-spinner" /> : t('auth.confirm_btn')}
              </button>
              <button type="button" className="btn-ghost" onClick={() => { setStep(1); setError(''); }}>
                {t('auth.back_info')}
              </button>
            </form>
          )}

          <p className="auth-switch">{t('auth.already_account')} <a href="/login">{t('auth.login_btn')}</a></p>
        </div>
      </main>
    </div>
  );
};

export default Register;
