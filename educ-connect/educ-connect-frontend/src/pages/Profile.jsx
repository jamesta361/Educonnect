import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import { useToast } from '../context/ToastContext';
import api from '../api/axiosConfig';
import './Profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useTranslation();

  const [nom,   setNom]   = useState(localStorage.getItem('userName')  || '');
  const email             =          localStorage.getItem('userEmail')  || '';
  const role              =          localStorage.getItem('userRole')   || 'USER';

  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [tab,    setTab]    = useState('info');

  const handleSaveInfo = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/profile', { email, nom });
      localStorage.setItem('userName', nom);
      toast.success(t('profile.save'));
    } catch {
      toast.error('Impossible de mettre à jour le profil.');
    } finally { setSaving(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.next !== pwForm.confirm) {
      toast.error('Les mots de passe ne correspondent pas.');
      return;
    }
    if (pwForm.next.length < 6) {
      toast.warning('Le mot de passe doit faire au moins 6 caractères.');
      return;
    }
    setSaving(true);
    try {
      await api.put('/auth/change-password', { email, currentPassword: pwForm.current, newPassword: pwForm.next });
      toast.success(t('profile.change_password'));
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Mot de passe actuel incorrect.');
    } finally { setSaving(false); }
  };

  const initial = nom.charAt(0).toUpperCase();

  return (
    <div className="prf-page">
      <Navbar title={t('profile.title')} />

      <div className="prf-body">
        <div className="prf-header">
          <button className="prf-back" onClick={() => navigate('/dashboard')}>{t('profile.back')}</button>
        </div>

        <div className="prf-card-top">
          <div className="prf-avatar">{initial}</div>
          <div>
            <h1 className="prf-name">{nom}</h1>
            <p className="prf-email">{email}</p>
            <span className={`prf-role-badge ${role === 'ADMIN' ? 'admin' : ''}`}>
              {role === 'ADMIN' ? t('profile.admin_badge') : t('profile.user_badge')}
            </span>
          </div>
        </div>

        {/* Onglets */}
        <div className="prf-tabs">
          <button className={`prf-tab ${tab === 'info' ? 'active' : ''}`} onClick={() => setTab('info')}>
            {t('profile.tab_info')}
          </button>
          <button className={`prf-tab ${tab === 'password' ? 'active' : ''}`} onClick={() => setTab('password')}>
            {t('profile.tab_password')}
          </button>
        </div>

        {tab === 'info' ? (
          <div className="prf-section">
            <form onSubmit={handleSaveInfo} className="prf-form">
              <div className="prf-field">
                <label>{t('profile.fullname')}</label>
                <input type="text" value={nom} onChange={e => setNom(e.target.value)} required />
              </div>
              <div className="prf-field">
                <label>{t('profile.email')}</label>
                <input type="email" value={email} disabled className="disabled" />
                <small>{t('profile.email_note')}</small>
              </div>
              <div className="prf-field">
                <label>{t('profile.role')}</label>
                <input type="text" value={role === 'ADMIN' ? t('profile.role_admin') : t('profile.role_user')} disabled className="disabled" />
              </div>
              <button type="submit" className="prf-btn" disabled={saving}>
                {saving ? t('profile.saving') : t('profile.save')}
              </button>
            </form>
          </div>
        ) : (
          <div className="prf-section">
            <form onSubmit={handleChangePassword} className="prf-form">
              <div className="prf-field">
                <label>{t('profile.current_password')}</label>
                <input type="password" value={pwForm.current} required
                  onChange={e => setPwForm({...pwForm, current: e.target.value})} />
              </div>
              <div className="prf-field">
                <label>{t('profile.new_password')}</label>
                <input type="password" value={pwForm.next} required minLength={6}
                  onChange={e => setPwForm({...pwForm, next: e.target.value})} />
              </div>
              <div className="prf-field">
                <label>{t('profile.confirm_password')}</label>
                <input type="password" value={pwForm.confirm} required
                  onChange={e => setPwForm({...pwForm, confirm: e.target.value})} />
              </div>
              <button type="submit" className="prf-btn" disabled={saving}>
                {saving ? t('profile.changing') : t('profile.change_password')}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
