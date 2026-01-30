import React, { useState } from 'react';
import {
    SafeAreaView,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
    Image,
    StyleSheet,
    Dimensions,
    StatusBar
} from 'react-native';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import FeatherIcon from "react-native-vector-icons/Feather";
import LinearGradient from 'react-native-linear-gradient';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';


const { width } = Dimensions.get('window');

// Mock Data for Dashboard
const DASHBOARD_STATS = [
    {
        title: 'Total Contracts',
        value: '1,250',
        icon: 'folder',
        color: '#4A90E2',
        gradient: ['#FFFFFF', '#E6F0FF'],
        barColor: '#B3D4FF'
    },
    {
        title: 'Active Parties',
        value: '328',
        icon: 'users',
        color: '#00C48C',
        gradient: ['#FFFFFF', '#E6F9F2'],
        barColor: '#A3E6CD'
    },
    {
        title: 'Pending Invoices',
        value: '15',
        icon: 'file-text',
        color: '#FFB020',
        gradient: ['#FFFFFF', '#FFF7E6'],
        barColor: '#FFE0B2'
    },
    {
        title: 'Revenue',
        value: '$78,400',
        icon: 'trending-up',
        color: '#7B61FF',
        gradient: ['#FFFFFF', '#F2EFFF'],
        barColor: '#D1C4E9'
    },
];

const QUICK_ACTIONS = [
    { title: 'New Contract', icon: 'plus', color: '#fff', bg: '#4A90E2', route: 'CreateNewContract', type: 'filled' },
    { title: 'Add Party', icon: 'user-plus', color: '#00C48C', bg: '#E6F9F2', route: 'AddParty' },
    { title: 'Send Invoice', icon: 'send', color: '#7B61FF', bg: '#F2EFFF', route: 'SendNewInvoice' },
    { title: 'Record Payment', icon: 'dollar-sign', color: '#FFB020', bg: '#FFF7E6', route: 'Payment', custom: true },
    { title: 'View Reports', icon: 'bar-chart-2', color: '#4A90E2', bg: '#EFF6FF', route: 'Charts' },
    { title: 'Settings', icon: 'settings', color: '#6C757D', bg: '#F8F9FA', route: 'Profile' },
];

const TOP_COMMODITIES = [
    { name: 'Wheat', value: '1250 MT', color: '#FF9800', rank: 1, icon: { uri: 'https://i.pinimg.com/1200x/b2/06/1a/b2061a2155f6ba0920242b6932bf307a.jpg' } },
    { name: 'Rice', value: '980 MT', color: '#4A90E2', rank: 2, icon: require('../../assets/images/CommoditiesImages/rice.png') },
    { name: 'Caupsicum', value: '750 MT', color: '#00C48C', rank: 3, icon: { uri: 'https://t4.ftcdn.net/jpg/02/87/25/37/360_F_287253716_I1seSRet5pt8YGBRRcTbPPV1WesM00n9.jpg' } },
    { name: 'Corn', value: '620 MT', color: '#7B61FF', rank: 4, icon: { uri: 'https://i.pinimg.com/736x/35/ac/5a/35ac5af8cfd3c1fc18ac893ded3951ff.jpg' } },
];

const ENTITIES_LINKS = [
    { title: 'All Parties', icon: 'users', color: '#7B61FF', bg: '#F2EFFF', route: 'AllParty' },
    { title: 'All Commodities', icon: 'package', color: '#00C48C', bg: '#E6F9F2', route: 'AllCommodity' },
    { title: 'All Entities', icon: 'briefcase', color: '#4A90E2', bg: '#EFF6FF', route: 'AllEntity' },
    { title: 'All Users', icon: 'user', color: '#FFB020', bg: '#FFF7E6', route: 'AllUser' },
];

const RECENT_CONTRACTS = [
    {
        id: 'C-2024-001',
        party: 'ABC Traders',
        commodity: 'Wheat',
        amount: '₹2.5L',
        status: 'Active',
        image: 'https://i.pinimg.com/1200x/b2/06/1a/b2061a2155f6ba0920242b6932bf307a.jpg'
    },
    {
        id: 'C-2024-002',
        party: 'XYZ Corp',
        commodity: 'Rice',
        amount: '₹3.2L',
        status: 'Pending',
        image: 'https://i.pinimg.com/736x/12/bd/a5/12bda54f6c2f266d3716447d303c184a.jpg'
    },
    {
        id: 'C-2024-003',
        party: 'Global Exports',
        commodity: 'Barley',
        amount: '₹1.8L',
        status: 'Active',
        image: 'https://media.istockphoto.com/id/182865379/photo/barley-closeup.jpg?s=1024x1024&w=is&k=20&c=oaD1OJOM0LdKqnRRfyVK7ywONZ7bpzD-RlqiFrRmHv4='
    },
    {
        id: 'C-2024-004',
        party: 'National Traders',
        commodity: 'Corn',
        amount: '₹4.1L',
        status: 'Completed',
        image: 'https://i.pinimg.com/1200x/2a/4b/55/2a4b555f2b0adaf7865699e3ab80062c.jpg'
    },
    {
        id: 'C-2024-005',
        party: 'Agro Foods',
        commodity: 'Aloe Vera',
        amount: '₹5.5L',
        status: 'Active',
        image: 'https://www.shutterstock.com/image-photo/aloe-vera-plant-that-looks-600nw-2684084049.jpg'
    },
];

const MainHome = ({ navigation }) => {

    // Render Status Badge
    const renderStatusBadge = (status) => {
        let color = COLORS.success;
        let bg = '#E6F7ED';
        if (status === 'Pending') { color = '#FFB020'; bg = '#FFF7E6'; }
        if (status === 'Cancelled') { color = COLORS.danger; bg = '#FEECEC'; }
        if (status === 'Completed') { color = '#4A90E2'; bg = '#EFF6FF'; }

        return (
            <View style={{ backgroundColor: bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                <Text style={{ ...FONTS.fontXs, fontWeight: '700', color: color }}>{status}</Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            {/* <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" /> */}
            <Header main={true} title={'Home'} />

            <ScrollView contentContainerStyle={{ paddingBottom: 30, paddingHorizontal: 20, paddingTop: 15 }}>

                {/* Stats Grid */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 }}>
                    {DASHBOARD_STATS.map((item, index) => (
                        <LinearGradient
                            key={index}
                            colors={item.gradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={{
                                width: '48%',
                                borderRadius: 18,
                                padding: 16,
                                marginBottom: 15,
                                shadowColor: item.color,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.1,
                                shadowRadius: 10,
                                elevation: 5,
                                justifyContent: 'space-between',
                                borderWidth: 1,
                                borderColor: '#fff'
                            }}
                        >
                            <View style={{ marginBottom: 15 }}>
                                <Text style={{ ...FONTS.fontSm, color: '#666', fontWeight: '500', marginBottom: 5 }}>{item.title}</Text>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <View>
                                        <Text style={{ ...FONTS.h4, fontSize: 22, color: '#333', fontWeight: 'bold' }}>{item.value}</Text>
                                        {/* Progress Bar */}
                                        <View style={{
                                            height: 4,
                                            width: 40,
                                            backgroundColor: item.barColor,
                                            borderRadius: 2,
                                            marginTop: 8
                                        }} />
                                    </View>

                                    {/* Icon Container with Gradient Look */}
                                    <LinearGradient
                                        colors={[item.color, item.barColor]}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 1 }}
                                        style={{
                                            height: 45, width: 45,
                                            borderRadius: 12,
                                            alignItems: 'center', justifyContent: 'center',
                                            shadowColor: item.color,
                                            shadowOffset: { width: 0, height: 4 },
                                            shadowOpacity: 0.3,
                                            shadowRadius: 5,
                                            elevation: 5,
                                        }}
                                    >
                                        {item.title === 'Revenue' ? (
                                            <View style={{ width: 45, height: 45, alignItems: 'center', justifyContent: 'center' }}>
                                                {/* Purple Arrow */}
                                                <FeatherIcon name="trending-up" size={28} color="#fff" style={{ marginBottom: 4, marginLeft: -4 }} />
                                                {/* Dollar Coin */}
                                                <View style={{
                                                    position: 'absolute',
                                                    bottom: 5,
                                                    right: 5,
                                                    height: 18,
                                                    width: 18,
                                                    borderRadius: 9,
                                                    backgroundColor: '#9fa8da',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    borderWidth: 1.5,
                                                    borderColor: '#7B61FF'
                                                }}>
                                                    <Text style={{ fontSize: 10, fontWeight: '900', color: '#fff' }}>$</Text>
                                                </View>
                                            </View>
                                        ) : (
                                            <FeatherIcon name={item.icon} size={24} color="#fff" />
                                        )}
                                    </LinearGradient>
                                </View>
                            </View>
                        </LinearGradient>
                    ))}
                </View>

                {/* Quick Actions */}
                <View style={{ marginBottom: 25 }}>
                    <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 15 }}>Quick Actions</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
                        {QUICK_ACTIONS.map((item, index) => (
                            <TouchableOpacity
                                key={index}
                                onPress={() => item.route && navigation.navigate(item.route)}
                                style={{
                                    marginRight: 20,
                                    alignItems: 'center',
                                    width: 75
                                }}
                            >
                                <View style={{
                                    height: 60, width: 60,
                                    borderRadius: 20,
                                    backgroundColor: item.type === 'filled' ? '#E6F0FF' : '#fff',
                                    alignItems: 'center', justifyContent: 'center',
                                    marginBottom: 8,
                                    shadowColor: "#000",
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: 0.08,
                                    shadowRadius: 5,
                                    elevation: 3,
                                    borderWidth: 1,
                                    borderColor: '#f0f0f0'
                                }}>
                                    {item.type === 'filled' ? (
                                        <View style={{
                                            height: 35, width: 35,
                                            borderRadius: 17.5,
                                            backgroundColor: item.bg,
                                            alignItems: 'center', justifyContent: 'center',
                                            shadowColor: item.bg,
                                            shadowOffset: { width: 0, height: 2 },
                                            shadowOpacity: 0.3,
                                            shadowRadius: 3,
                                        }}>
                                            <FeatherIcon name={item.icon} size={20} color={item.color} />
                                        </View>
                                    ) : item.custom && item.title === 'Record Payment' ? (
                                        <View style={{ alignItems: 'center', justifyContent: 'center', width: 35, height: 35 }}>
                                            <FeatherIcon name="refresh-cw" size={24} color={item.color} style={{ opacity: 0.8, transform: [{ rotate: '45deg' }] }} />
                                            <View style={{
                                                position: 'absolute',
                                                zIndex: 1,
                                                backgroundColor: '#fff',
                                                borderRadius: 10,
                                                padding: 1,
                                                top: 8,
                                                right: 6
                                            }}>
                                                <FeatherIcon name="dollar-sign" size={14} color={item.color} />
                                            </View>
                                        </View>
                                    ) : (
                                        <View style={{
                                            height: 35, width: 35,
                                            borderRadius: 17.5,
                                            backgroundColor: item.bg,
                                            alignItems: 'center', justifyContent: 'center'
                                        }}>
                                            <FeatherIcon name={item.icon} size={20} color={item.color} />
                                        </View>
                                    )}
                                </View>
                                <Text
                                    numberOfLines={2}
                                    style={{
                                        ...FONTS.fontXs,
                                        fontWeight: '600',
                                        color: COLORS.title,
                                        textAlign: 'center',
                                        lineHeight: 16
                                    }}
                                >
                                    {item.title}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Top Commodities - Simple Product List (Square Images) */}
                <View style={{ marginBottom: 25 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                        <Text style={{ ...FONTS.h5, color: COLORS.title }}>Top Commodities</Text>
                        <TouchableOpacity>
                            <Text style={{ ...FONTS.fontSm, color: COLORS.primary, fontWeight: '600' }}>View All</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 5, elevation: 2 }}>
                        {TOP_COMMODITIES.map((item, index) => (
                            <View key={index} style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                padding: 12,
                                borderBottomWidth: index !== TOP_COMMODITIES.length - 1 ? 1 : 0,
                                borderBottomColor: '#f0f0f0'
                            }}>
                                {/* Rank Number */}
                                <Text style={{ ...FONTS.font, fontWeight: 'bold', color: '#999', width: 25 }}>{index + 1}.</Text>

                                {/* Product Pack (Square/Rect Image) */}
                                <View style={{
                                    marginRight: 15,
                                }}>
                                    <Image
                                        source={item.icon}
                                        style={{
                                            width: 50,
                                            height: 60,
                                            borderRadius: 4,
                                            resizeMode: 'contain' // Changed to contain for full view
                                        }}
                                    />
                                </View>

                                <View style={{ flex: 1 }}>
                                    <Text style={{ ...FONTS.h6, fontSize: 16, color: COLORS.title, marginBottom: 4 }}>{item.name}</Text>
                                    <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>Volume: {item.value}</Text>
                                </View>

                                {/* Trend / Value */}
                                <View style={{ alignItems: 'flex-end' }}>
                                    <Text style={{ ...FONTS.h6, fontSize: 15, color: COLORS.title }}>{item.value}</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                                        <FeatherIcon name="trending-up" size={14} color={COLORS.success} style={{ marginRight: 4 }} />
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.success, fontWeight: '600' }}>High</Text>
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Recent Contracts - Moved Bottom */}
                <View style={{ marginBottom: 25 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                        <Text style={{ ...FONTS.h5, color: COLORS.title }}>Recent Contracts</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('AllContract')}>
                            <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600' }}>View All</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
                        {RECENT_CONTRACTS.map((item, index) => (
                            <TouchableOpacity
                                key={index}
                                onPress={() => navigation.navigate('ContractDetails', { contractId: item.id })}
                                style={{
                                    backgroundColor: COLORS.white,
                                    borderRadius: 16,
                                    padding: 15,
                                    marginRight: 15,
                                    width: 200,
                                    minHeight: 140,
                                    shadowColor: "#000",
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: 0.05,
                                    shadowRadius: 5,
                                    elevation: 3,
                                    justifyContent: 'space-between'
                                }}
                            >
                                {/* Top Row: ID & Badge */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.text, fontWeight: '600' }}>{item.id}</Text>
                                    {renderStatusBadge(item.status)}
                                </View>

                                {/* Middle: Party & Commodity */}
                                <View style={{ marginBottom: 12 }}>
                                    <Text style={{ ...FONTS.h6, fontSize: 16, color: COLORS.title, marginBottom: 4 }} numberOfLines={1}>{item.party}</Text>
                                    <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>{item.commodity}</Text>
                                </View>

                                {/* Bottom: Amount & Action */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text style={{ ...FONTS.h5, color: COLORS.primary, fontWeight: '700' }}>{item.amount}</Text>
                                    <View style={{
                                        width: 28, height: 28, borderRadius: 14,
                                        backgroundColor: '#F0F5FF',
                                        alignItems: 'center', justifyContent: 'center'
                                    }}>
                                        <FeatherIcon name="arrow-right" size={16} color={COLORS.primary} />
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Entities Row - All Parties etc */}
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    padding: 15,
                    backgroundColor: '#fff',
                    borderRadius: 16,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.05,
                    shadowRadius: 10,
                    elevation: 5
                }}>
                    {ENTITIES_LINKS.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            style={{ alignItems: 'center' }}
                            onPress={() => item.route && navigation.navigate(item.route)}
                        >
                            <View style={{
                                width: 50, height: 50,
                                borderRadius: 16,
                                backgroundColor: item.bg,
                                alignItems: 'center', justifyContent: 'center',
                                marginBottom: 8
                            }}>
                                <FeatherIcon name={item.icon} size={22} color={item.color} />
                            </View>
                            <Text style={{ ...FONTS.fontSm, fontSize: 11, color: COLORS.text, fontWeight: '600' }}>{item.title}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

            </ScrollView>
        </SafeAreaView>
    );
};

export default MainHome;