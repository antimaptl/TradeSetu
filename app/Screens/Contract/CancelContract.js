import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
    StyleSheet,
    Text,
    View,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Modal,
    FlatList,
    TouchableWithoutFeedback,
    Platform,
    Animated,
    Dimensions,
    Easing,
    TextInput,
    ActivityIndicator,
    Alert
} from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import CustomButton from '../../components/CustomButton';
import FeatherIcon from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import ButtonLight from '../../components/Button/ButtonLight';
import ButtonOutline from '../../components/Button/ButtonOutline';
import { useDispatch, useSelector } from 'react-redux';
import { getAllContractsRequest } from '../../store/slices/contract/allContract/allContractSlice';
import { cancelContractRequest, resetCancelContract } from '../../store/slices/contract/cancelContract/cancelContractSlice';

const LabelWithIcon = ({ icon, label }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>{icon}</View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{label}</Text>
    </View>
);

const { width } = Dimensions.get('window');

const CancelContract = (props) => {
    const navigation = useNavigation();

    const dispatch = useDispatch();
    const { contracts, isLoading, error } = useSelector(state => state.allContract);
    const { isCancelling, cancelSuccess, cancelError } = useSelector(state => state.cancelContract);

    // --- State ---
    const [contractNo, setContractNo] = useState('');
    const [price, setPrice] = useState('');
    const [seller, setSeller] = useState('');
    const [buyer, setBuyer] = useState('');
    const [commodity, setCommodity] = useState('');

    // Dates
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [activeDateInfo, setActiveDateInfo] = useState('start'); // 'start' or 'end'
    const [pickerDate, setPickerDate] = useState(new Date());

    // Dropdown Modal
    const [modalVisible, setModalVisible] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(''); // 'seller', 'buyer', 'commodity'

    // Cancel Modal State
    const [cancelModalVisible, setCancelModalVisible] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Cancellation Form Data
    const [hasCancellationAmount, setHasCancellationAmount] = useState('Yes');
    const [cancellationAmount, setCancellationAmount] = useState('');
    const [payableBy, setPayableBy] = useState('');

    // Search Trigger
    const [isSearchTriggered, setIsSearchTriggered] = useState(false);

    // Initial Load
    useEffect(() => {
        dispatch(getAllContractsRequest());
    }, [dispatch]);

    // Handle Cancel Success/Error
    useEffect(() => {
        if (cancelSuccess) {
            Alert.alert('Success', 'Contract cancelled successfully', [
                {
                    text: 'OK',
                    onPress: () => {
                        dispatch(resetCancelContract());
                        handleCloseCancelModal();
                        dispatch(getAllContractsRequest()); // Refresh list
                    }
                }
            ]);
        }

        if (cancelError) {
            Alert.alert('Error', cancelError || 'Failed to cancel contract');
            dispatch(resetCancelContract());
        }
    }, [cancelSuccess, cancelError, dispatch]);

    // --- Filters ---

    // Derived Options for Dropdowns (Unique values from contracts)
    const options = useMemo(() => {
        const sellers = [...new Set(contracts.map(c => c.seller_name || c.seller))].filter(Boolean).map(s => ({ title: s }));
        const buyers = [...new Set(contracts.map(c => c.buyer_name || c.buyer))].filter(Boolean).map(b => ({ title: b }));
        const commodities = [...new Set(contracts.map(c => c.commodity_name || c.commodity || (c.commodityDetails?.[0]?.commodity_name)))].filter(Boolean).map(c => ({ title: c }));
        return { sellers, buyers, commodities };
    }, [contracts]);

    // Filtering Logic
    const filteredResults = useMemo(() => {
        // Show all if not searching, or show none? "Dynamic data la lo" -> usually implies populating the list initially.
        return contracts.filter(item => {
            const itemNo = (item.contract_number || item.id || '').toString().toLowerCase();
            const itemSeller = (item.seller_name || item.seller || '').toLowerCase();
            const itemBuyer = (item.buyer_name || item.buyer || '').toLowerCase();
            const itemCommodity0 = (item.commodity_name || item.commodity || (item.commodityDetails?.[0]?.commodity_name) || '').toLowerCase();
            const itemCommodity = itemCommodity0;
            const itemPrice = (item.price || item.commodityDetails?.[0]?.price || '').toString();

            // Check filters
            if (contractNo && !itemNo.includes(contractNo.toLowerCase())) return false;
            if (seller && !itemSeller.includes(seller.toLowerCase())) return false;
            if (buyer && !itemBuyer.includes(buyer.toLowerCase())) return false;
            if (commodity && !itemCommodity.includes(commodity.toLowerCase())) return false;
            if (price && !itemPrice.includes(price)) return false;

            // Date Range
            if (startDate || endDate) {
                const itemDate = new Date(item.created_at || item.createdAt);
                if (startDate && itemDate < new Date(startDate)) return false;
                if (endDate && itemDate > new Date(endDate)) return false;
            }

            // Exclude non-active contracts (Amend/Cancel should only be for active contracts as per user request)
            if (item.status && item.status.toLowerCase() !== 'active') return false;

            return true;
        });
    }, [contracts, contractNo, seller, buyer, commodity, price, startDate, endDate]);


    // --- Handlers ---

    // Date Picker
    const openDatePicker = (type) => {
        setActiveDateInfo(type);
        setPickerDate(new Date());
        setShowDatePicker(true);
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setShowDatePicker(false);
            const dateStr = selectedDate.toISOString().split('T')[0];
            if (activeDateInfo === 'start') setStartDate(dateStr);
            else setEndDate(dateStr);
        } else {
            setShowDatePicker(false);
        }
    };

    // Dropdown
    const openDropdown = (type) => {
        setActiveDropdown(type);
        setModalVisible(true);
    };

    const handleSelectOption = (item) => {
        if (activeDropdown === 'seller') setSeller(item.title);
        else if (activeDropdown === 'buyer') setBuyer(item.title);
        else if (activeDropdown === 'commodity') setCommodity(item.title);
        setModalVisible(false);
    };

    const getDropdownData = () => {
        if (activeDropdown === 'seller') return options.sellers;
        if (activeDropdown === 'buyer') return options.buyers;
        if (activeDropdown === 'commodity') return options.commodities;
        return [];
    };

    const getDropdownTitle = () => {
        if (activeDropdown === 'seller') return "Select Seller";
        if (activeDropdown === 'buyer') return "Select Buyer";
        if (activeDropdown === 'commodity') return "Select Commodity";
        return "Select Option";
    };

    // Actions
    const handleSearch = () => {
        setIsSearchTriggered(true);
    };

    const handleClear = () => {
        setContractNo('');
        setPrice('');
        setSeller('');
        setBuyer('');
        setCommodity('');
        setStartDate(null);
        setEndDate(null);
        setIsSearchTriggered(false);
        dispatch(getAllContractsRequest()); // Re-fetch to be sure
    };

    // --- Cancellation Modal Logic ---
    const handleOpenCancelModal = (contract) => {
        setSelectedContract(contract);
        setHasCancellationAmount('Yes');
        setCancellationAmount('');
        setPayableBy('');
        setCancelModalVisible(true);
    }

    const handleCloseCancelModal = () => {
        setCancelModalVisible(false);
        setSelectedContract(null);
    }

    const handleSubmitCancellation = () => {
        console.log("------- Submit Cancellation Pressed -------");
        console.log("Selected Contract:", JSON.stringify(selectedContract, null, 2));

        if (selectedContract && selectedContract.id) {
            const contractId = selectedContract.id;
            console.log("Contract ID:", contractId);

            // Construct payload based on screenshot structure
            const cancelData = {
                cancellation_payable: hasCancellationAmount, // "Yes" or "No"
                cancellation_amount: (hasCancellationAmount === 'Yes' && cancellationAmount) ? cancellationAmount : null,
                payable_by: (hasCancellationAmount === 'Yes' && payableBy) ? payableBy : null
            };

            console.log("Cancellation Data Payload:", JSON.stringify(cancelData, null, 2));

            dispatch(cancelContractRequest({ id: contractId, data: cancelData }));
        } else {
            console.error("ERROR: selectedContract OR selectedContract.id is INVALID");
            Alert.alert("Error", "Invalid contract data. Cannot cancel.");
        }
    }


    const renderResultItem = ({ item }) => {
        const contractId = item.contract_number || item.id;
        const status = item.status || 'Active';
        const buyerName = item.buyer_name || item.buyer || '-';
        const sellerName = item.seller_name || item.seller || '-';
        const commodityName = item.commodity_name || (item.commodityDetails?.[0]?.commodity_name) || item.commodity || '-';
        const volume = item.quantity ? `${item.quantity} ${item.quantity_unit || ''}` : (item.commodityDetails?.[0]?.quantity ? `${item.commodityDetails[0].quantity} ${item.commodityDetails[0].quantity_unit}` : '-');
        const priceVal = item.price ? `₹ ${item.price}/${item.price_unit || ''}` : (item.commodityDetails?.[0]?.price ? `₹ ${item.commodityDetails[0].price}/${item.commodityDetails[0].price_unit}` : '-');
        const period = (item.delivery_period_from && item.delivery_period_to)
            ? `${item.delivery_period_from.split('T')[0]} - ${item.delivery_period_to.split('T')[0]}`
            : '-';

        return (
            <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15, paddingHorizontal: 15, paddingVertical: 15 }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, fontSize: 16 }}>{contractId}</Text>
                    <View style={{ backgroundColor: status === 'active' || status === 'Active' ? COLORS.successLight : COLORS.dangerLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 }}>
                        <Text style={{ ...FONTS.fontXs, color: status === 'active' || status === 'Active' ? COLORS.success : COLORS.danger, fontWeight: '700' }}>{status.toUpperCase()}</Text>
                    </View>
                </View>

                <View style={{ gap: 8 }}>
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Buyer:</Text>
                        <Text style={styles.detailValue}>{buyerName}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Seller:</Text>
                        <Text style={styles.detailValue}>{sellerName}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Commodity:</Text>
                        <Text style={styles.detailValue}>{commodityName}</Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Volume:</Text>
                        <Text style={styles.detailValue}>{volume}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Price:</Text>
                        <Text style={styles.detailValue}>{priceVal}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Period:</Text>
                        <Text style={styles.detailValue}>{period}</Text>
                    </View>
                </View>

                {/* Actions */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, gap: 10, borderTopWidth: 1, borderTopColor: COLORS.borderColor, paddingTop: 10 }}>

                    <View style={{ width: 100, }}>
                        <ButtonOutline
                            title="View"
                            color={COLORS.text}
                            onPress={() => navigation.navigate('ContractDetails', { contractId: item.id || item.contract_id })}
                            style={{ paddingVertical: 8, borderColor: COLORS.borderColor }}
                            textStyle={{ color: COLORS.text }}
                        />
                    </View>
                    <View style={{ width: 100 }}>
                        <ButtonLight
                            title="Cancel"
                            color={COLORS.danger}
                            onPress={() => handleOpenCancelModal(item)}
                            style={{ paddingVertical: 8 }}
                            disabled={status.toLowerCase() === 'cancelled' || isCancelling}
                        />
                    </View>
                </View>
            </View>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Cancel Contract'} />
            <ScrollView contentContainerStyle={{ paddingBottom: 50, paddingHorizontal: 15, paddingTop: 15 }}>

                {/* Search Form Card */}
                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                    <Text style={{ ...FONTS.h6, marginBottom: 15, color: COLORS.title }}>Search Criteria</Text>

                    {/* Dropdowns */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <LabelWithIcon icon={<FeatherIcon name="user" size={18} color={COLORS.primary} />} label="Seller" />
                        <TouchableOpacity onPress={() => openDropdown('seller')}>
                            <View pointerEvents="none">
                                <CustomInput
                                    placeholder="Select Seller"
                                    value={seller}
                                    icon={<FeatherIcon name="chevron-down" size={20} color={COLORS.text} />}
                                    iconPosition="right"
                                />
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View style={GlobalStyleSheet.inputGroup}>
                        <LabelWithIcon icon={<FeatherIcon name="user-plus" size={18} color={COLORS.info} />} label="Buyer" />
                        <TouchableOpacity onPress={() => openDropdown('buyer')}>
                            <View pointerEvents="none">
                                <CustomInput
                                    placeholder="Select Buyer"
                                    value={buyer}
                                    icon={<FeatherIcon name="chevron-down" size={20} color={COLORS.text} />}
                                    iconPosition="right"
                                />
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View style={GlobalStyleSheet.inputGroup}>
                        <LabelWithIcon icon={<FeatherIcon name="box" size={18} color={COLORS.warning} />} label="Commodity" />
                        <TouchableOpacity onPress={() => openDropdown('commodity')}>
                            <View pointerEvents="none">
                                <CustomInput
                                    placeholder="Select Commodity"
                                    value={commodity}
                                    icon={<FeatherIcon name="chevron-down" size={20} color={COLORS.text} />}
                                    iconPosition="right"
                                />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Contract No & Price */}
                    <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15 }}>
                        <View style={{ flex: 1 }}>
                            <LabelWithIcon icon={<FeatherIcon name="file-text" size={18} color={COLORS.success} />} label="Contract No" />
                            <CustomInput
                                placeholder="Contract No"
                                value={contractNo}
                                onChangeText={setContractNo}
                            />
                        </View>
                        <View style={{ flex: 1 }}>
                            <LabelWithIcon icon={<FeatherIcon name="dollar-sign" size={18} color={COLORS.error} />} label="Price" />
                            <CustomInput
                                placeholder="Price"
                                value={price}
                                onChangeText={setPrice}
                                keyboardType="numeric"
                            />
                        </View>
                    </View>

                    {/* Dates */}
                    <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
                        <View style={{ flex: 1 }}>
                            <LabelWithIcon icon={<FeatherIcon name="calendar" size={18} color={COLORS.title} />} label="Start Date" />
                            <TouchableOpacity onPress={() => openDatePicker('start')}>
                                <View pointerEvents="none">
                                    <CustomInput
                                        placeholder="Start Date"
                                        value={startDate}
                                        icon={<FeatherIcon name="calendar" size={20} color={COLORS.text} />}
                                        iconPosition="right"
                                    />
                                </View>
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1 }}>
                            <LabelWithIcon icon={<FeatherIcon name="calendar" size={18} color={COLORS.title} />} label="End Date" />
                            <TouchableOpacity onPress={() => openDatePicker('end')}>
                                <View pointerEvents="none">
                                    <CustomInput
                                        placeholder="End Date"
                                        value={endDate}
                                        icon={<FeatherIcon name="calendar" size={20} color={COLORS.text} />}
                                        iconPosition="right"
                                    />
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Action Buttons */}
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                        <View style={{ flex: 1 }}>
                            <CustomButton title="Clear" onPress={handleClear} outline color={COLORS.text} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <CustomButton title="Search" onPress={handleSearch} color={COLORS.primary} />
                        </View>
                    </View>
                </View>

                {/* Results Section */}
                <View>
                    <Text style={{ ...FONTS.h6, marginBottom: 15, color: COLORS.title }}>
                        {isSearchTriggered ? `Search Results (${filteredResults.length})` : `All Contracts (${filteredResults.length})`}
                    </Text>

                    {isLoading ? (
                        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
                    ) : filteredResults.length === 0 ? (
                        <View style={{ alignItems: 'center', marginTop: 20 }}>
                            <Text style={{ ...FONTS.font, color: COLORS.text }}>No contracts found.</Text>
                        </View>
                    ) : (
                        filteredResults.map((item, index) => (
                            <View key={index}>
                                {renderResultItem({ item })}
                            </View>
                        ))
                    )}
                </View>

            </ScrollView>

            {/* Dropdown Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContainer}>
                            <View style={styles.modalHeader}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>{getDropdownTitle()}</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}>
                                    <FeatherIcon name="x" size={24} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={getDropdownData()}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.modalItem}
                                        onPress={() => handleSelectOption(item)}
                                    >
                                        <Text style={{ ...FONTS.font, color: COLORS.text }}>{item.title}</Text>
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Cancel Contract Side Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={cancelModalVisible}
                onRequestClose={handleCloseCancelModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 20
                }}>
                    <TouchableWithoutFeedback onPress={handleCloseCancelModal}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>

                    <Animated.View style={{
                        width: '100%',
                        maxWidth: 400,
                        backgroundColor: COLORS.white,
                        borderRadius: 24,
                        padding: 25,
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                        maxHeight: '90%'
                    }}>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* Modal Header */}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>Cancel Contract – {selectedContract?.contract_number || selectedContract?.id}</Text>
                                <TouchableOpacity onPress={handleCloseCancelModal} style={{ height: 36, width: 36, borderRadius: 18, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' }}>
                                    <FeatherIcon name="x" size={20} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>

                            {/* Questions - Radio Buttons */}
                            <View style={{ marginBottom: 20 }}>
                                <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                                    <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>Is there any Cancellation Amount</Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.danger, fontWeight: '600' }}> * :</Text>
                                </View>

                                <View style={{ flexDirection: 'row', gap: 20 }}>
                                    {['Yes', 'No'].map((opt) => (
                                        <TouchableOpacity
                                            key={opt}
                                            onPress={() => setHasCancellationAmount(opt)}
                                            style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
                                        >
                                            <View style={{
                                                height: 20, width: 20, borderRadius: 10, borderWidth: 2,
                                                borderColor: hasCancellationAmount === opt ? COLORS.primary : COLORS.borderColor,
                                                alignItems: 'center', justifyContent: 'center'
                                            }}>
                                                {hasCancellationAmount === opt && (
                                                    <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: COLORS.primary }} />
                                                )}
                                            </View>
                                            <Text style={{ ...FONTS.font, color: COLORS.text }}>{opt}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {hasCancellationAmount === 'Yes' && (
                                <>
                                    <View style={GlobalStyleSheet.inputGroup}>
                                        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                                            <LabelWithIcon icon={<FeatherIcon name="dollar-sign" size={18} color={COLORS.danger} />} label="Cancellation Amount (Rs)" />
                                            <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> * :</Text>
                                        </View>
                                        <CustomInput
                                            placeholder="Enter cancellation amount"
                                            value={cancellationAmount}
                                            onChangeText={setCancellationAmount}
                                            keyboardType="numeric"
                                        />
                                    </View>

                                    <View style={GlobalStyleSheet.inputGroup}>
                                        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                                            <LabelWithIcon icon={<FeatherIcon name="user" size={18} color={COLORS.primary} />} label="Payable By" />
                                            <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> * :</Text>
                                        </View>
                                        <CustomInput
                                            placeholder="Select..."
                                            value={payableBy}
                                            onChangeText={setPayableBy}
                                            icon={<FeatherIcon name="chevron-down" size={20} color={COLORS.text} />}
                                        />
                                    </View>
                                </>
                            )}

                            {/* Footer Buttons (Matched to Image) */}
                            <View style={{ flexDirection: 'row', gap: 15, marginTop: 10, justifyContent: 'flex-start' }}>
                                {/* Submit Button (Blue) */}
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    style={{
                                        backgroundColor: '#4e6bf7', // Approximating the blue from image
                                        borderRadius: 6,
                                        paddingVertical: 10,
                                        paddingHorizontal: 15,
                                        alignItems: 'center',
                                        flexDirection: 'row',
                                        gap: 8,
                                    }}
                                    onPress={handleSubmitCancellation}
                                    disabled={isCancelling}
                                >
                                    {isCancelling ? <ActivityIndicator size="small" color={COLORS.white} /> : <FeatherIcon name="check" size={16} color={COLORS.white} />}
                                    <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.white }}>{isCancelling ? "Processing..." : "Submit Cancellation"}</Text>
                                </TouchableOpacity>

                                {/* Cancel Button (Dark Gray) */}
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    style={{
                                        backgroundColor: '#fee2e2', // Dark gray
                                        borderRadius: 6,
                                        paddingVertical: 10,
                                        paddingHorizontal: 15,
                                        alignItems: 'center',
                                        flexDirection: 'row',
                                        gap: 8,
                                    }}
                                    onPress={handleCloseCancelModal}
                                    disabled={isCancelling}
                                >
                                    <FeatherIcon name="x-circle" size={16} color={COLORS.primary} />
                                    <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.primary }}>Cancel</Text>
                                </TouchableOpacity>
                            </View>

                        </ScrollView>
                    </Animated.View>
                </View>
            </Modal>

            {/* Date Picker */}
            {showDatePicker && (
                <DateTimePicker
                    value={pickerDate}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                />
            )}

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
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
        maxHeight: SIZES.height * 0.7,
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
        borderBottomColor: COLORS.borderColor,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    detailLabel: {
        ...FONTS.font,
        color: COLORS.label,
        marginBottom: 4,
        fontSize: 13,
    },
    detailValue: {
        ...FONTS.font,
        color: COLORS.title,
        fontWeight: '600',
        fontSize: 15,
    }
});

export default CancelContract;
