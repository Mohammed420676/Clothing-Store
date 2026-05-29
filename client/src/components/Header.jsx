import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import { AiOutlineMenu, AiOutlineClose, AiOutlineHome, AiOutlineUser, AiOutlineLogin } from 'react-icons/ai';
import { HiOutlineShoppingBag } from 'react-icons/hi';
import './Header.css';

const menuItems = [
  { path: '/', label: 'Home', icon: <AiOutlineHome /> },
  { path: '/category/men', label: 'Shop' },
  { path: '/category/new-arrivals', label: 'New In' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
  { path: '/delivery-info', label: 'Shipping' },
];

function Header() {
  const { cartItems, toggleCart, totalCost } = useContext(CartContext);
  const { user, logout, loading } = useAuth();
  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.body.classList.add('has-site-header');
    return () => document.body.classList.remove('has-site-header');
  }, []);

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <Logo />

          <nav className="site-header__nav" aria-label="Main">
            {menuItems.map((item) => (
              <Link key={item.path} to={item.path}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="site-header__actions">
            {!loading && (
              <div className="site-header__auth">
                {user ? (
                  <>
                    <Link to="/profile">Account</Link>
                    {user.isAdmin && <Link to="/admin/orders">Admin</Link>}
                    <button type="button" onClick={() => { logout(); navigate('/'); }}>
                      Log out
                    </button>
                  </>
                ) : (
                  <Link to="/auth">Sign in</Link>
                )}
              </div>
            )}
            <button type="button" className="site-header__bag" onClick={toggleCart}>
              <HiOutlineShoppingBag size={18} />
              <span className="site-header__bag-label">Bag</span>
              {totalQuantity > 0 && (
                <span className="site-header__bag-count">{totalQuantity}</span>
              )}
              <span className="site-header__bag-total">${totalCost}</span>
            </button>
            <button
              type="button"
              className="site-header__menu-btn"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <AiOutlineMenu />
            </button>
          </div>
        </div>
      </header>

      <div className={`site-header__mobile-drawer ${isMobileMenuOpen ? 'open' : ''}`}>
        <button
          type="button"
          className="close-menu"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-label="Close menu"
        >
          <AiOutlineClose />
        </button>
        <Logo compact />
        <nav className="mobile-menu">
          {menuItems.map((item) => (
            <Link key={item.path} to={item.path} onClick={() => setIsMobileMenuOpen(false)}>
              {item.icon}
              {item.label}
            </Link>
          ))}
          {!loading &&
            (user ? (
              <>
                <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)}>
                  <AiOutlineUser /> Account
                </Link>
                {user.isAdmin && (
                  <Link to="/admin/orders" onClick={() => setIsMobileMenuOpen(false)}>
                    Admin
                  </Link>
                )}
                <button
                  type="button"
                  className="mobile-logout-button"
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                    navigate('/');
                  }}
                >
                  <AiOutlineLogin /> Log out
                </button>
              </>
            ) : (
              <Link to="/auth" onClick={() => setIsMobileMenuOpen(false)}>
                <AiOutlineLogin /> Sign in
              </Link>
            ))}
          <button
            type="button"
            className="site-header__bag"
            style={{ marginTop: '1rem', width: '100%', justifyContent: 'center' }}
            onClick={() => {
              toggleCart();
              setIsMobileMenuOpen(false);
            }}
          >
            Bag ({totalQuantity}) · ${totalCost}
          </button>
        </nav>
      </div>
    </>
  );
}

export default Header;
