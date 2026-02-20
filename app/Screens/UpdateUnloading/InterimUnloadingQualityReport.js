import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    SafeAreaView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Image,
    Modal,
    Alert,
    ActivityIndicator
} from 'react-native';
import { COLORS, FONTS } from '../../constants/theme';
import CustomButton from '../../components/CustomButton';
import Icon from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ImagePicker from 'react-native-image-crop-picker';
import { useDispatch, useSelector } from 'react-redux';
import { addInterimReportRequest, resetUnloadingState } from '../../store/slices/LoadingAndUnloading/Unloading/unloadingSlice'; // Updated path

const InterimUnloadingQualityReport = ({ navigation, route }) => {
    // Get contract loading details from route
    const { contract } = route.params || {};
    // Determine the relevant ID. The API doc references "contract_unloading_id" in response but endpoints are "/contract-unloading/:id/interim-report".
    // We assume here that we need the Contract Unloading ID.
    // However, if the user flow starts from Contract Loading list, we might only have `contract_loading_id`.
    // The API documentation suggests we might need to "Add Contract Unloading" first or check if it exists.
    // For this implementation, let's assume `contract.id` passed here IS the `contract_unloading_id` OR we have it.
    // If not, we might need to fetch/create it.
    // *ADJUSTMENT*: As per user request "only work updateUnloading screen", we assume appropriate ID is available.
    // Let's assume `contract` param contains the `contract_unloading_id` or `id`.
    const unloadingId = contract?.id;

    const dispatch = useDispatch();
    const { submitLoading, success, error, message } = useSelector((state) => state.unloading);

    const [truckNumber, setTruckNumber] = useState(contract?.contractLoading?.truck_no || ''); // Pre-fill if available
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showPostSubmit, setShowPostSubmit] = useState(false);

    const [documents, setDocuments] = useState({
        interimReport: [],
    });

    const truckSuggestions = ['TN 01 AB 1234', 'KA 05 CD 5678', 'MH 12 EF 9012'];

    useEffect(() => {
        if (success && !showPostSubmit) {
            Alert.alert("Success", message || "Interim Report Submitted Successfully");
            setShowPostSubmit(true);
            dispatch(resetUnloadingState());
        }
        if (error) {
            Alert.alert("Error", typeof error === 'string' ? error : JSON.stringify(error));
            dispatch(resetUnloadingState());
        }
    }, [success, error, message, dispatch]);


    const handleSearch = () => {
        console.log("Searching for:", truckNumber);
        setShowSuggestions(false);
    };

    const handleSubmit = () => {
        if (!unloadingId) {
            Alert.alert("Error", "Unloading ID not found. Cannot submit report.");
            return;
        }
        if (documents.interimReport.length === 0) {
            Alert.alert("Required", "Please upload at least one interim report image.");
            return;
        }

        const formData = new FormData();
        // Append files
        documents.interimReport.forEach((file) => {
            formData.append('interim_quality_report', {
                uri: file.uri,
                type: file.type,
                name: file.name,
            });
        });

        // Add other fields as per API docs (optional but good to have defaults)
        formData.append('stop_further_unloading', 'no');
        formData.append('accept_interim_report', 'accepted');
        formData.append('remarks', 'Interim report submitted via mobile app');

        dispatch(addInterimReportRequest({ id: unloadingId, data: formData }));
    };

    const handlePickImage = async (key, fromCamera = false) => {
        try {
            let result;
            if (fromCamera) {
                result = await ImagePicker.openCamera({
                    width: 800,
                    height: 800,
                    cropping: true,
                    compressImageQuality: 0.8,
                    mediaType: 'photo',
                });
            } else {
                result = await ImagePicker.openPicker({
                    multiple: true,
                    maxFiles: 5,
                    mediaType: 'photo',
                    cropping: false,
                    compressImageQuality: 0.8,
                });
            }

            if (result) {
                const newFiles = Array.isArray(result) ? result : [result];
                const formattedFiles = newFiles.map(file => ({
                    uri: file.path,
                    type: file.mime,
                    name: file.filename || `image_${Date.now()}.jpg`,
                }));

                setDocuments(prev => ({
                    ...prev,
                    [key]: [...prev[key], ...formattedFiles]
                }));
            }
        } catch (error) {
            console.log("ImagePicker Error:", error);
        }
    };

    const removeDocument = (key, index) => {
        setDocuments(prev => {
            const newList = [...prev[key]];
            newList.splice(index, 1);
            return {
                ...prev,
                [key]: newList
            };
        });
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color={COLORS.title} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Interim Quality / Unloading</Text>
        </View>
    );

    const renderTruckSearch = () => (
        <View style={styles.card}>
            <Text style={styles.label}>Truck Details</Text>
            {/* Read Only Truck Number Display since we likely came from a specific contract details page */}
            <View style={{
                backgroundColor: '#F9FAFB',
                padding: 15,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#EEE'
            }}>
                <Text style={{ ...FONTS.font, color: COLORS.title }}>
                    {truckNumber || "No Truck Selected"}
                </Text>
            </View>
        </View>
    );

    const renderUploadCard = (title, key) => {
        const files = documents[key] || [];

        return (
            <View style={styles.card}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                    <Text style={styles.label}>{title}</Text>
                    <Text style={{ ...FONTS.fontSm, color: COLORS.label }}>{files.length} items</Text>
                </View>

                {files.length > 0 && (
                    <View style={styles.previewContainer}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {files.map((file, index) => (
                                <View key={index} style={styles.previewItem}>
                                    <Image source={{ uri: file.uri }} style={styles.previewImage} />
                                    <TouchableOpacity
                                        style={styles.removeBtn}
                                        onPress={() => removeDocument(key, index)}
                                    >
                                        <Icon name="x" size={12} color={COLORS.white} />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </ScrollView>
                    </View>
                )}

                <View style={styles.uploadButtonsRow}>
                    <TouchableOpacity
                        style={[styles.uploadBtn, {
                            backgroundColor: COLORS.primaryLight,
                            borderWidth: 0,
                            shadowColor: COLORS.primary,
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: 0.3,
                            shadowRadius: 5,
                            elevation: 6
                        }]}
                        onPress={() => handlePickImage(key, true)}
                    >
                        <Icon name="camera" size={20} color={COLORS.primary} />
                        <Text style={[styles.uploadBtnText, { color: COLORS.primary }]}>Take Photo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.uploadBtn, { backgroundColor: '#F8F9FA', borderColor: '#EEE', borderWidth: 1 }]}
                        onPress={() => handlePickImage(key, false)}
                    >
                        <Icon name="image" size={20} color={COLORS.text} />
                        <Text style={styles.uploadBtnText}>Browse</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    const renderPostSubmitOptions = () => (
        <View>
            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Next Actions</Text>

            <TouchableOpacity style={styles.actionCard} onPress={() => {
                setShowPostSubmit(false);
                setDocuments({ interimReport: [] });
            }}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.success }]}>
                    <Icon name="play" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Resume / Add Another</Text>
                    <Text style={styles.actionDesc}>Submit another interim report</Text>
                </View>
                <Icon name="chevron-right" size={24} color={COLORS.label} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate("RejectConsignments", { contract })}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.error }]}>
                    <Icon name="pause" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Halt & Report Issue</Text>
                    <Text style={styles.actionDesc}>Stop unloading due to quality flags</Text>
                </View>
                <Icon name="chevron-right" size={24} color={COLORS.label} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.goBack()}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.info }]}>
                    <Icon name="home" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Back to Menu</Text>
                    <Text style={styles.actionDesc}>Return to previous screen</Text>
                </View>
                <Icon name="chevron-right" size={24} color={COLORS.label} />
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {renderHeader()}
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {renderTruckSearch()}

                {!showPostSubmit ? (
                    <>
                        {renderUploadCard("Interim Quality Report", "interimReport")}

                        <View style={{ marginTop: 25, marginBottom: 40 }}>
                            {submitLoading ? (
                                <ActivityIndicator size="large" color={COLORS.primary} />
                            ) : (
                                <CustomButton title="Submit Report" onPress={handleSubmit} />
                            )}
                        </View>
                    </>
                ) : (
                    renderPostSubmitOptions()
                )}

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
    },
    backButton: {
        marginRight: 15,
    },
    headerTitle: {
        ...FONTS.h3,
        color: COLORS.title,
        fontWeight: '600',
    },
    scrollContent: {
        padding: 15,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#EFEFEF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    label: {
        ...FONTS.font,
        color: COLORS.title,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#EEE',
        borderRadius: 8,
        padding: 12,
        ...FONTS.font,
        color: COLORS.title,
    },
    previewContainer: {
        flexDirection: 'row',
        marginBottom: 15,
    },
    previewItem: {
        marginRight: 10,
        position: 'relative',
    },
    previewImage: {
        width: 80,
        height: 80,
        borderRadius: 8,
    },
    removeBtn: {
        position: 'absolute',
        top: -5,
        right: -5,
        backgroundColor: COLORS.error,
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.white
    },
    uploadButtonsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    uploadBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 8,
        gap: 8,
    },
    uploadBtnText: {
        ...FONTS.fontSm,
        fontWeight: '600',
        color: COLORS.text
    },
    suggestionsList: {
        marginTop: 5,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: '#EEE',
        borderRadius: 8,
        maxHeight: 150,
    },
    suggestionItem: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    suggestionText: {
        ...FONTS.font,
        color: COLORS.text,
    },
    sectionTitle: {
        ...FONTS.h4,
        color: COLORS.title,
        fontWeight: '700',
        marginBottom: 15,
    },
    actionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    actionIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.error,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    actionTitle: {
        ...FONTS.font,
        fontWeight: '600',
        color: COLORS.title,
        marginBottom: 2,
    },
    actionDesc: {
        ...FONTS.fontSm,
        color: COLORS.label,
    }
});

export default InterimUnloadingQualityReport;
