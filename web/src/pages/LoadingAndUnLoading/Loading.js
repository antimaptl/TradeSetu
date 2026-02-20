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
  Nav,
  NavItem,
  NavLink,
  Row,
  TabContent,
  TabPane,
  CardBody,
  Card,
  Modal,
  ModalHeader,
  ModalBody,
  Table,
  Button,
  Badge,
  Spinner as BootstrapSpinner,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import classnames from "classnames"
import Select from "react-select"
import SimpleBar from "simplebar-react"

import { useFormik } from "formik"
import * as Yup from "yup"

// Import Redux actions
import {
  getAllParties,
  getCategories,
  searchLoadingContracts,
  clearSearchLoadingContractsState,
  getAllContractsForLoading,
  updateLoading,
  clearUpdateLoadingState,
} from "store/actions"

const Loading = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  // Redux state
  const { parties } = useSelector(state => state.AllParties)
  const { categories } = useSelector(state => state.QualityRebate)
  const { searchResults, loading, error, success, contracts, contractsLoading, updateLoading: updating, updateError, updateSuccess } = useSelector(
    state => state.UpdateNewLoading
  )

  const [activeTab, setActiveTab] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showSelectionModal, setShowSelectionModal] = useState(false)
  const [selectedContract, setSelectedContract] = useState(null)
  const [selectedAction, setSelectedAction] = useState("")
  const [files, setFiles] = useState({})
  const [preview, setPreview] = useState({})
  const [commodityOptions, setCommodityOptions] = useState([])
  const [sellerOptions, setSellerOptions] = useState([])
  const [buyerOptions, setBuyerOptions] = useState([])
  const [invoiceOptions, setInvoiceOptions] = useState([])

  const handleSelect = () => {
    setShowModal(activeTab) // Set modal to current active tab ("1", "2", or "3")
  }

  const handleFileUpload = (e, doc) => {
    const selectedFiles = Array.from(e.target.files)

    const previews = selectedFiles.map(file => {
      if (file.type === "application/pdf") {
        return { type: "pdf", url: URL.createObjectURL(file) }
      } else {
        return { type: "image", url: URL.createObjectURL(file) }
      }
    })

    setFiles(prev => ({
      ...prev,
      [doc]: [...(prev[doc] || []), ...selectedFiles],
    }))

    setPreview(prev => ({
      ...prev,
      [doc]: [...(prev[doc] || []), ...previews],
    }))
  }

  const openCamera = doc => {
    let input = document.createElement("input")
    input.type = "file"
    input.accept = "image/*"
    input.capture = "camera"
    input.multiple = true
    input.onchange = e => handleFileUpload(e, doc)
    input.click()
  }

  const openFileDialog = doc => {
    let input = document.createElement("input")
    input.type = "file"
    input.accept = "image/*,application/pdf"
    input.multiple = true
    input.onchange = e => handleFileUpload(e, doc)
    input.click()
  }

  const removeFile = (doc, index) => {
    setPreview(prev => ({
      ...prev,
      [doc]: prev[doc].filter((_, i) => i !== index),
    }))

    setFiles(prev => ({
      ...prev,
      [doc]: prev[doc].filter((_, i) => i !== index),
    }))
  }

  const toggleTab = tab => {
    if (activeTab !== tab) {
      setActiveTab(tab)
      setShowModal(false) // Close modal when switching tabs
    }
  }

  // Fetch initial data
  useEffect(() => {
    dispatch(getAllParties())
    dispatch(getCategories())
    dispatch(getAllContractsForLoading())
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



  // Handle update loading success
  useEffect(() => {
    if (updateSuccess) {
      setShowModal(false)
      loadingValidation.resetForm()
      dispatch(clearUpdateLoadingState())
      alert("Loading updated successfully!")
      // Refresh contracts list
      dispatch(getAllContractsForLoading())
    }
  }, [updateSuccess])

  const handleViewDetails = contract => {
    setSelectedContract(contract)
    setShowDetailsModal(true)
  }

  const handleUpdateLoading = contract => {
    setSelectedContract(contract)
    setShowSelectionModal(true)
  }

  const handleProceedToForm = () => {
    if (!selectedAction) {
      alert("Please select an action first")
      return
    }
    
    // Populate invoice options if opening modal 1 (Update New Loading)
    if (selectedAction === "1" && selectedContract) {
      const invoices = selectedContract.invoices || selectedContract.invoice_details || []
      const invoiceOpts = invoices.map(invoice => {
        const invoiceNum = invoice.invoice_no || invoice.invoice_number
        return {
          value: invoiceNum,
          label: `${invoiceNum} - ${invoice.type_of_invoice || 'N/A'} - ₹${invoice.invoiced_amount || invoice.amount || 0}`,
          invoice_id: invoice.id,
          invoice_number: invoiceNum
        }
      })
      setInvoiceOptions(invoiceOpts)
    }
    
    setShowSelectionModal(false)
    setShowModal(selectedAction)
  }

  const brokerOptions = [
    { value: "Quintal", label: "Quintal" },
    { value: "Kg", label: "Kg" },
    { value: "Ton", label: "Ton" },
  ]
  const priceOptions = [
    { value: "Quintal", label: "Quintal" },
    { value: "Kg", label: "Kg" },
    { value: "Ton", label: "Ton" },
  ]

  // Validation Schema for ContractSearchForm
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
      dispatch(searchLoadingContracts(values))
    },
  })

  // Loading Form Validation
  const loadingValidation = useFormik({
    enableReinitialize: true,

    initialValues: {
      contract_number: selectedContract?.contract_number || "",
      contract_id: selectedContract?.id || "",
      date_of_loading: "",
      truck_no: "",
      driver_name: "",
      driver_mobile_no: "",
      loaded_quantity: "",
      invoice_number: "",
      invoice_id: "",
      bilti: null,
      weight_scale_ticket: null,
      quality_report: null,
      mandi_noc: null,
      e_way_bill: null,
      insurance: null,
      other_documents: null,
    },

    validationSchema: Yup.object({
      date_of_loading: Yup.string().required("Please select loading date"),
      truck_no: Yup.string().required("Please enter truck number"),
      loaded_quantity: Yup.number()
        .required("Please enter loaded quantity")
        .positive("Quantity must be positive"),
      invoice_number: Yup.string().required("Please select an invoice"),
      driver_mobile_no: Yup.string()
        .matches(/^[0-9]{10}$/, "Mobile number must be exactly 10 digits")
        .nullable(),
    }),

    onSubmit: values => {
      // Create regular data object (not FormData since backend expects JSON with file paths)
      const loadingData = {
        contract_number: selectedContract?.contract_number,
        contract_id: parseInt(selectedContract?.id),
        invoice_number: values.invoice_number,
        invoice_id: parseInt(values.invoice_id),
        date_of_loading: values.date_of_loading,
        truck_no: values.truck_no,
        loaded_quantity: parseFloat(values.loaded_quantity),
      }
      
      // Add optional fields
      if (values.driver_name) loadingData.driver_name = values.driver_name
      if (values.driver_mobile_no) loadingData.driver_mobile_no = values.driver_mobile_no
      
      // Add file paths if files are uploaded (backend will handle actual upload)
      // For now, we'll just send placeholder paths as shown in the API spec
      // In production, you'll need to upload files first and get their paths
      if (files['Bilti'] && files['Bilti'].length > 0) {
        loadingData.bilti = `/uploads/loading/bilti_${Date.now()}.pdf`
      }
      if (files['Weight Scale Ticket'] && files['Weight Scale Ticket'].length > 0) {
        loadingData.weight_scale_ticket = `/uploads/loading/weight_ticket_${Date.now()}.jpg`
      }
      if (files['Quality Report'] && files['Quality Report'].length > 0) {
        loadingData.quality_report = `/uploads/loading/quality_${Date.now()}.pdf`
      }
      if (files['Mandi NOC'] && files['Mandi NOC'].length > 0) {
        loadingData.mandi_noc = `/uploads/loading/noc_${Date.now()}.pdf`
      }
      if (files['E-way Bill'] && files['E-way Bill'].length > 0) {
        loadingData.e_way_bill = `/uploads/loading/eway_${Date.now()}.pdf`
      }
      if (files['Insurance'] && files['Insurance'].length > 0) {
        loadingData.insurance = `/uploads/loading/insurance_${Date.now()}.pdf`
      }
      if (files['Other Documents'] && files['Other Documents'].length > 0) {
        loadingData.other_documents = `/uploads/loading/other_${Date.now()}.pdf`
      }
      
      dispatch(updateLoading(loadingData))
    },
  })

  // Validation Schema for tab forms
  const tabValidation = useFormik({
    enableReinitialize: true,

    initialValues: {
      commodity: "",
      per: "",
      broker: "",
      buyer: "",
      price: "",
      contractno: "",
      contractDeliveryStartDate: "",
      contractDeliveryendDate: "",
    },

    validationSchema: Yup.object({
      commodity: Yup.string().required("Please select commodity"),
      broker: Yup.string().required("Please select broker"),
      buyer: Yup.string().required("Please select buyer"),
      price: Yup.string().required("Please select price field"),
      contractno: Yup.string().required("Please Contract No field"),
      contractDeliveryStartDate: Yup.string().required(
        "Please Contract Delivery Start Date field"
      ),
      contractDeliveryendDate: Yup.string().required(
        "Please Contract Delivery end Date  field"
      ),
    }),

    onSubmit: values => {
      console.log("Tab Form Submitted:", values)
      setShowTable(true)
    },
  })

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb
          title={t("Loading And Unloading")}
          breadcrumbItem={t("Loading And Unloading Page")}
        />

        <Row>
          <Col>
            {/* CONTRACT SEARCH FORM */}
            <Row>
              <Col lg={12}>
                <ContractSearchForm
                  title="Search Contract for Loading :"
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
                    dispatch(clearSearchLoadingContractsState())
                  }}
                  showValidationError={true}
                />
              </Col>
            </Row>

            {/* SEARCH RESULTS TABLE */}
            {((searchResults && searchResults.length > 0) || (contracts && contracts.length > 0) || loading) && (
                  <Row className="mt-3">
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
                          ) : (searchResults && searchResults.length > 0) || (contracts && contracts.length > 0) ? (
                            <div>
                              {(searchResults && searchResults.length > 0 ? searchResults : contracts).map((contract, index) => {
                                // Extract contract details
                                const commodities = contract.commodityDetails || contract.commodity_details || []
                                const invoices = contract.invoices || contract.invoice_details || []
                                const loadings = contract.loadings || contract.loading_details || []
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
                                            <div className="avatar-sm bg-success rounded d-flex align-items-center justify-content-center me-2">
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

                                        {/* Status & Invoice/Loading Info */}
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
                                          <div className="text-muted font-size-11 mt-1">
                                            {loadings.length > 0 ? (
                                              <span>
                                                <i className="mdi mdi-truck-delivery-outline me-1"></i>
                                                {loadings.length} Loading{loadings.length > 1 ? 's' : ''}
                                              </span>
                                            ) : (
                                              <span className="text-warning">No loadings</span>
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
                                              color={invoices.length > 0 ? "success" : "secondary"}
                                              size="sm"
                                              onClick={() => invoices.length > 0 && handleUpdateLoading(contract)}
                                              title={invoices.length > 0 ? "Update Loading" : "No Invoices"}
                                              disabled={invoices.length === 0}
                                            >
                                              <i className="mdi mdi-truck-delivery"></i>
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

        {/* ACTION SELECTION MODAL */}
        <Modal 
          isOpen={showSelectionModal} 
          toggle={() => {
            setShowSelectionModal(false)
            setSelectedAction("")
          }} 
          centered
        >
          <ModalHeader toggle={() => {
            setShowSelectionModal(false)
            setSelectedAction("")
          }}>
            Select Action for Contract: {selectedContract?.contract_number}
          </ModalHeader>
          <ModalBody>
            <div className="mb-4">
              <p className="text-muted">Please select what you want to do with this contract:</p>
            </div>
            <div className="d-flex flex-column gap-3">
              <div 
                className="form-check p-3 border rounded"
                onClick={() => setSelectedAction("1")}
                style={{ cursor: 'pointer', backgroundColor: selectedAction === "1" ? '#f0f8ff' : 'transparent' }}
              >
                <Input
                  type="radio"
                  id="modalAction1"
                  name="modalAction"
                  checked={selectedAction === "1"}
                  onChange={() => setSelectedAction("1")}
                  className="form-check-input"
                />
                <Label className="form-check-label ms-2" htmlFor="modalAction1" style={{ cursor: 'pointer', fontWeight: selectedAction === "1" ? 'bold' : 'normal' }}>
                  <i className="mdi mdi-truck-plus me-2 text-primary"></i>
                  Update New Loading
                </Label>
              </div>

              <div 
                className="form-check p-3 border rounded"
                onClick={() => setSelectedAction("2")}
                style={{ cursor: 'pointer', backgroundColor: selectedAction === "2" ? '#f0f8ff' : 'transparent' }}
              >
                <Input
                  type="radio"
                  id="modalAction2"
                  name="modalAction"
                  checked={selectedAction === "2"}
                  onChange={() => setSelectedAction("2")}
                  className="form-check-input"
                />
                <Label className="form-check-label ms-2" htmlFor="modalAction2" style={{ cursor: 'pointer', fontWeight: selectedAction === "2" ? 'bold' : 'normal' }}>
                  <i className="mdi mdi-file-document-multiple me-2 text-info"></i>
                  Add Documents in a Loading
                </Label>
              </div>

              <div 
                className="form-check p-3 border rounded"
                onClick={() => setSelectedAction("3")}
                style={{ cursor: 'pointer', backgroundColor: selectedAction === "3" ? '#f0f8ff' : 'transparent' }}
              >
                <Input
                  type="radio"
                  id="modalAction3"
                  name="modalAction"
                  checked={selectedAction === "3"}
                  onChange={() => setSelectedAction("3")}
                  className="form-check-input"
                />
                <Label className="form-check-label ms-2" htmlFor="modalAction3" style={{ cursor: 'pointer', fontWeight: selectedAction === "3" ? 'bold' : 'normal' }}>
                  <i className="mdi mdi-truck-cargo-container me-2 text-warning"></i>
                  Update Change in Truck
                </Label>
              </div>
            </div>

            <div className="mt-4 text-end">
              <Button 
                color="secondary" 
                onClick={() => {
                  setShowSelectionModal(false)
                  setSelectedAction("")
                }} 
                className="me-2"
              >
                Cancel
              </Button>
              <Button color="primary" onClick={handleProceedToForm} disabled={!selectedAction}>
                <i className="mdi mdi-check me-1"></i>
                Proceed
              </Button>
            </div>
          </ModalBody>
        </Modal>

        {/* CONTRACT DETAILS MODAL */}
        <Modal isOpen={showDetailsModal} toggle={() => setShowDetailsModal(false)} size="xl">
          <ModalHeader toggle={() => setShowDetailsModal(false)} className="bg-primary text-white">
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

                {/* Loading Details Section */}
                {((selectedContract.loadings && selectedContract.loadings.length > 0) ||
                  (selectedContract.loading_details && selectedContract.loading_details.length > 0)) && (
                  <Card className="border-0 shadow-sm mb-3">
                    <CardBody className="p-4">
                      <h5 className="text-primary mb-3">
                        <i className="mdi mdi-truck-delivery-outline me-2 font-size-18"></i>
                        Loading Details
                      </h5>
                      <div className="table-responsive">
                        <Table className="table table-bordered mb-0 font-size-13">
                          <thead className="bg-light">
                            <tr>
                              <th>#</th>
                              <th>Invoice No</th>
                              <th>Date of Loading</th>
                              <th>Truck No</th>
                              <th>Driver Name</th>
                              <th>Driver Mobile</th>
                              <th>Loaded Quantity</th>
                              <th>Documents</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(selectedContract.loadings || selectedContract.loading_details || []).map((loading, idx) => (
                              <tr key={loading.id || idx}>
                                <td>{idx + 1}</td>
                                <td>{loading.invoice_number || loading.invoice_no || 'N/A'}</td>
                                <td>
                                  {loading.date_of_loading ? 
                                    new Date(loading.date_of_loading).toLocaleDateString('en-IN', { 
                                      year: 'numeric', 
                                      month: 'short', 
                                      day: 'numeric' 
                                    }) : 'N/A'}
                                </td>
                                <td><strong>{loading.truck_no || 'N/A'}</strong></td>
                                <td>{loading.driver_name || 'N/A'}</td>
                                <td>{loading.driver_mobile_no || 'N/A'}</td>
                                <td>
                                  <Badge color="success">
                                    {loading.loaded_quantity || 'N/A'}
                                  </Badge>
                                </td>
                                <td>
                                  <div className="d-flex flex-wrap gap-1">
                                    {loading.bilti && (
                                      <a 
                                        href={loading.bilti} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-outline-primary"
                                        title="Bilti"
                                      >
                                        <i className="mdi mdi-file-document"></i>
                                      </a>
                                    )}
                                    {loading.weight_scale_ticket && (
                                      <a 
                                        href={loading.weight_scale_ticket} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-outline-info"
                                        title="Weight Scale Ticket"
                                      >
                                        <i className="mdi mdi-scale-balance"></i>
                                      </a>
                                    )}
                                    {loading.quality_report && (
                                      <a 
                                        href={loading.quality_report} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-outline-success"
                                        title="Quality Report"
                                      >
                                        <i className="mdi mdi-certificate"></i>
                                      </a>
                                    )}
                                    {loading.mandi_noc && (
                                      <a 
                                        href={loading.mandi_noc} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-outline-warning"
                                        title="Mandi NOC"
                                      >
                                        <i className="mdi mdi-file-check"></i>
                                      </a>
                                    )}
                                    {loading.e_way_bill && (
                                      <a 
                                        href={loading.e_way_bill} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-outline-danger"
                                        title="E-way Bill"
                                      >
                                        <i className="mdi mdi-receipt"></i>
                                      </a>
                                    )}
                                    {loading.insurance && (
                                      <a 
                                        href={loading.insurance} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-outline-secondary"
                                        title="Insurance"
                                      >
                                        <i className="mdi mdi-shield-check"></i>
                                      </a>
                                    )}
                                    {loading.other_documents && (
                                      <a 
                                        href={loading.other_documents} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-outline-info"
                                        title="Other Documents"
                                      >
                                        <i className="mdi mdi-folder-multiple"></i>
                                      </a>
                                    )}
                                    {!loading.bilti && !loading.weight_scale_ticket && !loading.quality_report && 
                                     !loading.mandi_noc && !loading.e_way_bill && !loading.insurance && 
                                     !loading.other_documents && (
                                      <span className="text-muted font-size-12">No documents</span>
                                    )}
                                  </div>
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
                      setShowDetailsModal(false)
                    }}
                  >
                    <i className="mdi mdi-truck-delivery me-1"></i>
                    Add Loading Details
                  </Button>
                </div>
              </div>
            )}
          </ModalBody>
        </Modal>

        {/* MODAL 1: UPDATE NEW LOADING */}
        <Modal 
          isOpen={showModal === "1"} 
          toggle={() => {
            setShowModal(false)
            setSelectedAction("")
          }} 
          size="lg"
        >
          <ModalHeader toggle={() => {
            setShowModal(false)
            setSelectedAction("")
          }}>
            Update New Loading
          </ModalHeader>

          <ModalBody>
            <Form
              onSubmit={e => {
                e.preventDefault()
                loadingValidation.handleSubmit()
                return false
              }}
            >
              <Row>
                <Col lg={6}>
                  <Label>Date of Loading*</Label>
                  <Input 
                    type="date" 
                    name="date_of_loading"
                    value={loadingValidation.values.date_of_loading}
                    onChange={loadingValidation.handleChange}
                    onBlur={loadingValidation.handleBlur}
                    invalid={loadingValidation.touched.date_of_loading && loadingValidation.errors.date_of_loading ? true : false}
                  />
                  {loadingValidation.touched.date_of_loading && loadingValidation.errors.date_of_loading ? (
                    <div className="text-danger mt-1">{loadingValidation.errors.date_of_loading}</div>
                  ) : null}
                </Col>

                <Col lg={6}>
                  <Label>Truck No*</Label>
                  <Input 
                    type="text" 
                    placeholder="e.g., MH12AB1234" 
                    name="truck_no"
                    value={loadingValidation.values.truck_no}
                    onChange={loadingValidation.handleChange}
                    onBlur={loadingValidation.handleBlur}
                    invalid={loadingValidation.touched.truck_no && loadingValidation.errors.truck_no ? true : false}
                  />
                  {loadingValidation.touched.truck_no && loadingValidation.errors.truck_no ? (
                    <div className="text-danger mt-1">{loadingValidation.errors.truck_no}</div>
                  ) : null}
                </Col>
              </Row>

              <Row className="mt-3">
                <Col lg={6}>
                  <Label>Driver Name</Label>
                  <Input 
                    type="text" 
                    placeholder="Enter driver name"
                    name="driver_name"
                    value={loadingValidation.values.driver_name}
                    onChange={loadingValidation.handleChange}
                  />
                </Col>

                <Col lg={6}>
                  <Label>Driver Mobile No</Label>
                  <Input 
                    type="text" 
                    maxLength={10}
                    placeholder="10 digit mobile number"
                    name="driver_mobile_no"
                    value={loadingValidation.values.driver_mobile_no}
                    onChange={loadingValidation.handleChange}
                    onBlur={loadingValidation.handleBlur}
                    invalid={loadingValidation.touched.driver_mobile_no && loadingValidation.errors.driver_mobile_no ? true : false}
                  />
                  {loadingValidation.touched.driver_mobile_no && loadingValidation.errors.driver_mobile_no ? (
                    <div className="text-danger mt-1">{loadingValidation.errors.driver_mobile_no}</div>
                  ) : null}
                </Col>
              </Row>

              <Row className="mt-3">
                <Col lg={6}>
                  <Label>Loaded Quantity*</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    placeholder="Enter quantity"
                    name="loaded_quantity"
                    value={loadingValidation.values.loaded_quantity}
                    onChange={loadingValidation.handleChange}
                    onBlur={loadingValidation.handleBlur}
                    invalid={loadingValidation.touched.loaded_quantity && loadingValidation.errors.loaded_quantity ? true : false}
                  />
                  {loadingValidation.touched.loaded_quantity && loadingValidation.errors.loaded_quantity ? (
                    <div className="text-danger mt-1">{loadingValidation.errors.loaded_quantity}</div>
                  ) : null}
                </Col>

                <Col lg={6}>
                  <Label>Link Invoice*</Label>
                  <Select
                    options={invoiceOptions}
                    value={invoiceOptions.find(option => option.value === loadingValidation.values.invoice_number)}
                    onChange={val => {
                      loadingValidation.setFieldValue("invoice_number", val ? val.value : "")
                      loadingValidation.setFieldValue("invoice_id", val ? val.invoice_id : "")
                    }}
                    onBlur={() => loadingValidation.setFieldTouched("invoice_number", true)}
                    isClearable
                    placeholder="Select Invoice..."
                  />
                  {loadingValidation.touched.invoice_number && loadingValidation.errors.invoice_number ? (
                    <div className="text-danger mt-1">{loadingValidation.errors.invoice_number}</div>
                  ) : null}
                </Col>
              </Row>

              <hr />

              <h5>Select Documents</h5>

              {[
                "Bilti",
                "Weight Scale Ticket",
                "Quality Report",
                "Mandi NOC",
                "E-way Bill",
                "Insurance",
                "Other Documents",
              ].map((doc, index) => (
                <Row key={index} className="mt-3 align-items-center">
                  <Col lg={3}>
                    <Input type="checkbox" /> {doc}
                  </Col>

                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-warning"
                      onClick={() => openCamera(doc)}
                    >
                      Take Photo
                    </button>
                  </Col>

                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-info"
                      onClick={() => openFileDialog(doc)}
                    >
                      Browse & Upload
                    </button>
                  </Col>

                  {/* MULTIPLE PREVIEW SECTION */}
                  <Col lg={3}>
                    <div className="preview-box">
                      {preview[doc]?.map((item, i) => (
                        <div key={i} className="preview-wrapper">
                          {/* IMAGE TYPE */}
                          {item.type === "image" && (
                            <img
                              src={item.url}
                              className="doc-preview-img"
                              alt="preview"
                            />
                          )}

                          {/* PDF TYPE */}
                          {item.type === "pdf" && (
                            <a href={item.url} target="_blank" rel="noreferrer">
                              <div className="pdf-icon">PDF</div>
                            </a>
                          )}

                          {/* REMOVE BUTTON */}
                          <span
                            className="remove-btn"
                            onClick={() => removeFile(doc, i)}
                          >
                            ×
                          </span>
                        </div>
                      ))}
                    </div>
                  </Col>
                </Row>
              ))}

              <button className="btn btn-primary mt-4" type="submit" disabled={updating}>
                {updating ? (
                  <>
                    <BootstrapSpinner size="sm" className="me-2" />
                    Updating...
                  </>
                ) : (
                  "Submit"
                )}
              </button>
            </Form>
          </ModalBody>
        </Modal>

        {/* MODAL 2: ADD DOCUMENTS IN A LOADING */}
        <Modal 
          isOpen={showModal === "2"} 
          toggle={() => {
            setShowModal(false)
            setSelectedAction("")
          }} 
          size="lg"
        >
          <ModalHeader toggle={() => {
            setShowModal(false)
            setSelectedAction("")
          }}>
            Add Documents in a Loading
          </ModalHeader>

          <ModalBody>
            <Form>
              <Row>
                <Col lg={6}>
                  <Label>Truck No*</Label>
                  <Input type="text" placeholder="Alphanumeric" />
                </Col>
              </Row>

              <h5>Select Documents to be Uploaded </h5>

              {[
                "Quality Report",
                "Mandi NOC",
                "E-way Bill",
                "Insurance",
                "Other Documents",
              ].map((doc, index) => (
                <Row key={index} className="mt-3 align-items-center">
                  <Col lg={3}>
                    <Input type="checkbox" /> {doc}
                  </Col>

                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-warning"
                      onClick={() => openCamera(doc)}
                    >
                      Take Photo
                    </button>
                  </Col>

                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-info"
                      onClick={() => openFileDialog(doc)}
                    >
                      Browse & Upload
                    </button>
                  </Col>

                  {/* MULTIPLE PREVIEW SECTION */}
                  <Col lg={3}>
                    <div className="preview-box">
                      {preview[doc]?.map((item, i) => (
                        <div key={i} className="preview-wrapper">
                          {/* IMAGE TYPE */}
                          {item.type === "image" && (
                            <img
                              src={item.url}
                              className="doc-preview-img"
                              alt="preview"
                            />
                          )}

                          {/* PDF TYPE */}
                          {item.type === "pdf" && (
                            <a href={item.url} target="_blank" rel="noreferrer">
                              <div className="pdf-icon">PDF</div>
                            </a>
                          )}

                          {/* REMOVE BUTTON */}
                          <span
                            className="remove-btn"
                            onClick={() => removeFile(doc, i)}
                          >
                            ×
                          </span>
                        </div>
                      ))}
                    </div>
                  </Col>
                </Row>
              ))}

              <button className="btn btn-primary mt-4">Submit</button>
            </Form>
          </ModalBody>
        </Modal>

        {/* MODAL 3: UPDATE CHANGE IN TRUCK */}
        <Modal 
          isOpen={showModal === "3"} 
          toggle={() => {
            setShowModal(false)
            setSelectedAction("")
          }} 
          size="lg"
        >
          <ModalHeader toggle={() => {
            setShowModal(false)
            setSelectedAction("")
          }}>
            Update Change in Truck
          </ModalHeader>

          <ModalBody>
            <Form>
              <Row>
                <Col lg={6}>
                  <Label>Date of Change *</Label>
                  <Input type="date" />
                </Col>

                <Col lg={6}>
                  <Label>Place of Change *</Label>
                  <Input type="text" placeholder="Alphanumeric" />
                </Col>
              </Row>

              <Row className="mt-3">
                <Col lg={6}>
                  <Label>Old Truck No *</Label>
                  <Input type="text" maxLength={10} />
                </Col>
                <Col lg={6}>
                  <Label>Quality Shifted *</Label>
                  <Input type="text" maxLength={10} />
                </Col>
              </Row>

              <Row className="mt-3">
                <Col lg={6}>
                  <Label>New Truck No *</Label>
                  <Input type="text" maxLength={10} />
                </Col>
                <Col lg={6}>
                  <Label>New Driver Mobile No *</Label>
                  <Input type="text" maxLength={10} />
                </Col>
              </Row>

              <Row className="mt-3">
                <Col lg={6}>
                  <Label>Reason Of Change *</Label>
                  <Input type="text" maxLength={10} />
                </Col>
              </Row>

              {["Upload Bilty of new Truck"].map((doc, index) => (
                <Row key={index} className="mt-3 align-items-center">
                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-warning"
                      onClick={() => openCamera(doc)}
                    >
                      Take Photo
                    </button>
                  </Col>

                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-info"
                      onClick={() => openFileDialog(doc)}
                    >
                      Browse & Upload
                    </button>
                  </Col>

                  {/* MULTIPLE PREVIEW SECTION */}
                  <Col lg={3}>
                    <div className="preview-box">
                      {preview[doc]?.map((item, i) => (
                        <div key={i} className="preview-wrapper">
                          {/* IMAGE TYPE */}
                          {item.type === "image" && (
                            <img
                              src={item.url}
                              className="doc-preview-img"
                              alt="preview"
                            />
                          )}

                          {/* PDF TYPE */}
                          {item.type === "pdf" && (
                            <a href={item.url} target="_blank" rel="noreferrer">
                              <div className="pdf-icon">PDF</div>
                            </a>
                          )}

                          {/* REMOVE BUTTON */}
                          <span
                            className="remove-btn"
                            onClick={() => removeFile(doc, i)}
                          >
                            ×
                          </span>
                        </div>
                      ))}
                    </div>
                  </Col>
                </Row>
              ))}

              <button className="btn btn-primary mt-4">Submit</button>
            </Form>
          </ModalBody>
        </Modal>


      </Container>
    </div>
  )
}

export default Loading