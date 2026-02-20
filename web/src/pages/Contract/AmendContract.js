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
  InputGroup,
  Button,
  Badge,
  Spinner as BootstrapSpinner,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import Select from "react-select"

import { useFormik } from "formik"
import * as Yup from "yup"

// Redux actions
import {
  searchAmendContracts,
  searchAmendContractsSuccessful,
  clearSearchAmendContractsState,
} from "store/Contract/amendContract/actions"
import {
  getAllParties,
  getCategories,
  getAllContracts,
} from "store/actions"

const AmendContract = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  // Redux state
  const { contracts: searchResults, loading, error, success } = useSelector(
    state => state.AmendContract
  )
  const { parties } = useSelector(state => state.AllParties)
  const { categories } = useSelector(state => state.QualityRebate)
  const { contracts } = useSelector(state => state.AllContracts)

  const [showTable, setShowTable] = useState(false)
  const [commodityOptions, setCommodityOptions] = useState([])
  const [sellerOptions, setSellerOptions] = useState([])
  const [buyerOptions, setBuyerOptions] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [selectedContract, setSelectedContract] = useState(null)
  const [showAmendModal, setShowAmendModal] = useState(false)

  // Fetch initial data
  useEffect(() => {
    const authUser = JSON.parse(localStorage.getItem("authUser") || "{}")
    dispatch(getAllParties())
    dispatch(getAllContracts())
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
        dispatch(searchAmendContractsSuccessful(activeContracts))
        setShowTable(true)
      }
    }
  }, [contracts, success, dispatch])

  // Clean up on unmount
  useEffect(() => {
    return () => {
      dispatch(clearSearchAmendContractsState())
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

  // Update commodity options
  useEffect(() => {
    if (categories && categories.length > 0) {
      const options = categories.map(category => ({
        value: category.category_name,
        label: category.category_name
      }))
      setCommodityOptions(options)
    }
  }, [categories])

  // Search form validation
  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      commodity: "",
      seller: "",
      buyer: "",
      price: "",
      contractno: "",
      contractDeliveryStartDate: "",
      contractDeliveryendDate: "",
    },

    validationSchema: Yup.object().test(
      'at-least-one',
      null,
      (obj) => {
        const hasAtLeastOne = 
          obj.commodity || 
          obj.seller || 
          obj.buyer || 
          obj.contractno ||
          obj.price ||
          obj.contractDeliveryStartDate ||
          obj.contractDeliveryendDate
        return hasAtLeastOne || new Yup.ValidationError(
          'Please fill at least one field to search for contracts',
          null,
          'at-least-one'
        )
      }
    ),

    onSubmit: values => {
      const searchParams = {}
      if (values.seller) searchParams.seller_name = values.seller
      if (values.buyer) searchParams.buyer_name = values.buyer
      if (values.commodity) searchParams.commodity_name = values.commodity
      if (values.contractno) searchParams.contract_number = values.contractno
      if (values.price) searchParams.price = values.price
      if (values.contractDeliveryStartDate) searchParams.delivery_period_from = values.contractDeliveryStartDate
      if (values.contractDeliveryendDate) searchParams.delivery_period_to = values.contractDeliveryendDate
      
      dispatch(searchAmendContracts(searchParams))
      setShowTable(true)
    },
  })

  // Amend form validation - only commodity, quantity, and price fields
  const amendValidation = useFormik({
    enableReinitialize: true,
    
    initialValues: {
      commodity: (selectedContract?.commodityDetails?.[0]?.commodity_name || selectedContract?.commodity_details?.[0]?.commodity_name) || "",
      quantity: (selectedContract?.commodityDetails?.[0]?.quantity || selectedContract?.commodity_details?.[0]?.quantity) || "",
      quantityUnit: (selectedContract?.commodityDetails?.[0]?.quantity_unit || selectedContract?.commodity_details?.[0]?.quantity_unit) || "",
      price: (selectedContract?.commodityDetails?.[0]?.price || selectedContract?.commodity_details?.[0]?.price) || "",
      priceUnit: (selectedContract?.commodityDetails?.[0]?.price_unit || selectedContract?.commodity_details?.[0]?.price_unit) || "",
      remarks: "",
    },

    validationSchema: Yup.object({
      commodity: Yup.string().required("Please select commodity"),
      quantity: Yup.number()
        .required("Please enter quantity")
        .positive("Quantity must be positive"),
      quantityUnit: Yup.string().required("Please select quantity unit"),
      price: Yup.number()
        .required("Please enter price")
        .positive("Price must be positive"),
      priceUnit: Yup.string().required("Please select price unit"),
      remarks: Yup.string(),
    }),

    onSubmit: values => {
      console.log("Amend Contract Submitted:", values)
      // TODO: Add API call to submit amendment
      setShowAmendModal(false)
      amendValidation.resetForm()
    },
  })

  const handleSelect = contract => {
    setSelectedContract(contract)
    setShowModal(true)
  }

  const handleAmend = contract => {
    setSelectedContract(contract)
    setShowAmendModal(true)
  }

  const quantityUnitOptions = [
    { value: "MT", label: "MT (Metric Ton)" },
    { value: "KG", label: "KG (Kilogram)" },
    { value: "Quintal", label: "Quintal" },
    { value: "Ton", label: "Ton" },
  ]

  const priceUnitOptions = [
    { value: "MT", label: "Per MT" },
    { value: "KG", label: "Per KG" },
    { value: "Quintal", label: "Per Quintal" },
    { value: "Ton", label: "Per Ton" },
  ]

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumb
            title={t("Contract")}
            breadcrumbItem={t("Amend Contract Page")}
          />
          <Row>
            <Col>
              <Row>
                <Col lg={12}>
                  <Card>
                    <CardBody>
                      <ContractSearchForm
                        title="Search Contract for Amendment:"
                        validation={validation}
                        sellerOptions={sellerOptions}
                        buyerOptions={buyerOptions}
                        commodityOptions={commodityOptions}
                        onClear={() => {
                          validation.resetForm({
                            values: {
                              commodity: "",
                              seller: "",
                              buyer: "",
                              price: "",
                              contractno: "",
                              contractDeliveryStartDate: "",
                              contractDeliveryendDate: "",
                            },
                            touched: {},
                            errors: {},
                          })
                          dispatch(getAllContracts())
                        }}
                        showValidationError={true}
                      />
                    </CardBody>
                  </Card>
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
                              const commodities = contract.commodityDetails || contract.commodity_details || []
                              const commodityNames = commodities.map(c => c.commodity_name).join(', ')
                              const totalQuantity = commodities.reduce((sum, c) => sum + (parseFloat(c.quantity) || 0), 0)
                              const quantityUnit = commodities[0]?.quantity_unit || ''
                              const avgPrice = commodities.length > 0 
                                ? (commodities.reduce((sum, c) => sum + (parseFloat(c.price) || 0), 0) / commodities.length).toFixed(2)
                                : 'N/A'
                              const priceUnit = commodities[0]?.price_unit || ''
                              
                              const formatDate = (dateStr) => {
                                if (!dateStr) return 'N/A'
                                const date = new Date(dateStr)
                                return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
                              }
                              
                              return (
                                <Card key={contract.id || index} className="mb-3 border shadow-sm">
                                  <CardBody className="p-3">
                                    <Row className="align-items-center">
                                      {/* Contract Number */}
                                      <Col xs={12} md={2} className="mb-2 mb-md-0">
                                        <div className="d-flex align-items-center">
                                          <div className="me-2">
                                            <i className="bx bx-file text-warning font-size-24"></i>
                                          </div>
                                          <div>
                                            <h5 className="font-size-14 mb-0">{contract.contract_number || 'N/A'}</h5>
                                            <p className="text-muted mb-0 font-size-11">
                                              {formatDate(contract.createdAt)}
                                            </p>
                                          </div>
                                        </div>
                                      </Col>

                                      {/* Seller & Buyer */}
                                      <Col xs={12} md={2} className="mb-2 mb-md-0">
                                        <p className="text-muted mb-1 font-size-11">Seller / Buyer</p>
                                        <h5 className="font-size-13 mb-0">{contract.seller_name || 'N/A'}</h5>
                                        <p className="text-muted mb-0 font-size-12">{contract.buyer_name || 'N/A'}</p>
                                      </Col>

                                      {/* Commodity */}
                                      <Col xs={12} md={2} className="mb-2 mb-md-0">
                                        <p className="text-muted mb-1 font-size-11">Commodity</p>
                                        <div className="d-flex align-items-center">
                                          <h5 className="font-size-13 mb-0">
                                            {commodityNames || 'N/A'}
                                          </h5>
                                          {commodities.length > 1 && (
                                            <span className="badge bg-info ms-1 font-size-10">{commodities.length}</span>
                                          )}
                                        </div>
                                        <p className="text-muted mb-0 font-size-11">
                                          {totalQuantity > 0 ? `${totalQuantity} ${quantityUnit}` : ''}
                                        </p>
                                      </Col>

                                      {/* Price */}
                                      <Col xs={6} md={1} className="mb-2 mb-md-0">
                                        <p className="text-muted mb-1 font-size-11">Price</p>
                                        <h5 className="font-size-13 mb-0">
                                          ₹{avgPrice}{priceUnit && commodities.length === 1 ? `/${priceUnit}` : ''}
                                        </h5>
                                      </Col>

                                      {/* Delivery Period */}
                                      <Col xs={6} md={2} className="mb-2 mb-md-0">
                                        <p className="text-muted mb-1 font-size-11">Delivery Period</p>
                                        <p className="font-size-12 mb-0">
                                          {formatDate(contract.delivery_period_from)} to {formatDate(contract.delivery_period_to)}
                                        </p>
                                      </Col>

                                      {/* Status */}
                                      <Col xs={6} md={1} className="mb-2 mb-md-0">
                                        <p className="text-muted mb-1 font-size-11">Status</p>
                                        <span className={`badge font-size-11 ${
                                          contract.status === 'active' ? 'bg-success' :
                                          contract.status === 'pending' ? 'bg-warning' :
                                          'bg-secondary'
                                        }`}>
                                          {contract.status || 'N/A'}
                                        </span>
                                      </Col>

                                      {/* Actions */}
                                      <Col xs={12} md={2} className="text-md-end">
                                        <div className="d-flex flex-wrap gap-1 justify-content-end">
                                          <Button
                                            color="info"
                                            size="sm"
                                            onClick={() => handleSelect(contract)}
                                            title="View Details"
                                          >
                                            <i className="mdi mdi-eye me-1"></i>
                                            View
                                          </Button>
                                          <Button
                                            color="warning"
                                            size="sm"
                                            onClick={() => handleAmend(contract)}
                                            title="Amend Contract"
                                          >
                                            <i className="mdi mdi-pencil me-1"></i>
                                            Amend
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
                          <div className="alert alert-info">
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

          {/* Contract Details Modal */}
          <Modal
            isOpen={showModal}
            toggle={() => setShowModal(!showModal)}
            size="xl"
            backdrop="static"
          >
            <ModalHeader toggle={() => setShowModal(!showModal)} className="bg-warning text-white">
              <i className="bx bx-file me-2"></i>
              Contract Details
            </ModalHeader>
            <ModalBody className="p-4">
              {selectedContract && (
                <div>
                  {/* Header Card */}
                  <Card className="border-0 shadow-sm mb-4">
                    <CardBody className="bg-soft-warning">
                      <Row className="align-items-center">
                        <Col md={8}>
                          <div className="d-flex align-items-center">
                            <div className="me-3">
                              <i className="bx bx-file text-warning font-size-48"></i>
                            </div>
                            <div>
                              <h4 className="mb-1 text-warning">{selectedContract.contract_number}</h4>
                              <p className="text-muted mb-0">
                                <i className="mdi mdi-calendar me-1"></i>
                                Created: {selectedContract.createdAt ? new Date(selectedContract.createdAt).toLocaleDateString() : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </Col>
                        <Col md={4} className="text-end">
                          <Badge 
                            color={selectedContract.status === 'active' ? 'success' : selectedContract.status === 'pending' ? 'warning' : 'secondary'}
                            className="text-capitalize px-3 py-2 font-size-14"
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
                      <h5 className="text-warning mb-3">
                        <i className="mdi mdi-information-outline me-2"></i>
                        Contract Information
                      </h5>
                      <Row>
                        <Col md={6}>
                          <div className="mb-3">
                            <p className="text-muted mb-1 font-size-12">Contract Number</p>
                            <p className="mb-0 font-weight-medium">{selectedContract.contract_number || 'N/A'}</p>
                          </div>
                          <div className="mb-3">
                            <p className="text-muted mb-1 font-size-12">Broker For</p>
                            <Badge color="info" className="font-size-12">{selectedContract.broker_for || 'N/A'}</Badge>
                          </div>
                          <div className="mb-3">
                            <p className="text-muted mb-1 font-size-12">Incoterm</p>
                            <p className="mb-0 font-weight-medium">{selectedContract.incoterm || 'N/A'}</p>
                          </div>
                          <div className="mb-3">
                            <p className="text-muted mb-1 font-size-12">Origin</p>
                            <p className="mb-0 font-weight-medium">{selectedContract.origin || 'N/A'}</p>
                          </div>
                          <div className="mb-3">
                            <p className="text-muted mb-1 font-size-12">Destination</p>
                            <p className="mb-0 font-weight-medium">{selectedContract.destination || 'N/A'}</p>
                          </div>
                        </Col>
                        <Col md={6}>
                          <div className="mb-3">
                            <p className="text-muted mb-1 font-size-12">Transportation By</p>
                            <p className="mb-0 font-weight-medium text-capitalize">{selectedContract.transportation_by || 'N/A'}</p>
                          </div>
                          <div className="mb-3">
                            <p className="text-muted mb-1 font-size-12">Delivery Period</p>
                            <p className="mb-0 font-weight-medium">
                              {selectedContract.delivery_period_from ? new Date(selectedContract.delivery_period_from).toLocaleDateString('en-IN') : 'N/A'} to{' '}
                              {selectedContract.delivery_period_to ? new Date(selectedContract.delivery_period_to).toLocaleDateString('en-IN') : 'N/A'}
                            </p>
                          </div>
                          <div className="mb-3">
                            <p className="text-muted mb-1 font-size-12">Delivery Basis</p>
                            <p className="mb-0 font-weight-medium">{selectedContract.delivery_basis || 'N/A'}</p>
                          </div>
                          <div className="mb-3">
                            <p className="text-muted mb-1 font-size-12">Payment Term</p>
                            <p className="mb-0 font-weight-medium">{selectedContract.payment_term || 'N/A'}</p>
                          </div>
                          <div className="mb-3">
                            <p className="text-muted mb-1 font-size-12">Free Time</p>
                            <p className="mb-0 font-weight-medium">{selectedContract.free_time || 'N/A'} {selectedContract.free_time_unit || ''}</p>
                          </div>
                          <div className="mb-3">
                            <p className="text-muted mb-1 font-size-12">Demurrage</p>
                            <p className="mb-0 font-weight-medium">₹{selectedContract.demurrage || 'N/A'} per {selectedContract.demurrage_unit || ''}</p>
                          </div>
                        </Col>
                      </Row>
                    </CardBody>
                  </Card>

                  {/* Parties Information */}
                  <Card className="border-0 shadow-sm mb-3">
                    <CardBody>
                      <h5 className="text-warning mb-3">
                        <i className="mdi mdi-account-multiple-outline me-2"></i>
                        Parties Information
                      </h5>
                      <Row>
                        <Col md={6} className="border-end">
                          <h6 className="text-success mb-3">
                            <i className="mdi mdi-account-arrow-right me-1"></i>
                            Seller Details
                          </h6>
                          <div className="mb-2">
                            <p className="text-muted mb-1 font-size-12">Seller Name</p>
                            <p className="mb-0 font-weight-medium">{selectedContract.seller_name || 'N/A'}</p>
                          </div>
                          <div className="mb-2">
                            <p className="text-muted mb-1 font-size-12">Representative</p>
                            <p className="mb-0">{selectedContract.seller_representative_name || 'N/A'}</p>
                          </div>
                          {selectedContract.seller_broker_name && (
                            <div className="mb-2">
                              <p className="text-muted mb-1 font-size-12">Broker</p>
                              <p className="mb-0">{selectedContract.seller_broker_name}</p>
                            </div>
                          )}
                        </Col>
                        <Col md={6}>
                          <h6 className="text-info mb-3">
                            <i className="mdi mdi-account-arrow-left me-1"></i>
                            Buyer Details
                          </h6>
                          <div className="mb-2">
                            <p className="text-muted mb-1 font-size-12">Buyer Name</p>
                            <p className="mb-0 font-weight-medium">{selectedContract.buyer_name || 'N/A'}</p>
                          </div>
                          <div className="mb-2">
                            <p className="text-muted mb-1 font-size-12">Representative</p>
                            <p className="mb-0">{selectedContract.buyer_representative_name || 'N/A'}</p>
                          </div>
                          {selectedContract.buyer_broker_name && (
                            <div className="mb-2">
                              <p className="text-muted mb-1 font-size-12">Broker</p>
                              <p className="mb-0">{selectedContract.buyer_broker_name}</p>
                            </div>
                          )}
                        </Col>
                      </Row>
                    </CardBody>
                  </Card>

                  {/* Commodity Details */}
                  {selectedContract.commodityDetails && selectedContract.commodityDetails.length > 0 && (
                    <Card className="border-0 shadow-sm mb-3">
                      <CardBody>
                        <h5 className="text-warning mb-3">
                          <i className="mdi mdi-package-variant me-2"></i>
                          Commodity Details ({selectedContract.commodityDetails.length})
                        </h5>
                        <div className="table-responsive">
                          <Table className="table table-bordered mb-0">
                            <thead className="bg-light">
                              <tr>
                                <th className="font-size-12">#</th>
                                <th className="font-size-12">Commodity</th>
                                <th className="font-size-12">Subcategory</th>
                                <th className="font-size-12">Variety</th>
                                <th className="font-size-12">Quantity</th>
                                <th className="font-size-12">Price</th>
                                <th className="font-size-12">Quality Type</th>
                              </tr>
                            </thead>
                            <tbody>
                              {selectedContract.commodityDetails.map((commodity, idx) => (
                                <tr key={commodity.id || idx}>
                                  <td className="font-size-13">{idx + 1}</td>
                                  <td className="font-size-13">{commodity.commodity_name || 'N/A'}</td>
                                  <td className="font-size-13">{commodity.commodity_subcategory_name || 'N/A'}</td>
                                  <td className="font-size-13">{commodity.commodity_variety_name || 'N/A'}</td>
                                  <td className="font-size-13">
                                    {commodity.quantity || 'N/A'} {commodity.quantity_unit || ''}
                                    {commodity.quantity_tolerance && (
                                      <span className="text-muted"> (±{commodity.quantity_tolerance}%)</span>
                                    )}
                                  </td>
                                  <td className="font-size-13">₹{commodity.price || 'N/A'}/{commodity.price_unit || ''}</td>
                                  <td className="font-size-13">
                                    {commodity.quality_rebate_schedule_type === 'QualityAndRebateScheduleList' && commodity.quality_rebate_schedule_name ? (
                                      <Badge color="primary" className="font-size-11">{commodity.quality_rebate_schedule_name}</Badge>
                                    ) : commodity.quality_rebate_schedule_type === 'manual' && commodity.file_path ? (
                                      <Badge color="info" className="font-size-11">Manual</Badge>
                                    ) : (
                                      <Badge color="secondary" className="font-size-11">{commodity.quality_rebate_schedule_type || 'N/A'}</Badge>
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

                  {/* Other Terms */}
                  {selectedContract.others_terms && (
                    <Card className="border-0 shadow-sm mb-3">
                      <CardBody>
                        <h5 className="text-warning mb-3">
                          <i className="mdi mdi-text-box-outline me-2"></i>
                          Other Terms & Conditions
                        </h5>
                        <p className="mb-0">{selectedContract.others_terms}</p>
                      </CardBody>
                    </Card>
                  )}

                  {/* Action Button */}
                  <Card className="border-0 shadow-sm bg-soft-warning">
                    <CardBody>
                      <div className="text-end">
                        <Button
                          color="warning"
                          size="lg"
                          onClick={() => {
                            setShowModal(false)
                            handleAmend(selectedContract)
                          }}
                        >
                          <i className="mdi mdi-pencil me-2"></i>
                          Proceed to Amend Contract
                        </Button>
                      </div>
                    </CardBody>
                  </Card>
                </div>
              )}
            </ModalBody>
          </Modal>

          {/* Amend Contract Modal */}
          <Modal
            isOpen={showAmendModal}
            toggle={() => {
              setShowAmendModal(!showAmendModal)
              amendValidation.resetForm()
            }}
            size="lg"
          >
            <ModalHeader toggle={() => {
              setShowAmendModal(!showAmendModal)
              amendValidation.resetForm()
            }}>
              Amend Contract - {selectedContract?.contract_number}
            </ModalHeader>
            <ModalBody>
              <Form
                onSubmit={e => {
                  e.preventDefault()
                  amendValidation.handleSubmit()
                  return false
                }}
              >
                <Row>
                  <Col lg={12}>
                    <div className="alert alert-info">
                      <i className="mdi mdi-information me-2"></i>
                      You can only amend commodity, quantity, and price related fields.
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col lg={6}>
                    <div className="form-group mb-4">
                      <Label>
                        Commodity <span className="text-danger">*</span> :
                      </Label>
                      <Select
                        options={commodityOptions}
                        className="blue-select"
                        classNamePrefix="react-select"
                        menuPortalTarget={document.body}
                        styles={{
                          menuPortal: base => ({ ...base, zIndex: 9999 }),
                          menu: provided => ({
                            ...provided,
                            zIndex: 9999,
                            backgroundColor: '#fff',
                          }),
                        }}
                        value={amendValidation.values.commodity ? commodityOptions.find(
                          option => option.value === amendValidation.values.commodity
                        ) : null}
                        onChange={val =>
                          amendValidation.setFieldValue("commodity", val ? val.value : "")
                        }
                      />
                      {amendValidation.touched.commodity &&
                      amendValidation.errors.commodity ? (
                        <div className="text-danger mt-1">
                          {amendValidation.errors.commodity}
                        </div>
                      ) : null}
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col lg={6}>
                    <div className="form-group mb-4">
                      <Label>
                        Quantity <span className="text-danger">*</span> :
                      </Label>
                      <InputGroup className="blue-input-group">
                        <Input
                          type="number"
                          name="quantity"
                          placeholder="Enter quantity"
                          className="form-control blue-input"
                          value={amendValidation.values.quantity}
                          onChange={amendValidation.handleChange}
                          onBlur={amendValidation.handleBlur}
                        />
                      </InputGroup>
                      {amendValidation.touched.quantity &&
                      amendValidation.errors.quantity ? (
                        <div className="text-danger mt-1">
                          {amendValidation.errors.quantity}
                        </div>
                      ) : null}
                    </div>
                  </Col>
                  <Col lg={6}>
                    <div className="form-group mb-4">
                      <Label>
                        Quantity Unit <span className="text-danger">*</span> :
                      </Label>
                      <Select
                        options={quantityUnitOptions}
                        className="blue-select"
                        classNamePrefix="react-select"
                        menuPortalTarget={document.body}
                        styles={{
                          menuPortal: base => ({ ...base, zIndex: 9999 }),
                          menu: provided => ({
                            ...provided,
                            zIndex: 9999,
                            backgroundColor: '#fff',
                          }),
                        }}
                        value={amendValidation.values.quantityUnit ? quantityUnitOptions.find(
                          option => option.value === amendValidation.values.quantityUnit
                        ) : null}
                        onChange={val =>
                          amendValidation.setFieldValue("quantityUnit", val ? val.value : "")
                        }
                      />
                      {amendValidation.touched.quantityUnit &&
                      amendValidation.errors.quantityUnit ? (
                        <div className="text-danger mt-1">
                          {amendValidation.errors.quantityUnit}
                        </div>
                      ) : null}
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col lg={6}>
                    <div className="form-group mb-4">
                      <Label>
                        Price <span className="text-danger">*</span> :
                      </Label>
                      <InputGroup className="blue-input-group">
                        <Input
                          type="number"
                          name="price"
                          placeholder="Enter price"
                          className="form-control blue-input"
                          value={amendValidation.values.price}
                          onChange={amendValidation.handleChange}
                          onBlur={amendValidation.handleBlur}
                        />
                      </InputGroup>
                      {amendValidation.touched.price &&
                      amendValidation.errors.price ? (
                        <div className="text-danger mt-1">
                          {amendValidation.errors.price}
                        </div>
                      ) : null}
                    </div>
                  </Col>
                  <Col lg={6}>
                    <div className="form-group mb-4">
                      <Label>
                        Price Unit <span className="text-danger">*</span> :
                      </Label>
                      <Select
                        options={priceUnitOptions}
                        className="blue-select"
                        classNamePrefix="react-select"
                        menuPortalTarget={document.body}
                        styles={{
                          menuPortal: base => ({ ...base, zIndex: 9999 }),
                          menu: provided => ({
                            ...provided,
                            zIndex: 9999,
                            backgroundColor: '#fff',
                          }),
                        }}
                        value={amendValidation.values.priceUnit ? priceUnitOptions.find(
                          option => option.value === amendValidation.values.priceUnit
                        ) : null}
                        onChange={val =>
                          amendValidation.setFieldValue("priceUnit", val ? val.value : "")
                        }
                      />
                      {amendValidation.touched.priceUnit &&
                      amendValidation.errors.priceUnit ? (
                        <div className="text-danger mt-1">
                          {amendValidation.errors.priceUnit}
                        </div>
                      ) : null}
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col lg={12}>
                    <div className="form-group mb-4">
                      <Label>Remarks :</Label>
                      <Input
                        type="textarea"
                        name="remarks"
                        placeholder="Enter any remarks for this amendment"
                        className="form-control blue-input"
                        rows="3"
                        value={amendValidation.values.remarks}
                        onChange={amendValidation.handleChange}
                      />
                    </div>
                  </Col>
                </Row>

                <div className="mt-4">
                  <button className="btn btn-primary" type="submit">
                    <i className="mdi mdi-check me-1"></i>
                    Submit Amendment
                  </button>
                  <button
                    className="btn btn-secondary ms-2"
                    type="button"
                    onClick={() => {
                      setShowAmendModal(false)
                      amendValidation.resetForm()
                    }}
                  >
                    <i className="mdi mdi-close me-1"></i>
                    Cancel
                  </button>
                </div>
              </Form>
            </ModalBody>
          </Modal>
        </Container>
      </div>
    </React.Fragment>
  )
}

export default AmendContract
