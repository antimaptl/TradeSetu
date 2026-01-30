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
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import FeatherIcon from "react-native-vector-icons/Feather";
import { useDispatch, useSelector } from 'react-redux';
import { loginRequest, clearLoginError } from '../../store/slices/auth/login';

const SignIn = (props) => {
    const dispatch = useDispatch();
    const { isLoading, error } = useSelector((state) => state.login);
    const { isAuthenticated } = useSelector((state) => state.auth);

    const [isFocused, setisFocused] = useState(false);
    const [isFocused2, setisFocused2] = useState(false);
    const [handlePassword, setHandlePassword] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Navigate to home when authenticated
    useEffect(() => {
        if (isAuthenticated) {
            props.navigation.navigate('DrawerNavigation');
        }
    }, [isAuthenticated]);

    // Show error alert
    useEffect(() => {
        if (error) {
            Alert.alert('Login Failed', error, [
                {
                    text: 'OK',
                    onPress: () => dispatch(clearLoginError()),
                },
            ]);
        }
    }, [error]);

    const handleLogin = () => {
        // Basic validation
        if (!email.trim()) {
            Alert.alert('Validation Error', 'Please enter your email');
            return;
        }
        if (!password.trim()) {
            Alert.alert('Validation Error', 'Please enter your password');
            return;
        }

        // Dispatch login action
        dispatch(loginRequest({ email: email.trim(), password }));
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
                        <Text style={{ ...FONTS.h3 }}>Welcome back!</Text>
                        <Text style={{ ...FONTS.font }}>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor </Text>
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
                    <CustomButton
                        onPress={handleLogin}
                        title={isLoading ? "Logging in..." : "Login"}
                        disabled={isLoading}
                    />
                    {isLoading && (
                        <View style={{ marginTop: 10, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                        </View>
                    )}
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginTop: 15,
                        }}
                    >
                        <Text style={{ ...FONTS.font }}>Forgot password?</Text>
                        <TouchableOpacity
                            onPress={() => props.navigation.navigate('ResetPassword')}
                        >
                            <Text style={{ ...FONTS.fontLg, color: COLORS.primary }}>Reset here</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={{ marginTop: 20 }}>
                        <Text style={{ ...FONTS.font, color: COLORS.title, textAlign: 'center', marginBottom: 12 }}>Don’t have an account?</Text>
                        <CustomButton
                            onPress={() => props.navigation.navigate('SignUp')}
                            outline
                            title="Register now" />

                    </View>

                </View>
            </ScrollView>
        </SafeAreaView>
    );
};


export default SignIn;