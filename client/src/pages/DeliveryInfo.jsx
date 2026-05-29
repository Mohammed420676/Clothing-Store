import React from 'react';
import { Link } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';

function DeliveryInfo() {
  return (
    <div style={{ padding: '1rem' }}>
      <div className="pagination" style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1rem auto' }}>
        <Link to="/" className="back-link">
          <FaArrowLeft />
        </Link>
        <h1>Shipping &amp; Returns</h1>
      </div>

      <div style={{ display: 'flex', gap: '2rem', padding: '20px 0', flexWrap: 'wrap' }}>
        <div className="deliverydata" style={{ flex: '1 1 320px' }}>
          <div className="delivery_info">
            <h2>Standard Shipping</h2>
            <p>
              Free standard shipping on orders over $75 within the continental US.
              <br />
              Orders under $75: flat $6.95 shipping.
              <br />
              Delivery in 3–7 business days.
            </p>

            <h2>Express Shipping</h2>
            <p>
              $14.95 — delivery in 1–3 business days.
              <br />
              Order before 2 PM EST for same-day processing.
            </p>

            <h2>Returns &amp; Exchanges</h2>
            <p>
              30-day hassle-free returns on unworn items with tags attached.
              <br />
              Free return shipping on your first exchange.
              <br />
              Refunds processed within 5–7 business days after we receive your package.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeliveryInfo;
