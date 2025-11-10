import Svg, { Defs, G, Path, ClipPath, Rect, LinearGradient, Stop } from 'react-native-svg';
import { IconProps } from '.';

const ProPlanIcon2Icon = (props: IconProps) => {
  const { color = '#D83232', width = 20, height = 20 } = props;
  return (
    <Svg width={width} height={height} viewBox='0 0 20 20' fill='none' {...props}>
      <Path
        d='M12.5 14.1667H16.6667L15.4959 12.9959C15.1784 12.6784 15 12.2477 15 11.7987V9.16667C15 6.98964 13.6087 5.13757 11.6667 4.45118V4.16667C11.6667 3.24619 10.9205 2.5 10 2.5C9.07957 2.5 8.33337 3.24619 8.33337 4.16667V4.45118C6.39139 5.13757 5.00004 6.98964 5.00004 9.16667V11.7987C5.00004 12.2477 4.82166 12.6784 4.50415 12.9959L3.33337 14.1667H7.50004M12.5 14.1667V15C12.5 16.3807 11.3808 17.5 10 17.5C8.61933 17.5 7.50004 16.3807 7.50004 15V14.1667M12.5 14.1667H7.50004'
        stroke='url(#paint0_linear_2153_2914)'
        strokeWidth={1.66667}
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <Defs>
        <LinearGradient
          id='paint0_linear_2153_2914'
          x1={9.16671}
          y1={4.0625}
          x2={17.7547}
          y2={10.9011}
          gradientUnits='userSpaceOnUse'>
          <Stop offset={0.158654} stopColor='#9E58FF' />
          <Stop offset={1} stopColor='#3D7FFF' />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};

export default ProPlanIcon2Icon;
