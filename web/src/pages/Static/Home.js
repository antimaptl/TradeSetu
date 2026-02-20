import React from 'react';
import { motion } from 'framer-motion';
import { FiArrowRight, FiCheckCircle, FiTrendingUp, FiShield, FiGlobe } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Button as BsButton } from 'reactstrap';
import ServiceCard from '../../components/Static/UI/ServiceCard';
import ImageServiceCard from '../../components/Static/UI/ImageServiceCard';
import businessConsultingImg from '../../assets/images/static/business-consulting.png';
import { FiUsers, FiBarChart2 } from 'react-icons/fi';
import Layout from '../../components/Static/Layout/Layout';
import '../../assets/scss/custom/pages/home.css';

const Home = () => {
    const services = [
        { icon: FiTrendingUp, title: 'Business Growth', description: 'Strategies to scale your operations and increase market reach effectively.' },
        { icon: FiShield, title: 'Secure Trading', description: 'Advanced security protocols to ensure safe and reliable transactions every time.' },
        { icon: FiGlobe, title: 'Global Reach', description: 'Connect with international markets and expand your business horizons.' },
    ];

    return (
        <Layout>
        <div style={{ overflow: 'hidden' }}>
            {/* Hero Section */}
            <section className="position-relative py-5" style={{ paddingTop: '5rem', paddingBottom: '8rem' }}>
                <div className="position-absolute w-100 h-100 hero-gradient-bg" style={{ top: 0, left: 0, zIndex: -1 }} />

                <Container>
                    <Row className="justify-content-center">
                        <Col lg={10} className="text-center">
                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="display-3 fw-bold mb-4"
                            >
                                Bridge the Gap to <br />
                                <span className="gradient-text d-inline-block">
                                    Endless Possibilities
                                </span>
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lead text-muted mb-5 mx-auto"
                                style={{ maxWidth: '700px' }}
                            >
                                TradeSetu connects businesses with opportunities. We provide the digital infrastructure you need to thrive in the modern economy.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="d-flex flex-column flex-sm-row gap-3 justify-content-center"
                            >
                                <Link to="/signup">
                                    <BsButton color="primary" size="lg" className="px-4 py-2 btn-hover-arrow">
                                        Get Started
                                        <FiArrowRight className="ms-2 arrow-icon" />
                                    </BsButton>
                                </Link>
                                <Link to="/services">
                                    <BsButton outline color="primary" size="lg" className="px-4 py-2">Explore Services</BsButton>
                                </Link>
                            </motion.div>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Intro Section */}
            <section className="py-5 bg-white">
                <Container>
                    <Row className="align-items-center g-5">
                        <Col md={6}>
                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                            >
                                <h2 className="display-5 fw-bold mb-4">Who We Are</h2>
                                <p className="text-muted mb-4 fs-5 lh-lg">
                                    TradeSetu is a premier digital solutions provider dedicated to empowering businesses.
                                    Our mission is to simplify complex trade processes through innovative technology and customer-centric design.
                                </p>
                                <ul className="list-unstyled">
                                    {['Trusted by 500+ Companies', '24/7 Expert Support', '99.9% Uptime Guarantee'].map((item, index) => (
                                        <li key={index} className="d-flex align-items-center mb-2">
                                            <FiCheckCircle className="text-success me-2" size={20} /> 
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>
                        </Col>
                        <Col md={6}>
                            <motion.div
                                initial={{ opacity: 0, x: 50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                className="position-relative rounded shadow-lg overflow-hidden"
                                style={{ height: '400px' }}
                            >
                                <img
                                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"
                                    alt="About TradeSetu Team"
                                    className="w-100 h-100 object-fit-cover"
                                />
                            </motion.div>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Our Expertise Section */}
            <section className="py-5 bg-light">
                <Container>
                    <div className="text-center mb-5">
                        <h2 className="display-5 fw-bold">
                            We work with the world's leading organizations
                        </h2>
                    </div>

                    <Row className="g-4">
                        <Col md={4}>
                            <ImageServiceCard
                                image={businessConsultingImg}
                                icon={FiUsers}
                                title="Business Consulting"
                                description="We offer management consulting services, with management and onground operational support, to help run your global operations."
                            />
                        </Col>
                        <Col md={4}>
                            <ImageServiceCard
                                image="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80"
                                icon={FiBarChart2}
                                title="Advanced Analytics"
                                description="We offer management consulting services, with management and onground operational support, to help run your global operations."
                            />
                        </Col>
                        <Col md={4}>
                            <ImageServiceCard
                                image="https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=800&q=80"
                                icon={FiGlobe}
                                title="Customer Insights"
                                description="We offer management consulting services, with management and onground operational support, to help run your global operations."
                            />
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Services Preview */}
            <section className="py-5 bg-white">
                <Container>
                    <div className="text-center mx-auto mb-5" style={{ maxWidth: '800px' }}>
                        <h2 className="display-5 fw-bold mb-3">Why Choose Us?</h2>
                        <p className="text-muted">
                            We bring a unique blend of expertise and innovation to every project, ensuring your business stays ahead of the curve.
                        </p>
                    </div>

                    <Row className="g-4">
                        {services.map((service, index) => (
                            <Col md={4} key={index}>
                                <ServiceCard {...service} />
                            </Col>
                        ))}
                    </Row>
                </Container>
            </section>

            {/* CTA Section */}
            <section className="py-5 bg-light">
                <Container>
                    <Row className="justify-content-center">
                        <Col lg={8} className="text-center">
                            <h2 className="display-5 fw-bold mb-4">Ready to Transform Your Business?</h2>
                            <p className="lead mb-4">Join thousands of businesses that trust TradeSetu for their digital needs.</p>
                            <Link to="/contact">
                                <BsButton 
                                    color="primary" 
                                    size="lg" 
                                    className="px-5 py-3 rounded-pill shadow scale-hover"
                                >
                                    Contact Us Today
                                </BsButton>
                            </Link>
                        </Col>
                    </Row>
                </Container>
            </section>
        </div>
        </Layout>
    );
};

export default Home;
