import React, { useState } from 'react';
import {
    SafeAreaView,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Image,
    StyleSheet,
    Animated,
    Dimensions
} from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import FeatherIcon from "react-native-vector-icons/Feather";
import LinearGradient from 'react-native-linear-gradient';
import CustomButton from '../../components/CustomButton';

const ResetPassword = ({ navigation }) => {
    const [isFocused, setIsFocused] = useState(false);
    const [email, setEmail] = useState('');

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>

                {/* Header Section with Gradient & Icon */}
                <View style={{ alignItems: 'center', marginTop: 30, marginBottom: 20 }}>
                    <LinearGradient
                        colors={[COLORS.primary, '#9fa8da']}
                        style={{
                            height: 100,
                            width: 100,
                            borderRadius: 50,
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 20,
                            elevation: 10,
                            shadowColor: COLORS.primary,
                            shadowOffset: { width: 0, height: 5 },
                            shadowOpacity: 0.3,
                            shadowRadius: 10,
                        }}
                    >
                        <FeatherIcon name="lock" size={40} color={COLORS.white} />
                    </LinearGradient>

                    <Text style={{ ...FONTS.h2, color: COLORS.title, marginBottom: 10 }}>Forgot Password?</Text>
                    <Text style={{
                        ...FONTS.font,
                        color: COLORS.text,
                        textAlign: 'center',
                        paddingHorizontal: 40,
                        lineHeight: 22
                    }}>
                        Enter your email address to retrieve your password associated with your account.
                    </Text>
                </View>

                {/* Form Section */}
                <View style={{ ...GlobalStyleSheet.container, flex: 1, paddingTop: 20 }}>
                    <View style={{ marginBottom: 25 }}>
                        <Text style={{ ...FONTS.font, marginBottom: 8, color: COLORS.title, fontWeight: '600' }}>Email Address</Text>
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
                            <FeatherIcon name="mail" size={20} color={isFocused ? COLORS.primary : COLORS.text} style={{ marginRight: 10 }} />
                            <TextInput
                                style={{ flex: 1, ...FONTS.font, color: COLORS.title }}
                                onFocus={() => setIsFocused(true)}
                                onBlur={() => setIsFocused(false)}
                                placeholder='Type your email...'
                                placeholderTextColor={COLORS.label}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType='email-address'
                                autoCapitalize='none'
                            />
                        </View>
                    </View>

                    <CustomButton
                        title="Reset Password"
                        onPress={() => navigation.navigate('SignIn')}
                        color={COLORS.primary}
                    />

                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={{
                            marginTop: 25,
                            alignItems: 'center',
                            flexDirection: 'row',
                            justifyContent: 'center'
                        }}
                    >
                        <FeatherIcon name="arrow-left" size={18} color={COLORS.text} style={{ marginRight: 8 }} />
                        <Text style={{ ...FONTS.font, color: COLORS.text, fontWeight: '600' }}>Back to Login</Text>
                    </TouchableOpacity>

                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default ResetPassword;
