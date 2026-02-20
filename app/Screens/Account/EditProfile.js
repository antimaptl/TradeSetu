import React, { useState, useEffect } from 'react';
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
    ActivityIndicator,
    Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import FeatherIcon from 'react-native-vector-icons/Feather';
import Octicons from 'react-native-vector-icons/Octicons';
import CustomButton from '../../components/CustomButton';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, IMAGES } from '../../constants/theme';
import Header from '../../layout/Header';
import axiosInstance from '../../services/api/axiosInstance';
import { COMPANY_USER_ENDPOINTS } from '../../constants/apiEndpoints';
import { useNavigation } from '@react-navigation/native';

const EditProfile = (props) => {
    const navigation = useNavigation();
    const [isFocused, setisFocused] = useState(false);
    const [isFocused2, setisFocused2] = useState(false);
    const [isFocused3, setisFocused3] = useState(false);

    // Form State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setIsLoading(true);
        try {
            const response = await axiosInstance.get(COMPANY_USER_ENDPOINTS.GET_COMPANY_USER_PROFILE);
            if (response.data) {
                setName(response.data.name || '');
                setEmail(response.data.email || '');
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
            Alert.alert('Error', 'Failed to load profile details');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateProfile = async () => {
        if (!name || !email) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                name: name,
                email: email
            };
            const response = await axiosInstance.put(COMPANY_USER_ENDPOINTS.GET_COMPANY_USER_PROFILE, payload);
            Alert.alert('Success', 'Profile updated successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            console.error('Update Profile Error:', error);
            const msg = error.response?.data?.message || 'Failed to update profile';
            Alert.alert('Error', msg);
        } finally {
            setIsSubmitting(false);
        }
    };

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

    if (isLoading) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </SafeAreaView>
        );
    }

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
                                    {/* <TouchableOpacity style={styles.editIconBtn}>
                                        <Octicons name="pencil" size={14} color={COLORS.white} />
                                    </TouchableOpacity> */}
                                </View>
                                <Text style={{ ...FONTS.h5, color: COLORS.title, fontWeight: '700', marginTop: 10 }}>{name}</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.text, opacity: 0.8 }}>Change Profile Picture</Text>
                            </View>
                        </LinearGradient>

                        {/* Form Fields */}
                        <View style={{ marginTop: 20 }}>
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
                        </View>

                        <View style={{ marginTop: 10 }}>
                            <CustomButton
                                title={isSubmitting ? 'Updating...' : 'Save Details'}
                                onPress={handleUpdateProfile}
                                disabled={isSubmitting}
                            />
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