import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getAllContractsRequest, cancelContractRequest, resetCancelContract } from '../../store/slices/contract/allContract/allContractSlice';

const AllContract = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const [searchText, setSearchText] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    // Redux state
    const { contracts, isLoading, error, isCancelling, cancelSuccess, cancelError } = useSelector(state => state.allContract);

    // Fetch contracts on mount
    useEffect(() => {
        dispatch(getAllContractsRequest());
    }, [dispatch]);

    // Handle cancel success/error
    useEffect(() => {
        if (cancelSuccess) {
            Alert.alert('Success', 'Contract cancelled successfully', [
                {
                    text: 'OK',
                    onPress: () => {
                        dispatch(resetCancelContract());
                        dispatch(getAllContractsRequest()); // Refresh list
                    }
                }
            ]);
        }

        if (cancelError) {
            Alert.alert('Error', cancelError);
            dispatch(resetCancelContract());
        }
    }, [cancelSuccess, cancelError, dispatch]);

    // Refresh handler
    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getAllContractsRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    // Handle cancel contract
    const handleCancelContract = (contractId) => {
        Alert.alert(
            'Cancel Contract',
            'Are you sure you want to cancel this contract?',
            [
                { text: 'No', style: 'cancel' },
                {
                    text: 'Yes',
                    onPress: () => dispatch(cancelContractRequest(contractId)),
                    style: 'destructive'
                }
            ]
        );
    };

    const filteredData = contracts.filter(item =>
        (item.contract_number || item.id || '').toLowerCase().includes(searchText.toLowerCase()) ||
        (item.commodity_name || '').toLowerCase().includes(searchText.toLowerCase()) ||
        (item.seller_name || '').toLowerCase().includes(searchText.toLowerCase()) ||
        (item.buyer_name || '').toLowerCase().includes(searchText.toLowerCase())
    );

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'All Contracts'}
                rightActions={
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate('CreateNewContract')}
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
                        <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.white, fontSize: 13, top: -1 }}>Create New</Text>
                    </TouchableOpacity>
                }
            />
            <ScrollView
                contentContainerStyle={{ paddingBottom: 20 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            >
                <View style={GlobalStyleSheet.container}>

                    {/* Search Bar */}
                    <View style={{ marginBottom: 15, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, paddingHorizontal: 15, borderRadius: SIZES.radius, height: 48, ...GlobalStyleSheet.shadow }}>
                        <Feather name="search" size={20} color={COLORS.text} />
                        <TextInput
                            style={{ ...FONTS.font, flex: 1, marginLeft: 10, color: COLORS.title }}
                            placeholder="Search by Contract ID or Commodity..."
                            placeholderTextColor={COLORS.text}
                            value={searchText}
                            onChangeText={setSearchText}
                        />
                    </View>

                    {/* Loading State */}
                    {isLoading && !refreshing && (
                        <View style={{ padding: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Loading contracts...</Text>
                        </View>
                    )}

                    {/* Error State */}
                    {error && !isLoading && (
                        <View style={{ padding: 30, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 12, marginVertical: 20 }}>
                            <Feather name="alert-circle" size={48} color={COLORS.danger} />
                            <Text style={{ ...FONTS.h6, color: COLORS.danger, marginTop: 15 }}>Error Loading Contracts</Text>
                            <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 8 }}>{error}</Text>
                            <TouchableOpacity
                                onPress={() => dispatch(getAllContractsRequest())}
                                style={{ marginTop: 20, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: COLORS.primary, borderRadius: 8 }}
                            >
                                <Text style={{ ...FONTS.font, color: COLORS.white, fontWeight: '600' }}>Retry</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Empty State */}
                    {!isLoading && !error && filteredData.length === 0 && (
                        <View style={{ padding: 30, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 12, marginVertical: 20 }}>
                            <Feather name="file-text" size={48} color={COLORS.text} />
                            <Text style={{ ...FONTS.h6, color: COLORS.title, marginTop: 15 }}>No Contracts Found</Text>
                            <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 8 }}>
                                {searchText ? 'Try adjusting your search criteria' : 'Create your first contract to get started'}
                            </Text>
                            {!searchText && (
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('CreateNewContract')}
                                    style={{ marginTop: 20, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: COLORS.primary, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}
                                >
                                    <Feather name="plus" size={16} color={COLORS.white} />
                                    <Text style={{ ...FONTS.font, color: COLORS.white, fontWeight: '600' }}>Create Contract</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}

                    {/* Contracts List */}
                    {!isLoading && !error && filteredData.map((data, index) => {
                        const contractId = data.contract_number || data.id;
                        const contractDate = data.created_at ? new Date(data.created_at).toLocaleDateString() : 'N/A';
                        const sellerName = data.seller_name || 'N/A';
                        const buyerName = data.buyer_name || 'N/A';
                        const commodityName = data.commodity_name || 'N/A';
                        const quantity = data.quantity ? `${data.quantity} ${data.quantity_unit || ''}` : 'N/A';
                        const price = data.price ? `₹${data.price}/${data.price_unit || 'MT'}` : 'N/A';
                        const status = data.status || 'Active';

                        return (
                            <View
                                key={index}
                                style={{
                                    ...GlobalStyleSheet.card,
                                    padding: 15,
                                    marginBottom: 10,
                                    ...GlobalStyleSheet.shadow,
                                    borderRadius: 12,
                                }}
                            >
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                                    <View>
                                        <Text style={{ ...FONTS.h6, color: COLORS.primary }}>{contractId}</Text>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>{contractDate}</Text>
                                    </View>
                                    <View style={{
                                        paddingHorizontal: 12, paddingVertical: 5, borderRadius: 6,
                                        borderWidth: 1,
                                        backgroundColor: (status.toLowerCase() === 'active') ? '#dcfce7' :
                                            (status.toLowerCase() === 'cancelled') ? '#fee2e2' :
                                                (status.toLowerCase() === 'pending') ? '#FFF7E6' : '#f3f4f6',
                                        borderColor: (status.toLowerCase() === 'active') ? '#bbf7d0' :
                                            (status.toLowerCase() === 'cancelled') ? '#fecaca' :
                                                (status.toLowerCase() === 'pending') ? '#FFEDB8' : '#e5e7eb'
                                    }}>
                                        <Text style={{
                                            ...FONTS.fontXs,
                                            fontWeight: '700',
                                            textTransform: 'uppercase',
                                            color: (status.toLowerCase() === 'active') ? '#166534' :
                                                (status.toLowerCase() === 'cancelled') ? '#991b1b' :
                                                    (status.toLowerCase() === 'pending') ? '#FFB020' : '#374151',
                                        }}>
                                            {status}
                                        </Text>
                                    </View>
                                </View>

                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Seller</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }} numberOfLines={1}>{sellerName}</Text>
                                    </View>
                                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Buyer</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }} numberOfLines={1}>{buyerName}</Text>
                                    </View>
                                </View>

                                <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginVertical: 8 }} />

                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
                                    <View>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Commodity</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{commodityName}</Text>
                                    </View>
                                    <View>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Quantity</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{quantity}</Text>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Price</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{price}</Text>
                                    </View>
                                </View>

                                {/* Actions */}
                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    <TouchableOpacity
                                        onPress={() => navigation.navigate('ContractDetails', { contractId: data.id || data.contract_id })}
                                        style={{ flex: 1, backgroundColor: COLORS.input, paddingVertical: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 }}
                                    >
                                        <Feather name="eye" size={16} color={COLORS.text} />
                                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.text }}>View</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() => navigation.navigate('AmendContract', { contractId: data.id || data.contract_id })}
                                        style={{ flex: 1, backgroundColor: COLORS.secondary, paddingVertical: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 }}
                                        disabled={status === 'Cancelled'}
                                    >
                                        <Feather name="edit" size={16} color={COLORS.white} />
                                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.white }}>Amend</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() => handleCancelContract(data.id || data.contract_id)}
                                        style={{ flex: 1, backgroundColor: '#fee2e2', paddingVertical: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 }}
                                        disabled={status === 'Cancelled' || isCancelling}
                                    >
                                        {isCancelling ? (
                                            <ActivityIndicator size="small" color={COLORS.danger} />
                                        ) : (
                                            <>
                                                <Feather name="x-circle" size={16} color={COLORS.danger} />
                                                <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.danger }}>Cancel</Text>
                                            </>
                                        )}
                                    </TouchableOpacity>
                                </View>

                            </View>
                        );
                    })}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({});

export default AllContract;
