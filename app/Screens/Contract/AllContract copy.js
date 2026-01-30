import React, { useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const ContractData = [
    {
        id: 'CON-2025-001',
        date: '10/12/2025',
        seller: 'Alpha Traders',
        buyer: 'Beta Solutions',
        commodity: 'Wheat',
        quantity: '100 MT',
        price: '₹22,000/MT',
        status: 'Active'
    },
    {
        id: 'CON-2025-002',
        date: '11/12/2025',
        seller: 'Gamma Pvt Ltd',
        buyer: 'Delta Enterprises',
        commodity: 'Rice (Basmati)',
        quantity: '50 MT',
        price: '₹55,000/MT',
        status: 'Pending'
    },
    {
        id: 'CON-2025-003',
        date: '12/12/2025',
        seller: 'Farmers Co-op',
        buyer: 'Global Foods',
        commodity: 'Corn',
        quantity: '500 MT',
        price: '₹20,500/MT',
        status: 'Cancelled'
    },
];

const AllContract = () => {
    const navigation = useNavigation();
    const [searchText, setSearchText] = useState('');

    const filteredData = ContractData.filter(item =>
        item.id.toLowerCase().includes(searchText.toLowerCase()) ||
        item.commodity.toLowerCase().includes(searchText.toLowerCase())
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
            <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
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

                    {filteredData.map((data, index) => {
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
                                        <Text style={{ ...FONTS.h6, color: COLORS.primary }}>{data.id}</Text>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>{data.date}</Text>
                                    </View>
                                    <View style={{
                                        paddingHorizontal: 10, paddingVertical: 4, borderRadius: 15,
                                        backgroundColor: data.status === 'Active' ? '#E6F7ED' : data.status === 'Pending' ? '#FFF7E6' : '#FEECEC'
                                    }}>
                                        <Text style={{ ...FONTS.fontXs, fontWeight: 'bold', color: data.status === 'Active' ? COLORS.success : data.status === 'Pending' ? '#FFB020' : COLORS.danger }}>
                                            {data.status.toUpperCase()}
                                        </Text>
                                    </View>
                                </View>

                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Seller</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }} numberOfLines={1}>{data.seller}</Text>
                                    </View>
                                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Buyer</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }} numberOfLines={1}>{data.buyer}</Text>
                                    </View>
                                </View>

                                <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginVertical: 8 }} />

                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
                                    <View>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Commodity</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{data.commodity}</Text>
                                    </View>
                                    <View>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Quantity</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{data.quantity}</Text>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Price</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{data.price}</Text>
                                    </View>
                                </View>

                                {/* Actions */}
                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    <TouchableOpacity
                                        onPress={() => navigation.navigate('ContractDetails', { contractId: data.id })}
                                        style={{ flex: 1, backgroundColor: COLORS.input, paddingVertical: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 }}
                                    >
                                        <Feather name="eye" size={16} color={COLORS.text} />
                                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.text }}>View</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() => navigation.navigate('AmendContract')}
                                        style={{ flex: 1, backgroundColor: COLORS.secondary, paddingVertical: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 }}
                                    >
                                        <Feather name="edit" size={16} color={COLORS.white} />
                                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.white }}>Amend</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() => navigation.navigate('CancelContract')}
                                        style={{ flex: 1, backgroundColor: '#fee2e2', paddingVertical: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 }}
                                    >
                                        <Feather name="x-circle" size={16} color={COLORS.danger} />
                                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.danger }}>Cancel</Text>
                                    </TouchableOpacity>
                                </View>

                            </View>
                        )
                    })}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({});

export default AllContract;
