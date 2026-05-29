import React from 'react';
import { Link } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';

export default function OrderSuccess() {
  return (
    <div className="order-page">
      <div className="order-page__inner">
        <div className="order-card-panel order-card-panel--success">
          <div className="order-card-panel__icon" aria-hidden="true">
            <FaCheckCircle />
          </div>
          <h1>Order confirmed</h1>
          <p className="order-card-panel__lead">
            Thank you for shopping with ThreadLine. We&apos;ll email you when your order ships.
          </p>
          <div className="order-actions">
            <Link to="/" className="order-btn order-btn--primary">
              Continue shopping
            </Link>
            <Link to="/profile" className="order-btn order-btn--ghost">
              View account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
