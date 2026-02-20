import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row, Col, Card, CardBody, Button, Nav, NavItem, NavLink } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { createSelector } from 'reselect';
import classnames from 'classnames';

// Components
import Breadcrumb from 'components/Common/Breadcrumb';
import TableContainer from 'components/Common/TableContainer';
import DeleteModal from 'components/Common/DeleteModal';

// Actions
import {
    getAllParties,
    deleteParty,
    updatePartyStatus,
    approveParty,
    denyParty,
} from '../../store/actions';

const AllParty = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [activeTab, setActiveTab] = useState('1');
    const [deleteModal, setDeleteModal] = useState(false);
    const [partyToDelete, setPartyToDelete] = useState(null);
    const [statusChangeModal, setStatusChangeModal] = useState(false);
    const [partyToUpdateStatus, setPartyToUpdateStatus] = useState(null);
    const [newStatus, setNewStatus] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch parties on component mount
    useEffect(() => {
        dispatch(getAllParties());
    }, [dispatch]);

    // Select all parties from Redux store
    const AllPartiesProperties = createSelector(
        (state) => state.AllParties,
        (allParties) => ({
            parties: allParties.parties,
            loading: allParties.loading,
            error: allParties.error,
        })
    );

    const { parties, loading, error } = useSelector(AllPartiesProperties);

    // Filter parties based on active tab
    const filteredParties = useMemo(() => {
        if (!parties || parties.length === 0) return [];

        let filtered = [];
        switch (activeTab) {
            case '1': // Active Party
                filtered = parties.filter(party => party.status === 'active');
                break;
            case '2': // Pending Party
                filtered = parties.filter(party => party.status === 'pending');
                break;
            case '3': // Pending Incoming Party
                filtered = parties.filter(party => party.status === 'pending_incoming');
                break;
            case '4': // All
            default:
                filtered = parties;
        }

        // Apply search filter
        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            filtered = filtered.filter(party =>
                (party.entity_name && party.entity_name.toLowerCase().includes(lowerSearch)) ||
                (party.party_name && party.party_name.toLowerCase().includes(lowerSearch)) ||
                (party.pan_number && party.pan_number.toLowerCase().includes(lowerSearch)) ||
                (party.gst_number && party.gst_number.toLowerCase().includes(lowerSearch)) ||
                (party.mobile && party.mobile.includes(lowerSearch))
            );
        }

        return filtered;
    }, [parties, activeTab, searchTerm]);

    // Handle delete click
    const handleDeleteClick = (party) => {
        setPartyToDelete(party);
        setDeleteModal(true);
    };

    // Confirm delete
    const handleDeleteConfirm = () => {
        if (partyToDelete) {
            const partyId = partyToDelete.id;
            if (partyId) {
                dispatch(deleteParty({ partyId }));
            } else {
                console.error("Party ID not found:", partyToDelete);
            }
            setDeleteModal(false);
            setPartyToDelete(null);
        }
    };

    // Close delete modal
    const handleDeleteClose = () => {
        setDeleteModal(false);
        setPartyToDelete(null);
    };

    // Handle status change
    const handleStatusChange = (partyId, status, currentStatus) => {
        if (status !== currentStatus) {
            setPartyToUpdateStatus(partyId);
            setNewStatus(status);
            setStatusChangeModal(true);
        }
    };

    // Confirm status change
    const handleStatusChangeConfirm = () => {
        if (partyToUpdateStatus && newStatus) {
            dispatch(updatePartyStatus({ partyId: partyToUpdateStatus, status: newStatus }));
            setStatusChangeModal(false);
            setPartyToUpdateStatus(null);
            setNewStatus('');
            // Refresh the table after status update
            setTimeout(() => {
                dispatch(getAllParties());
            }, 500);
        }
    };

    // Close status change modal
    const handleStatusChangeClose = () => {
        setStatusChangeModal(false);
        setPartyToUpdateStatus(null);
        setNewStatus('');
    };

    // Handle approve party
    const handleApprove = (partyId) => {
        dispatch(approveParty({ partyId }));
    };

    // Handle deny party
    const handleDeny = (partyId) => {
        dispatch(denyParty({ partyId }));
    };

    // Toggle tab
    const toggleTab = (tab) => {
        if (activeTab !== tab) {
            setActiveTab(tab);
        }
    };

    // Check if error is access/permission related
    const isAccessDenied = error && (
        typeof error === 'string' && (
            error.toLowerCase().includes('access') ||
            error.toLowerCase().includes('denied') ||
            error.toLowerCase().includes('permission') ||
            error.toLowerCase().includes('forbidden') ||
            error.toLowerCase().includes('unauthorized')
        )
    );

    // Define columns for Active, Pending, and All tabs
    const standardColumns = useMemo(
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
                header: 'Party Name',
                accessorKey: 'entity_name',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const value = cell.getValue();
                    const row = cell.row.original;
                    // Fallback to party_name if entity_name is not available
                    return value || row.party_name || '-';
                },
            },
            {
                header: 'PAN Number',
                accessorKey: 'pan_number',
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
                header: 'Mobile',
                accessorKey: 'mobile',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Status',
                accessorKey: 'status',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const status = cell.getValue();
                    let badgeClass = 'badge ';
                    switch (status) {
                        case 'active':
                            badgeClass += 'bg-success';
                            break;
                        case 'pending':
                            badgeClass += 'bg-warning';
                            break;
                        case 'pending_incoming':
                            badgeClass += 'bg-info';
                            break;
                        default:
                            badgeClass += 'bg-secondary';
                    }
                    return <span className={badgeClass}>{status}</span>;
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
                    const partyId = cell.row.original.id;
                    const currentStatus = cell.row.original.status;
                    return (
                        <div className="d-flex gap-2">
                            <Link
                                to={`/edit-party/${partyId}`}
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
                            <select
                                className="form-select form-select-sm"
                                style={{ width: 'auto' }}
                                value={currentStatus}
                                onChange={(e) => handleStatusChange(partyId, e.target.value, currentStatus)}
                            >
                                <option value="active">Active</option>
                                <option value="pending">Pending</option>
                                <option value="pending_incoming">Pending Incoming</option>
                            </select>
                        </div>
                    );
                },
            },
        ],
        []
    );

    // Define columns for Pending Incoming tab (only approve/deny buttons)
    const pendingIncomingColumns = useMemo(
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
                header: 'Party Name',
                accessorKey: 'entity_name',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const value = cell.getValue();
                    const row = cell.row.original;
                    return value || row.party_name || '-';
                },
            },
            {
                header: 'PAN Number',
                accessorKey: 'pan_number',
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
                header: 'Mobile',
                accessorKey: 'mobile',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Status',
                accessorKey: 'status',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    return <span className="badge bg-info">{cell.getValue()}</span>;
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
                    const partyId = cell.row.original.id;
                    return (
                        <div className="d-flex gap-2">
                            <Button
                                color="success"
                                size="sm"
                                onClick={() => handleApprove(partyId)}
                            >
                                <i className="mdi mdi-check"></i> Approve
                            </Button>
                            <Button
                                color="danger"
                                size="sm"
                                onClick={() => handleDeny(partyId)}
                            >
                                <i className="mdi mdi-close"></i> Deny
                            </Button>
                        </div>
                    );
                },
            },
        ],
        []
    );

    // Select columns based on active tab
    const columns = activeTab === '3' ? pendingIncomingColumns : standardColumns;

    return (
        <div className="page-content">
            <React.Fragment>
                <Container fluid>
                    <Breadcrumb
                        title={t("All Parties")}
                        breadcrumbItem={t("All Parties Page")}
                    />

                    <Row>
                        <Col lg={12}>
                            <Card>
                                <CardBody>
                                    {!isAccessDenied && (
                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                            <h4 className="card-title">Parties List</h4>
                                            <Link to="/add-party" className="btn btn-primary">
                                                <i className="mdi mdi-plus me-1"></i> Add Party
                                            </Link>
                                        </div>
                                    )}

                                    {/* Search Box */}
                                    {!isAccessDenied && (
                                        <div className="mb-3">
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Search parties by name, PAN, GST, mobile..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                            />
                                        </div>
                                    )}

                                    {/* Tabs Navigation */}
                                    {!isAccessDenied && (
                                        <Nav tabs className="nav-tabs-custom mb-3">
                                            <NavItem>
                                                <NavLink
                                                    style={{ cursor: 'pointer' }}
                                                    className={classnames({ active: activeTab === '1' })}
                                                    onClick={() => toggleTab('1')}
                                                >
                                                    Active Party
                                                </NavLink>
                                            </NavItem>
                                            <NavItem>
                                                <NavLink
                                                    style={{ cursor: 'pointer' }}
                                                    className={classnames({ active: activeTab === '2' })}
                                                    onClick={() => toggleTab('2')}
                                                >
                                                    Pending Party
                                                </NavLink>
                                            </NavItem>
                                            <NavItem>
                                                <NavLink
                                                    style={{ cursor: 'pointer' }}
                                                    className={classnames({ active: activeTab === '3' })}
                                                    onClick={() => toggleTab('3')}
                                                >
                                                    Pending Incoming Party
                                                </NavLink>
                                            </NavItem>
                                            <NavItem>
                                                <NavLink
                                                    style={{ cursor: 'pointer' }}
                                                    className={classnames({ active: activeTab === '4' })}
                                                    onClick={() => toggleTab('4')}
                                                >
                                                    All
                                                </NavLink>
                                            </NavItem>
                                        </Nav>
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
                                            {typeof error === 'string' ? error : 'An error occurred'}
                                        </div>
                                    ) : filteredParties && filteredParties.length > 0 ? (
                                        <div>
                                            {filteredParties.map((party, index) => (
                                                <Card key={party.id || index} className="mb-3 border shadow-sm">
                                                    <CardBody className="p-3">
                                                        <Row className="align-items-center">
                                                            {/* Party Badge */}
                                                            <Col xs={12} md={2} className="mb-2 mb-md-0">
                                                                <div className="d-flex align-items-center">
                                                                    <div className="avatar-sm bg-info rounded d-flex align-items-center justify-content-center me-2">
                                                                        <i className="mdi mdi-account-group text-white font-size-20"></i>
                                                                    </div>
                                                                    <div>
                                                                        <div className="text-muted small mb-1"><strong>Party Name</strong></div>
                                                                        <h6 className="mb-0 font-size-14">{party.entity_name || party.party_name || 'N/A'}</h6>
                                                                    </div>
                                                                </div>
                                                            </Col>

                                                            {/* PAN Number */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>PAN</strong></div>
                                                                <div className="font-weight-medium font-size-13">{party.pan_number || '-'}</div>
                                                            </Col>

                                                            {/* GST Number */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>GST</strong></div>
                                                                <div className="font-weight-medium font-size-13">{party.gst_number || '-'}</div>
                                                            </Col>

                                                            {/* Mobile */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Mobile</strong></div>
                                                                <div className="font-weight-medium font-size-13">{party.mobile || '-'}</div>
                                                            </Col>

                                                            {/* Status */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Status</strong></div>
                                                                <div>
                                                                    {activeTab === '3' ? (
                                                                        // For Pending Incoming, show static badge
                                                                        <span className="badge bg-info">{party.status}</span>
                                                                    ) : (
                                                                        // For other tabs, show status dropdown
                                                                        <select
                                                                            className="form-select form-select-sm"
                                                                            value={party.status}
                                                                            onChange={(e) => handleStatusChange(party.id, e.target.value, party.status)}
                                                                        >
                                                                            <option value="active">Active</option>
                                                                            <option value="pending">Pending</option>
                                                                            <option value="pending_incoming">Pending Incoming</option>
                                                                        </select>
                                                                    )}
                                                                </div>
                                                            </Col>

                                                            {/* Action Buttons */}
                                                            <Col xs={12} md={2} className="text-end">
                                                                <div className="d-flex flex-wrap gap-1 justify-content-end">
                                                                    {activeTab === '3' ? (
                                                                        // For Pending Incoming tab
                                                                        <>
                                                                            <Button
                                                                                color="success"
                                                                                size="sm"
                                                                                onClick={() => handleApprove(party.id)}
                                                                                title="Approve"
                                                                            >
                                                                                <i className="mdi mdi-check"></i>
                                                                            </Button>
                                                                            <Button
                                                                                color="danger"
                                                                                size="sm"
                                                                                onClick={() => handleDeny(party.id)}
                                                                                title="Deny"
                                                                            >
                                                                                <i className="mdi mdi-close"></i>
                                                                            </Button>
                                                                        </>
                                                                    ) : (
                                                                        // For other tabs
                                                                        <>
                                                                            <Link
                                                                                to={`/edit-party/${party.id}`}
                                                                                className="btn btn-sm btn-primary"
                                                                                title="Edit"
                                                                            >
                                                                                <i className="mdi mdi-pencil"></i>
                                                                            </Link>
                                                                            <Button
                                                                                color="danger"
                                                                                size="sm"
                                                                                onClick={() => handleDeleteClick(party)}
                                                                                title="Delete"
                                                                            >
                                                                                <i className="mdi mdi-delete"></i>
                                                                            </Button>
                                                                        </>
                                                                    )}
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
                                            No parties found. Click "Add Party" to get started.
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
                    message="Are you sure you want to permanently delete this party?"
                    confirmText="Delete Now"
                    icon="mdi mdi-trash-can-outline"
                />

                {/* Status Change Confirmation Modal */}
                <DeleteModal
                    show={statusChangeModal}
                    onDeleteClick={handleStatusChangeConfirm}
                    onCloseClick={handleStatusChangeClose}
                    message={`Are you sure you want to change the status to "${newStatus}"?`}
                    confirmText="Confirm"
                    icon="mdi mdi-alert-circle-outline"
                />
            </React.Fragment>
        </div>
    );
};

export default AllParty;
