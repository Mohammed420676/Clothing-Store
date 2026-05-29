import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import Loader from '../components/Loader';
import { FaArrowRight, FaShippingFast, FaShieldAlt, FaHeadset, FaHandshake } from 'react-icons/fa';
import { CartContext } from '../context/CartContext';
import ProductCard from '../components/Product/ProductCard';
import ProductModal from '../components/Product/ProductModal';
import {
  USE_DEMO_CLOTHING_STORE,
  STORE_NAME,
  DEMO_CATEGORIES,
  getDemoFeaturedProducts,
  getDemoProductCounts,
  formatItemCount,
} from '../data/clothingStoreData';
import { HERO_IMAGES } from '../data/clothingStoreData';
import './Home.css';

const HERO_DESKTOP = HERO_IMAGES.desktop;
const HERO_MOBILE = HERO_IMAGES.mobile;
const LONG_BANNER = HERO_IMAGES.longBanner;
const NEWSLETTER_BANNER = HERO_IMAGES.newsletter;

const REVIEWS = [
  { id: 1, text: 'Beautiful quality and fast shipping. My new favorite online boutique!', author: 'Sarah M.', rating: 5 },
  { id: 2, text: 'The fit guide was spot on. Everything arrived exactly as pictured.', author: 'James T.', rating: 5 },
  { id: 3, text: 'Love the curated new arrivals section.', author: 'Emily R.', rating: 5 },
  { id: 4, text: 'Premium fabrics at fair prices. Will definitely order again.', author: 'David K.', rating: 4 },
  { id: 5, text: 'Easy returns and helpful support team.', author: 'Olivia P.', rating: 5 },
  { id: 6, text: 'Stylish pieces for office and weekend.', author: 'Michael L.', rating: 5 },
];

function Home() {
  const { addToCart, updateQuantity, getCartQuantity } = useContext(CartContext);
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [productCounts, setProductCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [minLoading, setMinLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalProduct, setModalProduct] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setMinLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (USE_DEMO_CLOTHING_STORE) {
      setCategories(DEMO_CATEGORIES);
      setFeaturedProducts(getDemoFeaturedProducts());
      setProductCounts(getDemoProductCounts());
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const categoriesSnapshot = await getDocs(collection(db, 'categories'));
        setCategories(categoriesSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        const counts = {};
        const allProducts = [];
        const productsSnapshot = await getDocs(collection(db, 'products'));
        productsSnapshot.docs.forEach((docSnap) => {
          const product = { id: docSnap.id, ...docSnap.data() };
          allProducts.push(product);
          counts[product.category] = (counts[product.category] || 0) + 1;
        });
        setProductCounts(counts);
        setFeaturedProducts(allProducts.filter((p) => p.isFeatured === true));
      } catch (err) {
        setError('Error loading data: ' + err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading || minLoading) return <Loader />;
  if (error) return <div className="container" style={{ padding: '2rem 0' }}>{error}</div>;

  return (
    <div>
      <section className="hero-section hero-fashion" style={{ backgroundImage: `url(${HERO_DESKTOP})` }}>
        <style>{`@media (max-width: 768px) { .hero-fashion { background-image: url(${HERO_MOBILE}) !important; } }`}</style>
        <div className="hero-content">
          <p className="hero-eyebrow">{STORE_NAME}</p>
          <h1>Style That<br />Moves With You</h1>
          <p>Curated apparel and accessories delivered to your door</p>
          <Link to="/category/men" className="hero-shop-button">Shop Collection</Link>
        </div>
      </section>
      <section className="icons-section container-1">
        <div className="icon-item"><FaShippingFast /><h4>Free Shipping</h4><p>On orders over $75</p></div>
        <div className="icon-item"><FaHandshake /><h4>Easy Returns</h4><p>30-day hassle-free policy</p></div>
        <div className="icon-item"><FaHeadset /><h4>Style Support</h4><p>Friendly help 7 days a week</p></div>
        <div className="icon-item"><FaShieldAlt /><h4>Secure Checkout</h4><p>Safe encrypted payments</p></div>
      </section>
      <section className="featured-products-section container">
        <h2>Trending Now</h2>
        <div className="product-grid">
          {featuredProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} addToCart={addToCart} updateQuantity={updateQuantity} getCartQuantity={getCartQuantity} onOpenModal={setModalProduct} />
          ))}
        </div>
      </section>
      <section className="home-section container">
        <h1>Shop By Category</h1>
        <div className="category-grid">
          {categories.map((category) => (
            <Link to={`/category/${category.slug}`} className="category-card category-card--fashion" key={category.id}>
              <h3 className="__catogaryTitle">{category.name}</h3>
              <div className="__catogaryContent">
                <div className="__catogaryImg">
                  <img src={category.image1} width={50} height={50} alt={category.name} loading="lazy" />
                  <img src={category.image2} width={50} height={50} alt={category.name} loading="lazy" />
                </div>
                <button type="button" className="__catogaryBtn"><span className="btn-content"><FaArrowRight className="btn-arrow" />{formatItemCount(productCounts[category.slug] || 0)}</span></button>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="long-banner-section" style={{ backgroundImage: `url(${LONG_BANNER})` }}>
        <div className="long-banner-content"><h2>New Season<br />Essentials</h2><Link to="/category/new-arrivals" className="long-banner-shop-button">Shop New Arrivals</Link></div>
      </section>
      <section className="reviews-section container">
        <h2>What Our Customers Say</h2>
        <div className="review-grid">
          {REVIEWS.map((review) => (
            <div key={review.id} className="review-card">
              <p className="review-text">&quot;{review.text}&quot;</p>
              <div className="reviewer-info"><h4>{review.author}</h4><p>{'★'.repeat(review.rating)}</p></div>
            </div>
          ))}
        </div>
      </section>
      <section className="newsletter-section" style={{ backgroundImage: `url(${NEWSLETTER_BANNER})` }}>
        <div className="newsletter-content">
          <h2>Join the {STORE_NAME} List</h2>
          <p>Early access to drops and exclusive offers.</p>
          <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}><input type="email" placeholder="Your email address" required /><button type="submit">Subscribe</button></form>
        </div>
      </section>
      {modalProduct && <ProductModal product={modalProduct} onClose={() => setModalProduct(null)} addToCart={addToCart} getCartQuantity={getCartQuantity} />}
    </div>
  );
}

export default Home;
