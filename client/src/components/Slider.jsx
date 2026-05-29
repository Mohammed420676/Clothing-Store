//Modren slider 

import { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';


// Images 

import sushi1 from '../public/images/sushi_1.jpg';
import sushi1_mb from '../public/images/sushi_1-mb.jpg';
import sushi2 from '../public/images/sushi_2.jpg';
import sushi2_mb from '../public/images/sushi_2-mb.jpg';
import sushi3 from '../public/images/sushi_3.jpg';
import sushi3_mb from '../public/images/sushi_3-mb.jpg';
import sushi4 from '../public/images/sushi_4.jpg';
import sushi4_mb from '../public/images/sushi_4-mb.jpg';


const Slider = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = [
    {
      number: '01',
      backgroundColor: 'var(--primary-color)',
      desktopImage: sushi1,
      mobileImage: sushi1_mb,
      title: 'Here goes a headline',
      text: 'And a little description.',
      button: 'SHOP NOW',
      link: '#'
    },
    {
      number: '02',
      backgroundColor: '#090909',
      desktopImage: sushi2,
      mobileImage: sushi2_mb,
      title: 'Here goes a back headline',
      text: 'And a little description.',
      button: 'SHOP NOW',
      link: '#'
    },
    {
      number: '03',
      backgroundColor: '#8f7147',
      desktopImage: sushi3,
      mobileImage: sushi3_mb,
      title: 'Here goes a back headline',
      text: 'And a little description.',
      button: 'SHOP NOW',
      link: '#'
    },
    {
      number: '04',
      backgroundColor: '#082d12',
      desktopImage: sushi4,
      mobileImage: sushi4_mb,
      title: 'Here goes a back headline',
      text: 'And a little description.',
      button: 'SHOP NOW',
      link: '#'
    }
    // Add more slides as needed
  ];

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="swiper-container">
      <Swiper
        modules={[Navigation, Pagination]}
        spaceBetween={0}
        slidesPerView={1}
        navigation={{
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
        }}
        pagination={{
          el: '.swiper-pagination',
          clickable: true,
          renderBullet: (index, className) => {
            return `<span class="${className}"></span>`;
          },
        }}
        onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
      >
        {slides.map((slide, index) => (
          <SwiperSlide 
            key={index}
            style={{ backgroundColor: slide.backgroundColor }}
          >
            <div 
              className="swiper-item"
              style={{ 
                backgroundImage: `url(${isMobile ? slide.mobileImage : slide.desktopImage})`
              }}
            >
              <span className="number">{slide.number}</span>
              <div className={`slide-text ${activeIndex === index ? 'playText' : ''}`}>
                <h1>{slide.title}</h1>
                {slide.text && <p>{slide.text}</p>}
                <button className="btn">{slide.button}</button>
              </div>
            </div>
          </SwiperSlide>
        ))}

        <div className="swiper-arrows">
          <div className="swiper-button-prev"><span></span></div>
          <div className="swiper-button-next"><span></span></div>
        </div>
        
        <div className="swiper-pagination"></div>
      </Swiper>
    </div>
  );
};

export default Slider;


// // components/Slider.jsx
// import { useState } from 'react';
// const Slider = () => {
//   const [currentSlide, setCurrentSlide] = useState(0);
//   const slides = [
//     {
//       backgroundImage: 'https://53a7276f-d68f-462e-a2bf-df223e005be4.selstorage.ru/uploads/special/photo/5801/%D0%91%D0%B0%D0%BD%D0%BD%D0%B5%D1%80__1__1_.webp',
//       // content: <>
//       //   {/* <h2>АЛЛО<br />ВУППУ</h2>
//       //   <p>Роллы<br />при заказе от 1700 ₽</p> */}
      
//       //   {/* <div className="gift-section">
//       //     <p>В подарок</p>
//       //     <p>Краин Ролл с коренной курицей</p>
//       //     <p>Запеченный ролл Кани</p>
//       //   </div> */}
//       // </>
//     },
//     {
//       backgroundImage: 'https://53a7276f-d68f-462e-a2bf-df223e005be4.selstorage.ru/uploads/special/photo/5806/%D0%91%D0%B0%D0%BD%D0%BD%D0%B5%D1%80__3.webp',
//       // content: <>
//       //   {/* Add content for second slide */}
//       //   {/* <h2>Slide 2 Title</h2>
//       //   <p>Slide 2 Content</p> */}
//       // </>
//     },
//   ];

//   const nextSlide = () => {
//     setCurrentSlide((prev) => (prev + 1) % slides.length);
//   };

//   const prevSlide = () => {
//     setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
//   };

//   return (
//        <div className="slider-container">
//     <div className="slider">
//       <div 
//         className="slide-content"
//         style={{ backgroundImage: `url(${slides[currentSlide].backgroundImage})` }}
//         key={currentSlide}
//       >
//         <div className="content-overlay">
//           {slides[currentSlide].content}
//         </div>
//       </div>
        
//         <button className="nav-btn prev" onClick={prevSlide}>&lt;</button>
//         <button className="nav-btn next" onClick={nextSlide}>&gt;</button>
        
//         <div className="dots-container">
//           {slides.map((_, index) => (
//             <button
//               key={index}
//               className={`dot ${index === currentSlide ? 'active' : ''}`}
//               onClick={() => setCurrentSlide(index)}
//             />
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

//  export default Slider;
// function Slider() {
//   return (
//     <div className="slider-wrapper">
//       <div className="slider-content" style={{ transform: 'translateX(0)' }}>
//         <div className="slider-slide slide1">Slide 1</div>
//         <div className="slider-slide slide2">Slide 2</div>
//       </div>
//     </div>
//   );
// }

// export default Slider;
