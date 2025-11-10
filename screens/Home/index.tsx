import { defiNotifyRequest } from '@/app/api';
import { RouteName } from '@/app/routes/routeConfigs';
import Box from '@/components/Box';
import ButtonPrimary from '@/components/Button/ButtonPrimary';
import Images from '@/components/Images';
import LayoutScreen from '@/components/LayoutScreen';
import { ToastShow } from '@/components/Toast';
import { ENTITLEMENT_ID, ENTITLEMENT_ID_GG, REVENUECAT_API_KEY, REVENUECAT_API_KEY_GG } from '@/configs/envConfigs';
import QRScannerScreen from '@/containers/Camera/QRScannerScreen';
import { colors } from '@/features/system/theme/configs/colors';
import { handleDeviceIdStorage } from '@/utils/helpers';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationProp, useNavigation, useRoute } from '@react-navigation/native';
import { useRealm } from '@realm/react';
import { useCallback, useEffect, useState } from 'react';
import { ImageBackground, Modal, Platform, Pressable, StyleSheet } from 'react-native';
import Purchases, { PurchasesOfferings, PurchasesPackage } from 'react-native-purchases';
import { useCameraPermission } from 'react-native-vision-camera';
import DefiFeature from './components/DefiFeature';
import DefiLogoAndMessage from './components/DefiLogoAndMessage';
import Header from './components/Header';
import QuickAccess from './components/QuickAccess';
import ScrollAble from './components/ScrollAble';
import YourRegistration from './components/YourRegistration';
import PlanProIcon from '@/components/Icons/PlanProIcon';
import Typography from '@/components/Typography';
import ProPlanIcon1Icon from '@/components/Icons/ProPlanIcon1Icon';
import ProPlanIcon2Icon from '@/components/Icons/ProPlanIcon2Icon';
import ProPlanIcon3Icon from '@/components/Icons/ProPlanIcon3Icon';
import AlertLimitModal from './components/AlertLimitModal';

export interface IHomeScreenParams {
  is_show_unlock: number;
}

const HomeScreen = () => {
  const { HomeScreen, HomeScreenExpired } = Images;
  const realm = useRealm();
  const navigation: NavigationProp<any, any> = useNavigation();
  const [isExpired, setIsExpired] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [isShowUnClock, setIsShowUnClock] = useState(false);
  const [isShowUnClockLimit, setIsShowUnClockLimit] = useState(false);
  const [orderNoExpired, setOrderNoExpired] = useState<string>();
  const [subscriptionInfo, setSubscriptionInfo] = useState();
  const [countRegister, setCountRegister] = useState(0);
  const [offerings, setOfferings] = useState<PurchasesOfferings>();
  const params = useRoute().params as IHomeScreenParams;
  const handleRefresh = () => {
    setIsRefreshing(true);
    getSubscriptionInfo();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 100);
  };

  useEffect(() => {
    if (params?.is_show_unlock === 1) {
      setIsShowUnClock(true);
    }
  }, [params]);

  useEffect(() => {
    getSubscriptionInfo();
  }, []);

  const getSubscriptionInfo = async () => {
    const device_id = await handleDeviceIdStorage();
    const res = await defiNotifyRequest.getSubscriptionInfo({ device_id });
    if (res) {
      setSubscriptionInfo(res.data);
      await AsyncStorage.setItem('subscriptionInfo', JSON.stringify(res.data));
    }
  };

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

  const handleNewAlert = async () => {
    const subscriptionInfoStr = await AsyncStorage.getItem('subscriptionInfo');
    const subscriptionInfo = subscriptionInfoStr ? JSON.parse(subscriptionInfoStr) : null;
    if (countRegister > 0 && subscriptionInfo?.plan == 'free' && Platform.OS === 'android') {
      setIsShowUnClockLimit(true);
    } else {
      navigation.navigate(RouteName.CreateOrder);
    }
  };
  return (
    <LayoutScreen padding={0} nextScreen={RouteName.DeFiScreen}>
      <ImageBackground
        source={Platform.OS === 'android' && isExpired ? HomeScreenExpired : HomeScreen}
        style={{ width: '100%', height: '100%' }}>
        <Box flex={1} paddingHorizontal={12}>
          <AlertLimitModal
            visible={isShowUnClock}
            onClose={() => setIsShowUnClock(false)}
            onUpgrade={() => {
              navigation.navigate(RouteName.Payment, {
                order_no: '',   
                source: 'alert_limit',
              } as never);

              setIsShowUnClock(false);
            }}
          />

          <Modal
            transparent
            animationType='fade'
            visible={isShowUnClockLimit}
            onRequestClose={() => setIsShowUnClockLimit(false)}>
            <Pressable
              style={{
                ...StyleSheet.absoluteFillObject,
                backgroundColor: 'rgba(0, 0, 0, 0.50)',
              }}
              onPress={() => setIsShowUnClockLimit(false)}
            />

            <Box flex={1} padding={20} justifyContent='center' pointerEvents='box-none'>
              <Box backgroundColor={'#fff'} borderRadius={16} padding={20} gap={24}>
                <Box alignItems='center'>
                  <PlanProIcon />
                </Box>
                <Box alignItems='center'>
                  <Typography variant='h4'>You&apos;ve reached</Typography>
                  <Typography variant='h4'>your alert limit</Typography>
                </Box>
                <Box alignItems='center'>
                  <Typography>Your plan includes 1 active alert.</Typography>
                  <Typography>To add a new one, please delete</Typography>
                  <Typography>an existing alert or upgrade to Pro</Typography>
                  <Typography>for unlimited alerts.</Typography>
                </Box>
                <ButtonPrimary
                  onPressCustom={() => {
                      navigation.navigate(RouteName.Payment, {
                      order_no: '', 
                      source: 'defi_notify',
                    });
                    setIsShowUnClockLimit(false);
                  }}
                  title='Upgrade to Pro'
                  borderRadius={8}
                />
                <Box alignItems='center'>
                  <Pressable onPress={() => setIsShowUnClockLimit(false)}>
                    <Typography color='#1766FF'>Maybe Later</Typography>
                  </Pressable>
                </Box>
              </Box>
            </Box>
          </Modal>
          <ScrollAble handleRefresh={handleRefresh} isRefreshing={isRefreshing}>
            <Header subscriptionInfoPlan={(subscriptionInfo as any)?.plan} />
            <DefiLogoAndMessage
              isExpired={isExpired}
              isRegistered={isRegistered}
              orderNoExpired={orderNoExpired}
              subscriptionInfoPlan={(subscriptionInfo as any)?.plan}
              purchaseFirstPackage={purchaseFirstPackage}
            />
            <YourRegistration
              setIsExpired={setIsExpired}
              isRefreshing={isRefreshing}
              setIsRegistered={setIsRegistered}
              setOrderNoExpired={setOrderNoExpired}
              setCountRegister={setCountRegister}
            />
            <DefiFeature />
            <QuickAccess />
          </ScrollAble>
        </Box>
        <Box
          width={'100%'}
          padding={4}
          paddingHorizontal={32}
          justifyContent='center'
          alignItems='center'
          backgroundColor={colors.background.main}>
          <ButtonPrimary borderRadius={24} width={'100%'} onPressCustom={handleNewAlert} title='NEW ALERT' />
        </Box>
      </ImageBackground>
    </LayoutScreen>
  );
};

export default HomeScreen;
