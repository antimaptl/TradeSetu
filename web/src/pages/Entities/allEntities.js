import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row, Col, Card, CardBody, Button, Modal, ModalHeader, ModalBody, ModalFooter, Label, Input, Form } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { createSelector } from 'reselect';
import Select from 'react-select';
import * as Yup from 'yup';
import { useFormik } from 'formik';

// Components
import Breadcrumb from 'components/Common/Breadcrumb';
import TableContainer from 'components/Common/TableContainer';
import DeleteModal from 'components/Common/DeleteModal';

// Actions
import { getAllEntities, deleteEntity, updateEntity } from '../../store/actions';

const AllEntities = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [deleteModal, setDeleteModal] = useState(false);
    const [entityToDelete, setEntityToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewModal, setViewModal] = useState(false);
    const [editModal, setEditModal] = useState(false);
    const [selectedEntity, setSelectedEntity] = useState(null);

    // Register type options
    const registerTypeOptions = [
        { value: 'Trader', label: 'Trader' },
        { value: 'Broker', label: 'Broker' },
        { value: 'Both Trader and Broker ', label: 'Both Trader and Broker ' }
    ];

    // Entity type options
    const entityTypeOptions = [
        { value: 'proprietorship', label: 'Proprietorship' },
        { value: 'partnership', label: 'Partnership' },
        { value: 'private_limited', label: 'Private Limited' },
        { value: 'public_limited', label: 'Public Limited' },
        { value: 'llp', label: 'LLP' },
        { value: 'Undertaking', label: 'Undertaking' },
        { value: 'Government Department', label: 'Government Department' },
        { value: 'Public', label: 'Public' }
    ];

    // Helper functions to get label from value
    const getRegisterTypeLabel = (value) => {
        const option = registerTypeOptions.find(opt => opt.value === value);
        return option ? option.label : value;
    };

    const getEntityTypeLabel = (value) => {
        const option = entityTypeOptions.find(opt => opt.value === value);
        return option ? option.label : value;
    };

    // Fetch entities on component mount
    useEffect(() => {
        dispatch(getAllEntities());
    }, [dispatch]);

    // Select all entities from Redux store
    const AllEntitiesProperties = createSelector(
        (state) => state.AllEntities,
        (allEntities) => ({
            entities: allEntities.entities,
            loading: allEntities.loading,
            error: allEntities.error,
        })
    );

    const { entities, loading, error } = useSelector(AllEntitiesProperties);

    // Filter entities based on search term
    const filteredEntities = useMemo(() => {
        if (!entities || entities.length === 0) return [];
        if (!searchTerm) return entities;
        
        const lowerSearch = searchTerm.toLowerCase();
        return entities.filter(entity =>
            (entity.entity_name && entity.entity_name.toLowerCase().includes(lowerSearch)) ||
            (entity.register_type && entity.register_type.toLowerCase().includes(lowerSearch)) ||
            (entity.entity_type && entity.entity_type.toLowerCase().includes(lowerSearch)) ||
            (entity.gst_number && entity.gst_number.toLowerCase().includes(lowerSearch)) ||
            (entity.pan_number && entity.pan_number.toLowerCase().includes(lowerSearch)) ||
            (entity.email_id && entity.email_id.toLowerCase().includes(lowerSearch))
        );
    }, [entities, searchTerm]);

    // Check if error is access/permission related
    const isAccessDenied = error && (
        error.toLowerCase().includes('access') ||
        error.toLowerCase().includes('denied') ||
        error.toLowerCase().includes('permission') ||
        error.toLowerCase().includes('forbidden') ||
        error.toLowerCase().includes('unauthorized')
    );

    // Handle delete click
    const handleDeleteClick = (entity) => {
        setEntityToDelete(entity);
        setDeleteModal(true);
    };

    // Confirm delete
    const handleDeleteConfirm = () => {
        if (entityToDelete) {
            const entityId = entityToDelete.id;
            if (entityId) {
                dispatch(deleteEntity(entityId));
            } else {
                console.error("Entity ID not found:", entityToDelete);
            }
            setDeleteModal(false);
            setEntityToDelete(null);
        }
    };

    // Close delete modal
    const handleDeleteClose = () => {
        setDeleteModal(false);
        setEntityToDelete(null);
    };

    // Handle view click
    const handleViewClick = (entity) => {
        setSelectedEntity(entity);
        setViewModal(true);
    };

    // Close view modal
    const handleViewClose = () => {
        setViewModal(false);
        setSelectedEntity(null);
    };

    // Handle edit click
    const handleEditClick = (entity) => {
        setSelectedEntity(entity);
        // Set values first
        validation.setValues({
            entity_name: entity.entity_name || '',
            register_type: entity.register_type || '',
            entity_type: entity.entity_type || '',
            gst_number: entity.gst_number || '',
            pan_number: entity.pan_number || '',
            email_id: entity.email_id || '',
            address: entity.address || ''
        });
        // Then open modal after a brief delay
        setTimeout(() => {
            setEditModal(true);
        }, 50);
    };

    // Close edit modal
    const handleEditClose = () => {
        setEditModal(false);
        setSelectedEntity(null);
        validation.resetForm();
    };

    // Formik validation for edit form
    const validation = useFormik({
        enableReinitialize: true,
        initialValues: {
            entity_name: '',
            register_type: '',
            entity_type: '',
            gst_number: '',
            pan_number: '',
            email_id: '',
            address: ''
        },
        validationSchema: Yup.object({
            entity_name: Yup.string().required('Entity name is required'),
            register_type: Yup.string().required('Register type is required'),
            entity_type: Yup.string().required('Entity type is required'),
            pan_number: Yup.string()
                .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format')
                .required('PAN number is required'),
            gst_number: Yup.string()
                .matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GST format'),
            email_id: Yup.string().email('Invalid email format'),
        }),
        onSubmit: (values) => {
            if (selectedEntity) {
                const payload = {
                    id: selectedEntity.id,
                    ...values
                };
                dispatch(updateEntity(payload));
                handleEditClose();
            }
        }
    });

    // Define table columns
    const columns = useMemo(
        () => [
            {
                header: 'S.No',
                accessorKey: 'sno',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    return <span>{cell.row.index + 1}</span>;
                },
            },
            {
                header: 'Entity Name',
                accessorKey: 'entity_name',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Register Type',
                accessorKey: 'register_type',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Entity Type',
                accessorKey: 'entity_type',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'GST Number',
                accessorKey: 'gst_number',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'PAN Number',
                accessorKey: 'pan_number',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Email',
                accessorKey: 'email_id',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Address',
                accessorKey: 'address',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const address = cell.getValue();
                    return address && address.length > 30 
                        ? `${address.substring(0, 30)}...` 
                        : address;
                },
            },
            {
                header: 'Created At',
                accessorKey: 'createdAt',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const date = new Date(cell.getValue());
                    return date.toLocaleDateString();
                },
            },
            {
                header: 'Actions',
                accessorKey: 'actions',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    const entityId = cell.row.original.id;
                    return (
                        <div className="d-flex gap-2">
                            <Link
                                to={`/edit-entity/${entityId}`}
                                className="btn btn-sm btn-primary"
                            >
                                <i className="mdi mdi-pencil"></i> Edit
                            </Link>
                            <Button
                                color="danger"
                                size="sm"
                                onClick={() => handleDeleteClick(cell.row.original)}
                            >
                                <i className="mdi mdi-delete"></i> Delete
                            </Button>
                        </div>
                    );
                },
            },
        ],
        []
    );

    return (
        <div className="page-content">
            <React.Fragment>
                <Container fluid>
                    <Breadcrumb
                        title={t("All Entities")}
                        breadcrumbItem={t("All Entities Page")}
                    />

                    <Row>
                        <Col lg={12}>
                            <Card>
                                <CardBody>
                                    {!isAccessDenied && (
                                        <>
                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <h4 className="card-title">Entities List</h4>
                                                <Link to="/entity/add" className="btn btn-primary">
                                                    <i className="mdi mdi-plus me-1"></i> Add Entity
                                                </Link>
                                            </div>
                                            <div className="mb-3">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Search entities by name, register type, GST, PAN, email..."
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                />
                                            </div>
                                        </>
                                    )}

                                    {loading ? (
                                        <div className="text-center py-5">
                                            <div className="spinner-border text-primary" role="status">
                                                <span className="sr-only">Loading...</span>
                                            </div>
                                        </div>
                                    ) : isAccessDenied ? (
                                        <div className="text-center py-5">
                                            <div className="avatar-lg mx-auto mb-4">
                                                <div className="avatar-title bg-danger-subtle text-danger display-4 rounded-circle">
                                                    <i className="mdi mdi-lock-outline"></i>
                                                </div>
                                            </div>
                                            <h4 className="mb-3">Access Denied</h4>
                                            <p className="text-muted mb-4">
                                                You don't have permission to access this page. Please contact your administrator.
                                            </p>
                                            <Link to="/dashboard" className="btn btn-primary">
                                                <i className="mdi mdi-home me-1"></i> Go to Dashboard
                                            </Link>
                                        </div>
                                    ) : error ? (
                                        <div className="alert alert-danger" role="alert">
                                            <i className="mdi mdi-alert-circle-outline me-2"></i>
                                            {error}
                                        </div>
                                    ) : filteredEntities && filteredEntities.length > 0 ? (
                                        <div>
                                            {filteredEntities.map((entity, index) => (
                                                <Card key={entity.id || index} className="mb-3 border shadow-sm">
                                                    <CardBody className="p-3">
                                                        <Row className="align-items-center">
                                                            {/* Entity Badge */}
                                                            <Col xs={12} md={2} className="mb-2 mb-md-0">
                                                                <div className="d-flex align-items-center">
                                                                    <div className="avatar-sm bg-success rounded d-flex align-items-center justify-content-center me-2">
                                                                        <i className="mdi mdi-office-building text-white font-size-20"></i>
                                                                    </div>
                                                                    <div>
                                                                        <div className="text-muted small mb-1"><strong>Entity Name</strong></div>
                                                                        <h6 className="mb-0 font-size-14">{entity.entity_name || 'N/A'}</h6>
                                                                    </div>
                                                                </div>
                                                            </Col>

                                                            {/* Register Type */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Register Type</strong></div>
                                                                <div className="font-weight-medium font-size-13">
                                                                    <span className="badge bg-primary">{entity.register_type || '-'}</span>
                                                                </div>
                                                            </Col>

                                                            {/* Entity Type */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Entity Type</strong></div>
                                                                <div className="font-weight-medium font-size-13">{entity.entity_type || '-'}</div>
                                                            </Col>

                                                            {/* GST Number */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>GST Number</strong></div>
                                                                <div className="font-weight-medium font-size-13">{entity.gst_number || '-'}</div>
                                                            </Col>

                                                            {/* PAN Number */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>PAN Number</strong></div>
                                                                <div className="font-weight-medium font-size-13">{entity.pan_number || '-'}</div>
                                                            </Col>

                                                            {/* Action Buttons */}
                                                            <Col xs={12} md={2} className="text-end">
                                                                <div className="d-flex flex-wrap gap-1 justify-content-end">
                                                                    <Button
                                                                        color="info"
                                                                        size="sm"
                                                                        onClick={() => handleViewClick(entity)}
                                                                        title="View Details"
                                                                    >
                                                                        <i className="mdi mdi-eye"></i>
                                                                    </Button>
                                                                    <Button
                                                                        color="primary"
                                                                        size="sm"
                                                                        onClick={() => handleEditClick(entity)}
                                                                        title="Edit"
                                                                    >
                                                                        <i className="mdi mdi-pencil"></i>
                                                                    </Button>
                                                                    <Button
                                                                        color="danger"
                                                                        size="sm"
                                                                        onClick={() => handleDeleteClick(entity)}
                                                                        title="Delete"
                                                                    >
                                                                        <i className="mdi mdi-delete"></i>
                                                                    </Button>
                                                                </div>
                                                            </Col>
                                                        </Row>
                                                    </CardBody>
                                                </Card>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="alert alert-info" role="alert">
                                            <i className="mdi mdi-information-outline me-2"></i>
                                            No entities found. Click "Add Entity" to get started.
                                        </div>
                                    )}
                                </CardBody>
                            </Card>
                        </Col>
                    </Row>
                </Container>

                {/* Delete Modal */}
                <DeleteModal
                    show={deleteModal}
                    onDeleteClick={handleDeleteConfirm}
                    onCloseClick={handleDeleteClose}
                />

                {/* View Entity Modal */}
                <Modal isOpen={viewModal} toggle={handleViewClose} size="lg">
                    <ModalHeader toggle={handleViewClose}>
                        <i className="mdi mdi-office-building text-success me-2"></i>
                        Entity Details
                    </ModalHeader>
                    <ModalBody>
                        {selectedEntity && (
                            <div>
                                <Row className="mb-3">
                                    <Col md={6}>
                                        <div className="mb-3">
                                            <Label className="text-muted font-size-12 mb-1">Entity Name</Label>
                                            <h6 className="font-size-14">{selectedEntity.entity_name || '-'}</h6>
                                        </div>
                                        <div className="mb-3">
                                            <Label className="text-muted font-size-12 mb-1">Register Type</Label>
                                            <div>
                                                <span className="badge bg-primary font-size-12">
                                                    {selectedEntity.register_type ? getRegisterTypeLabel(selectedEntity.register_type) : '-'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="mb-3">
                                            <Label className="text-muted font-size-12 mb-1">Entity Type</Label>
                                            <h6 className="font-size-14">{selectedEntity.entity_type ? getEntityTypeLabel(selectedEntity.entity_type) : '-'}</h6>
                                        </div>
                                    </Col>
                                    <Col md={6}>
                                        <div className="mb-3">
                                            <Label className="text-muted font-size-12 mb-1">GST Number</Label>
                                            <h6 className="font-size-14">{selectedEntity.gst_number || '-'}</h6>
                                        </div>
                                        <div className="mb-3">
                                            <Label className="text-muted font-size-12 mb-1">PAN Number</Label>
                                            <h6 className="font-size-14">{selectedEntity.pan_number || '-'}</h6>
                                        </div>
                                        <div className="mb-3">
                                            <Label className="text-muted font-size-12 mb-1">Email</Label>
                                            <h6 className="font-size-14">{selectedEntity.email_id || '-'}</h6>
                                        </div>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col md={12}>
                                        <div className="mb-3">
                                            <Label className="text-muted font-size-12 mb-1">Address</Label>
                                            <h6 className="font-size-14">{selectedEntity.address || '-'}</h6>
                                        </div>
                                    </Col>
                                </Row>
                                <Row className="border-top pt-3">
                                    <Col md={6}>
                                        <div className="mb-2">
                                            <Label className="text-muted font-size-12 mb-1">Created At</Label>
                                            <p className="font-size-13 mb-0">
                                                {selectedEntity.createdAt ? new Date(selectedEntity.createdAt).toLocaleString('en-IN') : '-'}
                                            </p>
                                        </div>
                                    </Col>
                                    <Col md={6}>
                                        <div className="mb-2">
                                            <Label className="text-muted font-size-12 mb-1">Updated At</Label>
                                            <p className="font-size-13 mb-0">
                                                {selectedEntity.updatedAt ? new Date(selectedEntity.updatedAt).toLocaleString('en-IN') : '-'}
                                            </p>
                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        )}
                    </ModalBody>
                    <ModalFooter>
                        <Button color="secondary" onClick={handleViewClose}>
                            Close
                        </Button>
                    </ModalFooter>
                </Modal>

                {/* Edit Entity Modal */}
                <Modal isOpen={editModal} toggle={handleEditClose} size="lg">
                    <ModalHeader toggle={handleEditClose}>
                        <i className="mdi mdi-pencil text-primary me-2"></i>
                        Update Entity
                    </ModalHeader>
                    <Form onSubmit={(e) => {
                        e.preventDefault();
                        validation.handleSubmit();
                        return false;
                    }}>
                        <ModalBody>
                            <Row>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>Entity Name <span className="text-danger">*</span></Label>
                                        <Input
                                            type="text"
                                            name="entity_name"
                                            placeholder="Enter entity name"
                                            value={validation.values.entity_name}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                            invalid={validation.touched.entity_name && validation.errors.entity_name ? true : false}
                                        />
                                        {validation.touched.entity_name && validation.errors.entity_name ? (
                                            <div className="invalid-feedback">{validation.errors.entity_name}</div>
                                        ) : null}
                                    </div>
                                </Col>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>Register Type <span className="text-danger">*</span></Label>
                                        <Select
                                            key={`register-${selectedEntity?.id}-${validation.values.register_type}`}
                                            options={registerTypeOptions}
                                            value={registerTypeOptions.find(opt => opt.value === validation.values.register_type) || null}
                                            onChange={(opt) => validation.setFieldValue('register_type', opt ? opt.value : '')}
                                            onBlur={() => validation.setFieldTouched('register_type', true)}
                                            placeholder="Select register type"
                                            isClearable
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    borderColor: state.isFocused ? '#556ee6' : base.borderColor,
                                                    boxShadow: state.isFocused ? '0 0 0 0.2rem rgba(85,110,230,.25)' : base.boxShadow,
                                                    '&:hover': { borderColor: '#556ee6' }
                                                }),
                                                menu: (base) => ({ ...base, zIndex: 9999 }),
                                                menuPortal: (base) => ({ ...base, zIndex: 9999 })
                                            }}
                                            menuPortalTarget={document.body}
                                        />
                                        {validation.touched.register_type && validation.errors.register_type ? (
                                            <div className="text-danger mt-1 font-size-12">{validation.errors.register_type}</div>
                                        ) : null}
                                    </div>
                                </Col>
                            </Row>
                            <Row>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>Entity Type <span className="text-danger">*</span></Label>
                                        <Select
                                            key={`entity-type-${selectedEntity?.id}-${validation.values.entity_type}`}
                                            options={entityTypeOptions}
                                            value={entityTypeOptions.find(opt => opt.value === validation.values.entity_type) || null}
                                            onChange={(opt) => validation.setFieldValue('entity_type', opt ? opt.value : '')}
                                            onBlur={() => validation.setFieldTouched('entity_type', true)}
                                            placeholder="Select entity type"
                                            isClearable
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    borderColor: state.isFocused ? '#556ee6' : base.borderColor,
                                                    boxShadow: state.isFocused ? '0 0 0 0.2rem rgba(85,110,230,.25)' : base.boxShadow,
                                                    '&:hover': { borderColor: '#556ee6' }
                                                }),
                                                menu: (base) => ({ ...base, zIndex: 9999 }),
                                                menuPortal: (base) => ({ ...base, zIndex: 9999 })
                                            }}
                                            menuPortalTarget={document.body}
                                        />
                                        {validation.touched.entity_type && validation.errors.entity_type ? (
                                            <div className="text-danger mt-1 font-size-12">{validation.errors.entity_type}</div>
                                        ) : null}
                                    </div>
                                </Col>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>PAN Number <span className="text-danger">*</span></Label>
                                        <Input
                                            type="text"
                                            name="pan_number"
                                            placeholder="ABCDE1234F"
                                            value={validation.values.pan_number}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                            invalid={validation.touched.pan_number && validation.errors.pan_number ? true : false}
                                        />
                                        {validation.touched.pan_number && validation.errors.pan_number ? (
                                            <div className="invalid-feedback">{validation.errors.pan_number}</div>
                                        ) : null}
                                    </div>
                                </Col>
                            </Row>
                            <Row>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>GST Number</Label>
                                        <Input
                                            type="text"
                                            name="gst_number"
                                            placeholder="22ABCDE1234F1Z5"
                                            value={validation.values.gst_number}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                            invalid={validation.touched.gst_number && validation.errors.gst_number ? true : false}
                                        />
                                        {validation.touched.gst_number && validation.errors.gst_number ? (
                                            <div className="invalid-feedback">{validation.errors.gst_number}</div>
                                        ) : null}
                                    </div>
                                </Col>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>Email</Label>
                                        <Input
                                            type="email"
                                            name="email_id"
                                            placeholder="entity@example.com"
                                            value={validation.values.email_id}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                            invalid={validation.touched.email_id && validation.errors.email_id ? true : false}
                                        />
                                        {validation.touched.email_id && validation.errors.email_id ? (
                                            <div className="invalid-feedback">{validation.errors.email_id}</div>
                                        ) : null}
                                    </div>
                                </Col>
                            </Row>
                            <Row>
                                <Col md={12}>
                                    <div className="mb-3">
                                        <Label>Address</Label>
                                        <Input
                                            type="textarea"
                                            name="address"
                                            rows="3"
                                            placeholder="Enter full address"
                                            value={validation.values.address}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                        />
                                    </div>
                                </Col>
                            </Row>
                        </ModalBody>
                        <ModalFooter>
                            <Button color="secondary" onClick={handleEditClose}>
                                Cancel
                            </Button>
                            <Button color="primary" type="submit">
                                <i className="mdi mdi-check me-1"></i>
                                Update Entity
                            </Button>
                        </ModalFooter>
                    </Form>
                </Modal>
            </React.Fragment>
        </div>
    );
};

export default AllEntities;
