import React, { useEffect, useState } from 'react';
import {
    SafeAreaView,
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    StyleSheet,
    Platform,
    PermissionsAndroid,
    Alert,
    Image,
    Modal,
    FlatList
} from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import Feather from "react-native-vector-icons/Feather";
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { useDispatch, useSelector } from 'react-redux';
import { updateLoadingData, resetLoading } from '../../store/slices/LoadingAndUnloading/loadingSlice';

const AddDocumentsLoading = ({ navigation, route }) => {

    // Attempt to get contract from route params
    const { contract } = route.params || {};

    // Truck Selection State
    const [showTruckModal, setShowTruckModal] = useState(false);
    const [selectedTruck, setSelectedTruck] = useState(null);

    // Get loadings list from contract
    const loadingsList = contract?.loadings || (contract?.contract_loading_details ? [contract.contract_loading_details] : []);

    // Initial selection if only one loading exists
    useEffect(() => {
        if (loadingsList.length === 1 && !selectedTruck) {
            setSelectedTruck(loadingsList[0]);
        }
    }, [loadingsList]);

    // Documents State
    const [selectedDocuments, setSelectedDocuments] = useState([]);
    const [uploadedFiles, setUploadedFiles] = useState([]);

    const removeFile = (index) => {
        const updatedFiles = [...uploadedFiles];
        updatedFiles.splice(index, 1);
        setUploadedFiles(updatedFiles);
    };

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
                    setUploadedFiles(prev => [...prev, {
                        type: docType,
                        uri: asset.uri,
                        name: asset.fileName || `${docType}_${Date.now()}.jpg`,
                        size: asset.fileSize,
                        fileType: asset.type
                    }]);

                    // Auto-select the checkbox if not selected
                    if (!selectedDocuments.includes(docType)) {
                        setSelectedDocuments(prev => [...prev, docType]);
                    }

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
                    setUploadedFiles(prev => [...prev, {
                        type: docType,
                        uri: asset.uri,
                        name: asset.fileName || `${docType}_${Date.now()}.jpg`,
                        size: asset.fileSize,
                        fileType: asset.type
                    }]);

                    // Auto-select the checkbox if not selected
                    if (!selectedDocuments.includes(docType)) {
                        setSelectedDocuments(prev => [...prev, docType]);
                    }

                    Alert.alert('Success', `${docType} Selected!`);
                }
            });
        }
    };

    const dispatch = useDispatch();
    const { success, error, loading } = useSelector((state) => state.loadingAndUnloading);

    useEffect(() => {
        if (success) {
            Alert.alert("Success", "Documents Added Successfully!", [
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
    }, [success, error, navigation, dispatch]);

    const handleSubmit = () => {
        if (!selectedTruck) {
            alert('Please select a Truck Number');
            return;
        }

        const loadingId = selectedTruck.id;

        if (!loadingId) {
            console.log("Selected Truck:", selectedTruck);
            Alert.alert("Error", "Could not find Loading ID for selected truck.");
            return;
        }

        if (uploadedFiles.length === 0) {
            Alert.alert("Required", "Please select at least one document.");
            return;
        }

        // Construct JSON Payload
        const loadingData = {
            truck_no: selectedTruck.truck_no,
        };

        // Add document paths (simulating Web App behavior)
        uploadedFiles.forEach((doc) => {
            const fieldName = doc.type.toLowerCase().trim().replace(/ /g, '_').replace(/-/g, '_');
            // Use a placeholder path similar to Web App logic
            loadingData[fieldName] = `/uploads/loading/${doc.name}`;
        });

        console.log(`Submitting Documents for Loading ID ${loadingId} (JSON):`, JSON.stringify(loadingData, null, 2));

        dispatch(updateLoadingData({ id: loadingId, data: loadingData }));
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

                    {/* Truck Number Dropdown Trigger */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Truck Number*</Text>
                        <TouchableOpacity
                            onPress={() => setShowTruckModal(true)}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                borderWidth: 1,
                                borderColor: COLORS.borderColor,
                                borderRadius: SIZES.radius,
                                paddingHorizontal: 15,
                                paddingVertical: 12,
                                backgroundColor: COLORS.input,
                            }}
                        >
                            <Text style={{ ...FONTS.font, color: selectedTruck ? COLORS.title : COLORS.placeholder }}>
                                {selectedTruck
                                    ? `${selectedTruck.truck_no} - ${selectedTruck.driver_name || ''} - Qty: ${selectedTruck.loaded_quantity || ''}`
                                    : "Select Truck Number"}
                            </Text>
                            <Feather name="chevron-down" size={20} color={COLORS.text} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Truck Selection Modal */}
                <Modal
                    visible={showTruckModal}
                    transparent={true}
                    animationType="slide"
                    onRequestClose={() => setShowTruckModal(false)}
                >
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
                        <View style={{ backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '50%' }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}>
                                <Text style={{ ...FONTS.h6, color: COLORS.title }}>Select Truck</Text>
                                <TouchableOpacity onPress={() => setShowTruckModal(false)}>
                                    <Feather name="x" size={24} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={loadingsList}
                                keyExtractor={(item) => item.id.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        onPress={() => {
                                            setSelectedTruck(item);
                                            setShowTruckModal(false);
                                        }}
                                        style={{
                                            padding: 15,
                                            borderBottomWidth: 1,
                                            borderBottomColor: COLORS.borderColor,
                                            backgroundColor: selectedTruck?.id === item.id ? '#EFF6FF' : COLORS.white
                                        }}
                                    >
                                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{item.truck_no}</Text>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>{item.driver_name} - Qty: {item.loaded_quantity}</Text>
                                    </TouchableOpacity>
                                )}
                                ListEmptyComponent={
                                    <View style={{ padding: 20, alignItems: 'center' }}>
                                        <Text style={{ ...FONTS.font, color: COLORS.text }}>No loadings found for this contract</Text>
                                    </View>
                                }
                            />
                        </View>
                    </View>
                </Modal>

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

                                {/* Preview List for this Type */}
                                {uploadedFiles.filter(f => f.type === doc).length > 0 && (
                                    <View style={{ gap: 10, marginTop: 15, paddingLeft: 32 }}>
                                        {uploadedFiles.filter(f => f.type === doc).map((item, fileIndex) => (
                                            <View key={fileIndex} style={styles.docItem}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                                                    <Image source={{ uri: item.uri }} style={{ height: 40, width: 40, borderRadius: 4, backgroundColor: '#eee' }} />
                                                    <Text style={{ ...FONTS.font, color: COLORS.title, flex: 1 }} numberOfLines={1}>{item.name}</Text>
                                                </View>
                                                <TouchableOpacity
                                                    onPress={() => {
                                                        const mainIndex = uploadedFiles.findIndex(f => f === item);
                                                        if (mainIndex !== -1) removeFile(mainIndex);
                                                    }}
                                                    style={{ padding: 5 }}
                                                >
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
    },
    docItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 10,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 8,
        backgroundColor: COLORS.white
    }
})

export default AddDocumentsLoading;
