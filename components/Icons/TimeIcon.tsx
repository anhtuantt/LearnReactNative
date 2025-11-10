import Svg, { Defs, G, Path, ClipPath, Rect, LinearGradient, Stop } from 'react-native-svg';
import { IconProps } from '.';

const TimeIcon = (props: IconProps) => {
  const { color = '#D83232', width = 20, height = 20 } = props;
  return (
    <Svg width={width} height={height} viewBox='0 0 20 20' fill='none' {...props}>
      <G clipPath='url(#clip0_2107_9350)'>
        <Path
          d='M9.99996 18.3333C14.6023 18.3333 18.3333 14.6023 18.3333 9.99996C18.3333 5.39759 14.6023 1.66663 9.99996 1.66663C5.39759 1.66663 1.66663 5.39759 1.66663 9.99996C1.66663 14.6023 5.39759 18.3333 9.99996 18.3333Z'
          stroke='#474D65'
          strokeWidth={1.66667}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M10 5V10L13.3333 11.6667'
          stroke='#474D65'
          strokeWidth={1.66667}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </G>
      <Defs>
        <ClipPath id='clip0_2107_9350'>
          <Rect width={20} height={20} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default TimeIcon;
