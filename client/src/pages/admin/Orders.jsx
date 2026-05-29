import { useEffect, useState, useCallback } from 'react';
import { db, auth } from '../../firebase';
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { parseOrderTimestamp } from '../../utils/orderTimestamp';
import Loader from '../../components/Loader';

function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingApiFallback, setUsingApiFallback] = useState(false);
  const [now, setNow] = useState(new Date());
  const [expandedHistory, setExpandedHistory] = useState({});

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const mapOrderDoc = (id, data) => ({
    id,
    ...data,
    timestamp: parseOrderTimestamp(data),
  });

  const sortOrders = (list) =>
    [...list].sort((a, b) => {
      const ta = a.timestamp ? new Date(a.timestamp).getTime() : 0;
      const tb = b.timestamp ? new Date(b.timestamp).getTime() : 0;
      return tb - ta;
    });

  const fetchOrdersViaApi = useCallback(async () => {
    if (!auth.currentUser) {
      setError(new Error('Sign in as admin to load orders.'));
      setLoading(false);
      return;
    }
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch('/api/orders', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Failed to load orders (${res.status})`);
      }
      const data = await res.json();
      setOrders(sortOrders((data.orders || []).map((o) => mapOrderDoc(o.id, o))));
      setUsingApiFallback(true);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user || user.role !== 'admin') return undefined;

    const q = query(collection(db, 'orders'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setOrders(
          sortOrders(snapshot.docs.map((docSnap) => mapOrderDoc(docSnap.id, docSnap.data())))
        );
        setUsingApiFallback(false);
        setError(null);
        setLoading(false);
      },
      (err) => {
        console.warn('Firestore orders listener failed, using API:', err);
        fetchOrdersViaApi();
      }
    );
    return unsubscribe;
  }, [user, fetchOrdersViaApi]);

  const isToday = (timestamp) => {
    if (!timestamp) return false;
    const date = new Date(timestamp);
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const activeOrders = orders.filter(
    (order) => order.status !== 'delivered' && order.status !== 'cancelled'
  );
  const historyOrders = orders.filter(
    (order) => order.status === 'delivered' || order.status === 'cancelled'
  );
  const todayOrders = orders.filter((order) => order.timestamp && isToday(order.timestamp));
  const todayDelivered = todayOrders.filter((order) => order.status === 'delivered');
  const todayCanceled = todayOrders.filter((order) => order.status === 'cancelled');
  const totalDelivered = todayDelivered.length;
  const totalAmountDelivered = todayDelivered.reduce((sum, order) => sum + (order.totalCost || 0), 0);
  const totalCanceled = todayCanceled.length;

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Could not update status: ' + err.message);
    }
  };

  const handleDeleteOrder = async (orderId, orderStatus) => {
    if (orderStatus !== 'delivered' && orderStatus !== 'cancelled') {
      alert('Only delivered or cancelled orders can be deleted.');
      return;
    }
    try {
      await deleteDoc(doc(db, 'orders', orderId));
      alert('Order deleted.');
    } catch (err) {
      console.error('Error deleting order:', err);
      alert('Could not delete order: ' + err.message);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Delete all orders placed today?')) return;
    try {
      await Promise.all(todayOrders.map((order) => deleteDoc(doc(db, 'orders', order.id))));
      alert("Today's orders cleared.");
    } catch (err) {
      console.error('Error clearing orders:', err);
      alert('Could not clear orders: ' + err.message);
    }
  };

  const getDeliveryTimer = (timestamp) => {
    if (!timestamp) return 'N/A';
    const orderTime = new Date(timestamp);
    const diffSeconds = Math.floor((now - orderTime) / 1000);
    const maxSeconds = 25 * 60;
    if (diffSeconds >= maxSeconds) return '25:00 — late';
    const minutes = Math.floor(diffSeconds / 60);
    const seconds = diffSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const toggleExpand = (orderId) => {
    setExpandedHistory((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const statusTranslations = {
    new: 'New',
    pending: 'Processing',
    preparing: 'Preparing',
    delivering: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  };

  const formatItems = (items) => {
    if (!items || !Array.isArray(items)) return '';
    return items.map((item) => `- ${item.title} x${item.quantity}`).join('\n');
  };

  if (loading) {
    return <Loader small label="Orders" />;
  }

  if (error) {
    return (
      <div className="orders-container">
        <div className="error-message">
          <p>Could not load orders: {error.message}</p>
          <button type="button" onClick={fetchOrdersViaApi}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-container">
      {usingApiFallback && (
        <p className="orders-api-hint">Showing orders via secure API.</p>
      )}

      <h2>Today&apos;s stats</h2>
      <div className="statistics">
        <p>Delivered today: <strong>{totalDelivered}</strong></p>
        <p>Revenue (delivered): <strong>${totalAmountDelivered.toFixed(2)}</strong></p>
        <p>Cancelled today: <strong>{totalCanceled}</strong></p>
        <button type="button" onClick={handleClearAll}>Clear today&apos;s orders</button>
      </div>

      <h2>Active orders ({activeOrders.length})</h2>
      <div className="active-orders">
        {activeOrders.length === 0 ? (
          <div className="no-orders-message">
            <p>No active orders. Place a test order from the shop bag.</p>
          </div>
        ) : (
          activeOrders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <h3>Order #{order.id.slice(0, 8)}…</h3>
                <select
                  value={order.status || 'new'}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  className={`status-select status-${order.status}`}
                >
                  <option value="new">New</option>
                  <option value="pending">Processing</option>
                  <option value="preparing">Preparing</option>
                  <option value="delivering">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="order-details">
                <p>Customer: {order.contact?.name || '—'}</p>
                <p>Phone: {order.contact?.phone || '—'}</p>
                <p>Email: {order.contact?.email || '—'}</p>
                <p>Total: <strong>${Number(order.totalCost || 0).toFixed(2)}</strong></p>
                <p>Placed: {order.timestamp ? new Date(order.timestamp).toLocaleString() : '—'}</p>
                <p>Timer: <strong>{getDeliveryTimer(order.timestamp)}</strong></p>
                {order.cartItems?.length > 0 && (
                  <pre className="order-items-preview">{formatItems(order.cartItems)}</pre>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <h2>Order history ({historyOrders.length})</h2>
      <div className="history-orders">
        {historyOrders.length === 0 ? (
          <div className="no-orders-message">
            <p>No completed or cancelled orders yet.</p>
          </div>
        ) : (
          historyOrders.map((order) => (
            <div key={order.id} className="accordion-item">
              <div className="accordion-header">
                <h3>
                  Order #{order.id.slice(0, 8)}… — {statusTranslations[order.status] || order.status}
                </h3>
                <button type="button" onClick={() => toggleExpand(order.id)}>
                  {expandedHistory[order.id] ? '−' : '+'}
                </button>
              </div>
              {expandedHistory[order.id] && (
                <div className="accordion-content">
                  <p>Customer: {order.contact?.name || '—'}</p>
                  <p>Phone: {order.contact?.phone || '—'}</p>
                  <p>Email: {order.contact?.email || '—'}</p>
                  <p>Total: ${Number(order.totalCost || 0).toFixed(2)}</p>
                  <div>
                    <h4>Shipping</h4>
                    <p>City: {order.delivery?.city || '—'}</p>
                    <p>Address: {order.delivery?.address || '—'}</p>
                    <p>Notes: {order.delivery?.comment || order.orderNote || '—'}</p>
                  </div>
                  <div className="ProductOrdered">
                    <p><strong>Items:</strong></p>
                    <pre>{formatItems(order.cartItems)}</pre>
                  </div>
                  <button type="button" onClick={() => handleDeleteOrder(order.id, order.status)}>
                    Delete order
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Orders;
