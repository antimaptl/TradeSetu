
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    SafeAreaView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    FlatList,
    Modal,
    Image,
    ActivityIndicator,
    Alert,
    Platform
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomButton from '../../components/CustomButton';
import Icon from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ImagePicker from 'react-native-image-crop-picker';
import {
    submitPreUnloadingDataRequest,
    resetUnloadingState,
    setSelectedLoadingRecord,
    searchLoadingRecordsRequest
} from '../../store/slices/LoadingAndUnloading/Unloading/unloadingSlice';

const PreUnloadingDetails = ({ navigation }) => {
    const dispatch = useDispatch();
    const {
        submitLoading,
        success,
        error,
        currentUnloading,
        searchLoading,
        searchResults,
        selectedLoadingRecord,
        message
    } = useSelector((state) => state.unloading);

    const [truckNumber, setTruckNumber] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showPostSubmit, setShowPostSubmit] = useState(false);
    const [showVideoModal, setShowVideoModal] = useState(false);

    // Form data state
    const [documents, setDocuments] = useState({
        qualityReport: [], // This will be sent as pre_claim_quality_report
        weightTicket: [],  // This will be sent as pre_claim_weight_scale_ticket
    });
    const [remarks, setRemarks] = useState('');
    const [samplingVideo, setSamplingVideo] = useState(null);

    useEffect(() => {
        if (success) {
            Alert.alert("Success", message || "Details submitted successfully", [
                { text: "OK", onPress: () => setShowPostSubmit(true) }
            ]);
        }
        if (error) {
            Alert.alert("Error", typeof error === 'string' ? error : "Something went wrong");
        }
    }, [success, error, message]);

    const handleSearch = () => {
        if (!truckNumber.trim()) return;
        dispatch(searchLoadingRecordsRequest({ truck_no: truckNumber }));
        setShowSuggestions(true);
    };

    const handleSelectRecord = (record) => {
        dispatch(setSelectedLoadingRecord(record));
        setTruckNumber(record.truck_no);
        setShowSuggestions(false);
    };

    const handleSubmit = () => {
        console.log("--- SUBMISSION START ---");
        if (!selectedLoadingRecord) {
            console.log("Error: No record selected");
            Alert.alert("Error", "Please search and select a truck first");
            return;
        }

        if (documents.qualityReport.length === 0) {
            console.log("Error: No quality report");
            Alert.alert("Error", "Please upload at least one quality report");
            return;
        }

        // Prepare main unloading record data
        const mainData = {
            contract_loading_id: selectedLoadingRecord.id, // ID from Search result
            contract_number: selectedLoadingRecord.contract_number,
            contract_id: selectedLoadingRecord.contract_id,
            invoice_id: selectedLoadingRecord.invoice_id,
            unloading_status: "pending"
        };
        console.log("Main Record Data:", mainData);

        // Prepare detail data (Pre-Unloading)
        const formData = new FormData();

        if (documents.qualityReport.length > 0) {
            console.log("Adding quality report:", documents.qualityReport[0].name);
            formData.append('pre_claim_quality_report', documents.qualityReport[0]);
        }
        if (documents.weightTicket.length > 0) {
            console.log("Adding weight ticket:", documents.weightTicket[0].name);
            formData.append('pre_claim_weight_scale_ticket', documents.weightTicket[0]);
        }

        console.log("Final FormData Parts:", formData._parts);
        console.log("Dispatching submitPreUnloadingDataRequest (Saga)...");
        dispatch(submitPreUnloadingDataRequest({ mainData, detailData: formData }));
    };

    // --- Media Handlers ---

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
                const formattedFiles = newFiles.map(file => {
                    const uri = Platform.OS === 'android' && !file.path.startsWith('file://')
                        ? `file://${file.path}`
                        : file.path;
                    return {
                        uri: uri,
                        type: file.mime,
                        name: file.filename || `image_${Date.now()}.jpg`,
                    };
                });

                setDocuments(prev => ({
                    ...prev,
                    [key]: [...prev[key], ...formattedFiles]
                }));
            }
        } catch (error) {
            console.log("ImagePicker Error:", error);
        }
    };

    const handlePickVideo = async (fromCamera = false) => {
        try {
            let result;
            if (fromCamera) {
                result = await ImagePicker.openCamera({
                    mediaType: 'video',
                    compressVideoPreset: 'MediumQuality',
                });
            } else {
                result = await ImagePicker.openPicker({
                    mediaType: 'video',
                });
            }

            if (result) {
                const uri = Platform.OS === 'android' && !result.path.startsWith('file://')
                    ? `file://${result.path}`
                    : result.path;
                setSamplingVideo({
                    uri: uri,
                    type: result.mime,
                    name: `video_${Date.now()}.mp4`,
                });
            }
        } catch (error) {
            console.log("VideoPicker Error:", error);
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

    const removeVideo = () => {
        setSamplingVideo(null);
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => {
                dispatch(resetUnloadingState());
                navigation.goBack();
            }} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color={COLORS.title} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Pre-Unloading Details</Text>
        </View>
    );

    const renderTruckSearch = () => (
        <View style={styles.card}>
            <Text style={styles.label}>Truck Search</Text>
            <TruckSearchInput
                value={truckNumber}
                onChangeText={(text) => {
                    setTruckNumber(text);
                }}
                onSearch={handleSearch}
                loading={searchLoading}
            />

            {showSuggestions && searchResults?.length > 0 && (
                <View style={styles.suggestionsList}>
                    {searchResults.map((record, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.suggestionItem}
                            onPress={() => handleSelectRecord(record)}
                        >
                            <Icon name="truck" size={18} color={COLORS.primary} />
                            <View style={{ marginLeft: 15 }}>
                                <Text style={styles.suggestionText}>{record.truck_no}</Text>
                                <Text style={{ ...FONTS.fontSm, color: COLORS.label }}>{record.contract_number}</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {selectedLoadingRecord && (
                <View style={styles.selectedRecordCard}>
                    <View style={styles.recordHeader}>
                        <Icon name="check-circle" size={20} color={COLORS.success} />
                        <Text style={styles.recordTitle}>Selected Record</Text>
                    </View>
                    <View style={styles.recordDetails}>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Contract:</Text>
                            <Text style={styles.detailValue}>{selectedLoadingRecord.contract_number}</Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Truck No:</Text>
                            <Text style={styles.detailValue}>{selectedLoadingRecord.truck_no}</Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Commodity:</Text>
                            <Text style={styles.detailValue}>
                                {selectedLoadingRecord.loadingCommodityDetails?.[0]?.category?.category_name || 'N/A'}
                            </Text>
                        </View>
                    </View>
                </View>
            )}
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
                            elevation: 2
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
            <View style={styles.successMessage}>
                <Icon name="check-circle" size={60} color={COLORS.success} />
                <Text style={styles.successTitle}>Submitted Successfully!</Text>
                <Text style={styles.successDesc}>The pre-unloading inspection details have been recorded.</Text>
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Next Actions</Text>
            <TouchableOpacity style={styles.actionCard} onPress={() => setShowVideoModal(true)}>
                <View style={styles.actionIcon}>
                    <Icon name="video" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Send Video of Sampling</Text>
                    <Text style={styles.actionDesc}>Record or upload a video</Text>
                </View>
                <Icon name="chevron-right" size={24} color={COLORS.label} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.info }]}>
                    <Icon name="user-check" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Send Surveyor / Witness</Text>
                    <Text style={styles.actionDesc}>Request manual inspection</Text>
                </View>
                <Icon name="chevron-right" size={24} color={COLORS.label} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('InterimUnloadingQualityReport')}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.success }]}>
                    <Icon name="activity" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Start Interim Quality Check</Text>
                    <Text style={styles.actionDesc}>Begin unloading process</Text>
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
                {!showPostSubmit ? (
                    <>
                        {renderTruckSearch()}

                        {selectedLoadingRecord && (
                            <>
                                {renderUploadCard("Pre-claim Quality Report", "qualityReport")}
                                {renderUploadCard("Pre-claim Weight Scale Ticket", "weightTicket")}


                                <View style={{ marginTop: 10, marginBottom: 40 }}>
                                    <CustomButton
                                        title="Submit Details"
                                        onPress={handleSubmit}
                                        loading={submitLoading}
                                    />
                                </View>
                            </>
                        )}
                    </>
                ) : (
                    renderPostSubmitOptions()
                )}

            </ScrollView>

            {/* Video Modal remains similar but could be updated to dispatch independent update API */}
            <Modal
                visible={showVideoModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowVideoModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Upload Sampling Video</Text>
                            <TouchableOpacity onPress={() => setShowVideoModal(false)}>
                                <Icon name="x" size={24} color={COLORS.text} />
                            </TouchableOpacity>
                        </View>

                        {samplingVideo ? (
                            <View style={styles.videoPreviewBox}>
                                <Icon name="film" size={40} color={COLORS.primary} />
                                <Text style={styles.videoName}>{samplingVideo.name || 'Video Recorded'}</Text>
                                <TouchableOpacity style={styles.removeVideoBtn} onPress={removeVideo}>
                                    <Text style={{ color: COLORS.error, ...FONTS.fontSm, fontWeight: 'bold' }}>Remove Selection</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity
                                style={styles.modalUploadBox}
                                onPress={() => handlePickVideo(true)}
                            >
                                <View style={styles.iconCircle}>
                                    <Icon name="video" size={30} color={COLORS.primary} />
                                </View>
                                <Text style={{ ...FONTS.font, color: COLORS.title, marginTop: 15, fontWeight: '600' }}>Record Video</Text>
                                <Text style={{ ...FONTS.fontSm, color: COLORS.label, marginTop: 5 }}>Tap to open camera</Text>
                            </TouchableOpacity>
                        )}

                        <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 20 }}>
                            <View style={{ flex: 1, height: 1, backgroundColor: '#EEE' }} />
                            <Text style={{ marginHorizontal: 10, color: COLORS.label, ...FONTS.fontSm }}>OR</Text>
                            <View style={{ flex: 1, height: 1, backgroundColor: '#EEE' }} />
                        </View>

                        <CustomButton
                            title={samplingVideo ? "Change from Gallery" : "Browse Gallery"}
                            btnLight
                            onPress={() => handlePickVideo(false)}
                        />
                        <View style={{ height: 15 }} />
                        <CustomButton
                            title={samplingVideo ? "Upload & Submit" : "Skip & Submit"}
                            onPress={() => setShowVideoModal(false)}
                        />
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const TruckSearchInput = ({ value, onChangeText, onSearch, loading }) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={styles.searchContainer}>
            <View style={[
                styles.inputWrapper,
                isFocused && styles.inputWrapperFocused
            ]}>
                <Icon name="search" size={20} color={isFocused ? COLORS.primary : COLORS.text} style={styles.searchIcon} />
                <TextInput
                    style={styles.input}
                    placeholder="Enter Truck No"
                    placeholderTextColor={COLORS.label}
                    value={value}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    onChangeText={onChangeText}
                    autoCapitalize="characters"
                />
            </View>
            <TouchableOpacity style={styles.searchBtn} onPress={onSearch} disabled={loading}>
                {loading ? (
                    <ActivityIndicator color={COLORS.white} />
                ) : (
                    <Icon name="arrow-right" size={24} color={COLORS.white} />
                )}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        backgroundColor: COLORS.white,
        elevation: 2,
    },
    backButton: {
        marginRight: 15,
        padding: 5,
    },
    headerTitle: {
        ...FONTS.h4,
        color: COLORS.title,
    },
    scrollContent: {
        padding: 20,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
    },
    label: {
        ...FONTS.h6,
        color: COLORS.title,
        marginBottom: 12,
        fontWeight: '700',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    inputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        paddingHorizontal: 15,
        marginRight: 12,
        height: 55,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    inputWrapperFocused: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.white,
    },
    searchIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        ...FONTS.font,
        color: COLORS.title,
        height: '100%',
    },
    searchBtn: {
        backgroundColor: COLORS.primary,
        height: 55,
        width: 55,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 6,
    },
    suggestionsList: {
        marginTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    suggestionItem: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
        flexDirection: 'row',
        alignItems: 'center',
    },
    suggestionText: {
        ...FONTS.font,
        color: COLORS.title,
        fontWeight: '600',
    },
    selectedRecordCard: {
        marginTop: 20,
        backgroundColor: '#F0FDF4',
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: '#DCFCE7',
    },
    recordHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    recordTitle: {
        ...FONTS.h6,
        color: COLORS.success,
        marginLeft: 10,
        fontWeight: '700',
    },
    recordDetails: {
        gap: 8,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    detailLabel: {
        ...FONTS.fontSm,
        color: COLORS.label,
    },
    detailValue: {
        ...FONTS.fontSm,
        color: COLORS.title,
        fontWeight: '600',
    },
    uploadButtonsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    uploadBtn: {
        flex: 0.48,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 12,
    },
    uploadBtnText: {
        ...FONTS.font,
        marginLeft: 8,
        fontWeight: '600',
        color: COLORS.text,
    },
    remarksInput: {
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        padding: 15,
        ...FONTS.font,
        color: COLORS.title,
        textAlignVertical: 'top',
        borderWidth: 1,
        borderColor: '#EEE',
    },
    successMessage: {
        alignItems: 'center',
        padding: 30,
        backgroundColor: COLORS.white,
        borderRadius: 20,
        marginBottom: 25,
        elevation: 4,
    },
    successTitle: {
        ...FONTS.h3,
        color: COLORS.title,
        marginTop: 15,
        fontWeight: '700',
    },
    successDesc: {
        ...FONTS.font,
        color: COLORS.label,
        textAlign: 'center',
        marginTop: 10,
    },
    sectionTitle: {
        ...FONTS.h5,
        color: COLORS.title,
        marginBottom: 20,
        fontWeight: '700',
    },
    actionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        padding: 20,
        borderRadius: 16,
        marginBottom: 16,
        elevation: 3,
    },
    actionIcon: {
        height: 50,
        width: 50,
        borderRadius: 25,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 20,
    },
    actionTitle: {
        ...FONTS.h6,
        color: COLORS.title,
        marginBottom: 4,
        fontWeight: '600',
    },
    actionDesc: {
        ...FONTS.fontSm,
        color: COLORS.label,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        padding: 25,
        minHeight: 380,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },
    modalTitle: {
        ...FONTS.h5,
        color: COLORS.title,
        fontWeight: '700'
    },
    modalUploadBox: {
        height: 160,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: '#EEE',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
    },
    iconCircle: {
        height: 65,
        width: 65,
        borderRadius: 32.5,
        backgroundColor: COLORS.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    previewContainer: {
        marginBottom: 20,
    },
    previewItem: {
        width: 90,
        height: 90,
        borderRadius: 12,
        marginRight: 12,
        position: 'relative',
        backgroundColor: COLORS.white,
        elevation: 3,
    },
    previewImage: {
        width: '100%',
        height: '100%',
        borderRadius: 12,
    },
    removeBtn: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: COLORS.error,
        height: 24,
        width: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.white,
    },
    videoPreviewBox: {
        height: 160,
        borderRadius: 20,
        backgroundColor: '#F0F9FF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.primaryLight
    },
    videoName: {
        ...FONTS.font,
        color: COLORS.primary,
        marginTop: 15,
        marginBottom: 20,
        fontWeight: '600'
    },
    removeVideoBtn: {
        paddingVertical: 8,
        paddingHorizontal: 20,
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.errorLight
    }
});

export default PreUnloadingDetails;
