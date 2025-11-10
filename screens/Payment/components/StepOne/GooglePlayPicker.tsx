import * as React from 'react';
import { TouchableOpacity } from 'react-native';
import Box from '@/components/Box';
import Typography from '@/components/Typography';
import { PurchasesPackage } from 'react-native-purchases';

type Props = {
  packages: PurchasesPackage[];
  selected?: PurchasesPackage | null;
  onSelect: (p: PurchasesPackage) => void;
};

const GooglePlayPicker: React.FC<Props> = ({ packages, selected, onSelect }) => {
  return (
    <Box gap={12}>
      {packages.map((p) => (
        <TouchableOpacity key={p.identifier} onPress={() => onSelect(p)}>
          <Box
            borderWidth={1}
            borderColor={selected?.identifier === p.identifier ? '#1562F8' : '#E3E5EB'}
            borderRadius={12}
            padding={14}
            gap={6}
            backgroundColor={'#E3E5EB'}
          >
            <Typography fontWeight={700}>
              {prettyName(p.identifier, p.product?.subscriptionPeriod)}
            </Typography>
            <Typography>{p.product?.priceString}</Typography>
          </Box>
        </TouchableOpacity>
      ))}
    </Box>
  );
};

function prettyName(id?: string, iso?: string) {
  if (id === '$rc_monthly') return '1 Month';
  if (id === '$rc_three_month') return '3 Months';
  if (id === '$rc_six_month') return '6 Months';
  if (iso?.includes('P1M')) return '1 Month';
  if (iso?.includes('P3M')) return '3 Months';
  if (iso?.includes('P6M')) return '6 Months';
  return 'Plan';
}

export default GooglePlayPicker;
