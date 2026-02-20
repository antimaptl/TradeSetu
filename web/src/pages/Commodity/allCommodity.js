import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row, Col, Card, CardBody, Button } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { createSelector } from 'reselect';

// Components
import Breadcrumb from 'components/Common/Breadcrumb';
import TableContainer from 'components/Common/TableContainer';
import DeleteModal from 'components/Common/DeleteModal';

// Actions
import { getAllUserCommodities, deleteUserCommodity, clearCommodityState } from '../../store/actions';

const AllCommodity = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [deleteModal, setDeleteModal] = useState(false);
    const [commodityToDelete, setCommodityToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch commodities on component mount and clear add commodity state
    useEffect(() => {
        dispatch(clearCommodityState());
        dispatch(getAllUserCommodities());
    }, [dispatch]);

    // Select all commodities from Redux store
    const AllCommoditiesProperties = createSelector(
        (state) => state.AllCommodities,
        (allCommodities) => ({
            commodities: allCommodities.commodities,
            loading: allCommodities.loading,
            error: allCommodities.error,
        })
    );

    const { commodities, loading, error } = useSelector(AllCommoditiesProperties);

    // Flatten the nested hierarchy structure for the table
    const flattenedCommodities = useMemo(() => {
        if (!commodities || !commodities.hierarchy) return [];
        
        const flattened = [];
        commodities.hierarchy.forEach(category => {
            category.subcategories?.forEach(subcategory => {
                subcategory.varieties?.forEach(variety => {
                    const latestBrokerage = variety.brokerageRates?.[0] || {};
                    flattened.push({
                        id: variety.id,
                        category_id: category.id,
                        subcategory_id: subcategory.id,
                        category_name: category.category_name,
                        subcategory_name: subcategory.subcategory_name,
                        variety_name: variety.variety_name,
                        brokerage_amount: latestBrokerage.brokerage_amount || '',
                        unit: latestBrokerage.unit || '',
                        effective_date: latestBrokerage.effective_date || '',
                        is_active: category.is_active,
                        company_id: category.company_id,
                    });
                });
            });
        });
        return flattened;
    }, [commodities]);

    // Filter commodities based on search term
    const filteredCommodities = useMemo(() => {
        if (!searchTerm) return flattenedCommodities;
        
        const lowerSearch = searchTerm.toLowerCase();
        return flattenedCommodities.filter(commodity => 
            (commodity.category_name && commodity.category_name.toLowerCase().includes(lowerSearch)) ||
            (commodity.subcategory_name && commodity.subcategory_name.toLowerCase().includes(lowerSearch)) ||
            (commodity.variety_name && commodity.variety_name.toLowerCase().includes(lowerSearch)) ||
            (commodity.brokerage_amount && commodity.brokerage_amount.toString().includes(lowerSearch)) ||
            (commodity.unit && commodity.unit.toLowerCase().includes(lowerSearch))
        );
    }, [flattenedCommodities, searchTerm]);

    // Check if error is access/permission related
    const errorMessage = typeof error === 'string' ? error : (error?.message || JSON.stringify(error));
    const isAccessDenied = error && errorMessage && (
        errorMessage.toLowerCase().includes('access') ||
        errorMessage.toLowerCase().includes('denied') ||
        errorMessage.toLowerCase().includes('permission') ||
        errorMessage.toLowerCase().includes('forbidden') ||
        errorMessage.toLowerCase().includes('unauthorized')
    );

    // Handle delete click
    const handleDeleteClick = (commodity) => {
        setCommodityToDelete(commodity);
        setDeleteModal(true);
    };

    // Confirm delete
    const handleDeleteConfirm = () => {
        if (commodityToDelete) {
            const commodityId = commodityToDelete.id;
            if (commodityId) {
                dispatch(deleteUserCommodity(commodityId));
            } else {
                console.error("Commodity ID not found:", commodityToDelete);
            }
            setDeleteModal(false);
            setCommodityToDelete(null);
        }
    };

    // Close delete modal
    const handleDeleteClose = () => {
        setDeleteModal(false);
        setCommodityToDelete(null);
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
                    return <span>{cell.row.index + 1}</span>;
                },
            },
            {
                header: 'Commodity Name',
                accessorKey: 'category_name',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Sub-Category',
                accessorKey: 'subcategory_name',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Variety',
                accessorKey: 'variety_name',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Brokerage Amount',
                accessorKey: 'brokerage_amount',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const value = cell.getValue();
                    return value ? <span>₹{value}</span> : <span>-</span>;
                },
            },
            {
                header: 'Per Unit',
                accessorKey: 'unit',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    return cell.getValue() || '-';
                },
            },
            {
                header: 'Effective Date',
                accessorKey: 'effective_date',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const date = cell.getValue();
                    return date ? new Date(date).toLocaleDateString() : '-';
                },
            },
            {
                header: 'Actions',
                accessorKey: 'actions',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    const commodityId = cell.row.original.id;
                    return (
                        <div className="d-flex gap-2">
                            <Link
                                to={`/edit-commodity/${commodityId}`}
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
                        title={t("All Commodities")}
                        breadcrumbItem={t("All Commodities Page")}
                    />

                    <Row>
                        <Col lg={12}>
                            <Card>
                                <CardBody>
                                    {!isAccessDenied && (
                                        <>
                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <h4 className="card-title">Commodities List</h4>
                                                <Link to="/commodity/add" className="btn btn-primary">
                                                    <i className="mdi mdi-plus me-1"></i> Add Commodity
                                                </Link>
                                            </div>
                                            <div className="mb-3">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Search commodities by name, sub-category, variety, brokerage..."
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
                                            {errorMessage}
                                        </div>
                                    ) : filteredCommodities && filteredCommodities.length > 0 ? (
                                        <div>
                                            {filteredCommodities.map((commodity, index) => (
                                                <Card key={commodity.id || index} className="mb-3 border shadow-sm">
                                                    <CardBody className="p-3">
                                                        <Row className="align-items-center">
                                                            {/* Commodity Badge */}
                                                            <Col xs={12} md={2} className="mb-2 mb-md-0">
                                                                <div className="d-flex align-items-center">
                                                                    <div className="avatar-sm bg-warning rounded d-flex align-items-center justify-content-center me-2">
                                                                        <i className="mdi mdi-package-variant text-white font-size-20"></i>
                                                                    </div>
                                                                    <div>
                                                                        <div className="text-muted small mb-1"><strong>Commodity</strong></div>
                                                                        <h6 className="mb-0 font-size-14">{commodity.category_name || 'N/A'}</h6>
                                                                    </div>
                                                                </div>
                                                            </Col>

                                                            {/* Sub-Category */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Sub-Category</strong></div>
                                                                <div className="font-weight-medium font-size-13">{commodity.subcategory_name || 'N/A'}</div>
                                                            </Col>

                                                            {/* Variety */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Variety</strong></div>
                                                                <div className="font-weight-medium font-size-13">{commodity.variety_name || 'N/A'}</div>
                                                            </Col>

                                                            {/* Brokerage */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Brokerage</strong></div>
                                                                <div className="font-weight-medium font-size-13">
                                                                    {commodity.brokerage_amount ? (
                                                                        <>
                                                                            <span className="text-success">₹{commodity.brokerage_amount}</span>
                                                                            {commodity.unit && <span className="text-muted">/{commodity.unit}</span>}
                                                                        </>
                                                                    ) : (
                                                                        <span className="text-muted">-</span>
                                                                    )}
                                                                </div>
                                                            </Col>

                                                            {/* Effective Date */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Effective Date</strong></div>
                                                                <div className="font-weight-medium font-size-13">
                                                                    {commodity.effective_date ? new Date(commodity.effective_date).toLocaleDateString('en-IN', { 
                                                                        year: 'numeric', 
                                                                        month: 'short', 
                                                                        day: 'numeric' 
                                                                    }) : '-'}
                                                                </div>
                                                            </Col>

                                                            {/* Action Buttons */}
                                                            <Col xs={12} md={2} className="text-end">
                                                                <div className="d-flex flex-wrap gap-1 justify-content-end">
                                                                    <Link
                                                                        to={`/edit-commodity/${commodity.id}`}
                                                                        className="btn btn-sm btn-primary"
                                                                        title="Edit"
                                                                    >
                                                                        <i className="mdi mdi-pencil"></i>
                                                                    </Link>
                                                                    <Button
                                                                        color="danger"
                                                                        size="sm"
                                                                        onClick={() => handleDeleteClick(commodity)}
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
                                            No commodities found. Click "Add Commodity" to get started.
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
            </React.Fragment>
        </div>
    );
};

export default AllCommodity;
