import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import { useToast } from '../context/ToastContext';
import { useCart } from '../context/CartContext';
import api from '../api/axiosConfig';
import './Payment.css';

const OPERATORS = [
  {
    id: 'mtn',
    name: 'MTN Mobile Money',
    color: '#FFD700',
    textColor: '#1a1a1a',
    logo: '🟡',
    prefix: '67, 68, 65',
  },
  {
    id: 'orange',
    name: 'Orange Money',
    color: '#FF6600',
    textColor: '#fff',
    logo: '🟠',
    prefix: '69, 65, 66',
  },
];

const Payment = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { clearCart } = useCart();

  // Si l'utilisateur rafraîchit la page, location.state est perdu — on redirige
  const od = location.state?.orderData;
  if (!od || (!od.supplyIds?.length && !od.accessoryIds?.length)) {
    navigate('/cart', { replace: true });
    return null;
  }
  const { totalPrice = 0, orderData = {} } = location.state;

  const [operator, setOperator] = useState(null);
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [ref, setRef] = useState('');

  const handlePay = async (e) => {
    e.preventDefault();
    if (!operator) { toast.error('Veuillez choisir un opérateur.'); return; }
    if (!/^6[5-9]\d{7}$/.test(phone)) {
      toast.error('Numéro invalide. Format : 6XXXXXXXX (9 chiffres)');
      return;
    }
    setLoading(true);
    try {
      // 1. Initier le paiement Mobile Money
      const payRes = await api.post('/payments/initiate', {
        operator,
        phone,
        amount: totalPrice,
      });
      const reference = payRes.data.reference || `EC-${Date.now()}`;

      // 2. Enregistrer la commande en base (email lu depuis le JWT côté serveur)
      await api.post('/orders', {
        supplyIds:    orderData.supplyIds    || [],
        accessoryIds: orderData.accessoryIds || [],
        totalAmount:  totalPrice,
        paymentReference: reference,
      });

      // Panier vidé SEULEMENT après confirmation de la commande
      clearCart();
      setRef(reference);
      setDone(true);
      toast.success('Paiement initié ! Confirmez sur votre téléphone.');
    } catch {
      toast.error('Erreur lors du paiement. Votre panier a été conservé.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pay-page">
      <Navbar title={t('payment.title')} />

      <div className="pay-body">
        <button className="pay-back" onClick={() => navigate(-1)}>← {t('payment.back_cart')}</button>

        {done ? (
          <div className="pay-success">
            <div className="pay-success-anim">
              <div className="pay-check">✓</div>
            </div>
            <h2>{t('payment.success_title')}</h2>
            <p>{t('payment.success_sub')}</p>
            <div className="pay-ref">
              <span className="pay-ref-label">Référence de transaction</span>
              <span className="pay-ref-val">{ref}</span>
            </div>
            <div className="pay-success-info">
              <div className="pay-op-badge" style={{ background: OPERATORS.find(o => o.id === operator)?.color }}>
                {OPERATORS.find(o => o.id === operator)?.name}
              </div>
              <span>→</span>
              <span className="pay-phone-badge">📱 {phone}</span>
              <span>→</span>
              <span className="pay-amount-badge">{totalPrice.toLocaleString('fr-FR')} XAF</span>
            </div>
            <button className="pay-btn" onClick={() => navigate('/dashboard')}>
              Retour à l'accueil
            </button>
          </div>
        ) : (
          <div className="pay-card">
            <div className="pay-header">
              <h1 className="pay-title">{t('payment.title')}</h1>
              <p className="pay-sub">{t('payment.subtitle')}</p>
            </div>

            <div className="pay-amount-display">
              <span className="pay-amount-label">{t('payment.amount')}</span>
              <span className="pay-amount-val">{totalPrice.toLocaleString('fr-FR')} <small>XAF</small></span>
            </div>

            <form onSubmit={handlePay} className="pay-form">
              <div className="pay-field">
                <label>{t('payment.choose')}</label>
                <div className="pay-operators">
                  {OPERATORS.map(op => (
                    <button
                      key={op.id}
                      type="button"
                      className={`pay-op-btn ${operator === op.id ? 'selected' : ''}`}
                      style={operator === op.id ? { background: op.color, color: op.textColor, borderColor: op.color } : {}}
                      onClick={() => setOperator(op.id)}
                    >
                      <span className="pay-op-logo">{op.logo}</span>
                      <span className="pay-op-name">{op.name}</span>
                      <span className="pay-op-prefix">Préfixes : {op.prefix}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pay-field">
                <label>{t('payment.phone')}</label>
                <div className="pay-phone-wrap">
                  <span className="pay-phone-code">+237</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))}
                    placeholder={t('payment.phone_placeholder')}
                    required
                    maxLength={9}
                    className="pay-phone-input"
                  />
                </div>
              </div>

              <div className="pay-security-note">
                🔒 Paiement sécurisé via Mobile Money. Vous recevrez une notification sur votre téléphone pour confirmer la transaction.
              </div>

              <button type="submit" className="pay-btn" disabled={loading}>
                {loading ? t('payment.processing') : `${t('payment.pay_btn')} — ${totalPrice.toLocaleString('fr-FR')} XAF`}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Payment;
