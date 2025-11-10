import Svg, { Defs, G, Path, ClipPath, Rect, LinearGradient, Stop } from 'react-native-svg';
import { IconProps } from '.';

const PlanProIcon = (props: IconProps) => {
  const { color = '#D83232', width = 65, height = 64 } = props;
  return (
    <Svg width={width} height={height} viewBox='0 0 65 64' fill='none' {...props}>
      <Rect x={5} y={4} width={56} height={56} rx={28} fill='url(#paint0_linear_2153_2904)' />
      <Path
        d='M32.9999 20.3333C32.7412 20.3337 32.487 20.4003 32.2617 20.5267C32.0364 20.6532 31.8476 20.8351 31.7134 21.0552L25.9644 31L18.9912 24.6408C18.7474 24.4844 18.4635 24.4014 18.1734 24.4015C17.8834 24.4017 17.5996 24.4851 17.356 24.6418C17.1124 24.7984 16.9194 25.0216 16.8001 25.2846C16.6809 25.5476 16.6404 25.8393 16.6835 26.1246L19.156 42.3887C19.2094 42.7435 19.3888 43.0675 19.6617 43.3019C19.9346 43.5364 20.283 43.6658 20.6435 43.6666H45.3543C45.7149 43.6658 46.0632 43.5364 46.3361 43.3019C46.609 43.0675 46.7884 42.7435 46.8418 42.3887L49.3163 26.1266C49.3599 25.8411 49.3198 25.5492 49.2007 25.2858C49.0816 25.0225 48.8886 24.7989 48.645 24.642C48.4013 24.4851 48.1172 24.4016 47.827 24.4013C47.5367 24.4011 47.2526 24.4842 47.0086 24.6408L40.0354 31L34.2864 21.0552C34.1522 20.8351 33.9634 20.6532 33.7381 20.5267C33.5128 20.4003 33.2586 20.3337 32.9999 20.3333Z'
        fill='white'
        fillOpacity={0.82}
      />
      <Defs>
        <LinearGradient
          id='paint0_linear_2153_2904'
          x1={29.5}
          y1={9.83333}
          x2={62.1993}
          y2={39.1264}
          gradientUnits='userSpaceOnUse'>
          <Stop offset={0.158654} stopColor='#9E58FF' />
          <Stop offset={1} stopColor='#3D7FFF' />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};

export default PlanProIcon;
