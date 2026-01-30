import React, { useState, useRef, useEffect } from 'react';
import {
    SafeAreaView,
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    Modal,
    FlatList,
    StyleSheet,
    TouchableWithoutFeedback,
    Platform,
    Animated,
    Dimensions,
    Easing,
    Image,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import CustomButton from '../../components/CustomButton';
import ContractSearchForm from '../../components/ContractSearchForm';
import Feather from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { 
    searchContractsRequest, 
    clearSearchResults, 
    resetSendNewInvoice 
} from '../../store/slices/invoice/sendNewInvoice/sendNewInvoiceSlice';
import { 
    sendInvoiceRequest, 
    resetSendInvoice 
} from '../../store/slices/invoice/addInvoice/sendInvoiceSlice';
import { getAllPartiesRequest } from '../../store/slices/party/allParty/allPartySlice';
import { getAllEntitiesRequest } from '../../store/slices/entity/allEntity/allEntitySlice';
import { getAllCommoditiesRequest } from '../../store/slices/commodity/allCommodity/allCommoditySlice';
import { getAllContractsRequest } from '../../store/slices/contract/allContract/allContractSlice';

const { width } = Dimensions.get('window');

const SendNewInvoice = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const { contracts, loading, error } = useSelector((state) => state.sendNewInvoice);
    const { loading: sendingInvoice, success: invoiceSent, error: invoiceError } = useSelector((state) => state.sendInvoice);
    
    // Fetch data from Redux store
    const { parties } = useSelector((state) => state.allParty);
    const { entities } = useSelector((state) => state.allEntity);
    const { commodities } = useSelector((state) => state.allCommodity);
    const { contracts: allContracts } = useSelector((state) => state.allContract);

    // Dropdown options state
    const [sellerOptions, setSellerOptions] = useState([]);
    const [buyerOptions, setBuyerOptions] = useState([]);
    const [commodityOptions, setCommodityOptions] = useState([]);

const MockSearchResults = [
    {
        id: 'CON-2025-001',
        deliveryPeriod: '10/12/2025 - 20/12/2025',
        seller: 'Alpha Traders',
        buyer: 'Beta Solutions',
        commodity: 'Wheat',
        volume: '100 MT',
        price: '₹22,000/MT',
        status: 'Active'
    },
    {
        id: 'CON-2025-002',
        deliveryPeriod: '15/01/2026 - 25/01/2026',
        seller: 'Gamma Pvt Ltd',
        buyer: 'Delta Enterprises',
        commodity: 'Rice',
        volume: '50 MT',
        price: '₹55,000/MT',
        status: 'Pending'
    },
];

    // Form State
    const [sellerName, setSellerName] = useState('');
    const [buyerName, setBuyerName] = useState('');
    const [commodity, setCommodity] = useState('');
    const [contractNo, setContractNo] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [price, setPrice] = useState('');
    const [searchParams, setSearchParams] = useState({});

    // Validation State
    const [validationError, setValidationError] = useState('');
    const [touched, setTouched] = useState(false);

    // Modal / Dropdown State
    const [modalVisible, setModalVisible] = useState(false);
    const [activeSelection, setActiveSelection] = useState('');

    // Refresh State
    const [refreshing, setRefreshing] = useState(false);

    // Invoice Modal State
    const [invoiceModalVisible, setInvoiceModalVisible] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Invoice Form Data
    const [invoiceType, setInvoiceType] = useState('Proforma Invoice');
    const [invoiceNo, setInvoiceNo] = useState('');
    const [invoiceAmount, setInvoiceAmount] = useState('');
    const [invoiceDate, setInvoiceDate] = useState(''); // YYYY-MM-DD
    const [paymentDueDate, setPaymentDueDate] = useState(''); // YYYY-MM-DD

    // Upload State
    const [uploadedImage, setUploadedImage] = useState(null);

    // Date Picker State
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [activeDateField, setActiveDateField] = useState(''); // 'from', 'to', 'invoice', 'payment'
    const [pickerDate, setPickerDate] = useState(new Date());

    // Fetch initial data on mount
    useEffect(() => {
        dispatch(getAllPartiesRequest());
        dispatch(getAllEntitiesRequest());
        dispatch(getAllCommoditiesRequest());
        dispatch(getAllContractsRequest());
    }, [dispatch]);

    // Load latest 10 active contracts by default
    useEffect(() => {
        if (allContracts && allContracts.length > 0 && !contracts.length && !loading) {
            const activeContracts = allContracts
                .filter(contract => contract.status === 'active' || contract.status === 'Active')
                .slice(0, 10);
            
            if (activeContracts.length > 0) {
                dispatch({
                    type: 'sendNewInvoice/searchContractsSuccess',
                    payload: activeContracts
                });
            }
        }
    }, [allContracts, contracts.length, loading, dispatch]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            dispatch(resetSendNewInvoice());
            dispatch(resetSendInvoice());
        };
    }, [dispatch]);

    // Handle invoice send success/error
    useEffect(() => {
        if (invoiceSent) {
            handleCloseInvoiceModal();
            alert('Invoice sent successfully!');
            
            // Reset form fields
            setInvoiceType('Proforma Invoice');
            setInvoiceNo('');
            setInvoiceAmount('');
            setInvoiceDate('');
            setPaymentDueDate('');
            setUploadedImage(null);
            setSelectedContract(null);
            
            // Reset send invoice state
            dispatch(resetSendInvoice());
            
            // Refresh contracts list
            if (searchParams && Object.keys(searchParams).length > 0) {
                dispatch(searchContractsRequest(searchParams));
            }
        }
        
        if (invoiceError) {
            alert(`Error: ${invoiceError}`);
            dispatch(resetSendInvoice());
        }
    }, [invoiceSent, invoiceError, dispatch]);

    // Update seller and buyer options from parties and entities
    useEffect(() => {
        const options = [];
        
        // Add parties
        if (parties && parties.length > 0) {
            const partyOpts = parties.map(party => ({
                title: party.party_name || party.name,
                id: party.id
            }));
            options.push(...partyOpts);
        }
        
        // Add entities
        if (entities && entities.length > 0) {
            const entityOpts = entities.map(entity => ({
                title: entity.entity_name || entity.name,
                id: entity.id
            }));
            options.push(...entityOpts);
        }
        
        setSellerOptions(options);
        setBuyerOptions(options);
    }, [parties, entities]);

    // Update commodity options
    useEffect(() => {
        if (commodities && commodities.length > 0) {
            const opts = commodities.map(commodity => ({
                title: commodity.category_name || commodity.commodity_name || commodity.name,
                id: commodity.id
            }));
            setCommodityOptions(opts);
        } else {
            setCommodityOptions([]);
        }
    }, [commodities]);

    const handleClear = () => {
        setSellerName('');
        setBuyerName('');
        setCommodity('');
        setContractNo('');
        setFromDate('');
        setToDate('');
        setPrice('');
        setValidationError('');
        setTouched(false);
        dispatch(clearSearchResults());
    };

    // Validation: Check if at least one field is filled
    const validateForm = () => {
        const hasAtLeastOneField = 
            sellerName || 
            buyerName || 
            commodity || 
            contractNo || 
            fromDate || 
            toDate || 
            price;

        if (!hasAtLeastOneField) {
            setValidationError('Please fill at least one field to search for contracts');
            setTouched(true);
            return false;
        }

        setValidationError('');
        return true;
    };

    const openSelectionModal = (type) => {
        setActiveSelection(type);
        setModalVisible(true);
    }

    const handleSelectOption = (item) => {
        if (activeSelection === 'seller') setSellerName(item.title);
        else if (activeSelection === 'buyer') setBuyerName(item.title);
        else if (activeSelection === 'commodity') setCommodity(item.title);

        setModalVisible(false);
        setActiveSelection('');
    }

    const getOptionsData = () => {
        if (activeSelection === 'seller') return sellerOptions;
        if (activeSelection === 'buyer') return buyerOptions;
        if (activeSelection === 'commodity') return commodityOptions;
        return [];
    }

    const getModalTitle = () => {
        if (activeSelection === 'seller') return "Select Seller";
        if (activeSelection === 'buyer') return "Select Buyer";
        if (activeSelection === 'commodity') return "Select Commodity";
        return "Select Option";
    }

    const handleSubmitSearch = () => {
        setTouched(true);

        // Validate form: at least one field must be filled
        if (!validateForm()) {
            return;
        }

        // Build search parameters object
        const params = {};
        
        if (sellerName) params.seller_name = sellerName;
        if (buyerName) params.buyer_name = buyerName;
        if (commodity) params.commodity = commodity;
        if (contractNo) params.contract_number = contractNo;
        if (fromDate) params.delivery_period_from = fromDate;
        if (toDate) params.delivery_period_to = toDate;
        if (price) params.price = price;

        // Save search params for later use
        setSearchParams(params);

        // Dispatch search action
        dispatch(searchContractsRequest(params));
    };

    const handleRefresh = () => {
        // Only refresh if at least one field is filled
        if (!validateForm()) {
            return;
        }

        setRefreshing(true);
        const searchParams = {};
        
        if (sellerName) searchParams.seller_name = sellerName;
        if (buyerName) searchParams.buyer_name = buyerName;
        if (commodity) searchParams.commodity = commodity;
        if (contractNo) searchParams.contract_number = contractNo;
        if (fromDate) searchParams.delivery_period_from = fromDate;
        if (toDate) searchParams.delivery_period_to = toDate;
        if (price) searchParams.price = price;

        dispatch(searchContractsRequest(searchParams));
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Date Picker Handlers
    const openDatePicker = (field) => {
        setActiveDateField(field);

        let currentDate = new Date();
        let dateString = '';

        if (field === 'from') dateString = fromDate;
        else if (field === 'to') dateString = toDate;
        else if (field === 'invoice') dateString = invoiceDate;
        else if (field === 'payment') dateString = paymentDueDate;

        if (dateString) {
            const parsedDate = new Date(dateString);
            if (!isNaN(parsedDate.getTime())) {
                currentDate = parsedDate;
            }
        }

        setPickerDate(currentDate);
        setShowDatePicker(true);
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setShowDatePicker(false);
            const formatted = format(selectedDate, 'yyyy-MM-dd');

            if (activeDateField === 'from') setFromDate(formatted);
            else if (activeDateField === 'to') setToDate(formatted);
            else if (activeDateField === 'invoice') setInvoiceDate(formatted);
            else if (activeDateField === 'payment') setPaymentDueDate(formatted);
        } else {
            setShowDatePicker(false);
        }
    };

    // Upload Handler
    const handleUpload = () => {
        let options = {
            mediaType: 'photo',
            maxWidth: 1024,
            maxHeight: 1024,
            quality: 1,
        };
        launchImageLibrary(options, (response) => {
            if (!response.didCancel && response.assets && response.assets.length > 0) {
                setUploadedImage(response.assets[0].uri);
            }
        });
    }

    const removeImage = () => {
        setUploadedImage(null);
    }


    // --- Invoice Modal Animation Logic ---
    const handleOpenInvoiceModal = (contract) => {
        setSelectedContract(contract);
        setInvoiceModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    }

    const handleCloseInvoiceModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setInvoiceModalVisible(false);
        });
    }

    const handleSubmitInvoice = () => {
        // Validation
        if (!selectedContract) {
            alert('No contract selected');
            return;
        }
        
        if (!invoiceNo.trim()) {
            alert('Please enter invoice number');
            return;
        }
        
        if (!invoiceAmount.trim()) {
            alert('Please enter invoice amount');
            return;
        }
        
        if (!invoiceDate) {
            alert('Please select invoice date');
            return;
        }
        
        if (!paymentDueDate) {
            alert('Please select payment due date');
            return;
        }

        // Prepare invoice data
        const invoiceData = {
            contract_number: selectedContract.contract_number || selectedContract.id,
            contract_id: selectedContract.id,
            type_of_invoice: invoiceType,
            invoice_no: invoiceNo.trim(),
            invoiced_amount: parseFloat(invoiceAmount),
            invoice_date: invoiceDate,
            payment_due_date: paymentDueDate,
            upload_invoice: uploadedImage || null,
        };

        // Dispatch action to send invoice
        dispatch(sendInvoiceRequest(invoiceData));
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Send New Invoice'} />

            <ScrollView 
                contentContainerStyle={{ paddingBottom: 30 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={[COLORS.primary]}
                        tintColor={COLORS.primary}
                    />
                }
            >
                <View style={GlobalStyleSheet.container}>

                    {/* Heading Title (Replacing Tabs) */}
                    <View style={{ marginBottom: 15, marginTop: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{ 
                                width: 40, 
                                height: 40, 
                                borderRadius: 20, 
                                backgroundColor: COLORS.primaryLight, 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                marginRight: 12
                            }}>
                                <Feather name="search" size={20} color={COLORS.primary} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 2 }}>Send New Invoice</Text>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Fill in search criteria to find contracts</Text>
                            </View>
                        </View>
                    </View>

                    {/* Search Form Component */}
                    <ContractSearchForm 
                        onSearch={(params) => {
                            setSearchParams(params);
                            dispatch(searchContractsRequest(params));
                        }}
                        onClear={() => {
                            setSearchParams({});
                            dispatch(clearSearchResults());
                        }}
                    />

                    {/* Result Table (List of Cards) */}
                    {loading && (
                        <View style={{ alignItems: 'center', paddingVertical: 30 }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Searching contracts...</Text>
                        </View>
                    )}

                    {error && (
                        <View style={{ 
                            ...GlobalStyleSheet.card, 
                            padding: 20, 
                            alignItems: 'center',
                            backgroundColor: '#FEE2E2',
                            borderLeftWidth: 4,
                            borderLeftColor: '#EF4444'
                        }}>
                            <Feather name="alert-circle" size={40} color="#EF4444" />
                            <Text style={{ ...FONTS.h6, color: '#EF4444', marginTop: 10 }}>Error</Text>
                            <Text style={{ ...FONTS.font, color: '#DC2626', marginTop: 5, textAlign: 'center' }}>{error}</Text>
                        </View>
                    )}

                    {!loading && !error && contracts.length === 0 && (sellerName || buyerName || commodity || contractNo || fromDate || toDate || price) && (
                        <View style={{ 
                            ...GlobalStyleSheet.card, 
                            padding: 30, 
                            alignItems: 'center',
                            marginTop: 20
                        }}>
                            <Feather name="search" size={50} color={COLORS.text} />
                            <Text style={{ ...FONTS.h6, color: COLORS.title, marginTop: 15 }}>No Results Found</Text>
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 8, textAlign: 'center' }}>
                                No contracts match your search criteria. Try different filters.
                            </Text>
                        </View>
                    )}

                    {!loading && contracts.length > 0 && (
                        <View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                <Text style={{ ...FONTS.h6, color: COLORS.title }}>Search Results ({contracts.length})</Text>
                                <TouchableOpacity onPress={handleRefresh} style={{ padding: 5 }}>
                                    <Feather name="refresh-cw" size={20} color={COLORS.primary} />
                                </TouchableOpacity>
                            </View>

                            {contracts.map((data, index) => (
                                <View
                                    key={data.id || index}
                                    style={{
                                        ...GlobalStyleSheet.card,
                                        padding: 15,
                                        marginBottom: 10,
                                        ...GlobalStyleSheet.shadow,
                                        borderRadius: 12,
                                    }}
                                >
                                    {/* Header: ID, Date/Status */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                                        <View>
                                            <Text style={{ ...FONTS.h6, color: COLORS.primary }}>{data.contract_number || data.id}</Text>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>
                                                {data.delivery_period_from && data.delivery_period_to 
                                                    ? `${data.delivery_period_from} - ${data.delivery_period_to}` 
                                                    : data.deliveryPeriod || 'N/A'}
                                            </Text>
                                        </View>
                                        <View style={{
                                            paddingHorizontal: 10, paddingVertical: 4, borderRadius: 15,
                                            backgroundColor: data.status === 'Active' ? '#E6F7ED' : '#FFF7E6'
                                        }}>
                                            <Text style={{ ...FONTS.fontXs, fontWeight: 'bold', color: data.status === 'Active' ? COLORS.success : '#FFB020' }}>
                                                {(data.status || 'Pending').toUpperCase()}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Row 1: Seller / Buyer */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Seller</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }} numberOfLines={1}>
                                                {data.seller_name || data.seller || 'N/A'}
                                            </Text>
                                        </View>
                                        <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Buyer</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }} numberOfLines={1}>
                                                {data.buyer_name || data.buyer || 'N/A'}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginVertical: 8 }} />

                                    {/* Row 2: Commodity / Vol / Price */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
                                        <View>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Commodity</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>
                                                {data.commodity_name || data.commodity || 'N/A'}
                                            </Text>
                                        </View>
                                        <View>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Volume</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>
                                                {data.quantity ? `${data.quantity} ${data.quantity_unit || 'MT'}` : data.volume || 'N/A'}
                                            </Text>
                                        </View>
                                        <View style={{ alignItems: 'flex-end' }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Price</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>
                                                {data.price ? `₹${data.price}/${data.price_unit || 'MT'}` : 'N/A'}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Action Buttons: View & Send */}
                                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 5 }}>
                                        {/* View Button */}
                                        <TouchableOpacity
                                            onPress={() => navigation.navigate('SendNewInvoiceDetails', { contractId: data.id })}
                                            style={{
                                                flex: 1,
                                                backgroundColor: COLORS.white,
                                                borderWidth: 1,
                                                borderColor: COLORS.borderColor,
                                                paddingVertical: 8,
                                                borderRadius: 8,
                                                alignItems: 'center',
                                                flexDirection: 'row',
                                                justifyContent: 'center',
                                                gap: 6
                                            }}
                                        >
                                            <Feather name="eye" size={16} color={COLORS.text} />
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.text }}>View</Text>
                                        </TouchableOpacity>

                                        {/* Send Button */}
                                        <TouchableOpacity
                                            onPress={() => handleOpenInvoiceModal(data)}
                                            style={{
                                                flex: 1,
                                                backgroundColor: COLORS.success,
                                                paddingVertical: 8,
                                                borderRadius: 8,
                                                alignItems: 'center',
                                                flexDirection: 'row',
                                                justifyContent: 'center',
                                                gap: 6
                                            }}
                                        >
                                            <Feather name="send" size={16} color={COLORS.white} />
                                            <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.white }}>Send</Text>
                                        </TouchableOpacity>
                                    </View>

                                </View>
                            ))}
                        </View>
                    )}

                </View>
            </ScrollView>

            {/* Selection Modal */}
            <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContainer}>
                            <View style={styles.modalHeader}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>{getModalTitle()}</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}><Feather name="x" size={24} color={COLORS.title} /></TouchableOpacity>
                            </View>
                            <FlatList
                                data={getOptionsData()}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity style={styles.modalItem} onPress={() => handleSelectOption(item)}>
                                        <Text style={{ ...FONTS.font, color: COLORS.text }}>{item.title}</Text>
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Invoice Creation Modal - SLIDE IN ANIMATION */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={invoiceModalVisible}
                onRequestClose={handleCloseInvoiceModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 20
                }}>
                    <TouchableWithoutFeedback onPress={handleCloseInvoiceModal}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>

                    <Animated.View style={{
                        width: '100%',
                        maxWidth: 400,
                        backgroundColor: COLORS.white,
                        borderRadius: 24,
                        padding: 25,
                        transform: [{ translateX: slideAnim }],
                        shadowColor: "#000",
                        shadowOffset: {
                            width: 0,
                            height: 10,
                        },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                        maxHeight: '90%'
                    }}>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* Modal Header */}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <View>
                                    <Text style={{ ...FONTS.h5, color: COLORS.title }}>Send New Invoice</Text>
                                    {selectedContract && <Text style={{ ...FONTS.font, color: COLORS.primary, marginTop: 4 }}>{selectedContract.contract_number || selectedContract.id}</Text>}
                                </View>
                                <TouchableOpacity onPress={handleCloseInvoiceModal} style={{ height: 36, width: 36, borderRadius: 18, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' }}>
                                    <Feather name="x" size={20} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>

                            {/* Divider */}
                            <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginBottom: 20 }} />

                            {/* Options */}
                            <Text style={{ ...FONTS.h6, marginBottom: 12, color: COLORS.title, fontSize: 16 }}>Invoice Type</Text>
                            {['Proforma Invoice', 'Final Invoice', 'Invoice Towards Cancellation Loss'].map((type) => (
                                <TouchableOpacity
                                    key={type}
                                    style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}
                                    onPress={() => setInvoiceType(type)}
                                >
                                    <View style={{
                                        height: 20, width: 20, borderRadius: 10, borderWidth: 2, borderColor: invoiceType === type ? COLORS.primary : COLORS.borderColor, alignItems: 'center', justifyContent: 'center', marginRight: 10
                                    }}>
                                        {invoiceType === type && <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: COLORS.primary }} />}
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.text, fontSize: 15 }}>{type}</Text>
                                </TouchableOpacity>
                            ))}

                            <View style={{ marginTop: 10 }}>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <Text style={GlobalStyleSheet.label}>Invoice No</Text>
                                    <CustomInput placeholder="Enter Invoice No" value={invoiceNo} onChangeText={setInvoiceNo} />
                                </View>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <Text style={GlobalStyleSheet.label}>Invoiced Amount (Rs)</Text>
                                    <CustomInput placeholder="Enter Amount" value={invoiceAmount} onChangeText={setInvoiceAmount} keyboardType="numeric" />
                                </View>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <TouchableOpacity onPress={() => openDatePicker('invoice')}>
                                        <View pointerEvents="none">
                                            <Text style={GlobalStyleSheet.label}>Invoice Date</Text>
                                            <CustomInput
                                                placeholder="YYYY-MM-DD"
                                                value={invoiceDate}
                                                icon={<Feather name="calendar" size={18} color={COLORS.text} />}
                                                editable={false}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <TouchableOpacity onPress={() => openDatePicker('payment')}>
                                        <View pointerEvents="none">
                                            <Text style={GlobalStyleSheet.label}>Payment Due Date</Text>
                                            <CustomInput
                                                placeholder="YYYY-MM-DD"
                                                value={paymentDueDate}
                                                icon={<Feather name="calendar" size={18} color={COLORS.text} />}
                                                editable={false}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                {/* UPLOAD SECTION */}
                                <View style={{ marginBottom: 25 }}>
                                    <Text style={{ ...GlobalStyleSheet.label, marginBottom: 8 }}>Upload Invoice</Text>
                                    <View style={{
                                        borderWidth: 1, borderColor: COLORS.borderColor, borderStyle: 'dashed', borderRadius: SIZES.radius,
                                        padding: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAFAFA'
                                    }}>
                                        {!uploadedImage ? (
                                            <TouchableOpacity onPress={handleUpload} style={{ alignItems: 'center' }}>
                                                <View style={{
                                                    height: 45, width: 45, borderRadius: 25, backgroundColor: COLORS.primaryLight,
                                                    alignItems: 'center', justifyContent: 'center', marginBottom: 8
                                                }}>
                                                    <Feather name="upload-cloud" size={20} color={COLORS.primary} />
                                                </View>
                                                <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600' }}>Click to Upload</Text>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginTop: 4 }}>JPG, PNG (max. 5MB)</Text>
                                            </TouchableOpacity>
                                        ) : (
                                            <View style={{ width: '100%', alignItems: 'center' }}>
                                                <View style={{ height: 150, width: '100%', borderRadius: 8, overflow: 'hidden', marginBottom: 10 }}>
                                                    <Image source={{ uri: uploadedImage }} style={{ height: '100%', width: '100%', resizeMode: 'cover' }} />
                                                </View>
                                                <TouchableOpacity
                                                    onPress={removeImage}
                                                    style={{
                                                        flexDirection: 'row', alignItems: 'center', gap: 5,
                                                        paddingHorizontal: 12, paddingVertical: 6,
                                                        backgroundColor: '#fee2e2', borderRadius: 20
                                                    }}
                                                >
                                                    <Feather name="trash-2" size={14} color="#ef4444" />
                                                    <Text style={{ ...FONTS.fontXs, color: '#ef4444', fontWeight: 'bold' }}>Remove File</Text>
                                                </TouchableOpacity>
                                            </View>
                                        )}
                                    </View>
                                </View>

                                {/* Action Buttons */}
                                <View style={{ flexDirection: 'row', gap: 15 }}>
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        style={{
                                            flex: 1,
                                            backgroundColor: '#fee2e2',
                                            borderRadius: 14,
                                            paddingVertical: 14,
                                            alignItems: 'center',
                                            flexDirection: 'row',
                                            justifyContent: 'center',
                                            gap: 8,
                                        }}
                                        onPress={handleCloseInvoiceModal}
                                    >
                                        <Feather name="x-circle" size={18} color="#ef4444" />
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: '#ef4444', fontSize: 15 }}>Cancel</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        disabled={sendingInvoice}
                                        style={{
                                            flex: 1,
                                            backgroundColor: sendingInvoice ? COLORS.borderColor : COLORS.primary,
                                            borderRadius: 14,
                                            paddingVertical: 14,
                                            alignItems: 'center',
                                            flexDirection: 'row',
                                            justifyContent: 'center',
                                            gap: 8,
                                            shadowColor: COLORS.primary,
                                            shadowOffset: { width: 0, height: 4 },
                                            shadowOpacity: 0.3,
                                            shadowRadius: 5,
                                            elevation: 5,
                                        }}
                                        onPress={handleSubmitInvoice}
                                    >
                                        {sendingInvoice ? (
                                            <ActivityIndicator size="small" color={COLORS.white} />
                                        ) : (
                                            <>
                                                <Feather name="check" size={18} color={COLORS.white} />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Submit</Text>
                                            </>
                                        )}
                                    </TouchableOpacity>
                                </View>

                            </View>
                        </ScrollView>
                    </Animated.View>
                </View>
            </Modal>

            {/* Date Time Picker */}
            {showDatePicker && (
                <DateTimePicker
                    value={pickerDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                />
            )}

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    tab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: COLORS.primary,
    },
    tabText: {
        ...FONTS.font,
        ...FONTS.fontBold,
        color: COLORS.text,
    },
    activeTabText: {
        color: COLORS.title,
    },
    th: {
        ...FONTS.fontSm,
        ...FONTS.fontBold,
        color: COLORS.title,
        paddingHorizontal: 5,
    },
    td: {
        ...FONTS.fontSm,
        color: COLORS.text,
        paddingHorizontal: 5,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: SIZES.height * 0.8,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15
    },
    modalItem: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor
    }
});

export default SendNewInvoice;
