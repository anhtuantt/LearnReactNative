import { defiNotifyRequest } from '@/app/api';
import { RouteName } from '@/app/routes/routeConfigs';
import BottomSheetModal from '@/components/BottomSheetModal';
import Box from '@/components/Box';
import ButtonPrimary from '@/components/Button/ButtonPrimary';
import ButtonSync from '@/components/Button/ButtonSync';
import RefreshIcon from '@/components/Icons/RefreshIcon';
import ThreeDotIcon from '@/components/Icons/ThreeDotIcon';
import TrashIcon from '@/components/Icons/TrashIcon';
import { ToastShow } from '@/components/Toast';
import Typography from '@/components/Typography';
import { ACTIONS, STATUS } from '@/features/defiNotify/types';
import { colors } from '@/features/system/theme/configs/colors';
import ActionOrderForm from '@/screens/DeFiNotify/CreateOrder/ActionOrderForm';
import IconPlatForm from '@/screens/DeFiNotify/CreateOrder/IconPlatForm';
import { handleDeviceIdStorage, maskAddressCoin } from '@/utils/helpers';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import { FlashList } from '@shopify/flash-list';
import { useEffect, useLayoutEffect, useState } from 'react';
import { TouchableOpacity } from 'react-native';
import ToggleSwitch from 'toggle-switch-react-native';

interface IOrderData {
  alert_threshold: number;
  chain: string;
  created_date: string;
  date_label: string;
  expired_date: string;
  frequency: number;
  lastupdate: string;
  notify_enabled: string;
  order_no: string;
  platform: string;
  aave_fork: number;
  pool_name: string;
  position: number;
  position_label: string;
  service: string;
  status: string;
  wallet: string;
}

interface IYourRegistrationProps {
  setIsExpired: (data: boolean) => void;
  setIsRegistered: (data: boolean) => void;
  setCountRegister: (data: number) => void;
  isRefreshing: boolean;
  setOrderNoExpired: (data: string) => void;
}
const YourRegistration = (props: IYourRegistrationProps) => {
  const { setIsExpired, isRefreshing, setIsRegistered, setOrderNoExpired, setCountRegister } = props;
  const [orderData, setOrderData] = useState<IOrderData[]>([]);
  const [isOpenChangeOrder, setIsOpenChangeOrder] = useState(false);
  const [orderItemInfo, setOrderItemInfo] = useState();
  const isFocused = useIsFocused();
  const navigation: NavigationProp<any, any> = useNavigation();

  useLayoutEffect(() => {
    void getOrderData();
  }, [isFocused]);

  useLayoutEffect(() => {
    if (isRefreshing) {
      void getOrderData();
    }
  }, [isRefreshing]);

  useEffect(() => {
    handleCheckStatusExpired();
    setIsRegistered(orderData.length > 0);
    setCountRegister(orderData.length);
  }, [orderData]);

  const getOrderData = async () => {
    const device_id = await handleDeviceIdStorage();
    const res = await defiNotifyRequest.getOrderList({ device_id });
    if (res) {
      setOrderData(res.data);
    }
  };
  const handleChangeStatus = async (notify_enabled: string, order_no: string) => {
    const id = await handleDeviceIdStorage();
    const notify = notify_enabled == 'off' ? 1 : 0;
    defiNotifyRequest
      .notify({ onoff: notify, device_id: id, order_no: order_no })
      .then(res => {
        //ToastShow({ title: res?.error ? res?.error : res?.message, type: res?.error ? 'error' : 'success' });
        void getOrderData();
      })
      .catch(() => {
        ToastShow({ title: 'error!', type: 'error' });
      });
  };
  const handleAction = async (action: string, item: any) => {
    switch (action) {
      case ACTIONS.CHANGE:
        setOrderItemInfo(item);
        setIsOpenChangeOrder(true);
        break;
      case ACTIONS.NOTIFY_ON:
      case ACTIONS.NOTIFY_OFF:
        await handleChangeStatus(item?.notify_enabled, item?.order_no);
        break;

      default:
        break;
    }
  };
  const handleCheckStatusExpired = () => {
    const anyExpired = orderData.some(e => e.status == STATUS.EXPIRED);
    const firstOrderExpired = orderData
      .filter(x => x.status == STATUS.EXPIRED)
      .sort((a, b) => new Date(a.expired_date).getTime() - new Date(b.expired_date).getTime())
      .shift();
    setOrderNoExpired(firstOrderExpired?.order_no ?? '');
    setIsExpired(anyExpired);
  };
  if (orderData.length == 0) return <></>;
  const renderItem = ({ item }: { item: IOrderData }) => (
    <RegisterItem
      item={item}
      onToggle={() => handleAction(ACTIONS.NOTIFY_ON, item)}
      onChange={() => handleAction(ACTIONS.CHANGE, item)}
      onRefresh={() => getOrderData()}
    />
  );
  return (
    <>
      <Box gap={12} marginBottom={12}>
        <Box flexDirection='row' justifyContent={'space-between'} alignItems='center'>
          <Typography color='white' fontSize={16} fontWeight={500}>
            Your alerts
          </Typography>
          <ButtonSync onPress={() => navigation.navigate(RouteName.DeFiScreen)}>
            <Typography color='#1562F8' fontSize={13} fontWeight={400}>
              See all
            </Typography>
          </ButtonSync>
        </Box>
        <FlashList
          data={orderData}
          estimatedItemSize={99}
          ItemSeparatorComponent={() => <Box height={12} />}
          renderItem={renderItem}
        />
      </Box>
      <BottomSheetModal isOpen={isOpenChangeOrder} onCloseModal={() => setIsOpenChangeOrder(false)} isShowCloseIcon>
        <ActionOrderForm
          onClose={() => setIsOpenChangeOrder(!isOpenChangeOrder)}
          onRefresh={getOrderData}
          orderItemInfo={orderItemInfo}
        />
      </BottomSheetModal>
    </>
  );
};

export default YourRegistration;

interface IRegisterItemProps {
  item: IOrderData;
  onToggle: () => void;
  onChange: () => void;
  onRefresh: () => void;
}
const RegisterItem = ({ item, onToggle, onChange, onRefresh }: IRegisterItemProps) => {
  const [isOn, setIsOn] = useState(item.notify_enabled === 'on');
  const navigation: NavigationProp<any, any> = useNavigation();
  const [isOpenSetting, setIsOpenSetting] = useState(false);
  const [isDelete, setIsDelete] = useState(false);

  useEffect(() => {
    setIsOn(item.notify_enabled === 'on');
  }, [item.notify_enabled]);

  const handleLocalToggle = () => {
    setIsOn(prev => !prev);
    onToggle();
  };

  const handleDeleteOrder = (order_no: string) => {
    defiNotifyRequest
      .deleteOrder({ order_no })
      .then(res => {
        setIsOpenSetting(false);
        setIsDelete(false);
        onRefresh();
        ToastShow({ title: res?.error ? res?.error : res?.message, type: res?.error ? 'error' : 'success' });
      })
      .catch(x => {
        console.log(x);
        ToastShow({ title: 'error!', type: 'error' });
      });
  };

  return (
    <Box
      padding={16}
      marginBottom={16}
      marginHorizontal={10}
      borderRadius={16}
      borderWidth={1}
      backgroundColor={item?.notify_enabled == 'on' ? colors.background.main : '#3c3c44'}
      borderColor={item?.status === STATUS.EXPIRED ? '#D73232' : ''}
      flexDirection='row'
      gap={8}>
      <Box marginTop={2}>
        <IconPlatForm name={item.platform} />
      </Box>
      <Box flex={1}>
        {isOpenSetting && (
          <BottomSheetModal isOpen={isOpenSetting} onCloseModal={() => setIsOpenSetting(false)} isShowCloseIcon>
            <Box>
              <Typography variant='h3'>Options</Typography>
              <Box marginTop={12} marginBottom={12} borderTopColor={'#9197B0'} borderTopWidth={1}></Box>
              <TouchableOpacity
                onPress={() => {
                  setIsOpenSetting(false);
                  void onChange();
                }}>
                <Box flexDirection='row' alignItems='center' gap={10} marginBottom={16}>
                  <RefreshIcon />
                  <Box>
                    <Typography color='#4E4E62'>Change alert threshold</Typography>
                  </Box>
                </Box>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setIsOpenSetting(false);
                  setIsDelete(true);
                }}>
                <Box flexDirection='row' alignItems='center' gap={10} marginBottom={16}>
                  <TrashIcon />
                  <Box>
                    <Typography color='#4E4E62'>Delete alert</Typography>
                  </Box>
                </Box>
              </TouchableOpacity>
            </Box>
          </BottomSheetModal>
        )}
        {isDelete && (
          <BottomSheetModal isOpen={isDelete} onCloseModal={() => setIsDelete(false)} isShowCloseIcon>
            <Box>
              <Typography variant='h3'>Delete alert?</Typography>
              <Box marginTop={16} marginBottom={32}>
                <Typography color='#4E4E62'>
                  Are you sure you want to delete this alert? This action cannot be undone.
                </Typography>
              </Box>
              <Box flexDirection='row' gap={16}>
                <ButtonPrimary
                  borderColor={'#DBDDE5'}
                  backgroundColor='#fff'
                  textColor={colors.text.main}
                  borderRadius={6}
                  flex={1}
                  title='Cancel'
                  onPressCustom={() => setIsDelete(false)}
                  borderWidth={1}
                />
                <ButtonPrimary
                  borderRadius={6}
                  flex={1}
                  backgroundColor='#FF3B30'
                  title='Delete'
                  onPressCustom={() => handleDeleteOrder(item?.order_no)}
                />
              </Box>
            </Box>
          </BottomSheetModal>
        )}
        <Box flexDirection='row' justifyContent='space-between'>
          <Typography color='white' fontSize={14} fontWeight={500}>
            {item?.platform?.toUpperCase()}{' '}
            {item?.pool_name == 'nopool' || item?.pool_name == '' ? '' : '- ' + item?.pool_name.toUpperCase()}
          </Typography>
          <Box flexDirection='row' gap={16}>
            <ToggleSwitch
              isOn={isOn}
              onColor='#1562F8'
              offColor='#4E4E5A'
              size={'medium'}
              onToggle={handleLocalToggle}
              useNativeDriver={true}
              animationSpeed={50}
            />
            <TouchableOpacity
              onPress={() => {
                setIsOpenSetting(true);
              }}>
              <ThreeDotIcon />
            </TouchableOpacity>
          </Box>
        </Box>
        <Typography color='#9197B0'>
          No <Typography color='#fff'>{item?.order_no}</Typography>
        </Typography>
        <Typography color='#9197B0'>
          Wallet <Typography color='#fff'>{maskAddressCoin(item?.wallet)}</Typography>
        </Typography>
        <Typography color='#9197B0'>
          Service <Typography color='#fff'>{item?.service}</Typography>
        </Typography>
        <Typography color='#9197B0'>
          Chain <Typography color='#fff'>{item?.chain?.toUpperCase()}</Typography>
        </Typography>
        <Typography color='#9197B0'>
          Created date <Typography color='#fff'>{item?.created_date}</Typography>
        </Typography>
        <Typography color='#9197B0'>
          Expired date <Typography color='#fff'>{item?.expired_date}</Typography>
        </Typography>
        <Typography color='#9197B0'>
          Last updated <Typography color='#fff'>{item?.lastupdate}</Typography>
        </Typography>

        <Box marginTop={12} paddingTop={12} borderTopColor={'#333743'} borderTopWidth={1}></Box>
        <Typography color='#9197B0'>
          Alert frequency <Typography color='#fff'>{item?.frequency}</Typography>
        </Typography>
        <Box flexDirection='row' justifyContent='space-between' alignItems='center'>
          <Box flexDirection='row' gap={4}>
            <Typography color='#9197B0'>Alert threshold</Typography>
            <Typography color='#fff'>{item?.alert_threshold}</Typography>

            <Typography
              color={
                item?.aave_fork == 1
                  ? item?.alert_threshold < item?.position
                    ? 'green'
                    : 'red'
                  : item?.alert_threshold > item?.position
                  ? 'green'
                  : 'red'
              }>
              {item?.position?.toFixed(2)}
              {item?.aave_fork == 1 ? '' : '%'}
            </Typography>
          </Box>
          {(item?.status === STATUS.TRIAL || item?.status === STATUS.PAID) && (
            <TouchableOpacity onPress={onChange}>
              <Typography fontSize={13} color='#1562F8' style={{ lineHeight: 18 }}>
                Change
              </Typography>
            </TouchableOpacity>
          )}
        </Box>
      </Box>
    </Box>
  );
};
