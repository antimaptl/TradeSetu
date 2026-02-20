import React, { useState } from 'react';
import { Container, Button as BsButton } from 'reactstrap';
import { FiPlus, FiMinus } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../../components/Static/Layout/Layout';
import '../../assets/scss/custom/pages/home.css';

const FAQItem = ({ question, answer }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="rounded" style={{ transition: 'background-color 0.2s' }}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-100 py-3 px-4 d-flex justify-content-between align-items-center text-start border-0 bg-transparent"
                style={{ outline: 'none' }}
            >
                <span className="h6 fw-semibold mb-0 pe-4">{question}</span>
                <span 
                    className="rounded-circle p-2 d-flex align-items-center justify-content-center flex-shrink-0" 
                    style={{ 
                        backgroundColor: isOpen ? 'var(--color-primary)' : '#f8f9fa',
                        color: isOpen ? 'white' : '#6c757d',
                        transition: 'all 0.3s',
                        width: '32px',
                        height: '32px'
                    }}
                >
                    {isOpen ? <FiMinus size={16} /> : <FiPlus size={16} />}
                </span>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        style={{ overflow: 'hidden' }}
                    >
                        <p className="pb-4 px-4 text-muted mb-0" style={{ lineHeight: '1.7' }}>
                            {answer}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const FAQ = () => {
    const faqs = [
        { question: 'What industry sectors do you operate in?', answer: 'We specialize in FinTech, E-commerce, Supply Chain, and Healthcare sectors, providing tailored digital solutions.' },
        { question: 'Do you offer custom software development?', answer: 'Yes, we build fully customized software solutions designed to meet the specific needs of your business. Our team works closely with you to understand your requirements.' },
        { question: 'How do you ensure data security?', answer: 'We follow industry-standard security protocols including end-to-end encryption, regular audits, and compliance with GDPR/SOC2. Your data privacy is our top priority.' },
        { question: 'What is your pricing model?', answer: 'We offer flexible engagement models including fixed-price projects and time-and-materials for ongoing support. We can discuss which model best fits your project needs.' },
        { question: 'Do you provide post-launch support?', answer: 'Absolutely. We offer comprehensive maintenance and support packages to ensure your software remains up-to-date and performs optimally.' },
    ];

    return (
        <Layout>
        <div className="py-5" style={{ minHeight: '80vh', backgroundColor: 'var(--color-lightBg)' }}>
            <Container style={{ maxWidth: '48rem' }}>
                <div className="text-center mb-5">
                    <h1 className="display-4 fw-bold mb-4">
                        Frequently Asked Questions
                    </h1>
                    <p className="fs-5 text-muted mx-auto" style={{ maxWidth: '42rem' }}>
                        Everything you need to know about our services and how we work.
                    </p>
                </div>

                <div className="bg-white rounded shadow-lg border">
                    {faqs.map((faq, index) => (
                        <div key={index} className={`p-2 ${index < faqs.length - 1 ? 'border-bottom' : ''}`}>
                            <FAQItem {...faq} />
                        </div>
                    ))}
                </div>

                <div className="mt-5 text-center rounded p-5" style={{ backgroundColor: 'rgba(74, 0, 224, 0.05)' }}>
                    <h3 className="h3 fw-bold mb-3">Still have questions?</h3>
                    <p className="text-muted mb-4 mx-auto" style={{ maxWidth: '36rem' }}>
                        Can't find the answer you're looking for? Please chat to our friendly team.
                    </p>
                    <BsButton 
                        color="primary" 
                        tag="a" 
                        href="/contact"
                        className="rounded-pill px-4 py-2 shadow"
                    >
                        Get in Touch
                    </BsButton>
                </div>
            </Container>
        </div>
        </Layout>
    );
};

export default FAQ;
