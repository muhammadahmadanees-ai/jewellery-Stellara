"use client";
import { useState } from 'react';

import { faqs } from '../lib/faq';

const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`faq-item ${isOpen ? 'open' : ''}`}>
      <button className="faq-question" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        {question} <span className="faq-icon">+</span>
      </button>
      <div className="faq-answer">
        <p dangerouslySetInnerHTML={{ __html: answer }}></p>
      </div>
    </div>
  );
};

const FAQ = ({ standalone = false }) => {
  const Heading = standalone ? 'h1' : 'h2';


  return (
    <section id="faq" className="section bg-dark">
      <div className="container">
        <div className="section-header">
          <Heading>Frequently Asked Questions</Heading>
          <p>Everything you need to know.</p>
        </div>
        <div className="faq-list">
          {faqs.map((faq, index) => (
            <FAQItem key={index} question={faq.question} answer={faq.answer} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
