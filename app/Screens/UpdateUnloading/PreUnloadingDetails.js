
import React, { useState } from 'react';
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
    Image
} from 'react-native';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomButton from '../../components/CustomButton';
import Icon from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ImagePicker from 'react-native-image-crop-picker';

const PreUnloadingDetails = ({ navigation }) => {
    const [truckNumber, setTruckNumber] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showPostSubmit, setShowPostSubmit] = useState(false);
    const [showVideoModal, setShowVideoModal] = useState(false);
    // Removed isFocused from parent

    // Mock Data
    const truckSuggestions = ['TN 01 AB 1234', 'KA 05 CD 5678', 'MH 12 EF 9012'];

    // Updated state to support array of files
    const [documents, setDocuments] = useState({
        qualityReport: [],
        weightTicket: [],
    });

    // Separate state for video to handle it easily
    const [samplingVideo, setSamplingVideo] = useState(null);

    const handleSearch = () => {
        // Logic to search truck
        console.log("Searching for:", truckNumber);
        setShowSuggestions(false);
    };

    const handleSubmit = () => {
        // Logic to submit details
        console.log("Submitting:", documents, samplingVideo);
        setShowPostSubmit(true);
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
                    cropping: false, // Cropping not supported with multiple selection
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
            if (error.code !== 'E_PICKER_CANCELLED') {
                // Alert.alert("Error", error.message);
            }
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
                setSamplingVideo({
                    uri: result.path,
                    type: result.mime,
                    name: `video_${Date.now()}.mp4`,
                });
                // Optionally close modal if successful
                // setShowVideoModal(false); 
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
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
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
                    setShowSuggestions(true);
                }}
                onSearch={handleSearch}
            />

            {showSuggestions && truckNumber.length > 0 && (
                <View style={styles.suggestionsList}>
                    {truckSuggestions.map((truck, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.suggestionItem}
                            onPress={() => {
                                setTruckNumber(truck);
                                setShowSuggestions(false);
                            }}
                        >
                            <Text style={styles.suggestionText}>{truck}</Text>
                        </TouchableOpacity>
                    ))}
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

                {/* Preview Section */}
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

            <TouchableOpacity style={styles.actionCard}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.success }]}>
                    <Icon name="check-circle" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Accept Pre-loading Reports</Text>
                    <Text style={styles.actionDesc}>Proceed without further check</Text>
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
                        {renderUploadCard("Pre-claim Quality Report", "qualityReport")}
                        {renderUploadCard("Pre-claim Weight Scale Ticket", "weightTicket")}

                        <View style={{ marginTop: 25, marginBottom: 40 }}>
                            <CustomButton title="Submit Details" onPress={handleSubmit} />
                        </View>
                    </>
                ) : (
                    renderPostSubmitOptions()
                )}

            </ScrollView>

            {/* Video Modal */}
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
                            disabled={false} // Always enabled to allow skip or submit
                        />
                    </View>
                </View>
            </Modal>

        </SafeAreaView>
    );
};

// Extracted Component to isolate focus state and prevent parent re-renders
const TruckSearchInput = ({ value, onChangeText, onSearch }) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={styles.searchContainer}>
            <View style={[
                styles.inputWrapper,
                styles.inputWrapperFocused
            ]}>
                <Icon name="search" size={20} color={isFocused ? COLORS.primary : COLORS.text} style={styles.searchIcon} />
                <TextInput
                    style={styles.input}
                    placeholder="Enter Truck No"
                    placeholderTextColor={COLORS.text}
                    value={value}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    onChangeText={onChangeText}
                />
            </View>
            <TouchableOpacity style={styles.searchBtn} onPress={onSearch}>
                <Icon name="arrow-right" size={24} color={COLORS.white} />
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
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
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
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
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
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    suggestionsList: {
        marginTop: 10,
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
        color: COLORS.text,
        marginLeft: 10,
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
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#F5F5F5',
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
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        backgroundColor: COLORS.white,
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
        elevation: 2,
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
