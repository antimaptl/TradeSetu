import React, { useState } from 'react';
import {
    SafeAreaView,
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    StyleSheet,
    Platform,
} from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import Feather from "react-native-vector-icons/Feather";

const AddDocumentsLoading = ({ navigation, route }) => {

    // Attempt to get contract from route params
    const { contract } = route.params || {};

    // Form State
    const [truckNumber, setTruckNumber] = useState('');

    // Documents State
    const [selectedDocuments, setSelectedDocuments] = useState([]);

    const documentList = [
        "Quality Report",
        "Mandi NOC",
        "E-way Bill",
        "Insurance",
        "Other Documents"
    ];

    const toggleDocument = (doc) => {
        if (selectedDocuments.includes(doc)) {
            setSelectedDocuments(selectedDocuments.filter(item => item !== doc));
        } else {
            setSelectedDocuments([...selectedDocuments, doc]);
        }
    }

    const handleUpload = (docType, method) => {
        console.log(`Uploading ${docType} via ${method}`);
        alert(`${method} for ${docType} clicked`);
    }

    const handleSubmit = () => {
        console.log("Submitting with documents:", selectedDocuments);
        alert("Documents Added Successfully!");
        navigation.goBack();
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Add Documents'} />

            <ScrollView contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 15, paddingTop: 15 }}>

                {/* Contract & Truck Header Card */}
                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Loading Details</Text>

                    {contract && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 15, backgroundColor: '#EFF6FF', padding: 10, borderRadius: 8 }}>
                            <View style={{ height: 32, width: 32, borderRadius: 8, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' }}>
                                <Feather name="file-text" size={16} color={COLORS.primary} />
                            </View>
                            <View>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Contract ID</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600' }}>{contract.id}</Text>
                            </View>
                        </View>
                    )}

                    {/* Truck Number */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Truck Number</Text>
                        <CustomInput
                            placeholder="e.g. MH 12 AB 1234"
                            value={truckNumber}
                            onChangeText={setTruckNumber}
                            icon={
                                <View style={{ height: 32, width: 32, borderRadius: 8, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' }}>
                                    <Feather name="truck" size={16} color={COLORS.primary} />
                                </View>
                            }
                            iconPosition="right"
                        />
                    </View>
                </View>

                {/* Documents Selection & Upload */}
                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Select Documents to Upload</Text>

                    {documentList.map((doc, index) => {
                        const isChecked = selectedDocuments.includes(doc);
                        return (
                            <View key={index} style={{
                                marginBottom: 15,
                                paddingBottom: 15,
                                borderBottomWidth: index < documentList.length - 1 ? 1 : 0,
                                borderBottomColor: COLORS.borderColor
                            }}>
                                {/* Checkbox Row */}
                                <TouchableOpacity
                                    onPress={() => toggleDocument(doc)}
                                    activeOpacity={0.8}
                                    style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}
                                >
                                    <View style={{
                                        height: 22,
                                        width: 22,
                                        borderRadius: 6,
                                        borderWidth: 2,
                                        borderColor: isChecked ? '#6cdb66ff' : COLORS.label,
                                        backgroundColor: isChecked ? '#3feb36ff' : 'transparent',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginRight: 10
                                    }}>
                                        {isChecked && <Feather name="check" size={14} color={COLORS.white} />}
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: isChecked ? '600' : '400', fontSize: 15 }}>{doc}</Text>
                                </TouchableOpacity>

                                {/* Upload Buttons (Always visible but perhaps visually connected) */}
                                <View style={{ flexDirection: 'row', gap: 10, paddingLeft: 32 }}>
                                    <TouchableOpacity
                                        onPress={() => handleUpload(doc, 'Camera')}
                                        style={styles.uploadBtn}
                                    >
                                        <Feather name="camera" size={16} color={COLORS.primary} />
                                        <Text style={styles.uploadBtnText}>Camera</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() => handleUpload(doc, 'Gallery')}
                                        style={styles.uploadBtn}
                                    >
                                        <Feather name="upload" size={16} color={COLORS.primary} />
                                        <Text style={styles.uploadBtnText}>Browse</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        );
                    })}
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
                    <Text style={{ ...FONTS.h6, color: COLORS.white }}>Submit Documents</Text>
                    <Feather name="check-circle" size={20} color={COLORS.white} />
                </TouchableOpacity>

            </ScrollView>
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
        paddingVertical: 8,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 6,
        backgroundColor: '#F3F4F6'
    },
    uploadBtnText: {
        ...FONTS.fontXs,
        color: COLORS.primary,
        fontWeight: '600'
    }
})

export default AddDocumentsLoading;
