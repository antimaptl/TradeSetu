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
    Animated,
    Dimensions,
    Easing,
    TextInput,
    Platform,
    Alert,
    ActivityIndicator,
    RefreshControl,
    Image
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import ContractSearchForm from '../../components/ContractSearchForm';
import Feather from "react-native-vector-icons/Feather";
import FeatherIcon from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { 
    searchContractsRequest, 
    clearSearchResults 
} from '../../store/slices/invoice/sendNewInvoice/sendNewInvoiceSlice';
import { 
    amendInvoiceRequest, 
    resetAmendInvoice 
} from '../../store/slices/invoice/amendInvoice/amendInvoiceSlice';
import { getAllContractsWithInvoicesApi } from '../../services/api/invoice/sendNewInvoiceDetails/sendNewInvoiceDetailsApi';

const { width } = Dimensions.get('window');

const AmendAnInvoice = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    
    // Redux state
    const { contracts, loading: searchLoading } = useSelector((state) => state.sendNewInvoice);
    const { loading: amendLoading, success: amendSuccess, error: amendError } = useSelector((state) => state.amendInvoice);

    // --- View State ---
    const [isEditing, setIsEditing] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [searchParams, setSearchParams] = useState({});
    const [allContractsWithInvoices, setAllContractsWithInvoices] = useState([]);
    const [loadingContracts, setLoadingContracts] = useState(false);

    // --- Amend Form State ---
    const [invoiceType, setInvoiceType] = useState('Proforma Invoice');
    const [amendInvoiceNo, setAmendInvoiceNo] = useState('');
    const [amendInvoiceAmount, setAmendInvoiceAmount] = useState('');
    const [amendInvoiceDate, setAmendInvoiceDate] = useState('');
    const [amendPaymentDueDate, setAmendPaymentDueDate] = useState('');
    const [uploadedImage, setUploadedImage] = useState(null);

    // --- Date Picker State ---
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [activeDateField, setActiveDateField] = useState('');
    const [pickerDate, setPickerDate] = useState(new Date());

    // Amend Modal Animation
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Fetch all contracts with invoices on mount
    useEffect(() => {
        const fetchContractsWithInvoices = async () => {
            try {
                setLoadingContracts(true);
                const response = await getAllContractsWithInvoicesApi();
                const contractsData = response.data || response || [];
                setAllContractsWithInvoices(contractsData);
                
                // Load latest 10 active contracts with invoices by default
                const activeContracts = contractsData
                    .filter(contract => contract.status === 'active' || contract.status === 'Active')
                    .slice(0, 10);
                
                if (activeContracts.length > 0 && !contracts.length) {
                    dispatch({
                        type: 'sendNewInvoice/searchContractsSuccess',
                        payload: activeContracts
                    });
                }
            } catch (error) {
                console.error('Error fetching contracts with invoices:', error);
            } finally {
                setLoadingContracts(false);
            }
        };

        fetchContractsWithInvoices();
    }, [dispatch]);

    // Handle amend invoice success/error
    useEffect(() => {
        if (amendSuccess) {
            Alert.alert(
                'Success',
                'Invoice amended successfully!',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            dispatch(resetAmendInvoice());
                            setIsEditing(false);
                            handleRefresh();
                        }
                    }
                ]
            );
        }

        if (amendError) {
            Alert.alert('Error', amendError);
            dispatch(resetAmendInvoice());
        }
    }, [amendSuccess, amendError, dispatch]);

    // --- Handlers ---
    const handleSearch = (params) => {
        setSearchParams(params);
        dispatch(searchContractsRequest(params));
    };

    const handleClear = () => {
        setSearchParams({});
        dispatch(clearSearchResults());
    };

    const handleRefresh = () => {
        if (Object.keys(searchParams).length > 0) {
            setRefreshing(true);
            dispatch(searchContractsRequest(searchParams));
            setTimeout(() => setRefreshing(false), 1000);
        }
    };

    const handleOpenAmendModal = (contract) => {
        setSelectedContract(contract);
        const invoices = contract.invoices || contract.invoice_details || [];
        if (invoices.length > 0) {
            const firstInvoice = invoices[0];
            setSelectedInvoiceId(firstInvoice.id);
            // Pre-fill form with existing invoice data
            setAmendInvoiceNo(firstInvoice.invoice_no || firstInvoice.invoice_number || '');
            setAmendInvoiceAmount(firstInvoice.invoiced_amount?.toString() || firstInvoice.invoice_amount?.toString() || '');
            setAmendInvoiceDate(firstInvoice.invoice_date || '');
            setAmendPaymentDueDate(firstInvoice.payment_due_date || '');
            setInvoiceType(firstInvoice.type_of_invoice || firstInvoice.invoice_type || 'Proforma Invoice');
        }
        setIsEditing(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();
    };

    const handleCloseAmendModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
        }).start(() => {
            setIsEditing(false);
            setSelectedContract(null);
            setSelectedInvoiceId(null);
            setAmendInvoiceNo('');
            setAmendInvoiceAmount('');
            setAmendInvoiceDate('');
            setAmendPaymentDueDate('');
            setUploadedImage(null);
            setInvoiceType('Proforma Invoice');
        });
    };

    const handleUpdateInvoice = () => {
        if (!selectedInvoiceId) {
            Alert.alert('Error', 'Please select an invoice to amend');
            return;
        }

        if (!amendInvoiceNo || !amendInvoiceAmount || !amendInvoiceDate || !amendPaymentDueDate) {
            Alert.alert('Error', 'Please fill all required fields');
            return;
        }

        Alert.alert(
            'Confirm Amendment',
            'Are you sure you want to amend this invoice?',
            [
                {
                    text: 'No',
                    style: 'cancel'
                },
                {
                    text: 'Yes',
                    onPress: () => {
                        const invoiceData = {
                            invoice_no: amendInvoiceNo,
                            invoiced_amount: parseFloat(amendInvoiceAmount),
                            invoice_date: amendInvoiceDate,
                            payment_due_date: amendPaymentDueDate,
                            type_of_invoice: invoiceType,
                        };
                        dispatch(amendInvoiceRequest({ invoiceId: selectedInvoiceId, invoiceData }));
                    }
                }
            ]
        );
    };

    const openDatePicker = (field) => {
        setActiveDateField(field);
        let dateString = '';

        if (field === 'amendInvoice') dateString = amendInvoiceDate;
        else if (field === 'amendDue') dateString = amendPaymentDueDate;

        let currentDate = new Date();
        if (dateString) {
            const parsedDate = new Date(dateString);
            if (!isNaN(parsedDate.getTime())) currentDate = parsedDate;
        }
        setPickerDate(currentDate);
        setShowDatePicker(true);
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setShowDatePicker(false);
            const formatted = format(selectedDate, 'yyyy-MM-dd');

            if (activeDateField === 'amendInvoice') setAmendInvoiceDate(formatted);
            else if (activeDateField === 'amendDue') setAmendPaymentDueDate(formatted);
        } else {
            setShowDatePicker(false);
        }
    };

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
    };

    const removeImage = () => {
        setUploadedImage(null);
    };

    // Format date helper
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return format(new Date(dateString), 'dd MMM yyyy');
        } catch {
            return dateString;
        }
    };

    // Render contract card
    const renderContractCard = (data) => {
        const invoices = data.invoices || data.invoice_details || [];
        const hasInvoices = invoices.length > 0;
        const deliveryPeriod = data.delivery_from_date && data.delivery_to_date
            ? `${formatDate(data.delivery_from_date)} - ${formatDate(data.delivery_to_date)}`
            : 'N/A';

        return (
            <View
                key={data.id}
                style={{
                    ...GlobalStyleSheet.card,
                    ...GlobalStyleSheet.shadow,
                    padding: 15,
                    marginBottom: 15,
                    borderRadius: 12,
                }}
            >
                {/* Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <View style={{ flex: 1 }}>
                        <Text style={{ ...FONTS.h6, color: COLORS.primary, marginBottom: 4 }}>
                            {data.contract_number || `Contract #${data.id}`}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>{data.seller_name}</Text>
                            <FeatherIcon name="arrow-right" size={14} color={COLORS.text} />
                            <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>{data.buyer_name}</Text>
                        </View>
                    </View>
                    <View style={{
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 20,
                        backgroundColor: data.status === 'active' || data.status === 'Active' ? '#E6F7ED' : '#FFF7E6'
                    }}>
                        <Text style={{
                            ...FONTS.fontXs,
                            fontWeight: 'bold',
                            color: data.status === 'active' || data.status === 'Active' ? COLORS.success : '#FFB020'
                        }}>
                            {(data.status || 'N/A').toUpperCase()}
                        </Text>
                    </View>
                </View>

                <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginBottom: 12 }} />

                {/* Details */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
                    <View>
                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4 }}>Commodity</Text>
                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{data.commodity_name || 'N/A'}</Text>
                    </View>
                    <View style={{ alignItems: 'center' }}>
                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4 }}>Delivery Period</Text>
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.title }}>{deliveryPeriod}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4 }}>Invoices</Text>
                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{invoices.length}</Text>
                    </View>
                </View>

                {/* Actions */}
                <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('SendNewInvoiceDetails', { contractId: data.id })}
                        style={{
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingVertical: 10,
                            borderRadius: SIZES.radius,
                            borderWidth: 1,
                            borderColor: COLORS.primary,
                            gap: 6
                        }}
                    >
                        <FeatherIcon name="eye" size={16} color={COLORS.primary} />
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.primary }}>View</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => handleOpenAmendModal(data)}
                        disabled={!hasInvoices}
                        style={{
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingVertical: 10,
                            borderRadius: SIZES.radius,
                            backgroundColor: hasInvoices ? COLORS.secondary : COLORS.borderColor,
                            gap: 6,
                            opacity: hasInvoices ? 1 : 0.5
                        }}
                    >
                        <FeatherIcon name="edit" size={16} color={COLORS.white} />
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.white }}>Amend</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    // --- Render Functions ---

    // 1. Search Screen
    const renderSearchScreen = () => (
        <ScrollView 
            contentContainerStyle={{ paddingBottom: 50, paddingHorizontal: 15, paddingTop: 15 }}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    colors={[COLORS.primary]}
                    tintColor={COLORS.primary}
                />
            }
        >
            {/* Search Form Component */}
            <ContractSearchForm 
                onSearch={handleSearch}
                onClear={handleClear}
            />

            {/* Results Section */}
            {(searchLoading || loadingContracts) && (
                <View style={{ alignItems: 'center', paddingVertical: 30 }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>
                        {searchLoading ? 'Searching contracts...' : 'Loading contracts...'}
                    </Text>
                </View>
            )}

            {!searchLoading && !loadingContracts && contracts.length > 0 && (
                <View style={{ marginTop: 20 }}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>
                        {Object.keys(searchParams).length > 0 ? `Search Results (${contracts.length})` : `Latest Active Contracts (${contracts.length})`}
                    </Text>
                    {contracts.map((contract) => renderContractCard(contract))}
                </View>
            )}

            {!searchLoading && !loadingContracts && contracts.length === 0 && Object.keys(searchParams).length > 0 && (
                <View style={{ 
                    ...GlobalStyleSheet.card, 
                    padding: 30, 
                    alignItems: 'center',
                    marginTop: 20
                }}>
                    <FeatherIcon name="search" size={50} color={COLORS.text} />
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginTop: 15 }}>No Results Found</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 8, textAlign: 'center' }}>
                        No contracts with invoices match your search criteria.
                    </Text>
                </View>
            )}
        </ScrollView>
    );

    // 2. Amend Edit Screen
    const renderAmendModal = () => {
        if (!selectedContract) return null;
        
        const invoices = selectedContract.invoices || selectedContract.invoice_details || [];

        return (
            <Modal visible={isEditing} transparent animationType="none">
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <Animated.View 
                        style={{
                            position: 'absolute',
                            right: 0,
                            top: 0,
                            bottom: 0,
                            width: width,
                            backgroundColor: COLORS.white,
                            transform: [{ translateX: slideAnim }],
                        }}
                    >
                        <SafeAreaView style={{ flex: 1 }}>
                            {/* Modal Header */}
                            <View style={{ 
                                flexDirection: 'row', 
                                alignItems: 'center', 
                                justifyContent: 'space-between',
                                paddingHorizontal: 15,
                                paddingVertical: 15,
                                borderBottomWidth: 1,
                                borderBottomColor: COLORS.borderColor,
                            }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>Amend Invoice</Text>
                                <TouchableOpacity onPress={handleCloseAmendModal}>
                                    <FeatherIcon name="x" size={24} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>

                            <ScrollView contentContainerStyle={{ padding: 15 }}>
                                {/* Contract Info */}
                                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 10 }}>Contract Details</Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.text, marginBottom: 5 }}>
                                        <Text style={{ fontWeight: '600' }}>Contract: </Text>
                                        {selectedContract.contract_number || selectedContract.id}
                                    </Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.text, marginBottom: 5 }}>
                                        <Text style={{ fontWeight: '600' }}>Seller: </Text>
                                        {selectedContract.seller_name}
                                    </Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.text }}>
                                        <Text style={{ fontWeight: '600' }}>Buyer: </Text>
                                        {selectedContract.buyer_name}
                                    </Text>
                                </View>

                                {/* Invoice Selection */}
                                {invoices.length > 0 && (
                                    <View style={{ marginBottom: 20 }}>
                                        <Text style={{ ...FONTS.font, color: COLORS.text, marginBottom: 15 }}>
                                            This contract has <Text style={{ fontWeight: '700' }}>{invoices.length} invoice(s)</Text>. Select one to amend:
                                        </Text>

                                        {invoices.map((invoice, index) => {
                                            const isSelected = selectedInvoiceId === invoice.id;
                                            return (
                                                <TouchableOpacity
                                                    key={invoice.id}
                                                    onPress={() => {
                                                        setSelectedInvoiceId(invoice.id);
                                                        setAmendInvoiceNo(invoice.invoice_no || invoice.invoice_number || '');
                                                        setAmendInvoiceAmount(invoice.invoiced_amount?.toString() || invoice.invoice_amount?.toString() || '');
                                                        setAmendInvoiceDate(invoice.invoice_date || '');
                                                        setAmendPaymentDueDate(invoice.payment_due_date || '');
                                                        setInvoiceType(invoice.type_of_invoice || invoice.invoice_type || 'Proforma Invoice');
                                                    }}
                                                    style={{
                                                        borderWidth: 1,
                                                        borderColor: isSelected ? COLORS.primary : COLORS.borderColor,
                                                        backgroundColor: isSelected ? '#EFF6FF' : COLORS.white,
                                                        borderRadius: 6,
                                                        padding: 12,
                                                        marginBottom: 10,
                                                        flexDirection: 'row',
                                                        alignItems: 'flex-start'
                                                    }}
                                                >
                                                    <View style={{
                                                        height: 18, width: 18, borderRadius: 9,
                                                        borderWidth: isSelected ? 5 : 1,
                                                        borderColor: isSelected ? COLORS.primary : COLORS.borderColor,
                                                        marginRight: 10, marginTop: 2,
                                                        backgroundColor: COLORS.white
                                                    }} />
                                                    <View style={{ flex: 1 }}>
                                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginBottom: 4 }}>
                                                            Invoice #{index + 1}: {invoice.invoice_no || invoice.invoice_number || invoice.id}
                                                        </Text>
                                                        <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>
                                                            Type: {invoice.type_of_invoice || invoice.invoice_type || 'N/A'} | Amount: ₹{invoice.invoiced_amount || invoice.invoice_amount || '0.00'} | Date: {formatDate(invoice.invoice_date)}
                                                        </Text>
                                                    </View>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                )}

                                {/* Invoice Type */}
                                <View style={{ marginBottom: 20 }}>
                                    <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                                        <Text style={{ ...FONTS.font, color: COLORS.title }}>Type Of Invoice</Text>
                                        <Text style={{ ...FONTS.font, color: COLORS.danger }}> *</Text>
                                    </View>
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 15 }}>
                                        {[
                                            'Proforma Invoice',
                                            'Final Invoice',
                                            'Invoice towards cancellation loss'
                                        ].map((type, i) => {
                                            const isSelected = invoiceType === type;
                                            return (
                                                <TouchableOpacity
                                                    key={i}
                                                    onPress={() => setInvoiceType(type)}
                                                    style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
                                                >
                                                    <View style={{
                                                        height: 18, width: 18, borderRadius: 9,
                                                        borderWidth: isSelected ? 5 : 1,
                                                        borderColor: isSelected ? COLORS.primary : COLORS.borderColor,
                                                        backgroundColor: COLORS.white
                                                    }} />
                                                    <Text style={{ ...FONTS.font, color: COLORS.text }}>{type}</Text>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                </View>

                                {/* Form Fields */}
                                <View style={GlobalStyleSheet.inputGroup}>
                                    <View style={{ flexDirection: 'row' }}>
                                        <Text style={GlobalStyleSheet.label}>Invoice No</Text>
                                        <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> *</Text>
                                    </View>
                                    <CustomInput value={amendInvoiceNo} onChangeText={setAmendInvoiceNo} />
                                </View>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <View style={{ flexDirection: 'row' }}>
                                        <Text style={GlobalStyleSheet.label}>Invoiced Amount</Text>
                                        <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> *</Text>
                                    </View>
                                    <CustomInput value={amendInvoiceAmount} onChangeText={setAmendInvoiceAmount} keyboardType="numeric" />
                                </View>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <View style={{ flexDirection: 'row' }}>
                                        <Text style={GlobalStyleSheet.label}>Invoice Date</Text>
                                        <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> *</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => openDatePicker('amendInvoice')}>
                                        <View pointerEvents="none">
                                            <CustomInput
                                                value={amendInvoiceDate}
                                                icon={<FeatherIcon name="calendar" size={18} color={COLORS.text} />}
                                                iconPosition="right"
                                                editable={false}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <View style={{ flexDirection: 'row' }}>
                                        <Text style={GlobalStyleSheet.label}>Payment Due Date</Text>
                                        <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> *</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => openDatePicker('amendDue')}>
                                        <View pointerEvents="none">
                                            <CustomInput
                                                value={amendPaymentDueDate}
                                                icon={<FeatherIcon name="calendar" size={18} color={COLORS.text} />}
                                                iconPosition="right"
                                                editable={false}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                {/* Upload Section */}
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
                                                    <FeatherIcon name="upload-cloud" size={20} color={COLORS.primary} />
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
                                                    <FeatherIcon name="trash-2" size={14} color="#ef4444" />
                                                    <Text style={{ ...FONTS.fontXs, color: '#ef4444', fontWeight: 'bold' }}>Remove File</Text>
                                                </TouchableOpacity>
                                            </View>
                                        )}
                                    </View>
                                </View>

                                {/* Action Buttons */}
                                <View style={{ flexDirection: 'row', gap: 15, marginTop: 20, justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 20 }}>
                                    <TouchableOpacity
                                        onPress={handleCloseAmendModal}
                                        disabled={amendLoading}
                                        style={{
                                            flex: 1,
                                            paddingVertical: 12,
                                            borderRadius: SIZES.radius,
                                            backgroundColor: '#fee2e2',
                                            alignItems: 'center',
                                            flexDirection: 'row',
                                            justifyContent: 'center',
                                            gap: 8
                                        }}
                                    >
                                        <FeatherIcon name="x-circle" size={18} color="#ef4444" />
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: '#ef4444' }}>Cancel</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={handleUpdateInvoice}
                                        disabled={amendLoading}
                                        style={{
                                            flex: 1,
                                            paddingVertical: 12,
                                            borderRadius: SIZES.radius,
                                            backgroundColor: amendLoading ? COLORS.borderColor : COLORS.secondary,
                                            alignItems: 'center',
                                            flexDirection: 'row',
                                            justifyContent: 'center',
                                            gap: 8
                                        }}
                                    >
                                        {amendLoading ? (
                                            <ActivityIndicator size="small" color={COLORS.white} />
                                        ) : (
                                            <>
                                                <FeatherIcon name="save" size={18} color={COLORS.white} />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white }}>Update Invoice</Text>
                                            </>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </ScrollView>
                        </SafeAreaView>
                    </Animated.View>
                </View>
            </Modal>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Amend An Invoice'}
            />
            {renderSearchScreen()}
            {renderAmendModal()}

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

export default AmendAnInvoice;
