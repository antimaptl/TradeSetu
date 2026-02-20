
import React, { useState } from 'react';
import {
    View,
    Text,
    SafeAreaView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Image,
    Modal
} from 'react-native';
import { COLORS, FONTS } from '../../constants/theme';
import CustomButton from '../../components/CustomButton';
import Icon from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ImagePicker from 'react-native-image-crop-picker';
import { useDispatch, useSelector } from 'react-redux';
import {
    searchLoadingRecordsRequest,
    addRejectedConsignmentRequest,
    resetUnloadingState
} from '../../store/slices/LoadingAndUnloading/Unloading/unloadingSlice';
import { ActivityIndicator, Alert } from 'react-native';

const RejectConsignments = ({ navigation, route }) => {
    const { contract } = route.params || {};
    const dispatch = useDispatch();
    const {
        submitLoading,
        success,
        error,
        message,
        searchLoading,
        searchResults
    } = useSelector((state) => state.unloading);

    const [truckNumber, setTruckNumber] = useState(contract?.contractLoading?.truck_no || '');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showPostSubmit, setShowPostSubmit] = useState(false);

    // Unloading ID
    const unloadingId = contract?.id;

    useEffect(() => {
        if (success) {
            Alert.alert("Success", message || "Rejection Submitted Successfully");
            dispatch(resetUnloadingState());
            setShowPostSubmit(true);
        }
        if (error) {
            Alert.alert("Error", typeof error === 'string' ? error : JSON.stringify(error));
            dispatch(resetUnloadingState());
        }
    }, [success, error, message, dispatch]);

    // Form State
    const [rejectionReason, setRejectionReason] = useState('');
    const [comments, setComments] = useState('');

    // Suggestion Mock Data
    const truckSuggestions = ['TN 01 AB 1234', 'KA 05 CD 5678', 'MH 12 EF 9012'];

    const [documents, setDocuments] = useState({
        rejectionProof: [],
    });

    const handleSearch = () => {
        if (!truckNumber.trim()) return;
        dispatch(searchLoadingRecordsRequest({ truck_no: truckNumber }));
        setShowSuggestions(true);
    };

    const handleSubmit = () => {
        if (!unloadingId) {
            Alert.alert("Error", "Unloading record not found.");
            return;
        }
        if (!rejectionReason.trim()) {
            Alert.alert("Required", "Please enter a reason for rejection.");
            return;
        }

        const formData = new FormData();

        if (documents.rejectionProof.length > 0) {
            formData.append('rejected_consignment_proof', documents.rejectionProof[0]);
        }

        formData.append('reason', rejectionReason);
        formData.append('remarks', comments || 'Consignment rejected via mobile app');
        formData.append('accept_rejection', 'pending');

        dispatch(addRejectedConsignmentRequest({ id: unloadingId, data: formData }));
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
            <Text style={styles.headerTitle}>Reject Consignment</Text>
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

            {showSuggestions && searchResults?.length > 0 && (
                <View style={styles.suggestionsList}>
                    {searchResults.map((truck, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.suggestionItem}
                            onPress={() => {
                                setTruckNumber(truck.truck_no);
                                setShowSuggestions(false);
                            }}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Icon name="truck" size={16} color={COLORS.primary} />
                                <Text style={styles.suggestionText}>{truck.truck_no}</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
            {searchLoading && <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 10 }} />}
        </View>
    );

    const renderRejectionForm = () => (
        <View style={styles.card}>
            <Text style={styles.sectionTitleWithoutMargin}>Rejection Details</Text>

            <View style={{ marginBottom: 20 }}>
                <Text style={styles.label}>Reason for Rejection</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="E.g. Quality Mismatch, Damaged Goods"
                    placeholderTextColor={COLORS.label}
                    value={rejectionReason}
                    onChangeText={setRejectionReason}
                />
            </View>

            <View>
                <Text style={styles.label}>Additional Comments</Text>
                <TextInput
                    style={[styles.textInput, { height: 100, textAlignVertical: 'top', paddingTop: 10 }]}
                    placeholder="Describe the issue in detail..."
                    placeholderTextColor={COLORS.label}
                    value={comments}
                    onChangeText={setComments}
                    multiline={true}
                />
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

            <TouchableOpacity style={styles.actionCard}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.warning }]}>
                    <Icon name="bell" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Notify Vendor</Text>
                    <Text style={styles.actionDesc}>Send rejection alert to vendor</Text>
                </View>
                <Icon name="chevron-right" size={24} color={COLORS.label} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate("Home")}>
                <View style={[styles.actionIcon, { backgroundColor: COLORS.info }]}>
                    <Icon name="home" size={24} color={COLORS.white} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Back to Home</Text>
                    <Text style={styles.actionDesc}>Return to dashboard</Text>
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
                        {renderRejectionForm()}
                        {renderUploadCard("Evidence / Photos", "rejectionProof")}

                        <View style={{ marginTop: 25, marginBottom: 40 }}>
                            {submitLoading ? (
                                <ActivityIndicator size="large" color={COLORS.error} />
                            ) : (
                                <CustomButton
                                    title="Submit Rejection"
                                    onPress={handleSubmit}
                                    color={COLORS.error} // Red button for rejection
                                />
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
    sectionTitle: {
        ...FONTS.h5,
        color: COLORS.title,
        marginBottom: 20,
        fontWeight: '700',
    },
    sectionTitleWithoutMargin: {
        ...FONTS.h5,
        color: COLORS.title,
        marginBottom: 20,
        marginTop: 0,
        fontWeight: '700',
    },
    label: {
        ...FONTS.h6,
        color: COLORS.title,
        marginBottom: 12,
        fontWeight: '600',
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
    textInput: {
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: '#EEE',
        ...FONTS.font,
        color: COLORS.title,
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
});

export default RejectConsignments;
