import React, { useState, useEffect } from 'react';
import {
    Image,
    SafeAreaView,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ActivityIndicator,
    Alert,
} from 'react-native';
import CustomButton from '../../components/CustomButton';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, IMAGES, SIZES } from '../../constants/theme';
import FeatherIcon from "react-native-vector-icons/Feather";
import FontAwesome5Brands from "react-native-vector-icons/FontAwesome5Pro";
import { useDispatch, useSelector } from 'react-redux';
import { registerRequest, clearRegisterError, resetRegister } from '../../store/slices/auth/register/registerSlice';

const SignUp = (props) => {
    const dispatch = useDispatch();
    const { isLoading, error, user } = useSelector((state) => state.register);

    const [isFocused, setisFocused] = useState(false);
    const [isFocused2, setisFocused2] = useState(false);
    const [isFocused3, setisFocused3] = useState(false);
    const [handlePassword, setHandlePassword] = useState(true);
    const [handlePassword2, setHandlePassword2] = useState(true);
    const [companyName, setCompanyName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Clear register state on mount (fix for stale success message)
    useEffect(() => {
        dispatch(resetRegister());
    }, []);

    // Navigate to SignIn after successful registration
    useEffect(() => {
        if (user) {
            Alert.alert(
                'Registration Successful',
                'Your account has been created. Please login to continue.',
                [
                    {
                        text: 'OK',
                        onPress: () => props.navigation.navigate('SignIn'),
                    },
                ]
            );
        }
    }, [user]);

    // Show error alert
    useEffect(() => {
        if (error) {
            Alert.alert('Registration Failed', error, [
                {
                    text: 'OK',
                    onPress: () => dispatch(clearRegisterError()),
                },
            ]);
        }
    }, [error]);

    const handleRegister = () => {
        // Basic validation
        if (!companyName.trim()) {
            Alert.alert('Validation Error', 'Please enter your company name');
            return;
        }
        if (!email.trim()) {
            Alert.alert('Validation Error', 'Please enter your email');
            return;
        }
        if (!password.trim()) {
            Alert.alert('Validation Error', 'Please enter your password');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Validation Error', 'Passwords do not match');
            return;
        }
        if (password.length < 6) {
            Alert.alert('Validation Error', 'Password must be at least 6 characters');
            return;
        }

        // Dispatch register action
        dispatch(registerRequest({
            company_name: companyName.trim(),
            email: email.trim(),
            password
        }));
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                <View style={{ ...GlobalStyleSheet.container, flex: 1, backgroundColor: COLORS.white }}>
                    <View
                        style={{
                            alignItems: 'center',
                            paddingVertical: 30,
                        }}
                    >
                        {/* <Image
                            style={{ height: 70, resizeMode: 'contain' }}
                            source={IMAGES.logo}
                        /> */}
                        <Image
                            style={{ height: 120, width: 250, resizeMode: 'contain' }}
                            source={IMAGES.tradesetuLogo}
                        />
                    </View>
                    <View style={{ marginBottom: 20 }}>
                        <Text style={{ ...FONTS.h3 }}>Create account Free</Text>
                        <Text style={{ ...FONTS.font }}>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor </Text>
                    </View>

                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={{ ...FONTS.font, marginBottom: 8, color: COLORS.title, fontWeight: '600' }}>Company Name</Text>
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
                                <FeatherIcon name="briefcase" size={20} color={'#8E24AA'} />
                            </View>
                            <TextInput
                                style={{ flex: 1, ...FONTS.font, color: COLORS.title }}
                                onFocus={() => setisFocused(true)}
                                onBlur={() => setisFocused(false)}
                                placeholder='Type Company Name Here'
                                placeholderTextColor={COLORS.label}
                                value={companyName}
                                onChangeText={setCompanyName}
                                editable={!isLoading}
                            />
                        </View>
                    </View>
                    <View style={GlobalStyleSheet.inputGroup}>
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
                            <View style={{
                                height: 40,
                                width: 40,
                                borderRadius: 10,
                                backgroundColor: '#F3E5F5',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginRight: 10
                            }}>
                                <FeatherIcon name="mail" size={20} color={'#8E24AA'} />
                            </View>
                            <TextInput
                                style={{ flex: 1, ...FONTS.font, color: COLORS.title }}
                                onFocus={() => setisFocused(true)}
                                onBlur={() => setisFocused(false)}
                                placeholder='Type Email Here'
                                placeholderTextColor={COLORS.label}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType='email-address'
                                autoCapitalize='none'
                                editable={!isLoading}
                            />
                        </View>
                    </View>
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={{ ...FONTS.font, marginBottom: 8, color: COLORS.title, fontWeight: '600' }}>Password</Text>
                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            backgroundColor: '#FAFAFA',
                            borderWidth: 1,
                            borderColor: isFocused2 ? COLORS.primary : '#E0E0E0',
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
                                <FeatherIcon name="lock" size={20} color={'#8E24AA'} />
                            </View>
                            <TextInput
                                style={{ flex: 1, ...FONTS.font, color: COLORS.title }}
                                onFocus={() => setisFocused2(true)}
                                onBlur={() => setisFocused2(false)}
                                secureTextEntry={handlePassword}
                                placeholder='Type Password Here'
                                placeholderTextColor={COLORS.label}
                                value={password}
                                onChangeText={setPassword}
                                editable={!isLoading}
                            />
                            <TouchableOpacity
                                onPress={() => setHandlePassword(!handlePassword)}
                                style={{ padding: 5 }}
                            >
                                {handlePassword ?
                                    <FeatherIcon name='eye' color={COLORS.secondary} size={20} />
                                    :
                                    <FeatherIcon name='eye-off' color={COLORS.secondary} size={20} />
                                }
                            </TouchableOpacity>
                        </View>
                    </View>
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={{ ...FONTS.font, marginBottom: 8, color: COLORS.title, fontWeight: '600' }}>Confirm Password</Text>
                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            backgroundColor: '#FAFAFA',
                            borderWidth: 1,
                            borderColor: isFocused3 ? COLORS.primary : '#E0E0E0',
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
                                <FeatherIcon name="lock" size={20} color={'#8E24AA'} />
                            </View>
                            <TextInput
                                style={{ flex: 1, ...FONTS.font, color: COLORS.title }}
                                onFocus={() => setisFocused3(true)}
                                onBlur={() => setisFocused3(false)}
                                secureTextEntry={handlePassword2}
                                placeholder='Confirm Password'
                                placeholderTextColor={COLORS.label}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                editable={!isLoading}
                            />
                            <TouchableOpacity
                                onPress={() => setHandlePassword2(!handlePassword2)}
                                style={{ padding: 5 }}
                            >
                                {handlePassword2 ?
                                    <FeatherIcon name='eye' color={COLORS.secondary} size={20} />
                                    :
                                    <FeatherIcon name='eye-off' color={COLORS.secondary} size={20} />
                                }
                            </TouchableOpacity>
                        </View>
                    </View>

                    <CustomButton
                        onPress={handleRegister}
                        title={isLoading ? "Registering..." : "Register"}
                        disabled={isLoading}
                    />
                    {isLoading && (
                        <View style={{ marginTop: 10, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                        </View>
                    )}
                    <Text style={{ ...FONTS.font, marginTop: 15 }}>By tapping "Sign Up" you accept our terms and condition.</Text>

                    <View style={{ marginTop: 20 }}>
                        <Text style={{ ...FONTS.font, color: COLORS.title, textAlign: 'center', marginBottom: 12 }}>Already have an account?</Text>
                        <CustomButton
                            onPress={() => props.navigation.navigate('SignIn')}
                            outline
                            title="Continue with email" />

                        {/* <View
                            style={{
                                flexDirection: 'row',
                                marginVertical: 15,
                            }}
                        >
                            <TouchableOpacity
                                style={{
                                    borderWidth: 1,
                                    height: 50,
                                    borderRadius: SIZES.radius,
                                    borderColor: COLORS.borderColor,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flex: 1,
                                    marginRight: 10,
                                }}
                            >
                                <Image style={{ height: 22, width: 22 }} source={IMAGES.google} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={{
                                    height: 50,
                                    borderRadius: SIZES.radius,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: '#305CCD',
                                    flex: 1,
                                    marginLeft: 10,
                                }}
                            >
                                <FontAwesome5Brands color={'#fff'} name='facebook' size={22} />
                            </TouchableOpacity>
                        </View> */}
                    </View>

                </View>
            </ScrollView>
        </SafeAreaView>
    );
};


export default SignUp;