import { defiNotifyRequest } from '@/app/api';
import Box from '@/components/Box';
import ButtonPrimary from '@/components/Button/ButtonPrimary';
import ButtonSync from '@/components/Button/ButtonSync';
import Icons from '@/components/Icons';
import Images from '@/components/Images';
import LayoutScreen from '@/components/LayoutScreen';
import { ToastShow } from '@/components/Toast';
import Typography from '@/components/Typography';
import { ENTITLEMENT_ID, ENTITLEMENT_ID_GG, REVENUECAT_API_KEY, REVENUECAT_API_KEY_GG } from '@/configs/envConfigs';
import { EINotificationType, INotification, Notification } from '@/features/database/model/Notification';
import { handleDeviceIdStorage } from '@/utils/helpers';
import { NavigationProp, useNavigation, useRoute } from '@react-navigation/native';
import { useRealm } from '@realm/react';
import React, { useCallback, useEffect, useState } from 'react';
import { ImageBackground, Platform, ScrollView } from 'react-native';
import Purchases, { PurchasesOfferings, PurchasesPackage } from 'react-native-purchases';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PaymentSelect from './components/PaymentSelect';
import StepOne from './components/StepOne';
import StepTwo from './components/StepTwo';
import { PaymentFastContextProvider, usePaymentSelector } from './context';
import { EPaymentMethod, EPaymentStep } from './types';

export interface IPaymentScreenParams {
  order_no: string;
}
export interface IPaymentData {
  order_no: string;
  platform: string;
  price: number;
  service: string;
  wallet: string;
  chain: string;
}

const PaymentScreen = () => {
  const { ArrowLeftIcon } = Icons;
  const { PaymentBackground } = Images;
  const currentStep = usePaymentSelector('currentStep');
  const paymentMethod = usePaymentSelector('paymentMethod');
  const [hasChoosePayment, setHasChoosePayment] = useState(false);
  const duration = usePaymentSelector('duration');
  const [offerings, setOfferings] = useState<PurchasesOfferings>();
  const navigation: NavigationProp<any, any> = useNavigation();
  const params = useRoute().params as IPaymentScreenParams;
  const order_no = params?.order_no;
  const realm = useRealm();
  const insets = useSafeAreaInsets();

  const handlePrev = () => {
    currentStep.set(EPaymentStep.STEP_ONE);
  };
  const handleNext = () => {
    currentStep.set(EPaymentStep.STEP_TWO);
  };
  const handleDone = () => {
    currentStep.set(EPaymentStep.STEP_TWO);
  };

  useEffect(() => {
    // Configure RevenueCat Purchases based on the platform
    const setupPurchases = async () => {
      Purchases.configure({
        apiKey: Platform.OS === 'ios' ? REVENUECAT_API_KEY : REVENUECAT_API_KEY_GG,
      });

      // // Enable debug logs for development
      // void Purchases.setDebugLogsEnabled(true);

      // // Fetch user info
      // try {
      //   const customerInfo = await Purchases.getCustomerInfo();
      //   if (customerInfo) {
      //     console.log('Customer info:', customerInfo.entitlements.active[ENTITLEMENT_ID]);
      //   }
      // } catch (error) {
      //   console.error('Error fetching customer info:', error);
      // }

      // Fetch offerings and set packages
      try {
        const offerings = await Purchases.getOfferings();
        console.log('offerings: ', offerings?.current?.availablePackages);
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
    let index = 2;
    if (duration.get === 3) index = 1;
    else if (duration.get === 6) index = 0;
    console.log('availablePackages: ', availablePackages);
    const pkg: PurchasesPackage = availablePackages[index];
    if (!pkg) {
      ToastShow({ title: 'Requested package not available' });
      return;
    }
    console.log('pkg: ', pkg);
    try {
      const pur_res = await Purchases.purchasePackage(pkg);
      pur_res && console.log('pur_res: ', pur_res);
      const isActive =
        !!pur_res.customerInfo.entitlements.active[Platform.OS == 'ios' ? ENTITLEMENT_ID : ENTITLEMENT_ID_GG];

      if (isActive) {
        const device_id = await handleDeviceIdStorage();
        defiNotifyRequest
          .renewOrder({ device_id, order_no: order_no })
          .then(res => {
            if (!res?.error) {
              const newData: INotification = {
                title: 'Renew',
                message: res?.message ?? '',
                type: EINotificationType.ReNew,
                orderNo: '',
              };
              realm.write(() => {
                realm.create('Notification', Notification.generate(newData));
              });
            }
            ToastShow({ title: res?.error ? res?.error : res?.message, type: res?.error ? 'error' : 'success' });
          })
          .catch(() => {
            ToastShow({ title: 'error!', type: 'error' });
          });
        const result = await defiNotifyRequest.getPaymentByOrder({ order_no });
        if (result?.data) {
          const totalValue = Math.round(result.data.price * Number(duration.get) * 100) / 100;
          const periodValue = Number(duration.get) * 30;
          await defiNotifyRequest.updateLastAccessPayment({
            order_no,
            period: periodValue,
            total_value: totalValue,
          });
          ToastShow({ title: 'Payment successful!' });
        }
      } else {
        ToastShow({ title: `Purchase succeeded but entitlement "${ENTITLEMENT_ID}" is inactive` });
      }
    } catch (e: any) {
      if (!e.userCancelled) ToastShow({ title: e.message, type: 'error' });
    }
  }, [duration, offerings]);

  const paymentStep = React.useMemo(() => {
    switch (currentStep.get) {
      case EPaymentStep.STEP_ONE:
        return <StepOne order_no={order_no} />;
      case EPaymentStep.STEP_TWO:
        return <StepTwo order_no={order_no} />;
      default:
        return <></>;
    }
  }, [currentStep.get]);

  const handleBack = () => {
    currentStep.get == 2 ? handlePrev() : navigation.goBack();
  };

  return (
    <LayoutScreen flex={1}>
      <ImageBackground source={PaymentBackground} style={{ width: '100%', height: '100%' }}>
        <Box justifyContent='center' alignItems='center' padding={12}>
          <ButtonSync onPress={handleBack} position={'absolute'} left={12} top={12}>
            <ArrowLeftIcon />
          </ButtonSync>
          <Typography color='white' fontSize={20}>
            Payment
          </Typography>
        </Box>
        <Box flex={1} backgroundColor={'white'} padding={12} marginBottom={Platform.OS == 'ios' ? 0 : insets.bottom}>
          {Platform.OS == 'ios' ? (
            <>
              <ScrollView showsVerticalScrollIndicator={false}>{paymentStep}</ScrollView>
              <Box flexDirection='row' gap={16}>
                <ButtonPrimary
                  flex={1}
                  title='Cancel'
                  borderRadius={12}
                  backgroundColor='white'
                  textColor='black'
                  borderWidth={1}
                  borderColor='#DBDDE5'
                  onPressCustom={() => navigation.goBack()}
                />
                <ButtonPrimary
                  onPressCustom={purchaseFirstPackage}
                  flex={1}
                  title='Done'
                  borderRadius={12}
                  disabled={!offerings || !offerings.current}
                />
              </Box>
            </>
          ) : (
            <>
              {!hasChoosePayment && (
                <>
                  <ScrollView showsVerticalScrollIndicator={false}>{<PaymentSelect />}</ScrollView>
                  <Box gap={12}>
                    <ButtonPrimary
                      borderRadius={6}
                      textColor='#fff'
                      onPressCustom={() => setHasChoosePayment(!hasChoosePayment)}
                      backgroundColor='#1562F8'
                      title='Next'></ButtonPrimary>
                  </Box>
                </>
              )}
              {hasChoosePayment && (
                <>
                  <ScrollView showsVerticalScrollIndicator={false}>{paymentStep}</ScrollView>
                  {/* button action */}
                  {paymentMethod.get == EPaymentMethod.CRYPTO ? (
                    <Box flexDirection='row' gap={16}>
                      <ButtonPrimary
                        flex={1}
                        title='Cancel'
                        borderRadius={12}
                        backgroundColor='white'
                        textColor='black'
                        borderWidth={1}
                        borderColor='#DBDDE5'
                        onPressCustom={() => navigation.goBack()}
                      />
                      {currentStep.get == 1 ? (
                        <ButtonPrimary onPressCustom={handleNext} flex={1} title='Next' borderRadius={12} />
                      ) : (
                        <ButtonPrimary
                          onPressCustom={() => navigation.goBack()}
                          flex={1}
                          title='Done'
                          borderRadius={12}
                        />
                      )}
                    </Box>
                  ) : (
                    <Box flexDirection='row'>
                      <ButtonPrimary
                        onPressCustom={purchaseFirstPackage}
                        flex={1}
                        title='Payment'
                        borderRadius={12}
                        disabled={!offerings || !offerings.current}
                      />
                    </Box>
                  )}
                </>
              )}
            </>
          )}
        </Box>
      </ImageBackground>
    </LayoutScreen>
  );
};

export default () => {
  return (
    <PaymentFastContextProvider>
      <PaymentScreen />
    </PaymentFastContextProvider>
  );
};
