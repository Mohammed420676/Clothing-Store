import { useRef } from 'react';
import emailjs from '@emailjs/browser';
import { Link } from 'react-router-dom';
import {  FaArrowLeft } from 'react-icons/fa';

function ContactUs() {

  const form = useRef();
const sendEmail = (e) => {
  e.preventDefault();

  // Add validation
  if (
    !import.meta.env.VITE_EMAILJS_SERVICE_ID ||
    !import.meta.env.VITE_EMAILJS_TEMPLATE_ID ||
    !import.meta.env.VITE_EMAILJS_PUBLIC_KEY
  ) {
    alert('Email service not configured');
    return;
  }

  emailjs
    .sendForm(
      import.meta.env.VITE_EMAILJS_SERVICE_ID,
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
      form.current,
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    )
    .then(
      (result) => {
        console.log('SUCCESS!', result.text);
        alert('Message sent successfully!');
      },
      (error) => {
        console.error('FAILED...', error.text);
        alert('Failed to send message: ' + error.text);
      }
    );
};
  return (
    <div style={{ padding: '4rem 1rem' }}>
      <div className="pagination" style={{ display: 'flex', alignItems: 'center', gap: '1rem' , margin: '1rem auto' }}>
          <Link to="/" className="back-link"> <FaArrowLeft /></Link>
          <h1 className="contactUs">Contact Us</h1>
          {/* <h1 className="contactUsTitle">Contact Us</h1> */}
            </div>
      
      <div className="contactContainer">

        <div className="contactDetails">
          <div className="__contactDtlInfo">
            
            <div className="lb-second-section">
                <span className="regular-text"> Наименование организации: </span>
                <span className="important-text"> ИП Барышникова Арина Александровна  
</span>
            </div>
            <div className="lb-second-section">
                <span className="regular-text"> Юридический адрес: </span>
                <span className="important-text"> Г. Челябинск, ул. Неймана, д. 16  
</span>
            </div>
            <div className="lb-second-section">
                <span className="regular-text"> Сфера деятельности: </span>
                <span className="important-text"> 56.10 - Деятельность ресторанов и услуги по доставке продуктов питания.  <br />56.10.21 - Услуги по доставке продуктов питания и напитков.
</span>
            </div>
          	<div className="lb-second-section">
                <span className="regular-text"> ИНН: </span>
                <span className="important-text"> 745115186370  
</span>
            </div>
			<div className="lb-second-section">
                <span className="regular-text"> ОГРН: </span>
                <span className="important-text"> 324745600022372  
</span>
            </div>
			<div className="lb-second-section">
                <span className="regular-text"> Р/с: </span>
                <span className="important-text">40802810172000118607</span>
            </div>
          	<div className="lb-second-section">
                <span className="regular-text"> К/с: </span>
                <span className="important-text"> -</span>
            </div>
        </div>

        </div>
        <div className="contactForm">
          <div className="__contactData">
            <div className="lb-top-section">
                <img src="https://53a7276f-d68f-462e-a2bf-df223e005be4.selstorage.ru/uploads/organization_common_photo/photo/4295/location-01__8_.png" width={50} height={50} alt="Иконка адреса"/>
                <span className="important-text"> Россия, Г. Челябинск, ул. Неймана, д. 16  </span>
            </div>
            <div className="lb-top-section">
                <img src="https://53a7276f-d68f-462e-a2bf-df223e005be4.selstorage.ru/uploads/organization_common_photo/photo/4293/mail-01__5_.png" width={50} height={50} alt="Иконка почты"/>
                <span className="important-text"> -</span>
            </div>
            <div className="lb-top-section">
                <img src="https://53a7276f-d68f-462e-a2bf-df223e005be4.selstorage.ru/uploads/organization_common_photo/photo/4294/call__9_.png" width={50} height={50} alt="Иконка телефона"/>
                <span className="important-text"> 8(995)460-40-80 </span>
            </div>
          </div>
      <div className="__formData">
          <form ref={form} onSubmit={sendEmail}>
            <div>
              <label htmlFor="name" className="formLabel">Name:</label><br />
              <input 
                id="name" 
                className="formInput" 
                type="text" 
                name="user_name"
                placeholder="Your full name"
                autoComplete="name"
                required 
              />
            </div>
            <div>
              <label htmlFor="email" className="formLabel">Email:</label><br />
              <input 
                id="email" 
                className="formInput" 
                type="email" 
                name="user_email"
                placeholder="your.email@example.com"
                autoComplete="email"
                required 
              />
            </div>
            <div className="textareaBlock">
              <label htmlFor="message" className="formLabel">Message:</label><br />
              <textarea 
                id="message" 
                className="textarea" 
                rows="5"
                name="message"
                placeholder="Type your message here..."
                autoComplete="off"
                required
              ></textarea>
            </div>
            <button className="button" type="submit">Submit</button>
            <div id="form-messages" className="hidden"> Thank you for submiting we will get back to you soon!</div>
          </form>
      </div>
         
    </div>
   </div>
      
   </div>
  );
}

export default ContactUs;
