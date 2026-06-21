import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import './Orders.css';

const Orders = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const userEmail = localStorage.getItem('userEmail');

  useEffect(() => {
    if (!userEmail) return;
    api.get(`/orders/user/${encodeURIComponent(userEmail)}`)
      .then(r => setOrders(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [userEmail]);

  const statusLabel = (status) => {
    const map = {
      PENDING:   t('orders.status_pending'),
      CONFIRMED: t('orders.status_confirmed'),
      DELIVERED: t('orders.status_delivered'),
      CANCELLED: t('orders.status_cancelled'),
    };
    return map[status] || t('orders.status_pending');
  };

  const statusCls = (status) => {
    const map = { PENDING: 'status-pending', CONFIRMED: 'status-confirmed', DELIVERED: 'status-delivered', CANCELLED: 'status-cancelled' };
    return map[status] || 'status-pending';
  };

  const totalDepense = orders.reduce((s, o) => s + parseFloat(o.totalPrice || 0), 0);

  return (
    <div className="ord-page">
      <Navbar title={t('orders.title')} />

      <div className="ord-body">
        <div className="ord-header">
          <button className="ord-back" onClick={() => navigate('/dashboard')}>{t('orders.back')}</button>
          <div>
            <h1 className="ord-title">{t('orders.title')}</h1>
            <p className="ord-sub">{t('orders.subtitle')}</p>
          </div>
        </div>

        {/* Stats rapides */}
        <div className="ord-stats">
          <div className="ord-stat-card">
            <span className="ord-stat-n">{orders.length}</span>
            <span className="ord-stat-l">{t('orders.total_orders')}</span>
          </div>
          <div className="ord-stat-card">
            <span className="ord-stat-n">{orders.filter(o => o.status === 'PENDING').length}</span>
            <span className="ord-stat-l">{t('orders.pending')}</span>
          </div>
          <div className="ord-stat-card accent">
            <span className="ord-stat-n">{totalDepense.toLocaleString('fr-FR')} XAF</span>
            <span className="ord-stat-l">{t('orders.total_spent')}</span>
          </div>
        </div>

        {loading ? (
          <div className="ord-loading">
            {[1,2,3].map(i => <div key={i} className="ord-skeleton" />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="ord-empty">
            <span className="ord-empty-icon">📦</span>
            <h3>{t('orders.empty_title')}</h3>
            <p>{t('orders.empty_sub')}</p>
            <button className="ord-btn-primary" onClick={() => navigate('/dashboard')}>
              {t('orders.browse')}
            </button>
          </div>
        ) : (
          <div className="ord-list">
            {orders.map(order => {
              const isOpen = expanded === order.id;
              const date = order.orderDate
                ? new Date(order.orderDate).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
                : '—';
              return (
                <div key={order.id} className={`ord-card ${isOpen ? 'open' : ''}`}>
                  <div className="ord-card-head" onClick={() => setExpanded(isOpen ? null : order.id)}>
                    <div className="ord-card-left">
                      <div className="ord-icon">🛍️</div>
                      <div>
                        <div className="ord-card-id">{t('orders.order_id')}{order.id}</div>
                        <div className="ord-card-date">{date}</div>
                      </div>
                    </div>
                    <div className="ord-card-right">
                      <span className={`ord-status ${statusCls(order.status)}`}>{statusLabel(order.status)}</span>
                      <span className="ord-price">{parseFloat(order.totalPrice || 0).toLocaleString('fr-FR')} XAF</span>
                      <span className="ord-chevron">{isOpen ? '▲' : '▼'}</span>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="ord-card-body">
                      {order.supplies && order.supplies.length > 0 ? (
                        <>
                          <div className="ord-items-header">
                            <span>{t('orders.article')}</span>
                            <span>{t('orders.price')}</span>
                          </div>
                          {order.supplies.map(sup => (
                            <div key={sup.id} className="ord-item">
                              <span className="ord-item-name">📚 {sup.name}</span>
                              <span className="ord-item-price">
                                {parseFloat(sup.price || 0).toLocaleString('fr-FR')} XAF
                              </span>
                            </div>
                          ))}
                          <div className="ord-item-total">
                            <span>{t('orders.total')}</span>
                            <span>{parseFloat(order.totalPrice || 0).toLocaleString('fr-FR')} XAF</span>
                          </div>
                        </>
                      ) : (
                        <p className="ord-no-items">{t('orders.no_items')}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
