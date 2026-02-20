import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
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
    TextInput,
    ActivityIndicator,
    Alert
} from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import Feather from "react-native-vector-icons/Feather";
import FeatherIcon from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { useDispatch, useSelector } from 'react-redux';
import {
    amendContractRequest,
    resetAmend
} from '../../store/slices/contract/amendContract/amendContractSlice';
import { getAllContractsRequest } from '../../store/slices/contract/allContract/allContractSlice';

const LabelWithIcon = ({ icon, label }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>{icon}</View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{label}</Text>
    </View>
);

const { width } = Dimensions.get('window');

const AmendContract = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();

    // Selectors
    // We use allContract slice for the list, just like CancelContract
    const { contracts, isLoading: isContractsLoading } = useSelector(state => state.allContract);

    // We use amendContract slice for the actions (amending)
    const {
        isAmending,
        amendSuccess,
        amendError,
    } = useSelector(state => state.amendContract);

    // --- State (Matching CancelContract for consistency) ---
    const [contractNo, setContractNo] = useState('');
    const [price, setPrice] = useState('');
    const [seller, setSeller] = useState('');
    const [buyer, setBuyer] = useState('');
    const [commodity, setCommodity] = useState('');

    // Dates
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    // Date Picker state
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [activeDateField, setActiveDateField] = useState(''); // 'from', 'to'
    const [pickerDate, setPickerDate] = useState(new Date());

    // Dropdown Modal
    const [modalVisible, setModalVisible] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(''); // 'seller', 'buyer', 'commodity'

    // Amend-specific Modal State
    const [amendModalVisible, setAmendModalVisible] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Search Trigger (Visual only)
    const [isSearchTriggered, setIsSearchTriggered] = useState(false);

    // Edit Form Data (for Amendment)
    const [editCommodity, setEditCommodity] = useState('');
    const [editQuantity, setEditQuantity] = useState('');
    const [editQuantityUnit, setEditQuantityUnit] = useState('');
    const [editPrice, setEditPrice] = useState('');
    const [editPriceUnit, setEditPriceUnit] = useState('');
    const [editRemarks, setEditRemarks] = useState('');
    const [activeSelection, setActiveSelection] = useState(''); // Reuse modal for amend selections

    // Initial Load
    useEffect(() => {
        dispatch(getAllContractsRequest());
    }, [dispatch]);

    // Handle Amend Success/Failure
    useEffect(() => {
        if (amendSuccess) {
            Alert.alert("Success", "Contract Updated Successfully!", [
                {
                    text: 'OK',
                    onPress: () => {
                        handleCloseAmendModal();
                        dispatch(resetAmend());
                        dispatch(getAllContractsRequest()); // Refresh list
                    }
                }
            ]);
        } else if (amendError) {
            Alert.alert("Error", `Failed to update: ${amendError}`);
            dispatch(resetAmend());
        }
    }, [amendSuccess, amendError, dispatch]);


    // --- Filtering Logic (Matching CancelContract) ---

    // Derived Options for Dropdowns
    const options = useMemo(() => {
        const sellers = [...new Set(contracts.map(c => c.seller_name || c.seller))].filter(Boolean).map(s => ({ title: s }));
        const buyers = [...new Set(contracts.map(c => c.buyer_name || c.buyer))].filter(Boolean).map(b => ({ title: b }));
        const commodities = [...new Set(contracts.map(c => c.commodity_name || c.commodity || (c.commodityDetails?.[0]?.commodity_name)))].filter(Boolean).map(c => ({ title: c }));
        return { sellers, buyers, commodities };
    }, [contracts]);

    const amendOptions = {
        units: [{ title: "MT" }, { title: "Quintal" }, { title: "Kg" }, { title: "Lbs" }],
        priceUnits: [{ title: "MT" }, { title: "Quintal" }, { title: "Kg" }]
    };

    const getDropdownData = () => {
        if (activeDropdown === 'seller') return options.sellers;
        if (activeDropdown === 'buyer') return options.buyers;
        if (activeDropdown === 'commodity') return options.commodities;

        // Amend specific
        if (activeSelection === 'editCommodity') return options.commodities; // Use same commodities list
        if (activeSelection === 'editQuantityUnit') return amendOptions.units;
        if (activeSelection === 'editPriceUnit') return amendOptions.priceUnits;

        return [];
    };

    const getDropdownTitle = () => {
        if (activeDropdown === 'seller') return "Select Seller";
        if (activeDropdown === 'buyer') return "Select Buyer";
        if (activeDropdown === 'commodity' || activeSelection === 'editCommodity') return "Select Commodity";
        if (activeSelection === 'editQuantityUnit' || activeSelection === 'editPriceUnit') return "Select Unit";
        return "Select Option";
    };

    // Filtered Results
    const filteredResults = useMemo(() => {
        return contracts.filter(item => {
            const itemNo = (item.contract_number || item.id || '').toString().toLowerCase();
            const itemSeller = (item.seller_name || item.seller || '').toLowerCase();
            const itemBuyer = (item.buyer_name || item.buyer || '').toLowerCase();
            const itemCommodity0 = (item.commodity_name || item.commodity || (item.commodityDetails?.[0]?.commodity_name) || '').toLowerCase();
            const itemPrice = (item.price || item.commodityDetails?.[0]?.price || '').toString();

            if (contractNo && !itemNo.includes(contractNo.toLowerCase())) return false;
            if (seller && !itemSeller.includes(seller.toLowerCase())) return false;
            if (buyer && !itemBuyer.includes(buyer.toLowerCase())) return false;
            if (commodity && !itemCommodity0.includes(commodity.toLowerCase())) return false;
            if (price && !itemPrice.includes(price)) return false;

            if (fromDate || toDate) {
                const itemDate = new Date(item.created_at || item.createdAt);
                if (fromDate && itemDate < new Date(fromDate)) return false;
                if (toDate && itemDate > new Date(toDate)) return false;
            }

            // Exclude non-active contracts
            if (item.status && item.status.toLowerCase() !== 'active') return false;

            return true;
        });
    }, [contracts, contractNo, seller, buyer, commodity, price, fromDate, toDate]);

    // --- Handlers ---

    const handleSearch = () => {
        setIsSearchTriggered(true);
    };

    const handleClear = () => {
        setContractNo('');
        setPrice('');
        setSeller('');
        setBuyer('');
        setCommodity('');
        setFromDate('');
        setToDate('');
        setIsSearchTriggered(false);
        dispatch(getAllContractsRequest());
    };

    // Dropdowns
    const openDropdown = (type) => {
        setActiveDropdown(type);
        setActiveSelection(''); // Clear conflicting state
        setModalVisible(true);
    };

    // Amend Dropdowns
    const openAmendSelection = (type) => {
        setActiveSelection(type);
        setActiveDropdown(''); // Clear conflicting state
        setModalVisible(true);
    }

    const handleSelectOption = (item) => {
        // Search Filters
        if (activeDropdown === 'seller') setSeller(item.title);
        else if (activeDropdown === 'buyer') setBuyer(item.title);
        else if (activeDropdown === 'commodity') setCommodity(item.title);

        // Amend Form
        else if (activeSelection === 'editCommodity') setEditCommodity(item.title);
        else if (activeSelection === 'editQuantityUnit') setEditQuantityUnit(item.title);
        else if (activeSelection === 'editPriceUnit') setEditPriceUnit(item.title);

        setModalVisible(false);
    };

    // Date Picker
    const openDatePicker = (field) => {
        setActiveDateField(field);
        let currentDate = new Date();
        let dateString = field === 'from' ? fromDate : toDate;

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
        } else {
            setShowDatePicker(false);
        }
    };

    // --- Amend Logic ---

    const handleOpenAmendModal = (contract) => {
        setSelectedContract(contract);
        setEditCommodity(contract.commodity || contract.commodityDetails?.[0]?.commodity_name || '');
        setEditQuantity(String(contract.quantity || contract.commodityDetails?.[0]?.quantity || ''));
        setEditQuantityUnit(contract.quantityUnit || contract.commodityDetails?.[0]?.quantity_unit || '');
        setEditPrice(String(contract.price || contract.commodityDetails?.[0]?.price || ''));
        setEditPriceUnit(contract.priceUnit || contract.commodityDetails?.[0]?.price_unit || '');
        setEditRemarks(contract.remarks || '');

        setAmendModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    }

    const handleCloseAmendModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setAmendModalVisible(false);
            setSelectedContract(null);
        });
    }

    const handleUpdateContract = () => {
        if (!selectedContract) return;
        const validId = selectedContract.id;

        // Get the ID of the commodity detail row from the selected contract
        // We assume the first detail row is the one being amended as per the current UI context
        const commodityDetailId = selectedContract.commodityDetails?.[0]?.id;

        const amendData = {
            commodityDetails: {
                id: commodityDetailId,
                contract_id: validId,
                price: editPrice,
                price_unit: editPriceUnit,
                quantity: editQuantity,
                quantity_unit: editQuantityUnit
            }
        };

        dispatch(amendContractRequest({ id: validId, data: amendData }));
    }


    // --- Render Items ---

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
                    <View style={{ backgroundColor: status === 'active' || status === 'Active' ? COLORS.successLight : (status === 'Pending' ? '#FFF7E6' : COLORS.dangerLight), paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 }}>
                        <Text style={{ ...FONTS.fontXs, color: status === 'active' || status === 'Active' ? COLORS.success : (status === 'Pending' ? '#FFB020' : COLORS.danger), fontWeight: '700' }}>{status.toUpperCase()}</Text>
                    </View>
                </View>

                <View style={{ gap: 8 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Buyer:</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{buyerName}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Seller:</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{sellerName}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Commodity:</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{commodityName}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Volume:</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{volume}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Price:</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{priceVal}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ ...FONTS.font, color: COLORS.label, fontSize: 13 }}>Period:</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>{period}</Text>
                    </View>
                </View>

                {/* Actions */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, gap: 10, borderTopWidth: 1, borderTopColor: COLORS.borderColor, paddingTop: 10 }}>

                    <View style={{ width: 100, }}>
                        <TouchableOpacity
                            onPress={() => navigation.navigate('ContractDetails', { contractId: item.id || item.contract_id })}
                            style={{
                                flex: 1,
                                backgroundColor: COLORS.input,
                                paddingVertical: 8,
                                borderRadius: 8,
                                alignItems: 'center',
                                flexDirection: 'row',
                                justifyContent: 'center',
                                gap: 5
                            }}
                        >
                            <Feather name="eye" size={16} color={COLORS.text} />
                            <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.text }}>View</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ width: 100 }}>
                        <TouchableOpacity
                            onPress={() => handleOpenAmendModal(item)}
                            disabled={status.toLowerCase() === 'cancelled' || isAmending}
                            style={{
                                paddingVertical: 8,
                                backgroundColor: COLORS.secondary,
                                borderRadius: 6,
                                alignItems: 'center'
                            }}
                        >
                            <Text style={{ ...FONTS.font, color: COLORS.white }}>Amend</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Amend Contract'} />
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
                            <TouchableOpacity onPress={() => openDatePicker('from')}>
                                <View pointerEvents="none">
                                    <CustomInput
                                        placeholder="Start Date"
                                        value={fromDate}
                                        icon={<FeatherIcon name="calendar" size={20} color={COLORS.text} />}
                                        iconPosition="right"
                                    />
                                </View>
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1 }}>
                            <LabelWithIcon icon={<FeatherIcon name="calendar" size={18} color={COLORS.title} />} label="End Date" />
                            <TouchableOpacity onPress={() => openDatePicker('to')}>
                                <View pointerEvents="none">
                                    <CustomInput
                                        placeholder="End Date"
                                        value={toDate}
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
                            <TouchableOpacity
                                onPress={handleClear}
                                style={{
                                    paddingVertical: 12,
                                    borderRadius: SIZES.radius,
                                    borderWidth: 1,
                                    borderColor: COLORS.text,
                                    alignItems: 'center',
                                }}
                            >
                                <Text style={{ ...FONTS.font, color: COLORS.text, fontWeight: '600' }}>Clear</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1 }}>
                            <TouchableOpacity
                                onPress={handleSearch}
                                style={{
                                    paddingVertical: 12,
                                    borderRadius: SIZES.radius,
                                    backgroundColor: COLORS.primary,
                                    alignItems: 'center',
                                }}
                            >
                                <Text style={{ ...FONTS.font, color: COLORS.white, fontWeight: '600' }}>Search</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Results Section */}
                <View>
                    <Text style={{ ...FONTS.h6, marginBottom: 15, color: COLORS.title }}>
                        {isSearchTriggered ? `Search Results (${filteredResults.length})` : `All Contracts (${filteredResults.length})`}
                    </Text>

                    {isContractsLoading ? (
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
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
                        <View style={{ backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: SIZES.height * 0.7 }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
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
                                        style={{ paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}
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

            {/* Amend Side Modal - SLIDE IN ANIMATION */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={amendModalVisible}
                onRequestClose={handleCloseAmendModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 20
                }}>
                    <TouchableWithoutFeedback onPress={handleCloseAmendModal}>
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
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                        maxHeight: '90%'
                    }}>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* Modal Header */}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>Amend Contract - {selectedContract?.contract_number || selectedContract?.id}</Text>
                                <TouchableOpacity onPress={handleCloseAmendModal} style={{ height: 36, width: 36, borderRadius: 18, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' }}>
                                    <Feather name="x" size={20} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>

                            {/* Info Alert */}
                            <View style={{ backgroundColor: '#e3f2fd', padding: 12, borderRadius: 6, marginBottom: 20, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                <Feather name="info" size={18} color="#1565c0" />
                                <Text style={{ ...FONTS.fontXs, color: '#1565c0', flex: 1, lineHeight: 18 }}>You can only amend commodity, quantity, and price related fields.</Text>
                            </View>

                            {/* Form Fields */}

                            {/* Commodity Dropdown */}
                            <View style={GlobalStyleSheet.inputGroup}>
                                <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                                    <LabelWithIcon icon={<Feather name="box" size={18} color={COLORS.warning} />} label="Commodity" />
                                    <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> * :</Text>
                                </View>
                                <TouchableOpacity onPress={() => openAmendSelection('editCommodity')}>
                                    <View pointerEvents="none">
                                        <CustomInput placeholder="Select..." value={editCommodity} icon={<Feather name="chevron-down" size={20} color={COLORS.text} />} />
                                    </View>
                                </TouchableOpacity>
                            </View>

                            {/* Quantity Row */}
                            <View style={{ flexDirection: 'row', gap: 15 }}>
                                <View style={[GlobalStyleSheet.inputGroup, { flex: 1 }]}>
                                    <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                                        <LabelWithIcon icon={<Feather name="layers" size={18} color={COLORS.primary} />} label="Quantity" />
                                        <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> * :</Text>
                                    </View>
                                    <CustomInput placeholder="Enter Quantity" value={editQuantity} onChangeText={setEditQuantity} keyboardType="numeric" />
                                </View>
                                <View style={[GlobalStyleSheet.inputGroup, { flex: 1 }]}>
                                    <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                                        <LabelWithIcon icon={<Feather name="package" size={18} color={COLORS.info} />} label="Quantity Unit" />
                                        <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> * :</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => openAmendSelection('editQuantityUnit')}>
                                        <View pointerEvents="none">
                                            <CustomInput placeholder="Select..." value={editQuantityUnit} icon={<Feather name="chevron-down" size={20} color={COLORS.text} />} />
                                        </View>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* Price Row */}
                            <View style={{ flexDirection: 'row', gap: 15 }}>
                                <View style={[GlobalStyleSheet.inputGroup, { flex: 1 }]}>
                                    <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                                        <LabelWithIcon icon={<Feather name="dollar-sign" size={18} color={COLORS.primary} />} label="Price" />
                                        <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> * :</Text>
                                    </View>
                                    <CustomInput placeholder="Enter Price" value={editPrice} onChangeText={setEditPrice} keyboardType="numeric" />
                                </View>
                                <View style={[GlobalStyleSheet.inputGroup, { flex: 1 }]}>
                                    <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                                        <LabelWithIcon icon={<Feather name="tag" size={18} color={COLORS.success} />} label="Price Unit" />
                                        <Text style={{ ...GlobalStyleSheet.label, color: COLORS.danger }}> * :</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => openAmendSelection('editPriceUnit')}>
                                        <View pointerEvents="none">
                                            <CustomInput placeholder="Select..." value={editPriceUnit} icon={<Feather name="chevron-down" size={20} color={COLORS.text} />} />
                                        </View>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View style={GlobalStyleSheet.inputGroup}>
                                <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                                    <LabelWithIcon icon={<Feather name="edit-2" size={18} color={COLORS.text} />} label="Remarks" />
                                    <Text style={{ ...GlobalStyleSheet.label, color: COLORS.text }}> :</Text>
                                </View>
                                <TextInput
                                    style={[GlobalStyleSheet.formControl, { height: 80, textAlignVertical: 'top', paddingTop: 10 }]}
                                    placeholder="Enter any remarks for this amendment"
                                    placeholderTextColor={COLORS.label}
                                    multiline={true}
                                    value={editRemarks}
                                    onChangeText={setEditRemarks}
                                />
                            </View>

                            {/* Footer Buttons - Matched to Image Style */}
                            <View style={{ flexDirection: 'row', gap: 15, marginTop: 10, justifyContent: 'flex-start' }}>

                                {/* Submit - Blue */}
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    style={{
                                        backgroundColor: '#4e6bf7',
                                        borderRadius: 6,
                                        paddingVertical: 10,
                                        paddingHorizontal: 15,
                                        alignItems: 'center',
                                        flexDirection: 'row',
                                        gap: 8,
                                    }}
                                    onPress={handleUpdateContract}
                                    disabled={isAmending}
                                >
                                    {isAmending ? <ActivityIndicator size="small" color={COLORS.white} /> : <Feather name="check" size={16} color={COLORS.white} />}
                                    <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.white }}>{isAmending ? "Submitting..." : "Submit Amendment"}</Text>
                                </TouchableOpacity>

                                {/* Cancel - Gray */}
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    style={{
                                        backgroundColor: '#fee2e2',
                                        borderRadius: 6,
                                        paddingVertical: 10,
                                        paddingHorizontal: 15,
                                        alignItems: 'center',
                                        flexDirection: 'row',
                                        gap: 8,
                                    }}
                                    onPress={handleCloseAmendModal}
                                    disabled={isAmending}
                                >
                                    <Feather name="x-circle" size={16} color={COLORS.danger} />
                                    <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.danger }}>Cancel</Text>
                                </TouchableOpacity>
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

export default AmendContract;
