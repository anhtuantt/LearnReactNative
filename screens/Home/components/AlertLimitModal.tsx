// AlertLimitModal.tsx
import Box from '@/components/Box';
import ButtonPrimary from '@/components/Button/ButtonPrimary';
import PlanProIcon from '@/components/Icons/PlanProIcon';
import ProPlanIcon1Icon from '@/components/Icons/ProPlanIcon1Icon';
import ProPlanIcon2Icon from '@/components/Icons/ProPlanIcon2Icon';
import ProPlanIcon3Icon from '@/components/Icons/ProPlanIcon3Icon';
import Typography from '@/components/Typography';
import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet, GestureResponderEvent } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';

import { RouteName } from '@/app/routes/routeConfigs';
import { useNavigation, NavigationProp } from '@react-navigation/native';


type Props = {
  visible: boolean;
  onClose?: (e?: GestureResponderEvent) => void;
  onUpgrade?: (e?: GestureResponderEvent) => void;
};

export default function AlertLimitModal({ visible, onClose, onUpgrade }: Props) {
  const navigation = useNavigation<NavigationProp<any>>();
  return (
    <Modal transparent animationType='fade' visible={visible} onRequestClose={onClose}>
      <Pressable
        style={{
          ...StyleSheet.absoluteFillObject,
          backgroundColor: 'rgba(0, 0, 0, 0.50)',
        }}
        onPress={onClose}
      />

      <Box flex={1} padding={20} justifyContent='center' pointerEvents='box-none'>
        <Box backgroundColor={'#fff'} borderRadius={16} padding={20} gap={24}>
          <Box alignItems='center'>
            <PlanProIcon />
          </Box>
          <Box alignItems='center'>
            <Typography variant='h4'>Unlock Pro Plan</Typography>
          </Box>
          <Box gap={13}>
            <Box flexDirection='row' gap={8}>
              <ProPlanIcon1Icon />
              <Typography>Choose from 60s, 90s, 120s, and more</Typography>
            </Box>
            <Box flexDirection='row' gap={8}>
              <ProPlanIcon2Icon />
              <Typography>Create unlimited alerts</Typography>
            </Box>
            <Box flexDirection='row' gap={8}>
              <ProPlanIcon3Icon />
              <Typography>Monitor multiple wallets</Typography>
            </Box>
          </Box>
          <ButtonPrimary 
            onPressCustom={() =>
                            navigation.navigate(RouteName.Payment, {
                              order_no: '',
                              source: 'Home_page',
                            })
                          } 
            title='Upgrade to Pro' borderRadius={8} />
          <Box alignItems='center'>
            <Pressable onPress={onClose}>
              <Typography color='#1766FF'>Maybe Later</Typography>
            </Pressable>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
}
