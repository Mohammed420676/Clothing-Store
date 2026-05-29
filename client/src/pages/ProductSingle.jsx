import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaShoppingBag } from 'react-icons/fa';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { CartContext } from '../context/CartContext';
import Loader from '../components/Loader';
import {
  USE_DEMO_CLOTHING_STORE,
  getDemoProductById,
  FALLBACK_PRODUCT_IMAGE,
} from '../data/clothingStoreData';

const formatCategory = (slug) =>
  (slug || '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function ProductSingle() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [imgSrc, setImgSrc] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToCart, getCartQuantity } = useContext(CartContext);
  const qty = product ? getCartQuantity(product.id) : 0;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (USE_DEMO_CLOTHING_STORE) {
          const demo = getDemoProductById(productId);
          if (demo) {
            setProduct(demo);
            setImgSrc(demo.image || FALLBACK_PRODUCT_IMAGE);
          } else {
            setError('Product not found');
          }
          setLoading(false);
          return;
        }

        const docRef = doc(db, 'products', productId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = { id: docSnap.id, ...docSnap.data() };
          setProduct(data);
          setImgSrc(data.image || FALLBACK_PRODUCT_IMAGE);
        } else {
          setError('Product not found');
        }
      } catch (err) {
        setError('Error loading product');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  const handleAdd = () => {
    if (product) addToCart(product, 1);
  };

  if (loading) {
    return (
      <div className="product-page">
        <Loader small />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-page">
        <div className="product-page__inner">
          <p>{error || 'Product not found'}</p>
          <Link to="/" className="product-page__back">← Back to shop</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="product-page">
      <div className="product-page__inner">
        <Link
          to={`/category/${product.category}`}
          className="product-page__back"
        >
          <FaArrowLeft /> Back to {formatCategory(product.category)}
        </Link>

        <article className="product-detail">
          <div className="product-detail__gallery">
            <img
              src={imgSrc}
              alt={product.title}
              onError={() => setImgSrc(FALLBACK_PRODUCT_IMAGE)}
            />
          </div>
          <div className="product-detail__info">
            <span className="product-detail__category">
              {formatCategory(product.category)}
            </span>
            <h1 className="product-detail__title">{product.title}</h1>
            <p className="product-detail__desc">{product.description}</p>
            <p className="product-detail__price">${product.price}</p>
            <div className="product-detail__actions">
              <button
                type="button"
                className="product-detail__btn product-detail__btn--primary"
                onClick={handleAdd}
              >
                <FaShoppingBag style={{ marginRight: 8 }} />
                {qty > 0 ? `In bag (${qty}) — Add more` : 'Add to bag'}
              </button>
              <button
                type="button"
                className="product-detail__btn product-detail__btn--secondary"
                onClick={() => navigate('/category/' + product.category)}
              >
                Continue shopping
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

export default ProductSingle;
