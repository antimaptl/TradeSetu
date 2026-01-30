import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS, ICONS, SIZES } from '../../constants/theme';
import { SvgXml } from 'react-native-svg';

const CustomInput = (props) => {


    const [passwordShow, setPasswordShow] = useState(true);

    const handndleShowPassword = () => {
        setPasswordShow(!passwordShow);
    }

    return (
        <>
            <View style={{ position: 'relative', justifyContent: 'center' }}>
                <View style={{
                    position: 'absolute',
                    left: props.iconPosition === 'right' ? undefined : 20,
                    right: props.iconPosition === 'right' ? 20 : undefined,
                    height: '100%',
                    justifyContent: 'center',
                    zIndex: 1,
                }}>
                    {props.icon && props.icon}
                </View>
                <TextInput
                    secureTextEntry={props.type === "password" ? passwordShow : false}
                    style={[{
                        ...FONTS.font,
                        fontSize: 16,
                        borderWidth: 1,
                        color: COLORS.title,
                        borderColor: COLORS.borderColor,
                        borderRadius: SIZES.radius,
                        paddingVertical: 10,
                        paddingHorizontal: 15,
                    }, props.icon && (props.iconPosition === 'right' ? {
                        paddingRight: 50,
                    } : {
                        paddingLeft: 50,
                    }), props.type === "password" && {
                        paddingRight: 50,
                    }, props.inputLg && {
                        paddingVertical: 18,
                    }, props.inputSm && {
                        paddingVertical: 7,
                    }, props.inputRounded && {
                        borderRadius: 30,
                    }, props.inputBorder && {
                        borderWidth: 0,
                        borderBottomWidth: 1,
                        borderRadius: 0,
                    }]}
                    placeholderTextColor={COLORS.text}
                    placeholder={props.placeholder}
                    onChangeText={props.onChangeText}
                    {...props}
                    value={props.value}
                />
                {props.type === "password" &&
                    <TouchableOpacity
                        accessible={true}
                        accessibilityLabel="Password"
                        accessibilityHint="Password show and hidden"
                        onPress={() => handndleShowPassword()}
                        style={styles.eyeIcon}>
                        <SvgXml
                            xml={passwordShow ? ICONS.eyeClose : ICONS.eyeOpen}
                        />
                    </TouchableOpacity>
                }
            </View>
        </>
    );
};

const styles = StyleSheet.create({

    eyeIcon: {
        position: 'absolute',
        height: '100%',
        width: 50,
        alignItems: 'center',
        justifyContent: 'center',
        right: 0,
        zIndex: 1,
        top: 0,
    }
})

export default CustomInput;