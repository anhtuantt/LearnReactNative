import React, { useCallback, useEffect, useState, memo, useRef } from 'react';
import { Linking, Platform, TouchableOpacity } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import ToggleSwitch from 'toggle-switch-react-native';

import { defiNotifyRequest } from '@/app/api';
import Box from '@/components/Box';
import Icons from '@/components/Icons';
import LayoutScreen from '@/components/LayoutScreen';
import Typography from '@/components/Typography';
import ScrollAble from '../Home/components/ScrollAble';
import { handleDeviceIdStorage } from '@/utils/helpers';
import PlanProIcon from '@/components/Icons/PlanProIcon';
import ProPlanIcon1Icon from '@/components/Icons/ProPlanIcon1Icon';
import ProPlanIcon2Icon from '@/components/Icons/ProPlanIcon2Icon';
import ProPlanIcon3Icon from '@/components/Icons/ProPlanIcon3Icon';
import ButtonPrimary from '@/components/Button/ButtonPrimary';
import { ToastShow } from '@/components/Toast';
import Purchases, { PurchasesOfferings, PurchasesPackage } from 'react-native-purchases';
import { ENTITLEMENT_ID, ENTITLEMENT_ID_GG, REVENUECAT_API_KEY, REVENUECAT_API_KEY_GG } from '@/configs/envConfigs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { RouteName } from '@/app/routes/routeConfigs';
import { useNavigation, NavigationProp } from '@react-navigation/native';

interface SettingItemProps {
  icon: React.ComponentType<any>;
  title: string;
  subtitle: string;
  onPress?: () => void;
}

const SettingItem = memo(({ icon: Icon, title, subtitle, onPress }: SettingItemProps) => (
  <TouchableOpacity onPress={onPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
    <Box flexDirection='row' alignItems='center' gap={10} marginBottom={16}>
      <Icon />
      <Box>
        <Typography color='white'>{title}</Typography>
        <Typography color='#9197B0'>{subtitle}</Typography>
      </Box>
    </Box>
  </TouchableOpacity>
));

const SettingScreenNew: React.FC = () => {
  const { SubscriptionIcon, SpeechIcon, RateIcon, LanguageIcon, InfoVersionIcon, ContactIcon, ClearCacheIcon } = Icons;
  const versionName = DeviceInfo.getVersion();
  const navigation = useNavigation<NavigationProp<any>>();
  
  const [offerings, setOfferings] = useState<PurchasesOfferings>();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isTestnet, setIsTestnet] = useState(false);
  const [subscriptionInfo, setSubscriptionInfo] = useState();
  const [hydrated, setHydrated] = useState(false);
  const mountedRef = useRef(true);
  const getSettingData = useCallback(async () => {
    try {
      const deviceId = await handleDeviceIdStorage();
      const res = await defiNotifyRequest.getSettingInfo({ device_id: deviceId });
      if (res?.data && mountedRef.current) {
        setIsTestnet(res.data.is_testnet === 1);
      }

      const subscriptionInfoStr = await AsyncStorage.getItem('subscriptionInfo');
      const parsed = subscriptionInfoStr ? JSON.parse(subscriptionInfoStr) : null;
      if (mountedRef.current) setSubscriptionInfo(parsed);
    } catch (error) {
      console.warn('Failed to load settings', error);
    } finally {
      if (mountedRef.current) setHydrated(true);
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await getSettingData();
    } finally {
      setIsRefreshing(false);
    }
  }, [getSettingData]);

  const handleToggle = useCallback(async (nextValue: boolean) => {
    setIsTestnet(nextValue);
    try {
      const deviceId = await handleDeviceIdStorage();
      await defiNotifyRequest.updateSetting({ device_id: deviceId, is_testnet: nextValue ? 1 : 0 });
    } catch (error) {
      console.error('Toggle update failed', error);
      setIsTestnet(prev => !prev);
    }
  }, []);

  useEffect(() => {
    getSettingData();
    return () => {
      mountedRef.current = false; // avoid setState on unmounted
    };
  }, [getSettingData]);

  useFocusEffect(
    useCallback(() => {
      setHydrated(true);
      void getSettingData();
    }, [getSettingData]),
  );

  useEffect(() => {
    const setupPurchases = async () => {
      Purchases.configure({
        apiKey: Platform.OS === 'ios' ? REVENUECAT_API_KEY : REVENUECAT_API_KEY_GG,
      });
      try {
        const offerings = await Purchases.getOfferings();
        setOfferings(offerings);
      } catch (error) {
        ToastShow({ title: JSON.stringify(error), type: 'error' });
      }
    };

    Platform.OS === 'android' && void setupPurchases();
  }, []);

  const purchaseFirstPackage = useCallback(async () => {
    if (!offerings?.current) {
      ToastShow({ title: 'No default offering available' });
      return;
    }
    const { availablePackages } = offerings.current;
    let index = 0;
    const pkg: PurchasesPackage = availablePackages[index];
    if (!pkg) {
      ToastShow({ title: 'Requested package not available' });
      return;
    }
    try {
      const pur_res = await Purchases.purchasePackage(pkg);
      const isActive =
        !!pur_res.customerInfo.entitlements.active[Platform.OS == 'ios' ? ENTITLEMENT_ID : ENTITLEMENT_ID_GG];

      if (isActive) {
        const device_id = await handleDeviceIdStorage();
        defiNotifyRequest
          .updateSubscription({ device_id, plan: 'pro' })
          .then(async res => {
            const subscriptionInfoStr = await AsyncStorage.getItem('subscriptionInfo');
            const subscriptionInfo = subscriptionInfoStr ? JSON.parse(subscriptionInfoStr) : {};
            const newSubscriptionInfo = {
              ...subscriptionInfo,
              plan: 'pro',
            };
            await AsyncStorage.setItem('subscriptionInfo', JSON.stringify(newSubscriptionInfo));
            ToastShow({ title: 'Payment successful!' });
          })
          .catch(() => {
            ToastShow({ title: 'error!', type: 'error' });
          });
      } else {
        ToastShow({ title: `Purchase succeeded but entitlement "${ENTITLEMENT_ID}" is inactive` });
      }
    } catch (e: any) {
      if (!e.userCancelled) ToastShow({ title: e.message, type: 'error' });
    }
  }, [offerings]);

  return (
    <LayoutScreen screenName='Account' isShowBackBtn flex={1} paddingHeader={10}>
      <Box backgroundColor='#0C0C16' flex={1} padding={10}>
        <ScrollAble handleRefresh={handleRefresh} isRefreshing={isRefreshing}>
          {hydrated &&
            Platform.OS === 'android' &&
            ((subscriptionInfo as any)?.plan === 'pro' ? (
              <LinearGradient
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                colors={['#9E58FF', '#3D7FFF']}
                style={{
                  padding: 2,
                  borderRadius: 12,
                  marginBottom: 16,
                }}>
                <Box
                  flexDirection='row'
                  gap={16}
                  padding={16}
                  borderWidth={2}
                  borderRadius={12}
                  backgroundColor={'#1D1D29'}>
                  <Box>
                    <PlanProIcon />
                  </Box>
                  <Box>
                    <Box>
                      <Typography color='#fff' fontSize={20}>
                        DefiNotify Pro
                      </Typography>
                    </Box>
                    <Typography color='#9197B0'>
                      Service <Typography color='#fff'>Position health</Typography>
                    </Typography>
                    <Typography color='#9197B0'>
                      Latest update <Typography color='#fff'>2024-05-13 15:13:51</Typography>
                    </Typography>
                  </Box>
                </Box>
              </LinearGradient>
            ) : (
              <Box backgroundColor={'#fff'} borderRadius={16} padding={20} gap={24} marginBottom={16}>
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
                <ButtonPrimary flex={1} 
                               title='Upgrade to Pro' 
                               borderRadius={8} 
                               onPressCustom={() =>
                               navigation.navigate(RouteName.Payment, {
                                  order_no: '',
                                  source: 'Home_page',
                                })
                              }
                />
              </Box>
            ))}
          <Typography color='#1766FF'>General</Typography>
          <Box height={16} />

          <Box flexDirection='row' gap={16} marginBottom={16}>
            <Typography color='white'>Show all Testnets</Typography>
            <ToggleSwitch
              isOn={isTestnet}
              onColor='#1562F8'
              offColor='#4E4E5A'
              size='medium'
              useNativeDriver
              animationSpeed={50}
              trackOnStyle={{ borderWidth: 0 }}
              trackOffStyle={{ borderWidth: 0 }}
              thumbOnStyle={{ elevation: 2 }}
              thumbOffStyle={{ elevation: 2 }}
              onToggle={handleToggle}
            />
          </Box>

          <SettingItem icon={ClearCacheIcon} title='Clear Cache' subtitle='History Notification' />
          <SettingItem icon={SpeechIcon} title='Speech settings' subtitle='Default' />
          <SettingItem icon={LanguageIcon} title='Language' subtitle='English' />

          <Box height={1} backgroundColor='#333743' marginVertical={8} />

          <Typography color='#1766FF'>Information</Typography>
          <Box height={16} />

          <SettingItem icon={SubscriptionIcon} title='Subscription' subtitle='Manage subscriptions' />
          <SettingItem icon={InfoVersionIcon} title='Version' subtitle={`DefiNotify v.${versionName}`} />
          <SettingItem
            icon={ContactIcon}
            onPress={() => Linking.openURL('https://www.cryptonotifycentral.com/contact/')}
            title='Contact'
            subtitle='CryptoNotifyCentral'
          />
          <SettingItem
            icon={RateIcon}
            title='Rate us'
            subtitle={Platform.OS == 'ios' ? 'on Apple Store' : 'on Google Play'}
          />
        </ScrollAble>
      </Box>
    </LayoutScreen>
  );
};

export default SettingScreenNew;
