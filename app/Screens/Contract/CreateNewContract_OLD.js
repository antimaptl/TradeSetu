import React, { useState, useRef, useMemo, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, TextInput, LayoutAnimation, Platform, UIManager, FlatList, KeyboardAvoidingView, Modal, TouchableWithoutFeedback } from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import CustomInput from '../../components/Input/CustomInput';
import CustomButton from '../../components/CustomButton';

import { format, differenceInDays } from 'date-fns';
import DateTimePicker from '@react-native-community/datetimepicker';

if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

const AccordionItem = ({
    title,
    index,
    expanded,
    completed,
    error,
    onToggle,
    children,
}) => {
    return (
        <View style={[
            styles.accordionCard,
            expanded && styles.accordionCardActive,
            error && styles.accordionCardError
        ]}>
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => onToggle(index)}
                style={styles.accordionHeader}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {/* Circle Indicator */}
                    <View style={[
                        styles.stepIndicator,
                        expanded && styles.stepIndicatorActive,
                        completed && styles.stepIndicatorCompleted,
                        error && styles.stepIndicatorError
                    ]}>
                        {completed ? (
                            <Feather name="check" size={12} color={COLORS.white} />
                        ) : (
                            <Text style={[styles.stepNumber, expanded && { color: COLORS.white }, error && { color: COLORS.white }]}>{index + 1}</Text>
                        )}
                    </View>
                    <Text style={[
                        styles.accordionTitle,
                        expanded && { color: COLORS.title },
                        error && { color: COLORS.danger }
                    ]}>{title}</Text>
                </View>

                <Feather
                    name={expanded ? "chevron-up" : (completed ? "check-circle" : "chevron-down")}
                    size={20}
                    color={completed ? COLORS.success : (error ? COLORS.danger : COLORS.text)}
                />
            </TouchableOpacity>

            {expanded && (
                <View style={styles.accordionBody}>
                    {children}
                    {error && (
                        <Text style={styles.errorText}>Please complete all required fields.</Text>
                    )}
                </View>
            )}
        </View>
    );
};

// Replaced styled Dropdown with Bottom Sheet Dropdown for better scrolling
const BottomSheetDropdown = ({ value, options, onSelect, placeholder, label, style, title }) => {
    const [modalVisible, setModalVisible] = useState(false);
    const [searchText, setSearchText] = useState('');

    const filteredOptions = useMemo(() => {
        if (!searchText) return options;
        return options.filter(opt => opt.toLowerCase().includes(searchText.toLowerCase()));
    }, [options, searchText]);

    return (
        <View style={[GlobalStyleSheet.inputGroup, { marginTop: 15 }, style]}>
            {label && <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 8 }}>{label}</Text>}
            <TouchableOpacity onPress={() => setModalVisible(true)}>
                <View pointerEvents="none">
                    <CustomInput
                        placeholder={placeholder}
                        value={value}
                        icon={<Feather name="chevron-down" size={20} color={COLORS.text} />}
                        editable={false}
                    />
                </View>
            </TouchableOpacity>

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
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>{title || placeholder}</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}>
                                    <Feather name="x" size={24} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>

                            {/* Search Input for Dropdown */}
                            <View style={{ marginBottom: 10 }}>
                                <CustomInput
                                    placeholder="Search..."
                                    value={searchText}
                                    onChangeText={setSearchText}
                                    icon={<Feather name="search" size={20} color={COLORS.text} />}
                                />
                            </View>

                            <FlatList
                                data={filteredOptions}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.modalItem}
                                        onPress={() => {
                                            onSelect(item);
                                            setModalVisible(false);
                                        }}
                                    >
                                        <Text style={{ ...FONTS.font, color: COLORS.title }}>{item}</Text>
                                    </TouchableOpacity>
                                )}
                                contentContainerStyle={{ paddingBottom: 20 }}
                            />
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
};



const CreateNewContract = () => {
    // --- Data States ---
    const [capacity, setCapacity] = useState('Buyer');

    // Section 0: Select Entity
    const [myEntity, setMyEntity] = useState('');
    const [brokerScope, setBrokerScope] = useState('');
    const entityOptions = ["TradeSetu Global", "AgriCorp Ltd", "Grain Masters"];
    const brokerScopeOptions = ["Buyer", "Seller"];

    // Section 1: Transport
    const [transportType, setTransportType] = useState(null);
    const transportOptions = ["Road", "Rail", "Sea", "Air"];

    // Section 2: Parties
    const [parties, setParties] = useState({
        seller: '', sellerRep: '',
        buyer: '', buyerRep: '',
        sellerBroker: '', sellerBrokerRep: '',
        buyerBroker: '', buyerBrokerRep: ''
    });

    const partyOptions = ["Alpha Traders", "Beta Solutions", "Gamma Brokers"];
    const repOptions = ["John Doe", "Jane Smith", "Mike Ross"];

    // Section 3: Commodity
    const [commodityDetails, setCommodityDetails] = useState({
        commodity: '',
        subcategory: '',
        variety: '', // Jins
        specRebate: '', // Specification and Rebate Schedule
        qualityRebate: '', // Select Quality Rebate Schedule
        quantity: '',
        quantityUnit: '', // Per
        tolerance: '', // Quantity Tolerance
        price: '',
        priceUnit: '', // Per
    });

    // Mock Options for Commodity
    const commodityOptions = ["Wheat", "Rice", "Corn", "Barley"];
    const subcategoryOptions = ["Milling", "Feed", "Industrial"];
    const varietyOptions = ["Winter", "Spring", "Durum"];
    const rebateOptions = ["Standard Spec", "Premium Spec", "Low Grade"];
    const unitOptions = ["MT", "KG", "Quintal"];
    const currencyOptions = ["INR/MT", "USD/MT", "INR/KG"];


    // Section 4: Logistics
    const [logistics, setLogistics] = useState({
        incoterms: '',
        origin: '',
        destination: '',
        deliveryFrom: '',
        deliveryTo: '',
        deliveryBasis: '',
        finalPlace: '' // Place for Final Quantity and Quality
    });

    const [daysDifference, setDaysDifference] = useState('');

    useEffect(() => {
        if (logistics.deliveryFrom && logistics.deliveryTo) {
            const start = new Date(logistics.deliveryFrom);
            const end = new Date(logistics.deliveryTo);
            const diff = differenceInDays(end, start);

            if (diff >= 0) {
                setDaysDifference(diff + 1); // 1 day if dates are same, inclusive
            } else {
                setDaysDifference(0);
            }
        } else {
            setDaysDifference('');
        }
    }, [logistics.deliveryFrom, logistics.deliveryTo]);

    // Mock Options for Logistics
    const incotermOptions = ["Ex Works", "FOB", "CIF", "DDP"];
    const locationOptions = ["Mumbai, India", "New Delhi, India", "Dubai, UAE", "London, UK"];
    const basisOptions = ["Daily", "Weekly", "Fortnightly", "Monthly"];
    const finalPlaceOptions = ["Origin", "Destination", "Third Party Location"];

    // Date Picker Logic
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [activeDateField, setActiveDateField] = useState(null); // 'from' or 'to'
    const [dateValue, setDateValue] = useState(new Date());

    const openDatePicker = (field) => {
        setActiveDateField(field);
        if (field === 'from' && logistics.deliveryFrom) {
            setDateValue(new Date(logistics.deliveryFrom));
        } else if (field === 'to' && logistics.deliveryTo) {
            setDateValue(new Date(logistics.deliveryTo));
        } else {
            setDateValue(new Date());
        }
        setShowDatePicker(true);
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(false);
        if (selectedDate) {
            const formattedDate = format(selectedDate, 'yyyy-MM-dd');
            if (activeDateField === 'from') {
                setLogistics(prev => ({ ...prev, deliveryFrom: formattedDate }));
            } else {
                setLogistics(prev => ({ ...prev, deliveryTo: formattedDate }));
            }
        }
    };

    // Section 5: Financials
    const [financials, setFinancials] = useState({
        paymentTerms: '',
        freeTime: '',
        freeTimePer: '',
        demurrage: '',
        demurragePer: '',
        otherTerms: ''
    });

    const timeUnitOptions = ["Days", "Hours"];

    // --- UI Logic States ---
    const [activeSection, setActiveSection] = useState(0);

    const [completedSections, setCompletedSections] = useState({});
    const [errorSections, setErrorSections] = useState({});

    // --- Validation Logic ---
    const validateSection = (index) => {
        let isValid = false;
        switch (index) {
            case 0: // Select Entity
                if (capacity === 'Broker') {
                    isValid = !!myEntity && !!brokerScope;
                } else {
                    isValid = !!myEntity;
                }
                break;
            case 1: // Transport
                isValid = !!transportType;
                break;
            case 2: // Parties Details: Seller, Buyer, and their Reps are mandatory
                isValid = !!parties.seller && !!parties.sellerRep && !!parties.buyer && !!parties.buyerRep;
                break;
            case 3: // Commodity
                isValid = !!commodityDetails.commodity
                    && !!commodityDetails.subcategory
                    && !!commodityDetails.variety
                    && !!commodityDetails.specRebate
                    && !!commodityDetails.qualityRebate
                    && !!commodityDetails.quantity
                    && !!commodityDetails.quantityUnit
                    && !!commodityDetails.tolerance
                    && !!commodityDetails.price
                    && !!commodityDetails.priceUnit;
                break;
            case 4: // Logistics
                isValid = !!logistics.incoterms
                    && !!logistics.origin
                    && !!logistics.destination
                    && !!logistics.deliveryFrom
                    && !!logistics.deliveryTo
                    && !!logistics.deliveryBasis
                    && !!logistics.finalPlace;

                // Add Date Validation
                if (logistics.deliveryFrom && logistics.deliveryTo) {
                    if (new Date(logistics.deliveryTo) < new Date(logistics.deliveryFrom)) {
                        isValid = false;
                    }
                }
                break;
            case 5: // Financials
                isValid = !!financials.paymentTerms
                    && !!financials.freeTime
                    && !!financials.freeTimePer
                    && !!financials.demurrage
                    && !!financials.demurragePer;
                break;
            default:
                isValid = true;
        }
        return isValid;
    };

    const handleNext = () => {
        const currentToValidate = activeSection !== null ? activeSection : 0;

        const isValid = validateSection(currentToValidate);
        if (isValid) {
            // setCompletedSections(prev => ({ ...prev, [currentToValidate]: true })); // No longer manually setting completed
            setErrorSections(prev => ({ ...prev, [currentToValidate]: false }));

            if (currentToValidate < 5) {
                toggleSection(currentToValidate + 1);
            } else {
                console.log("Submit Contract");
            }
        } else {
            setErrorSections(prev => ({ ...prev, [currentToValidate]: true }));
        }
    };

    const toggleSection = (index) => {
        // Prevent opening if previous sections are invalid? 
        // Requirement: "The second step should not open automatically just because Continue is pressed unless all required fields are valid."
        // If clicking manually on a header, do we block it? The requirement mentions "Continue is pressed".
        // But for consistency:

        // However, if manual toggle is allowed, let's keep it simple.
        // But let's check if we are jumping ahead.
        // Usually, accordion allows browsing. The constraint is on 'Continue'.
        // But "The second step should not open... unless... valid". implies sequential enforcement on click too?
        // Let's enforce sequential validation for manual toggles too if desired, 
        // but typically 'Continue' button enforces flow.
        // For now, I'll rely on handleNext for enforcement, and leave toggle loose (or strict if needed).
        // Let's implement Strict toggle for now to match "step should not open" intent.

        /* 
        if (index > 0 && !validateSection(index - 1)) {
            // Cannot jump ahead if previous invalid
            // But what if index 2 is clicked and 0 is valid but 1 is not?
            // Let's just allow toggling for now to avoid frustration, but handleNext enforces success.
        }
        */

        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setActiveSection(activeSection === index ? null : index);
    };

    // const isSectionCompleted = (index) => !!completedSections[index]; // Removed manual state
    const isSectionCompleted = (index) => validateSection(index); // Real-time validation
    const isSectionError = (index) => !!errorSections[index];

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FAFAFA' }}>
            <Header titleLeft leftIcon={'back'} title={'Create New Contract'} />
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                <View style={{ flex: 1 }}>
                    <ScrollView contentContainerStyle={{ paddingBottom: 150, paddingHorizontal: 20, paddingTop: 25 }}>

                        {/* Top Tabs */}
                        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 25 }}>
                            {['Buyer', 'Seller', 'Broker'].map(type => (
                                <TouchableOpacity
                                    key={type}
                                    onPress={() => { setCapacity(type); setMyEntity(''); setBrokerScope(''); }}
                                    style={{
                                        flex: 1,
                                        paddingVertical: 12,
                                        borderRadius: 12,
                                        backgroundColor: capacity === type ? COLORS.primary : COLORS.white,
                                        alignItems: 'center',
                                        borderWidth: 1,
                                        borderColor: capacity === type ? COLORS.primary : '#E0E0E0',
                                        elevation: capacity === type ? 4 : 1,
                                    }}
                                >
                                    <Text style={{ ...FONTS.font, fontWeight: '600', color: capacity === type ? COLORS.white : COLORS.text }}>{type}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Section 0: Select Entity */}
                        <AccordionItem
                            title="Select Entity"
                            index={0}
                            expanded={activeSection === 0}
                            completed={isSectionCompleted(0)}
                            error={isSectionError(0)}
                            onToggle={toggleSection}
                        >
                            <BottomSheetDropdown
                                label="Which Entity you want Use for Trading: *"
                                placeholder="Select entity..."
                                value={myEntity}
                                options={entityOptions}
                                onSelect={(val) => setMyEntity(val)}
                            />

                            {capacity === 'Broker' && (
                                <BottomSheetDropdown
                                    label="You are Broker for: *"
                                    placeholder="Select..."
                                    value={brokerScope}
                                    options={brokerScopeOptions}
                                    onSelect={(val) => setBrokerScope(val)}
                                />
                            )}
                        </AccordionItem>

                        {/* Section 1: Transport Mode */}
                        <AccordionItem
                            title="Transport Mode"
                            index={1}
                            expanded={activeSection === 1}
                            completed={isSectionCompleted(1)}
                            error={isSectionError(1)}
                            onToggle={toggleSection}
                        >
                            <BottomSheetDropdown
                                placeholder="Select Transportation Type"
                                value={transportType}
                                options={transportOptions}
                                onSelect={(val) => setTransportType(val)}
                            />
                        </AccordionItem>

                        {/* Section 2: Parties Details */}
                        <AccordionItem
                            title="Parties Details"
                            index={2}
                            expanded={activeSection === 2}
                            completed={isSectionCompleted(2)}
                            error={isSectionError(2)}
                            onToggle={toggleSection}
                        >
                            <BottomSheetDropdown
                                label="Seller *:"
                                placeholder="Select..."
                                value={parties.seller}
                                options={partyOptions}
                                onSelect={(v) => setParties({ ...parties, seller: v })}
                            />
                            <BottomSheetDropdown
                                label="Seller's Representative *:"
                                placeholder="Select..."
                                value={parties.sellerRep}
                                options={repOptions}
                                onSelect={(v) => setParties({ ...parties, sellerRep: v })}
                            />

                            <BottomSheetDropdown
                                label="Buyer *:"
                                placeholder="Select..."
                                value={parties.buyer}
                                options={partyOptions}
                                onSelect={(v) => setParties({ ...parties, buyer: v })}
                            />
                            <BottomSheetDropdown
                                label="Buyer's Representative *:"
                                placeholder="Select..."
                                value={parties.buyerRep}
                                options={repOptions}
                                onSelect={(v) => setParties({ ...parties, buyerRep: v })}
                            />

                            <BottomSheetDropdown
                                label="Seller's Broker :"
                                placeholder="Select..."
                                value={parties.sellerBroker}
                                options={partyOptions}
                                onSelect={(v) => setParties({ ...parties, sellerBroker: v })}
                            />
                            <BottomSheetDropdown
                                label="Seller's Broker Representative :"
                                placeholder="Select..."
                                value={parties.sellerBrokerRep}
                                options={repOptions}
                                onSelect={(v) => setParties({ ...parties, sellerBrokerRep: v })}
                            />

                            <BottomSheetDropdown
                                label="Buyer's Broker :"
                                placeholder="Select..."
                                value={parties.buyerBroker}
                                options={partyOptions}
                                onSelect={(v) => setParties({ ...parties, buyerBroker: v })}
                            />
                            <BottomSheetDropdown
                                label="Buyer's Broker Representative :"
                                placeholder="Select..."
                                value={parties.buyerBrokerRep}
                                options={repOptions}
                                onSelect={(v) => setParties({ ...parties, buyerBrokerRep: v })}
                            />
                        </AccordionItem>

                        {/* Section 3: Commodity Details */}
                        <AccordionItem
                            title="Commodity Details"
                            index={3}
                            expanded={activeSection === 3}
                            completed={isSectionCompleted(3)}
                            error={isSectionError(3)}
                            onToggle={toggleSection}
                        >
                            {/* Single Column Layout as requested */}
                            <BottomSheetDropdown
                                label="Commodity *"
                                placeholder="Select Commodity"
                                title="Select Commodity"
                                value={commodityDetails.commodity}
                                options={commodityOptions}
                                onSelect={v => setCommodityDetails({ ...commodityDetails, commodity: v })}
                            />

                            <BottomSheetDropdown
                                label="Subcategory *"
                                placeholder="Select Subcategory"
                                title="Select Subcategory"
                                value={commodityDetails.subcategory}
                                options={subcategoryOptions}
                                onSelect={v => setCommodityDetails({ ...commodityDetails, subcategory: v })}
                            />

                            <BottomSheetDropdown
                                label="Variety / Jins *"
                                placeholder="Select Variety / Jins"
                                title="Select Variety"
                                value={commodityDetails.variety}
                                options={varietyOptions}
                                onSelect={v => setCommodityDetails({ ...commodityDetails, variety: v })}
                            />

                            <BottomSheetDropdown
                                label="Specification and Rebate Schedule *"
                                placeholder="Select Specification"
                                title="Select Spec"
                                value={commodityDetails.specRebate}
                                options={rebateOptions}
                                onSelect={v => setCommodityDetails({ ...commodityDetails, specRebate: v })}
                            />

                            <BottomSheetDropdown
                                label="Select Quality Rebate Schedule *"
                                placeholder="Select Quality Rebate"
                                title="Select Quality Rebate"
                                value={commodityDetails.qualityRebate}
                                options={rebateOptions}
                                onSelect={v => setCommodityDetails({ ...commodityDetails, qualityRebate: v })}
                            />

                            <View style={{ marginTop: 15 }}>
                                <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 8 }}>Quantity *</Text>
                                <CustomInput
                                    placeholder="Enter Quantity"
                                    value={commodityDetails.quantity}
                                    onChangeText={v => setCommodityDetails({ ...commodityDetails, quantity: v })}
                                    keyboardType="numeric"
                                />
                            </View>

                            <BottomSheetDropdown
                                label="Per *"
                                placeholder="Select Unit"
                                title="Select Unit"
                                value={commodityDetails.quantityUnit}
                                options={unitOptions}
                                onSelect={v => setCommodityDetails({ ...commodityDetails, quantityUnit: v })}
                            />

                            <View style={{ marginTop: 15 }}>
                                <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 8 }}>Quantity Tolerance (Percentage + / -) *</Text>
                                <CustomInput
                                    placeholder="Enter Tolerance"
                                    value={commodityDetails.tolerance}
                                    onChangeText={v => setCommodityDetails({ ...commodityDetails, tolerance: v })}
                                    keyboardType="numeric"
                                />
                            </View>

                            <View style={{ marginTop: 15 }}>
                                <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 8 }}>Price (₹) *</Text>
                                <CustomInput
                                    placeholder="Enter Price"
                                    value={commodityDetails.price}
                                    onChangeText={v => setCommodityDetails({ ...commodityDetails, price: v })}
                                    keyboardType="numeric"
                                />
                            </View>

                            <BottomSheetDropdown
                                label="Per *"
                                placeholder="Select Price Unit"
                                title="Select Price Unit"
                                value={commodityDetails.priceUnit}
                                options={unitOptions} // Assuming same units or currency types
                                onSelect={v => setCommodityDetails({ ...commodityDetails, priceUnit: v })}
                            />
                        </AccordionItem>

                        {/* Section 4: Logistics & Delivery */}
                        <AccordionItem
                            title="Logistics & Delivery"
                            index={4}
                            expanded={activeSection === 4}
                            completed={isSectionCompleted(4)}
                            error={isSectionError(4)}
                            onToggle={toggleSection}
                        >
                            <BottomSheetDropdown
                                label="Incoterm *"
                                placeholder="Select Incoterm"
                                value={logistics.incoterms}
                                options={incotermOptions}
                                onSelect={v => setLogistics({ ...logistics, incoterms: v })}
                            />

                            <BottomSheetDropdown
                                label="Origin / Loading Location *"
                                placeholder="Select Origin"
                                value={logistics.origin}
                                options={locationOptions}
                                onSelect={v => setLogistics({ ...logistics, origin: v })}
                            />

                            <BottomSheetDropdown
                                label="Destination / Unloading Location *"
                                placeholder="Select Destination"
                                value={logistics.destination}
                                options={locationOptions}
                                onSelect={v => setLogistics({ ...logistics, destination: v })}
                            />

                            <View style={{ marginTop: 15 }}>
                                <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 8 }}>Delivery Period - From *</Text>
                                <TouchableOpacity onPress={() => openDatePicker('from')}>
                                    <View pointerEvents="none">
                                        <CustomInput
                                            placeholder="YYYY-MM-DD"
                                            value={logistics.deliveryFrom}
                                            icon={<Feather name="calendar" size={20} color={COLORS.text} />}
                                            editable={false}
                                        />
                                    </View>
                                </TouchableOpacity>
                            </View>

                            <View style={{ marginTop: 15 }}>
                                <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 8 }}>Delivery Period - To *</Text>
                                <TouchableOpacity onPress={() => openDatePicker('to')}>
                                    <View pointerEvents="none">
                                        <CustomInput
                                            placeholder="YYYY-MM-DD"
                                            value={logistics.deliveryTo}
                                            icon={<Feather name="calendar" size={20} color={COLORS.text} />}
                                            editable={false}
                                        />
                                    </View>
                                </TouchableOpacity>
                            </View>

                            {/* Native Date Picker Component */}
                            {showDatePicker && (
                                <DateTimePicker
                                    value={dateValue}
                                    mode="date"
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    onChange={onDateChange}
                                />
                            )}

                            {/* Day Calculation Display */}
                            {logistics.deliveryFrom && logistics.deliveryTo && (
                                <View style={{ marginTop: 8, alignItems: 'center' }}>
                                    {new Date(logistics.deliveryTo) < new Date(logistics.deliveryFrom) ? (
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.danger }}>End date cannot be earlier than start date.</Text>
                                    ) : (
                                        <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: 'bold' }}>Number of Days: {daysDifference}</Text>
                                    )}
                                </View>
                            )}

                            <BottomSheetDropdown
                                label="Delivery Basis *"
                                placeholder="Select Basis"
                                value={logistics.deliveryBasis}
                                options={basisOptions}
                                onSelect={v => setLogistics({ ...logistics, deliveryBasis: v })}
                            />

                            <BottomSheetDropdown
                                label="Place for Final Quantity and Quality *"
                                placeholder="Select Place"
                                value={logistics.finalPlace}
                                options={finalPlaceOptions}
                                onSelect={v => setLogistics({ ...logistics, finalPlace: v })}
                            />
                        </AccordionItem>

                        {/* Section 5: Financials */}
                        <AccordionItem
                            title="Financials"
                            index={5}
                            expanded={activeSection === 5}
                            completed={isSectionCompleted(5)}
                            error={isSectionError(5)}
                            onToggle={toggleSection}
                        >
                            <View style={{ marginTop: 0 }}>
                                <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 8 }}>Payment Term *</Text>
                                <CustomInput
                                    placeholder="Enter Payment Terms"
                                    value={financials.paymentTerms}
                                    onChangeText={v => setFinancials({ ...financials, paymentTerms: v })}
                                />
                            </View>

                            {/* Free Time Group */}
                            <View style={{ marginTop: 15 }}>
                                <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 8 }}>Free Time *</Text>
                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    <View style={{ flex: 1.5 }}>
                                        <CustomInput
                                            placeholder="Enter Value"
                                            value={financials.freeTime}
                                            onChangeText={v => setFinancials({ ...financials, freeTime: v })}
                                            keyboardType="numeric"
                                        />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <BottomSheetDropdown
                                            placeholder="Per"
                                            value={financials.freeTimePer}
                                            options={timeUnitOptions}
                                            onSelect={v => setFinancials({ ...financials, freeTimePer: v })}
                                            style={{ marginTop: 0 }}
                                        />
                                    </View>
                                </View>
                            </View>

                            {/* Demurrage Group */}
                            <View style={{ marginTop: 15 }}>
                                <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 8 }}>Demurrage *</Text>
                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    <View style={{ flex: 1.5 }}>
                                        <CustomInput
                                            placeholder="Enter Value"
                                            value={financials.demurrage}
                                            onChangeText={v => setFinancials({ ...financials, demurrage: v })}
                                            keyboardType="numeric"
                                        />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <BottomSheetDropdown
                                            placeholder="Per"
                                            value={financials.demurragePer}
                                            options={timeUnitOptions}
                                            onSelect={v => setFinancials({ ...financials, demurragePer: v })}
                                            style={{ marginTop: 0 }}
                                        />
                                    </View>
                                </View>
                            </View>

                            <View style={{ marginTop: 15 }}>
                                <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 8 }}>Other Terms</Text>
                                <TextInput
                                    style={[GlobalStyleSheet.formControl, { height: 100, textAlignVertical: 'top', paddingTop: 10 }]}
                                    placeholder="Enter Other Terms"
                                    placeholderTextColor={COLORS.label}
                                    multiline={true}
                                    value={financials.otherTerms}
                                    onChangeText={v => setFinancials({ ...financials, otherTerms: v })}
                                />
                            </View>
                        </AccordionItem>

                    </ScrollView>

                    <View style={styles.stickyFooter}>
                        <CustomButton
                            title={activeSection === 5 ? "Submit Contract" : "Continue"}
                            onPress={handleNext}
                            color={COLORS.primary}
                        />
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    accordionCard: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        marginBottom: 20, // Increased spacing
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.white,

        // Shadow (Neutral State)
        elevation: 4, // Increased elevation
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    accordionCardActive: {
        borderColor: COLORS.primary,
        elevation: 10, // Active pop
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    accordionCardError: {
        borderColor: COLORS.danger,
    },
    accordionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 18, // More padding
        backgroundColor: COLORS.white,
    },
    accordionTitle: {
        ...FONTS.h6,
        color: COLORS.title,
        fontSize: 16, // Slightly larger
        marginLeft: 12,
    },
    accordionBody: {
        padding: 20, // Internal spacing
        paddingTop: 0,
        backgroundColor: COLORS.white,
    },
    stepIndicator: {
        height: 28,
        width: 28,
        borderRadius: 14,
        backgroundColor: '#F0F0F0',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepIndicatorActive: {
        backgroundColor: COLORS.primary,
    },
    stepIndicatorCompleted: {
        backgroundColor: COLORS.success,
    },
    stepIndicatorError: {
        backgroundColor: COLORS.danger,
    },
    stepNumber: {
        ...FONTS.font,
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.text,
    },
    errorText: {
        ...FONTS.fontXs,
        color: COLORS.danger,
        marginTop: 10,
        textAlign: 'center'
    },
    stickyFooter: {
        paddingHorizontal: 20,
        paddingVertical: 20, // More breathing room
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderColor,
        elevation: 10,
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
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    }
});

export default CreateNewContract;
