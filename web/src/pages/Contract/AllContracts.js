import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, CardBody, Button, Modal, ModalHeader, ModalBody, Table, Badge } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { createSelector } from 'reselect';

// Components
import Breadcrumb from 'components/Common/Breadcrumb';

// Actions
import { getAllContracts, clearAllContractsState } from '../../store/actions';

const AllContracts = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [detailsModal, setDetailsModal] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);

    // Fetch contracts on component mount
    useEffect(() => {
        dispatch(clearAllContractsState());
        dispatch(getAllContracts());
    }, [dispatch]);

    // Select all contracts from Redux store
    const AllContractsProperties = createSelector(
        (state) => state.AllContracts,
        (allContracts) => ({
            contracts: allContracts.contracts,
            loading: allContracts.loading,
            error: allContracts.error,
        })
    );

    const { contracts, loading, error } = useSelector(AllContractsProperties);

    // Handle row click to show details
    const handleRowClick = (contract) => {
        setSelectedContract(contract);
        setDetailsModal(true);
    };

    // Close details modal
    const handleDetailsClose = () => {
        setDetailsModal(false);
        setSelectedContract(null);
    };

    // Get status badge color
    const getStatusBadgeColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'active':
                return 'success';
            case 'cancelled':
                return 'danger';
            case 'completed':
                return 'primary';
            case 'pending':
                return 'warning';
            default:
                return 'secondary';
        }
    };

    return (
        <div className="page-content">
            <Container fluid>
                <Breadcrumb title={t("Contracts")} breadcrumbItem={t("All Contracts")} />

                <Row>
                    <Col lg={12}>
                        <Card>
                            <CardBody>
                                <div className="d-flex justify-content-between align-items-center mb-4">
                                    <h4 className="card-title mb-0">Contract List</h4>
                                    <Link to="/contract/create">
                                        <Button color="primary">
                                            <i className="mdi mdi-plus me-1"></i>
                                            Create New Contract
                                        </Button>
                                    </Link>
                                </div>

                                {error && (
                                    <div className="alert alert-danger" role="alert">
                                        {error}
                                    </div>
                                )}

                                {loading ? (
                                    <div className="text-center p-4">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="sr-only">Loading...</span>
                                        </div>
                                    </div>
                                ) : contracts && contracts.length > 0 ? (
                                    <div>
                                        {contracts.map((contract, index) => (
                                            <Card 
                                                key={contract._id || index} 
                                                className="shadow-sm border mb-3"
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <CardBody className="p-3">
                                                    <Row className="align-items-center">
                                                        {/* Contract Number */}
                                                        <Col xs={12} md={2} className="mb-2 mb-md-0">
                                                            <div className="d-flex align-items-center">
                                                                <div className="me-2">
                                                                    <i className="bx bx-file text-primary font-size-24"></i>
                                                                </div>
                                                                <div>
                                                                    <h5 className="font-size-14 mb-0">{contract.contract_number}</h5>
                                                                    <p className="text-muted mb-0 font-size-11">
                                                                        {new Date(contract.createdAt).toLocaleDateString()}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </Col>

                                                        {/* Broker For & Transportation */}
                                                        <Col xs={12} md={2} className="mb-2 mb-md-0">
                                                            <p className="text-muted mb-1 font-size-11">Broker For / Transport</p>
                                                            <div className="font-size-13">
                                                                {contract.broker_for ? (
                                                                    <Badge color="info" className="me-1 text-capitalize font-size-10">
                                                                        {contract.broker_for}
                                                                    </Badge>
                                                                ) : (
                                                                    <span className="text-muted">-</span>
                                                                )}
                                                                <span className="text-capitalize font-size-12">
                                                                    {contract.transportation_by ? ` / ${contract.transportation_by}` : ''}
                                                                </span>
                                                            </div>
                                                        </Col>

                                                        {/* Seller */}
                                                        <Col xs={12} md={2} className="mb-2 mb-md-0">
                                                            <p className="text-muted mb-1 font-size-11">Seller</p>
                                                            <h5 className="font-size-13 mb-0">
                                                                {contract.seller_name || <span className="text-muted">-</span>}
                                                            </h5>
                                                        </Col>

                                                        {/* Buyer */}
                                                        <Col xs={12} md={2} className="mb-2 mb-md-0">
                                                            <p className="text-muted mb-1 font-size-11">Buyer</p>
                                                            <h5 className="font-size-13 mb-0">
                                                                {contract.buyer_name || <span className="text-muted">-</span>}
                                                            </h5>
                                                        </Col>

                                                        {/* Commodities */}
                                                        <Col xs={12} md={2} className="mb-2 mb-md-0">
                                                            <p className="text-muted mb-1 font-size-11">Commodities</p>
                                                            <div className="d-flex align-items-center">
                                                                <Badge color="secondary" className="font-size-10 me-1">
                                                                    {Array.isArray(contract.commodityDetails) ? contract.commodityDetails.length : 0}
                                                                </Badge>
                                                                <span className="font-size-12">
                                                                    {contract.incoterm || '-'}
                                                                </span>
                                                            </div>
                                                        </Col>

                                                        {/* Status & Action */}
                                                        <Col xs={12} md={2} className="text-md-end">
                                                            <div className="mb-2">
                                                                <Badge 
                                                                    color={getStatusBadgeColor(contract.status)} 
                                                                    className="text-capitalize font-size-11"
                                                                >
                                                                    {contract.status || 'pending'}
                                                                </Badge>
                                                            </div>
                                                            <Button 
                                                                color="info" 
                                                                size="sm"
                                                                onClick={() => handleRowClick(contract)}
                                                            >
                                                                <i className="mdi mdi-eye me-1"></i>
                                                                View Details
                                                            </Button>
                                                        </Col>
                                                    </Row>
                                                </CardBody>
                                            </Card>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center p-4">
                                        <p className="text-muted">No contracts found</p>
                                    </div>
                                )}
                            </CardBody>
                        </Card>
                    </Col>
                </Row>

                {/* Details Modal */}
                <Modal isOpen={detailsModal} toggle={handleDetailsClose} size="xl" backdrop="static">
                    <ModalHeader toggle={handleDetailsClose} className="bg-primary text-white">
                        <i className="bx bx-file me-2"></i>
                        Contract Details
                    </ModalHeader>
                    <ModalBody className="p-4">
                        {selectedContract ? (
                            <div>
                                {/* Header Info Card */}
                                <Card className="border-0 shadow-sm mb-4">
                                    <CardBody className="bg-soft-primary">
                                        <Row className="align-items-center">
                                            <Col md={8}>
                                                <div className="d-flex align-items-center">
                                                    <div className="me-3">
                                                        <i className="bx bx-file text-primary font-size-48"></i>
                                                    </div>
                                                    <div>
                                                        <h4 className="mb-1 text-primary">{selectedContract.contract_number}</h4>
                                                        <p className="text-muted mb-0">
                                                            <i className="mdi mdi-calendar me-1"></i>
                                                            Created: {new Date(selectedContract.createdAt).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            </Col>
                                            <Col md={4} className="text-end">
                                                <Badge 
                                                    color={getStatusBadgeColor(selectedContract.status)} 
                                                    className="text-capitalize px-3 py-2 font-size-14"
                                                    style={{ letterSpacing: '0.5px' }}
                                                >
                                                    <i className="mdi mdi-check-circle me-1"></i>
                                                    {selectedContract.status || 'pending'}
                                                </Badge>
                                            </Col>
                                        </Row>
                                    </CardBody>
                                </Card>

                                {/* Basic Information */}
                                <Card className="border-0 shadow-sm mb-3">
                                    <CardBody>
                                        <h5 className="text-primary mb-3">
                                            <i className="mdi mdi-information-outline me-2"></i>
                                            Basic Information
                                        </h5>
                                        <Row className="mb-2">
                                            <Col md={4}>
                                                <div className="d-flex align-items-start mb-3">
                                                    <i className="mdi mdi-file-document text-primary font-size-18 me-2 mt-1"></i>
                                                    <div>
                                                        <p className="text-muted mb-0 font-size-12">Contract Number</p>
                                                        <p className="mb-0 font-weight-medium">{selectedContract.contract_number}</p>
                                                    </div>
                                                </div>
                                            </Col>
                                            {selectedContract.broker_for && (
                                                <Col md={4}>
                                                    <div className="d-flex align-items-start mb-3">
                                                        <i className="mdi mdi-account-tie text-info font-size-18 me-2 mt-1"></i>
                                                        <div>
                                                            <p className="text-muted mb-0 font-size-12">Broker For</p>
                                                            <Badge color="info" className="text-capitalize font-size-12">
                                                                {selectedContract.broker_for}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                </Col>
                                            )}
                                            <Col md={4}>
                                                <div className="d-flex align-items-start mb-3">
                                                    <i className="mdi mdi-truck text-warning font-size-18 me-2 mt-1"></i>
                                                    <div>
                                                        <p className="text-muted mb-0 font-size-12">Transportation</p>
                                                        <p className="mb-0 font-weight-medium text-capitalize">{selectedContract.transportation_by || '-'}</p>
                                                    </div>
                                                </div>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col md={4}>
                                                <div className="d-flex align-items-start mb-3">
                                                    <i className="mdi mdi-file-outline text-success font-size-18 me-2 mt-1"></i>
                                                    <div>
                                                        <p className="text-muted mb-0 font-size-12">Incoterm</p>
                                                        <p className="mb-0 font-weight-medium">{selectedContract.incoterm || '-'}</p>
                                                    </div>
                                                </div>
                                            </Col>
                                            <Col md={4}>
                                                <div className="d-flex align-items-start mb-3">
                                                    <i className="mdi mdi-domain text-danger font-size-18 me-2 mt-1"></i>
                                                    <div>
                                                        <p className="text-muted mb-0 font-size-12">Entity</p>
                                                        <p className="mb-0 font-weight-medium">{selectedContract.entity_name || '-'}</p>
                                                    </div>
                                                </div>
                                            </Col>
                                        </Row>
                                    </CardBody>
                                </Card>

                                {/* Seller & Buyer Information */}
                                <Card className="border-0 shadow-sm mb-3">
                                    <CardBody>
                                        <h5 className="text-primary mb-3">
                                            <i className="mdi mdi-account-multiple-outline me-2"></i>
                                            Parties Information
                                        </h5>
                                        <Row>
                                            <Col md={6}>
                                                <div className="border-end pe-3">
                                                    <h6 className="text-success mb-3">
                                                        <i className="mdi mdi-account-arrow-right me-1"></i>
                                                        Seller Details
                                                    </h6>
                                                    <div className="mb-2">
                                                        <p className="text-muted mb-0 font-size-12">Seller Name</p>
                                                        <p className="mb-2 font-weight-medium">{selectedContract.seller_name || '-'}</p>
                                                    </div>
                                                    <div className="mb-2">
                                                        <p className="text-muted mb-0 font-size-12">Representative</p>
                                                        <p className="mb-2">{selectedContract.seller_representative_name || '-'}</p>
                                                    </div>
                                                    {selectedContract.seller_broker_name && (
                                                        <>
                                                            <div className="mb-2">
                                                                <p className="text-muted mb-0 font-size-12">Broker</p>
                                                                <p className="mb-2">{selectedContract.seller_broker_name}</p>
                                                            </div>
                                                            <div className="mb-2">
                                                                <p className="text-muted mb-0 font-size-12">Broker Representative</p>
                                                                <p className="mb-2">{selectedContract.seller_broker_representative_name || '-'}</p>
                                                            </div>
                                                        </>
                                                    )}
                                                    {selectedContract.seller_brokerage_amount && (
                                                        <div className="mb-2">
                                                            <p className="text-muted mb-0 font-size-12">Brokerage Amount</p>
                                                            <p className="mb-0 font-weight-medium text-success">
                                                                ₹{selectedContract.seller_brokerage_amount} {selectedContract.seller_brokerage_amount_unit || ''}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </Col>
                                            <Col md={6}>
                                                <div className="ps-3">
                                                    <h6 className="text-info mb-3">
                                                        <i className="mdi mdi-account-arrow-left me-1"></i>
                                                        Buyer Details
                                                    </h6>
                                                    <div className="mb-2">
                                                        <p className="text-muted mb-0 font-size-12">Buyer Name</p>
                                                        <p className="mb-2 font-weight-medium">{selectedContract.buyer_name || '-'}</p>
                                                    </div>
                                                    <div className="mb-2">
                                                        <p className="text-muted mb-0 font-size-12">Representative</p>
                                                        <p className="mb-2">{selectedContract.buyer_representative_name || '-'}</p>
                                                    </div>
                                                    {selectedContract.buyer_broker_name && (
                                                        <>
                                                            <div className="mb-2">
                                                                <p className="text-muted mb-0 font-size-12">Broker</p>
                                                                <p className="mb-2">{selectedContract.buyer_broker_name}</p>
                                                            </div>
                                                            <div className="mb-2">
                                                                <p className="text-muted mb-0 font-size-12">Broker Representative</p>
                                                                <p className="mb-2">{selectedContract.buyer_broker_representative_name || '-'}</p>
                                                            </div>
                                                        </>
                                                    )}
                                                    {selectedContract.buyer_brokerage_amount && (
                                                        <div className="mb-2">
                                                            <p className="text-muted mb-0 font-size-12">Brokerage Amount</p>
                                                            <p className="mb-0 font-weight-medium text-info">
                                                                ₹{selectedContract.buyer_brokerage_amount} {selectedContract.buyer_brokerage_amount_unit || ''}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </Col>
                                        </Row>
                                    </CardBody>
                                </Card>

                                {/* Delivery Information */}
                                {(selectedContract.origin || selectedContract.destination || selectedContract.delivery_period_from) && (
                                    <Card className="border-0 shadow-sm mb-3">
                                        <CardBody>
                                            <h5 className="text-primary mb-3">
                                                <i className="mdi mdi-map-marker-path me-2"></i>
                                                Delivery Information
                                            </h5>
                                            <Row className="mb-2">
                                                <Col md={4}>
                                                    <div className="d-flex align-items-start mb-3">
                                                        <i className="mdi mdi-map-marker text-success font-size-18 me-2 mt-1"></i>
                                                        <div>
                                                            <p className="text-muted mb-0 font-size-12">Origin</p>
                                                            <p className="mb-0 font-weight-medium">{selectedContract.origin || '-'}</p>
                                                        </div>
                                                    </div>
                                                </Col>
                                                <Col md={4}>
                                                    <div className="d-flex align-items-start mb-3">
                                                        <i className="mdi mdi-map-marker-check text-danger font-size-18 me-2 mt-1"></i>
                                                        <div>
                                                            <p className="text-muted mb-0 font-size-12">Destination</p>
                                                            <p className="mb-0 font-weight-medium">{selectedContract.destination || '-'}</p>
                                                        </div>
                                                    </div>
                                                </Col>
                                                <Col md={4}>
                                                    <div className="d-flex align-items-start mb-3">
                                                        <i className="mdi mdi-truck-delivery text-warning font-size-18 me-2 mt-1"></i>
                                                        <div>
                                                            <p className="text-muted mb-0 font-size-12">Delivery Basis</p>
                                                            <p className="mb-0 font-weight-medium">{selectedContract.delivery_basis || '-'}</p>
                                                        </div>
                                                    </div>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col md={6}>
                                                    <div className="d-flex align-items-start mb-3">
                                                        <i className="mdi mdi-calendar-range text-info font-size-18 me-2 mt-1"></i>
                                                        <div>
                                                            <p className="text-muted mb-0 font-size-12">Delivery Period</p>
                                                            <p className="mb-0 font-weight-medium">
                                                                {selectedContract.delivery_period_from || '-'} to {selectedContract.delivery_period_to || '-'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </Col>
                                                <Col md={6}>
                                                    <div className="d-flex align-items-start mb-3">
                                                        <i className="mdi mdi-clipboard-check text-primary font-size-18 me-2 mt-1"></i>
                                                        <div>
                                                            <p className="text-muted mb-0 font-size-12">Final Quantity/Quality At</p>
                                                            <p className="mb-0 font-weight-medium">{selectedContract.quantity_quality_final_at || '-'}</p>
                                                        </div>
                                                    </div>
                                                </Col>
                                            </Row>
                                        </CardBody>
                                    </Card>
                                )}

                                {/* Payment Terms */}
                                {(selectedContract.payment_term || selectedContract.free_time) && (
                                    <Card className="border-0 shadow-sm mb-3">
                                        <CardBody>
                                            <h5 className="text-primary mb-3">
                                                <i className="mdi mdi-cash-multiple me-2"></i>
                                                Payment Terms
                                            </h5>
                                            <Row>
                                                <Col md={4}>
                                                    <div className="d-flex align-items-start mb-3">
                                                        <i className="mdi mdi-cash text-success font-size-18 me-2 mt-1"></i>
                                                        <div>
                                                            <p className="text-muted mb-0 font-size-12">Payment Term</p>
                                                            <p className="mb-0 font-weight-medium">{selectedContract.payment_term || '-'}</p>
                                                        </div>
                                                    </div>
                                                </Col>
                                                <Col md={4}>
                                                    <div className="d-flex align-items-start mb-3">
                                                        <i className="mdi mdi-clock-outline text-info font-size-18 me-2 mt-1"></i>
                                                        <div>
                                                            <p className="text-muted mb-0 font-size-12">Free Time</p>
                                                            <p className="mb-0 font-weight-medium">
                                                                {selectedContract.free_time || '-'} {selectedContract.free_time_unit || ''}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </Col>
                                                <Col md={4}>
                                                    <div className="d-flex align-items-start mb-3">
                                                        <i className="mdi mdi-alert-circle text-warning font-size-18 me-2 mt-1"></i>
                                                        <div>
                                                            <p className="text-muted mb-0 font-size-12">Demurrage</p>
                                                            <p className="mb-0 font-weight-medium">
                                                                {selectedContract.demurrage || '-'} {selectedContract.demurrage_unit || ''}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </Col>
                                            </Row>
                                        </CardBody>
                                    </Card>
                                )}

                                {/* Other Terms */}
                                {selectedContract.others_terms && (
                                    <Card className="border-0 shadow-sm mb-3">
                                        <CardBody>
                                            <h5 className="text-primary mb-3">
                                                <i className="mdi mdi-text-box-outline me-2"></i>
                                                Other Terms
                                            </h5>
                                            <p className="mb-0">{selectedContract.others_terms}</p>
                                        </CardBody>
                                    </Card>
                                )}

                                {/* Commodity Details */}
                                {selectedContract.commodityDetails && selectedContract.commodityDetails.length > 0 && (
                                    <Card className="border-0 shadow-sm mb-3">
                                        <CardBody>
                                            <h5 className="text-primary mb-3">
                                                <i className="mdi mdi-package-variant me-2"></i>
                                                Commodity Details ({selectedContract.commodityDetails.length})
                                            </h5>
                                            {selectedContract.commodityDetails.map((detail, index) => (
                                                <Card key={detail.id} className="border border-primary mb-3">
                                                    <CardBody className="bg-soft-light">
                                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                                            <h6 className="text-primary mb-0">
                                                                <i className="mdi mdi-package me-1"></i>
                                                                Commodity #{index + 1}
                                                            </h6>
                                                            <Badge color="primary" className="font-size-12">
                                                                {detail.commodity_name}
                                                            </Badge>
                                                        </div>
                                                        <Row className="mb-2">
                                                            <Col md={4}>
                                                                <div className="mb-3">
                                                                    <p className="text-muted mb-0 font-size-12">Commodity</p>
                                                                    <p className="mb-0 font-weight-medium">{detail.commodity_name || '-'}</p>
                                                                </div>
                                                            </Col>
                                                            <Col md={4}>
                                                                <div className="mb-3">
                                                                    <p className="text-muted mb-0 font-size-12">Subcategory</p>
                                                                    <p className="mb-0 font-weight-medium">{detail.commodity_subcategory_name || '-'}</p>
                                                                </div>
                                                            </Col>
                                                            <Col md={4}>
                                                                <div className="mb-3">
                                                                    <p className="text-muted mb-0 font-size-12">Variety</p>
                                                                    <p className="mb-0 font-weight-medium">{detail.commodity_variety_name || '-'}</p>
                                                                </div>
                                                            </Col>
                                                        </Row>
                                                        <Row className="mb-2">
                                                            <Col md={4}>
                                                                <div className="mb-3">
                                                                    <p className="text-muted mb-0 font-size-12">Price</p>
                                                                    <p className="mb-0 font-weight-medium text-success">
                                                                        <i className="mdi mdi-currency-inr me-1"></i>
                                                                        {detail.price} per {detail.price_unit || ''}
                                                                    </p>
                                                                </div>
                                                            </Col>
                                                            <Col md={4}>
                                                                <div className="mb-3">
                                                                    <p className="text-muted mb-0 font-size-12">Quantity</p>
                                                                    <p className="mb-0 font-weight-medium text-info">
                                                                        <i className="mdi mdi-weight me-1"></i>
                                                                        {detail.quantity} {detail.quantity_unit || ''}
                                                                    </p>
                                                                </div>
                                                            </Col>
                                                            <Col md={4}>
                                                                <div className="mb-3">
                                                                    <p className="text-muted mb-0 font-size-12">Tolerance</p>
                                                                    <p className="mb-0 font-weight-medium text-warning">
                                                                        <i className="mdi mdi-percent me-1"></i>
                                                                        {detail.quantity_tolerance}%
                                                                    </p>
                                                                </div>
                                                            </Col>
                                                        </Row>
                                                        <Row className="mb-2">
                                                            <Col md={6}>
                                                                <div className="mb-3">
                                                                    <p className="text-muted mb-0 font-size-12">Quality/Rebate Type</p>
                                                                    <Badge color="secondary" className="font-size-12">
                                                                        {detail.quality_rebate_schedule_type || '-'}
                                                                    </Badge>
                                                                </div>
                                                            </Col>
                                                            {detail.quality_rebate_schedule_name && (
                                                                <Col md={6}>
                                                                    <div className="mb-3">
                                                                        <p className="text-muted mb-0 font-size-12">Schedule Name</p>
                                                                        <p className="mb-0 font-weight-medium">{detail.quality_rebate_schedule_name}</p>
                                                                    </div>
                                                                </Col>
                                                            )}
                                                            {detail.file_path && (
                                                                <Col md={6}>
                                                                    <div className="mb-3">
                                                                        <p className="text-muted mb-0 font-size-12">File</p>
                                                                        <p className="mb-0">
                                                                            <i className="mdi mdi-file-document text-primary me-1"></i>
                                                                            {detail.file_path}
                                                                        </p>
                                                                    </div>
                                                                </Col>
                                                            )}
                                                        </Row>
                                                        
                                                        {/* Quality Rebate Details Table */}
                                                        {detail.quality_rebate_details && detail.quality_rebate_details.length > 0 && (
                                                            <div className="mt-3">
                                                                <h6 className="text-secondary mb-2">
                                                                    <i className="mdi mdi-table me-1"></i>
                                                                    Quality Rebate Details
                                                                </h6>
                                                                <div className="table-responsive">
                                                                    <Table bordered size="sm" className="mb-0">
                                                                        <thead className="bg-light">
                                                                            <tr>
                                                                                <th className="font-size-12">Description</th>
                                                                                <th className="font-size-12">Parameters Limit</th>
                                                                                <th className="font-size-12">Rebate Schedule</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            {detail.quality_rebate_details.map((rebate, idx) => (
                                                                                <tr key={idx}>
                                                                                    <td className="font-size-13">{rebate.description || '-'}</td>
                                                                                    <td className="font-size-13">{rebate.parameters_limit || '-'}</td>
                                                                                    <td className="font-size-13">{rebate.rebate_schedule || '-'}</td>
                                                                                </tr>
                                                                            ))}
                                                                        </tbody>
                                                                    </Table>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </CardBody>
                                                </Card>
                                            ))}
                                        </CardBody>
                                    </Card>
                                )}

                                {/* Timestamps */}
                                <Card className="border-0 shadow-sm bg-soft-light">
                                    <CardBody>
                                        <Row>
                                            <Col md={6}>
                                                <div className="d-flex align-items-center">
                                                    <i className="mdi mdi-clock-outline text-muted font-size-18 me-2"></i>
                                                    <div>
                                                        <p className="text-muted mb-0 font-size-12">Created At</p>
                                                        <p className="mb-0 font-size-13">{new Date(selectedContract.createdAt).toLocaleString()}</p>
                                                    </div>
                                                </div>
                                            </Col>
                                            <Col md={6}>
                                                <div className="d-flex align-items-center">
                                                    <i className="mdi mdi-update text-muted font-size-18 me-2"></i>
                                                    <div>
                                                        <p className="text-muted mb-0 font-size-12">Updated At</p>
                                                        <p className="mb-0 font-size-13">{new Date(selectedContract.updatedAt).toLocaleString()}</p>
                                                    </div>
                                                </div>
                                            </Col>
                                        </Row>
                                    </CardBody>
                                </Card>
                            </div>
                        ) : (
                            <div className="text-center p-5">
                                <i className="mdi mdi-alert-circle-outline text-muted" style={{ fontSize: '48px' }}></i>
                                <p className="text-muted mt-3">No contract data available</p>
                            </div>
                        )}
                    </ModalBody>
                </Modal>
            </Container>
        </div>
    );
};

export default AllContracts;
