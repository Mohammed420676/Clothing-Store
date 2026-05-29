import React from 'react';
import { Link } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { STORE_NAME } from '../data/clothingStoreData';

const ABOUT_IMAGE =
  'https://images.pexels.com/photos/1884584/pexels-photo-1884584.jpeg?auto=compress&cs=tinysrgb&w=400&h=500&dpr=1';

function AboutUs() {
  return (
    <div style={{ padding: '1rem', maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1rem 0' }}>
        <Link to="/" className="back-link">
          <FaArrowLeft />
        </Link>
        <h1>About {STORE_NAME}</h1>
      </div>

      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <img
          src={ABOUT_IMAGE}
          width={200}
          height={260}
          alt={STORE_NAME}
          style={{ objectFit: 'cover', borderRadius: 4 }}
          loading="lazy"
        />
        <div style={{ flex: 1, minWidth: 260, lineHeight: 1.7 }}>
          <p>
            {STORE_NAME} is a modern clothing boutique offering curated menswear, womenswear,
            and accessories. We believe great style should be accessible — quality fabrics, thoughtful
            fits, and pieces you will reach for season after season.
          </p>
          <p style={{ marginTop: '1rem' }}>
            From everyday essentials to statement outerwear, every item in our collection is chosen
            for comfort, durability, and timeless design. Shop online with fast shipping and easy returns.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AboutUs;
