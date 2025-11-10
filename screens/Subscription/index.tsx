import * as React from 'react';
import { Platform, ScrollView, TouchableOpacity } from 'react-native';
import LayoutScreen from '@/components/LayoutScreen';
import Box from '@/components/Box';
import Typography from '@/components/Typography';
import ButtonPrimary from '@/components/Button/ButtonPrimary';
import { ToastShow } from '@/components/Toast';
import Purchases, { PurchasesOfferings, PurchasesPackage } from 'react-native-purchases';
import {
  ENTITLEMENT_ID,
  ENTITLEMENT_ID_GG,
  REVENUECAT_API_KEY,
  REVENUECAT_API_KEY_GG,
} from '@/configs/envConfigs';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { handleDeviceIdStorage } from '@/utils/helpers';
import { defiNotifyRequest } from '@/app/api';

type RouteParams = {
  Subscription?: { order_no?: string; source?: string };
};

function prettyNameFromPackage(p: PurchasesPackage): string {
  // Prefer your RC package IDs if present
  switch (p.identifier) {
    case '$rc_monthly':      return '1 Month';
    case '$rc_three_month':  return '3 Months';
    case '$rc_six_month':    return '6 Months';
  }
  // Fallback by ISO period
  const iso = p.product?.subscriptionPeriod ?? '';
  if (iso.includes('P1M')) return '1 Month';
  if (iso.includes('P3M')) return '3 Months';
  if (iso.includes('P6M')) return '6 Months';
  return 'Plan';
}

const SubscriptionScreen: React.FC = () => {
  const navigation = useNavigation();
  const { params } = useRoute<RouteProp<RouteParams, 'Subscription'>>();
  const order_no = params?.order_no;

  const [offerings, setOfferings] = React.useState<PurchasesOfferings>();
  const [selected, setSelected] = React.useState<PurchasesPackage | null>(null);

  const packages = React.useMemo(
    () => offerings?.current?.availablePackages ?? [],
    [offerings]
  );

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        Purchases.configure({
          apiKey: Platform.OS === 'ios' ? REVENUECAT_API_KEY : REVENUECAT_API_KEY_GG,
        });
        const o = await Purchases.getOfferings();
        if (!mounted) return;
        if (!o.current) {
          ToastShow({ title: 'No default offering available', type: 'error' });
          return;
        }
        setOfferings(o);
        setSelected(o.current.availablePackages[0] ?? null);
      } catch (e: any) {
        ToastShow({ title: e?.message ?? 'Failed to load plans', type: 'error' });
      }
    })();
    return () => { mounted = false; };
  }, []);

  const purchase = React.useCallback(async () => {
    if (!selected) {
      ToastShow({ title: 'Please choose a plan' });
      return;
    }
    try {
      const res = await Purchases.purchasePackage(selected);
      const entId = Platform.OS === 'ios' ? ENTITLEMENT_ID : ENTITLEMENT_ID_GG;
      const active = !!res.customerInfo.entitlements.active[entId];
      if (!active) {
        ToastShow({ title: 'Purchase succeeded but entitlement is inactive', type: 'error' });
        return;
      }

      // Optional: your server-side bookkeeping (kept same behavior as your Payment flow)
      if (order_no) {
        const device_id = await handleDeviceIdStorage();
        try {
          const r = await defiNotifyRequest.renewOrder({ device_id, order_no });
          if (r?.error) throw new Error('renewOrder failed');

          const result = await defiNotifyRequest.getPaymentByOrder({ order_no });
          if (result?.data) {
            const months =
              selected.product?.subscriptionPeriod?.includes('P3M') ? 3 :
              selected.product?.subscriptionPeriod?.includes('P6M') ? 6 : 1;

            const totalValue = Math.round(result.data.price * months * 100) / 100;
            const periodValue = months * 30;

            await defiNotifyRequest.updateLastAccessPayment({
              order_no,
              period: periodValue,
              total_value: totalValue,
            });
          }
        } catch {
          // non-blocking for UX
        }
      }

      ToastShow({ title: 'Payment successful!' });
      navigation.goBack();
    } catch (e: any) {
      if (!e?.userCancelled) {
        ToastShow({ title: e?.message ?? 'Purchase failed', type: 'error' });
      }
    }
  }, [selected, order_no, navigation]);

  return (
    <LayoutScreen>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <Typography fontSize={18} fontWeight={700}>Choose your plan</Typography>

        {packages.map(p => (
          <TouchableOpacity key={p.identifier} onPress={() => setSelected(p)}>
            <Box
              borderWidth={1}
              borderColor={selected?.identifier === p.identifier ? '#1562F8' : '#E3E5EB'}
              borderRadius={12}
              padding={14}
              gap={6}
              backgroundColor={'#E3E5EB'}
            >
              <Typography fontWeight={700}>{prettyNameFromPackage(p)}</Typography>
              <Typography>{p.product?.priceString}</Typography>
            </Box>
          </TouchableOpacity>
        ))}

        <ButtonPrimary
          title="Subscribe"
          onPressCustom={purchase}
          borderRadius={12}
          disabled={!selected}
        />
      </ScrollView>
    </LayoutScreen>
  );
};

export default SubscriptionScreen;
