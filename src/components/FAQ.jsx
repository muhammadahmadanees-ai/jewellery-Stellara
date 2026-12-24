"use client";
import { useState } from 'react';

import { slugify } from '../lib/slug';
import { faqs } from '../lib/faq';

const FAQItem = ({ question, answer, standalone }) => {
  const Heading = standalone ? "h2" : "h3";
  const id = slugify(question);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`faq-item ${isOpen ? 'open' : ''}`}>
      <Heading id={id} style={{ margin: 0 }}>
        <button className="faq-question" aria-expanded={isOpen} aria-controls={id + "-answer"} onClick={() => setIsOpen(!isOpen)}>
          {question} <span aria-hidden="true" className="faq-icon">+</span>
        </button>
      </Heading>
      <div id={id + "-answer"} aria-hidden={!isOpen} className="faq-answer">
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
          <Heading id="frequently-asked-questions">Frequently Asked Questions</Heading>
          <p>Everything you need to know.</p>
        </div>
        <div className="faq-list">
          {faqs.map((faq) => (
            <FAQItem key={faq.question} standalone={standalone} question={faq.question} answer={faq.answer} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
