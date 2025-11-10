import React from 'react';
import { ScrollView } from 'react-native';
import LayoutScreen from '@/components/LayoutScreen';
import Box from '@/components/Box';
import Typography from '@/components/Typography';
import ButtonPrimary from '@/components/Button/ButtonPrimary';
import { useNavigation } from '@react-navigation/native';

const SubscriptionScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <LayoutScreen>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <Typography fontSize={18} fontWeight={700}>
          Choose your plan
        </Typography>
        <Box borderWidth={1} borderColor="#E3E5EB" borderRadius={12} padding={14} backgroundColor="#E3E5EB">
          <Typography>Placeholder screen is loaded.</Typography>
        </Box>
        <ButtonPrimary title="Close" onPressCustom={() => navigation.goBack()} borderRadius={12} />
      </ScrollView>
    </LayoutScreen>
  );
};

export default SubscriptionScreen;
