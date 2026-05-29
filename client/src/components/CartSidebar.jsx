import React, { useContext, useState } from 'react';
import { CartContext } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function CartSidebar() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    isCartOpen,
    toggleCart,
    totalCost,
    clearCart,
  } = useContext(CartContext);

  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('New York');
  const [address, setAddress] = useState('');
  const [roomNo, setRoomNo] = useState('');
  const [entrance, setEntrance] = useState('');
  const [floor, setFloor] = useState('');
  const [comment, setComment] = useState('');
  const [deliveryType, setDeliveryType] = useState('asap');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [bigCurrencyNote, setBigCurrencyNote] = useState('');
  const [orderNote, setOrderNote] = useState('');

  const handleOrderNow = async () => {
    if (cartItems.length === 0) {
      alert('Your bag is empty. Add items before checkout.');
      return;
    }
    const invalidQuantities = cartItems.filter((item) => item.quantity < 1);
    if (invalidQuantities.length > 0) {
      alert('Some items have invalid quantities. Please review your bag.');
      return;
    }
    if (!phone.trim() || !name.trim() || !email.trim() || !address.trim()) {
      alert('Please fill in required fields: Phone, Name, Email, and Address.');
      return;
    }

    const orderData = {
      cartItems,
      contact: { phone, name, email },
      delivery: {
        city,
        address,
        roomNo,
        entrance,
        floor,
        comment,
        deliveryType,
        deliveryDate,
        deliveryTime,
      },
      payment: { method: paymentMethod, bigCurrencyNote },
      orderNote,
      totalCost,
      status: 'new',
      timestamp: new Date().toISOString(),
      userId: user ? user.uid : null,
    };

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      const result = await response.json();
      if (response.ok) {
        clearCart();
        toggleCart();
        alert('Order placed successfully!');
        navigate(`/order-confirmation/${result.orderId}`);
      } else {
        alert(`Order failed: ${result.error || response.statusText}`);
      }
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Something went wrong. Please try again.');
    }
  };

  return (
    <aside className={`cart-sidebar ${isCartOpen ? 'open' : ''}`}>
      <div className="cartSidebarContent">
        <section className="cart-sidebar-section cart-section-items">
          <header className="cart-sidebar-header">
            <h2>Your Bag</h2>
            <button type="button" onClick={toggleCart} aria-label="Close bag">
              ×
            </button>
          </header>
          {cartItems.length === 0 ? (
            <p className="empty-cart-message">Your bag is empty.</p>
          ) : (
            cartItems.map((item) => (
              <article key={item.id} className="cart-item">
                <img src={item.image} alt={item.title} loading="lazy" />
                <div className="cart-item-info">
                  <h4>{item.title}</h4>
                  <p>
                    ${item.price} × {item.quantity}
                  </p>
                  <div className="cart-item-actions">
                    <button
                      type="button"
                      className="qtySelector"
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      className="qtySelector"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="cartDeleteBtn"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        <section className="cart-sidebar-section">
          <h3>Contact</h3>
          <label>Phone</label>
          <input type="tel" required autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <label>Name</label>
          <input type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          <label>Email</label>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </section>

        <section className="cart-sidebar-section">
          <h3>Delivery</h3>
          <label>City</label>
          <input type="text" value={city} onChange={(e) => setCity(e.target.value)} />
          <label>Address</label>
          <input
            type="text"
            required
            autoComplete="street-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <label>Apt / Suite</label>
          <input type="text" value={roomNo} onChange={(e) => setRoomNo(e.target.value)} />
          <label>Building / Entry</label>
          <input type="text" value={entrance} onChange={(e) => setEntrance(e.target.value)} />
          <label>Floor</label>
          <input type="text" value={floor} onChange={(e) => setFloor(e.target.value)} />
          <label>Delivery notes</label>
          <input type="text" value={comment} onChange={(e) => setComment(e.target.value)} />
        </section>

        <section className="cart-sidebar-section">
          <h3>Delivery time</h3>
          <label>
            <input
              type="radio"
              name="deliveryType"
              value="asap"
              checked={deliveryType === 'asap'}
              onChange={() => setDeliveryType('asap')}
            />
            As soon as possible
          </label>
          <label>
            <input
              type="radio"
              name="deliveryType"
              value="specific"
              checked={deliveryType === 'specific'}
              onChange={() => setDeliveryType('specific')}
            />
            Schedule date &amp; time
          </label>
          {deliveryType === 'specific' && (
            <>
              <label>Date (within 5 days)</label>
              <input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
              <label>Time</label>
              <input type="time" value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} />
            </>
          )}
        </section>

        <section className="cart-sidebar-section">
          <h3>Payment</h3>
          <label>
            <input
              type="radio"
              name="paymentMethod"
              value="card"
              checked={paymentMethod === 'card'}
              onChange={() => setPaymentMethod('card')}
            />
            Card on delivery
          </label>
          <label>
            <input
              type="radio"
              name="paymentMethod"
              value="cash"
              checked={paymentMethod === 'cash'}
              onChange={() => setPaymentMethod('cash')}
            />
            Cash on delivery
          </label>
          {paymentMethod === 'cash' && (
            <>
              <label>Large bill (e.g. $100)</label>
              <input
                type="text"
                placeholder="For change if needed"
                value={bigCurrencyNote}
                onChange={(e) => setBigCurrencyNote(e.target.value)}
              />
            </>
          )}
        </section>

        <section className="cart-sidebar-section">
          <label>Order note</label>
          <textarea rows="3" value={orderNote} onChange={(e) => setOrderNote(e.target.value)} />
          <footer className="cart-sidebar-footer">
            <div className="total-cost">
              <span>Total</span>
              <span>${totalCost}</span>
            </div>
            <button type="button" className="btn" onClick={handleOrderNow}>
              Place Order
            </button>
          </footer>
        </section>
      </div>
    </aside>
  );
}

export default CartSidebar;
