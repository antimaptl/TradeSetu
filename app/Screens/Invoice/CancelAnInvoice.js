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
    Platform,
    Alert,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import CustomButton from '../../components/CustomButton';
import ContractSearchForm from '../../components/ContractSearchForm';
import FeatherIcon from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import ButtonLight from '../../components/Button/ButtonLight';
import ButtonOutline from '../../components/Button/ButtonOutline';
import { 
    searchContractsRequest, 
    clearSearchResults 
} from '../../store/slices/invoice/sendNewInvoice/sendNewInvoiceSlice';
import { 
    cancelInvoiceRequest, 
    resetCancelInvoice 
} from '../../store/slices/invoice/cancelInvoice/cancelInvoiceSlice';
import { getAllContractsWithInvoicesApi } from '../../services/api/invoice/sendNewInvoiceDetails/sendNewInvoiceDetailsApi';

const { width } = Dimensions.get('window');

const CancelAnInvoice = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    
    // Redux state
    const { contracts, loading: searchLoading } = useSelector((state) => state.sendNewInvoice);
    const { loading: cancelLoading, success: cancelSuccess, error: cancelError } = useSelector((state) => state.cancelInvoice);

    // --- View State ---
    const [isCancelling, setIsCancelling] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [searchParams, setSearchParams] = useState({});
    const [allContractsWithInvoices, setAllContractsWithInvoices] = useState([]);
    const [loadingContracts, setLoadingContracts] = useState(false);

    // Cancel Modal Animation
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

    // Handle cancel invoice success/error
    useEffect(() => {
        if (cancelSuccess) {
            Alert.alert(
                'Success',
                'Invoice cancelled successfully!',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            handleCloseCancelModal();
                            // Refresh contracts list
                            if (Object.keys(searchParams).length > 0) {
                                dispatch(searchContractsRequest(searchParams));
                            }
                            dispatch(resetCancelInvoice());
                        }
                    }
                ]
            );
        }

        if (cancelError) {
            Alert.alert('Error', cancelError);
            dispatch(resetCancelInvoice());
        }
    }, [cancelSuccess, cancelError]);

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

    const handleOpenCancelModal = (contract) => {
        setSelectedContract(contract);
        // Select first invoice by default if available
        const invoices = contract.invoices || contract.invoice_details || [];
        if (invoices.length > 0) {
            setSelectedInvoiceId(invoices[0].id);
        }
        setIsCancelling(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();
    };

    const handleCloseCancelModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
        }).start(() => {
            setIsCancelling(false);
            setSelectedContract(null);
            setSelectedInvoiceId(null);
        });
    };

    const handleCancelInvoice = () => {
        if (!selectedInvoiceId) {
            Alert.alert('Error', 'Please select an invoice to cancel');
            return;
        }

        Alert.alert(
            'Confirm Cancellation',
            'Are you sure you want to cancel this invoice? This action cannot be undone.',
            [
                {
                    text: 'No',
                    style: 'cancel'
                },
                {
                    text: 'Yes, Cancel',
                    style: 'destructive',
                    onPress: () => {
                        dispatch(cancelInvoiceRequest(selectedInvoiceId));
                    }
                }
            ]
        );
    };

    // Helper function to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString();
        } catch {
            return dateString;
        }
    };

    // Render contract card with invoices
    const renderContractCard = (data) => {
        const invoices = data.invoices || data.invoice_details || [];
        const hasInvoices = invoices.length > 0;

        return (
            <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15 }]} key={data.id}>
                {/* Contract Header */}
                <View style={{ 
                    flexDirection: 'row', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    marginBottom: 12,
                    paddingBottom: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: COLORS.borderColor 
                }}>
                    <View style={{ flex: 1 }}>
                        <Text style={{ ...FONTS.h6, color: COLORS.primary, marginBottom: 4 }}>
                            {data.contract_number || data.id}
                        </Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>
                            {data.seller_name} → {data.buyer_name}
                        </Text>
                    </View>
                    <View style={{ 
                        backgroundColor: data.status === 'Active' ? '#E6F7ED' : '#FFF7E6', 
                        paddingHorizontal: 10, 
                        paddingVertical: 4, 
                        borderRadius: 6 
                    }}>
                        <Text style={{ 
                            ...FONTS.fontXs, 
                            color: data.status === 'Active' ? COLORS.success : '#FFB020', 
                            fontWeight: '700' 
                        }}>
                            {(data.status || 'Pending').toUpperCase()}
                        </Text>
                    </View>
                </View>

                {/* Contract Details */}
                <View style={{ gap: 6, marginBottom: 12 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>Commodity:</Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '600' }}>
                            {data.commodity_name || 'N/A'}
                        </Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>Delivery Period:</Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '600' }}>
                            {formatDate(data.delivery_period_from)} - {formatDate(data.delivery_period_to)}
                        </Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>Invoices:</Text>
                        <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '600' }}>
                            {invoices.length} invoice{invoices.length !== 1 ? 's' : ''}
                        </Text>
                    </View>
                </View>

                {/* Actions */}
                <View style={{ 
                    flexDirection: 'row', 
                    gap: 10, 
                    paddingTop: 12, 
                    borderTopWidth: 1, 
                    borderTopColor: COLORS.borderColor 
                }}>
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
                        onPress={() => handleOpenCancelModal(data)}
                        style={{
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingVertical: 10,
                            borderRadius: SIZES.radius,
                            backgroundColor: COLORS.danger,
                            gap: 6
                        }}
                    >
                        <FeatherIcon name="x-circle" size={16} color={COLORS.white} />
                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.white }}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    // --- Render Functions ---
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

    const renderCancelModal = () => {
        if (!selectedContract) return null;
        
        const invoices = selectedContract.invoices || selectedContract.invoice_details || [];

        return (
            <Modal visible={isCancelling} transparent animationType="none">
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
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>Cancel Invoice</Text>
                                <TouchableOpacity onPress={handleCloseCancelModal}>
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
                                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow]}>
                                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 10 }}>Select Invoice to Cancel</Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.text, marginBottom: 15 }}>
                                        This contract has <Text style={{ fontWeight: '700' }}>{invoices.length} invoice{invoices.length !== 1 ? 's' : ''}</Text>.
                                        Please select which invoice you want to cancel:
                                    </Text>

                                    {invoices.map((invoice, index) => {
                                        const isActive = selectedInvoiceId === invoice.id;
                                        return (
                                            <TouchableOpacity
                                                key={invoice.id}
                                                onPress={() => setSelectedInvoiceId(invoice.id)}
                                                style={{
                                                    borderWidth: 1,
                                                    borderColor: isActive ? COLORS.danger : COLORS.borderColor,
                                                    backgroundColor: isActive ? '#FEE2E2' : COLORS.white,
                                                    borderRadius: 6,
                                                    padding: 12,
                                                    marginBottom: 10,
                                                    flexDirection: 'row',
                                                    alignItems: 'flex-start'
                                                }}
                                            >
                                                <View style={{
                                                    height: 18, 
                                                    width: 18, 
                                                    borderRadius: 9,
                                                    borderWidth: isActive ? 5 : 1,
                                                    borderColor: isActive ? COLORS.danger : COLORS.borderColor,
                                                    marginRight: 10, 
                                                    marginTop: 2,
                                                    backgroundColor: COLORS.white
                                                }} />
                                                <View style={{ flex: 1 }}>
                                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title, marginBottom: 4 }}>
                                                        Invoice #{index + 1}: {invoice.invoice_no || invoice.invoice_number || `INV-${invoice.id}`}
                                                    </Text>
                                                    <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>
                                                        Type: {invoice.type_of_invoice || 'N/A'} • Amount: ₹{invoice.invoiced_amount || invoice.amount || '0'} • Date: {formatDate(invoice.invoice_date)}
                                                    </Text>
                                                </View>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </ScrollView>

                            {/* Action Buttons */}
                            <View style={{ 
                                padding: 15, 
                                borderTopWidth: 1, 
                                borderTopColor: COLORS.borderColor,
                                flexDirection: 'row',
                                gap: 10
                            }}>
                                <TouchableOpacity
                                    onPress={handleCloseCancelModal}
                                    disabled={cancelLoading}
                                    style={{
                                        flex: 1,
                                        paddingVertical: 12,
                                        borderRadius: SIZES.radius,
                                        borderWidth: 1,
                                        borderColor: COLORS.primary,
                                        alignItems: 'center',
                                        flexDirection: 'row',
                                        justifyContent: 'center',
                                        gap: 8,
                                        opacity: cancelLoading ? 0.5 : 1
                                    }}
                                >
                                    <FeatherIcon name="x" size={18} color={COLORS.primary} />
                                    <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.primary }}>Cancel</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={handleCancelInvoice}
                                    disabled={cancelLoading}
                                    style={{
                                        flex: 1,
                                        paddingVertical: 12,
                                        borderRadius: SIZES.radius,
                                        backgroundColor: cancelLoading ? COLORS.borderColor : COLORS.danger,
                                        alignItems: 'center',
                                        flexDirection: 'row',
                                        justifyContent: 'center',
                                        gap: 8
                                    }}
                                >
                                    {cancelLoading ? (
                                        <ActivityIndicator size="small" color={COLORS.white} />
                                    ) : (
                                        <>
                                            <FeatherIcon name="trash-2" size={18} color={COLORS.white} />
                                            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.white }}>Confirm Cancel</Text>
                                        </>
                                    )}
                                </TouchableOpacity>
                            </View>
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
                title={'Cancel An Invoice'}
            />
            {renderSearchScreen()}
            {renderCancelModal()}
        </SafeAreaView>
    );
};

export default CancelAnInvoice;
