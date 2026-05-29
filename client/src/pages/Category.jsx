import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../firebase';
import { FaArrowLeft } from 'react-icons/fa';
import { collection, getDocs } from 'firebase/firestore';
import { CartContext } from '../context/CartContext';
import ProductCard from '../components/Product/ProductCard';
import ProductModal from '../components/Product/ProductModal';
import Loader from '../components/Loader';
import {
  USE_DEMO_CLOTHING_STORE,
  getDemoProductsByCategory,
  getDemoCategorySlugs,
  DEMO_CATEGORIES,
} from '../data/clothingStoreData';

function Category() {
  const { categorySlug } = useParams();
  const { addToCart, updateQuantity, getCartQuantity } = useContext(CartContext);
  const [categories, setCategories] = useState({});
  const [allCategories, setAllCategories] = useState([]);
  const [categoryMeta, setCategoryMeta] = useState({});
  const [categoryLabels, setCategoryLabels] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalProduct, setModalProduct] = useState(null);
  const [minLoading, setMinLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setMinLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (USE_DEMO_CLOTHING_STORE) {
      setCategories(getDemoProductsByCategory());
      setAllCategories(getDemoCategorySlugs());
      const labels = {};
      const meta = {};
      DEMO_CATEGORIES.forEach((c) => {
        labels[c.slug] = c.name;
        meta[c.slug] = c;
      });
      setCategoryLabels(labels);
      setCategoryMeta(meta);
      setLoading(false);
      return;
    }

    const fetchProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'products'));
        const productsData = {};
        const cats = new Set();

        querySnapshot.forEach((docSnap) => {
          const product = docSnap.data();
          const category = product.category;
          cats.add(category);
          if (!productsData[category]) productsData[category] = [];
          productsData[category].push({ id: docSnap.id, ...product });
        });

        const sortedCategories = Array.from(cats)
          .filter((cat) => productsData[cat]?.length > 0)
          .sort();

        setAllCategories(sortedCategories);
        setCategories(productsData);
      } catch (err) {
        setError('Error loading categories');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (categorySlug) {
      setTimeout(() => {
        const element = document.getElementById(categorySlug);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 50);
    }
  }, [categorySlug, allCategories]);

  const displayName = (slug) =>
    categoryLabels[slug] || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  if (loading || minLoading) return <Loader />;
  if (error) {
    return (
      <div className="shop-page">
        <div className="shop-container"><p>{error}</p></div>
      </div>
    );
  }

  return (
    <div className="shop-page">
      <nav className="shop-categories-bar" aria-label="Categories">
        <div className="shop-categories-bar__inner">
          <Link to="/" className="shop-categories-bar__back" aria-label="Back home">
            <FaArrowLeft />
          </Link>
          <div className="shop-categories-scroll">
            {allCategories.map((cat) => {
              const meta = categoryMeta[cat];
              return (
                <Link
                  key={cat}
                  to={`/category/${cat}`}
                  className={`shop-category-tab ${categorySlug === cat ? 'is-active' : ''}`}
                >
                  {meta?.image1 && (
                    <img src={meta.image1} alt="" width={28} height={28} loading="lazy" />
                  )}
                  {displayName(cat)}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="shop-container">
        {allCategories.map((catName) => (
          <section key={catName} id={catName} className="shop-section">
            <h2 className="shop-section__title">
              {displayName(catName)}
              <span className="shop-section__count">
                {categories[catName]?.length || 0} items
              </span>
            </h2>
            <div className="product-grid">
              {categories[catName]?.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  addToCart={addToCart}
                  updateQuantity={updateQuantity}
                  getCartQuantity={getCartQuantity}
                  onOpenModal={setModalProduct}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {modalProduct && (
        <ProductModal
          product={modalProduct}
          onClose={() => setModalProduct(null)}
          addToCart={addToCart}
          getCartQuantity={getCartQuantity}
        />
      )}
    </div>
  );
}

export default Category;
