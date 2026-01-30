
import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, Modal, TouchableWithoutFeedback, Animated, Dimensions, Easing, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useDispatch, useSelector } from 'react-redux';
import { getAllEntitiesRequest, deleteEntityRequest, clearAllEntityError, resetAllEntity } from '../../store/slices/entity/allEntity';

const { width } = Dimensions.get('window');

const AllEntity = (props) => {
    const dispatch = useDispatch();
    const { entities, isLoading, error } = useSelector((state) => state.allEntity);

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedEntity, setSelectedEntity] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const slideAnim = useRef(new Animated.Value(width)).current;

    // Fetch entities on mount
    useEffect(() => {
        dispatch(getAllEntitiesRequest());
    }, []);

    // Handle error
    useEffect(() => {
        if (error) {
            Alert.alert('Error', error, [
                {
                    text: 'OK',
                    onPress: () => dispatch(clearAllEntityError()),
                },
            ]);
        }
    }, [error]);

    // Refresh handler
    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getAllEntitiesRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Delete handler
    const handleDelete = (entityId) => {
        if (!entityId) {
            Alert.alert('Error', 'Invalid entity ID');
            return;
        }
        
        Alert.alert(
            'Delete Entity',
            'Are you sure you want to delete this entity?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        dispatch(deleteEntityRequest(entityId));
                        closeModal();
                    },
                },
            ]
        );
    };

    const openModal = (entity) => {
        setSelectedEntity(entity);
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
            setSelectedEntity(null);
        });
    };

    const DetailItem = ({ label, value, fullWidth = false }) => (
        <View style={{ marginBottom: 18, width: fullWidth ? '100%' : '48%' }}>
            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 6, opacity: 0.7 }}>{label}</Text>
            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{value}</Text>
        </View>
    );

    // Icon mapping based on register type
    const getEntityIcon = (registerType) => {
        switch (registerType?.toLowerCase()) {
            case 'trader':
                return { icon: 'briefcase', color: '#FFF7E6', iconColor: '#FFB020' };
            case 'broker':
                return { icon: 'save', color: '#E6F2F7', iconColor: '#5388D8' };
            case 'both trader and broker':
                return { icon: 'users', color: '#F3E5F5', iconColor: '#9C27B0' };
            default:
                return { icon: 'clipboard', color: '#E0F5F1', iconColor: '#00BA88' };
        }
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB');
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'All Entities'}
            />
            {isLoading && entities.length === 0 ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Loading entities...</Text>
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
                        {entities.length === 0 ? (
                            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60 }}>
                                <Feather name="inbox" size={60} color={COLORS.text} style={{ opacity: 0.3, marginBottom: 15 }} />
                                <Text style={{ ...FONTS.h6, color: COLORS.text, opacity: 0.6 }}>No entities found</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.text, opacity: 0.5, marginTop: 5 }}>Add your first entity to get started</Text>
                            </View>
                        ) : (
                            entities.map((data, index) => {
                                const iconData = getEntityIcon(data.register_type);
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
                                            <Text style={{ ...FONTS.h6, marginBottom: 2 }}>{data.entity_name}</Text>
                                            <Text style={{ ...FONTS.font, fontSize: 13, color: COLORS.text }}>{data.entity_type}</Text>
                                        </View>

                                        <View style={{ alignItems: 'flex-end' }}>
                                            <Text style={{ ...FONTS.font, fontSize: 13, color: COLORS.text, textAlign: 'right' }}>
                                                {data.gst_number}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                );
                            })
                        )}
                    </View>
                </ScrollView>
            )}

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
                        {selectedEntity && (
                            <View>
                                {/* Modal Header */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                        <View
                                            style={{
                                                height: 54,
                                                width: 54,
                                                borderRadius: 16,
                                                backgroundColor: getEntityIcon(selectedEntity.register_type).color,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 15,
                                            }}
                                        >
                                            <Feather name={getEntityIcon(selectedEntity.register_type).icon} size={26} color={getEntityIcon(selectedEntity.register_type).iconColor} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18 }}>{selectedEntity.entity_name}</Text>
                                            <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600', marginTop: 2 }}>
                                                {selectedEntity.entity_type}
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
                                    <DetailItem label="GST Number" value={selectedEntity.gst_number || '-'} />
                                    <DetailItem label="PAN Number" value={selectedEntity.pan_number || '-'} />
                                    <DetailItem label="Register Type" value={selectedEntity.register_type || '-'} />
                                    <DetailItem label="Entity Type" value={selectedEntity.entity_type || '-'} />
                                    <DetailItem label="Email" value={selectedEntity.email_id && selectedEntity.email_id.length > 20 ? selectedEntity.email_id.substring(0, 18) + '...' : selectedEntity.email_id || '-'} />
                                    <DetailItem label="Created At" value={formatDate(selectedEntity.createdAt)} />
                                    <DetailItem fullWidth label="Address" value={selectedEntity.address || '-'} />
                                </View>

                                {/* Actions */}
                                <View style={{ flexDirection: 'row', gap: 15, marginTop: 10 }}>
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
                                        onPress={() => {
                                            closeModal();
                                            props.navigation.navigate('EditEntity', { entity: selectedEntity });
                                        }}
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
                                        onPress={() => handleDelete(selectedEntity.id)}
                                    >
                                        <Feather name="trash-2" size={18} color="#ef4444" />
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: '#ef4444', fontSize: 15 }}>Delete</Text>
                                    </TouchableOpacity>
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

export default AllEntity;
