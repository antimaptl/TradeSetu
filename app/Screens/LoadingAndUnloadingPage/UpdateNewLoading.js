import React, { useState, useEffect } from 'react';
import {
    SafeAreaView,
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    StyleSheet,
    Platform,
    TextInput,
    Modal,
    FlatList,
    TouchableWithoutFeedback,
} from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import Feather from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';

const UpdateNewLoading = ({ navigation, route }) => {

    // Attempt to get contract from route params, fallback if undefined
    const { contract } = route.params || {};

    // Form State
    const [loadingDate, setLoadingDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    const [truckNumber, setTruckNumber] = useState('');
    const [driverName, setDriverName] = useState('');
    const [driverMobile, setDriverMobile] = useState('');
    const [loadedQuantity, setLoadedQuantity] = useState('');
    const [invoice, setInvoice] = useState('');
    const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
    
    // Invoice dropdown state
    const [showInvoiceModal, setShowInvoiceModal] = useState(false);
    const [invoiceOptions, setInvoiceOptions] = useState([]);

    // Extract invoices from contract
    useEffect(() => {
        if (contract && contract.invoices && contract.invoices.length > 0) {
            setInvoiceOptions(contract.invoices);
            // Auto-select first invoice
            const firstInvoice = contract.invoices[0];
            const amount = parseFloat(firstInvoice.invoiced_amount || 0).toFixed(2);
            setInvoice(`${firstInvoice.invoice_no} - ₹${amount}`);
            setSelectedInvoiceId(firstInvoice.invoice_no);
        }
    }, [contract]);

    // Documents State
    // List of documents to upload
    const documentTypes = [
        "Bilti",
        "Weight Scale Ticket",
        "Quality Report",
        "Mandi NOC",
        "E-way Bill",
        "Insurance",
        "Other Documents"
    ];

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
        setSelectedInvoiceId(selectedInvoice.invoice_no);
        setShowInvoiceModal(false);
    };

    const handleUpload = (docType, method) => {
        // Mock upload logic
        console.log(`Uploading ${docType} via ${method}`);
        alert(`${method} for ${docType} clicked`);
    }

    const handleSubmit = () => {
        // Validation
        if (!selectedInvoiceId) {
            alert('Please select an invoice');
            return;
        }
        if (!truckNumber || !driverName || !driverMobile || !loadedQuantity) {
            alert('Please fill all required fields');
            return;
        }
        
        // Mock submit logic
        alert("Loading Details Updated Successfully!");
        navigation.goBack();
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Update New Loading'} />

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

                {/* Form Inputs */}
                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>

                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Loading Details</Text>

                    {/* Date of Loading */}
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

                    {/* Truck Number */}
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

                    {/* Driver Name */}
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

                    {/* Driver Mobile */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Driver Mobile Number</Text>
                        <CustomInput
                            placeholder="Enter Mobile Number"
                            value={driverMobile}
                            onChangeText={setDriverMobile}
                            keyboardType="phone-pad"
                            maxLength={10}
                            icon={<Feather name="phone" size={18} color="#e98242ff" />}
                            iconPosition="right"
                        />
                    </View>

                    {/* Loaded Quantity */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Loaded Quantity</Text>
                        <CustomInput
                            placeholder="Enter Quantity"
                            value={loadedQuantity}
                            onChangeText={setLoadedQuantity}
                            keyboardType="numeric"
                            icon={<Feather name="package" size={18} color="#86c7f6ff" />}
                            iconPosition="right"
                        />
                    </View>

                    {/* Link Invoice */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Link Invoice *</Text>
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
                        {invoiceOptions.length === 0 && (
                            <Text style={{ ...FONTS.fontXs, color: COLORS.danger, marginTop: 5 }}>
                                No invoices found for this contract
                            </Text>
                        )}
                    </View>

                </View>

                {/* Document Upload Section */}
                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Upload Documents</Text>

                    {documentTypes.map((doc, index) => (
                        <View key={index} style={{ marginBottom: 15, paddingBottom: 15, borderBottomWidth: index < documentTypes.length - 1 ? 1 : 0, borderBottomColor: COLORS.borderColor }}>
                            <Text style={{ ...FONTS.font, color: COLORS.text, fontWeight: '600', marginBottom: 10 }}>{doc}</Text>

                            <View style={{ flexDirection: 'row', gap: 10 }}>
                                <TouchableOpacity
                                    onPress={() => handleUpload(doc, 'Camera')}
                                    style={styles.uploadBtn}
                                >
                                    <Feather name="camera" size={18} color={COLORS.primary} />
                                    <Text style={styles.uploadBtnText}>Camera</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => handleUpload(doc, 'Gallery')}
                                    style={styles.uploadBtn}
                                >
                                    <Feather name="upload" size={18} color={COLORS.primary} />
                                    <Text style={styles.uploadBtnText}>Browse</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))}
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                    onPress={handleSubmit}
                    style={{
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
                    }}
                >
                    <Text style={{ ...FONTS.h6, color: COLORS.white }}>Submit Loading Details</Text>
                    <Feather name="arrow-right" size={20} color={COLORS.white} />
                </TouchableOpacity>


            </ScrollView>

            {/* Date Picker */}
            {showDatePicker && (
                <DateTimePicker
                    value={loadingDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                />
            )}

            {/* Invoice Selection Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={showInvoiceModal}
                onRequestClose={() => setShowInvoiceModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowInvoiceModal(false)}>
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
                        <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
                            <View style={{ backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: SIZES.height * 0.7 }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}>
                                    <Text style={{ ...FONTS.h5, color: COLORS.title }}>Select Invoice</Text>
                                    <TouchableOpacity onPress={() => setShowInvoiceModal(false)}>
                                        <Feather name="x" size={24} color={COLORS.title} />
                                    </TouchableOpacity>
                                </View>

                                {invoiceOptions.length > 0 ? (
                                    <FlatList
                                        data={invoiceOptions}
                                        keyExtractor={(item, index) => item.invoice_no || `invoice-${index}`}
                                        renderItem={({ item }) => {
                                            const amount = parseFloat(item.invoiced_amount || 0).toFixed(2);
                                            const invoiceDate = item.invoice_date ? new Date(item.invoice_date).toLocaleDateString() : 'N/A';
                                            const isSelected = selectedInvoiceId === item.invoice_no;
                                            
                                            return (
                                                <TouchableOpacity
                                                    style={{
                                                        paddingVertical: 15,
                                                        paddingHorizontal: 12,
                                                        borderBottomWidth: 1,
                                                        borderBottomColor: COLORS.borderColor,
                                                        backgroundColor: isSelected ? '#EFF6FF' : COLORS.white,
                                                        borderRadius: 8,
                                                        marginBottom: 8,
                                                    }}
                                                    onPress={() => handleInvoiceSelect(item)}
                                                >
                                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <View style={{ flex: 1 }}>
                                                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', marginBottom: 4 }}>
                                                                {item.invoice_no}
                                                            </Text>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>
                                                                Type: {item.type_of_invoice || 'N/A'}
                                                            </Text>
                                                            <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>
                                                                Date: {invoiceDate}
                                                            </Text>
                                                            {item.payment_due_date && (
                                                                <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>
                                                                    Due: {new Date(item.payment_due_date).toLocaleDateString()}
                                                                </Text>
                                                            )}
                                                        </View>
                                                        <View style={{ alignItems: 'flex-end' }}>
                                                            <Text style={{ ...FONTS.h6, color: COLORS.success }}>
                                                                ₹{amount}
                                                            </Text>
                                                            {isSelected && (
                                                                <Feather name="check-circle" size={20} color={COLORS.primary} style={{ marginTop: 4 }} />
                                                            )}
                                                        </View>
                                                    </View>
                                                </TouchableOpacity>
                                            );
                                        }}
                                    />
                                ) : (
                                    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
                                        <Feather name="inbox" size={48} color={COLORS.borderColor} />
                                        <Text style={{ ...FONTS.h6, color: COLORS.label, marginTop: 15 }}>No Invoices Available</Text>
                                        <Text style={{ ...FONTS.font, color: COLORS.label, marginTop: 5, textAlign: 'center' }}>
                                            Please create an invoice for this contract first
                                        </Text>
                                    </View>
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
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.primary,
        borderStyle: 'dashed',
        borderRadius: 8,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
        backgroundColor: '#F3F4F6'
    },
    uploadBtnText: {
        ...FONTS.font,
        color: COLORS.primary,
        fontWeight: '600'
    }
})

export default UpdateNewLoading;
