import Svg, { Defs, G, Path, ClipPath, Rect, LinearGradient, Stop } from 'react-native-svg';
import { IconProps } from '.';

const ProPlanIcon1Icon = (props: IconProps) => {
  const { color = '#D83232', width = 20, height = 20 } = props;
  return (
    <Svg width={width} height={height} viewBox='0 0 20 20' fill='none' {...props}>
      <G clipPath='url(#clip0_2153_2911)'>
        <Path
          d='M9.99996 18.3334C14.6023 18.3334 18.3333 14.6025 18.3333 10.0001C18.3333 5.39771 14.6023 1.66675 9.99996 1.66675C5.39759 1.66675 1.66663 5.39771 1.66663 10.0001C1.66663 14.6025 5.39759 18.3334 9.99996 18.3334Z'
          stroke='url(#paint0_linear_2153_2911)'
          strokeWidth={1.66667}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M10 5V10L13.3333 11.6667'
          stroke='url(#paint1_linear_2153_2911)'
          strokeWidth={1.66667}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </G>
      <Defs>
        <LinearGradient
          id='paint0_linear_2153_2911'
          x1={8.95829}
          y1={3.40286}
          x2={18.6902}
          y2={12.121}
          gradientUnits='userSpaceOnUse'>
          <Stop offset={0.158654} stopColor='#9E58FF' />
          <Stop offset={1} stopColor='#3D7FFF' />
        </LinearGradient>
        <LinearGradient
          id='paint1_linear_2153_2911'
          x1={11.4583}
          y1={5.69444}
          x2={14.3805}
          y2={7.00331}
          gradientUnits='userSpaceOnUse'>
          <Stop offset={0.158654} stopColor='#9E58FF' />
          <Stop offset={1} stopColor='#3D7FFF' />
        </LinearGradient>
        <ClipPath id='clip0_2153_2911'>
          <Rect width={20} height={20} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default ProPlanIcon1Icon;
