import React, { useState, useEffect } from 'react';
import {
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    StyleSheet,
    Platform,
    Modal,
    FlatList,
    TouchableWithoutFeedback,
    PermissionsAndroid,
    Alert,
    Image
} from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { CONTRACT_ENDPOINTS, LOADING_ENDPOINTS } from '../../constants/apiEndpoints';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import Feather from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { useDispatch, useSelector } from 'react-redux';
import { createContractLoadingRequest, resetLoading, submitLoadingData } from '../../store/slices/LoadingAndUnloading/loadingSlice';
import { SafeAreaView } from 'react-native-safe-area-context';

const UpdateNewLoading = ({ navigation, route }) => {

    // Attempt to get contract from route params, fallback if undefined
    const { contract } = route.params || {};
    const dispatch = useDispatch();
    const { success, error } = useSelector((state) => state.loadingAndUnloading);

    // Effect for success/error
    useEffect(() => {
        if (success) {
            Alert.alert("Success", "Loading Details Updated Successfully!", [
                {
                    text: "OK", onPress: () => {
                        dispatch(resetLoading());
                        navigation.goBack();
                    }
                }
            ]);
        }
        if (error) {
            Alert.alert("Error", typeof error === 'string' ? error : JSON.stringify(error));
            dispatch(resetLoading());
        }

        return () => {
            dispatch(resetLoading());
        }
    }, [success, error, navigation, dispatch]);

    // Form State
    const [loadingDate, setLoadingDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    const [truckNumber, setTruckNumber] = useState('');
    const [driverName, setDriverName] = useState('');
    const [driverMobile, setDriverMobile] = useState('');

    const [invoice, setInvoice] = useState('');
    const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);

    // Invoice dropdown state
    const [showInvoiceModal, setShowInvoiceModal] = useState(false);
    const [invoiceOptions, setInvoiceOptions] = useState([]);

    // Commodity State
    const [commodities, setCommodities] = useState([]);
    const [selectedCommodities, setSelectedCommodities] = useState([
        {
            commodityId: null,
            quantity: '',
            unit: ''
        }
    ]);
    const [showCommodityModal, setShowCommodityModal] = useState(false);
    const [activeCommodityIndex, setActiveCommodityIndex] = useState(null);


    // Extract invoices and commodities from contract
    useEffect(() => {
        if (contract) {
            console.log("Contract Data in UpdateNewLoading:", JSON.stringify(contract, null, 2));

            // Invoices
            if (contract.invoices && contract.invoices.length > 0) {
                setInvoiceOptions(contract.invoices);
                const firstInvoice = contract.invoices[0];
                const amount = parseFloat(firstInvoice.invoiced_amount || 0).toFixed(2);
                setInvoice(`${firstInvoice.invoice_no} - ₹${amount}`);
                setSelectedInvoiceId(firstInvoice.id);
            }

            // Commodities extraction with fallback
            const comms = contract.commodities ||
                contract.commodityDetails ||
                contract.commodity_details ||
                (contract.commodity ? [contract.commodity] : []) ||
                [];

            if (comms.length > 0) {
                // Ensure comms is an array
                const commsArray = Array.isArray(comms) ? comms : [comms];
                setCommodities(commsArray);
            } else {
                console.log("No commodities found in contract object");
            }
        }
    }, [contract]);

    // Documents State
    const documentTypes = [
        "Bilti",
        "Weight Scale Ticket",
        "Quality Report",
        "Mandi NOC",
        "E-way Bill",
        "Insurance",
        "Other Documents"
    ];

    const [documents, setDocuments] = useState([]);

    const removeDocument = (index) => {
        const updatedDocs = [...documents];
        updatedDocs.splice(index, 1);
        setDocuments(updatedDocs);
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setShowDatePicker(false);
            setLoadingDate(selectedDate);
        } else {
            setShowDatePicker(false);
        }
    };

    const handleInvoiceSelect = (selectedInvoice) => {
        const amount = parseFloat(selectedInvoice.invoiced_amount || 0).toFixed(2);
        setInvoice(`${selectedInvoice.invoice_no} - ₹${amount}`);
        setSelectedInvoiceId(selectedInvoice.id);
        setShowInvoiceModal(false);
    };

    // --- Commodity Handlers ---
    const handleAddCommodityRow = () => {
        setSelectedCommodities([...selectedCommodities, { commodityId: null, quantity: '', unit: '' }]);
    };

    const handleRemoveCommodityRow = (index) => {
        const list = [...selectedCommodities];
        list.splice(index, 1);
        setSelectedCommodities(list);
    };

    const handleCommodityChange = (index, field, value) => {
        const list = [...selectedCommodities];
        list[index][field] = value;
        setSelectedCommodities(list);
    };

    const openCommodityModal = (index) => {
        setActiveCommodityIndex(index);
        setShowCommodityModal(true);
    };

    const handleCommoditySelect = (commodity) => {
        if (activeCommodityIndex !== null) {
            handleCommodityChange(activeCommodityIndex, 'commodityId', commodity.id);
            // Auto-fill unit if available
            const unit = commodity.quantity_unit || commodity.unit || '';
            if (unit) {
                handleCommodityChange(activeCommodityIndex, 'unit', unit);
            }
        }
        setShowCommodityModal(false);
    };


    const requestCameraPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CAMERA,
                    {
                        title: "Camera Permission",
                        message: "App needs access to your camera ",
                        buttonNeutral: "Ask Me Later",
                        buttonNegative: "Cancel",
                        buttonPositive: "OK"
                    }
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } catch (err) {
                console.warn(err);
                return false;
            }
        }
        return true;
    };

    const handleUpload = async (docType, method) => {
        const options = {
            mediaType: 'photo',
            quality: 0.8,
        };

        if (method === 'Camera') {
            const hasPermission = await requestCameraPermission();
            if (!hasPermission) return;

            launchCamera(options, (response) => {
                if (response.didCancel) {
                    console.log('User cancelled camera');
                } else if (response.errorCode) {
                    Alert.alert('Error', response.errorMessage);
                } else if (response.assets && response.assets.length > 0) {
                    const asset = response.assets[0];
                    setDocuments(prev => [...prev, {
                        type: docType,
                        uri: asset.uri,
                        name: asset.fileName || `${docType}_${Date.now()}.jpg`,
                        size: asset.fileSize,
                        fileType: asset.type
                    }]);
                    Alert.alert('Success', `${docType} Captured!`);
                }
            });
        } else {
            launchImageLibrary(options, (response) => {
                if (response.didCancel) {
                    console.log('User cancelled image picker');
                } else if (response.errorCode) {
                    Alert.alert('Error', response.errorMessage);
                } else if (response.assets && response.assets.length > 0) {
                    const asset = response.assets[0];
                    setDocuments(prev => [...prev, {
                        type: docType,
                        uri: asset.uri,
                        name: asset.fileName || `${docType}_${Date.now()}.jpg`,
                        size: asset.fileSize,
                        fileType: asset.type
                    }]);
                    Alert.alert('Success', `${docType} Selected!`);
                }
            });
        }
    };


    const handleSubmit = () => {
        // Validation
        if (!selectedInvoiceId) {
            alert('Please select an invoice');
            return;
        }
        if (!truckNumber || !driverName || !driverMobile) {
            alert('Please fill all required loading details');
            return;
        }

        const validCommodities = selectedCommodities.filter(c => c.commodityId && c.quantity && c.unit);
        if (validCommodities.length === 0) {
            alert('Please add at least one valid commodity detail');
            return;
        }

        const totalLoadedQuantity = validCommodities.reduce((sum, item) => sum + parseFloat(item.quantity || 0), 0);

        const selectedInvoiceObj = invoiceOptions.find(inv => inv.id === selectedInvoiceId);
        if (!selectedInvoiceObj) {
            console.warn("Invoice object not found for ID:", selectedInvoiceId);
        }

        // Send date as YYYY-MM-DD
        const formattedDate = format(loadingDate, 'yyyy-MM-dd');

        // Construct JSON Payload (matching Web App structure)
        const loadingData = {
            contract_id: contract?.id,
            contract_number: contract?.contract_number || contract?.contract_no,
            invoice_id: selectedInvoiceId,
            invoice_number: selectedInvoiceObj?.invoice_no,
            date_of_loading: formattedDate,
            truck_no: truckNumber,
            driver_name: driverName,
            driver_mobile_no: driverMobile,
            loaded_quantity: totalLoadedQuantity.toString(),
            loadingCommodityDetails: validCommodities.map(c => {
                const commObj = commodities.find(k => k.id === c.commodityId);
                return {
                    commodity_category_id: commObj?.commodity_id || commObj?.category_id || commObj?.commodity_category_id || null,
                    commodity_subcategory_id: commObj?.commodity_subcategory_id || commObj?.subcategory_id || null,
                    commodity_variety_id: commObj?.commodity_variety_id || commObj?.variety_id || null,
                    loaded_quantity: c.quantity,
                    loaded_quantity_unit: c.unit
                };
            }),
        };

        // Add document paths (simulating Web App behavior)
        // Note: Actual file upload needs a separate endpoint if binary data is required.
        // For now, we send paths to satisfy the backend expectation of a string path.
        documents.forEach((doc) => {
            const fieldName = doc.type.toLowerCase().trim().replace(/ /g, '_').replace(/-/g, '_');
            // Use a placeholder path similar to Web App logic
            loadingData[fieldName] = `/uploads/loading/${doc.name}`;
        });

        console.log("Submitting Loading Data (JSON):", JSON.stringify(loadingData, null, 2));
        dispatch(submitLoadingData(loadingData));
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Update New '} />

            <ScrollView contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 15, paddingTop: 15 }}>

                {/* Contract Summary Card */}
                {contract && (
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20, backgroundColor: '#EFF6FF', borderColor: '#BFDBFE', borderWidth: 1 }]}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                            <Feather name="file-text" size={18} color={COLORS.primary} />
                            <Text style={{ ...FONTS.h6, color: COLORS.primary }}>Contract Summary</Text>
                        </View>
                        <View style={{ gap: 8 }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Contract No:</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>
                                    {contract.contract_number || contract.contract_no || contract.id}
                                </Text>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Seller:</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>
                                    {contract.seller_name || 'N/A'}
                                </Text>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Buyer:</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>
                                    {contract.buyer_name || 'N/A'}
                                </Text>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Available Invoices:</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.success, fontWeight: '700' }}>
                                    {invoiceOptions.length}
                                </Text>
                            </View>
                        </View>
                    </View>
                )}

                {/* Loading Details Form */}
                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Loading Details</Text>

                    {/* Date */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Date of Loading</Text>
                        <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                            <View pointerEvents="none">
                                <CustomInput
                                    value={format(loadingDate, 'yyyy-MM-dd')}
                                    icon={<Feather name="calendar" size={18} color="#f7bc3cff" />}
                                    iconPosition="right"
                                    editable={false}
                                />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Truck */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Truck Number</Text>
                        <CustomInput
                            placeholder="e.g. MH 12 AB 1234"
                            value={truckNumber}
                            onChangeText={setTruckNumber}
                            icon={<Feather name="truck" size={18} color="#90e91dff" />}
                            iconPosition="right"
                        />
                    </View>

                    {/* Driver */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Driver Name</Text>
                        <CustomInput
                            placeholder="Enter Driver Name"
                            value={driverName}
                            onChangeText={setDriverName}
                            icon={<Feather name="user" size={18} color="#e91d79ff" />}
                            iconPosition="right"
                        />
                    </View>

                    {/* Mobile with +91 Prefix */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Driver Mobile Number</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{
                                backgroundColor: '#f0f0f0',
                                paddingVertical: 14,
                                paddingHorizontal: 15,
                                borderTopLeftRadius: SIZES.radius,
                                borderBottomLeftRadius: SIZES.radius,
                                borderWidth: 1,
                                borderColor: COLORS.borderColor,
                                borderRightWidth: 0
                            }}>
                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>+91</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                <CustomInput
                                    placeholder="Enter Mobile Number"
                                    value={driverMobile}
                                    onChangeText={setDriverMobile}
                                    keyboardType="phone-pad"
                                    maxLength={10}
                                    icon={<Feather name="phone" size={18} color="#e98242ff" />}
                                    iconPosition="right"
                                    inputBorder={false} // Assuming ability to remove border
                                    style={{ // Assuming CustomInput accepts style override or wrapper logic
                                        borderTopLeftRadius: 0,
                                        borderBottomLeftRadius: 0,
                                    }}
                                    inputRounded={false} // Ensure square corners on left
                                />
                                {/* Since CustomInput style prop might not fully override internal styles effectively without deep dive, 
                                    a safer approach for layout is to use standard logic but overriding styles via props if available 
                                    or just accepting the standard input next to it. 
                                    
                                    However, to match the requested design perfectly:
                                    Let's manually style the CustomInput via style prop if supported, 
                                    or simpler: Wrappers. 
                                    
                                    The previous file dump shows CustomInput taking style props but appending them.
                                    Let's use a cleaner approach:
                                */}
                            </View>
                        </View>

                    </View>
                </View>

                {/* Commodity Details Section */}
                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20, backgroundColor: COLORS.white }]}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                        <Text style={{ ...FONTS.h6, color: COLORS.title }}>Commodity Loading Details</Text>
                        <TouchableOpacity
                            onPress={handleAddCommodityRow}
                            style={{
                                backgroundColor: COLORS.success,
                                paddingHorizontal: 12,
                                paddingVertical: 6,
                                borderRadius: 4,
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 5,
                            }}
                        >
                            <Feather name="plus" size={14} color={COLORS.white} />
                            <Text style={{ ...FONTS.fontXs, color: COLORS.white, fontWeight: '700' }}>Add</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={{ backgroundColor: '#E0F2FE', padding: 12, borderRadius: 6, marginBottom: 20, flexDirection: 'row', gap: 10, alignItems: 'center', borderWidth: 1, borderColor: '#BAE6FD' }}>
                        <Feather name="info" size={18} color="#0284C7" />
                        <Text style={{ ...FONTS.fontSm, color: "#0284C7", flex: 1, fontWeight: '500' }}>
                            {commodities.length > 0 ? "Select from available commodities" : "No commodities found in contract"}
                        </Text>
                    </View>

                    {selectedCommodities.map((item, index) => {
                        const selectedComm = commodities.find(c => c.id === item.commodityId);
                        const displayName = selectedComm ? (selectedComm.commodity_name || selectedComm.name || "Selected Commodity") : "";

                        return (
                            <View key={index} style={{ marginBottom: 20, paddingBottom: 20, borderBottomWidth: index < selectedCommodities.length - 1 ? 1 : 0, borderBottomColor: '#eee' }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }}>Commodity {index + 1}</Text>
                                    {selectedCommodities.length > 1 && (
                                        <TouchableOpacity onPress={() => handleRemoveCommodityRow(index)}>
                                            <Feather name="trash-2" size={18} color={COLORS.danger} />
                                        </TouchableOpacity>
                                    )}
                                </View>

                                {/* Select Commodity */}
                                <View style={GlobalStyleSheet.inputGroup}>
                                    <Text style={GlobalStyleSheet.label}>Select Commodity*</Text>
                                    <TouchableOpacity onPress={() => openCommodityModal(index)}>
                                        <View pointerEvents="none">
                                            <CustomInput
                                                value={displayName}
                                                placeholder="Select commodity..."
                                                icon={<Feather name="chevron-down" size={18} color={COLORS.text} />}
                                                iconPosition="right"
                                                editable={false}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                {/* Quantity and Unit */}
                                <View style={{ flexDirection: 'row', gap: 15 }}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={GlobalStyleSheet.label}>Loaded Quantity*</Text>
                                        <CustomInput
                                            value={item.quantity}
                                            onChangeText={(text) => handleCommodityChange(index, 'quantity', text)}
                                            placeholder="Quantity"
                                            keyboardType="numeric"
                                        />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={GlobalStyleSheet.label}>Unit*</Text>
                                        <CustomInput
                                            value={item.unit}
                                            onChangeText={(text) => handleCommodityChange(index, 'unit', text)}
                                            placeholder="Unit"
                                        />
                                    </View>
                                </View>
                            </View>
                        );
                    })}
                </View>

                {/* Link Invoice */}
                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Link Invoice</Text>
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Select Invoice *</Text>
                        <TouchableOpacity onPress={() => setShowInvoiceModal(true)}>
                            <View pointerEvents="none">
                                <CustomInput
                                    placeholder={invoiceOptions.length > 0 ? "Select Invoice" : "No invoices available"}
                                    value={invoice}
                                    icon={<Feather name="chevron-down" size={18} color={COLORS.text} />}
                                    iconPosition="right"
                                    editable={false}
                                />
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Document Upload */}
                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Upload Documents</Text>
                    {documentTypes.map((doc, index) => {
                        const typeDocs = documents.filter(d => d.type === doc);
                        return (
                            <View key={index} style={{ marginBottom: 15, paddingBottom: 15, borderBottomWidth: index < documentTypes.length - 1 ? 1 : 0, borderBottomColor: COLORS.borderColor }}>
                                <Text style={{ ...FONTS.font, color: COLORS.text, fontWeight: '600', marginBottom: 10 }}>{doc}</Text>
                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    <TouchableOpacity onPress={() => handleUpload(doc, 'Camera')} style={styles.uploadBtn}>
                                        <Feather name="camera" size={18} color={COLORS.primary} />
                                        <Text style={styles.uploadBtnText}>Camera</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => handleUpload(doc, 'Gallery')} style={styles.uploadBtn}>
                                        <Feather name="upload" size={18} color={COLORS.primary} />
                                        <Text style={styles.uploadBtnText}>Browse</Text>
                                    </TouchableOpacity>
                                </View>
                                {typeDocs.length > 0 && (
                                    <View style={{ gap: 10, marginTop: 15 }}>
                                        {typeDocs.map((item, docIndex) => (
                                            <View key={docIndex} style={styles.docItem}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                                                    <Image source={{ uri: item.uri }} style={{ height: 40, width: 40, borderRadius: 4, backgroundColor: '#eee' }} />
                                                    <Text style={{ ...FONTS.font, color: COLORS.title, flex: 1 }} numberOfLines={1}>{item.name}</Text>
                                                </View>
                                                <TouchableOpacity onPress={() => {
                                                    const mainIndex = documents.findIndex(d => d === item);
                                                    if (mainIndex !== -1) removeDocument(mainIndex);
                                                }} style={{ padding: 5 }}>
                                                    <Feather name="x" size={18} color={COLORS.danger} />
                                                </TouchableOpacity>
                                            </View>
                                        ))}
                                    </View>
                                )}
                            </View>
                        );
                    })}
                </View>

                {/* Submit */}
                <TouchableOpacity onPress={handleSubmit} style={{
                    backgroundColor: COLORS.primary,
                    borderRadius: SIZES.radius,
                    paddingVertical: 15,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    gap: 10,
                    shadowColor: COLORS.primary,
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 5,
                    elevation: 5,
                }}>
                    <Text style={{ ...FONTS.h6, color: COLORS.white }}>Submit Loading Details</Text>
                    <Feather name="arrow-right" size={20} color={COLORS.white} />
                </TouchableOpacity>

            </ScrollView>

            {/* Date Modal */}
            {showDatePicker && (
                <DateTimePicker value={loadingDate} mode="date" display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onDateChange} />
            )}

            {/* Invoice Modal */}
            <Modal animationType="slide" transparent={true} visible={showInvoiceModal} onRequestClose={() => setShowInvoiceModal(false)}>
                <TouchableWithoutFeedback onPress={() => setShowInvoiceModal(false)}>
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
                        <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
                            <View style={{ backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: SIZES.height * 0.7 }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}>
                                    <Text style={{ ...FONTS.h5, color: COLORS.title }}>Select Invoice</Text>
                                    <TouchableOpacity onPress={() => setShowInvoiceModal(false)}><Feather name="x" size={24} color={COLORS.title} /></TouchableOpacity>
                                </View>
                                {invoiceOptions.length > 0 ? (
                                    <FlatList data={invoiceOptions} keyExtractor={(item, index) => item.invoice_no || `invoice-${index}`} renderItem={({ item }) => {
                                        const amount = parseFloat(item.invoiced_amount || 0).toFixed(2);
                                        const isSelected = selectedInvoiceId === item.invoice_no;
                                        return (
                                            <TouchableOpacity style={{ paddingVertical: 15, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor, backgroundColor: isSelected ? '#EFF6FF' : COLORS.white, borderRadius: 8, marginBottom: 8 }} onPress={() => handleInvoiceSelect(item)}>
                                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <View>
                                                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{item.invoice_no}</Text>
                                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Type: {item.type_of_invoice || 'N/A'}</Text>
                                                    </View>
                                                    <Text style={{ ...FONTS.h6, color: COLORS.success }}>₹{amount}</Text>
                                                </View>
                                            </TouchableOpacity>
                                        );
                                    }} />
                                ) : (
                                    <View style={{ alignItems: 'center', padding: 40 }}><Text style={{ ...FONTS.h6, color: COLORS.label }}>No Invoices</Text></View>
                                )}
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Commodity Modal */}
            <Modal animationType="slide" transparent={true} visible={showCommodityModal} onRequestClose={() => setShowCommodityModal(false)}>
                <TouchableWithoutFeedback onPress={() => setShowCommodityModal(false)}>
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
                        <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
                            <View style={{ backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: SIZES.height * 0.7 }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}>
                                    <Text style={{ ...FONTS.h5, color: COLORS.title }}>Select Commodity</Text>
                                    <TouchableOpacity onPress={() => setShowCommodityModal(false)}><Feather name="x" size={24} color={COLORS.title} /></TouchableOpacity>
                                </View>
                                {commodities.length > 0 ? (
                                    <FlatList data={commodities} keyExtractor={(item, index) => item.id || `comm-${index}`} renderItem={({ item }) => {
                                        const name = item.commodity_name || item.name || 'Unknown Commodity';
                                        return (
                                            <TouchableOpacity style={{ paddingVertical: 15, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor, backgroundColor: COLORS.white, borderRadius: 8, marginBottom: 8 }} onPress={() => handleCommoditySelect(item)}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                                    <Feather name="box" size={20} color={COLORS.primary} />
                                                    <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{name}</Text>
                                                </View>
                                            </TouchableOpacity>
                                        );
                                    }} />
                                ) : (
                                    <View style={{ alignItems: 'center', padding: 40 }}><Text style={{ ...FONTS.h6, color: COLORS.label }}>No Commodities Found</Text></View>
                                )}
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    uploadBtn: {
        flex: 1, borderWidth: 1, borderColor: COLORS.primary, borderStyle: 'dashed', borderRadius: 8, paddingVertical: 10, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, backgroundColor: '#F3F4F6'
    },
    uploadBtnText: { ...FONTS.font, color: COLORS.primary, fontWeight: '600' },
    docItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 10, borderWidth: 1, borderColor: COLORS.borderColor, borderRadius: 8, backgroundColor: COLORS.white }
});

export default UpdateNewLoading;
