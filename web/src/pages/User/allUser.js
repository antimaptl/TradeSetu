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
import { getCompanyUsers, deleteCompanyUser, updateCompanyUser } from '../../store/actions';

const AllUser = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [deleteModal, setDeleteModal] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [editModal, setEditModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    // Role options
    const roleOptions = [
        { value: 'admin', label: 'Admin' },
        { value: 'manager', label: 'Manager' },
        { value: 'user', label: 'User' }
    ];

    // Fetch users on component mount
    useEffect(() => {
        dispatch(getCompanyUsers());
    }, [dispatch]);

    // Select company users from Redux store
    const AllUsersProperties = createSelector(
        (state) => state.AllUsers,
        (allUsers) => ({
            users: allUsers.users,
            loading: allUsers.loading,
            error: allUsers.error,
        })
    );

    const { users, loading, error } = useSelector(AllUsersProperties);

    // Filter users based on search term
    const filteredUsers = useMemo(() => {
        if (!users || users.length === 0) return [];
        if (!searchTerm) return users;
        
        const lowerSearch = searchTerm.toLowerCase();
        return users.filter(user =>
            (user.name && user.name.toLowerCase().includes(lowerSearch)) ||
            (user.email && user.email.toLowerCase().includes(lowerSearch)) ||
            (user.role && user.role.toLowerCase().includes(lowerSearch))
        );
    }, [users, searchTerm]);

    // Check if error is access/permission related
    const isAccessDenied = error && (
        error.toLowerCase().includes('access') ||
        error.toLowerCase().includes('denied') ||
        error.toLowerCase().includes('permission') ||
        error.toLowerCase().includes('forbidden') ||
        error.toLowerCase().includes('unauthorized')
    );

    // Handle delete click
    const handleDeleteClick = (user) => {
        setUserToDelete(user);
        setDeleteModal(true);
    };

    // Confirm delete
    const handleDeleteConfirm = () => {
        if (userToDelete) {
            const userId = userToDelete._id || userToDelete.id;
            if (userId) {
                dispatch(deleteCompanyUser(userId));
            } else {
                console.error("User ID not found:", userToDelete);
            }
            setDeleteModal(false);
            setUserToDelete(null);
        }
    };

    // Close delete modal
    const handleDeleteClose = () => {
        setDeleteModal(false);
        setUserToDelete(null);
    };

    // Handle edit click
    const handleEditClick = (user) => {
        setSelectedUser(user);
        // Set values first
        validation.setValues({
            name: user.name || '',
            email: user.email || '',
            role: user.role || 'user'
        });
        // Then open modal after a brief delay
        setTimeout(() => {
            setEditModal(true);
        }, 50);
    };

    // Close edit modal
    const handleEditClose = () => {
        setEditModal(false);
        setSelectedUser(null);
        validation.resetForm();
    };

    // Formik validation for edit form
    const validation = useFormik({
        enableReinitialize: true,
        initialValues: {
            name: '',
            email: '',
            role: 'user'
        },
        validationSchema: Yup.object({
            name: Yup.string().required('Full name is required'),
            email: Yup.string().email('Invalid email format').required('Email is required'),
            role: Yup.string().required('Role is required')
        }),
        onSubmit: (values) => {
            if (selectedUser) {
                const userId = selectedUser._id || selectedUser.id;
                // Don't include _id in the body, it's in the URL
                const payload = {
                    _id: userId,
                    name: values.name,
                    email: values.email,
                    role: values.role
                };
                dispatch(updateCompanyUser(payload));
                handleEditClose();
                // Refresh the users list after update
                setTimeout(() => {
                    dispatch(getCompanyUsers());
                }, 500);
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
                header: 'Full Name',
                accessorKey: 'name',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Email',
                accessorKey: 'email',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Role',
                accessorKey: 'role',
                enableColumnFilter: false,
                enableSorting: true,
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
                    const userId = cell.row.original._id || cell.row.original.id;
                    return (
                        <div className="d-flex gap-2">
                            <Link
                                to={`/edit-user/${userId}`}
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
                        title={t("All Users")}
                        breadcrumbItem={t("All Users Page")}
                    />

                    <Row>
                        <Col lg={12}>
                            <Card>
                                <CardBody>
                                    {!isAccessDenied && (
                                        <>
                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <h4 className="card-title">Company Users List</h4>
                                                <Link to="/user/add" className="btn btn-primary">
                                                    <i className="mdi mdi-plus me-1"></i> Add User
                                                </Link>
                                            </div>
                                            <div className="mb-3">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Search users by name, email, role..."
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
                                    ) : filteredUsers && filteredUsers.length > 0 ? (
                                        <div>
                                            {filteredUsers.map((user, index) => (
                                                <Card key={user._id || user.id || index} className="mb-3 border shadow-sm">
                                                    <CardBody className="p-3">
                                                        <Row className="align-items-center">
                                                            {/* User Badge */}
                                                            <Col xs={12} md={3} className="mb-2 mb-md-0">
                                                                <div className="d-flex align-items-center">
                                                                    <div className="avatar-sm bg-primary rounded d-flex align-items-center justify-content-center me-2">
                                                                        <i className="mdi mdi-account text-white font-size-20"></i>
                                                                    </div>
                                                                    <div>
                                                                        <div className="text-muted small mb-1"><strong>Full Name</strong></div>
                                                                        <h6 className="mb-0 font-size-14">{user.name || 'N/A'}</h6>
                                                                    </div>
                                                                </div>
                                                            </Col>

                                                            {/* Email */}
                                                            <Col xs={6} md={3} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Email</strong></div>
                                                                <div className="font-weight-medium font-size-13">{user.email || '-'}</div>
                                                            </Col>

                                                            {/* Role */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Role</strong></div>
                                                                <div className="font-weight-medium font-size-13">
                                                                    <span className={`badge ${
                                                                        user.role === 'admin' ? 'bg-danger' :
                                                                        user.role === 'manager' ? 'bg-warning' :
                                                                        'bg-info'
                                                                    }`}>
                                                                        {user.role || 'user'}
                                                                    </span>
                                                                </div>
                                                            </Col>

                                                            {/* Created At */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Created Date</strong></div>
                                                                <div className="font-weight-medium font-size-13">
                                                                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { 
                                                                        year: 'numeric', 
                                                                        month: 'short', 
                                                                        day: 'numeric' 
                                                                    }) : '-'}
                                                                </div>
                                                            </Col>

                                                            {/* Action Buttons */}
                                                            <Col xs={12} md={2} className="text-end">
                                                                <div className="d-flex flex-wrap gap-1 justify-content-end">
                                                                    <Button
                                                                        color="primary"
                                                                        size="sm"
                                                                        onClick={() => handleEditClick(user)}
                                                                        title="Edit"
                                                                    >
                                                                        <i className="mdi mdi-pencil"></i>
                                                                    </Button>
                                                                    <Button
                                                                        color="danger"
                                                                        size="sm"
                                                                        onClick={() => handleDeleteClick(user)}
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
                                            No users found. Click "Add User" to get started.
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

                {/* Edit User Modal */}
                <Modal isOpen={editModal} toggle={handleEditClose} size="lg">
                    <ModalHeader toggle={handleEditClose}>
                        <i className="mdi mdi-pencil text-primary me-2"></i>
                        Update User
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
                                        <Label>Full Name <span className="text-danger">*</span></Label>
                                        <Input
                                            type="text"
                                            name="name"
                                            placeholder="Enter full name"
                                            value={validation.values.name}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                            invalid={validation.touched.name && validation.errors.name ? true : false}
                                        />
                                        {validation.touched.name && validation.errors.name ? (
                                            <div className="invalid-feedback">{validation.errors.name}</div>
                                        ) : null}
                                    </div>
                                </Col>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>Email <span className="text-danger">*</span></Label>
                                        <Input
                                            type="email"
                                            name="email"
                                            placeholder="Enter email"
                                            value={validation.values.email}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                            invalid={validation.touched.email && validation.errors.email ? true : false}
                                        />
                                        {validation.touched.email && validation.errors.email ? (
                                            <div className="invalid-feedback">{validation.errors.email}</div>
                                        ) : null}
                                    </div>
                                </Col>
                            </Row>
                            <Row>
                                <Col md={12}>
                                    <div className="mb-3">
                                        <Label>Role <span className="text-danger">*</span></Label>
                                        <Select
                                            key={`role-${selectedUser?._id || selectedUser?.id}-${validation.values.role}`}
                                            options={roleOptions}
                                            value={roleOptions.find(opt => opt.value === validation.values.role) || null}
                                            onChange={(opt) => validation.setFieldValue('role', opt ? opt.value : '')}
                                            onBlur={() => validation.setFieldTouched('role', true)}
                                            placeholder="Select role"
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
                                        {validation.touched.role && validation.errors.role ? (
                                            <div className="text-danger mt-1 font-size-12">{validation.errors.role}</div>
                                        ) : null}
                                    </div>
                                </Col>
                            </Row>
                        </ModalBody>
                        <ModalFooter>
                            <Button color="secondary" onClick={handleEditClose}>
                                Cancel
                            </Button>
                            <Button color="primary" type="submit">
                                <i className="mdi mdi-content-save me-1"></i>
                                Update User
                            </Button>
                        </ModalFooter>
                    </Form>
                </Modal>
            </React.Fragment>
        </div>
    );
};

export default AllUser;
