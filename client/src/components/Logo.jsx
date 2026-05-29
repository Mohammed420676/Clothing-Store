import React from 'react';
import { Link } from 'react-router-dom';
import { STORE_NAME } from '../data/clothingStoreData';
import './Logo.css';

export default function Logo({ compact = false }) {
  return (
    <Link to="/" className={`brand-logo ${compact ? 'brand-logo--compact' : ''}`} aria-label={`${STORE_NAME} home`}>
      <span className="brand-logo__mark" aria-hidden="true">
        TL
      </span>
      <span className="brand-logo__text">
        <span className="brand-logo__name">{STORE_NAME}</span>
        {!compact && <span className="brand-logo__tag">Apparel</span>}
      </span>
    </Link>
  );
}
