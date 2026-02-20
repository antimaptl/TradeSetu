import Breadcrumb from "components/Common/Breadcrumb"
import React, { useState, useEffect } from "react"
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
  Collapse,
  Button,
  InputGroup,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import { Link } from "react-router-dom"
import SimpleBar from "simplebar-react"
import classnames from "classnames"
import Select from "react-select"
import withRouter from "components/Common/withRouter"

import { useFormik } from "formik"
import * as Yup from "yup"
import { useDispatch, useSelector } from "react-redux"

// Import actions
import {
  getAllParties,
  getAllEntities,
  createNewContract,
  clearCreateContractState,
  getUsersByEntityIds,
  getCategories,
  getSubcategories,
  getVarieties,
  getAllQualityRebateSchedules,
} from "../../store/actions"

const CreateNewContract = (props) => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  const [activeTab, setActiveTab] = useState("")
  
  // State for dynamic options
  const [partyOptions, setPartyOptions] = useState([])
  const [entityOptions, setEntityOptions] = useState([])
  const [commodityOptions, setCommodityOptions] = useState([])
  const [subcategoryOptions, setSubcategoryOptions] = useState([])
  const [jinsOptions, setJinsOptions] = useState([])
  const [mainFormSubcategoryOptions, setMainFormSubcategoryOptions] = useState([])
  const [mainFormJinsOptions, setMainFormJinsOptions] = useState([])
  const [lastUpdatedItemId, setLastUpdatedItemId] = useState(null) // Track which item triggered the options fetch
  const [sellerOptions, setSellerOptions] = useState([])
  const [buyerOptions, setBuyerOptions] = useState([])
  const [sellerRepOptions, setSellerRepOptions] = useState([])
  const [buyerRepOptions, setBuyerRepOptions] = useState([])
  const [sellerBrokerOptions, setSellerBrokerOptions] = useState([])
  const [buyerBrokerOptions, setBuyerBrokerOptions] = useState([])
  const [sellerBrokerRepOptions, setSellerBrokerRepOptions] = useState([])
  const [buyerBrokerRepOptions, setBuyerBrokerRepOptions] = useState([])
  const [isSellerBrokerDisabled, setIsSellerBrokerDisabled] = useState(false)
  const [isBuyerBrokerDisabled, setIsBuyerBrokerDisabled] = useState(false)
  const [isSellerDisabled, setIsSellerDisabled] = useState(false)
  const [isBuyerDisabled, setIsBuyerDisabled] = useState(false)
  const [isSellerBrokerRepDisabled, setIsSellerBrokerRepDisabled] = useState(false)
  const [isBuyerBrokerRepDisabled, setIsBuyerBrokerRepDisabled] = useState(false)
  const [isSellerRepDisabled, setIsSellerRepDisabled] = useState(false)
  const [isBuyerRepDisabled, setIsBuyerRepDisabled] = useState(false)
  const [qualityRebateScheduleOptions, setQualityRebateScheduleOptions] = useState([])
  const [uploadedSpecFile, setUploadedSpecFile] = useState(null)
  const [deliveryPeriodDays, setDeliveryPeriodDays] = useState(7)
  const [filteredIncotermOptions, setFilteredIncotermOptions] = useState([
    { value: "Ex-Work", label: "Ex-Work" },
    { value: "FOR", label: "FOR" },
  ])
  
  // State for multiple commodity items
  const [commodityItems, setCommodityItems] = useState([{
    id: Date.now(),
    commodity: "",
    subcategory: "",
    jins: "",
    specificationrebateschedule: "",
    quality_rebate_schedule_id: "",
    spec_file_path: "",
    uploadedFile: null,
    quantity: "",
    quantity_unit: "",
    quantity_tolerance: "",
    price: "",
    priceper: "",
    subcategoryOptions: [],
    varietyOptions: []
  }])
  
  // Track which item is currently being edited for subcategory/variety updates
  const [currentEditingItemId, setCurrentEditingItemId] = useState(null)
  
  // Preview modal state
  const [showPreview, setShowPreview] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  // Get authUser from localStorage
  const authUser = JSON.parse(localStorage.getItem("authUser") || "{}")
  
  // Redux state
  const { parties } = useSelector(state => state.AllParties)
  const { entities } = useSelector(state => state.AllEntities)
  const { categories, subcategories, varieties } = useSelector(state => state.QualityRebate)
  const { schedules } = useSelector(state => state.AllQualityRebateSchedules)
  const { 
    sellerRepresentatives, 
    buyerRepresentatives, 
    sellerBrokerRepresentatives, 
    buyerBrokerRepresentatives,
    contract,
    loading,
    error
  } = useSelector(state => state.CreateNewContract)

  const toggleTab = tab => {
    if (activeTab !== tab) {
      setActiveTab(tab)
      // Reset all touched fields and form values when switching tabs
      validation.resetForm()
      // Explicitly reset addEntity field
      validation.setFieldValue("addEntity", "")
      // Clear all dropdown options
      setSellerOptions([])
      setBuyerOptions([])
      setSellerRepOptions([])
      setBuyerRepOptions([])
      setSellerBrokerOptions([])
      setBuyerBrokerOptions([])
      setSellerBrokerRepOptions([])
      setBuyerBrokerRepOptions([])
      setIsSellerBrokerDisabled(false)
      setIsBuyerBrokerDisabled(false)
      setIsSellerDisabled(false)
      setIsBuyerDisabled(false)
      setIsSellerBrokerRepDisabled(false)
      setIsBuyerBrokerRepDisabled(false)
      setIsSellerRepDisabled(false)
      setIsBuyerRepDisabled(false)
      // Clear Redux state for representatives to prevent cross-tab pollution
      dispatch({ type: 'GET_USERS_BY_ENTITY_IDS_SUCCESSFUL', payload: { users: [], fieldType: 'sellerRepresentatives' } })
      dispatch({ type: 'GET_USERS_BY_ENTITY_IDS_SUCCESSFUL', payload: { users: [], fieldType: 'buyerRepresentatives' } })
      dispatch({ type: 'GET_USERS_BY_ENTITY_IDS_SUCCESSFUL', payload: { users: [], fieldType: 'sellerBrokerRepresentatives' } })
      dispatch({ type: 'GET_USERS_BY_ENTITY_IDS_SUCCESSFUL', payload: { users: [], fieldType: 'buyerBrokerRepresentatives' } })
      // All tabs now start from accordion 1 (Add Entity)
      setAccordionTab(1)
    }
  }

  // Fetch initial data
  useEffect(() => {
    // Clear any previous contract creation state
    dispatch(clearCreateContractState())
    
    dispatch(getAllParties())
    dispatch(getAllEntities())
    dispatch(getAllQualityRebateSchedules())
    if (authUser.company_id) {
      dispatch(getCategories(authUser.company_id))
    }
  }, [dispatch])

  // Handle contract creation success/error
  useEffect(() => {
    if (contract && !loading && !error) {
      // Success handling
      alert("Contract created successfully!")
      setShowPreview(false)
      setAcceptedTerms(false)
      // Navigate to contracts list page
      if (props.router && props.router.navigate) {
        props.router.navigate('/contracts')
      }
    }
    if (error && !loading) {
      // Error handling
      alert(`Error creating contract: ${error}`)
    }
  }, [contract, loading, error])

  // Reset modal and form state when component unmounts
  useEffect(() => {
    return () => {
      setShowPreview(false)
      setAcceptedTerms(false)
    }
  }, [])

  // Update party options
  useEffect(() => {
    if (parties && parties.length > 0) {
      console.log('Parties loaded:', parties)
      const options = parties.map(party => ({
        value: party.entity_id,
        label: party.party_name
      }))
      setPartyOptions(options)
      console.log('Party options set:', options)
    }
  }, [parties])

  // Update entity options (filtered by company_id)
  useEffect(() => {
    if (entities && entities.length > 0 && authUser.company_id) {
      console.log('Entities loaded:', entities)
      console.log('Auth user company_id:', authUser.company_id)
      const options = entities
        .filter(entity => entity.company_id === authUser.company_id)
        .map(entity => ({
          value: entity.id,
          label: entity.entity_name
        }))
      setEntityOptions(options)
      console.log('Entity options set:', options)
    }
  }, [entities, authUser.company_id])

  // Update commodity options from categories
  useEffect(() => {
    if (categories && categories.length > 0) {
      const commodityOpts = categories.map(category => ({
        value: category.id,
        label: category.category_name || category.commodity_name
      }))
      setCommodityOptions(commodityOpts)
    } else {
      setCommodityOptions([])
    }
  }, [categories])

  // Update subcategory options from Redux
  useEffect(() => {
    console.log('Subcategories updated:', subcategories?.length, 'for item:', lastUpdatedItemId)
    if (subcategories && subcategories.length > 0) {
      const subcategoryOpts = subcategories.map(subcategory => ({
        value: subcategory.id,
        label: subcategory.subcategory_name
      }))
      setSubcategoryOptions(subcategoryOpts)
      
      // Save to main form options ONLY if not already saved (first load for main commodity)
      if (validation.values.commodity && mainFormSubcategoryOptions.length === 0) {
        setMainFormSubcategoryOptions(subcategoryOpts)
      }
      
      // Only update the specific item that triggered the fetch (tracked by lastUpdatedItemId)
      if (lastUpdatedItemId) {
        setCommodityItems(prev => {
          const updated = prev.map(item => 
            item.id === lastUpdatedItemId
              ? { ...item, subcategoryOptions: subcategoryOpts }
              : item
          )
          console.log('Updated specific item with subcategories:', lastUpdatedItemId, updated)
          return updated
        })
      }
    } else {
      setSubcategoryOptions([])
    }
  }, [subcategories, lastUpdatedItemId])

  // Update variety options from Redux
  useEffect(() => {
    console.log('Varieties updated:', varieties?.length, 'for item:', lastUpdatedItemId)
    if (varieties && varieties.length > 0) {
      const varietyOpts = varieties.map(variety => ({
        value: variety.id,
        label: variety.variety_name
      }))
      setJinsOptions(varietyOpts)
      
      // Save to main form options ONLY if not already saved (first load for main commodity)
      if (validation.values.subcategory && mainFormJinsOptions.length === 0) {
        setMainFormJinsOptions(varietyOpts)
      }
      
      // Only update the specific item that triggered the fetch (tracked by lastUpdatedItemId)
      if (lastUpdatedItemId) {
        setCommodityItems(prev => {
          const updated = prev.map(item => 
            item.id === lastUpdatedItemId
              ? { ...item, varietyOptions: varietyOpts }
              : item
          )
          console.log('Updated specific item with varieties:', lastUpdatedItemId, updated)
          return updated
        })
      }
    } else {
      setJinsOptions([])
    }
  }, [varieties, lastUpdatedItemId])

  // Update quality rebate schedule options (filtered by company_id)
  useEffect(() => {
    if (schedules && schedules.length > 0 && authUser.company_id) {
      const filteredSchedules = schedules.filter(
        schedule => schedule.company_id === authUser.company_id
      )
      const scheduleOpts = filteredSchedules.map(schedule => ({
        value: schedule.id,
        label: schedule.schedule_name || `Schedule ${schedule.id}`
      }))
      setQualityRebateScheduleOptions(scheduleOpts)
    } else {
      setQualityRebateScheduleOptions([])
    }
  }, [schedules, authUser.company_id])

  // Update representative options from Redux
  useEffect(() => {
    if (sellerRepresentatives && sellerRepresentatives.length > 0) {
      console.log('Setting seller representatives:', sellerRepresentatives)
      const options = sellerRepresentatives.map(user => ({
        value: user.id,
        label: user.name || user.email // Use email if name is null
      }))
      setSellerRepOptions(options)
      console.log('Seller rep options:', options)
      
      // Auto-select currently logged-in user if in Seller tab and they exist in the list
      if (activeTab === "2") {
        const currentUserId = authUser.id || authUser.uid
        const currentUserExists = sellerRepresentatives.find(
          user => user.id === currentUserId
        )
        if (currentUserExists) {
          validation.setFieldValue('sellerrepresenatative', currentUserId)
          setIsSellerRepDisabled(true)
          console.log('Auto-selected current user as seller representative:', currentUserId)
        } else {
          setIsSellerRepDisabled(false)
        }
      } else {
        // Not in Seller tab, ensure field is editable and cleared
        setIsSellerRepDisabled(false)
      }
    } else if (sellerRepresentatives && sellerRepresentatives.length === 0) {
      setSellerRepOptions([])
      setIsSellerRepDisabled(false)
    }
  }, [sellerRepresentatives, activeTab])

  useEffect(() => {
    if (buyerRepresentatives && buyerRepresentatives.length > 0) {
      console.log('Setting buyer representatives:', buyerRepresentatives)
      const options = buyerRepresentatives.map(user => ({
        value: user.id,
        label: user.name || user.email // Use email if name is null
      }))
      setBuyerRepOptions(options)
      console.log('Buyer rep options:', options)
      
      // Auto-select currently logged-in user if in Buyer tab and they exist in the list
      if (activeTab === "3") {
        const currentUserId = authUser.id || authUser.uid
        const currentUserExists = buyerRepresentatives.find(
          user => user.id === currentUserId
        )
        if (currentUserExists) {
          validation.setFieldValue('buyerrepresenatative', currentUserId)
          setIsBuyerRepDisabled(true)
          console.log('Auto-selected current user as buyer representative:', currentUserId)
        } else {
          setIsBuyerRepDisabled(false)
        }
      } else {
        // Not in Buyer tab, ensure field is editable and cleared
        setIsBuyerRepDisabled(false)
      }
    } else if (buyerRepresentatives && buyerRepresentatives.length === 0) {
      setBuyerRepOptions([])
      setIsBuyerRepDisabled(false)
    }
  }, [buyerRepresentatives, activeTab])

  useEffect(() => {
    if (sellerBrokerRepresentatives && sellerBrokerRepresentatives.length > 0) {
      console.log('Setting seller broker representatives:', sellerBrokerRepresentatives)
      const options = sellerBrokerRepresentatives.map(user => ({
        value: user.id,
        label: user.name || user.email // Use email if name is null
      }))
      setSellerBrokerRepOptions(options)
      console.log('Seller broker rep options:', options)
      
      // Auto-select currently logged-in user if in Broker tab and they exist in the list
      if (activeTab === "1") {
        const currentUserId = authUser.id || authUser.uid
        const currentUserExists = sellerBrokerRepresentatives.find(
          user => user.id === currentUserId
        )
        if (currentUserExists) {
          validation.setFieldValue('sellerbrokerrepresenatative', currentUserId)
          setIsSellerBrokerRepDisabled(true)
          console.log('Auto-selected current user as seller broker representative:', currentUserId)
        } else {
          setIsSellerBrokerRepDisabled(false)
        }
      } else {
        // Not in Broker tab, ensure field is editable and cleared
        setIsSellerBrokerRepDisabled(false)
      }
    } else if (sellerBrokerRepresentatives && sellerBrokerRepresentatives.length === 0) {
      setSellerBrokerRepOptions([])
      setIsSellerBrokerRepDisabled(false)
    }
  }, [sellerBrokerRepresentatives, activeTab])

  useEffect(() => {
    if (buyerBrokerRepresentatives && buyerBrokerRepresentatives.length > 0) {
      console.log('Setting buyer broker representatives:', buyerBrokerRepresentatives)
      const options = buyerBrokerRepresentatives.map(user => ({
        value: user.id,
        label: user.name || user.email // Use email if name is null
      }))
      setBuyerBrokerRepOptions(options)
      console.log('Buyer broker rep options:', options)
      
      // Auto-select currently logged-in user if in Broker tab and they exist in the list
      if (activeTab === "1") {
        const currentUserId = authUser.id || authUser.uid
        const currentUserExists = buyerBrokerRepresentatives.find(
          user => user.id === currentUserId
        )
        if (currentUserExists) {
          validation.setFieldValue('buyerbrokerrepresenatative', currentUserId)
          setIsBuyerBrokerRepDisabled(true)
          console.log('Auto-selected current user as buyer broker representative:', currentUserId)
        } else {
          setIsBuyerBrokerRepDisabled(false)
        }
      } else {
        // Not in Broker tab, ensure field is editable and cleared
        setIsBuyerBrokerRepDisabled(false)
      }
    } else if (buyerBrokerRepresentatives && buyerBrokerRepresentatives.length === 0) {
      setBuyerBrokerRepOptions([])
      setIsBuyerBrokerRepDisabled(false)
    }
  }, [buyerBrokerRepresentatives, activeTab])

  const perOptions = [
    { value: "Days", label: "Days" },
    { value: "Hours", label: "Hours" },
  ]

  const priceperOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  const specificationrebatescheduleOptions = [
    { value: "As is where is basis", label: "As is where is basis" },
    {
      value:
        "QualityAndRebateScheduleList",
      label:
        "Select from added specification and rebate schedule list",
    },
    {
      value: "manual",
      label: "browse and upload the document",
    },
  ]

  const incotermOptions = [
    { value: "Ex-Work", label: "Ex-Work" },
    { value: "FCA", label: "FCA" },
    { value: "CPT", label: "CPT" },
    { value: "CIP", label: "CIP" },
    { value: "FOR", label: "FOR" },
  ]

  const quantityOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  const designOptions = [
    { value: "Ola", label: "Ola" },
    { value: "Uber", label: "Uber" },
  ]

  const destinationOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  const modeoftransportOptions = [
    { value: "Truck", label: "Truck" },
    { value: "Railway", label: "Railway" },
  ]

  const deliverybasisOptions = [
    { value: "Loading", label: "Loading" },
    { value: "Unloading", label: "UnLoading" },
  ]

  const finalquantityandqualityOptions = [
    { value: "Origin", label: "Orogin" },
    { value: "Destination", label: "Destination" },
  ]

  const priceOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  const paymenttermOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  const fulltimeOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  const transportationbyOptions = [
    { value: "Truck", label: "Truck" },
    { value: "Railway Rack", label: "Railway Rack" },
  ]

  const buyerbrokerrepresenatativeOptions = [
    { value: "Truck", label: "Truck" },
    { value: "Railway Rack", label: "Railway Rack" },
  ]

  const yourarebrokerforOptions = [
    { value: "Buyer", label: "Buyer" },
    { value: "Seller", label: "Seller" },
    { value: "Both", label: "Both" },
  ]

  // Handle seller change - fetch seller representatives
  const handleSellerChange = (selectedValue) => {
    validation.setFieldValue("seller", selectedValue)
    validation.setFieldValue("sellerrepresenatative", "")
    setSellerRepOptions([]) // Clear previous options
    if (selectedValue) {
      console.log('Fetching seller representatives for entity:', selectedValue)
      dispatch(getUsersByEntityIds(selectedValue, "sellerRepresentatives"))
    }
  }

  // Handle buyer change - fetch buyer representatives
  const handleBuyerChange = (selectedValue) => {
    validation.setFieldValue("buyer", selectedValue)
    validation.setFieldValue("buyerrepresenatative", "")
    setBuyerRepOptions([]) // Clear previous options
    if (selectedValue) {
      console.log('Fetching buyer representatives for entity:', selectedValue)
      dispatch(getUsersByEntityIds(selectedValue, "buyerRepresentatives"))
    }
  }

  // Handle seller broker change - fetch seller broker representatives
  const handleSellerBrokerChange = (selectedValue) => {
    validation.setFieldValue("sellerbrokery", selectedValue)
    validation.setFieldValue("sellerbrokerrepresenatative", "")
    setSellerBrokerRepOptions([]) // Clear previous options
    if (selectedValue) {
      console.log('Fetching seller broker representatives for entity:', selectedValue)
      dispatch(getUsersByEntityIds(selectedValue, "sellerBrokerRepresentatives"))
    }
  }

  // Handle buyer broker change - fetch buyer broker representatives
  const handleBuyerBrokerChange = (selectedValue) => {
    validation.setFieldValue("buyerbroker", selectedValue)
    validation.setFieldValue("buyerbrokerrepresenatative", "")
    setBuyerBrokerRepOptions([]) // Clear previous options
    if (selectedValue) {
      console.log('Fetching buyer broker representatives for entity:', selectedValue)
      dispatch(getUsersByEntityIds(selectedValue, "buyerBrokerRepresentatives"))
    }
  }

  // Handle yourarebrokerfor change - populate broker fields (ONLY for Broker tab)
  const handleYourAreBrokerForChange = (selectedValue) => {
    console.log('Your are broker for changed to:', selectedValue)
    validation.setFieldValue("yourarebrokerfor", selectedValue)
    
    // Reset broker representative disabled states
    setIsSellerBrokerRepDisabled(false)
    setIsBuyerBrokerRepDisabled(false)
    
    // Only apply broker field logic in Broker tab (activeTab === "1")
    if (activeTab !== "1") {
      console.log('Not in Broker tab, skipping broker field auto-population')
      return
    }
    
    const selectedEntity = validation.values.addEntity
    console.log('Selected entity:', selectedEntity)

    if (selectedEntity && entityOptions.length > 0) {
      if (selectedValue === "Both") {
        // Populate both dropdowns with ALL entities, auto-select the chosen entity
        setSellerBrokerOptions(entityOptions)
        setBuyerBrokerOptions(entityOptions)
        validation.setFieldValue("sellerbrokery", selectedEntity)
        validation.setFieldValue("buyerbroker", selectedEntity)
        // Disable both broker fields
        setIsSellerBrokerDisabled(true)
        setIsBuyerBrokerDisabled(true)
        // Fetch representatives for both
        console.log('Fetching representatives for both brokers')
        dispatch(getUsersByEntityIds(selectedEntity, "sellerBrokerRepresentatives"))
        dispatch(getUsersByEntityIds(selectedEntity, "buyerBrokerRepresentatives"))
      } else if (selectedValue === "Seller") {
        // Populate seller dropdown with ALL entities, auto-select the chosen entity
        setSellerBrokerOptions(entityOptions)
        validation.setFieldValue("sellerbrokery", selectedEntity)
        // Disable seller broker field
        setIsSellerBrokerDisabled(true)
        setIsBuyerBrokerDisabled(false)
        // Populate buyer broker dropdown with party options (from '/party' endpoint)
        setBuyerBrokerOptions(partyOptions)
        validation.setFieldValue("buyerbroker", "")
        validation.setFieldValue("buyerbrokerrepresenatative", "")
        setBuyerBrokerRepOptions([])
        console.log('Fetching representatives for seller broker')
        dispatch(getUsersByEntityIds(selectedEntity, "sellerBrokerRepresentatives"))
      } else if (selectedValue === "Buyer") {
        // Populate buyer dropdown with ALL entities, auto-select the chosen entity
        setBuyerBrokerOptions(entityOptions)
        validation.setFieldValue("buyerbroker", selectedEntity)
        // Disable buyer broker field
        setIsBuyerBrokerDisabled(true)
        setIsSellerBrokerDisabled(false)
        // Populate seller broker dropdown with party options (from '/party' endpoint)
        setSellerBrokerOptions(partyOptions)
        validation.setFieldValue("sellerbrokery", "")
        validation.setFieldValue("sellerbrokerrepresenatative", "")
        setSellerBrokerRepOptions([])
        console.log('Fetching representatives for buyer broker')
        dispatch(getUsersByEntityIds(selectedEntity, "buyerBrokerRepresentatives"))
      }
    }
  }

  // Functions to manage commodity items
  const handleAddCommodityItem = () => {
    setCommodityItems([...commodityItems, {
      id: Date.now(),
      commodity: "",
      subcategory: "",
      jins: "",
      specificationrebateschedule: "",
      quality_rebate_schedule_id: "",
      spec_file_path: "",
      uploadedFile: null,
      quantity: "",
      quantity_unit: "",
      quantity_tolerance: "",
      price: "",
      priceper: "",
      subcategoryOptions: [],
      varietyOptions: []
    }])
  }

  const handleRemoveCommodityItem = (id) => {
    if (commodityItems.length > 1) {
      setCommodityItems(commodityItems.filter(item => item.id !== id))
    }
  }

  const handleCommodityItemChange = (id, field, value) => {
    console.log('handleCommodityItemChange:', { id, field, value })
    setCommodityItems(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ))
  }

  const handleCommodityChange = (id, categoryId) => {
    console.log('handleCommodityChange called:', { id, categoryId })
    
    // Track which item is being updated
    setLastUpdatedItemId(id)
    
    // Update all fields at once to avoid state update issues
    setCommodityItems(prev => prev.map(item => 
      item.id === id 
        ? { ...item, commodity: categoryId, subcategory: '', jins: '', subcategoryOptions: [], varietyOptions: [] }
        : item
    ))
    
    if (categoryId) {
      dispatch(getSubcategories(categoryId))
    }
  }

  const handleSubcategoryChange = (id, subcategoryId) => {
    console.log('handleSubcategoryChange called:', { id, subcategoryId })
    
    // Track which item is being updated
    setLastUpdatedItemId(id)
    
    // Update both subcategory and jins at once
    setCommodityItems(prev => prev.map(item => 
      item.id === id 
        ? { ...item, subcategory: subcategoryId, jins: '', varietyOptions: [] }
        : item
    ))
    
    if (subcategoryId) {
      dispatch(getVarieties(subcategoryId))
    }
  }

  // Handle addEntity change
  const handleAddEntityChange = (selectedValue) => {
    console.log('Add entity changed to:', selectedValue)
    validation.setFieldValue("addEntity", selectedValue)
    
    // For Seller tab (activeTab === "2"), auto-populate seller field
    if (activeTab === "2") {
      console.log('In Seller tab, auto-setting seller field to:', selectedValue)
      if (selectedValue) {
        // Find the entity to get its details
        const selectedEntity = entities.find(entity => entity.id === selectedValue)
        console.log('Selected entity for seller:', selectedEntity)
        
        if (selectedEntity) {
          // Find matching party by entity_id
          const matchingParty = parties.find(party => party.entity_id === selectedEntity.id)
          console.log('Matching party for seller:', matchingParty)
          
          if (matchingParty) {
            // Set seller dropdown to only show the selected entity
            const sellerOption = [{ value: matchingParty.entity_id, label: matchingParty.party_name }]
            setSellerOptions(sellerOption)
            validation.setFieldValue("seller", matchingParty.entity_id)
            setIsSellerDisabled(true)
            console.log('Auto-setting seller to entity_id:', matchingParty.entity_id)
            // Fetch seller representatives
            dispatch(getUsersByEntityIds(matchingParty.entity_id, "sellerRepresentatives"))
          } else {
            // If no matching party found, use entity directly
            console.log('No matching party found, using entity directly')
            const sellerOption = [{ value: selectedEntity.id, label: selectedEntity.entity_name }]
            setSellerOptions(sellerOption)
            validation.setFieldValue("seller", selectedEntity.id)
            setIsSellerDisabled(true)
            dispatch(getUsersByEntityIds(selectedEntity.id, "sellerRepresentatives"))
          }
          
          // Set buyer dropdown to show all parties from '/party' endpoint
          setBuyerOptions(partyOptions)
          console.log('Buyer dropdown populated with all parties:', partyOptions)
        }
      }
      return
    }
    
    // For Buyer tab (activeTab === "3"), auto-populate buyer field
    if (activeTab === "3") {
      console.log('In Buyer tab, auto-setting buyer field to:', selectedValue)
      if (selectedValue) {
        // Find the entity to get its details
        const selectedEntity = entities.find(entity => entity.id === selectedValue)
        console.log('Selected entity for buyer:', selectedEntity)
        
        if (selectedEntity) {
          // Find matching party by entity_id
          const matchingParty = parties.find(party => party.entity_id === selectedEntity.id)
          console.log('Matching party for buyer:', matchingParty)
          
          if (matchingParty) {
            // Set buyer dropdown to only show the selected entity
            const buyerOption = [{ value: matchingParty.entity_id, label: matchingParty.party_name }]
            setBuyerOptions(buyerOption)
            validation.setFieldValue("buyer", matchingParty.entity_id)
            setIsBuyerDisabled(true)
            console.log('Auto-setting buyer to entity_id:', matchingParty.entity_id)
            // Fetch buyer representatives
            dispatch(getUsersByEntityIds(matchingParty.entity_id, "buyerRepresentatives"))
          } else {
            // If no matching party found, use entity directly
            console.log('No matching party found, using entity directly')
            const buyerOption = [{ value: selectedEntity.id, label: selectedEntity.entity_name }]
            setBuyerOptions(buyerOption)
            validation.setFieldValue("buyer", selectedEntity.id)
            setIsBuyerDisabled(true)
            dispatch(getUsersByEntityIds(selectedEntity.id, "buyerRepresentatives"))
          }
          
          // Set seller dropdown to show all parties from '/party' endpoint
          setSellerOptions(partyOptions)
          console.log('Seller dropdown populated with all parties:', partyOptions)
        }
      }
      return
    }
    
    // Only apply broker field logic in Broker tab (activeTab === "1")
    if (activeTab === "1") {
      // If yourarebrokerfor is already selected, update broker fields
      const brokerFor = validation.values.yourarebrokerfor
      console.log('Current broker for value:', brokerFor)
      
      if (brokerFor && selectedValue && entityOptions.length > 0) {
        if (brokerFor === "Both") {
          // Populate both dropdowns with ALL entities, auto-select the new entity
          setSellerBrokerOptions(entityOptions)
          setBuyerBrokerOptions(entityOptions)
          validation.setFieldValue("sellerbrokery", selectedValue)
          validation.setFieldValue("buyerbroker", selectedValue)
          // Disable both broker fields
          setIsSellerBrokerDisabled(true)
          setIsBuyerBrokerDisabled(true)
          console.log('Auto-setting both broker fields and fetching representatives')
          dispatch(getUsersByEntityIds(selectedValue, "sellerBrokerRepresentatives"))
          dispatch(getUsersByEntityIds(selectedValue, "buyerBrokerRepresentatives"))
        } else if (brokerFor === "Seller") {
          // Populate seller dropdown with ALL entities, auto-select the new entity
          setSellerBrokerOptions(entityOptions)
          validation.setFieldValue("sellerbrokery", selectedValue)
          // Disable seller broker field
          setIsSellerBrokerDisabled(true)
          setIsBuyerBrokerDisabled(false)
          // Populate buyer broker dropdown with party options (from '/party' endpoint)
          setBuyerBrokerOptions(partyOptions)
          validation.setFieldValue("buyerbroker", "")
          validation.setFieldValue("buyerbrokerrepresenatative", "")
          setBuyerBrokerRepOptions([])
          console.log('Auto-setting seller broker field and fetching representatives')
          dispatch(getUsersByEntityIds(selectedValue, "sellerBrokerRepresentatives"))
        } else if (brokerFor === "Buyer") {
          // Populate buyer dropdown with ALL entities, auto-select the new entity
          setBuyerBrokerOptions(entityOptions)
          validation.setFieldValue("buyerbroker", selectedValue)
          // Disable buyer broker field
          setIsBuyerBrokerDisabled(true)
          setIsSellerBrokerDisabled(false)
          // Populate seller broker dropdown with party options (from '/party' endpoint)
          setSellerBrokerOptions(partyOptions)
          validation.setFieldValue("sellerbrokery", "")
          validation.setFieldValue("sellerbrokerrepresenatative", "")
          setSellerBrokerRepOptions([])
          console.log('Auto-setting buyer broker field and fetching representatives')
          dispatch(getUsersByEntityIds(selectedValue, "buyerBrokerRepresentatives"))
        }
      }
    }
  }

  // Validation Schema
  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      commodity: "",
      subcategory: "",
      jins: "",
      brokerage: "",
      per: "",
      seller: "",
      sellerrepresenatative: "",
      sellerbrokery: "",
      sellerbrokerrepresenatative: "",
      buyer: "",
      buyerrepresenatative: "",
      buyerbroker: "",
      buyerbrokerrepresenatative: "",
      specificationrebateschedule: "",
      quality_rebate_schedule_id: "",
      spec_file_path: "",
      quantity: "",
      quantity_unit: "",
      quantity_tolerance: "",
      incoterm: "",
      design: "",
      destination: "",
      deliveryperiod: "",
      deliveryperiod_from: "",
      deliveryperiod_to: "",
      deliverybasis: "",
      finalquantityandquality: "",
      price: "",
      priceper: "",
      payment_term: "",
      fulltime: "",
      fulltimeper: "",
      demurrage: "",
      demurrageper: "",
      terms: "",
      transportationby: "Truck",
      yourarebrokerfor: "",
      addEntity: "",
      brokerageper: "",
      // Set default delivery period: today and +7 days
      deliveryperiod_from: (() => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
      })(),
      deliveryperiod_to: (() => {
        const today = new Date();
        const after7 = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        const yyyy7 = after7.getFullYear();
        const mm7 = String(after7.getMonth() + 1).padStart(2, '0');
        const dd7 = String(after7.getDate()).padStart(2, '0');
        return `${yyyy7}-${mm7}-${dd7}`;
      })(),
    },

    validationSchema: Yup.object({
      commodity: Yup.string().required("Please select commodity"),
      subcategory: Yup.string().required("Please select subcategory"),
      transportationby: Yup.string().required("Please select transportation"),
      jins: Yup.string().required("Please select jins / variety"),
      seller: Yup.string().required("Please select seller"),
      sellerrepresenatative: Yup.string().required(
        "Please select seller represenatative"
      ),
      buyer: Yup.string().required("Please select buyer"),
      buyerrepresenatative: Yup.string().required(
        "Please select buyer represenatative "
      ),
      specificationrebateschedule: Yup.string().required(
        "Please select specification & rebate schedule "
      ),
      quantity: Yup.number().required("Please enter quantity").positive("Quantity must be positive"),
      quantity_unit: Yup.string().required("Please select per field"),
      quantity_tolerance: Yup.string().required("Please enter quantity tolerance"),
      incoterm: Yup.string().required("Please select incoterm field"),
      design: Yup.string().required("Please select design field"),
      destination: Yup.string().required("Please select destination field"),
      deliveryperiod_from: Yup.string().required("Please select delivery period from"),
      deliveryperiod_to: Yup.string().required("Please select delivery period to"),
      deliverybasis: Yup.string().required(
        "Please select delivery basis field"
      ),
      finalquantityandquality: Yup.string().required(
        "Please select final quantity and quality field"
      ),
      price: Yup.string().required("Please select price field"),
      payment_term: Yup.string().required("Please enter payment term"),
      fulltime: Yup.string().required("Please select full time field"),
      demurrage: Yup.string().required("Please select demurrage field"),
      addEntity: Yup.string().required("Please Add your Entity field")
    }),

    onSubmit: values => {
      console.log("Form Submitted:", values)
      
      // Build commodityDetails array from main commodity and additional items
      const commodityDetails = [
        // Main commodity item
        {
          commodity_id: values.commodity,
          commodity_subcategory_id: values.subcategory,
          commodity_variety_id: values.jins,
          quality_rebate_schedule_type: values.specificationrebateschedule,
          quality_rebate_schedule_id: values.specificationrebateschedule === "QualityAndRebateScheduleList" 
            ? values.quality_rebate_schedule_id 
            : null,
          file_path: values.specificationrebateschedule === "manual" 
            ? values.spec_file_path 
            : null,
          price: parseFloat(values.price),
          price_unit: values.priceper,
          quantity: parseFloat(values.quantity),
          quantity_unit: values.quantity_unit,
          quantity_tolerance: values.quantity_tolerance,
        },
        // Additional commodity items
        ...commodityItems.slice(1).map(item => ({
          commodity_id: item.commodity,
          commodity_subcategory_id: item.subcategory,
          commodity_variety_id: item.jins,
          quality_rebate_schedule_type: item.specificationrebateschedule,
          quality_rebate_schedule_id: item.specificationrebateschedule === "QualityAndRebateScheduleList" 
            ? item.quality_rebate_schedule_id 
            : null,
          file_path: item.specificationrebateschedule === "manual" 
            ? item.spec_file_path 
            : null,
          price: parseFloat(item.price),
          price_unit: item.priceper,
          quantity: parseFloat(item.quantity),
          quantity_unit: item.quantity_unit,
          quantity_tolerance: item.quantity_tolerance,
        }))
      ].filter(item => item.commodity_id) // Filter out empty items
      
      // Map form fields to API field names
      const contractData = {
        entity_id: parseInt(values.addEntity),
        broker_for: values.yourarebrokerfor,
        transportation_by: values.transportationby,
        seller_id: parseInt(values.seller),
        seller_representative_id: parseInt(values.sellerrepresenatative),
        seller_broker_id: values.sellerbrokery ? parseInt(values.sellerbrokery) : null,
        seller_broker_representative_id: values.sellerbrokerrepresenatative ? parseInt(values.sellerbrokerrepresenatative) : null,
        seller_brokerage_amount: values.brokerage ? parseFloat(values.brokerage) : null,
        seller_brokerage_amount_unit: values.brokerageper || null,
        buyer_id: parseInt(values.buyer),
        buyer_representative_id: parseInt(values.buyerrepresenatative),
        buyer_broker_id: values.buyerbroker ? parseInt(values.buyerbroker) : null,
        buyer_broker_representative_id: values.buyerbrokerrepresenatative ? parseInt(values.buyerbrokerrepresenatative) : null,
        buyer_brokerage_amount: values.brokerage ? parseFloat(values.brokerage) : null,
        buyer_brokerage_amount_unit: values.brokerageper || null,
        incoterm: values.incoterm,
        origin: values.design,
        destination: values.destination,
        delivery_period_from: values.deliveryperiod_from,
        delivery_period_to: values.deliveryperiod_to,
        delivery_basis: values.deliverybasis,
        quantity_quality_final_at: values.finalquantityandquality,
        payment_term: values.payment_term,
        free_time: parseInt(values.fulltime),
        free_time_unit: values.fulltimeper || "days",
        demurrage: parseFloat(values.demurrage),
        demurrage_unit: values.demurrageper || "USD/day",
        others_terms: values.terms || "",
        commodityDetails: commodityDetails
      }
      
      console.log("Mapped contract data:", contractData)
      console.log("CommodityDetails array:", commodityDetails)
      
      // Dispatch create contract action
      dispatch(createNewContract(contractData))
    },
  })

  const [accordionTab, setAccordionTab] = useState(2)

  // Toggle Function for Accordion
  const toggleAccordion = id => {
    if (accordionTab === id) {
      setAccordionTab(null) // Close if already open
    } else {
      setAccordionTab(id) // Open clicked tab
    }
  }

  // Handle Next Button
  const handleNext = (nextId) => {
    const currentStepId = nextId - 1;
    const fields = stepFields[currentStepId] || [];

    fields.forEach(field => {
      validation.setFieldTouched(field, true);
    });
    setAccordionTab(nextId)
  }

  const handleBack = (previousStep) => {
    setAccordionTab(previousStep)
  }


  // Simple internal styles
  const styles = {
    accordionItem: {
      border: "1px solid #e0e0e0",
      borderRadius: "8px",
      marginBottom: "15px",
      backgroundColor: "#fff",
      overflow: "hidden",
    },
    header: {
      padding: "15px 20px",
      cursor: "pointer",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      backgroundColor: "#f8f9fa",
      fontWeight: "bold",
    },
    headerActive: {
      backgroundColor: "#fff",
      borderBottom: "1px solid #eee",
    },
    stepNumber: {
      display: "inline-block",
      width: "30px",
      height: "30px",
      borderRadius: "50%",
      backgroundColor: "#e9ecef", // Default Gray
      color: "#495057",
      textAlign: "center",
      lineHeight: "30px",
      marginRight: "15px",
      fontSize: "14px",
      fontWeight: "bold",
    },
    activeStepNumber: {
      backgroundColor: "#556ee6", // Blue (Current Active)
      color: "#fff",
    },
    completedStepNumber: {
      backgroundColor: "#34c38f", // Green (Completed)
      color: "#fff",
    },
    incompleteStepNumber: {
      backgroundColor: "#f46a6a", // Red (Incomplete/Error)
      color: "#fff",
    }
  }

  // --- HELPER FUNCTIONS ---

  // 1. Check if specific step fields are filled
  const isStepComplete = (stepName) => {
    const v = validation.values;
    switch (stepName) {
      case "entity":
        return v.yourarebrokerfor !== "";
      case "transport":
        return v.transportationby !== "";
      case "parties":
        return v.seller && v.sellerrepresenatative && v.buyer && v.buyerrepresenatative;
      case "commodity":
        return v.commodity && v.jins && v.quantity;
      case "delivery":
        return v.incoterm && v.design && v.destination && v.deliverybasis;
      case "financials":
        return v.price && v.payment_term && v.fulltime && v.demurrage;
      default:
        return false;
    }
  }

  // 1. Define fields for each step
  const stepFields = {
    1: ["addEntity", "yourarebrokerfor"],
    2: ["transportationby"],
    3: [
      "seller", "sellerrepresenatative",
      "buyer", "buyerrepresenatative",
      "sellerbrokery", "sellerbrokerrepresenatative",
      "buyerbroker", "buyerbrokerrepresenatative"
    ],
    4: ["commodity", "subcategory", "jins", "specificationrebateschedule", "quantity", "quantity_unit", "quantity_tolerance", "price", "priceper"],
    5: [
      "incoterm", "design", "destination",
      "deliveryperiod_from", "deliveryperiod_to", "deliverybasis", "finalquantityandquality"
    ],
    6: [
      "payment_term",
      "fulltime", "demurrage", "terms"
    ],

  }

  // Check if all required fields are filled for Preview button
  const isFormValid = () => {
    const values = validation.values
    
    // Step 1: Entity
    if (!values.addEntity) return false
    if (activeTab === "1" && !values.yourarebrokerfor) return false
    
    // Step 2: Transport
    if (!values.transportationby) return false
    
    // Step 3: Parties
    if (!values.seller || !values.sellerrepresenatative) return false
    if (!values.buyer || !values.buyerrepresenatative) return false
    
    // Step 3: Broker fields (only for Broker tab)
    if (activeTab === "1") {
      if (!values.sellerbrokery || !values.sellerbrokerrepresenatative) return false
      if (!values.buyerbroker || !values.buyerbrokerrepresenatative) return false
    }
    
    // Step 4: Commodity
    if (!values.commodity || !values.subcategory || !values.jins) return false
    if (!values.specificationrebateschedule || !values.quantity || !values.quantity_unit) return false
    if (!values.quantity_tolerance || !values.price || !values.priceper) return false
    
    // Step 5: Logistic & Delivery
    if (!values.incoterm || !values.design || !values.destination) return false
    if (!values.deliveryperiod_from || !values.deliveryperiod_to) return false
    if (!values.deliverybasis || !values.finalquantityandquality) return false
    
    // Step 6: Payment Terms
    if (!values.payment_term || !values.fulltime || !values.demurrage) return false
    
    return true
  }

  // 2. Logic to determine color
  const getStepStyle = (stepId) => {
    let fields = stepFields[stepId] || []
    
    // For Seller and Buyer tabs, exclude broker-specific fields
    if (activeTab !== "1") {
      // Step 1: Exclude "yourarebrokerfor" for Seller/Buyer
      if (stepId === 1) {
        fields = fields.filter(f => f !== "yourarebrokerfor")
      }
      // Step 3: Exclude broker-related fields for Seller/Buyer
      if (stepId === 3) {
        fields = fields.filter(f => 
          f !== "sellerbrokery" && 
          f !== "sellerbrokerrepresenatative" && 
          f !== "buyerbroker" && 
          f !== "buyerbrokerrepresenatative"
        )
      }
    }
    
    const values = validation.values
    const isFull = fields.every(field => values[field] && values[field] !== "")
    const isEmpty = fields.every(field => !values[field] || values[field] === "")
    const isPartial = !isFull && !isEmpty
    const isTouched = fields.some(field => validation.touched[field])

    if (accordionTab === stepId) {
      return { backgroundColor: "#556ee6", color: "#fff" } // Blue
    }
    if (isFull) {
      return { backgroundColor: "#34c38f", color: "#fff" } // Green
    }
    if (isPartial || (isTouched && !isFull)) {
      return { backgroundColor: "#f46a6a", color: "#fff" } // Red
    }

    return { backgroundColor: "#e9ecef", color: "#495057" } // Gray
  }

  const getStepNumber = (originalIndex) => {
    // All tabs now have the same step numbers (1-6)
    return originalIndex;
  }

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb title={t("Contract")} breadcrumbItem={t("New Contract")} />
        <Row>
          <Col>
            <div className="chat-leftsidebar me-lg-4">
              

              {/* TAB NAVIGATION */}
              <div className="chat-leftsidebar-nav position-relative ">
                <div className="new-tab-wrapper">
                  <CardTitle className="ms-2 mt-2">
                    Select Your Capacity In The Trade :
                  </CardTitle>
                  <Nav pills justified>
                    <NavItem>
                      <NavLink
                        className={classnames({ active: activeTab === "1" })}
                        onClick={() => toggleTab("1")}
                      >
                        <span className="d-sm-block">Broker</span>
                      </NavLink>
                    </NavItem>

                    <NavItem>
                      <NavLink
                        className={classnames({ active: activeTab === "2" })}
                        onClick={() => toggleTab("2")}
                      >
                        <span className=" d-sm-block">Seller</span>
                      </NavLink>
                    </NavItem>

                    <NavItem>
                      <NavLink
                        className={classnames({ active: activeTab === "3" })}
                        onClick={() => toggleTab("3")}
                      >
                        <span className=" d-sm-block">Buyer</span>
                      </NavLink>
                    </NavItem>
                  </Nav>
                </div>

                {/* TAB CONTENT */}
                {activeTab === "" ? null : (
                  <TabContent activeTab={activeTab} className="py-1">
                    {/* TAB 1 : CHAT LIST */}
                    <TabPane tabId={activeTab}>
                      {/* <h5 className="font-size-14 mb-3">Recent</h5> */}
                      <div>
                        <Row>
                          <Col lg={12}>
                            <Card>
                              <CardBody>
                                <Form
                                  onSubmit={e => {
                                    e.preventDefault()
                                    validation.handleSubmit()
                                    return false
                                  }}
                                >
                                  {/* ================= SECTION 1: Entity (All Tabs) ================= */}
                                  <div style={styles.accordionItem}>
                                    <div
                                      style={{ ...styles.header, ...(accordionTab === 1 ? styles.headerActive : {}) }}
                                      onClick={() => toggleAccordion(1)}
                                    >
                                      <div>
                                        <span style={{ ...styles.stepNumber, ...getStepStyle(1, "entity") }}>
                                          1
                                        </span>
                                        Select Entity
                                      </div>
                                      <i className={`bx ${accordionTab === 1 ? "bx-minus" : "bx-plus"}`} style={{ fontSize: "20px" }}></i>
                                    </div>

                                    <Collapse isOpen={accordionTab === 1}>
                                      <div className="p-4">
                                        <Row>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Which Entity you want Use for Trading:{" "}
                                                <span className="text-danger"> * </span>{" "} :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={entityOptions}
                                                value={entityOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values
                                                      .addEntity
                                                ) || null}
                                                onChange={val =>
                                                  handleAddEntityChange(val.value)
                                                }
                                                isClearable
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched
                                                .addEntity &&
                                                validation.errors
                                                  .addEntity && (
                                                  <div className="text-danger mt-1">
                                                    {
                                                      validation.errors
                                                        .addEntity
                                                    }
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                          {activeTab === "1" && (
                                            <Col lg={6}>
                                              <div className="form-group mb-4">
                                                <Label>
                                                  Your are Broker for{" "}
                                                  <span className="text-danger">
                                                    *
                                                  </span>{" "}
                                                  :
                                                </Label>
                                                <Select
                                                  className="blue-select"
                                                  classNamePrefix="react-select"
                                                  options={
                                                    yourarebrokerforOptions
                                                  }
                                                  value={yourarebrokerforOptions.find(
                                                    opt =>
                                                      opt.value ===
                                                      validation.values
                                                        .yourarebrokerfor
                                                  )}
                                                  onChange={val =>
                                                    handleYourAreBrokerForChange(val.value)
                                                  }
                                                  menuPortalTarget={document.body}
                                                  menuPosition="fixed"
                                                  maxMenuHeight={300}
                                                  styles={{
                                                    menuPortal: (base) => ({ 
                                                      ...base, 
                                                      zIndex: 9999,
                                                      backgroundColor: 'white'
                                                    }),
                                                    menu: (base) => ({
                                                      ...base,
                                                      backgroundColor: 'white',
                                                      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                      border: '1px solid #e2e8f0'
                                                    })
                                                  }}
                                                />
                                                {validation.touched
                                                  .yourarebrokerfor &&
                                                  validation.errors
                                                    .yourarebrokerfor && (
                                                    <div className="text-danger mt-1">
                                                      {
                                                        validation.errors
                                                          .yourarebrokerfor
                                                      }
                                                    </div>
                                                  )}
                                              </div>
                                            </Col>
                                          )}
                                        </Row>
                                        <div className="d-flex justify-content-end">
                                          <Button color="primary" className="btn-action" onClick={() => handleNext(2)}>Continue</Button>
                                        </div>
                                      </div>
                                    </Collapse>
                                  </div>
                                  
                                  {/* ================= SECTION 2: Broker & Transport ================= */}
                                  <div style={styles.accordionItem}>
                                    <div
                                      style={{ ...styles.header, ...(accordionTab === 2 ? styles.headerActive : {}) }}
                                      onClick={() => toggleAccordion(2)}
                                    >
                                      <div>
                                        {/* Logic: Get Valid Style + Dynamic Number */}
                                        <span style={{ ...styles.stepNumber, ...getStepStyle(2, "transport") }}>
                                          {getStepNumber(2)}
                                        </span>
                                        Transport Mode
                                      </div>
                                      <i className={`bx ${accordionTab === 2 ? "bx-minus" : "bx-plus"}`} style={{ fontSize: "20px" }}></i>
                                    </div>

                                    <Collapse isOpen={accordionTab === 2}>
                                      <div className="p-4">
                                        <Row>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Transportation By{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={
                                                  transportationbyOptions
                                                }
                                                value={transportationbyOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values
                                                      .transportationby
                                                )}
                                                onChange={val => {
                                                  validation.setFieldValue(
                                                    "transportationby",
                                                    val.value
                                                  )
                                                  // Filter Incoterm options based on Transportation By
                                                  if (val.value === "Truck") {
                                                    setFilteredIncotermOptions([
                                                      { value: "Ex-Work", label: "Ex-Work" },
                                                      { value: "FOR", label: "FOR" },
                                                    ])
                                                  } else if (val.value === "Railway Rack") {
                                                    setFilteredIncotermOptions([
                                                      { value: "FCA", label: "FCA" },
                                                      { value: "CPT", label: "CPT" },
                                                      { value: "CIP", label: "CIP" },
                                                    ])
                                                  }
                                                  // Clear incoterm if not in new filtered list
                                                  validation.setFieldValue("incoterm", "")
                                                  validation.setFieldValue("deliverybasis", "")
                                                }}
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched
                                                .transportationby &&
                                                validation.errors
                                                  .transportationby && (
                                                  <div className="text-danger mt-1">
                                                    {
                                                      validation.errors
                                                        .transportationby
                                                    }
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                        </Row>

                                        <div className="d-flex justify-content-between">  {/* Back logic: If Broker(Tab1) go to 1, else disable or hide because 2 is first step for Seller */}
                                          {activeTab === "1" ? (
                                            <Button color="secondary" onClick={() => handleBack(1)}>Back</Button>
                                          ) : <div></div>}

                                          <Button color="primary" className="btn-action" onClick={() => handleNext(3)}>Continue</Button>
                                        </div>
                                      </div>
                                    </Collapse>
                                  </div>

                                  {/* ================= SECTION 3: Parties Details ================= */}
                                  <div style={styles.accordionItem}>
                                    <div
                                      style={{ ...styles.header, ...(accordionTab === 3 ? styles.headerActive : {}) }}
                                      onClick={() => toggleAccordion(3)}
                                    >
                                      <div>
                                        <span style={{ ...styles.stepNumber, ...getStepStyle(3, "parties") }}>
                                          {getStepNumber(3)}
                                        </span>
                                        Parties Details
                                      </div>
                                      <i className={`bx ${accordionTab === 3 ? "bx-minus" : "bx-plus"}`} style={{ fontSize: "20px" }}></i>
                                    </div>

                                    <Collapse isOpen={accordionTab === 3}>
                                      <div className="p-4">
                                        <Row>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Seller{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={sellerOptions.length > 0 ? sellerOptions : partyOptions}
                                                value={(sellerOptions.length > 0 ? sellerOptions : partyOptions).find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values.seller
                                                )}
                                                onChange={val =>
                                                  handleSellerChange(val.value)
                                                }
                                                isDisabled={isSellerDisabled}
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched.seller &&
                                                validation.errors.seller && (
                                                  <div className="text-danger mt-1">
                                                    {validation.errors.seller}
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Seller's Representative{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={sellerRepOptions}
                                                value={sellerRepOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values
                                                      .sellerrepresenatative
                                                )}
                                                onChange={val =>
                                                  validation.setFieldValue(
                                                    "sellerrepresenatative",
                                                    val.value
                                                  )
                                                }
                                                isDisabled={isSellerRepDisabled || !validation.values.seller}
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched
                                                .sellerrepresenatative &&
                                                validation.errors
                                                  .sellerrepresenatative && (
                                                  <div className="text-danger mt-1">
                                                    {
                                                      validation.errors
                                                        .sellerrepresenatative
                                                    }
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                        </Row>

                                        <Row>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Buyer{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={buyerOptions.length > 0 ? buyerOptions : partyOptions}
                                                value={(buyerOptions.length > 0 ? buyerOptions : partyOptions).find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values.buyer
                                                )}
                                                onChange={val =>
                                                  handleBuyerChange(val.value)
                                                }
                                                isDisabled={isBuyerDisabled}
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched.buyer &&
                                                validation.errors.buyer && (
                                                  <div className="text-danger mt-1">
                                                    {validation.errors.buyer}
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Buyer's Representative{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={buyerRepOptions}
                                                value={buyerRepOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values
                                                      .buyerrepresenatative
                                                )}
                                                onChange={val =>
                                                  validation.setFieldValue(
                                                    "buyerrepresenatative",
                                                    val.value
                                                  )
                                                }
                                                isDisabled={isBuyerRepDisabled || !validation.values.buyer}
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched
                                                .buyerrepresenatative &&
                                                validation.errors
                                                  .buyerrepresenatative && (
                                                  <div className="text-danger mt-1">
                                                    {
                                                      validation.errors
                                                        .buyerrepresenatative
                                                    }
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                        </Row>

                                        {activeTab === "1" && (
                                          <>
                                            <Row>
                                              <Col lg={6}>
                                                <div className="form-group mb-4">
                                                  <Label>
                                                    Seller's Broker :
                                                  </Label>
                                                  <Select
                                                    className="blue-select"
                                                    classNamePrefix="react-select"
                                                    options={sellerBrokerOptions}
                                                    value={sellerBrokerOptions.find(
                                                      opt =>
                                                        opt.value ===
                                                        validation.values
                                                          .sellerbrokery
                                                    )}
                                                    onChange={val =>
                                                      handleSellerBrokerChange(val.value)
                                                    }
                                                    isDisabled={isSellerBrokerDisabled}
                                                    menuPortalTarget={document.body}
                                                    menuPosition="fixed"
                                                    maxMenuHeight={300}
                                                    styles={{
                                                      menuPortal: (base) => ({ 
                                                        ...base, 
                                                        zIndex: 9999,
                                                        backgroundColor: 'white'
                                                      }),
                                                      menu: (base) => ({
                                                        ...base,
                                                        backgroundColor: 'white',
                                                        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                        border: '1px solid #e2e8f0'
                                                      })
                                                    }}
                                                  />
                                                </div>
                                              </Col>
                                              <Col lg={6}>
                                                <div className="form-group mb-4">
                                                  <Label>
                                                    Seller's Broker
                                                    Representative :
                                                  </Label>
                                                  <Select
                                                    className="blue-select"
                                                    classNamePrefix="react-select"
                                                    options={sellerBrokerRepOptions}
                                                    value={sellerBrokerRepOptions.find(
                                                      opt =>
                                                        opt.value ===
                                                        validation.values
                                                          .sellerbrokerrepresenatative
                                                    )}
                                                    onChange={val =>
                                                      validation.setFieldValue(
                                                        "sellerbrokerrepresenatative",
                                                        val.value
                                                      )
                                                    }
                                                    isDisabled={isSellerBrokerRepDisabled || !validation.values.sellerbrokery}
                                                    menuPortalTarget={document.body}
                                                    menuPosition="fixed"
                                                    maxMenuHeight={300}
                                                    styles={{
                                                      menuPortal: (base) => ({ 
                                                        ...base, 
                                                        zIndex: 9999,
                                                        backgroundColor: 'white'
                                                      }),
                                                      menu: (base) => ({
                                                        ...base,
                                                        backgroundColor: 'white',
                                                        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                        border: '1px solid #e2e8f0'
                                                      })
                                                    }}
                                                  />
                                                </div>
                                              </Col>
                                            </Row>

                                            <Row>
                                              <Col lg={6}>
                                                <div className="form-group mb-4">
                                                  <Label>
                                                    Buyer's Broker :
                                                  </Label>
                                                  <Select
                                                    className="blue-select"
                                                    classNamePrefix="react-select"
                                                    options={buyerBrokerOptions}
                                                    value={buyerBrokerOptions.find(
                                                      opt =>
                                                        opt.value ===
                                                        validation.values
                                                          .buyerbroker
                                                    )}
                                                    onChange={val =>
                                                      handleBuyerBrokerChange(val.value)
                                                    }
                                                    isDisabled={isBuyerBrokerDisabled}
                                                    menuPortalTarget={document.body}
                                                    menuPosition="fixed"
                                                    maxMenuHeight={300}
                                                    styles={{
                                                      menuPortal: (base) => ({ 
                                                        ...base, 
                                                        zIndex: 9999,
                                                        backgroundColor: 'white'
                                                      }),
                                                      menu: (base) => ({
                                                        ...base,
                                                        backgroundColor: 'white',
                                                        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                        border: '1px solid #e2e8f0'
                                                      })
                                                    }}
                                                  />
                                                </div>
                                              </Col>
                                              <Col lg={6}>
                                                <div className="form-group mb-4">
                                                  <Label>
                                                    Buyer's Broker
                                                    Representative :
                                                  </Label>
                                                  <Select
                                                    className="blue-select"
                                                    classNamePrefix="react-select"
                                                    options={buyerBrokerRepOptions}
                                                    value={buyerBrokerRepOptions.find(
                                                      opt =>
                                                        opt.value ===
                                                        validation.values
                                                          .buyerbrokerrepresenatative
                                                    )}
                                                    onChange={val =>
                                                      validation.setFieldValue(
                                                        "buyerbrokerrepresenatative",
                                                        val.value
                                                      )
                                                    }
                                                    isDisabled={isBuyerBrokerRepDisabled || !validation.values.buyerbroker}
                                                    menuPortalTarget={document.body}
                                                    menuPosition="fixed"
                                                    maxMenuHeight={300}
                                                    styles={{
                                                      menuPortal: (base) => ({ 
                                                        ...base, 
                                                        zIndex: 9999,
                                                        backgroundColor: 'white'
                                                      }),
                                                      menu: (base) => ({
                                                        ...base,
                                                        backgroundColor: 'white',
                                                        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                        border: '1px solid #e2e8f0'
                                                      })
                                                    }}
                                                  />
                                                </div>
                                              </Col>
                                            </Row>
                                          </>
                                        )}

                                        <div className="d-flex justify-content-between">
                                          <Button color="secondary" onClick={() => handleBack(2)}>Back</Button>
                                          <Button color="primary" className="btn-action" onClick={() => handleNext(4)}>Continue</Button>
                                        </div>
                                      </div>
                                    </Collapse>
                                  </div>

                                  {/* ================= SECTION 4: Commodity Details ================= */}
                                  <div style={styles.accordionItem}>
                                    <div
                                      style={{ ...styles.header, ...(accordionTab === 4 ? styles.headerActive : {}) }}
                                      onClick={() => toggleAccordion(4)}
                                    >
                                      <div>
                                        <span style={{ ...styles.stepNumber, ...getStepStyle(4, "commodity") }}>
                                          {getStepNumber(4)}
                                        </span>
                                        Commodity Details
                                      </div>
                                      <i className={`bx ${accordionTab === 4 ? "bx-minus" : "bx-plus"}`} style={{ fontSize: "20px" }}></i>
                                    </div>

                                    <Collapse isOpen={accordionTab === 4}>
                                      <div className="p-4">
                                        <Row>
                                          <Col lg={4}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Commodity{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={commodityOptions}
                                                value={commodityOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values.commodity
                                                )}
                                                onChange={val => {
                                                  validation.setFieldValue(
                                                    "commodity",
                                                    val.value
                                                  )
                                                  // Reset subcategory and variety when commodity changes
                                                  validation.setFieldValue("subcategory", "")
                                                  validation.setFieldValue("jins", "")
                                                  // Clear the saved main form options
                                                  setMainFormSubcategoryOptions([])
                                                  setMainFormJinsOptions([])
                                                  // Fetch subcategories for selected commodity
                                                  dispatch(getSubcategories(val.value))
                                                }}
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched.commodity &&
                                                validation.errors.commodity && (
                                                  <div className="text-danger mt-1">
                                                    {
                                                      validation.errors
                                                        .commodity
                                                    }
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                          <Col lg={4}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Subcategory{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={subcategoryOptions}
                                                value={subcategoryOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values.subcategory
                                                )}
                                                onChange={val => {
                                                  validation.setFieldValue(
                                                    "subcategory",
                                                    val.value
                                                  )
                                                  // Reset variety when subcategory changes
                                                  validation.setFieldValue("jins", "")
                                                  // Fetch varieties for selected subcategory
                                                  dispatch(getVarieties(val.value))
                                                }}
                                                isDisabled={!validation.values.commodity}
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched.subcategory &&
                                                validation.errors.subcategory && (
                                                  <div className="text-danger mt-1">
                                                    {
                                                      validation.errors
                                                        .subcategory
                                                    }
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                          <Col lg={4}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Variety / Jins{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={jinsOptions}
                                                value={jinsOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values.jins
                                                )}
                                                onChange={val =>
                                                  validation.setFieldValue(
                                                    "jins",
                                                    val.value
                                                  )
                                                }
                                                isDisabled={!validation.values.subcategory}
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched.jins &&
                                                validation.errors.jins && (
                                                  <div className="text-danger mt-1">
                                                    {validation.errors.jins}
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                        </Row>
                                        
                                        <Row>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Specification and Rebate Schedule{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={
                                                  specificationrebatescheduleOptions
                                                }
                                                value={specificationrebatescheduleOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values
                                                      .specificationrebateschedule
                                                )}
                                                onChange={val => {
                                                  validation.setFieldValue(
                                                    "specificationrebateschedule",
                                                    val.value
                                                  )
                                                  // Reset conditional fields
                                                  validation.setFieldValue("quality_rebate_schedule_id", "")
                                                  validation.setFieldValue("spec_file_path", "")
                                                  setUploadedSpecFile(null)
                                                }}
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched
                                                .specificationrebateschedule &&
                                                validation.errors
                                                  .specificationrebateschedule && (
                                                  <div className="text-danger mt-1">
                                                    {
                                                      validation.errors
                                                        .specificationrebateschedule
                                                    }
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                          
                                          {/* Conditional field: Select from Quality Rebate Schedule List */}
                                          {validation.values.specificationrebateschedule === "QualityAndRebateScheduleList" && (
                                            <Col lg={6}>
                                              <div className="form-group mb-4">
                                                <Label>
                                                  Select Quality Rebate Schedule{" "}
                                                  <span className="text-danger">*</span> :
                                                </Label>
                                                <Select
                                                  className="blue-select"
                                                  classNamePrefix="react-select"
                                                  options={qualityRebateScheduleOptions}
                                                  value={qualityRebateScheduleOptions.find(
                                                    opt => opt.value === validation.values.quality_rebate_schedule_id
                                                  )}
                                                  onChange={val =>
                                                    validation.setFieldValue(
                                                      "quality_rebate_schedule_id",
                                                      val.value
                                                    )
                                                  }
                                                  menuPortalTarget={document.body}
                                                  menuPosition="fixed"
                                                  maxMenuHeight={300}
                                                  styles={{
                                                    menuPortal: (base) => ({ 
                                                      ...base, 
                                                      zIndex: 9999,
                                                      backgroundColor: 'white'
                                                    }),
                                                    menu: (base) => ({
                                                      ...base,
                                                      backgroundColor: 'white',
                                                      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                      border: '1px solid #e2e8f0'
                                                    })
                                                  }}
                                                />
                                                {validation.touched.quality_rebate_schedule_id &&
                                                  validation.errors.quality_rebate_schedule_id && (
                                                    <div className="text-danger mt-1">
                                                      {validation.errors.quality_rebate_schedule_id}
                                                    </div>
                                                  )}
                                              </div>
                                            </Col>
                                          )}

                                          {/* Conditional field: Browse and Upload Document */}
                                          {validation.values.specificationrebateschedule === "manual" && (
                                            <Col lg={6}>
                                              <div className="form-group mb-4">
                                                <Label>
                                                  Upload Specification Document{" "}
                                                  <span className="text-danger">*</span> :
                                                </Label>
                                                <Input
                                                  type="file"
                                                  accept=".pdf,.doc,.docx"
                                                  onChange={(e) => {
                                                    const file = e.target.files[0]
                                                    if (file) {
                                                      setUploadedSpecFile(file)
                                                      validation.setFieldValue("spec_file_path", file.name)
                                                    }
                                                  }}
                                                />
                                                {uploadedSpecFile && (
                                                  <div className="text-success mt-1">
                                                    Selected: {uploadedSpecFile.name}
                                                  </div>
                                                )}
                                                {validation.touched.spec_file_path &&
                                                  validation.errors.spec_file_path && (
                                                    <div className="text-danger mt-1">
                                                      {validation.errors.spec_file_path}
                                                    </div>
                                                  )}
                                              </div>
                                            </Col>
                                          )}

                                          <Col lg={3}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Quantity{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Input
                                                type="number"
                                                name="quantity"
                                                placeholder="Enter quantity"
                                                value={validation.values.quantity}
                                                onChange={validation.handleChange}
                                                onBlur={validation.handleBlur}
                                                invalid={
                                                  validation.touched.quantity &&
                                                  validation.errors.quantity
                                                    ? true
                                                    : false
                                                }
                                              />
                                              {validation.touched.quantity &&
                                                validation.errors.quantity && (
                                                  <div className="text-danger mt-1">
                                                    {validation.errors.quantity}
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                          <Col lg={3}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Per{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={priceperOptions}
                                                value={priceperOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values.quantity_unit
                                                )}
                                                onChange={val =>
                                                  validation.setFieldValue(
                                                    "quantity_unit",
                                                    val.value
                                                  )
                                                }
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched.quantity_unit &&
                                                validation.errors.quantity_unit && (
                                                  <div className="text-danger mt-1">
                                                    {validation.errors.quantity_unit}
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                        </Row>
                                        <Row>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Quantity Tolerance (Percentage +/-){" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Input
                                                type="text"
                                                name="quantity_tolerance"
                                                placeholder="Enter quantity tolerance"
                                                value={validation.values.quantity_tolerance}
                                                onChange={validation.handleChange}
                                                onBlur={validation.handleBlur}
                                                invalid={
                                                  validation.touched.quantity_tolerance &&
                                                  validation.errors.quantity_tolerance
                                                    ? true
                                                    : false
                                                }
                                              />
                                              {validation.touched.quantity_tolerance &&
                                                validation.errors.quantity_tolerance && (
                                                  <div className="text-danger mt-1">
                                                    {validation.errors.quantity_tolerance}
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                        </Row>
                                        <Row>
                                          <Col lg={4}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Price{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                : Rs :
                                              </Label>
                                              <InputGroup className="blue-input-group">
                                              <Input
                                                type="text"
                                                name="price"
                                                className="form-control blue-input"
                                                value={validation.values.price}
                                                onChange={
                                                  validation.handleChange
                                                }
                                                onBlur={validation.handleBlur}
                                              />
                                              </InputGroup>
                                              {validation.touched.price &&
                                                validation.errors.price && (
                                                  <div className="text-danger mt-1">
                                                    {validation.errors.price}
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                          <Col lg={2}>
                                            <div className="form-group mb-4">
                                              <Label>Per :</Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={priceperOptions}
                                                value={priceperOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values.priceper
                                                )}
                                                onChange={val =>
                                                  validation.setFieldValue(
                                                    "priceper",
                                                    val.value
                                                  )
                                                }
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                            </div>
                                          </Col>
                                        </Row>
                                        
                                        {/* Additional Commodity Items */}
                                        {commodityItems.slice(1).map((item, index) => (
                                          <div key={item.id} className="border rounded p-3 mb-3" style={{ backgroundColor: '#f8f9fa' }}>
                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                              <h6 className="mb-0">Commodity Item #{index + 2}</h6>
                                              <Button 
                                                color="danger" 
                                                size="sm"
                                                onClick={() => handleRemoveCommodityItem(item.id)}
                                              >
                                                <i className="bx bx-trash"></i> Remove
                                              </Button>
                                            </div>
                                            
                                            <Row>
                                              <Col lg={4}>
                                                <div className="form-group mb-4">
                                                  <Label>Commodity <span className="text-danger">*</span> :</Label>
                                                  <Select
                                                    className="blue-select"
                                                    classNamePrefix="react-select"
                                                    options={commodityOptions}
                                                    value={commodityOptions.find(opt => opt.value === item.commodity)}
                                                    onChange={val => handleCommodityChange(item.id, val.value)}
                                                    menuPortalTarget={document.body}
                                                    menuPosition="fixed"
                                                    maxMenuHeight={300}
                                                    styles={{
                                                      menuPortal: (base) => ({ ...base, zIndex: 9999, backgroundColor: 'white' }),
                                                      menu: (base) => ({ ...base, backgroundColor: 'white', boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)', border: '1px solid #e2e8f0' })
                                                    }}
                                                  />
                                                </div>
                                              </Col>
                                              <Col lg={4}>
                                                <div className="form-group mb-4">
                                                  <Label>Subcategory <span className="text-danger">*</span> :</Label>
                                                  <Select
                                                    className="blue-select"
                                                    classNamePrefix="react-select"
                                                    options={item.subcategoryOptions}
                                                    value={item.subcategoryOptions.find(opt => opt.value === item.subcategory)}
                                                    onChange={val => handleSubcategoryChange(item.id, val.value)}
                                                    isDisabled={!item.commodity}
                                                    menuPortalTarget={document.body}
                                                    menuPosition="fixed"
                                                    maxMenuHeight={300}
                                                    styles={{
                                                      menuPortal: (base) => ({ ...base, zIndex: 9999, backgroundColor: 'white' }),
                                                      menu: (base) => ({ ...base, backgroundColor: 'white', boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)', border: '1px solid #e2e8f0' })
                                                    }}
                                                  />
                                                </div>
                                              </Col>
                                              <Col lg={4}>
                                                <div className="form-group mb-4">
                                                  <Label>Variety/Jins <span className="text-danger">*</span> :</Label>
                                                  <Select
                                                    className="blue-select"
                                                    classNamePrefix="react-select"
                                                    options={item.varietyOptions}
                                                    value={item.varietyOptions.find(opt => opt.value === item.jins)}
                                                    onChange={val => handleCommodityItemChange(item.id, 'jins', val.value)}
                                                    isDisabled={!item.subcategory}
                                                    menuPortalTarget={document.body}
                                                    menuPosition="fixed"
                                                    maxMenuHeight={300}
                                                    styles={{
                                                      menuPortal: (base) => ({ ...base, zIndex: 9999, backgroundColor: 'white' }),
                                                      menu: (base) => ({ ...base, backgroundColor: 'white', boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)', border: '1px solid #e2e8f0' })
                                                    }}
                                                  />
                                                </div>
                                              </Col>
                                            </Row>
                                            
                                            <Row>
                                              <Col lg={12}>
                                                <div className="form-group mb-4">
                                                  <Label>Specification/Rebate Schedule <span className="text-danger">*</span> :</Label>
                                                  <Select
                                                    className="blue-select"
                                                    classNamePrefix="react-select"
                                                    options={specificationrebatescheduleOptions}
                                                    value={specificationrebatescheduleOptions.find(opt => opt.value === item.specificationrebateschedule)}
                                                    onChange={val => {
                                                      handleCommodityItemChange(item.id, 'specificationrebateschedule', val.value)
                                                      handleCommodityItemChange(item.id, 'quality_rebate_schedule_id', '')
                                                      handleCommodityItemChange(item.id, 'spec_file_path', '')
                                                      handleCommodityItemChange(item.id, 'uploadedFile', null)
                                                    }}
                                                    menuPortalTarget={document.body}
                                                    menuPosition="fixed"
                                                    maxMenuHeight={300}
                                                    styles={{
                                                      menuPortal: (base) => ({ ...base, zIndex: 9999, backgroundColor: 'white' }),
                                                      menu: (base) => ({ ...base, backgroundColor: 'white', boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)', border: '1px solid #e2e8f0' })
                                                    }}
                                                  />
                                                </div>
                                              </Col>
                                            </Row>
                                            
                                            {item.specificationrebateschedule === "As is where is basis" && (
                                              <Row>
                                                <Col lg={12}>
                                                  <div className="alert alert-info">
                                                    Specification: As Is
                                                  </div>
                                                </Col>
                                              </Row>
                                            )}
                                            
                                            {item.specificationrebateschedule === "QualityAndRebateScheduleList" && (
                                              <Row>
                                                <Col lg={6}>
                                                  <div className="form-group mb-4">
                                                    <Label>Select Schedule <span className="text-danger">*</span> :</Label>
                                                    <Select
                                                      className="blue-select"
                                                      classNamePrefix="react-select"
                                                      options={qualityRebateScheduleOptions}
                                                      value={qualityRebateScheduleOptions.find(opt => opt.value === item.quality_rebate_schedule_id)}
                                                      onChange={val => handleCommodityItemChange(item.id, 'quality_rebate_schedule_id', val.value)}
                                                      menuPortalTarget={document.body}
                                                      menuPosition="fixed"
                                                      maxMenuHeight={300}
                                                      styles={{
                                                        menuPortal: (base) => ({ ...base, zIndex: 9999, backgroundColor: 'white' }),
                                                        menu: (base) => ({ ...base, backgroundColor: 'white', boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)', border: '1px solid #e2e8f0' })
                                                      }}
                                                    />
                                                  </div>
                                                </Col>
                                              </Row>
                                            )}
                                            
                                            {item.specificationrebateschedule === "manual" && (
                                              <Row>
                                                <Col lg={6}>
                                                  <div className="form-group mb-4">
                                                    <Label>Upload Specification Document <span className="text-danger">*</span> :</Label>
                                                    <Input
                                                      type="file"
                                                      accept=".pdf,.doc,.docx"
                                                      onChange={(e) => {
                                                        const file = e.target.files[0]
                                                        if (file) {
                                                          handleCommodityItemChange(item.id, 'uploadedFile', file)
                                                          handleCommodityItemChange(item.id, 'spec_file_path', file.name)
                                                        }
                                                      }}
                                                    />
                                                    {item.uploadedFile && (
                                                      <div className="text-success mt-1">
                                                        Selected: {item.uploadedFile.name}
                                                      </div>
                                                    )}
                                                  </div>
                                                </Col>
                                              </Row>
                                            )}
                                            
                                            <Row>
                                              <Col lg={3}>
                                                <div className="form-group mb-4">
                                                  <Label>Quantity <span className="text-danger">*</span> :</Label>
                                                  <Input
                                                    type="text"
                                                    value={item.quantity}
                                                    onChange={e => handleCommodityItemChange(item.id, 'quantity', e.target.value)}
                                                  />
                                                </div>
                                              </Col>
                                              <Col lg={3}>
                                                <div className="form-group mb-4">
                                                  <Label>Unit <span className="text-danger">*</span> :</Label>
                                                  <Select
                                                    className="blue-select"
                                                    classNamePrefix="react-select"
                                                    options={priceperOptions}
                                                    value={priceperOptions.find(opt => opt.value === item.quantity_unit)}
                                                    onChange={val => handleCommodityItemChange(item.id, 'quantity_unit', val.value)}
                                                    menuPortalTarget={document.body}
                                                    menuPosition="fixed"
                                                    maxMenuHeight={300}
                                                    styles={{
                                                      menuPortal: (base) => ({ ...base, zIndex: 9999, backgroundColor: 'white' }),
                                                      menu: (base) => ({ ...base, backgroundColor: 'white', boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)', border: '1px solid #e2e8f0' })
                                                    }}
                                                  />
                                                </div>
                                              </Col>
                                              <Col lg={6}>
                                                <div className="form-group mb-4">
                                                  <Label>Quantity Tolerance (Percentage +/-) <span className="text-danger">*</span> :</Label>
                                                  <Input
                                                    type="text"
                                                    value={item.quantity_tolerance}
                                                    onChange={e => handleCommodityItemChange(item.id, 'quantity_tolerance', e.target.value)}
                                                  />
                                                </div>
                                              </Col>
                                            </Row>
                                            
                                            <Row>
                                              <Col lg={4}>
                                                <div className="form-group mb-4">
                                                  <Label>Price <span className="text-danger">*</span> : Rs :</Label>
                                                  <Input
                                                    type="text"
                                                    value={item.price}
                                                    onChange={e => handleCommodityItemChange(item.id, 'price', e.target.value)}
                                                  />
                                                </div>
                                              </Col>
                                              <Col lg={2}>
                                                <div className="form-group mb-4">
                                                  <Label>Per :</Label>
                                                  <Select
                                                    className="blue-select"
                                                    classNamePrefix="react-select"
                                                    options={priceperOptions}
                                                    value={priceperOptions.find(opt => opt.value === item.priceper)}
                                                    onChange={val => handleCommodityItemChange(item.id, 'priceper', val.value)}
                                                    menuPortalTarget={document.body}
                                                    menuPosition="fixed"
                                                    maxMenuHeight={300}
                                                    styles={{
                                                      menuPortal: (base) => ({ ...base, zIndex: 9999, backgroundColor: 'white' }),
                                                      menu: (base) => ({ ...base, backgroundColor: 'white', boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)', border: '1px solid #e2e8f0' })
                                                    }}
                                                  />
                                                </div>
                                              </Col>
                                            </Row>
                                          </div>
                                        ))}
                                        
                                        {/* Add More Commodity Button */}
                                        <Row className="mt-3">
                                          <Col lg={12}>
                                            <Button 
                                              color="success" 
                                              outline
                                              onClick={handleAddCommodityItem}
                                              className="mb-3"
                                            >
                                              <i className="bx bx-plus"></i> Add More Commodity
                                            </Button>
                                          </Col>
                                        </Row>
                                        
                                        <div className="d-flex justify-content-between">
                                          <Button color="secondary" onClick={() => handleBack(3)}>Back</Button>
                                          <Button color="primary" className="btn-action" onClick={() => handleNext(5)}>Continue</Button>
                                        </div>
                                      </div>
                                    </Collapse>
                                  </div>

                                  {/* ================= SECTION 5: Logistic & Delivery ================= */}
                                  <div style={styles.accordionItem}>
                                    <div
                                      style={{ ...styles.header, ...(accordionTab === 5 ? styles.headerActive : {}) }}
                                      onClick={() => toggleAccordion(5)}
                                    >
                                      <div>
                                        <span style={{ ...styles.stepNumber, ...getStepStyle(5, "delivery") }}>
                                          {getStepNumber(5)}
                                        </span>
                                        Logistic & Delivery
                                      </div>
                                      <i className={`bx ${accordionTab === 5 ? "bx-minus" : "bx-plus"}`} style={{ fontSize: "20px" }}></i>
                                    </div>

                                    <Collapse isOpen={accordionTab === 5}>
                                      <div className="p-4">
                                        <Row>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Incoterm{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={filteredIncotermOptions}
                                                value={filteredIncotermOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values.incoterm
                                                )}
                                                onChange={val => {
                                                  validation.setFieldValue(
                                                    "incoterm",
                                                    val.value
                                                  )
                                                  // Auto-select Delivery Basis based on Incoterm
                                                  if (val.value === "FOR") {
                                                    validation.setFieldValue("deliverybasis", "Unloading")
                                                  } else if (val.value === "Ex-Work") {
                                                    validation.setFieldValue("deliverybasis", "Loading")
                                                  }
                                                }}
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched.incoterm &&
                                                validation.errors.incoterm && (
                                                  <div className="text-danger mt-1">
                                                    {validation.errors.incoterm}
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Origin/Loading location{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={designOptions}
                                                value={designOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values.design
                                                )}
                                                onChange={val =>
                                                  validation.setFieldValue(
                                                    "design",
                                                    val.value
                                                  )
                                                }
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched.design &&
                                                validation.errors.design && (
                                                  <div className="text-danger mt-1">
                                                    {validation.errors.design}
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                        </Row>

                                        <Row>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Destination/Unloading Location{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={destinationOptions}
                                                value={destinationOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values
                                                      .destination
                                                )}
                                                onChange={val =>
                                                  validation.setFieldValue(
                                                    "destination",
                                                    val.value
                                                  )
                                                }
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched.destination &&
                                                validation.errors
                                                  .destination && (
                                                  <div className="text-danger mt-1">
                                                    {
                                                      validation.errors
                                                        .destination
                                                    }
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                        </Row>

                                        <Row>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Delivery Period{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                : From
                                              </Label>
                                              <InputGroup className="blue-input-group">

                                              <Input
                                                type="date"
                                                name="deliveryperiod_from"
                                                className="form-control blue-input"
                                                value={
                                                  validation.values
                                                    .deliveryperiod_from
                                                }
                                                onChange={(e) => {
                                                  validation.handleChange(e)
                                                  const fromDate = new Date(e.target.value)
                                                  const toDate = new Date(validation.values.deliveryperiod_to)
                                                  if (e.target.value && validation.values.deliveryperiod_to && !isNaN(fromDate) && !isNaN(toDate)) {
                                                    const diffTime = Math.abs(toDate - fromDate)
                                                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
                                                    setDeliveryPeriodDays(diffDays)
                                                  } else {
                                                    setDeliveryPeriodDays(0)
                                                  }
                                                }}
                                                onBlur={validation.handleBlur}
                                              />
                                              </InputGroup>
                                            </div>
                                          </Col>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>TO :</Label>
                                              <InputGroup className="blue-input-group">
                                              <Input
                                                type="date"
                                                name="deliveryperiod_to"
                                                className="form-control blue-input"
                                                value={
                                                  validation.values
                                                    .deliveryperiod_to
                                                }
                                                onChange={(e) => {
                                                  validation.handleChange(e)
                                                  const fromDate = new Date(validation.values.deliveryperiod_from)
                                                  const toDate = new Date(e.target.value)
                                                  if (validation.values.deliveryperiod_from && e.target.value && !isNaN(fromDate) && !isNaN(toDate)) {
                                                    const diffTime = Math.abs(toDate - fromDate)
                                                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
                                                    setDeliveryPeriodDays(diffDays)
                                                  } else {
                                                    setDeliveryPeriodDays(0)
                                                  }
                                                }}
                                                onBlur={validation.handleBlur}
                                              />
                                              </InputGroup>
                                              {deliveryPeriodDays > 0 && (
                                                <div className="text-info mt-2">
                                                  <strong>Number of Days: {deliveryPeriodDays}</strong>
                                                </div>
                                              )}
                                            </div>
                                          </Col>
                                        </Row>

                                        <Row>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Delivery Basis{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={deliverybasisOptions}
                                                value={deliverybasisOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values
                                                      .deliverybasis
                                                )}
                                                onChange={val =>
                                                  validation.setFieldValue(
                                                    "deliverybasis",
                                                    val.value
                                                  )
                                                }
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched
                                                .deliverybasis &&
                                                validation.errors
                                                  .deliverybasis && (
                                                  <div className="text-danger mt-1">
                                                    {
                                                      validation.errors
                                                        .deliverybasis
                                                    }
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Place for Final Quantity and
                                                Quality{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={
                                                  finalquantityandqualityOptions
                                                }
                                                value={finalquantityandqualityOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values
                                                      .finalquantityandquality
                                                )}
                                                onChange={val =>
                                                  validation.setFieldValue(
                                                    "finalquantityandquality",
                                                    val.value
                                                  )
                                                }
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                              {validation.touched
                                                .finalquantityandquality &&
                                                validation.errors
                                                  .finalquantityandquality && (
                                                  <div className="text-danger mt-1">
                                                    {
                                                      validation.errors
                                                        .finalquantityandquality
                                                    }
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                        </Row>
                                        <div className="d-flex justify-content-between">
                                          <Button color="secondary" onClick={() => handleBack(4)}>Back</Button>
                                          <Button color="primary" className="btn-action" onClick={() => handleNext(6)}>Continue</Button>
                                        </div>
                                      </div>
                                    </Collapse>
                                  </div>

                                  {/* ================= SECTION : Financials ================= */}
                                  <div style={styles.accordionItem}>
                                    <div
                                      style={{ ...styles.header, ...(accordionTab === 6 ? styles.headerActive : {}) }}
                                      onClick={() => toggleAccordion(6)}
                                    >
                                      <div>
                                        <span style={{ ...styles.stepNumber, ...getStepStyle(6, "financials") }}>
                                          {getStepNumber(6)}
                                        </span>
                                        Financials
                                      </div>
                                      <i className={`bx ${accordionTab === 6 ? "bx-minus" : "bx-plus"}`} style={{ fontSize: "20px" }}></i>
                                    </div>

                                    <Collapse isOpen={accordionTab === 6}>
                                      <div className="p-4">
                                        <Row>
                                          <Col lg={6}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Payment Term{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <Input
                                                type="text"
                                                name="payment_term"
                                                placeholder="Enter payment term"
                                                value={validation.values.payment_term}
                                                onChange={validation.handleChange}
                                                onBlur={validation.handleBlur}
                                                invalid={
                                                  validation.touched.payment_term &&
                                                  validation.errors.payment_term
                                                    ? true
                                                    : false
                                                }
                                              />
                                              {validation.touched.payment_term &&
                                                validation.errors.payment_term && (
                                                  <div className="text-danger mt-1">
                                                    {validation.errors.payment_term}
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                        </Row>

                                        <Row>
                                          <Col lg={4}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Free Time{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <InputGroup className="blue-input-group">
                                              <Input
                                                type="text"
                                                name="fulltime" // Fixed Name
                                                className="form-control blue-input"
                                                value={
                                                  validation.values.fulltime
                                                }
                                                onChange={
                                                  validation.handleChange
                                                }
                                                onBlur={validation.handleBlur}
                                              />
                                              </InputGroup>
                                              {validation.touched.fulltime &&
                                                validation.errors.fulltime && (
                                                  <div className="text-danger mt-1">
                                                    {validation.errors.fulltime}
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                          <Col lg={2}>
                                            <div className="form-group mb-4">
                                              <Label>Per :</Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={perOptions}
                                                value={perOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values
                                                      .fulltimeper
                                                )}
                                                onChange={val =>
                                                  validation.setFieldValue(
                                                    "fulltimeper",
                                                    val.value
                                                  )
                                                }
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                            </div>
                                          </Col>
                                          <Col lg={4}>
                                            <div className="form-group mb-4">
                                              <Label>
                                                Demurrage{" "}
                                                <span className="text-danger">
                                                  *
                                                </span>{" "}
                                                :
                                              </Label>
                                              <InputGroup className="blue-input-group">
                                              <Input
                                                type="text"
                                                name="demurrage" // Fixed Name
                                                className="form-control blue-input"
                                                value={
                                                  validation.values.demurrage
                                                }
                                                onChange={
                                                  validation.handleChange
                                                }
                                                onBlur={validation.handleBlur}
                                              />
                                              </InputGroup>
                                              {validation.touched.demurrage &&
                                                validation.errors.demurrage && (
                                                  <div className="text-danger mt-1">
                                                    {
                                                      validation.errors
                                                        .demurrage
                                                    }
                                                  </div>
                                                )}
                                            </div>
                                          </Col>
                                          <Col lg={2}>
                                            <div className="form-group mb-4">
                                              <Label>Per :</Label>
                                              <Select
                                                className="blue-select"
                                                classNamePrefix="react-select"
                                                options={perOptions}
                                                value={perOptions.find(
                                                  opt =>
                                                    opt.value ===
                                                    validation.values
                                                      .demurrageper
                                                )}
                                                onChange={val =>
                                                  validation.setFieldValue(
                                                    "demurrageper",
                                                    val.value
                                                  )
                                                }
                                                menuPortalTarget={document.body}
                                                menuPosition="fixed"
                                                maxMenuHeight={300}
                                                styles={{
                                                  menuPortal: (base) => ({ 
                                                    ...base, 
                                                    zIndex: 9999,
                                                    backgroundColor: 'white'
                                                  }),
                                                  menu: (base) => ({
                                                    ...base,
                                                    backgroundColor: 'white',
                                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                                    border: '1px solid #e2e8f0'
                                                  })
                                                }}
                                              />
                                            </div>
                                          </Col>
                                        </Row>

                                        <Row>
                                          <Col lg={12}>
                                            <div className="form-group mb-4">
                                              <Label>Other Terms :</Label>
                                              <InputGroup className="blue-input-group">
                                              <Input
                                                type="text"
                                                name="terms" // Fixed Name
                                                className="form-control blue-input"
                                                placeholder="Any discount/any T&C"
                                                value={validation.values.terms}
                                                onChange={
                                                  validation.handleChange
                                                }
                                                onBlur={validation.handleBlur}
                                              />
                                              </InputGroup>
                                            </div>
                                          </Col>
                                        </Row>

                          
                                      </div>
                                    </Collapse>
                                  </div>

                                  <div className="d-flex justify-content-between mt-4">
                                    <Button
                                      color="secondary"
                                      onClick={() => handleBack(5)}
                                    >
                                      Back
                                    </Button>
                                    <Button
                                      color="primary"
                                      onClick={() => setShowPreview(true)}
                                      className="w-md btn-lg btn-action"
                                      disabled={!isFormValid()}
                                    >
                                      Preview
                                    </Button>
                                  </div>
                                </Form>
                                
                                {/* Preview Modal */}
                                {showPreview && (
                                  <div 
                                    className="modal fade show d-block" 
                                    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
                                    onClick={() => setShowPreview(false)}
                                  >
                                    <div 
                                      className="modal-dialog modal-xl modal-dialog-scrollable"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <div className="modal-content">
                                        <div className="modal-header">
                                          <h5 className="modal-title">Contract Preview</h5>
                                          <button type="button" className="btn-close" onClick={() => setShowPreview(false)}></button>
                                        </div>
                                        <div className="modal-body">
                                          <SimpleBar style={{ maxHeight: '70vh' }}>
                                            <div className="p-3">
                                              {/* Entity Details */}
                                              <h6 className="bg-light p-2 mb-3">Entity Information</h6>
                                              <Row className="mb-3">
                                                <Col md={6}>
                                                  <strong>Selected Entity:</strong> {entityOptions.find(e => e.value === validation.values.addEntity)?.label || 'N/A'}
                                                </Col>
                                                {activeTab === "1" && (
                                                  <Col md={6}>
                                                    <strong>Your are Broker for:</strong> {validation.values.yourarebrokerfor || 'N/A'}
                                                  </Col>
                                                )}
                                              </Row>

                                              {/* Transport Details */}
                                              <h6 className="bg-light p-2 mb-3">Transport Information</h6>
                                              <Row className="mb-3">
                                                <Col md={6}>
                                                  <strong>Transportation By:</strong> {validation.values.transportationby || 'N/A'}
                                                </Col>
                                              </Row>

                                              {/* Parties Details */}
                                              <h6 className="bg-light p-2 mb-3">Parties Information</h6>
                                              <Row className="mb-3">
                                                <Col md={6}>
                                                  <strong>Seller:</strong> {partyOptions.find(p => p.value === validation.values.seller)?.label || 'N/A'}
                                                </Col>
                                                <Col md={6}>
                                                  <strong>Seller Representative:</strong> {sellerRepOptions.find(r => r.value === validation.values.sellerrepresenatative)?.label || 'N/A'}
                                                </Col>
                                              </Row>
                                              <Row className="mb-3">
                                                <Col md={6}>
                                                  <strong>Buyer:</strong> {partyOptions.find(p => p.value === validation.values.buyer)?.label || 'N/A'}
                                                </Col>
                                                <Col md={6}>
                                                  <strong>Buyer Representative:</strong> {buyerRepOptions.find(r => r.value === validation.values.buyerrepresenatative)?.label || 'N/A'}
                                                </Col>
                                              </Row>
                                              {activeTab === "1" && (
                                                <>
                                                  <Row className="mb-3">
                                                    <Col md={6}>
                                                      <strong>Seller's Broker:</strong> {sellerBrokerOptions.find(b => b.value === validation.values.sellerbrokery)?.label || 'N/A'}
                                                    </Col>
                                                    <Col md={6}>
                                                      <strong>Seller Broker Rep:</strong> {sellerBrokerRepOptions.find(r => r.value === validation.values.sellerbrokerrepresenatative)?.label || 'N/A'}
                                                    </Col>
                                                  </Row>
                                                  <Row className="mb-3">
                                                    <Col md={6}>
                                                      <strong>Buyer's Broker:</strong> {buyerBrokerOptions.find(b => b.value === validation.values.buyerbroker)?.label || 'N/A'}
                                                    </Col>
                                                    <Col md={6}>
                                                      <strong>Buyer Broker Rep:</strong> {buyerBrokerRepOptions.find(r => r.value === validation.values.buyerbrokerrepresenatative)?.label || 'N/A'}
                                                    </Col>
                                                  </Row>
                                                </>
                                              )}

                                              {/* Commodity Details */}
                                              <h6 className="bg-light p-2 mb-3">Commodity Information</h6>
                                              <Row className="mb-3">
                                                <Col md={4}>
                                                  <strong>Commodity:</strong> {commodityOptions.find(c => c.value === validation.values.commodity)?.label || 'N/A'}
                                                </Col>
                                                <Col md={4}>
                                                  <strong>Subcategory:</strong> {mainFormSubcategoryOptions.find(s => s.value === validation.values.subcategory)?.label || 'N/A'}
                                                </Col>
                                                <Col md={4}>
                                                  <strong>Variety/Jins:</strong> {mainFormJinsOptions.find(j => j.value === validation.values.jins)?.label || 'N/A'}
                                                </Col>
                                              </Row>
                                              <Row className="mb-3">
                                                <Col md={6}>
                                                  <strong>Specification:</strong> {validation.values.specificationrebateschedule || 'N/A'}
                                                </Col>
                                                <Col md={6}>
                                                  <strong>Quantity:</strong> {validation.values.quantity || 'N/A'} {validation.values.quantity_unit || ''}
                                                </Col>
                                              </Row>
                                              <Row className="mb-3">
                                                <Col md={6}>
                                                  <strong>Tolerance:</strong> {validation.values.quantity_tolerance || 'N/A'}%
                                                </Col>
                                                <Col md={6}>
                                                  <strong>Price:</strong> Rs {validation.values.price || 'N/A'} per {validation.values.priceper || ''}
                                                </Col>
                                              </Row>

                                              {/* Additional Commodity Items */}
                                              {commodityItems.length > 1 && commodityItems.slice(1).map((item, index) => (
                                                <div key={item.id} className="border-top pt-3 mt-3">
                                                  <h6 className="text-muted mb-2">Additional Commodity Item #{index + 2}</h6>
                                                  <Row className="mb-2">
                                                    <Col md={4}>
                                                      <strong>Commodity:</strong> {commodityOptions.find(c => c.value === item.commodity)?.label || 'N/A'}
                                                    </Col>
                                                    <Col md={4}>
                                                      <strong>Subcategory:</strong> {item.subcategoryOptions.find(s => s.value === item.subcategory)?.label || 'N/A'}
                                                    </Col>
                                                    <Col md={4}>
                                                      <strong>Variety:</strong> {item.varietyOptions.find(v => v.value === item.jins)?.label || 'N/A'}
                                                    </Col>
                                                  </Row>
                                                  <Row className="mb-2">
                                                    <Col md={6}>
                                                      <strong>Quantity:</strong> {item.quantity || 'N/A'} {item.quantity_unit || ''}
                                                    </Col>
                                                    <Col md={6}>
                                                      <strong>Price:</strong> Rs {item.price || 'N/A'} per {item.priceper || ''}
                                                    </Col>
                                                  </Row>
                                                </div>
                                              ))}

                                              {/* Logistic & Delivery */}
                                              <h6 className="bg-light p-2 mb-3 mt-4">Logistic & Delivery</h6>
                                              <Row className="mb-3">
                                                <Col md={6}>
                                                  <strong>Incoterm:</strong> {validation.values.incoterm || 'N/A'}
                                                </Col>
                                                <Col md={6}>
                                                  <strong>Origin:</strong> {designOptions.find(d => d.value === validation.values.design)?.label || 'N/A'}
                                                </Col>
                                              </Row>
                                              <Row className="mb-3">
                                                <Col md={6}>
                                                  <strong>Destination:</strong> {destinationOptions.find(d => d.value === validation.values.destination)?.label || 'N/A'}
                                                </Col>
                                                <Col md={6}>
                                                  <strong>Delivery Period:</strong> {validation.values.deliveryperiod_from || 'N/A'} to {validation.values.deliveryperiod_to || 'N/A'}
                                                </Col>
                                              </Row>
                                              <Row className="mb-3">
                                                <Col md={6}>
                                                  <strong>Delivery Basis:</strong> {validation.values.deliverybasis || 'N/A'}
                                                </Col>
                                                <Col md={6}>
                                                  <strong>Final Quality Place:</strong> {validation.values.finalquantityandquality || 'N/A'}
                                                </Col>
                                              </Row>

                                              {/* Payment Terms */}
                                              <h6 className="bg-light p-2 mb-3 mt-4">Payment Terms</h6>
                                              <Row className="mb-3">
                                                <Col md={6}>
                                                  <strong>Payment Term:</strong> {validation.values.payment_term || 'N/A'}
                                                </Col>
                                                <Col md={6}>
                                                  <strong>Full Time:</strong> {validation.values.fulltime || 'N/A'} {validation.values.fulltimeper || ''}
                                                </Col>
                                              </Row>
                                              <Row className="mb-3">
                                                <Col md={6}>
                                                  <strong>Demurrage:</strong> {validation.values.demurrage || 'N/A'} {validation.values.demurrageper || ''}
                                                </Col>
                                                <Col md={6}>
                                                  <strong>Other Terms:</strong> {validation.values.terms || 'N/A'}
                                                </Col>
                                              </Row>
                                            </div>
                                          </SimpleBar>
                                        </div>
                                        <div className="modal-footer">
                                          <div 
                                            className="form-check me-auto" 
                                            style={{ cursor: 'pointer' }}
                                            onClick={(e) => {
                                              // Prevent if clicking on the link
                                              if (e.target.tagName === 'A') return
                                              
                                              const newValue = !acceptedTerms
                                              setAcceptedTerms(newValue)
                                            }}
                                          >
                                            <input
                                              type="checkbox"
                                              className="form-check-input"
                                              id="termsCheckbox"
                                              checked={acceptedTerms}
                                              readOnly
                                              style={{ pointerEvents: 'none' }}
                                            />
                                            <label className="form-check-label" htmlFor="termsCheckbox" style={{ cursor: 'pointer', userSelect: 'none', pointerEvents: 'none' }}>
                                              I accept the <a href="#" className="text-primary" style={{ pointerEvents: 'auto' }} onClick={(e) => e.preventDefault()}>Terms & Conditions</a>
                                            </label>
                                          </div>
                                          <Button color="secondary" onClick={() => setShowPreview(false)} disabled={loading}>
                                            Close
                                          </Button>
                                          <Button
                                            color="success"
                                            onClick={() => {
                                              console.log('Submit button clicked')
                                              console.log('acceptedTerms:', acceptedTerms)
                                              console.log('Form values:', validation.values)
                                              console.log('Form errors:', validation.errors)
                                              console.log('Form isValid:', validation.isValid)
                                              
                                              if (acceptedTerms) {
                                                console.log('Calling handleSubmit...')
                                                validation.handleSubmit()
                                              } else {
                                                alert('Please accept Terms & Conditions')
                                              }
                                            }}
                                            disabled={!acceptedTerms || loading}
                                          >
                                            {loading ? (
                                              <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                Submitting...
                                              </>
                                            ) : (
                                              'Submit Contract'
                                            )}
                                          </Button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </CardBody>
                            </Card>
                          </Col>
                        </Row>
                      </div>
                    </TabPane>
                  </TabContent>
                )}
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default withRouter(CreateNewContract)
