import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, TouchableOpacity, Image, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getContractDetailsRequest, resetContractDetails } from '../../store/slices/contract/contractDetails/contractDetailsSlice';

const ContractDetails = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const dispatch = useDispatch();
    const { contractId } = route.params || {};
    const [activeTab, setActiveTab] = useState('Overview');
    const [refreshing, setRefreshing] = useState(false);

    // Redux state
    const { contract, isLoading, error } = useSelector(state => state.contractDetails);

    // Fetch contract details on mount
    useEffect(() => {
        if (contractId) {
            dispatch(getContractDetailsRequest(contractId));
        }

        return () => {
            dispatch(resetContractDetails());
        };
    }, [contractId, dispatch]);

    // Refresh handler
    const onRefresh = () => {
        if (contractId) {
            setRefreshing(true);
            dispatch(getContractDetailsRequest(contractId));
            setTimeout(() => setRefreshing(false), 1000);
        }
    };

    // Helper function to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString();
        } catch {
            return dateString;
        }
    };

    // Helper function to format date range
    const formatDateRange = (from, to) => {
        if (!from || !to) return 'N/A';
        try {
            const fromDate = new Date(from).toLocaleDateString();
            const toDate = new Date(to).toLocaleDateString();
            return `${fromDate} to ${toDate}`;
        } catch {
            return 'N/A';
        }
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

    // Loading state
    if (isLoading && !contract && !refreshing) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
                <Header titleLeft leftIcon={'back'} title={'Contract Details'} />
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 15 }}>Loading contract details...</Text>
                </View>
            </SafeAreaView>
        );
    }

    // Error state
    if (error && !contract) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
                <Header titleLeft leftIcon={'back'} title={'Contract Details'} />
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 }}>
                    <Feather name="alert-circle" size={64} color={COLORS.danger} />
                    <Text style={{ ...FONTS.h5, color: COLORS.danger, marginTop: 20, textAlign: 'center' }}>Error Loading Contract</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10, textAlign: 'center' }}>{error}</Text>
                    <TouchableOpacity
                        onPress={() => contractId && dispatch(getContractDetailsRequest(contractId))}
                        style={{ marginTop: 25, paddingHorizontal: 30, paddingVertical: 12, backgroundColor: COLORS.primary, borderRadius: 8 }}
                    >
                        <Text style={{ ...FONTS.font, color: COLORS.white, fontWeight: '600' }}>Retry</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // No contract data
    if (!contract) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
                <Header titleLeft leftIcon={'back'} title={'Contract Details'} />
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 }}>
                    <Feather name="file-text" size={64} color={COLORS.text} />
                    <Text style={{ ...FONTS.h5, color: COLORS.title, marginTop: 20 }}>No Contract Found</Text>
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10, textAlign: 'center' }}>The requested contract could not be found.</Text>
                </View>
            </SafeAreaView>
        );
    }

    // Extract contract data with fallbacks
    const contractData = {
        id: contract.contract_number || contract.id || contractId || 'N/A',
        createdDate: formatDate(contract.createdAt || contract.created_at),
        status: contract.status || 'active',
        basicInfo: {
            contractNumber: contract.contract_number || 'N/A',
            brokerFor: contract.broker_for || 'N/A',
            transportation: contract.transportation_by || 'N/A',
            incoterm: contract.incoterm || 'N/A',
            entity: contract.entity_name || 'N/A'
        },
        parties: {
            seller: {
                name: contract.seller_name || 'N/A',
                rep: contract.seller_representative_name || 'N/A',
                broker: contract.seller_broker_name || 'N/A',
                brokerRep: contract.seller_broker_representative_name || 'N/A',
                brokerage: contract.seller_brokerage_amount ? `₹${contract.seller_brokerage_amount} per ${contract.seller_brokerage_amount_unit}` : null
            },
            buyer: {
                name: contract.buyer_name || 'N/A',
                rep: contract.buyer_representative_name || 'N/A',
                broker: contract.buyer_broker_name || 'N/A',
                brokerRep: contract.buyer_broker_representative_name || 'N/A',
                brokerage: contract.buyer_brokerage_amount ? `₹${contract.buyer_brokerage_amount} per ${contract.buyer_brokerage_amount_unit}` : null
            }
        },
        commodities: (contract.commodityDetails || contract.commodities || []).map(item => ({
            name: item.commodity_name || 'N/A',
            subcategory: item.commodity_subcategory_name || 'N/A',
            variety: item.commodity_variety_name || 'N/A',
            price: `₹${item.price || 0} per ${item.price_unit || 'unit'}`,
            quantity: `${item.quantity || 0} ${item.quantity_unit || ''}`,
            tolerance: item.quantity_tolerance ? `${item.quantity_tolerance}%` : 'N/A',
            qualityType: item.quality_rebate_schedule_type || 'N/A',
            scheduleName: item.quality_rebate_schedule_name || null,
            image: item.image_url || item.image || null,
            file: item.file_path || null,
            rebateDetails: item.quality_rebate_details || null
        })),
        delivery: {
            origin: contract.origin || 'N/A',
            destination: contract.destination || 'N/A',
            deliveryBasis: contract.delivery_basis || 'N/A',
            period: formatDateRange(contract.delivery_period_from, contract.delivery_period_to),
            finalQuantity: contract.quantity_quality_final_at || 'N/A'
        },
        payment: {
            term: contract.payment_term || 'N/A',
            freeTime: contract.free_time ? `${contract.free_time} ${contract.free_time_unit || ''}` : 'N/A',
            demurrage: contract.demurrage ? `${contract.demurrage} ${contract.demurrage_unit || ''}` : 'N/A'
        },
        otherTerms: contract.others_terms || 'N/A'
    };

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

            <ScrollView 
                contentContainerStyle={{ paddingBottom: 100, padding: 15 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            >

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
                                <InfoRow label="Representative" value={contractData.parties.seller.rep} fullWidth />
                                <InfoRow label="Broker" value={contractData.parties.seller.broker} fullWidth />
                                <InfoRow label="Broker Rep" value={contractData.parties.seller.brokerRep} fullWidth />
                                {contractData.parties.seller.brokerage && (
                                    <InfoRow label="Brokerage" value={contractData.parties.seller.brokerage} icon="dollar-sign" fullWidth />
                                )}
                            </View>
                        </View>

                        {/* Buyer Section */}
                        <View style={{ backgroundColor: '#F0F9FF', padding: 12, borderRadius: 8 }}>
                            <Text style={{ ...FONTS.font, fontWeight: '700', color: '#0070BA', marginBottom: 10 }}>Buyer Details</Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                <InfoRow label="Buyer Name" value={contractData.parties.buyer.name} fullWidth />
                                <InfoRow label="Representative" value={contractData.parties.buyer.rep} fullWidth />
                                <InfoRow label="Broker" value={contractData.parties.buyer.broker} fullWidth />
                                <InfoRow label="Broker Rep" value={contractData.parties.buyer.brokerRep} fullWidth />
                                {contractData.parties.buyer.brokerage && (
                                    <InfoRow label="Brokerage" value={contractData.parties.buyer.brokerage} icon="dollar-sign" fullWidth />
                                )}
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

                                    {/* Commodity Name with Icon */}
                                    <View style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        backgroundColor: COLORS.white,
                                        paddingRight: 12,
                                        paddingLeft: 8,
                                        paddingVertical: 6,
                                        borderRadius: 30,
                                        borderWidth: 1,
                                        borderColor: '#eee',
                                        ...GlobalStyleSheet.shadow,
                                        elevation: 2
                                    }}>
                                        <View style={{
                                            width: 32,
                                            height: 32,
                                            borderRadius: 16,
                                            backgroundColor: '#E8F5E9',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            marginRight: 8
                                        }}>
                                            <Feather name="package" size={18} color="#4CAF50" />
                                        </View>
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

                                    {item.scheduleName && (
                                        <View style={{ marginBottom: 10 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 4 }}>Schedule Name</Text>
                                            <Text style={{ ...FONTS.font, fontWeight: '600', color: COLORS.primary }}>{item.scheduleName}</Text>
                                        </View>
                                    )}

                                    {item.rebateDetails && item.rebateDetails.length > 0 ? (
                                        <View style={{ borderWidth: 1, borderColor: '#eee', borderRadius: 6, overflow: 'hidden' }}>
                                            <View style={{ flexDirection: 'row', backgroundColor: '#f9f9f9', padding: 8 }}>
                                                <Text style={{ flex: 1, ...FONTS.fontXs, fontWeight: 'bold' }}>Description</Text>
                                                <Text style={{ flex: 1, ...FONTS.fontXs, fontWeight: 'bold' }}>Limit</Text>
                                                <Text style={{ flex: 1, ...FONTS.fontXs, fontWeight: 'bold' }}>Schedule</Text>
                                            </View>
                                            {item.rebateDetails.map((r, i) => (
                                                <View key={i} style={{ flexDirection: 'row', padding: 8, borderTopWidth: 1, borderTopColor: '#eee' }}>
                                                    <Text style={{ flex: 1, ...FONTS.fontXs }}>{r.description}</Text>
                                                    <Text style={{ flex: 1, ...FONTS.fontXs }}>{r.parameters_limit || r.limit}</Text>
                                                    <Text style={{ flex: 1, ...FONTS.fontXs }}>{r.rebate_schedule || r.schedule}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    ) : item.file ? (
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Feather name="file" size={14} color={COLORS.primary} />
                                            <Text style={{ ...FONTS.font, color: COLORS.primary, marginLeft: 5 }}>{item.file}</Text>
                                        </View>
                                    ) : null}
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
