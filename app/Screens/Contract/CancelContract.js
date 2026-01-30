import React, { useState, useRef } from 'react';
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
    TextInput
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

const LabelWithIcon = ({ icon, label }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>{icon}</View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{label}</Text>
    </View>
);

const { width } = Dimensions.get('window');

const CancelContract = (props) => {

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
    const [hasCancellationAmount, setHasCancellationAmount] = useState('Yes'); // Default 'Yes' based on image
    const [cancellationAmount, setCancellationAmount] = useState('');
    const [payableBy, setPayableBy] = useState('');

    // Search Results
    const [results, setResults] = useState([]);
    const [searched, setSearched] = useState(false);

    // --- Mock Data ---
    const sellerList = [{ title: 'Alpha Traders' }, { title: 'Global Exports' }, { title: 'Agri Corp' }];
    const buyerList = [{ title: 'Beta Solutions' }, { title: 'Fresh Foods' }, { title: 'Mega Mart' }];
    const commodityList = [{ title: 'Wheat' }, { title: 'Rice' }, { title: 'Sugar' }, { title: 'Cotton' }];

    const mockResults = [
        {
            id: 'CON-2025-001',
            buyer: 'Beta Solutions',
            seller: 'Alpha Traders',
            commodity: 'Wheat',
            volume: '100 MT',
            price: '₹ 22,000/MT',
            period: '10 Jan - 20 Jan',
            status: 'Active'
        },
        {
            id: 'CON-2025-005',
            buyer: 'Fresh Foods',
            seller: 'Global Exports',
            commodity: 'Rice',
            volume: '50 MT',
            price: '₹ 35,000/MT',
            period: '15 Jan - 25 Jan',
            status: 'Active'
        },
    ];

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
        if (activeDropdown === 'seller') return sellerList;
        if (activeDropdown === 'buyer') return buyerList;
        if (activeDropdown === 'commodity') return commodityList;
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
        // Simulate search
        setResults(mockResults);
        setSearched(true);
    };

    const handleClear = () => {
        setContractNo('');
        setPrice('');
        setSeller('');
        setBuyer('');
        setCommodity('');
        setStartDate(null);
        setEndDate(null);
        setResults([]);
        setSearched(false);
    };

    // --- Cancellation Modal Logic ---
    const handleOpenCancelModal = (contract) => {
        setSelectedContract(contract);
        setHasCancellationAmount('Yes'); // Default per image
        setCancellationAmount('');
        setPayableBy('');

        setCancelModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    }

    const handleCloseCancelModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setCancelModalVisible(false);
            setSelectedContract(null);
        });
    }

    const handleSubmitCancellation = () => {
        handleCloseCancelModal();
        alert("Contract Cancellation Submitted!");
    }


    const renderResultItem = ({ item }) => (
        <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 15, paddingHorizontal: 15, paddingVertical: 15 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}>
                <Text style={{ ...FONTS.h6, color: COLORS.title, fontSize: 16 }}>{item.id}</Text>
                <View style={{ backgroundColor: COLORS.successLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 }}>
                    <Text style={{ ...FONTS.fontXs, color: COLORS.success, fontWeight: '700' }}>{item.status.toUpperCase()}</Text>
                </View>
            </View>

            <View style={{ gap: 8 }}>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Buyer:</Text>
                    <Text style={styles.detailValue}>{item.buyer}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Seller:</Text>
                    <Text style={styles.detailValue}>{item.seller}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Commodity:</Text>
                    <Text style={styles.detailValue}>{item.commodity}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Volume:</Text>
                    <Text style={styles.detailValue}>{item.volume}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Price:</Text>
                    <Text style={styles.detailValue}>{item.price}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Period:</Text>
                    <Text style={styles.detailValue}>{item.period}</Text>
                </View>
            </View>

            {/* Actions */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, gap: 10, borderTopWidth: 1, borderTopColor: COLORS.borderColor, paddingTop: 10 }}>

                <View style={{ width: 100, }}>
                    <ButtonOutline
                        title="View"
                        color={COLORS.text}
                        onPress={() => { }} // Placeholder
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
                    />
                </View>
            </View>
        </View>
    );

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
                {searched && (
                    <View>
                        <Text style={{ ...FONTS.h6, marginBottom: 15, color: COLORS.title }}>Search Results ({results.length})</Text>
                        {results.map((item, index) => (
                            <View key={index}>
                                {renderResultItem({ item })}
                            </View>
                        ))}
                        {results.length === 0 && (
                            <View style={{ alignItems: 'center', marginTop: 20 }}>
                                <Text style={{ ...FONTS.font, color: COLORS.text }}>No contracts found.</Text>
                            </View>
                        )}
                    </View>
                )}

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
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>Amend Cancellation – {selectedContract?.id}</Text>
                                <TouchableOpacity onPress={handleCloseCancelModal} style={{ height: 36, width: 36, borderRadius: 18, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' }}>
                                    <FeatherIcon name="x" size={20} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>

                            {/* No header separator in image, simple white card feel, but I will keep clean spacing */}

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
                                >
                                    <FeatherIcon name="check" size={16} color={COLORS.white} />
                                    <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.white }}>Submit Cancellation</Text>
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
