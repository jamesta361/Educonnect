import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';
import './Cart.css';

const Cart = () => {
  const { cart, removeItem, clearCart, totalPrice, totalItems } = useCart();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleOrder = () => {
    if (cart.length === 0) return;
    const supplyIds    = cart.filter(i => i.type !== 'accessory').map(i => i.id);
    const accessoryIds = cart.filter(i => i.type === 'accessory').map(i => i.id);
    navigate('/payment', {
      state: {
        totalPrice,
        orderData: { supplyIds, accessoryIds, totalAmount: totalPrice },
      }
    });
  };

  return (
    <div className="cart-page">
      <Navbar title={t('cart.title')} />

      <div className="cart-body">
        <div className="cart-header">
          <button className="cart-back" onClick={() => navigate(-1)}>{t('cart.back')}</button>
          <h1 className="cart-title">{t('cart.title')} <span className="cart-count">{totalItems}</span></h1>
        </div>

        {cart.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon">🛒</div>
            <h3>{t('cart.empty')}</h3>
            <p>{t('cart.empty_sub')}</p>
            <button className="cart-btn-primary" onClick={() => navigate('/dashboard')}>
              {t('cart.browse')}
            </button>
          </div>
        ) : (
          <div className="cart-grid">
            {/* Liste */}
            <div className="cart-items-col">
              <div className="cart-card">
                <div className="cart-card-header">
                  <h2>{t('cart.items')}</h2>
                  <button className="cart-clear" onClick={clearCart}>{t('cart.clear')}</button>
                </div>
                <div className="cart-item-list">
                  {cart.map(item => (
                    <div key={item.cartId} className="cart-item">
                      <div className="cart-item-icon">{item.type === 'accessory' ? '🛍️' : '📚'}</div>
                      <div className="cart-item-info">
                        <span className="cart-item-name">{item.name}</span>
                        <span className="cart-item-class">
                          {item.type === 'accessory'
                            ? <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Accessoire</span>
                            : item.classroomName}
                        </span>
                      </div>
                      <span className="cart-item-price">
                        {parseFloat(item.price).toLocaleString('fr-FR')} XAF
                      </span>
                      <button className="cart-item-remove" onClick={() => removeItem(item.cartId)} title={t('cart.remove')}>✕</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Résumé */}
            <div className="cart-summary-col">
              <div className="cart-card cart-summary">
                <h2>{t('cart.summary')}</h2>
                <div className="cart-summary-rows">
                  <div className="cart-sum-row">
                    <span>{t('cart.articles')}</span>
                    <span>{totalItems}</span>
                  </div>
                  <div className="cart-sum-row cart-sum-total">
                    <span>{t('cart.total')}</span>
                    <span>{totalPrice.toLocaleString('fr-FR')} XAF</span>
                  </div>
                </div>
                <button className="cart-btn-primary cart-order-btn" onClick={handleOrder}>
                  {t('cart.pay_now')}
                </button>
                <p className="cart-note">{t('cart.pay_secure')}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
