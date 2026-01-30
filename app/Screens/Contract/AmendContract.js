import React, { useState, useRef } from 'react';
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
    TextInput
} from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import Feather from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { useDispatch, useSelector } from 'react-redux';
import {
    searchContractRequest,
    amendContractRequest,
    resetAmend,
    resetSearch
} from '../../store/slices/contract/amendContract/amendContractSlice';

const LabelWithIcon = ({ icon, label }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>{icon}</View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{label}</Text>
    </View>
);

const { width } = Dimensions.get('window');

// Data Options
const options = {
    buyer: [{ title: "Buyer X" }, { title: "Buyer Y" }],
    seller: [{ title: "Seller M" }, { title: "Seller N" }],
    commodity: [{ title: "Wheat" }, { title: "Rice" }, { title: "Corn" }, { title: "Soybean" }],
    // New dropdown options for Amendment
    units: [{ title: "MT" }, { title: "Quintal" }, { title: "Kg" }, { title: "Lbs" }],
    priceUnits: [{ title: "MT" }, { title: "Quintal" }, { title: "Kg" }],
};

// Mock Data Removed
// const MockSearchResults = [...];

const AmendContract = () => {
    const dispatch = useDispatch();
    const {
        searchResults,
        isSearching,
        searchError,
        isAmending,
        amendSuccess,
        amendError,
        amendedContract
    } = useSelector(state => state.amendContract);

    // Form State (Search)
    const [sellerName, setSellerName] = useState('');
    const [buyerName, setBuyerName] = useState('');
    const [commodity, setCommodity] = useState('');
    const [contractNo, setContractNo] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [price, setPrice] = useState('');

    // Modal / Dropdown State (General Selection)
    const [modalVisible, setModalVisible] = useState(false);
    const [activeSelection, setActiveSelection] = useState('');

    // Table Results State
    const [showTable, setShowTable] = useState(false);

    // Amend Modal State
    const [amendModalVisible, setAmendModalVisible] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Edit Form Data
    const [editCommodity, setEditCommodity] = useState('');
    const [editQuantity, setEditQuantity] = useState('');
    const [editQuantityUnit, setEditQuantityUnit] = useState('');
    const [editPrice, setEditPrice] = useState('');
    const [editPriceUnit, setEditPriceUnit] = useState('');
    const [editRemarks, setEditRemarks] = useState('');

    // Date Picker State
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [activeDateField, setActiveDateField] = useState(''); // 'from', 'to'
    const [pickerDate, setPickerDate] = useState(new Date());

    const handleClear = () => {
        setSellerName('');
        setBuyerName('');
        setCommodity('');
        setContractNo('');
        setFromDate('');
        setToDate('');
        setPrice('');
        setShowTable(false);
        dispatch(resetSearch());
    }

    const openSelectionModal = (type) => {
        setActiveSelection(type);
        setModalVisible(true);
    }

    const handleSelectOption = (item) => {
        if (activeSelection === 'seller') setSellerName(item.title);
        else if (activeSelection === 'buyer') setBuyerName(item.title);
        else if (activeSelection === 'commodity') setCommodity(item.title);

        // Amend specific selections
        else if (activeSelection === 'editCommodity') setEditCommodity(item.title);
        else if (activeSelection === 'editQuantityUnit') setEditQuantityUnit(item.title);
        else if (activeSelection === 'editPriceUnit') setEditPriceUnit(item.title);

        setModalVisible(false);
        setActiveSelection('');
    }

    const getOptionsData = () => {
        if (activeSelection === 'seller') return options.seller;
        if (activeSelection === 'buyer') return options.buyer;
        if (activeSelection === 'commodity') return options.commodity;

        // Amend Options
        if (activeSelection === 'editCommodity') return options.commodity;
        if (activeSelection === 'editQuantityUnit') return options.units;
        if (activeSelection === 'editPriceUnit') return options.priceUnits;

        return [];
    }

    const getModalTitle = () => {
        if (activeSelection === 'seller') return "Select Seller";
        if (activeSelection === 'buyer') return "Select Buyer";
        if (activeSelection === 'commodity' || activeSelection === 'editCommodity') return "Select Commodity";
        if (activeSelection === 'editQuantityUnit' || activeSelection === 'editPriceUnit') return "Select Unit";
        return "Select Option";
    }

    // Date Picker Handlers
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

    const handleSubmitSearch = () => {
        setShowTable(true);
        dispatch(searchContractRequest({
            sellerName,
            buyerName,
            commodity,
            contractNo,
            fromDate,
            toDate,
            price
        }));
    }

    // Handle Amend Success/Failure
    React.useEffect(() => {
        if (amendSuccess) {
            alert("Contract Updated Successfully!");
            handleCloseAmendModal();
            dispatch(resetAmend());
            // Optionally refresh search results
            dispatch(searchContractRequest({
                sellerName,
                buyerName,
                commodity,
                contractNo,
                fromDate,
                toDate,
                price
            }));
        } else if (amendError) {
            alert(`Failed to update: ${amendError}`);
        }
    }, [amendSuccess, amendError]);

    // --- Amend Modal Animation Logic ---
    const handleOpenAmendModal = (contract) => {
        setSelectedContract(contract);
        // Pre-fill fields
        setEditCommodity(contract.commodity);
        setEditQuantity(contract.quantity);
        setEditQuantityUnit(contract.quantityUnit);
        setEditPrice(contract.price);
        setEditPriceUnit(contract.priceUnit);
        setEditRemarks('');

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

        const amendData = {
            commodity: editCommodity,
            quantity: editQuantity,
            quantityUnit: editQuantityUnit,
            price: editPrice,
            priceUnit: editPriceUnit,
            remarks: editRemarks
        };

        dispatch(amendContractRequest({ id: selectedContract.id, data: amendData }));
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Amend Contract'} />

            <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
                <View style={GlobalStyleSheet.container}>

                    {/* Search Form */}
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>

                        {/* Seller Name (Select) */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon icon={<Feather name="user" size={18} color={COLORS.primary} />} label="Seller Name" />
                            <TouchableOpacity onPress={() => openSelectionModal('seller')}>
                                <View pointerEvents="none">
                                    <CustomInput placeholder="Select Seller Name" value={sellerName} icon={<Feather name="chevron-down" size={20} color={COLORS.text} />} />
                                </View>
                            </TouchableOpacity>
                        </View>

                        {/* Buyer Name (Select) */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon icon={<Feather name="user-plus" size={18} color={COLORS.info} />} label="Buyer Name" />
                            <TouchableOpacity onPress={() => openSelectionModal('buyer')}>
                                <View pointerEvents="none">
                                    <CustomInput placeholder="Select Buyer Name" value={buyerName} icon={<Feather name="chevron-down" size={20} color={COLORS.text} />} />
                                </View>
                            </TouchableOpacity>
                        </View>

                        {/* Commodity (Select) */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon icon={<Feather name="box" size={18} color={COLORS.warning} />} label="Commodity" />
                            <TouchableOpacity onPress={() => openSelectionModal('commodity')}>
                                <View pointerEvents="none">
                                    <CustomInput placeholder="Select Commodity" value={commodity} icon={<Feather name="chevron-down" size={20} color={COLORS.text} />} />
                                </View>
                            </TouchableOpacity>
                        </View>

                        {/* Contract No (Text Input) */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon icon={<Feather name="file-text" size={18} color={COLORS.success} />} label="Contract No" />
                            <CustomInput placeholder="Enter Contract No" value={contractNo} onChangeText={setContractNo} />
                        </View>

                        {/* From Date & To Date */}
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <View style={[GlobalStyleSheet.inputGroup, { width: '48%' }]}>
                                <LabelWithIcon icon={<Feather name="calendar" size={18} color={COLORS.title} />} label="From Date" />
                                <TouchableOpacity onPress={() => openDatePicker('from')}>
                                    <View pointerEvents="none">
                                        <CustomInput
                                            placeholder="From Date"
                                            value={fromDate}
                                            icon={<Feather name="calendar" size={18} color={COLORS.text} />}
                                            editable={false}
                                        />
                                    </View>
                                </TouchableOpacity>
                            </View>
                            <View style={[GlobalStyleSheet.inputGroup, { width: '48%' }]}>
                                <LabelWithIcon icon={<Feather name="calendar" size={18} color={COLORS.title} />} label="To Date" />
                                <TouchableOpacity onPress={() => openDatePicker('to')}>
                                    <View pointerEvents="none">
                                        <CustomInput
                                            placeholder="To Date"
                                            value={toDate}
                                            icon={<Feather name="calendar" size={18} color={COLORS.text} />}
                                            editable={false}
                                        />
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Price (Text Input) */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon icon={<Feather name="dollar-sign" size={18} color={COLORS.error} />} label="Price" />
                            <CustomInput placeholder="Enter Price" value={price} onChangeText={setPrice} keyboardType="numeric" />
                        </View>

                        {/* Action Buttons */}
                        <View style={{ flexDirection: 'row', gap: 15 }}>
                            <TouchableOpacity
                                onPress={handleClear}
                                style={{
                                    flex: 1,
                                    paddingVertical: 10,
                                    borderRadius: SIZES.radius,
                                    borderWidth: 1,
                                    borderColor: COLORS.primary,
                                    alignItems: 'center',
                                    flexDirection: 'row',
                                    justifyContent: 'center',
                                    gap: 8
                                }}
                            >
                                <Feather name="refresh-ccw" size={18} color={COLORS.primary} />
                                <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.primary }}>Clear</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleSubmitSearch}
                                style={{
                                    flex: 1,
                                    paddingVertical: 10,
                                    borderRadius: SIZES.radius,
                                    backgroundColor: COLORS.primary,
                                    alignItems: 'center',
                                    flexDirection: 'row',
                                    justifyContent: 'center',
                                    gap: 8
                                }}
                            >
                                <Feather name="search" size={18} color={COLORS.white} />
                                <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.white }}>Search</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Result Table (List of Cards) */}
                    {showTable && (
                        <View>
                            <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Search Results</Text>

                            {isSearching ? (
                                <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 20 }}>Searching...</Text>
                            ) : searchResults.length === 0 ? (
                                <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 20 }}>No contracts found.</Text>
                            ) : (
                                searchResults.map((data, index) => (
                                    <View
                                        key={index}
                                        style={{
                                            ...GlobalStyleSheet.card,
                                            padding: 15,
                                            marginBottom: 10,
                                            ...GlobalStyleSheet.shadow,
                                            borderRadius: 12,
                                        }}
                                    >
                                        {/* Header Row: ID & Status */}
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                                            <View>
                                                <Text style={{ ...FONTS.h6, color: COLORS.primary }}>{data.id}</Text>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>{data.date}</Text>
                                            </View>
                                            <View style={{
                                                paddingHorizontal: 10, paddingVertical: 4, borderRadius: 15,
                                                backgroundColor: data.status === 'Active' ? '#E6F7ED' : data.status === 'Pending' ? '#FFF7E6' : '#FEECEC'
                                            }}>
                                                <Text style={{ ...FONTS.fontXs, fontWeight: 'bold', color: data.status === 'Active' ? COLORS.success : data.status === 'Pending' ? '#FFB020' : COLORS.danger }}>
                                                    {data.status.toUpperCase()}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Seller / Buyer Row */}
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                                            <View style={{ flex: 1 }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Seller</Text>
                                                <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }} numberOfLines={1}>{data.seller}</Text>
                                            </View>
                                            <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Buyer</Text>
                                                <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }} numberOfLines={1}>{data.buyer}</Text>
                                            </View>
                                        </View>

                                        <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginVertical: 8 }} />

                                        {/* Commodity / Qty / Price Row */}
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
                                            <View>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Commodity</Text>
                                                <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{data.commodity}</Text>
                                            </View>
                                            <View>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Quantity</Text>
                                                <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{data.quantity} {data.quantityUnit}</Text>
                                            </View>
                                            <View style={{ alignItems: 'flex-end' }}>
                                                <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Price</Text>
                                                <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>₹{data.price}/{data.priceUnit}</Text>
                                            </View>
                                        </View>

                                        {/* Actions */}
                                        <View style={{ flexDirection: 'row', gap: 10 }}>
                                            <TouchableOpacity
                                                onPress={() => console.log('View', data.id)}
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

                                            <TouchableOpacity
                                                onPress={() => handleOpenAmendModal(data)}
                                                style={{
                                                    flex: 1,
                                                    backgroundColor: COLORS.secondary,
                                                    paddingVertical: 8,
                                                    borderRadius: 8,
                                                    alignItems: 'center',
                                                    flexDirection: 'row',
                                                    justifyContent: 'center',
                                                    gap: 6
                                                }}
                                            >
                                                <Feather name="edit" size={16} color={COLORS.white} />
                                                <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.white }}>Amend</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                )))}
                        </View>
                    )}

                </View>
            </ScrollView>

            {/* Selection Modal (Dropdowns) */}
            <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
                        <View style={{ backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: SIZES.height * 0.8 }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>{getModalTitle()}</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}><Feather name="x" size={24} color={COLORS.title} /></TouchableOpacity>
                            </View>
                            <FlatList
                                data={getOptionsData()}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity style={{ paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }} onPress={() => handleSelectOption(item)}>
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
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>Amend Contract - {selectedContract?.id}</Text>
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
                                <TouchableOpacity onPress={() => openSelectionModal('editCommodity')}>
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
                                    <TouchableOpacity onPress={() => openSelectionModal('editQuantityUnit')}>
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
                                    <TouchableOpacity onPress={() => openSelectionModal('editPriceUnit')}>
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
                                >
                                    <Feather name="check" size={16} color={COLORS.white} />
                                    <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.white }}>Submit Amendment</Text>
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
