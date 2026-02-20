import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, Modal, TouchableWithoutFeedback, Animated, Dimensions, Easing, Alert, ActivityIndicator, RefreshControl, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { getAllCommoditiesRequest, deleteCommodityRequest, clearAllCommodityError, updateCommodityRequest } from '../../store/slices/commodity/allCommodity';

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

const AllCommodity = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const allCommodityState = useSelector((state) => state.allCommodity || {});
    const { commodities = [], isLoading = false, error = null } = allCommodityState;

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editFormData, setEditFormData] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Fetch commodities on mount
    useEffect(() => {
        console.log('AllCommodity mounted, fetching commodities...');
        dispatch(getAllCommoditiesRequest());
    }, [dispatch]);

    // Log state changes
    useEffect(() => {
        console.log('AllCommodity State:', {
            commoditiesCount: commodities?.length,
            isLoading,
            error,
            commoditiesType: typeof commodities,
            isArray: Array.isArray(commodities)
        });
    }, [commodities, isLoading, error]);

    // Handle error
    useEffect(() => {
        if (error) {
            Alert.alert('Error', error, [
                {
                    text: 'OK',
                    onPress: () => dispatch(clearAllCommodityError()),
                },
            ]);
        }
    }, [error, dispatch]);

    // Refresh handler
    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getAllCommoditiesRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Delete handler
    const handleDelete = (commodityItem) => {
        if (!commodityItem || !commodityItem.variety_id) {
            Alert.alert('Error', 'Invalid commodity ID');
            return;
        }

        console.log('Deleting commodity:', commodityItem);

        Alert.alert(
            'Delete Commodity',
            `Are you sure you want to delete ${commodityItem.category_name} > ${commodityItem.subcategory_name} > ${commodityItem.variety_name}?`,
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        dispatch(deleteCommodityRequest(commodityItem.variety_id));
                        closeModal();
                    },
                },
            ]
        );
    };

    // Icon mapping based on commodity
    const getCommodityIcon = (index) => {
        const icons = [
            { icon: 'package', color: '#FFF7E6', iconColor: '#FFB020' },
            { icon: 'layers', color: '#E6F2F7', iconColor: '#5388D8' },
            { icon: 'box', color: '#E0F5F1', iconColor: '#00BA88' },
            { icon: 'feather', color: '#F3E5F5', iconColor: '#9C27B0' },
            { icon: 'grid', color: '#FFF0F0', iconColor: '#FF4D4F' },
            { icon: 'hexagon', color: '#F0F5FF', iconColor: '#2F54EB' },
        ];
        if (index < 0 || index === undefined || index === null) return icons[0];
        return icons[index % icons.length];
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB');
    };

    const openModal = (item) => {
        setSelectedItem(item);
        setIsEditing(false);
        setModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    };

    const closeModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setModalVisible(false);
            setSelectedItem(null);
            setIsEditing(false);
            setEditFormData(null);
        });
    };

    const handleEdit = () => {
        setIsEditing(true);
        // Map the fields correctly for editing
        setEditFormData({
            ...selectedItem,
            category_name: selectedItem.category_name || selectedItem.name,
            subcategory_name: selectedItem.subcategory_name || selectedItem.subCategory,
            variety_name: selectedItem.variety_name || selectedItem.variety,
        });
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditFormData(null);
    };

    const handleSave = () => {
        if (!editFormData) return;

        // Dispatch update
        dispatch(updateCommodityRequest(editFormData));

        // Show success message and refresh
        Alert.alert(
            "Success",
            "Commodity updated successfully",
            [{
                text: "OK",
                onPress: () => {
                    closeModal();
                    dispatch(getAllCommoditiesRequest());
                }
            }]
        );
    };

    const handleInputChange = (key, value) => {
        setEditFormData(prev => ({ ...prev, [key]: value }));
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'All Commodities'}
            />
            {isLoading && commodities.length === 0 ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Loading commodities...</Text>
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={{ paddingBottom: 20 }}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[COLORS.primary]}
                        />
                    }
                >
                    <View style={GlobalStyleSheet.container}>
                        {commodities.length === 0 ? (
                            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60 }}>
                                <Feather name="inbox" size={60} color={COLORS.text} style={{ opacity: 0.3, marginBottom: 15 }} />
                                <Text style={{ ...FONTS.h6, color: COLORS.text, opacity: 0.6 }}>No commodities found</Text>
                                <Text style={{ ...FONTS.fontSm, color: COLORS.text, opacity: 0.5, marginTop: 5 }}>Add your first commodity</Text>
                            </View>
                        ) : (
                            Array.isArray(commodities) && commodities.map((data, index) => {
                                const iconData = getCommodityIcon(index);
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
                                                backgroundColor: iconData.color,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 15,
                                            }}
                                        >
                                            <Feather name={iconData.icon} size={22} color={iconData.iconColor} />
                                        </View>

                                        <View style={{ flex: 1 }}>
                                            <Text style={{ ...FONTS.h6, marginBottom: 2 }}>{data.category_name || data.name}</Text>
                                            <Text style={{ ...FONTS.font, fontSize: 13, color: COLORS.text }}>{data.subcategory_name || data.subCategory}</Text>
                                        </View>

                                        <View style={{ alignItems: 'flex-end' }}>
                                            <Text style={{ ...FONTS.font, fontSize: 13, color: COLORS.text, textAlign: 'right' }}>
                                                {data.variety_name || data.variety}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                );
                            })
                        )}
                    </View>
                </ScrollView>
            )}

            <View style={{ position: 'absolute', bottom: 30, right: 30 }}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('AddCommodity')}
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

                    <Animated.View style={{
                        width: '100%',
                        maxWidth: 400,
                        backgroundColor: COLORS.white,
                        borderRadius: 24,
                        padding: 25,
                        transform: [{ translateX: slideAnim }],
                        shadowColor: "#000",
                        shadowOffset: {
                            width: 0,
                            height: 10,
                        },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                    }}>
                        {selectedItem && (
                            <View>
                                {/* Modal Header */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                        <View
                                            style={{
                                                height: 54,
                                                width: 54,
                                                borderRadius: 16,
                                                backgroundColor: getCommodityIcon(commodities.indexOf(selectedItem)).color,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 15,
                                            }}
                                        >
                                            <Feather name={getCommodityIcon(commodities.indexOf(selectedItem)).icon} size={26} color={getCommodityIcon(commodities.indexOf(selectedItem)).iconColor} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            {isEditing ? (
                                                <TextInput
                                                    style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18, borderBottomWidth: 1, borderBottomColor: COLORS.primary, paddingBottom: 2 }}
                                                    value={editFormData?.category_name}
                                                    onChangeText={(text) => handleInputChange('category_name', text)}
                                                />
                                            ) : (
                                                <Text style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18 }}>{selectedItem.category_name || selectedItem.name}</Text>
                                            )}

                                            {isEditing ? (
                                                <TextInput
                                                    style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600', marginTop: 2, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}
                                                    value={editFormData?.subcategory_name}
                                                    onChangeText={(text) => handleInputChange('subcategory_name', text)}
                                                />
                                            ) : (
                                                <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600', marginTop: 2 }}>
                                                    {selectedItem.subcategory_name || selectedItem.subCategory}
                                                </Text>
                                            )}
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
                                        label="Commodity Name"
                                        value={selectedItem?.category_name || '-'}
                                        field="category_name"
                                        fullWidth
                                        isEditing={isEditing}
                                        editFormData={editFormData}
                                        handleInputChange={handleInputChange}
                                    />
                                    <EditableDetailItem
                                        label="Subcategory"
                                        value={selectedItem?.subcategory_name || '-'}
                                        field="subcategory_name"
                                        isEditing={isEditing}
                                        editFormData={editFormData}
                                        handleInputChange={handleInputChange}
                                    />
                                    <EditableDetailItem
                                        label="Variety"
                                        value={selectedItem?.variety_name || '-'}
                                        field="variety_name"
                                        isEditing={isEditing}
                                        editFormData={editFormData}
                                        handleInputChange={handleInputChange}
                                    />
                                    <EditableDetailItem
                                        label="Created At"
                                        value={formatDate(selectedItem?.createdAt)}
                                        editable={false}
                                        isEditing={isEditing}
                                    />
                                    <EditableDetailItem
                                        label="Updated At"
                                        value={formatDate(selectedItem?.updatedAt)}
                                        editable={false}
                                        isEditing={isEditing}
                                    />
                                </View>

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
                                                    gap: 8,
                                                    shadowColor: COLORS.primary,
                                                    shadowOffset: { width: 0, height: 4 },
                                                    shadowOpacity: 0.3,
                                                    shadowRadius: 5,
                                                    elevation: 5,
                                                }}
                                                onPress={handleEdit}
                                            >
                                                <Feather name="edit-2" size={18} color={COLORS.white} />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Edit</Text>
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
                                                    gap: 8,
                                                }}
                                                onPress={() => handleDelete(selectedItem)}
                                            >
                                                <Feather name="trash-2" size={18} color="#ef4444" />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: '#ef4444', fontSize: 15 }}>Delete</Text>
                                            </TouchableOpacity>
                                        </>
                                    )}
                                </View>
                            </View>
                        )}
                    </Animated.View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({})

export default AllCommodity;
