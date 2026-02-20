import React, { useState, useRef, useEffect } from 'react';
import {
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    Modal,
    TouchableWithoutFeedback,
    Animated,
    Dimensions,
    Easing,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import ContractSearchForm from '../../components/ContractSearchForm';
import Feather from "react-native-vector-icons/Feather";
import {
    fetchContractsWithLoadingRequest,
    searchContractsRequest,
    clearSearchResults,
} from '../../store/slices/LoadingAndUnloading/loadingSlice';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const UpdateLoading = ({ navigation }) => {
    const dispatch = useDispatch();

    // Redux state
    const { contracts, searchLoading } = useSelector((state) => state.loadingAndUnloading);

    // --- View State ---
    const [refreshing, setRefreshing] = useState(false);
    const [searchParams, setSearchParams] = useState({});

    // --- Action Modal State ---
    const [actionModalVisible, setActionModalVisible] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const [selectedAction, setSelectedAction] = useState('Update New Loading');
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Action Options
    const actionOptions = [
        "Update New Loading",
        "Add Documents in a Loading",
        "Update Change in Truck"
    ];

    // Fetch all contracts with loading on mount
    useEffect(() => {
        dispatch(fetchContractsWithLoadingRequest());
    }, [dispatch]);

    // --- Handlers ---
    const handleSearch = (params) => {
        setSearchParams(params);
        dispatch(searchContractsRequest(params));
    };

    const handleClear = () => {
        setSearchParams({});
        dispatch(clearSearchResults());
        // Refresh default contracts
        dispatch(fetchContractsWithLoadingRequest());
    };

    const handleRefresh = () => {
        if (Object.keys(searchParams).length > 0) {
            setRefreshing(true);
            dispatch(searchContractsRequest(searchParams));
            setTimeout(() => setRefreshing(false), 1000);
        } else {
            setRefreshing(true);
            dispatch(fetchContractsWithLoadingRequest());
            setTimeout(() => setRefreshing(false), 1000);
        }
    };

    // --- Action Modal Handlers ---
    const openActionModal = (contract) => {
        setSelectedContract(contract);
        setSelectedAction('Update New Loading'); // Reset to default
        setActionModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    }

    const closeActionModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setActionModalVisible(false);
            setSelectedContract(null);
        });
    }

    const handleProceed = () => {
        closeActionModal();
        if (selectedAction === 'Update New Loading') {
            // Use a small timeout to allow modal to close smoothly before navigating
            setTimeout(() => {
                navigation.navigate('UpdateNewLoading', { contract: selectedContract });
            }, 300);
        } else if (selectedAction === 'Add Documents in a Loading') {
            setTimeout(() => {
                navigation.navigate('AddDocumentsLoading', { contract: selectedContract });
            }, 300);
        } else if (selectedAction === 'Update Change in Truck') {
            setTimeout(() => {
                navigation.navigate('UpdateChangeInTruck', { contract: selectedContract });
            }, 300);
        } else {
            alert(`Action Selected: ${selectedAction}`);
        }
    }

    const renderDetailRow = (label, value) => (
        <View style={{ flexDirection: 'row', marginBottom: 6 }}>
            <View style={{ width: 100 }}>
                <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>{label}</Text>
            </View>
            <View style={{ flex: 1 }}>
                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '500', fontSize: 13 }}>: {value}</Text>
            </View>
        </View>
    );

    // Helper function to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString();
        } catch {
            return dateString;
        }
    };

    // Render contract card
    const renderContractCard = (contract) => {
        const contractNo = contract.contract_no || contract.contract_number || contract.id || 'N/A';
        const buyerName = contract.buyer_name || contract.buyer || 'N/A';
        const sellerName = contract.seller_name || contract.seller || 'N/A';
        const commodityList = contract?.commodityDetails?.map(c => c.commodity_name).join(', ')
            || contract.commodity_name || 'N/A';
        const volume = contract?.commodityDetails?.map(c => `${c.quantity} ${c.quantity_unit}`).join(', ')
            || contract.volume || contract.quantity || 'N/A';
        const price = contract?.commodityDetails?.map(c => `₹${c.price} / ${c.price_unit}`).join(', ')
            || contract.price || contract.price_per_unit || 'N/A';
        const deliveryPeriod = contract.delivery_period ||
            (contract.delivery_from_date && contract.delivery_to_date
                ? `${formatDate(contract.delivery_from_date)} to ${formatDate(contract.delivery_to_date)}`
                : 'N/A');
        const status = contract.status || 'active';
        console.log("😂😂😂😂😂😂😂😂😂😂😂😂😂", contract);


        return (
            <View key={contract.id} style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15, padding: 15 }]}>

                {/* Header: Contract No & Status */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor, paddingBottom: 10 }}>
                    <View>
                        <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Contract No</Text>
                        <Text style={{ ...FONTS.h6, color: COLORS.primary, fontSize: 16 }}>{contractNo}</Text>
                    </View>
                    <View style={{
                        backgroundColor: status === 'active' || status === 'Active' ? '#E6F7ED' : '#FFF7E6',
                        paddingHorizontal: 12,
                        paddingVertical: 5,
                        borderRadius: 6
                    }}>
                        <Text style={{
                            ...FONTS.fontXs,
                            fontWeight: '700',
                            color: status === 'active' || status === 'Active' ? COLORS.success : '#FF9800',
                            textTransform: 'uppercase'
                        }}>
                            {status}
                        </Text>
                    </View>
                </View>

                {/* Details Body */}
                <View style={{ marginBottom: 10 }}>
                    {renderDetailRow('Buyer', buyerName)}
                    {renderDetailRow('Seller', sellerName)}
                    {renderDetailRow('Commodity', commodityList)}
                    {renderDetailRow('Volume', volume)}
                    {renderDetailRow('Price', price)}
                    {renderDetailRow('Del. Period', deliveryPeriod)}
                </View>

                {/* Action Buttons */}
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 15, borderTopWidth: 1, borderTopColor: COLORS.borderColor, paddingTop: 15 }}>

                    <TouchableOpacity
                        onPress={() => navigation.navigate('LoadingDetails', { contract })}
                        style={{
                            flex: 1,
                            backgroundColor: COLORS.white,
                            borderWidth: 1,
                            borderColor: COLORS.borderColor,
                            borderRadius: 8,
                            paddingVertical: 10,
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'row',
                            gap: 8
                        }}
                    >
                        <Feather name="eye" size={18} color={COLORS.title} />
                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>View</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => openActionModal(contract)}
                        style={{
                            flex: 1,
                            backgroundColor: '#5d67f6',
                            borderRadius: 8,
                            paddingVertical: 10,
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'row',
                            gap: 8
                        }}
                    >
                        <Feather name="truck" size={18} color={COLORS.white} />
                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.white }}>Loading</Text>
                    </TouchableOpacity>

                </View>

            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Update Loading'} />

            <ScrollView
                contentContainerStyle={{ paddingBottom: 30, paddingHorizontal: 15, paddingTop: 15 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
                }
            >

                {/* Contract Search Form */}
                <ContractSearchForm
                    onSearch={handleSearch}
                    onClear={handleClear}
                />

                {/* Loading Indicator */}
                {searchLoading && (
                    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={{ ...FONTS.font, color: COLORS.label, marginTop: 10 }}>Loading contracts...</Text>
                    </View>
                )}

                {/* Results Section */}
                {!searchLoading && contracts && contracts.length > 0 && (
                    <View>
                        <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Contract Search Results</Text>
                        {contracts
                            .filter(contract => contract.status && contract.status.toLowerCase() === 'active')
                            .map((contract) => renderContractCard(contract))}
                    </View>
                )}

                {/* No Results */}
                {!searchLoading && contracts && contracts.length === 0 && Object.keys(searchParams).length > 0 && (
                    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
                        <Feather name="search" size={48} color={COLORS.borderColor} />
                        <Text style={{ ...FONTS.h6, color: COLORS.label, marginTop: 15 }}>No Results Found</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.label, marginTop: 5, textAlign: 'center' }}>
                            Try adjusting your search criteria
                        </Text>
                    </View>
                )}

            </ScrollView>

            {/* Action Modal (Side Slide) */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={actionModalVisible}
                onRequestClose={closeActionModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 20
                }}>
                    <TouchableWithoutFeedback onPress={closeActionModal}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>

                    <Animated.View style={{
                        width: '100%',
                        maxWidth: 400,
                        backgroundColor: COLORS.white,
                        borderRadius: 24, // Rounded like AmendContract
                        padding: 25, // More padding like AmendContract
                        transform: [{ translateX: slideAnim }],
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                    }}>

                        {/* Modal Header */}
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <Text style={{ ...FONTS.h5, color: COLORS.title }}>Select Action - {selectedContract?.contract_no || selectedContract?.contract_number || selectedContract?.id}</Text>
                            <TouchableOpacity onPress={closeActionModal} style={{ height: 36, width: 36, borderRadius: 18, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' }}>
                                <Feather name="x" size={20} color={COLORS.title} />
                            </TouchableOpacity>
                        </View>

                        {/* Info Alert (Optional but stylistic match) */}
                        <View style={{ backgroundColor: '#e3f2fd', padding: 12, borderRadius: 6, marginBottom: 20, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            <Feather name="info" size={18} color="#1565c0" />
                            <Text style={{ ...FONTS.fontXs, color: '#1565c0', flex: 1, lineHeight: 18 }}>Please select the appropriate action for this contract.</Text>
                        </View>

                        <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 15 }}>Available Actions:</Text>

                        {/* Radio Options */}
                        <View style={{ gap: 10, marginBottom: 25 }}>
                            {actionOptions.map((option, index) => {
                                const isSelected = selectedAction === option;
                                return (
                                    <TouchableOpacity
                                        key={index}
                                        onPress={() => setSelectedAction(option)}
                                        activeOpacity={0.8}
                                        style={{
                                            borderWidth: isSelected ? 1.5 : 1,
                                            borderColor: isSelected ? '#fbb7b7ff' : COLORS.borderColor,
                                            backgroundColor: isSelected ? '#fee2e2' : COLORS.white,
                                            borderRadius: 8,
                                            paddingVertical: 12,
                                            paddingHorizontal: 15,
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            gap: 12
                                        }}
                                    >
                                        <View style={{
                                            height: 20,
                                            width: 20,
                                            borderRadius: 10,
                                            borderWidth: 2,
                                            borderColor: isSelected ? COLORS.danger : '#B0B0B0',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            {isSelected && (
                                                <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: COLORS.danger }} />
                                            )}
                                        </View>
                                        <Text style={{
                                            ...FONTS.font,
                                            color: COLORS.title,
                                            fontWeight: isSelected ? '600' : '400',
                                            fontSize: 14
                                        }}>
                                            {option}
                                        </Text>
                                    </TouchableOpacity>
                                )
                            })}
                        </View>

                        {/* Footer Buttons */}
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>

                            {/* Proceed Button - Blue */}
                            <TouchableOpacity
                                onPress={handleProceed}
                                style={{
                                    backgroundColor: '#4e6bf7', // Matched Blue
                                    borderRadius: 6,
                                    paddingVertical: 10,
                                    paddingHorizontal: 20,
                                    flexDirection: 'row',
                                    gap: 8,
                                    alignItems: 'center'
                                }}
                            >
                                <Feather name="check" size={16} color={COLORS.white} />
                                <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.white }}>Proceed</Text>
                            </TouchableOpacity>

                            {/* Cancel Button - Gray */}
                            <TouchableOpacity
                                onPress={closeActionModal}
                                style={{
                                    backgroundColor: '#fee2e2',
                                    borderRadius: 6,
                                    paddingVertical: 10,
                                    paddingHorizontal: 20,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    gap: 8
                                }}
                            >
                                <Feather name="x-circle" size={16} color={COLORS.danger} />
                                <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.danger }}>Cancel</Text>
                            </TouchableOpacity>

                        </View>

                    </Animated.View>
                </View>
            </Modal>

        </SafeAreaView>
    );
};

export default UpdateLoading;
