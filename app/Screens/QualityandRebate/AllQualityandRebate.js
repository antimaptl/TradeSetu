import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, Modal, TouchableWithoutFeedback, Animated, Dimensions, Easing, ActivityIndicator, Alert, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { getAllSchedulesRequest, deleteScheduleRequest, resetDeleteSchedule, updateScheduleRequest } from '../../store/slices/QualityandRebate/allQualityandRebate';

const { width } = Dimensions.get('window');

const EditableDetailItem = ({ label, value, field, fullWidth = false, editable = true, isEditing, editFormData, handleInputChange }) => {
    if (isEditing && editable && field) {
        return (
            <View style={{ marginBottom: 18, width: fullWidth ? '100%' : '48%' }}>
                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 8, opacity: 0.7 }}>{label}</Text>
                <TextInput
                    style={{
                        ...FONTS.font,
                        color: COLORS.title,
                        backgroundColor: '#FAFAFA',
                        borderWidth: 1,
                        borderColor: COLORS.borderColor,
                        borderRadius: 8,
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        height: 45
                    }}
                    value={editFormData?.[field] || ''}
                    onChangeText={(text) => handleInputChange(field, text)}
                    placeholder={`Enter ${label}`}
                    placeholderTextColor={COLORS.text}
                />
            </View>
        );
    }

    return (
        <View style={{ marginBottom: 18, width: fullWidth ? '100%' : '48%' }}>
            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 6, opacity: 0.7 }}>{label}</Text>
            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{value}</Text>
        </View>
    );
};

const AllQualityandRebate = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editFormData, setEditFormData] = useState(null);

    const { schedules, isLoading, error, isDeleting, deleteSuccess, deleteError } = useSelector(state => state.allQualityandRebate);

    useEffect(() => {
        dispatch(getAllSchedulesRequest());
    }, [dispatch]);

    useEffect(() => {
        if (deleteSuccess) {
            Alert.alert('Success', 'Schedule deleted successfully', [
                {
                    text: 'OK',
                    onPress: () => {
                        dispatch(resetDeleteSchedule());
                        closeModal();
                    }
                }
            ]);
        }

        if (deleteError) {
            Alert.alert('Error', deleteError || 'Failed to delete schedule', [
                {
                    text: 'OK',
                    onPress: () => {
                        dispatch(resetDeleteSchedule());
                    }
                }
            ]);
        }
    }, [deleteSuccess, deleteError, dispatch]);

    const openModal = (item) => {
        setSelectedItem(item);
        setModalVisible(true);
    };

    const closeModal = () => {
        setModalVisible(false);
        setSelectedItem(null);
        setIsEditing(false);
        setEditFormData(null);
    };

    const handleEdit = () => {
        setIsEditing(true);
        setEditFormData({
            ...selectedItem,
            schedule_name: selectedItem.schedule_name,
            upload_type: selectedItem.upload_type,
        });
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditFormData(null);
    };

    const handleSave = () => {
        if (!editFormData) return;
        dispatch(updateScheduleRequest(editFormData));
        setSelectedItem({ ...editFormData });
        setIsEditing(false);
    };

    const handleInputChange = (key, value) => {
        setEditFormData(prev => ({ ...prev, [key]: value }));
    };

    const handleDelete = () => {
        Alert.alert(
            'Delete Schedule',
            'Are you sure you want to delete this schedule?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel'
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        if (selectedItem?.id) {
                            dispatch(deleteScheduleRequest(selectedItem.id));
                        }
                    }
                }
            ]
        );
    };



    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'All Quality and Rebate'}
            />
            <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
                <View style={GlobalStyleSheet.container}>

                    {isLoading ? (
                        <View style={{ paddingVertical: 50, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Loading schedules...</Text>
                        </View>
                    ) : error ? (
                        <View style={{ paddingVertical: 50, alignItems: 'center' }}>
                            <Feather name="alert-circle" size={48} color={COLORS.danger} />
                            <Text style={{ ...FONTS.font, color: COLORS.danger, marginTop: 10 }}>{error}</Text>
                        </View>
                    ) : schedules.length === 0 ? (
                        <View style={{ paddingVertical: 50, alignItems: 'center' }}>
                            <Feather name="inbox" size={48} color={COLORS.text} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>No schedules found</Text>
                        </View>
                    ) : (
                        schedules.map((data, index) => {
                            return (
                                <TouchableOpacity
                                    key={data.id || index}
                                    activeOpacity={0.8}
                                    onPress={() => openModal(data)}
                                    style={{
                                        ...GlobalStyleSheet.card,
                                        padding: 15,
                                        marginBottom: 10,
                                        ...GlobalStyleSheet.shadow,
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        borderRadius: 12,
                                    }}
                                >
                                    <View
                                        style={{
                                            height: 45,
                                            width: 45,
                                            borderRadius: 10,
                                            backgroundColor: '#E0F5F1',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            marginRight: 15,
                                        }}
                                    >
                                        <Feather name="check-circle" size={22} color="#00BA88" />
                                    </View>

                                    <View style={{ flex: 1 }}>
                                        <Text style={{ ...FONTS.h6, marginBottom: 2 }}>{data.schedule_name || 'Unnamed Schedule'}</Text>
                                        <Text style={{ ...FONTS.font, fontSize: 13, color: COLORS.text }}>
                                            ID: {data.schedule_id || data.id}
                                        </Text>
                                    </View>

                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={{ ...FONTS.font, fontSize: 13, color: COLORS.text, textAlign: 'right' }}>
                                            {data.upload_type || 'N/A'}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            )
                        })
                    )}
                </View>
            </ScrollView>

            <View style={{ position: 'absolute', bottom: 30, right: 30 }}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('AddQualityandRebate')}
                    style={{
                        height: 70,
                        width: 70,
                        backgroundColor: COLORS.primary,
                        borderRadius: 20,
                        alignItems: 'center',
                        justifyContent: 'center',
                        shadowColor: COLORS.primary,
                        shadowOffset: { width: 0, height: 10 },
                        shadowOpacity: 0.5,
                        shadowRadius: 10,
                        elevation: 10,
                    }}
                >
                    <View style={{
                        height: 38,
                        width: 38,
                        backgroundColor: COLORS.white,
                        borderRadius: 12,
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Feather name="plus" size={24} color={COLORS.primary} />
                    </View>
                </TouchableOpacity>
            </View>

            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={closeModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 20
                }}>
                    <TouchableWithoutFeedback onPress={closeModal}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>

                    <View style={{
                        width: '100%',
                        maxWidth: 400,
                        backgroundColor: COLORS.white,
                        borderRadius: 24,
                        padding: 25,
                        shadowColor: "#000",
                        shadowOffset: {
                            width: 0,
                            height: 10,
                        },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                    }}>
                        {selectedItem ? (
                            <View>
                                {/* Modal Header */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                        <View
                                            style={{
                                                height: 54,
                                                width: 54,
                                                borderRadius: 16,
                                                backgroundColor: '#E0F5F1',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 15,
                                            }}
                                        >
                                            <Feather name="check-circle" size={26} color="#00BA88" />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            {isEditing ? (
                                                <TextInput
                                                    style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18, borderBottomWidth: 1, borderBottomColor: COLORS.primary, paddingBottom: 2 }}
                                                    value={editFormData?.schedule_name || ''}
                                                    onChangeText={(text) => handleInputChange('schedule_name', text)}
                                                />
                                            ) : (
                                                <Text style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18 }}>{selectedItem.schedule_name || 'Unnamed Schedule'}</Text>
                                            )}

                                            <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600', marginTop: 2 }}>
                                                {selectedItem.schedule_id || `ID: ${selectedItem.id}`}
                                            </Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity
                                        onPress={closeModal}
                                        style={{
                                            height: 36,
                                            width: 36,
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            backgroundColor: COLORS.background,
                                            borderRadius: 18
                                        }}
                                    >
                                        <Feather name="x" size={20} color={COLORS.title} />
                                    </TouchableOpacity>
                                </View>

                                {/* Divider */}
                                <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginBottom: 25 }} />

                                {/* Details Grid */}
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                    <EditableDetailItem
                                        label="Commodity ID"
                                        value={selectedItem?.commodity_id?.toString() || '-'}
                                        editable={false}
                                        isEditing={isEditing}
                                    />
                                    <EditableDetailItem
                                        label="Subcategory ID"
                                        value={selectedItem?.subcategory_id?.toString() || '-'}
                                        editable={false}
                                        isEditing={isEditing}
                                    />
                                    <EditableDetailItem
                                        label="Variety ID"
                                        value={selectedItem?.variety_id?.toString() || '-'}
                                        editable={false}
                                        isEditing={isEditing}
                                    />
                                    <EditableDetailItem
                                        label="Upload Type"
                                        value={selectedItem?.upload_type || '-'}
                                        field="upload_type"
                                        isEditing={isEditing}
                                        editFormData={editFormData}
                                        handleInputChange={handleInputChange}
                                    />
                                    <EditableDetailItem
                                        label="Created"
                                        value={selectedItem?.createdAt ? new Date(selectedItem.createdAt).toLocaleDateString() : '-'}
                                        editable={false}
                                        isEditing={isEditing}
                                    />
                                    <EditableDetailItem
                                        label="Details Count"
                                        value={selectedItem?.details?.length ? `${selectedItem.details.length} items` : '0 items'}
                                        editable={false}
                                        isEditing={isEditing}
                                    />
                                </View>

                                {/* Details Items */}
                                {selectedItem?.details && selectedItem.details.length > 0 && (
                                    <View style={{ marginTop: 10 }}>
                                        <Text style={{ ...FONTS.fontBold, color: COLORS.title, marginBottom: 10, fontSize: 15 }}>Schedule Details:</Text>
                                        {selectedItem.details.map((detail, index) => (
                                            <View key={detail.id || index} style={{
                                                backgroundColor: COLORS.background,
                                                padding: 12,
                                                borderRadius: 10,
                                                marginBottom: 8,
                                                borderLeftWidth: 3,
                                                borderLeftColor: COLORS.primary
                                            }}>
                                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', marginBottom: 4 }}>
                                                    {detail.description || `Item ${index + 1}`}
                                                </Text>
                                                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginRight: 10 }}>
                                                        <Text style={{ fontWeight: '600' }}>Limit:</Text> {detail.parameters_limit || '-'}
                                                    </Text>
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>
                                                        <Text style={{ fontWeight: '600' }}>Rebate:</Text> {detail.rebate_schedule || '-'}
                                                    </Text>
                                                </View>
                                            </View>
                                        ))}
                                    </View>
                                )}

                                {/* Actions */}
                                <View style={{ flexDirection: 'row', gap: 15, marginTop: 10 }}>
                                    {isEditing ? (
                                        <>
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                style={{
                                                    flex: 1,
                                                    backgroundColor: COLORS.primary,
                                                    borderRadius: 14,
                                                    paddingVertical: 14,
                                                    alignItems: 'center',
                                                    flexDirection: 'row',
                                                    justifyContent: 'center',
                                                    gap: 8,
                                                    shadowColor: COLORS.primary,
                                                    shadowOffset: { width: 0, height: 4 },
                                                    shadowOpacity: 0.3,
                                                    shadowRadius: 5,
                                                    elevation: 5,
                                                }}
                                                onPress={handleSave}
                                            >
                                                <Feather name="check" size={18} color={COLORS.white} />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Save Changes</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                style={{
                                                    flex: 1,
                                                    backgroundColor: '#F3F4F6',
                                                    borderRadius: 14,
                                                    paddingVertical: 14,
                                                    alignItems: 'center',
                                                    flexDirection: 'row',
                                                    justifyContent: 'center',
                                                    gap: 8,
                                                }}
                                                onPress={handleCancelEdit}
                                            >
                                                <Feather name="x" size={18} color={COLORS.text} />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.text, fontSize: 15 }}>Cancel</Text>
                                            </TouchableOpacity>
                                        </>
                                    ) : (
                                        <>
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                style={{
                                                    flex: 1,
                                                    backgroundColor: COLORS.primary,
                                                    borderRadius: 14,
                                                    paddingVertical: 14,
                                                    alignItems: 'center',
                                                    flexDirection: 'row',
                                                    justifyContent: 'center',
                                                    shadowColor: COLORS.primary,
                                                    shadowOffset: { width: 0, height: 4 },
                                                    shadowOpacity: 0.3,
                                                    shadowRadius: 5,
                                                    elevation: 5,
                                                }}
                                                onPress={handleEdit}
                                            >
                                                <Feather name="edit-2" size={18} color={COLORS.white} />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15, marginLeft: 8 }}>Edit</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                style={{
                                                    flex: 1,
                                                    backgroundColor: '#fee2e2',
                                                    borderRadius: 14,
                                                    paddingVertical: 14,
                                                    alignItems: 'center',
                                                    flexDirection: 'row',
                                                    justifyContent: 'center',
                                                    opacity: isDeleting ? 0.5 : 1,
                                                }}
                                                onPress={handleDelete}
                                                disabled={isDeleting}
                                            >
                                                {isDeleting ? (
                                                    <ActivityIndicator size="small" color="#ef4444" />
                                                ) : (
                                                    <>
                                                        <Feather name="trash-2" size={18} color="#ef4444" />
                                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: '#ef4444', fontSize: 15, marginLeft: 8 }}>Delete</Text>
                                                    </>
                                                )}
                                            </TouchableOpacity>
                                        </>
                                    )}
                                </View>
                            </View>
                        ) : (
                            <View>
                                <Text>No data selected</Text>
                            </View>
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({})

export default AllQualityandRebate;
