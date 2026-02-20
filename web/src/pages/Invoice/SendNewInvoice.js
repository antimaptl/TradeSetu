import Breadcrumb from "components/Common/Breadcrumb"
import ContractSearchForm from "components/Common/ContractSearchForm"
import React, { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import "../../assets/scss/custom/pages/_contract.scss"
import {
  CardTitle,
  Col,
  Container,
  Form,
  Input,
  Label,
  Row,
  CardBody,
  Card,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
  Button,
  Badge,
  Spinner as BootstrapSpinner,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import { Link } from "react-router-dom"
import SimpleBar from "simplebar-react"
import Select from "react-select"

import { useFormik } from "formik"
import * as Yup from "yup"

// Import Redux actions
import {
  searchInvoiceContracts,
  clearSearchInvoiceContractsState,
  addInvoice,
  clearAddInvoiceState,
  getAllParties,
  getCategories,
  getAllContractsWithInvoices,
} from "store/actions"

const SendNewInvoice = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  // Redux state
  const { searchResults, loading, error, success, contracts, contractsLoading, addLoading, addError, addSuccess } = useSelector(
    state => state.SendNewInvoice
  )
  const { parties } = useSelector(state => state.AllParties)
  const { categories } = useSelector(state => state.QualityRebate)

  const [showTable, setShowTable] = useState(false)
  const [commodityOptions, setCommodityOptions] = useState([])
  const [sellerOptions, setSellerOptions] = useState([])
  const [buyerOptions, setBuyerOptions] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [showInvoiceModal, setShowInvoiceModal] = useState(false)
  const [selectedContract, setSelectedContract] = useState(null)

  // Validation Schema
  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      seller: "",
      buyer: "",
      commodity: "",
      contractno: "",
      contractDeliveryStartDate: "",
      contractDeliveryendDate: "",
      price: "",
    },

    validationSchema: Yup.object().test(
      "at-least-one",
      "Please fill at least one field to search for contracts",
      function (values) {
        const hasValue = Object.values(values).some(
          value => value !== "" && value !== null && value !== undefined
        )
        if (!hasValue) {
          return this.createError({
            path: "at-least-one",
            message: "Please fill at least one field to search for contracts",
          })
        }
        return true
      }
    ),

    onSubmit: values => {
      console.log("Form Submitted:", values)
      dispatch(searchInvoiceContracts(values))
      setShowTable(true)
    },
  })

  // Invoice Form Validation
  const invoiceValidation = useFormik({
    enableReinitialize: true,

    initialValues: {
      contract_number: selectedContract?.contract_number || "",
      contract_id: selectedContract?.id || "",
      type_of_invoice: "",
      invoice_no: "",
      invoiced_amount: "",
      invoice_date: "",
      payment_due_date: "",
      upload_invoice: "",
    },

    validationSchema: Yup.object({
      type_of_invoice: Yup.string().required("Please select invoice type"),
      invoice_no: Yup.string().required("Please enter invoice number"),
      invoiced_amount: Yup.number()
        .required("Please enter invoiced amount")
        .positive("Amount must be positive"),
      invoice_date: Yup.string().required("Please select invoice date"),
      payment_due_date: Yup.string().required("Please select payment due date"),
      upload_invoice: Yup.string().required("Please upload invoice"),
    }),

    onSubmit: values => {
      const invoiceData = {
        ...values,
        contract_number: selectedContract?.contract_number,
        contract_id: selectedContract?.id,
      }
      dispatch(addInvoice(invoiceData))
    },
  })

  // Handle invoice submission success
  useEffect(() => {
    if (addSuccess) {
      setShowInvoiceModal(false)
      invoiceValidation.resetForm()
      dispatch(clearAddInvoiceState())
      // Optionally show success message
      alert("Invoice added successfully!")
    }
  }, [addSuccess])

  // Fetch initial data
  useEffect(() => {
    const authUser = JSON.parse(localStorage.getItem("authUser") || "{}")
    dispatch(getAllParties())
    dispatch(getAllContractsWithInvoices())
    if (authUser.company_id) {
      dispatch(getCategories(authUser.company_id))
    }
  }, [dispatch])

  // Set initial 10 active contracts
  useEffect(() => {
    if (contracts && contracts.length > 0 && !success) {
      const activeContracts = contracts
        .filter(contract => contract.status === 'active')
        .slice(0, 10)
      if (activeContracts.length > 0) {
        dispatch({
          type: 'SEARCH_INVOICE_CONTRACTS_SUCCESSFUL',
          payload: activeContracts
        })
        setShowTable(true)
      }
    }
  }, [contracts, success, dispatch])

  // Clean up on unmount
  useEffect(() => {
    return () => {
      dispatch(clearSearchInvoiceContractsState())
    }
  }, [dispatch])

  // Update party options for seller and buyer
  useEffect(() => {
    if (parties && parties.length > 0) {
      const options = parties.map(party => ({
        value: party.party_name,
        label: party.party_name
      }))
      setSellerOptions(options)
      setBuyerOptions(options)
    }
  }, [parties])

  // Update commodity options from categories
  useEffect(() => {
    if (categories && categories.length > 0) {
      const commodityOpts = categories.map(category => ({
        value: category.category_name || category.commodity_name,
        label: category.category_name || category.commodity_name
      }))
      setCommodityOptions(commodityOpts)
    } else {
      setCommodityOptions([])
    }
  }, [categories])

  // Show table when search results are available
  useEffect(() => {
    if (success && searchResults) {
      setShowTable(true)
    }
  }, [success, searchResults])

  const handleViewDetails = contract => {
    setSelectedContract(contract)
    setShowModal(true)
  }

  const handleSendInvoice = contract => {
    setSelectedContract(contract)
    setShowInvoiceModal(true)
  }

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb
          title={t("Sending New Invoice")}
          breadcrumbItem={t("Sending New Invoice Page")}
        />

        <Row>
          <Col>
            <Row>
              <Col lg={12}>
                <ContractSearchForm
                  title="Search Contract for Sending New Invoice :"
                  validation={validation}
                  sellerOptions={sellerOptions}
                  buyerOptions={buyerOptions}
                  commodityOptions={commodityOptions}
                  onClear={() => {
                    validation.resetForm({
                      values: {
                        seller: "",
                        buyer: "",
                        commodity: "",
                        contractno: "",
                        contractDeliveryStartDate: "",
                        contractDeliveryendDate: "",
                        price: "",
                      },
                      touched: {},
                      errors: {},
                    })
                    dispatch(clearSearchInvoiceContractsState())
                    setShowTable(false)
                  }}
                  showValidationError={true}
                />
              </Col>
            </Row>

                      {/* Results Table */}
                      {showTable && (
                        <Row>
                          <Col lg={12}>
                            <Card>
                              <CardBody>
                                <CardTitle className="mb-4">
                                  Contract Search Results
                                </CardTitle>
                                {loading ? (
                                  <div className="text-center py-5">
                                    <BootstrapSpinner color="primary" />
                                    <p className="mt-2">Loading contracts...</p>
                                  </div>
                                ) : error ? (
                                  <div className="alert alert-danger">
                                    Error loading contracts: {error}
                                  </div>
                                ) : searchResults && searchResults.length > 0 ? (
                                  <div>
                                    {searchResults.map((contract, index) => {
                                      // Extract contract details
                                      const commodities = contract.commodityDetails || contract.commodity_details || []
                                      const invoices = contract.invoices || contract.invoice_details || []
                                      const commodityNames = commodities.map(c => c.commodity_name).join(', ')
                                      const totalQuantity = commodities.reduce((sum, c) => {
                                        const qty = parseFloat(c.quantity) || 0
                                        return sum + qty
                                      }, 0)
                                      const quantityUnit = commodities[0]?.quantity_unit || ''
                                      
                                      // Format dates
                                      const formatDate = (dateStr) => {
                                        if (!dateStr) return 'N/A'
                                        const date = new Date(dateStr)
                                        return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
                                      }
                                      
                                      return (
                                        <Card key={contract.id || index} className="mb-3 border shadow-sm">
                                          <CardBody className="p-3">
                                            <Row className="align-items-center">
                                              {/* Contract Number Badge */}
                                              <Col xs={12} md={2} className="mb-2 mb-md-0">
                                                <div className="d-flex align-items-center">
                                                  <div className="avatar-sm bg-primary rounded d-flex align-items-center justify-content-center me-2">
                                                    <i className="mdi mdi-file-document text-white font-size-20"></i>
                                                  </div>
                                                  <div>
                                                    <div className="text-muted small mb-1"><strong>Contract No</strong></div>
                                                    <h6 className="mb-0 font-size-14">{contract.contract_no || contract.contract_number || 'N/A'}</h6>
                                                  </div>
                                                </div>
                                              </Col>

                                              {/* Seller */}
                                              <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                <div className="text-muted small mb-1"><strong>Seller</strong></div>
                                                <div className="font-weight-medium font-size-13">{contract.seller_name || 'N/A'}</div>
                                              </Col>

                                              {/* Buyer */}
                                              <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                <div className="text-muted small mb-1"><strong>Buyer</strong></div>
                                                <div className="font-weight-medium font-size-13">{contract.buyer_name || 'N/A'}</div>
                                              </Col>

                                              {/* Commodity */}
                                              <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                <div className="text-muted small mb-1"><strong>Commodity</strong></div>
                                                <div className="font-weight-medium font-size-13">
                                                  {commodityNames || 'N/A'}
                                                  {commodities.length > 1 && (
                                                    <span className="badge bg-info ms-1 font-size-10">{commodities.length}</span>
                                                  )}
                                                </div>
                                                <div className="text-muted font-size-11">
                                                  {totalQuantity > 0 ? `${totalQuantity} ${quantityUnit}` : ''}
                                                </div>
                                              </Col>

                                              {/* Price */}
                                              <Col xs={6} md={1} className="mb-2 mb-md-0">
                                                <div className="text-muted small mb-1"><strong>Price</strong></div>
                                                <div className="font-weight-medium font-size-13">
                                                  {(() => {
                                                    if (commodities.length === 1) {
                                                      const price = commodities[0]?.price || 'N/A'
                                                      const unit = commodities[0]?.price_unit || ''
                                                      return `₹${price}${unit ? `/${unit}` : ''}`
                                                    } else if (commodities.length > 1) {
                                                      const avgPrice = (commodities.reduce((sum, c) => sum + (parseFloat(c.price) || 0), 0) / commodities.length).toFixed(2)
                                                      return `₹${avgPrice} avg`
                                                    }
                                                    return 'N/A'
                                                  })()}
                                                </div>
                                              </Col>

                                              {/* Status & Invoices */}
                                              <Col xs={6} md={1} className="mb-2 mb-md-0">
                                                <div className="text-muted small mb-1"><strong>Status</strong></div>
                                                <div>
                                                  <span className={`badge ${
                                                    contract.status === 'active' ? 'bg-success' :
                                                    contract.status === 'pending' ? 'bg-warning' :
                                                    'bg-secondary'
                                                  } font-size-11`}>
                                                    {contract.status || 'N/A'}
                                                  </span>
                                                </div>
                                                <div className="text-muted font-size-11 mt-1">
                                                  {invoices.length > 0 ? (
                                                    <span>
                                                      <i className="mdi mdi-file-document-outline me-1"></i>
                                                      {invoices.length} Invoice{invoices.length > 1 ? 's' : ''}
                                                    </span>
                                                  ) : (
                                                    <span className="text-danger">No invoices</span>
                                                  )}
                                                </div>
                                              </Col>

                                              {/* Action Buttons */}
                                              <Col xs={12} md={2} className="text-end">
                                                <div className="d-flex flex-wrap gap-1 justify-content-end">
                                                  <Button
                                                    color="info"
                                                    size="sm"
                                                    onClick={() => handleViewDetails(contract)}
                                                    title="View Details"
                                                  >
                                                    <i className="mdi mdi-eye"></i>
                                                  </Button>
                                                  <Button
                                                    color="success"
                                                    size="sm"
                                                    onClick={() => handleSendInvoice(contract)}
                                                    title="Send New Invoice"
                                                  >
                                                    <i className="mdi mdi-email-send"></i>
                                                  </Button>
                                                </div>
                                              </Col>
                                            </Row>
                                          </CardBody>
                                        </Card>
                                      )
                                    })}
                                  </div>
                                ) : (
                                  <div className="alert alert-info" role="alert">
                                    <i className="mdi mdi-information-outline me-2"></i>
                                    No contracts found matching your search criteria.
                                  </div>
                                )}
                              </CardBody>
                            </Card>
                          </Col>
                        </Row>
                      )}
          </Col>
        </Row>

        {/* MODAL FOR CONTRACT DETAILS */}
        <Modal isOpen={showModal} toggle={() => setShowModal(false)} size="xl">
          <ModalHeader toggle={() => setShowModal(false)} className="bg-primary text-white">
            <i className="bx bx-file me-2"></i>
            Contract Details
          </ModalHeader>

          <ModalBody className="p-4">
            {selectedContract && (
              <div>
                {/* Header Card with Contract Number and Status */}
                <Card className="border-0 shadow-sm bg-soft-primary mb-3">
                  <CardBody className="p-4">
                    <div className="d-flex align-items-center">
                      <div className="flex-shrink-0">
                        <i className="bx bx-file text-primary" style={{ fontSize: '48px' }}></i>
                      </div>
                      <div className="flex-grow-1 ms-3">
                        <h5 className="mb-1 font-size-16">{selectedContract.contract_number || 'N/A'}</h5>
                        <Badge 
                          color={
                            selectedContract.status === 'active' ? 'success' :
                            selectedContract.status === 'pending' ? 'warning' :
                            'secondary'
                          }
                          className="font-size-12"
                        >
                          {selectedContract.status?.toUpperCase() || 'N/A'}
                        </Badge>
                      </div>
                    </div>
                  </CardBody>
                </Card>

                {/* Basic Information */}
                <Card className="border-0 shadow-sm mb-3">
                  <CardBody className="p-4">
                    <h5 className="text-primary mb-3">
                      <i className="mdi mdi-information-outline me-2 font-size-18"></i>
                      Basic Information
                    </h5>
                    <Row>
                      <Col md={6}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">INCOTERM</p>
                          <p className="font-weight-medium mb-0">{selectedContract.incoterm || 'N/A'}</p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">BROKER FOR</p>
                          <p className="font-weight-medium mb-0">{selectedContract.broker_for || 'N/A'}</p>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Parties Information */}
                <Card className="border-0 shadow-sm mb-3">
                  <CardBody className="p-4">
                    <h5 className="text-primary mb-3">
                      <i className="mdi mdi-account-multiple-outline me-2 font-size-18"></i>
                      Parties Information
                    </h5>
                    <Row>
                      <Col md={6} className="border-end">
                        <h6 className="text-success mb-3">Seller Details</h6>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">SELLER NAME</p>
                          <p className="font-weight-medium mb-0">{selectedContract.seller_name || 'N/A'}</p>
                        </div>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">REPRESENTATIVE</p>
                          <p className="font-weight-medium mb-0">{selectedContract.seller_representative_name || 'N/A'}</p>
                        </div>
                        {selectedContract.seller_broker_name && (
                          <div className="mb-2">
                            <p className="text-muted mb-1 font-size-12">BROKER</p>
                            <p className="font-weight-medium mb-0">{selectedContract.seller_broker_name}</p>
                          </div>
                        )}
                      </Col>
                      <Col md={6}>
                        <h6 className="text-info mb-3">Buyer Details</h6>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">BUYER NAME</p>
                          <p className="font-weight-medium mb-0">{selectedContract.buyer_name || 'N/A'}</p>
                        </div>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">REPRESENTATIVE</p>
                          <p className="font-weight-medium mb-0">{selectedContract.buyer_representative_name || 'N/A'}</p>
                        </div>
                        {selectedContract.buyer_broker_name && (
                          <div className="mb-2">
                            <p className="text-muted mb-1 font-size-12">BROKER</p>
                            <p className="font-weight-medium mb-0">{selectedContract.buyer_broker_name}</p>
                          </div>
                        )}
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Delivery Information */}
                <Card className="border-0 shadow-sm mb-3">
                  <CardBody className="p-4">
                    <h5 className="text-primary mb-3">
                      <i className="mdi mdi-truck-delivery-outline me-2 font-size-18"></i>
                      Delivery Information
                    </h5>
                    <Row>
                      <Col md={4}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">ORIGIN</p>
                          <p className="font-weight-medium mb-0">{selectedContract.origin || 'N/A'}</p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">DESTINATION</p>
                          <p className="font-weight-medium mb-0">{selectedContract.destination || 'N/A'}</p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">TRANSPORTATION BY</p>
                          <p className="font-weight-medium mb-0">{selectedContract.transportation_by || 'N/A'}</p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">DELIVERY PERIOD</p>
                          <p className="font-weight-medium mb-0">
                            {selectedContract.delivery_period_from ? new Date(selectedContract.delivery_period_from).toLocaleDateString('en-IN') : 'N/A'} to{' '}
                            {selectedContract.delivery_period_to ? new Date(selectedContract.delivery_period_to).toLocaleDateString('en-IN') : 'N/A'}
                          </p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">DELIVERY BASIS</p>
                          <p className="font-weight-medium mb-0">{selectedContract.delivery_basis || 'N/A'}</p>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Payment Terms */}
                <Card className="border-0 shadow-sm mb-3">
                  <CardBody className="p-4">
                    <h5 className="text-primary mb-3">
                      <i className="mdi mdi-currency-inr me-2 font-size-18"></i>
                      Payment Terms
                    </h5>
                    <Row>
                      <Col md={3}>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">PAYMENT TERM</p>
                          <p className="font-weight-medium mb-0">{selectedContract.payment_term || 'N/A'}</p>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">FREE TIME</p>
                          <p className="font-weight-medium mb-0">{selectedContract.free_time || 'N/A'} {selectedContract.free_time_unit || ''}</p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">DEMURRAGE</p>
                          <p className="font-weight-medium mb-0">₹{selectedContract.demurrage || 'N/A'} per {selectedContract.demurrage_unit || ''}</p>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Commodity Details Section */}
                {((selectedContract.commodityDetails && selectedContract.commodityDetails.length > 0) ||
                  (selectedContract.commodity_details && selectedContract.commodity_details.length > 0)) && (
                  <Card className="border-0 shadow-sm mb-3">
                    <CardBody className="p-4">
                      <h5 className="text-primary mb-3">
                        <i className="mdi mdi-package-variant me-2 font-size-18"></i>
                        Commodity Details
                      </h5>
                      <div className="table-responsive">
                        <Table className="table table-bordered mb-0 font-size-13">
                          <thead className="bg-light">
                            <tr>
                              <th>#</th>
                              <th>Commodity</th>
                              <th>Subcategory</th>
                              <th>Variety</th>
                              <th>Quantity</th>
                              <th>Price</th>
                              <th>Quality Type</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(selectedContract.commodityDetails || selectedContract.commodity_details || []).map((commodity, idx) => (
                              <tr key={commodity.id || idx}>
                                <td>{idx + 1}</td>
                                <td>{commodity.commodity_name || 'N/A'}</td>
                                <td>{commodity.commodity_subcategory_name || 'N/A'}</td>
                                <td>{commodity.commodity_variety_name || 'N/A'}</td>
                                <td>
                                  {commodity.quantity || 'N/A'} {commodity.quantity_unit || ''}
                                  {commodity.quantity_tolerance && (
                                    <span className="text-muted"> (±{commodity.quantity_tolerance}%)</span>
                                  )}
                                </td>
                                <td>₹{commodity.price || 'N/A'}/{commodity.price_unit || ''}</td>
                                <td>
                                  {commodity.quality_rebate_schedule_type === 'QualityAndRebateScheduleList' && commodity.quality_rebate_schedule_name ? (
                                    <Badge color="primary">{commodity.quality_rebate_schedule_name}</Badge>
                                  ) : commodity.quality_rebate_schedule_type === 'manual' && commodity.file_path ? (
                                    <Badge color="info">Manual ({commodity.file_path})</Badge>
                                  ) : (
                                    <Badge color="secondary">{commodity.quality_rebate_schedule_type || 'N/A'}</Badge>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </CardBody>
                  </Card>
                )}

                {selectedContract.others_terms && (
                  <Card className="border-0 shadow-sm mb-3">
                    <CardBody className="p-4">
                      <h5 className="text-primary mb-3">
                        <i className="mdi mdi-text-box-outline me-2 font-size-18"></i>
                        Other Terms & Conditions
                      </h5>
                      <p className="text-muted mb-0">{selectedContract.others_terms}</p>
                    </CardBody>
                  </Card>
                )}

                {/* Invoice Details Section */}
                {((selectedContract.invoices && selectedContract.invoices.length > 0) ||
                  (selectedContract.invoice_details && selectedContract.invoice_details.length > 0)) && (
                  <Card className="border-0 shadow-sm mb-3">
                    <CardBody className="p-4">
                      <h5 className="text-primary mb-3">
                        <i className="mdi mdi-file-document-outline me-2 font-size-18"></i>
                        Invoice Details
                      </h5>
                      <div className="table-responsive">
                        <Table className="table table-bordered mb-0 font-size-13">
                          <thead className="bg-light">
                            <tr>
                              <th>#</th>
                              <th>Invoice No</th>
                              <th>Type</th>
                              <th>Amount</th>
                              <th>Invoice Date</th>
                              <th>Payment Due Date</th>
                              <th>Status</th>
                              <th>Document</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(selectedContract.invoices || selectedContract.invoice_details || []).map((invoice, idx) => (
                              <tr key={invoice.id || idx}>
                                <td>{idx + 1}</td>
                                <td>{invoice.invoice_no || invoice.invoice_number || 'N/A'}</td>
                                <td>
                                  <Badge 
                                    color={
                                      invoice.type_of_invoice === 'Final Invoice' ? 'success' :
                                      invoice.type_of_invoice === 'Proforma Invoice' ? 'info' :
                                      'warning'
                                    }
                                  >
                                    {invoice.type_of_invoice || 'N/A'}
                                  </Badge>
                                </td>
                                <td>₹{invoice.invoiced_amount || invoice.amount || 'N/A'}</td>
                                <td>
                                  {invoice.invoice_date ? 
                                    new Date(invoice.invoice_date).toLocaleDateString('en-IN', { 
                                      year: 'numeric', 
                                      month: 'short', 
                                      day: 'numeric' 
                                    }) : 'N/A'}
                                </td>
                                <td>
                                  {invoice.payment_due_date ? 
                                    new Date(invoice.payment_due_date).toLocaleDateString('en-IN', { 
                                      year: 'numeric', 
                                      month: 'short', 
                                      day: 'numeric' 
                                    }) : 'N/A'}
                                </td>
                                <td>
                                  <Badge 
                                    color={
                                      invoice.status === 'paid' ? 'success' :
                                      invoice.status === 'pending' ? 'warning' :
                                      invoice.status === 'overdue' ? 'danger' :
                                      'secondary'
                                    }
                                  >
                                    {invoice.status || 'Pending'}
                                  </Badge>
                                </td>
                                <td>
                                  {invoice.upload_invoice || invoice.document_path ? (
                                    <a 
                                      href={invoice.upload_invoice || invoice.document_path} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="btn btn-sm btn-outline-primary"
                                    >
                                      <i className="mdi mdi-file-pdf-box me-1"></i>
                                      View
                                    </a>
                                  ) : (
                                    <span className="text-muted">N/A</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </CardBody>
                  </Card>
                )}

                <div className="mt-4 text-end">
                  <Button
                    color="primary"
                    size="lg"
                    onClick={() => {
                      setShowModal(false)
                      setShowInvoiceModal(true)
                    }}
                  >
                    <i className="mdi mdi-email-send me-1"></i>
                    Proceed to Send Invoice
                  </Button>
                </div>
              </div>
            )}
          </ModalBody>
        </Modal>

        {/* MODAL FOR SEND INVOICE FORM */}
        <Modal isOpen={showInvoiceModal} toggle={() => setShowInvoiceModal(false)} size="lg">
          <ModalHeader toggle={() => setShowInvoiceModal(false)}>
            Send New Invoice – {selectedContract?.contract_number}
          </ModalHeader>

          <ModalBody>
            {addError && (
              <div className="alert alert-danger" role="alert">
                <i className="mdi mdi-alert-outline me-2"></i>
                {addError}
              </div>
            )}

            <Form
              onSubmit={e => {
                e.preventDefault()
                invoiceValidation.handleSubmit()
                return false
              }}
            >
              <Row>
                <Col lg={12}>
                  <div>
                    <div className="form-group mb-4">
                      <Label>
                        Type Of Invoice <span className="text-danger">*</span> :
                      </Label>

                      <div className="d-flex gap-4 align-items-center mt-2">
                        {/* Proforma Invoice */}
                        <div 
                          className="form-check"
                          onClick={() => invoiceValidation.setFieldValue("type_of_invoice", "Proforma Invoice")}
                          style={{ cursor: 'pointer' }}
                        >
                          <input
                            className="form-check-input"
                            type="radio"
                            name="type_of_invoice"
                            id="proformaInvoice"
                            checked={invoiceValidation.values.type_of_invoice === "Proforma Invoice"}
                            readOnly
                          />
                          <label className="form-check-label" htmlFor="proformaInvoice">
                            Proforma Invoice
                          </label>
                        </div>

                        {/* Final Invoice */}
                        <div 
                          className="form-check"
                          onClick={() => invoiceValidation.setFieldValue("type_of_invoice", "Final Invoice")}
                          style={{ cursor: 'pointer' }}
                        >
                          <input
                            className="form-check-input"
                            type="radio"
                            name="type_of_invoice"
                            id="finalInvoice"
                            checked={invoiceValidation.values.type_of_invoice === "Final Invoice"}
                            readOnly
                          />
                          <label className="form-check-label" htmlFor="finalInvoice">
                            Final Invoice
                          </label>
                        </div>

                        {/* Invoice Towards cancelation loss */}
                        <div 
                          className="form-check"
                          onClick={() => invoiceValidation.setFieldValue("type_of_invoice", "Invoice Towards cancelation loss")}
                          style={{ cursor: 'pointer' }}
                        >
                          <input
                            className="form-check-input"
                            type="radio"
                            name="type_of_invoice"
                            id="cancelationLossInvoice"
                            checked={invoiceValidation.values.type_of_invoice === "Invoice Towards cancelation loss"}
                            readOnly
                          />
                          <label className="form-check-label" htmlFor="cancelationLossInvoice">
                            Invoice Towards Cancelation Loss
                          </label>
                        </div>
                      </div>
                      {invoiceValidation.touched.type_of_invoice &&
                      invoiceValidation.errors.type_of_invoice ? (
                        <div className="text-danger mt-1">
                          {invoiceValidation.errors.type_of_invoice}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Col>
              </Row>

              <Row>
                <Col lg={6}>
                  <div>
                    {/* Invoice No */}
                    <div className="form-group mb-4">
                      <Label>
                        Invoice No <span className="text-danger">*</span> :
                      </Label>
                      <Input
                        type="text"
                        name="invoice_no"
                        className="form-control"
                        value={invoiceValidation.values.invoice_no}
                        onChange={invoiceValidation.handleChange}
                        onBlur={invoiceValidation.handleBlur}
                      />
                      {invoiceValidation.touched.invoice_no &&
                      invoiceValidation.errors.invoice_no ? (
                        <div className="text-danger mt-1">
                          {invoiceValidation.errors.invoice_no}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Col>
                <Col lg={6}>
                  <div>
                    {/* Invoice Amt */}
                    <div className="form-group mb-4">
                      <Label>
                        Invoiced Amount <span className="text-danger">*</span>{" "}
                        Rs :
                      </Label>
                      <Input
                        type="number"
                        name="invoiced_amount"
                        className="form-control"
                        value={invoiceValidation.values.invoiced_amount}
                        onChange={invoiceValidation.handleChange}
                        onBlur={invoiceValidation.handleBlur}
                      />
                      {invoiceValidation.touched.invoiced_amount &&
                      invoiceValidation.errors.invoiced_amount ? (
                        <div className="text-danger mt-1">
                          {invoiceValidation.errors.invoiced_amount}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Col>
              </Row>

              <Row>
                <Col lg={6}>
                  <div>
                    {/* Invoice Date */}
                    <div className="form-group mb-4">
                      <Label>
                        Invoice Date <span className="text-danger">*</span> :
                      </Label>
                      <Input
                        type="date"
                        name="invoice_date"
                        className="form-control"
                        value={invoiceValidation.values.invoice_date}
                        onChange={invoiceValidation.handleChange}
                        onBlur={invoiceValidation.handleBlur}
                      />
                      {invoiceValidation.touched.invoice_date &&
                      invoiceValidation.errors.invoice_date ? (
                        <div className="text-danger mt-1">
                          {invoiceValidation.errors.invoice_date}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Col>
                <Col lg={6}>
                  <div>
                    {/* Payment Due Date */}
                    <div className="form-group mb-4">
                      <Label>
                        Payment Due Date <span className="text-danger">*</span>{" "}
                        :
                      </Label>
                      <Input
                        type="date"
                        name="payment_due_date"
                        className="form-control"
                        value={invoiceValidation.values.payment_due_date}
                        onChange={invoiceValidation.handleChange}
                        onBlur={invoiceValidation.handleBlur}
                      />
                      {invoiceValidation.touched.payment_due_date &&
                      invoiceValidation.errors.payment_due_date ? (
                        <div className="text-danger mt-1">
                          {invoiceValidation.errors.payment_due_date}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Col>
              </Row>

              <Row>
                <Col lg={12}>
                  <div>
                    {/* Upload Invoice */}
                    <div className="form-group mb-4">
                      <Label>
                        Upload Invoice <span className="text-danger">*</span> :{" "}
                      </Label>
                      <Input
                        type="file"
                        name="upload_invoice"
                        className="form-control"
                        onChange={(e) => {
                          const file = e.target.files[0]
                          if (file) {
                            // For now, just store the file path/name
                            // In production, you'd upload to server and get the path
                            invoiceValidation.setFieldValue("upload_invoice", `/uploads/invoices/${file.name}`)
                          }
                        }}
                        onBlur={invoiceValidation.handleBlur}
                      />
                      {invoiceValidation.touched.upload_invoice &&
                      invoiceValidation.errors.upload_invoice ? (
                        <div className="text-danger mt-1">
                          {invoiceValidation.errors.upload_invoice}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Col>
              </Row>

              <div className="text-end">
                <Button color="secondary" className="me-2" onClick={() => setShowInvoiceModal(false)}>
                  Cancel
                </Button>
                <Button color="primary" type="submit" disabled={addLoading}>
                  {addLoading ? (
                    <>
                      <BootstrapSpinner size="sm" className="me-2" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Invoice"
                  )}
                </Button>
              </div>
            </Form>
          </ModalBody>
        </Modal>
      </Container>
    </div>
  )
}

export default SendNewInvoice
