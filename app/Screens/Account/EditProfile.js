import React, { useState } from 'react';
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import FeatherIcon from 'react-native-vector-icons/Feather';
import Octicons from 'react-native-vector-icons/Octicons';
import CustomButton from '../../components/CustomButton';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import Header from '../../layout/Header';

const EditProfile = (props) => {
    const [isFocused, setisFocused] = useState(false);
    const [isFocused2, setisFocused2] = useState(false);
    const [isFocused3, setisFocused3] = useState(false);
    const [isFocused4, setisFocused4] = useState(false);

    // Placeholder state for inputs
    const [mobile, setMobile] = useState('0015 1545 4815');
    const [name, setName] = useState('Yatin');
    const [email, setEmail] = useState('yatinxarma@gmail.com');
    const [location, setLocation] = useState('');

    const InputField = ({ icon, placeholder, value, onChangeText, isFocused, setIsFocused, keyboardType }) => (
        <View style={GlobalStyleSheet.inputGroup}>
            <Text style={{ ...FONTS.font, marginBottom: 8, color: COLORS.title, fontWeight: '600' }}>{placeholder}</Text>
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#FAFAFA',
                borderWidth: 1,
                borderColor: isFocused ? COLORS.primary : '#E0E0E0',
                borderRadius: 12,
                paddingHorizontal: 15,
                height: 55,
            }}>
                <View style={{
                    height: 40,
                    width: 40,
                    borderRadius: 10,
                    backgroundColor: '#F3E5F5',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 10
                }}>
                    <FeatherIcon name={icon} size={20} color={'#8E24AA'} />
                </View>
                <TextInput
                    style={{ flex: 1, ...FONTS.font, color: COLORS.title }}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder={`Type ${placeholder}`}
                    placeholderTextColor={COLORS.label}
                    value={value}
                    onChangeText={onChangeText}
                    keyboardType={keyboardType}
                />
            </View>
        </View>
    );

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Manage Profile'}
            />
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : ""}
            >
                <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
                    <View style={GlobalStyleSheet.container}>
                        {/* Profile Image Card with Gradient */}
                        <LinearGradient
                            colors={['#FFF0F5', '#E6E6FA']}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                            style={styles.gradientHeaderCard}
                        >
                            <View style={{ alignItems: 'center' }}>
                                <View style={styles.avatarContainer}>
                                    <Image
                                        style={styles.avatar}
                                        source={IMAGES.user}
                                    />
                                    <TouchableOpacity style={styles.editIconBtn}>
                                        <Octicons name="pencil" size={14} color={COLORS.white} />
                                    </TouchableOpacity>
                                </View>
                                <Text style={{ ...FONTS.h5, color: COLORS.title, fontWeight: '700', marginTop: 10 }}>{name}</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.text, opacity: 0.8 }}>Change Profile Picture</Text>
                            </View>
                        </LinearGradient>

                        {/* Form Fields */}
                        <View style={{ marginTop: 20 }}>
                            <InputField
                                icon="smartphone"
                                placeholder="Mobile Number"
                                value={mobile}
                                onChangeText={setMobile}
                                isFocused={isFocused}
                                setIsFocused={setisFocused}
                                keyboardType="phone-pad"
                            />
                            <InputField
                                icon="user"
                                placeholder="Full Name"
                                value={name}
                                onChangeText={setName}
                                isFocused={isFocused2}
                                setIsFocused={setisFocused2}
                            />
                            <InputField
                                icon="mail"
                                placeholder="Email"
                                value={email}
                                onChangeText={setEmail}
                                isFocused={isFocused3}
                                setIsFocused={setisFocused3}
                                keyboardType="email-address"
                            />
                            <InputField
                                icon="map-pin"
                                placeholder="Location"
                                value={location}
                                onChangeText={setLocation}
                                isFocused={isFocused4}
                                setIsFocused={setisFocused4}
                            />
                        </View>

                        <View style={{ marginTop: 10 }}>
                            <CustomButton title={'Save Details'} />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    gradientHeaderCard: {
        borderRadius: 20,
        padding: 25,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 8,
        borderWidth: 1,
        borderColor: '#FFFFFF',
        marginBottom: 10,
    },
    avatarContainer: {
        borderRadius: 50,
        borderWidth: 4,
        borderColor: COLORS.white,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 5,
        position: 'relative',
    },
    avatar: {
        height: 90,
        width: 90,
        borderRadius: 45,
    },
    editIconBtn: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: COLORS.primary,
        borderRadius: 20,
        height: 32,
        width: 32,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: COLORS.white,
    },
});

export default EditProfile;