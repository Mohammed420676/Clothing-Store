import React from 'react';
import { Link } from 'react-router-dom';
import { STORE_NAME } from '../data/clothingStoreData';

function Footer() {
  return (
    <footer>
      <div className="footer-container">
        <div className="footer-menu">
          <Link to="/contact">Contact &amp; Support</Link>
          <Link to="/delivery-info">Shipping &amp; Returns</Link>
          <Link to="/about">About Us</Link>
        </div>
        <div className="footer-menu">
          <p>
            <b>Store hours:</b> Mon–Sat 10:00–20:00
            <br />
            Sun 11:00–18:00
          </p>
          <p>
            <b>Address:</b> 428 Fashion Avenue
            <br />
            New York, NY 10018
          </p>
        </div>
        <div className="footer-menu">
          <p>
            <b>Phone:</b> +1 (555) 012-3456
          </p>
          <p>© 2025 {STORE_NAME}</p>
        </div>
      </div>
      <div className="copyright">
        © 2025. All rights reserved.
        <br />
        Designed by:{' '}
        <Link to="https://www.instagram.com/mir_baloch404/">BalochDeveloper</Link>
      </div>
    </footer>
  );
}

export default Footer;
