import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaMinus, FaShoppingBag } from 'react-icons/fa';
import { FALLBACK_PRODUCT_IMAGE } from '../../data/clothingStoreData';
import './ProductCard.css';

const formatCategory = (slug) =>
  (slug || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

const ProductCard = ({ product, addToCart, updateQuantity, getCartQuantity, onOpenModal }) => {
  const [expanded, setExpanded] = useState(false);
  const [imgSrc, setImgSrc] = useState(product.image || FALLBACK_PRODUCT_IMAGE);
  const quantity = getCartQuantity(product.id);

  useEffect(() => {
    setImgSrc(product.image || FALLBACK_PRODUCT_IMAGE);
  }, [product.image, product.id]);

  const handleImageError = () => {
    if (imgSrc !== FALLBACK_PRODUCT_IMAGE) {
      setImgSrc(FALLBACK_PRODUCT_IMAGE);
    }
  };

  const handleAdd = () => {
    setExpanded(true);
    if (quantity === 0) {
      addToCart(product, 1);
    }
  };

  const handleIncrease = () => addToCart(product, 1);

  const handleDecrease = () => {
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1);
    } else if (quantity === 1) {
      updateQuantity(product.id, 0);
      setExpanded(false);
    }
  };

  return (
    <article className="fashion-card">
      <div className="fashion-card__media">
        <button
          type="button"
          className="fashion-card__quick-view"
          onClick={() => onOpenModal(product)}
        >
          Quick view
        </button>
        <img
          src={imgSrc}
          alt={product.title}
          className="fashion-card__img"
          loading="lazy"
          onError={handleImageError}
          onClick={() => onOpenModal(product)}
        />
        {quantity > 0 && (
          <span className="fashion-card__badge-qty">{quantity} in bag</span>
        )}
      </div>

      <div className="fashion-card__body">
        <span className="fashion-card__category">{formatCategory(product.category)}</span>
        <h3 className="fashion-card__title">
          <Link to={`/product/${product.id}`}>{product.title}</Link>
        </h3>
        <p className="fashion-card__desc">{product.description}</p>

        <div className="fashion-card__footer">
          <span className="fashion-card__price">${product.price}</span>
          {expanded ? (
            <div className="fashion-card__qty">
              <button type="button" onClick={handleDecrease} aria-label="Decrease">
                <FaMinus />
              </button>
              <span>{quantity}</span>
              <button type="button" onClick={handleIncrease} aria-label="Increase">
                <FaPlus />
              </button>
            </div>
          ) : (
            <button type="button" className="fashion-card__add" onClick={handleAdd}>
              <FaShoppingBag /> Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
