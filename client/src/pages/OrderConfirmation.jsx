import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaCheckCircle, FaBox, FaArrowLeft } from 'react-icons/fa';
import { db, auth } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import { parseOrderTimestamp } from '../utils/orderTimestamp';

const STATUS_LABELS = {
  new: 'New',
  pending: 'Processing',
  preparing: 'Preparing',
  delivering: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

function OrderConfirmation() {
  const { orderId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState(null);
  const [now, setNow] = useState(new Date());
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [minLoading, setMinLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setMinLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (authLoading) return undefined;

    if (!orderId) {
      setError('no_orders');
      setLoading(false);
      return undefined;
    }

    const orderRef = doc(db, 'orders', orderId);
    const unsubscribe = onSnapshot(
      orderRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          const isGuestOrder = !data.userId;
          const isOwner = user && data.userId === user.uid;
          const isAdminUser = user?.isAdmin || user?.role === 'admin';

          if (isGuestOrder || isOwner || isAdminUser) {
            setOrder({
              id: docSnap.id,
              ...data,
              timestamp: parseOrderTimestamp(data),
            });
            localStorage.setItem('lastOrderId', docSnap.id);
            setError(null);
          } else if (!user) {
            setError('authentication_required');
          } else {
            setError('unauthorized_access');
          }
        } else {
          setError('order_not_found');
        }
        setLoading(false);
      },
      (err) => {
        console.error(err);
        if (err.code === 'permission-denied') {
          setError(user ? 'unauthorized_access' : 'authentication_required');
        } else {
          setError(err.message);
        }
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [orderId, user, authLoading]);

  if (loading || minLoading || authLoading) return <Loader />;

  const getElapsedTime = () => {
    if (!order?.timestamp) return '—';
    const diff = now - new Date(order.timestamp);
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const handleCancelOrder = async () => {
    if (!window.confirm('Cancel this order?')) return;
    setIsCancelling(true);
    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) throw new Error('Sign in to cancel this order.');

      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Could not cancel order');
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setIsCancelling(false);
    }
  };

  if (error) {
    return (
      <div className="order-page">
        <div className="order-page__inner order-empty">
          <Link to="/" className="product-page__back">
            <FaArrowLeft /> Home
          </Link>
          {error === 'no_orders' || error === 'order_not_found' ? (
            <>
              <h2>No order found</h2>
              <p>Start shopping to place your first order.</p>
              <Link to="/category/men" className="order-btn order-btn--primary">
                Shop now
              </Link>
            </>
          ) : error === 'authentication_required' ? (
            <>
              <h2>Sign in required</h2>
              <p>
                <Link to="/auth">Sign in</Link> to view this order.
              </p>
            </>
          ) : error === 'unauthorized_access' ? (
            <>
              <h2>Access denied</h2>
              <p>This order belongs to another account.</p>
              <Link to="/profile" className="order-btn order-btn--ghost">
                My account
              </Link>
            </>
          ) : (
            <p>Error: {error}</p>
          )}
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-page">
        <Loader small />
      </div>
    );
  }

  const isDelivered = order.status === 'delivered';
  const isCancelled = order.status === 'cancelled';
  const canCancel = !isDelivered && !isCancelled;

  return (
    <div className="order-page">
      <div className="order-page__inner">
        <Link to="/" className="product-page__back">
          <FaArrowLeft /> Back to shop
        </Link>

        <div
          className={`order-card-panel ${
            isDelivered ? 'order-card-panel--success' : 'order-card-panel--confirmed'
          }`}
        >
          <div className="order-card-panel__icon" aria-hidden="true">
            {isDelivered ? <FaCheckCircle /> : <FaBox />}
          </div>

          {isDelivered ? (
            <>
              <h1>Delivered</h1>
              <p className="order-card-panel__lead">
                Your ThreadLine order has been delivered. Enjoy your new pieces.
              </p>
            </>
          ) : isCancelled ? (
            <>
              <h1>Order cancelled</h1>
              <p className="order-card-panel__lead">This order was cancelled.</p>
            </>
          ) : (
            <>
              <h1>Order placed</h1>
              <p className="order-card-panel__lead">
                We&apos;re preparing your items. You&apos;ll receive updates by email.
              </p>
              <p className="order-timer">{getElapsedTime()}</p>
              <p style={{ fontSize: '0.8rem', color: '#888', margin: 0 }}>Time since order</p>
            </>
          )}

          <div className="order-meta">
            <div className="order-meta__row">
              <span>Order ID</span>
              <strong>{order.id.slice(0, 12)}…</strong>
            </div>
            <div className="order-meta__row">
              <span>Placed</span>
              <strong>
                {order.timestamp
                  ? new Date(order.timestamp).toLocaleString()
                  : '—'}
              </strong>
            </div>
            <div className="order-meta__row">
              <span>Status</span>
              <span
                className={`order-status-badge ${
                  isDelivered
                    ? 'order-status-badge--delivered'
                    : isCancelled
                      ? 'order-status-badge--cancelled'
                      : ''
                }`}
              >
                {STATUS_LABELS[order.status] || order.status}
              </span>
            </div>
            <div className="order-meta__row">
              <span>Total</span>
              <strong>${Number(order.totalCost || 0).toFixed(2)}</strong>
            </div>
          </div>

          <p className="order-section-title">Contact</p>
          <div className="order-meta">
            <div className="order-meta__row">
              <span>Name</span>
              <strong>{order.contact?.name || '—'}</strong>
            </div>
            <div className="order-meta__row">
              <span>Phone</span>
              <strong>{order.contact?.phone || '—'}</strong>
            </div>
            <div className="order-meta__row">
              <span>Email</span>
              <strong>{order.contact?.email || '—'}</strong>
            </div>
          </div>

          <p className="order-section-title">Shipping</p>
          <div className="order-meta">
            <div className="order-meta__row">
              <span>Address</span>
              <strong>
                {[order.delivery?.address, order.delivery?.city]
                  .filter(Boolean)
                  .join(', ') || '—'}
              </strong>
            </div>
          </div>

          <p className="order-section-title">Items</p>
          <ul className="order-items-list">
            {order.cartItems?.map((item) => (
              <li key={item.id}>
                <span>
                  {item.title} × {item.quantity}
                </span>
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
              </li>
            ))}
          </ul>

          <p className="order-total">Total: ${Number(order.totalCost || 0).toFixed(2)}</p>

          <div className="order-actions">
            {canCancel && (
              <button
                type="button"
                className="order-btn order-btn--danger"
                onClick={handleCancelOrder}
                disabled={isCancelling}
              >
                {isCancelling ? 'Cancelling…' : 'Cancel order'}
              </button>
            )}
            <Link to="/" className="order-btn order-btn--primary">
              Continue shopping
            </Link>
            <Link to="/contact" className="order-btn order-btn--ghost">
              Contact us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmation;
