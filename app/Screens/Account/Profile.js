import React, { useRef } from 'react';
import { Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { IconButton } from '@react-native-material/core';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FeatherIcon from 'react-native-vector-icons/Feather';
import RBSheet from 'react-native-raw-bottom-sheet';
import Octicons from 'react-native-vector-icons/Octicons';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import Header from '../../layout/Header';
import india from '../../assets/images/flags/india.png';
import UnitedStates from '../../assets/images/flags/UnitedStates.png';
import german from '../../assets/images/flags/german.png';
import italian from '../../assets/images/flags/italian.png';
import spanish from '../../assets/images/flags/spanish.png';
import LinearGradient from 'react-native-linear-gradient';

const languagetData = [
    {
        flag: india,
        name: "Indian",
    },
    {
        flag: UnitedStates,
        name: "English",
    },
    {
        flag: german,
        name: "German",
    },
    {
        flag: italian,
        name: "Italian",
    },
    {
        flag: spanish,
        name: "Spanish",
    },
]

const Profile = ({ navigation }) => {

    const RBSheetLanguage = useRef();

    return (
        <>
            <RBSheet
                ref={RBSheetLanguage}
                closeOnDragDown={true}
                height={400}
                openDuration={300}
                customStyles={{
                    wrapper: {
                        backgroundColor: 'rgba(0,0,0,.3)',
                    },
                    container: {
                        backgroundColor: COLORS.white,
                        borderTopLeftRadius: 15,
                        borderTopRightRadius: 15,
                    },
                }}
            >
                <View style={{ alignItems: 'center', borderBottomWidth: 1, borderColor: COLORS.borderColor, paddingBottom: 8, paddingTop: 4 }}>
                    <Text style={{ ...FONTS.h5, color: COLORS.title }}>Language</Text>
                </View>
                <ScrollView contentContainerStyle={{ paddingBottom: 20, paddingHorizontal: 15 }}>
                    {languagetData.map((data, index) => (
                        <TouchableOpacity
                            onPress={() => RBSheetLanguage.current.close()}
                            key={index}
                            style={{
                                paddingVertical: 15,
                                borderBottomWidth: 1,
                                borderColor: COLORS.borderColor,
                                flexDirection: 'row',
                                alignItems: 'center',
                            }}
                        >
                            <Image
                                style={{
                                    height: 20,
                                    width: 25,
                                    marginRight: 12,
                                }}
                                source={data.flag}
                            />
                            <Text style={{ ...FONTS.fontLg, color: COLORS.title, flex: 1 }}>{data.name}</Text>
                            <FeatherIcon name="chevron-right" color={COLORS.text} size={24} />
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </RBSheet>

            <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
                <SafeAreaView style={{ flex: 1 }}>
                    <ScrollView contentContainerStyle={{ paddingBottom: 100, paddingTop: 20 }}>

                        {/* Gradient Header Card */}
                        <View style={GlobalStyleSheet.container}>
                            <LinearGradient
                                colors={['#FFF0F5', '#E6E6FA']} // Light Pink to Lavender Gradient
                                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                                style={styles.gradient3DCard}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <View style={styles.avatarContainer}>
                                        <Image
                                            style={styles.avatar}
                                            source={IMAGES.user}
                                        />
                                        <TouchableOpacity
                                            onPress={() => navigation.navigate('EditProfile')}
                                            style={styles.editIconBtn}
                                        >
                                            <Octicons name="pencil" size={12} color={COLORS.white} />
                                        </TouchableOpacity>
                                    </View>
                                    <View style={{ marginLeft: 15, flex: 1 }}>
                                        <Text style={{ ...FONTS.h5, color: COLORS.title, fontWeight: '700' }}>Elara Vance</Text>
                                        <Text style={{ ...FONTS.font, color: COLORS.text, opacity: 0.8 }}>elara.vance@email.com</Text>
                                    </View>
                                </View>
                            </LinearGradient>
                        </View>

                        {/* Gradient Quick Actions */}
                        <View style={GlobalStyleSheet.container}>
                            <Text style={{ ...FONTS.h6, marginBottom: 15, color: COLORS.title, marginLeft: 5 }}>Quick Actions</Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('SignUp')}
                                    style={styles.actionBtnContainer}
                                >
                                    <LinearGradient
                                        colors={['#ffffff', '#FFF0F5']}
                                        style={styles.gradientActionBtn}
                                    >
                                        <View style={[styles.iconCircle, { backgroundColor: COLORS.primary }]}>
                                            <Ionicons color={COLORS.white} size={24} name={'cube-outline'} />
                                        </View>
                                        <Text style={styles.btnText}>Orders</Text>
                                    </LinearGradient>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => navigation.navigate('Wishlist')}
                                    style={styles.actionBtnContainer}
                                >
                                    <LinearGradient
                                        colors={['#ffffff', '#F0F4FF']}
                                        style={styles.gradientActionBtn}
                                    >
                                        <View style={[styles.iconCircle, { backgroundColor: COLORS.primary }]}>
                                            <FeatherIcon color={COLORS.white} size={24} name={'heart'} />
                                        </View>
                                        <Text style={styles.btnText}>Wishlist</Text>
                                    </LinearGradient>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => navigation.navigate('Coupons')}
                                    style={styles.actionBtnContainer}
                                >
                                    <LinearGradient
                                        colors={['#ffffff', '#FFF8E1']}
                                        style={styles.gradientActionBtn}
                                    >
                                        <View style={[styles.iconCircle, { backgroundColor: COLORS.primary }]}>
                                            <FeatherIcon color={COLORS.white} size={24} name={'gift'} />
                                        </View>
                                        <Text style={styles.btnText}>Coupons</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Gradient Settings List */}
                        <View style={GlobalStyleSheet.container}>
                            <LinearGradient
                                colors={['#ffffff', '#F9F9F9']}
                                style={[styles.gradient3DCard, { paddingVertical: 5 }]}
                            >
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('EditProfile')}
                                    style={styles.listItem}
                                >
                                    <View style={[styles.menuIcon, { backgroundColor: '#F0F0F0' }]}>
                                        <FeatherIcon color={COLORS.text} size={18} name='user' />
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.title, flex: 1, fontWeight: '500' }}>Account Settings</Text>
                                    <FeatherIcon size={20} color={COLORS.text} name='chevron-right' />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('ThemeSelectorScreen')}
                                    style={styles.listItem}
                                >
                                    <View style={[styles.menuIcon, { backgroundColor: '#F0F0F0' }]}>
                                        <FeatherIcon color={COLORS.text} size={18} name='droplet' />
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.title, flex: 1, fontWeight: '500' }}>Theme & Appearance</Text>
                                    <FeatherIcon size={20} color={COLORS.text} name='chevron-right' />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('Address')}
                                    style={styles.listItem}
                                >
                                    <View style={[styles.menuIcon, { backgroundColor: '#F0F0F0' }]}>
                                        <FeatherIcon color={COLORS.text} size={18} name='bell' />
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.title, flex: 1, fontWeight: '500' }}>Notifications</Text>
                                    <FeatherIcon size={20} color={COLORS.text} name='chevron-right' />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('EditProfile')}
                                    style={styles.listItem}
                                >
                                    <View style={[styles.menuIcon, { backgroundColor: '#F0F0F0' }]}>
                                        <FeatherIcon color={COLORS.text} size={18} name='lock' />
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.title, flex: 1, fontWeight: '500' }}>Privacy & Security</Text>
                                    <FeatherIcon size={20} color={COLORS.text} name='chevron-right' />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('FAQ')}
                                    style={styles.listItem}
                                >
                                    <View style={[styles.menuIcon, { backgroundColor: '#F0F0F0' }]}>
                                        <FeatherIcon color={COLORS.text} size={18} name='help-circle' />
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.title, flex: 1, fontWeight: '500' }}>Help & Support</Text>
                                    <FeatherIcon size={20} color={COLORS.text} name='chevron-right' />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('Onboarding')}
                                    style={[styles.listItem, { borderBottomWidth: 0 }]}
                                >
                                    <View style={[styles.menuIcon, { backgroundColor: '#FFE5E5' }]}>
                                        <FeatherIcon color={COLORS.danger} size={18} name='log-out' />
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.danger, flex: 1, fontWeight: '500' }}>Log Out</Text>
                                    <FeatherIcon size={20} color={COLORS.danger} name='chevron-right' />
                                </TouchableOpacity>
                            </LinearGradient>
                        </View>

                    </ScrollView>
                </SafeAreaView>
            </View>

        </>
    );
};

const styles = StyleSheet.create({
    gradient3DCard: {
        borderRadius: 20,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 8,
        borderWidth: 1,
        borderColor: '#FFFFFF',
    },
    avatarContainer: {
        borderRadius: 35,
        borderWidth: 3,
        borderColor: COLORS.white,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 5,
        position: 'relative',
    },
    avatar: {
        height: 70,
        width: 70,
        borderRadius: 35,
    },
    editIconBtn: {
        position: 'absolute',
        bottom: 0,
        right: -5,
        backgroundColor: COLORS.primary,
        borderRadius: 15,
        padding: 6,
        borderWidth: 2,
        borderColor: COLORS.white,
    },
    actionBtnContainer: {
        width: '31%',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        borderRadius: 18,
    },
    gradientActionBtn: {
        borderRadius: 18,
        paddingVertical: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#FFFFFF',
    },
    iconCircle: {
        height: 50,
        width: 50,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 6,
    },
    btnText: {
        ...FONTS.font,
        color: COLORS.title,
        fontWeight: '600',
        fontSize: 13,
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    menuIcon: {
        height: 38,
        width: 38,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    }
})

export default Profile;