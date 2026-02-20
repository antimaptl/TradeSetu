import React from 'react';
import { Container, Row, Col, Button as BsButton, Form, FormGroup, Label, Input } from 'reactstrap';
import { FiMapPin, FiPhone, FiMail } from 'react-icons/fi';
import Layout from '../../components/Static/Layout/Layout';
import '../../assets/scss/custom/pages/home.css';

const Contact = () => {
    return (
        <Layout>
        <div className="py-5" style={{ minHeight: '80vh', backgroundColor: 'var(--color-lightBg)' }}>
            <Container>
                <Row className="g-5">

                    {/* Contact Info */}
                    <Col md={6}>
                        <h1 className="display-4 fw-bold mb-4">Get in Touch</h1>
                        <p className="text-muted mb-4 fs-5">
                            Have a question or want to work together? We'd love to hear from you.
                        </p>

                        <div className="d-flex flex-column gap-4">
                            <div className="d-flex gap-3">
                                <div className="p-3 rounded" style={{ backgroundColor: 'rgba(74, 0, 224, 0.1)', color: 'var(--color-primary)' }}>
                                    <FiMapPin size={24} />
                                </div>
                                <div>
                                    <h3 className="h5 fw-semibold mb-1">Visit Us</h3>
                                    <p className="text-muted mb-0">123 Business Park, Tech City<br />Mumbai, MH 400001</p>
                                </div>
                            </div>

                            <div className="d-flex gap-3">
                                <div className="p-3 rounded" style={{ backgroundColor: 'rgba(74, 0, 224, 0.1)', color: 'var(--color-primary)' }}>
                                    <FiPhone size={24} />
                                </div>
                                <div>
                                    <h3 className="h5 fw-semibold mb-1">Call Us</h3>
                                    <p className="text-muted mb-0">+91 98765 43210</p>
                                </div>
                            </div>

                            <div className="d-flex gap-3">
                                <div className="p-3 rounded" style={{ backgroundColor: 'rgba(74, 0, 224, 0.1)', color: 'var(--color-primary)' }}>
                                    <FiMail size={24} />
                                </div>
                                <div>
                                    <h3 className="h5 fw-semibold mb-1">Email Us</h3>
                                    <p className="text-muted mb-0">hello@tradesetu.com</p>
                                </div>
                            </div>
                        </div>

                        {/* Map Placeholder */}
                        <div className="mt-5 rounded d-flex align-items-center justify-content-center" style={{ height: '16rem', backgroundColor: '#e9ecef' }}>
                            <span className="text-muted fw-medium">Map Integration</span>
                        </div>
                    </Col>

                    {/* Contact Form */}
                    <Col md={6}>
                        <div className="bg-white p-4 rounded shadow border">
                            <h2 className="h3 fw-bold mb-4">Send Message</h2>
                            <Form>
                                <FormGroup>
                                    <Label className="fw-medium">Name</Label>
                                    <Input
                                        type="text"
                                        placeholder="John Doe"
                                        className="py-2"
                                    />
                                </FormGroup>
                                <FormGroup>
                                    <Label className="fw-medium">Email</Label>
                                    <Input
                                        type="email"
                                        placeholder="john@example.com"
                                        className="py-2"
                                    />
                                </FormGroup>
                                <FormGroup>
                                    <Label className="fw-medium">Message</Label>
                                    <Input
                                        type="textarea"
                                        rows="4"
                                        placeholder="How can we help you?"
                                        className="py-2"
                                    />
                                </FormGroup>
                                <BsButton color="primary" type="submit" className="w-100">Send Message</BsButton>
                            </Form>
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
        </Layout>
    );
};

export default Contact;
