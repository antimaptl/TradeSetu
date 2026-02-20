import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row, Col, Card, CardBody, Button, Modal, ModalHeader, ModalBody, Table } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { createSelector } from 'reselect';

// Components
import Breadcrumb from 'components/Common/Breadcrumb';
import TableContainer from 'components/Common/TableContainer';
import DeleteModal from 'components/Common/DeleteModal';

// Actions
import { getAllQualityRebateSchedules, deleteQualityRebateSchedule, clearAllQualityRebateState } from '../../store/actions';

const AllQualityAndRebate = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [deleteModal, setDeleteModal] = useState(false);
    const [scheduleToDelete, setScheduleToDelete] = useState(null);
    const [detailsModal, setDetailsModal] = useState(false);
    const [selectedSchedule, setSelectedSchedule] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch schedules on component mount
    useEffect(() => {
        dispatch(clearAllQualityRebateState());
        dispatch(getAllQualityRebateSchedules());
    }, [dispatch]);

    // Select all schedules from Redux store
    const AllQualityRebateProperties = createSelector(
        (state) => state.AllQualityRebateSchedules,
        (allSchedules) => ({
            schedules: allSchedules.schedules,
            loading: allSchedules.loading,
            error: allSchedules.error,
        })
    );

    const { schedules, loading, error } = useSelector(AllQualityRebateProperties);

    // Filter schedules based on search term
    const filteredSchedules = useMemo(() => {
        if (!schedules || schedules.length === 0) return [];
        if (!searchTerm) return schedules;
        
        const lowerSearch = searchTerm.toLowerCase();
        return schedules.filter(schedule =>
            (schedule.schedule_id && schedule.schedule_id.toLowerCase().includes(lowerSearch)) ||
            (schedule.schedule_name && schedule.schedule_name.toLowerCase().includes(lowerSearch)) ||
            (schedule.upload_type && schedule.upload_type.toLowerCase().includes(lowerSearch))
        );
    }, [schedules, searchTerm]);

    // Handle row click to show details
    const handleRowClick = (schedule) => {
        setSelectedSchedule(schedule);
        setDetailsModal(true);
    };

    // Handle delete click
    const handleDeleteClick = (e, schedule) => {
        e.stopPropagation(); // Prevent row click
        setScheduleToDelete(schedule);
        setDeleteModal(true);
    };

    // Confirm delete
    const handleDeleteConfirm = () => {
        if (scheduleToDelete) {
            dispatch(deleteQualityRebateSchedule(scheduleToDelete.id));
            setDeleteModal(false);
            setScheduleToDelete(null);
        }
    };

    // Close delete modal
    const handleDeleteClose = () => {
        setDeleteModal(false);
        setScheduleToDelete(null);
    };

    // Close details modal
    const handleDetailsClose = () => {
        setDetailsModal(false);
        setSelectedSchedule(null);
    };

    // Define table columns
    const columns = useMemo(
        () => [
            {
                header: 'S.No',
                accessorKey: 'sno',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            {cell.row.index + 1}
                        </span>
                    );
                },
            },
            {
                header: 'Schedule ID',
                accessorKey: 'schedule_id',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            {cell.getValue()}
                        </span>
                    );
                },
            },
            {
                header: 'Schedule Name',
                accessorKey: 'schedule_name',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const value = cell.getValue();
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            {value || <span className="text-muted">-</span>}
                        </span>
                    );
                },
            },
            {
                header: 'Upload Type',
                accessorKey: 'upload_type',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const value = cell.getValue();
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            <span className={`badge ${value === 'manual' ? 'bg-primary' : 'bg-info'}`}>
                                {value === 'manual' ? 'Manual' : 'Upload'}
                            </span>
                        </span>
                    );
                },
            },
            {
                header: 'Details Count',
                accessorKey: 'details',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    const details = cell.getValue();
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            {Array.isArray(details) ? details.length : 0} items
                        </span>
                    );
                },
            },
            {
                header: 'Created Date',
                accessorKey: 'createdAt',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const value = cell.getValue();
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            {value ? new Date(value).toLocaleDateString() : '-'}
                        </span>
                    );
                },
            },
            {
                header: 'Actions',
                accessorKey: 'actions',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    return (
                        <div className="d-flex gap-2">
                            <Button
                                color="danger"
                                size="sm"
                                onClick={(e) => handleDeleteClick(e, cell.row.original)}
                            >
                                <i className="mdi mdi-delete"></i>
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
            <Container fluid>
                <Breadcrumb title={t("Quality & Rebate")} breadcrumbItem={t("All Quality & Rebate Schedules")} />

                <Row>
                    <Col lg={12}>
                        <Card>
                            <CardBody>
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h4 className="card-title mb-0">Quality & Rebate Schedule List</h4>
                                    <Link to="/quality-rebate/add">
                                        <Button color="primary">
                                            <i className="mdi mdi-plus me-1"></i>
                                            Add New Schedule
                                        </Button>
                                    </Link>
                                </div>

                                {/* Search Box */}
                                <div className="mb-3">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Search by schedule ID, name, or upload type..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>

                                {loading ? (
                                    <div className="text-center py-5">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="sr-only">Loading...</span>
                                        </div>
                                    </div>
                                ) : error ? (
                                    <div className="alert alert-danger" role="alert">
                                        <i className="mdi mdi-alert-circle-outline me-2"></i>
                                        {error}
                                    </div>
                                ) : filteredSchedules && filteredSchedules.length > 0 ? (
                                    <div>
                                        {filteredSchedules.map((schedule, index) => (
                                            <Card key={schedule.id || index} className="mb-3 border shadow-sm">
                                                <CardBody className="p-3">
                                                    <Row className="align-items-center">
                                                        {/* Schedule Badge */}
                                                        <Col xs={12} md={3} className="mb-2 mb-md-0">
                                                            <div className="d-flex align-items-center">
                                                                <div className="avatar-sm bg-primary rounded d-flex align-items-center justify-content-center me-2">
                                                                    <i className="mdi mdi-clipboard-list text-white font-size-20"></i>
                                                                </div>
                                                                <div>
                                                                    <div className="text-muted small mb-1"><strong>Schedule ID</strong></div>
                                                                    <h6 className="mb-0 font-size-14">{schedule.schedule_id || 'N/A'}</h6>
                                                                </div>
                                                            </div>
                                                        </Col>

                                                        {/* Schedule Name */}
                                                        <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                            <div className="text-muted small mb-1"><strong>Schedule Name</strong></div>
                                                            <div className="font-weight-medium font-size-13">{schedule.schedule_name || '-'}</div>
                                                        </Col>

                                                        {/* Upload Type */}
                                                        <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                            <div className="text-muted small mb-1"><strong>Upload Type</strong></div>
                                                            <div className="font-weight-medium font-size-13">
                                                                <span className={`badge ${schedule.upload_type === 'manual' ? 'bg-primary' : 'bg-info'}`}>
                                                                    {schedule.upload_type === 'manual' ? 'Manual' : 'Upload'}
                                                                </span>
                                                            </div>
                                                        </Col>

                                                        {/* Details Count */}
                                                        <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                            <div className="text-muted small mb-1"><strong>Details Count</strong></div>
                                                            <div className="font-weight-medium font-size-13">
                                                                <span className="badge bg-success">
                                                                    {Array.isArray(schedule.details) ? schedule.details.length : 0} items
                                                                </span>
                                                            </div>
                                                        </Col>

                                                        {/* Created Date */}
                                                        <Col xs={6} md={1} className="mb-2 mb-md-0">
                                                            <div className="text-muted small mb-1"><strong>Created</strong></div>
                                                            <div className="font-weight-medium font-size-13">
                                                                {schedule.createdAt ? new Date(schedule.createdAt).toLocaleDateString('en-IN', { 
                                                                    month: 'short', 
                                                                    day: 'numeric',
                                                                    year: 'numeric'
                                                                }) : '-'}
                                                            </div>
                                                        </Col>

                                                        {/* Action Buttons */}
                                                        <Col xs={12} md={2} className="text-end">
                                                            <div className="d-flex flex-wrap gap-1 justify-content-end">
                                                                <Button
                                                                    color="info"
                                                                    size="sm"
                                                                    onClick={() => handleRowClick(schedule)}
                                                                    title="View Details"
                                                                >
                                                                    <i className="mdi mdi-eye"></i>
                                                                </Button>
                                                                <Button
                                                                    color="danger"
                                                                    size="sm"
                                                                    onClick={(e) => handleDeleteClick(e, schedule)}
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
                                        No schedules found. Click "Add New Schedule" to get started.
                                    </div>
                                )}
                            </CardBody>
                        </Card>
                    </Col>
                </Row>

                {/* Delete Modal */}
                <DeleteModal
                    show={deleteModal}
                    onDeleteClick={handleDeleteConfirm}
                    onCloseClick={handleDeleteClose}
                />

                {/* Details Modal */}
                <Modal isOpen={detailsModal} toggle={handleDetailsClose} size="lg">
                    <ModalHeader toggle={handleDetailsClose}>
                        Quality & Rebate Schedule Details
                    </ModalHeader>
                    <ModalBody>
                        {selectedSchedule && (
                            <div>
                                <Row className="mb-3">
                                    <Col md={6}>
                                        <p><strong>Schedule ID:</strong> {selectedSchedule.schedule_id}</p>
                                        <p><strong>Schedule Name:</strong> {selectedSchedule.schedule_name || '-'}</p>
                                        <p><strong>Upload Type:</strong> 
                                            <span className={`badge ms-2 ${selectedSchedule.upload_type === 'manual' ? 'bg-primary' : 'bg-info'}`}>
                                                {selectedSchedule.upload_type === 'manual' ? 'Manual' : 'Upload'}
                                            </span>
                                        </p>
                                    </Col>
                                    <Col md={6}>
                                        <p><strong>Commodity ID:</strong> {selectedSchedule.commodity_id}</p>
                                        <p><strong>Subcategory ID:</strong> {selectedSchedule.subcategory_id || '-'}</p>
                                        <p><strong>Variety ID:</strong> {selectedSchedule.variety_id || '-'}</p>
                                    </Col>
                                </Row>

                                {selectedSchedule.upload_type === 'upload' && selectedSchedule.file_path && (
                                    <Row className="mb-3">
                                        <Col md={12}>
                                            <p><strong>File Path:</strong> {selectedSchedule.file_path}</p>
                                        </Col>
                                    </Row>
                                )}

                                <Row className="mb-3">
                                    <Col md={6}>
                                        <p><strong>Created At:</strong> {new Date(selectedSchedule.createdAt).toLocaleString()}</p>
                                    </Col>
                                    <Col md={6}>
                                        <p><strong>Updated At:</strong> {new Date(selectedSchedule.updatedAt).toLocaleString()}</p>
                                    </Col>
                                </Row>

                                {selectedSchedule.details && selectedSchedule.details.length > 0 && (
                                    <div>
                                        <h5 className="mb-3">Specification & Rebate Details</h5>
                                        <Table bordered responsive>
                                            <thead>
                                                <tr>
                                                    <th>#</th>
                                                    <th>Description</th>
                                                    <th>Parameters (Limit)</th>
                                                    <th>Rebate Schedule</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {selectedSchedule.details
                                                    .sort((a, b) => a.row_order - b.row_order)
                                                    .map((detail, index) => (
                                                        <tr key={detail.id}>
                                                            <td>{index + 1}</td>
                                                            <td>{detail.description}</td>
                                                            <td>{detail.parameters_limit}</td>
                                                            <td>{detail.rebate_schedule}</td>
                                                        </tr>
                                                    ))}
                                            </tbody>
                                        </Table>
                                    </div>
                                )}
                            </div>
                        )}
                    </ModalBody>
                </Modal>
            </Container>
        </div>
    );
};

export default AllQualityAndRebate;
