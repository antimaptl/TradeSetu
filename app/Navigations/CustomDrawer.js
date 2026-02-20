import React from 'react';
import { Image, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { COLORS, FONTS, IMAGES } from '../constants/theme';
import FeatherIcon from 'react-native-vector-icons/Feather';
import { useDispatch, useSelector } from 'react-redux';
import { logoutRequest } from '../store/slices/auth/logout';
import { useNavigation } from '@react-navigation/native';

const CustomDrawer = ({ navigation }) => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    const [activeSubmenu, setActiveSubmenu] = React.useState('');

    const navItem = [
        {
            icon: "home",
            name: "Home",
            navigate: "DrawerNavigation",
        },
        // {
        //     icon: "layers",
        //     name: "Products",
        //     navigate: "Products",
        // },
        // {
        //     icon: "grid",
        //     name: "Components",
        //     navigate: "Components",
        // },
        // {
        //     icon: "list",
        //     name: "Featured",
        //     navigate: "Featured",
        // },
        {
            icon: "briefcase",
            name: "Entity",
            submenu: [
                {
                    name: "Add Entity",
                    navigate: "AddEntity",
                },
                {
                    name: "All Entity",
                    navigate: "AllEntity",
                },
            ]
        },
        {
            icon: "truck",
            name: "Update Loading",
            navigate: "UpdateLoading",
        },
        {
            icon: "refresh-cw",
            name: "Update Unloading",
            submenu: [
                {
                    name: "Pre Unloading Details",
                    navigate: "PreUnloadingDetails",
                },
                {
                    name: "Interim Quality Report",
                    navigate: "InterimUnloadingQualityReport",
                },
                {
                    name: "Post Unloading Details",
                    navigate: "PostUnloadingDetails",
                },
                {
                    name: "Reject Consignments",
                    navigate: "RejectConsignments",
                },
            ]
        },
        {
            icon: "box",
            name: "Commodity",
            submenu: [
                {
                    name: "Add Commodity",
                    navigate: "AddCommodity",
                },
                {
                    name: "All Commodity",
                    navigate: "AllCommodity",
                },
            ]
        },
        {
            icon: "file-text",
            name: "Invoice",
            submenu: [
                {
                    name: "Send New Invoice",
                    navigate: "SendNewInvoice",
                },
                {
                    name: "Cancel an Invoice",
                    navigate: "CancelAnInvoice",
                },
                {
                    name: "Amend an Invoice",
                    navigate: "AmendAnInvoice",
                },
            ]
        },
        {
            icon: "users",
            name: "Party",
            submenu: [
                {
                    name: "All Party",
                    navigate: "AllParty",
                },
                {
                    name: "Add Party",
                    navigate: "AddParty",
                },
            ]
        },
        {
            icon: "file-minus",
            name: "Contract",
            submenu: [
                {
                    name: "Create New Contract",
                    navigate: "CreateNewContract",
                },
                {
                    name: "All Contracts",
                    navigate: "AllContract",
                },
                {
                    name: "Amend Contract",
                    navigate: "AmendContract",
                },
                {
                    name: "Cancel Contract",
                    navigate: "CancelContract",
                },
            ]
        },
        {
            icon: "shield",
            name: "Quality & Rebate",
            submenu: [
                {
                    name: "Add Quality & Rebate",
                    navigate: "AddQualityandRebate",
                },
                {
                    name: "All Quality & Rebate",
                    navigate: "AllQualityandRebate",
                },
            ]
        },
        {
            icon: "heart",
            name: "Wishlist",
            navigate: "Wishlist",
        },
        // {
        //     icon: "repeat",
        //     name: "Orders",
        //     navigate: 'Orders',
        // },
        // {
        //     icon: "shopping-cart",
        //     name: "My Cart",
        //     navigate: "Cart",
        // },
        {
            icon: "user",
            name: "Profile",
            navigate: "Account",
        },
        {
            icon: "users",
            name: "User",
            submenu: [
                {
                    name: "Add User",
                    navigate: "AddUser",
                },
                {
                    name: "All User",
                    navigate: "AllUser",
                },
            ]
        },
        {
            icon: "info",
            name: "About Us",
            navigate: "AboutUs",
        },
        {
            icon: "activity",
            name: "Services",
            navigate: "Services",
        },
        {
            icon: "check-square",
            name: "Terms & Conditions",
            navigate: "TermsAndConditions",
        },
        {
            icon: "log-out",
            name: "Logout",
            navigate: 'Onboarding',
        },
    ]

    return (
        <>
            <View style={{ flex: 1, backgroundColor: COLORS.white }}>
                <View
                    style={{
                        flexDirection: 'row',
                        paddingHorizontal: 20,
                        paddingVertical: 20,
                        borderBottomWidth: 1,
                        borderBottomColor: COLORS.borderColor,
                        marginBottom: 10,
                    }}
                >
                    <Image
                        style={{
                            height: 50,
                            width: 50,
                            marginRight: 10,
                            borderRadius: 50,
                        }}
                        source={IMAGES.user}
                    />
                    <View
                        style={{ flex: 1 }}
                    >
                        <Text style={{ ...FONTS.h6, color: COLORS.title, top: 2 }}>{user?.name || user?.username || 'TradeSetu User'}</Text>
                        <Text style={{ ...FONTS.font, color: 'rgba(0,0,0,.6)' }}>{user?.email || user?.mobile || ''}</Text>
                    </View>
                </View>

                <ScrollView style={{ flex: 1 }}>
                    {navItem.map((data, index) => {
                        return (
                            <View key={index}>
                                <TouchableOpacity
                                    onPress={() => {
                                        if (data.submenu) {
                                            setActiveSubmenu(activeSubmenu === data.name ? '' : data.name);
                                        } else if (data.name === 'Logout') {
                                            // Handle logout
                                            dispatch(logoutRequest());
                                            navigation.navigate('Onboarding');
                                        } else {
                                            data.navigate == "Cart" || data.navigate == "Account" ?
                                                navigation.navigate('BottomNavigation', { screen: data.navigate })
                                                :
                                                data.navigate && navigation.navigate(data.navigate);
                                            //navigation.closeDrawer(); 
                                        }
                                    }}
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        paddingHorizontal: 20,
                                        paddingVertical: 12,
                                    }}
                                >
                                    <View style={{ marginRight: 15 }}>
                                        <FeatherIcon name={data.icon} color={'rgba(0,0,0,.3)'} size={20} />
                                    </View>
                                    <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, opacity: .8, flex: 1 }}>{data.name}</Text>
                                    <FeatherIcon size={16} color={COLORS.text} name={data.submenu ? (activeSubmenu === data.name ? 'chevron-down' : 'chevron-right') : 'chevron-right'} />
                                </TouchableOpacity>
                                {data.submenu && activeSubmenu === data.name &&
                                    <View style={{ paddingLeft: 55 }}>
                                        {data.submenu.map((subItem, subIndex) => (
                                            <TouchableOpacity
                                                key={subIndex}
                                                onPress={() => {
                                                    subItem.navigate && navigation.navigate(subItem.navigate);
                                                    navigation.closeDrawer();
                                                }}
                                                style={{
                                                    paddingVertical: 10,
                                                }}
                                            >
                                                <Text style={{ ...FONTS.font, color: COLORS.text }}>{subItem.name}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                }
                            </View>
                        )
                    })}
                </ScrollView>

                <View
                    style={{
                        paddingHorizontal: 20,
                        paddingVertical: 30,
                        marginTop: 10,
                    }}
                >
                    <Text style={{ ...FONTS.fontLg, color: COLORS.title, marginBottom: 6 }}>Wedo Fashion Store</Text>
                    <Text style={{ ...FONTS.font, color: 'rgba(0,0,0,.5)' }}>App Version 1.0</Text>
                </View>

            </View>
        </>
    );
};

export default CustomDrawer;
