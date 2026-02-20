
import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, TextInput, Modal, Animated, Dimensions, Easing, Alert, ActivityIndicator, TouchableWithoutFeedback } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { getAllPartiesRequest, deletePartyRequest, resetDeleteParty } from '../../store/slices/party/allParty';

const { width, height } = Dimensions.get('window');

const PartyCard = ({ data, openModal }) => (
    <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => openModal(data)}
        style={{
            backgroundColor: COLORS.white,
            borderRadius: SIZES.radius,
            padding: 15,
            marginBottom: 15,
            shadowColor: "rgba(0,0,0,0.5)",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 5,
            elevation: 5,
            borderWidth: 1,
            borderColor: COLORS.borderColor,
        }}
    >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{
                    height: 45,
                    width: 45,
                    borderRadius: 12,
                    backgroundColor: COLORS.primaryLight,
                    alignItems: 'center',
                    justifyContent: 'center',
                }}>
                    <Feather name="users" size={22} color={COLORS.primary} />
                </View>
                <View>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 2 }}>{data.party_name || data.name}</Text>
                    <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Created: {data.createdAt || new Date(data.created_at).toLocaleDateString()}</Text>
                </View>
            </View>
            <View style={{
                backgroundColor: data.status === 'Active' || data.status === 'active' ? '#E6F7ED' : data.status === 'Pending' || data.status === 'pending' ? '#FFF7E6' : '#FEECEC',
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 20,
            }}>
                <Text style={{ ...FONTS.fontXs, fontWeight: 'bold', color: data.status === 'Active' || data.status === 'active' ? '#28A745' : data.status === 'Pending' || data.status === 'pending' ? '#FFB020' : '#DC3545' }}>
                    {(data.status || 'active').toUpperCase()}
                </Text>
            </View>
        </View>

        <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginVertical: 10 }} />

        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            <View style={{ width: '50%', marginBottom: 10 }}>
                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 2 }}>PAN Number</Text>
                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{data.pan_number || data.pan || 'N/A'}</Text>
            </View>
            <View style={{ width: '50%', marginBottom: 10 }}>
                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 2 }}>GST Number</Text>
                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{data.gst_number || data.gstin || 'N/A'}</Text>
            </View>
            <View style={{ width: '100%' }}>
                <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 2 }}>Mobile Number</Text>
                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{data.mobile || 'N/A'}</Text>
            </View>
        </View>
    </TouchableOpacity>
);

const AllParty = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();

    // Redux state
    const { parties = [], isLoading, error, isDeleting, deleteSuccess, deleteError } = useSelector(state => state.allParty);

    const [searchText, setSearchText] = useState('');
    const [filteredData, setFilteredData] = useState([]);
    const [activeTab, setActiveTab] = useState('Active Party');

    // Modal State
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedParty, setSelectedParty] = useState(null);
    const slideAnim = useRef(new Animated.Value(width)).current;

    const DetailItem = ({ label, value, fullWidth = false }) => (
        <View style={{ marginBottom: 18, width: fullWidth ? '100%' : '48%' }}>
            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 6, opacity: 0.7 }}>{label}</Text>
            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{value}</Text>
        </View>
    );

    const tabs = ["Active Party", "Pending Party", "Pending Incoming Party", "All"];

    // Fetch parties on mount
    useEffect(() => {
        dispatch(getAllPartiesRequest());
    }, [dispatch]);

    // Handle delete success
    useEffect(() => {
        if (deleteSuccess) {
            Alert.alert('Success', 'Party deleted successfully!');
            dispatch(resetDeleteParty());
            closeModal();
        }
    }, [deleteSuccess, dispatch]);

    // Handle errors
    useEffect(() => {
        if (deleteError) {
            Alert.alert('Error', deleteError);
            dispatch(resetDeleteParty());
        }
        if (error) {
            Alert.alert('Error', error);
        }
    }, [deleteError, error, dispatch]);

    const [isFiltering, setIsFiltering] = useState(false);

    useEffect(() => {
        setIsFiltering(true);
        const timer = setTimeout(() => {
            let data = [...parties];

            // Filter by Tab
            if (activeTab === "Active Party") data = data.filter(d => (d.status || 'active').toLowerCase() === 'active');
            else if (activeTab === "Pending Party") data = data.filter(d => (d.status || '').toLowerCase() === 'pending');
            else if (activeTab === "Pending Incoming Party") data = []; // Mock empty

            // Filter by Search
            if (searchText) {
                data = data.filter(item => {
                    const query = searchText.toLowerCase();
                    const name = (item.party_name || item.name || '').toLowerCase();
                    const pan = (item.pan_number || item.pan || '').toLowerCase();
                    const gst = (item.gst_number || item.gstin || '').toLowerCase();
                    const mobile = (item.mobile || '').toLowerCase();

                    return name.includes(query) || pan.includes(query) || gst.includes(query) || mobile.includes(query);
                });
            }

            setFilteredData(data);
            setIsFiltering(false);
        }, 1000); // 1 second delay for "loading" effect

        return () => clearTimeout(timer);
    }, [searchText, activeTab, parties]);

    const handleDeleteParty = () => {
        if (!selectedParty) return;

        Alert.alert(
            'Confirm Delete',
            `Are you sure you want to delete ${selectedParty.party_name || selectedParty.name}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        dispatch(deletePartyRequest(selectedParty.id));
                    },
                },
            ]
        );
    };

    const openModal = (party) => {
        setSelectedParty(party);
        setModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.ease,
        }).start();
    };

    const closeModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.ease,
        }).start(() => {
            setModalVisible(false);
            setSelectedParty(null);
        });
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Parties List'}
                rightActions={
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate('AddParty')}
                        style={{
                            paddingHorizontal: 16,
                            paddingVertical: 6,
                            borderRadius: 6,
                            backgroundColor: COLORS.primary,
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                        }}
                    >
                        <Feather name="plus" size={16} color={COLORS.white} />
                        <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.white, fontSize: 13, top: -1 }}>Add Party</Text>
                    </TouchableOpacity>
                }
            />
            <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
                <View style={GlobalStyleSheet.container}>

                    {/* Tabs */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 15 }}>
                        <View style={{ flexDirection: 'row', gap: 15 }}>
                            {tabs.map((tab, index) => (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => setActiveTab(tab)}
                                    style={{
                                        paddingVertical: 8,
                                        paddingHorizontal: 16,
                                        borderRadius: 20,
                                        backgroundColor: activeTab === tab ? COLORS.primary : COLORS.white,
                                        borderWidth: 1,
                                        borderColor: activeTab === tab ? COLORS.primary : COLORS.borderColor,
                                    }}
                                >
                                    <Text style={{ ...FONTS.font, color: activeTab === tab ? COLORS.white : COLORS.text, fontWeight: activeTab === tab ? '600' : '400' }}>{tab}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>

                    {/* Search Box */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                        <View style={{
                            flex: 1,
                            backgroundColor: COLORS.white,
                            borderRadius: SIZES.radius,
                            paddingHorizontal: 15,
                            height: 48,
                            flexDirection: 'row',
                            alignItems: 'center',
                            borderWidth: 1,
                            borderColor: COLORS.borderColor,
                            shadowColor: "rgba(0,0,0,0.5)",
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.1,
                            shadowRadius: 4,
                            elevation: 2,
                        }}>
                            <Feather name="search" size={20} color={COLORS.text} />
                            <TextInput
                                style={{ ...FONTS.font, color: COLORS.title, flex: 1, marginLeft: 10, height: '100%' }}
                                placeholder="Search by name, PAN, GST..."
                                placeholderTextColor={COLORS.text}
                                value={searchText}
                                onChangeText={setSearchText}
                            />
                            {searchText.length > 0 && (
                                <TouchableOpacity onPress={() => setSearchText('')}>
                                    <Feather name="x" size={18} color={COLORS.textLight} />
                                </TouchableOpacity>
                            )}
                        </View>
                        <TouchableOpacity
                            style={{
                                height: 48,
                                width: 48,
                                backgroundColor: COLORS.primary,
                                borderRadius: SIZES.radius,
                                justifyContent: 'center',
                                alignItems: 'center',
                                shadowColor: COLORS.primary,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.3,
                                shadowRadius: 5,
                                elevation: 5,
                            }}
                        >
                            <Feather name="search" size={22} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>

                    {/* Card List */}
                    {isLoading || isFiltering ? (
                        <View style={{ padding: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Loading...</Text>
                        </View>
                    ) : filteredData.length > 0 ? (
                        filteredData.map((item, index) => (
                            <PartyCard key={item.id} data={item} openModal={openModal} />
                        ))
                    ) : (
                        <View style={{ padding: 40, alignItems: 'center' }}>
                            <Feather name="search" size={40} color={COLORS.borderColor} style={{ marginBottom: 10 }} />
                            <Text style={{ ...FONTS.h6, color: COLORS.text, marginBottom: 5 }}>
                                {searchText ? "No entity found with this name" : "No parties found"}
                            </Text>
                            {searchText && (
                                <Text style={{ ...FONTS.font, color: COLORS.textLight, textAlign: 'center' }}>
                                    Try checking the spelling or use a different keyword.
                                </Text>
                            )}
                        </View>
                    )}

                </View>
            </ScrollView>

            {/* Centered Modal */}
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
                        {selectedParty && (
                            <View>
                                {/* Modal Header */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                        <View
                                            style={{
                                                height: 54,
                                                width: 54,
                                                borderRadius: 16,
                                                backgroundColor: COLORS.primaryLight,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 15,
                                            }}
                                        >
                                            <Feather name="users" size={26} color={COLORS.primary} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18 }}>{selectedParty.party_name || selectedParty.name}</Text>
                                            <View style={{
                                                backgroundColor: selectedParty.status === 'Active' || selectedParty.status === 'active' ? '#E6F7ED' : selectedParty.status === 'Pending' || selectedParty.status === 'pending' ? '#FFF7E6' : '#FEECEC',
                                                paddingHorizontal: 8,
                                                paddingVertical: 2,
                                                borderRadius: 6,
                                                alignSelf: 'flex-start',
                                                marginTop: 4
                                            }}>
                                                <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: selectedParty.status === 'Active' || selectedParty.status === 'active' ? '#28A745' : selectedParty.status === 'Pending' || selectedParty.status === 'pending' ? '#FFB020' : '#DC3545' }}>
                                                    {(selectedParty.status || 'Active').toUpperCase()}
                                                </Text>
                                            </View>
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
                                    <DetailItem label="PAN Number" value={selectedParty.pan_number || selectedParty.pan || 'N/A'} />
                                    <DetailItem label="GST Number" value={selectedParty.gst_number || selectedParty.gstin || 'N/A'} />
                                    <DetailItem label="Mobile" value={selectedParty.mobile || 'N/A'} />
                                    <DetailItem label="Created At" value={selectedParty.createdAt || new Date(selectedParty.created_at).toLocaleDateString()} />
                                    {/* Add more fields if available in selectedParty object */}
                                </View>

                                {/* Actions */}
                                <View style={{ flexDirection: 'row', gap: 15, marginTop: 10 }}>
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        style={{
                                            flex: 1,
                                            backgroundColor: '#FF9500',
                                            borderRadius: 14,
                                            paddingVertical: 14,
                                            alignItems: 'center',
                                            flexDirection: 'row',
                                            justifyContent: 'center',
                                            gap: 8,
                                            shadowColor: '#FF9500',
                                            shadowOffset: { width: 0, height: 4 },
                                            shadowOpacity: 0.3,
                                            shadowRadius: 5,
                                            elevation: 5,
                                        }}
                                        onPress={() => {
                                            closeModal();
                                            navigation.navigate('AddParty', { selectedParty: selectedParty });
                                        }}
                                    >
                                        <Feather name="edit-2" size={18} color={COLORS.white} />
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Change Status</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        disabled={isDeleting}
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
                                        onPress={handleDeleteParty}
                                    >
                                        {isDeleting ? (
                                            <ActivityIndicator size="small" color="#ef4444" />
                                        ) : (
                                            <>
                                                <Feather name="trash-2" size={18} color="#ef4444" />
                                                <Text style={{ ...FONTS.font, fontWeight: '700', color: '#ef4444', fontSize: 15 }}>Delete</Text>
                                            </>
                                        )}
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

export default AllParty;
