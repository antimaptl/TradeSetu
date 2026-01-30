import React, { useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, Image } from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';

const ContractDetails = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { contractId } = route.params || {};
    const [activeTab, setActiveTab] = useState('Overview');

    // Mock Data (In a real app, fetch based on contractId)
    const contractData = {
        id: contractId || 'TSCONT202506',
        createdDate: '17/12/2025',
        status: 'Active',
        basicInfo: {
            contractNumber: 'TSCONT202506',
            brokerFor: 'Both',
            transportation: 'Truck',
            incoterm: 'FOR',
            entity: 'HCL_ENTITY_01'
        },
        parties: {
            seller: {
                name: 'TCS_ENTITY_01',
                rep: 'TCSUSER1',
                broker: 'HCL_ENTITY_01',
                brokerRep: 'HCL ADMIN'
            },
            buyer: {
                name: 'TCS_ENTITY_02',
                rep: 'TCSUSER1',
                broker: 'HCL_ENTITY_01',
                brokerRep: 'HCL ADMIN'
            }
        },
        commodities: [
            {
                name: 'Aloe Vera',
                subcategory: 'Green',
                variety: 'A1',
                price: '₹ 100.00 per Kilo Gram',
                quantity: '100.00 Quintal',
                tolerance: '5%',
                qualityType: 'QualityAndRebateScheduleList',
                image: 'https://www.shutterstock.com/image-photo/aloe-vera-plant-that-looks-600nw-2684084049.jpg',
                rebateDetails: [
                    { description: 'ABC', limit: 'A', schedule: 'C' },
                    { description: 'XYZ', limit: 'Y', schedule: 'Z' }
                ]
            },
            {
                name: 'Capsicum',
                subcategory: 'Green',
                variety: 'american',
                price: '₹ 250.00 per Quintal',
                quantity: '50.00 Metric Ton',
                tolerance: '2%',
                qualityType: 'manual',
                image: 'https://t4.ftcdn.net/jpg/02/87/25/37/360_F_287253716_I1seSRet5pt8YGBRRcTbPPV1WesM00n9.jpg',
                file: 'laravel_PHP.docx'
            }
        ],
        delivery: {
            origin: 'Ola',
            destination: 'Quintal',
            deliveryBasis: 'Unloading',
            period: '2025-12-17T00:00:00.000Z to 2025-12-25T00:00:00.000Z',
            finalQuantity: 'Destination'
        },
        payment: {
            term: 'Payment urgent basis',
            freeTime: '10 Days',
            demurrage: '33.00 Hours'
        },
        otherTerms: 'NA'
    };

    const StatusBadge = ({ status }) => {
        let color = COLORS.success;
        let bg = '#E6F7ED';
        if (status === 'Pending') { color = '#FFB020'; bg = '#FFF7E6'; }
        if (status === 'Cancelled') { color = COLORS.danger; bg = '#FEECEC'; }

        return (
            <View style={{ backgroundColor: bg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 }}>
                <Text style={{ ...FONTS.fontXs, fontWeight: 'bold', color: color, textTransform: 'uppercase' }}>
                    <Feather name={status === 'Active' ? 'check-circle' : 'clock'} size={10} /> {status}
                </Text>
            </View>
        );
    };

    const SectionHeader = ({ icon, title, count }) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15, marginTop: 5 }}>
            <Feather name={icon} size={18} color={COLORS.primary} style={{ marginRight: 8 }} />
            <Text style={{ ...FONTS.h6, color: COLORS.primary }}>{title} {count ? `(${count})` : ''}</Text>
        </View>
    );

    const InfoRow = ({ label, value, icon, fullWidth }) => (
        <View style={{ marginBottom: 15, width: fullWidth ? '100%' : '48%' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                {icon && <Feather name={icon} size={12} color={COLORS.text} style={{ marginRight: 5 }} />}
                <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>{label}</Text>
            </View>
            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.title }}>{value || '-'}</Text>
        </View>
    );

    const tabs = [
        { name: 'Overview', icon: 'grid' },
        { name: 'Parties', icon: 'users' },
        { name: 'Delivery', icon: 'truck' },
        { name: 'Payment', icon: 'credit-card' },
        { name: 'Commodity', icon: 'box' },
    ];

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header titleLeft leftIcon={'back'} title={'Contract Details'} />

            {/* Tabs */}
            <View style={{ paddingVertical: 10, backgroundColor: COLORS.white }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15, gap: 10 }}>
                    {tabs.map((tab, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={() => setActiveTab(tab.name)}
                            style={[
                                styles.tabItem,
                                activeTab === tab.name && styles.tabItemActive
                            ]}
                        >
                            <Feather name={tab.icon} size={16} color={activeTab === tab.name ? COLORS.white : COLORS.text} style={{ marginRight: 6 }} />
                            <Text style={{
                                ...FONTS.font,
                                fontWeight: '600',
                                color: activeTab === tab.name ? COLORS.white : COLORS.text
                            }}>{tab.name}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 100, padding: 15 }}>

                {/* Top Summary Card - Always Visible */}
                <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: COLORS.primary }]}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <View>
                            <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 4 }}>{contractData.id}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Feather name="calendar" size={12} color={COLORS.text} style={{ marginRight: 5 }} />
                                <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>Created: {contractData.createdDate}</Text>
                            </View>
                        </View>
                        <StatusBadge status={contractData.status} />
                    </View>
                </View>

                {/* Basic Information */}
                {(activeTab === 'Overview') && (
                    <View style={styles.card}>
                        <SectionHeader icon="info" title="Basic Information" />
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                            <InfoRow label="Contract Number" value={contractData.basicInfo.contractNumber} icon="file-text" />
                            <InfoRow label="Broker For" value={contractData.basicInfo.brokerFor} icon="users" />
                            <InfoRow label="Transportation" value={contractData.basicInfo.transportation} icon="truck" />
                            <InfoRow label="Incoterm" value={contractData.basicInfo.incoterm} icon="file" />
                            <InfoRow label="Entity" value={contractData.basicInfo.entity} icon="briefcase" fullWidth />
                        </View>
                    </View>
                )}

                {/* Parties Information */}
                {(activeTab === 'Overview' || activeTab === 'Parties') && (
                    <View style={styles.card}>
                        <SectionHeader icon="users" title="Parties Information" />

                        {/* Seller Section */}
                        <View style={{ backgroundColor: '#F0F9FF', padding: 12, borderRadius: 8, marginBottom: 15 }}>
                            <Text style={{ ...FONTS.font, fontWeight: '700', color: '#0070BA', marginBottom: 10 }}>Seller Details</Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Seller Name" value={contractData.parties.seller.name} fullWidth />
                                <InfoRow label="Representative" value={contractData.parties.seller.rep} />
                                <InfoRow label="Broker" value={contractData.parties.seller.broker} />
                                <InfoRow label="Broker Rep" value={contractData.parties.seller.brokerRep} fullWidth />
                            </View>
                        </View>

                        {/* Buyer Section */}
                        <View style={{ backgroundColor: '#F0F9FF', padding: 12, borderRadius: 8 }}>
                            <Text style={{ ...FONTS.font, fontWeight: '700', color: '#0070BA', marginBottom: 10 }}>Buyer Details</Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Buyer Name" value={contractData.parties.buyer.name} fullWidth />
                                <InfoRow label="Representative" value={contractData.parties.buyer.rep} />
                                <InfoRow label="Broker" value={contractData.parties.buyer.broker} />
                                <InfoRow label="Broker Rep" value={contractData.parties.buyer.brokerRep} fullWidth />
                            </View>
                        </View>
                    </View>
                )}

                {/* Delivery Information */}
                {(activeTab === 'Overview' || activeTab === 'Delivery') && (
                    <View style={styles.card}>
                        <SectionHeader icon="map-pin" title="Delivery Information" />
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                            <InfoRow label="Origin" value={contractData.delivery.origin} icon="map-pin" />
                            <InfoRow label="Destination" value={contractData.delivery.destination} icon="map-pin" />
                            <InfoRow label="Delivery Basis" value={contractData.delivery.deliveryBasis} icon="truck" />
                            <InfoRow label="Delivery Period" value={contractData.delivery.period} icon="calendar" fullWidth />
                            <InfoRow label="Final Quantity/Quality At" value={contractData.delivery.finalQuantity} icon="check-square" fullWidth />
                        </View>
                    </View>
                )}

                {/* Payment Terms */}
                {(activeTab === 'Overview' || activeTab === 'Payment') && (
                    <View style={styles.card}>
                        <SectionHeader icon="credit-card" title="Payment Terms" />
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                            <InfoRow label="Payment Term" value={contractData.payment.term} fullWidth />
                            <InfoRow label="Free Time" value={contractData.payment.freeTime} icon="clock" />
                            <InfoRow label="Demurrage" value={contractData.payment.demurrage} icon="alert-circle" />
                        </View>
                    </View>
                )}

                {/* Other Terms */}
                {(activeTab === 'Overview') && (
                    <View style={styles.card}>
                        <SectionHeader icon="file-text" title="Other Terms" />
                        <Text style={{ ...FONTS.font, color: COLORS.text }}>{contractData.otherTerms}</Text>
                    </View>
                )}

                {/* Commodity Details */}
                {(activeTab === 'Overview' || activeTab === 'Commodity') && (
                    <View style={{ marginTop: 10 }}>
                        <SectionHeader icon="box" title="Commodity Details" count={contractData.commodities.length} />

                        {contractData.commodities.map((item, index) => (
                            <View key={index} style={[styles.card, { marginTop: 5, borderWidth: 1, borderColor: COLORS.primary }]}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                    <Text style={{ ...FONTS.h6, color: COLORS.title }}>Commodity #{index + 1}</Text>

                                    {/* Image and Name Capsule */}
                                    <View style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        backgroundColor: COLORS.white,
                                        paddingRight: 12,
                                        paddingLeft: 6,
                                        paddingVertical: 4,
                                        borderRadius: 30,
                                        borderWidth: 1,
                                        borderColor: '#eee',
                                        ...GlobalStyleSheet.shadow,
                                        elevation: 2
                                    }}>
                                        {item.image && (
                                            <Image
                                                source={{ uri: item.image }}
                                                style={{ width: 32, height: 32, borderRadius: 16, marginRight: 8, backgroundColor: '#f0f0f0' }}
                                            />
                                        )}
                                        <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.title }}>{item.name}</Text>
                                    </View>
                                </View>

                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                    <InfoRow label="Subcategory" value={item.subcategory} />
                                    <InfoRow label="Variety" value={item.variety} />
                                    <InfoRow label="Price" value={item.price} fullWidth />
                                    <InfoRow label="Quantity" value={item.quantity} />
                                    <InfoRow label="Tolerance" value={item.tolerance} />
                                </View>

                                {/* Rebate/Quality Section */}
                                <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#eee' }}>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 5 }}>Quality/Rebate Type</Text>
                                    <View style={{ backgroundColor: '#555', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, marginBottom: 10 }}>
                                        <Text style={{ ...FONTS.fontXs, color: '#fff' }}>{item.qualityType}</Text>
                                    </View>

                                    {item.rebateDetails ? (
                                        <View style={{ borderWidth: 1, borderColor: '#eee', borderRadius: 6, overflow: 'hidden' }}>
                                            <View style={{ flexDirection: 'row', backgroundColor: '#f9f9f9', padding: 8 }}>
                                                <Text style={{ flex: 1, ...FONTS.fontXs, fontWeight: 'bold' }}>Description</Text>
                                                <Text style={{ flex: 1, ...FONTS.fontXs, fontWeight: 'bold' }}>Limit</Text>
                                                <Text style={{ flex: 1, ...FONTS.fontXs, fontWeight: 'bold' }}>Schedule</Text>
                                            </View>
                                            {item.rebateDetails.map((r, i) => (
                                                <View key={i} style={{ flexDirection: 'row', padding: 8, borderTopWidth: 1, borderTopColor: '#eee' }}>
                                                    <Text style={{ flex: 1, ...FONTS.fontXs }}>{r.description}</Text>
                                                    <Text style={{ flex: 1, ...FONTS.fontXs }}>{r.limit}</Text>
                                                    <Text style={{ flex: 1, ...FONTS.fontXs }}>{r.schedule}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    ) : (
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Feather name="file" size={14} color={COLORS.primary} />
                                            <Text style={{ ...FONTS.font, color: COLORS.primary, marginLeft: 5 }}>{item.file}</Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                        ))}
                    </View>
                )}

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 14,
        padding: 18,
        marginBottom: 15,
        // Increased Shadow for better pop
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 5.46,
        elevation: 9,
    },
    tabItem: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 30,
        backgroundColor: '#F0F0F0',
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 5
    },
    tabItemActive: {
        backgroundColor: COLORS.primary,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5
    }
});

export default ContractDetails;
