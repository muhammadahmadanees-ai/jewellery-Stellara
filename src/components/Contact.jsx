"use client";

import { supabase } from '../supabase';
import {useRef,useState} from 'react';
import {submitInquiry} from '../lib/inquiry';
import {trackLead} from '../lib/analytics';

const Contact = ({ standalone = false }) => {
  const Heading = standalone ? 'h1' : 'h2';
  const busy=useRef(false);
  const [status,setStatus]=useState('idle');
  const handleSubmit=async e=>{
    e.preventDefault();
    if(busy.current) return;
    busy.current=true;
    setStatus('sending');
    const form=e.currentTarget;
    const formData=new FormData(form);
    formData.append('access_key','c4577e68-950f-4baf-970c-f2149c69a47a');
    formData.append('subject','New General Inquiry - STELLARA');
    try{
      const {copySaved}=await submitInquiry(formData,{saveCopy:()=>supabase.from('orders').insert([{
        name:formData.get('name'),email:formData.get('email'),message:formData.get('message'),type:'General Inquiry',status:'new'
      }])});
      if(!copySaved) console.warn('Inquiry email sent; admin copy not confirmed.');
      trackLead();
      form.reset();
      setStatus('success');
    }catch{
      setStatus('error');
    } finally{busy.current=false;}
  };

  return (
    <section id="contact" className="section">
      <div className="container contact-container">
        <div className="contact-info">
          <Heading id="contact-us">Contact Us</Heading>
          <ul className="contact-details">
            <li><strong>Email:</strong> <a href="mailto:jewellerystellara@gmail.com">jewellerystellara@gmail.com</a></li>
            <li><strong>Phone:</strong> <a href="tel:+923164934759">03164934759</a></li>
          </ul>
          <div className="about-stats" style={{ marginTop: '20px', justifyContent: 'flex-start' }}>
            <a href={`https://wa.me/923164934759?text=${encodeURIComponent("Hello Stellara Jewellery! 👋 I visited your website and I'm interested in placing an order. Could you please help me with your jewellery collections, pricing, and availability? Thank you!")}`} target="_blank" rel="noreferrer" className="social-icon whatsapp" aria-label="Chat on WhatsApp">
              <i className="fab fa-whatsapp"></i>
            </a>
            <a href="https://www.instagram.com/jewellerystellara" target="_blank" rel="noreferrer" className="social-icon instagram" aria-label="STELLARA on Instagram">
              <i className="fab fa-instagram"></i>
            </a>
            <a href="mailto:jewellerystellara@gmail.com" className="social-icon gmail" aria-label="Email STELLARA">
              <i className="fas fa-envelope"></i>
            </a>
          </div>
        </div>
        <div className="contact-form">
          <form id="inquiry-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input type="text" id="name" name="name" placeholder="Your Name" required />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" name="email" placeholder="Your Email" required />
            </div>
            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea id="message" name="message" rows="4" placeholder="How can we help you?" required></textarea>
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={status==='sending'}>{status==='sending'?'Sending…':'Send Inquiry'}</button>
            <p role="status" aria-live="polite">{status==='success'?'Your inquiry was sent.':status==='error'?'We could not confirm delivery. Please try again or contact us by WhatsApp. If a timeout occurred, your message may already have arrived.':''}</p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
