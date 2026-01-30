import React, { useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const InvoiceData = [
    {
        id: 'INV-2025-001',
        type: 'Proforma Invoice',
        amount: '₹2,20,000',
        date: '10/12/2025',
        dueDate: '20/12/2025',
        status: 'Unpaid',
        seller: 'Alpha Traders',
        buyer: 'Beta Solutions',
    },
    {
        id: 'INV-2025-002',
        type: 'Tax Invoice',
        amount: '₹55,000',
        date: '11/12/2025',
        dueDate: '21/12/2025',
        status: 'Paid',
        seller: 'Gamma Pvt Ltd',
        buyer: 'Delta Enterprises',
    },
    {
        id: 'INV-2025-003',
        type: 'Commercial Invoice',
        amount: '₹20,500',
        date: '12/12/2025',
        dueDate: '22/12/2025',
        status: 'Overdue',
        seller: 'Farmers Co-op',
        buyer: 'Global Foods',
    },
];

const AllInvoice = () => {
    const navigation = useNavigation();
    const [searchText, setSearchText] = useState('');

    const filteredData = InvoiceData.filter(item =>
        item.id.toLowerCase().includes(searchText.toLowerCase()) ||
        item.type.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'All Invoices'}
                rightActions={
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate('SendNewInvoice')}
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
                            placeholder="Search by Invoice ID or Type..."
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
                                        backgroundColor: data.status === 'Paid' ? '#E6F7ED' : data.status === 'Unpaid' ? '#FFF7E6' : '#FEECEC'
                                    }}>
                                        <Text style={{ ...FONTS.fontXs, fontWeight: 'bold', color: data.status === 'Paid' ? COLORS.success : data.status === 'Unpaid' ? '#FFB020' : COLORS.danger }}>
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
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Invoice Type</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{data.type}</Text>
                                    </View>
                                    <View>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Amount</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{data.amount}</Text>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Due Date</Text>
                                        <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{data.dueDate}</Text>
                                    </View>
                                </View>

                                {/* Actions */}
                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    <TouchableOpacity
                                        onPress={() => navigation.navigate('InvoiceDetails', { invoiceId: data.id })}
                                        style={{ flex: 1, backgroundColor: COLORS.input, paddingVertical: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 }}
                                    >
                                        <Feather name="eye" size={16} color={COLORS.text} />
                                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.text }}>View</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() => navigation.navigate('AmendAnInvoice')}
                                        style={{ flex: 1, backgroundColor: COLORS.secondary, paddingVertical: 8, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 }}
                                    >
                                        <Feather name="edit" size={16} color={COLORS.white} />
                                        <Text style={{ ...FONTS.fontSm, fontWeight: '600', color: COLORS.white }}>Amend</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() => navigation.navigate('CancelAnInvoice')}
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

export default AllInvoice;
