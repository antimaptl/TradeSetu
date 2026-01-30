import React, { useState } from 'react';
import {
    SafeAreaView,
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    StyleSheet,
    Platform,
    TextInput
} from 'react-native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import Feather from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';

const UpdateChangeInTruck = ({ navigation, route }) => {

    // Attempt to get contract from route params
    const { contract } = route.params || {};

    // Form State
    const [changeDate, setChangeDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    const [placeOfChange, setPlaceOfChange] = useState('');
    const [oldTruckNumber, setOldTruckNumber] = useState('');
    const [newTruckNumber, setNewTruckNumber] = useState('');
    const [qualityShifted, setQualityShifted] = useState('');
    const [newDriverMobile, setNewDriverMobile] = useState('');
    const [reason, setReason] = useState('');

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setShowDatePicker(false);
            setChangeDate(selectedDate);
        } else {
            setShowDatePicker(false);
        }
    };

    const handleUpload = (method) => {
        alert(`${method} clicked for Supporting Documents`);
    }

    const handleSubmit = () => {
        alert("Truck Change Details Updated Successfully!");
        navigation.goBack();
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Update Change in Truck'} />

            <ScrollView contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 15, paddingTop: 15 }}>

                {/* Contract Summary */}
                {contract && (
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20, backgroundColor: '#EFF6FF', borderColor: '#BFDBFE', borderWidth: 1 }]}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            <View style={{ height: 32, width: 32, borderRadius: 8, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' }}>
                                <Feather name="file-text" size={16} color={COLORS.primary} />
                            </View>
                            <View>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Contract ID</Text>
                                <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{contract.id}</Text>
                            </View>
                        </View>
                    </View>
                )}

                {/* Main Form */}
                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Transfer Details</Text>

                    {/* Date of Change */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Date of Change</Text>
                        <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                            <View pointerEvents="none">
                                <CustomInput
                                    value={format(changeDate, 'yyyy-MM-dd')}
                                    icon={<Feather name="calendar" size={18} color="#f7bc3cff" />}
                                    iconPosition="right"
                                    editable={false}
                                />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Place of Change */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Place of Change</Text>
                        <CustomInput
                            placeholder="Enter Place"
                            value={placeOfChange}
                            onChangeText={setPlaceOfChange}
                            icon={<Feather name="map-pin" size={18} color="#e91d79ff" />}
                            iconPosition="right"
                        />
                    </View>

                    {/* Truck Details Row */}
                    <View style={{ flexDirection: 'row', gap: 15 }}>
                        <View style={[GlobalStyleSheet.inputGroup, { flex: 1 }]}>
                            <Text style={GlobalStyleSheet.label}>Old Truck No.</Text>
                            <CustomInput
                                placeholder="Old Truck"
                                value={oldTruckNumber}
                                onChangeText={setOldTruckNumber}
                                icon={<Feather name="truck" size={18} color="#6b7280" />}
                                iconPosition="right"
                            />
                        </View>
                        <View style={[GlobalStyleSheet.inputGroup, { flex: 1 }]}>
                            <Text style={GlobalStyleSheet.label}>New Truck No.</Text>
                            <CustomInput
                                placeholder="New Truck"
                                value={newTruckNumber}
                                onChangeText={setNewTruckNumber}
                                icon={<Feather name="truck" size={18} color="#90e91dff" />}
                                iconPosition="right"
                            />
                        </View>
                    </View>

                    {/* Quality Shifted */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Quality Shifted</Text>
                        <CustomInput
                            placeholder="Enter Quantity/Quality"
                            value={qualityShifted}
                            onChangeText={setQualityShifted}
                            icon={<Feather name="layers" size={18} color="#86c7f6ff" />}
                            iconPosition="right"
                        />
                    </View>

                    {/* New Driver Mobile */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>New Driver Mobile Number</Text>
                        <CustomInput
                            placeholder="Enter Mobile Number"
                            value={newDriverMobile}
                            onChangeText={setNewDriverMobile}
                            keyboardType="phone-pad"
                            maxLength={10}
                            icon={<Feather name="phone" size={18} color="#e98242ff" />}
                            iconPosition="right"
                        />
                    </View>

                    {/* Reason of Change */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Reason of Change</Text>
                        <TextInput
                            style={[GlobalStyleSheet.formControl, { height: 80, textAlignVertical: 'top', paddingTop: 10 }]}
                            placeholder="Enter Reason..."
                            placeholderTextColor={COLORS.label}
                            multiline={true}
                            value={reason}
                            onChangeText={setReason}
                        />
                    </View>

                </View>

                {/* Upload Section */}
                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20 }]}>
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 15 }}>Supporting Documents</Text>

                    <View style={{ marginBottom: 15 }}>
                        <Text style={{ ...FONTS.font, color: COLORS.text, marginBottom: 10 }}>Upload any proof or documents</Text>
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                            <TouchableOpacity
                                onPress={() => handleUpload('Camera')}
                                style={styles.uploadBtn}
                            >
                                <Feather name="camera" size={18} color={COLORS.primary} />
                                <Text style={styles.uploadBtnText}>Camera</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => handleUpload('Gallery')}
                                style={styles.uploadBtn}
                            >
                                <Feather name="upload" size={18} color={COLORS.primary} />
                                <Text style={styles.uploadBtnText}>Browse</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                    onPress={handleSubmit}
                    style={{
                        backgroundColor: COLORS.primary,
                        borderRadius: SIZES.radius,
                        paddingVertical: 15,
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'row',
                        gap: 10,
                        shadowColor: COLORS.primary,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.3,
                        shadowRadius: 5,
                        elevation: 5,
                    }}
                >
                    <Text style={{ ...FONTS.h6, color: COLORS.white }}>Submit Transfer Details</Text>
                    <Feather name="check" size={20} color={COLORS.white} />
                </TouchableOpacity>

            </ScrollView>

            {/* Date Picker */}
            {showDatePicker && (
                <DateTimePicker
                    value={changeDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                />
            )}

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    uploadBtn: {
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.primary,
        borderStyle: 'dashed',
        borderRadius: 8,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
        backgroundColor: '#F3F4F6'
    },
    uploadBtnText: {
        ...FONTS.font,
        color: COLORS.primary,
        fontWeight: '600'
    }
})

export default UpdateChangeInTruck;
