import { forwardRef, useState } from 'react';
import { KeyboardType, TextInput as RNTextInput, TextInputProps } from 'react-native';
import Typography from '../Typography';
import Box from '../Box';
import { TouchableOpacity } from 'react-native-gesture-handler';

interface ITextInputProps extends TextInputProps {
  label?: string | undefined;
  defaultValue?: string;
  value?: string | undefined;

  maxLength?: number | undefined;
  isPassword?: boolean;
  onChangeText: (text: string) => void;
  onPressEndIcon?: () => void;

  //styleCSS & Icons
  height?: number;
  width?: number | `${number}%`;
  bgColor?: string;
  borderColor?: string;
  textColor?: string;
  borderRadius?: number;
  endIcon?: JSX.Element | Array<JSX.Element> | undefined;
  startIcon?: JSX.Element | Array<JSX.Element> | undefined;
  editable?: boolean;
  keyboardType?: KeyboardType;
  placeholder?: string;
  placeholderTextColor?: string;
  isShowCloseIcon?: boolean;
  borderWidth?: number;
}

const TextInput = ({ ...props }: ITextInputProps, ref: any) => {
  const {
    defaultValue,
    startIcon,
    endIcon,
    height = 40,
    width,
    borderRadius = 4,
    bgColor,
    borderColor = 'lightgray',
    textColor = '#000',
    placeholderTextColor = 'gray',
    onChangeText,
    label = undefined,
    placeholder = '',
    maxLength = undefined,
    editable = true,
    keyboardType = 'default',
    value = undefined,
    borderWidth = 1,
    onPressEndIcon,
  } = props;
  const [isFocus, setIsFocus] = useState(false);

  const handleBlur = () => {
    setIsFocus(false);
  };

  const handleFocus = () => {
    setIsFocus(true);
  };

  const handleOnChangeValue = (value: any) => {
    onChangeText(value);
  };

  return (
    <Box>
      {label && <Typography marginBottom={8}>{label}</Typography>}
      <Box
        height={height}
        width={width}
        borderRadius={borderRadius}
        backgroundColor={isFocus ? '#FFFFFF' : bgColor}
        borderColor={isFocus ? '#1E3D61' : borderColor}
        borderWidth={borderWidth}
        flexDirection='row'
        alignItems='center'
        justifyContent='space-between'>
        {startIcon && <Box marginLeft={8}>{startIcon}</Box>}
        <Box flex={1}>
          <RNTextInput
            style={{ color: textColor }}
            placeholder={placeholder}
            placeholderTextColor={placeholderTextColor}
            value={value ?? defaultValue}
            onBlur={handleBlur}
            onChangeText={handleOnChangeValue}
            onFocus={handleFocus}
            maxLength={maxLength}
            editable={editable}
            keyboardType={keyboardType}
            ref={ref}
          />
        </Box>
        {endIcon && (
          <Box marginRight={8}>
            <TouchableOpacity onPress={onPressEndIcon}>{endIcon}</TouchableOpacity>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default forwardRef(TextInput);
