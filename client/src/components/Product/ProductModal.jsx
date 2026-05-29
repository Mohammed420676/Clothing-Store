import React, { useState } from 'react';
import { FaTimes, FaCartPlus } from 'react-icons/fa';
import { FALLBACK_PRODUCT_IMAGE } from '../../data/clothingStoreData';

// const ProductModal = ({ product, onClose, addToCart, updateQuantity, getCartQuantity }) => {
//   const quantity = getCartQuantity(product.id);

  const ProductModal = ({ product, onClose, addToCart, getCartQuantity }) => {
  const quantity = getCartQuantity(product.id);
  const [imgSrc, setImgSrc] = useState(product.image || FALLBACK_PRODUCT_IMAGE);

  // const handleIncrease = () => {
  //   addToCart(product, 1);
  // };

  // const handleDecrease = () => {
  //   if (quantity > 1) {
  //     updateQuantity(product.id, quantity - 1);
  //   } else if (quantity === 1) {
  //     updateQuantity(product.id, 0);
  //   }
  // };

   const handleAddToCart = () => {
    addToCart(product, 1);
    onClose(); // Add this line to close modal after adding
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button onClick={onClose} className="modal-close-btn">
          <FaTimes />
        </button>
        <div className="popupProductModal">
        <div className="modalImageContainer">
        <img
          src={imgSrc}
          alt={product.title}
          className="modal-image"
          onError={() => setImgSrc(FALLBACK_PRODUCT_IMAGE)}
        />
        <div className="cart-overlay">
                    <FaCartPlus className="cart-icon" />
                    {quantity}
        </div>
        </div>
        <div className='modalContent'>
        <div className="modal-header">
          {/* <button onClick={onClose} className="modal-back-btn">
            <FaArrowLeft />
          </button> */}
          <h2 className="modal-title">{product.title}</h2>
          <p className="modal-description">{product.description}</p>
          <p className="modal-price">${product.price}</p>
        </div>
        
        <div className="modal-price-container addToCart">
          
          {/* <div className="quantity-controls"> */}

            {/* <button onClick={handleDecrease} className="decrease-btn">
              <FaMinus />
            </button>
            <span className="quantity-display">{quantity}</span>
            <button onClick={handleIncrease} className="increase-btn">
              <FaPlus />
            </button> */}

             <button  onClick={handleAddToCart}>
               <span><b> ${product.price}</b> </span>
             <span><FaCartPlus className="addToCart-icon" /></span>
             </button>
          {/* </div> */}
        </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
