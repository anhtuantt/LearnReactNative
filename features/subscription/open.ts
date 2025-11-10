import { NavigationProp } from '@react-navigation/native';
import { RouteName } from '@/app/routes/routeConfigs';

export type OpenSubscriptionParams = {
  order_no?: string;   // if you have one to pass through
  source?: string;     // optional analytics where the user came from
};

export function openSubscription(
  navigation: NavigationProp<any>,
  params?: OpenSubscriptionParams
) {
  navigation.navigate(RouteName.Subscription, params ?? {});
}
