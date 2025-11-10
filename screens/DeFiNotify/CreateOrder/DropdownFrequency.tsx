import { defiNotifyRequest } from '@/app/api';
import Dropdown from '@/components/Dropdown/Dropdown';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

interface DropdownChainProps {
  onChange: (value: string) => void;
  value?: string;
}

interface Item {
  description: string;
  name: string;
}

const DropdownFrequency = (props: DropdownChainProps) => {
  const { onChange } = props;
  const [data, setData] = useState<Item[]>([]);
  const [subscriptionInfo, setSubscriptionInfo] = useState<any>(null);
  useEffect(() => {
    const fetchData = async () => {
      const subscriptionInfoStr = await AsyncStorage.getItem('subscriptionInfo');
      const parsedInfo = subscriptionInfoStr ? JSON.parse(subscriptionInfoStr) : null;
      setSubscriptionInfo(parsedInfo);

      const res = await defiNotifyRequest.getFrequencies();
      if (res) {
        let formattedData = res.data;

        // only filter out "600" if plan is "free"
        if (parsedInfo?.plan === 'free' && Platform.OS === 'android') {
          formattedData = formattedData.filter((x: any) => x.name != '600');
        }

        formattedData = formattedData.map((item: { name: number }) => ({
          name: item.name.toString(),
          description: item.name.toString(),
        }));

        setData(formattedData);
      }
    };

    void fetchData();
  }, []);

  const RenderItemCustom = (item: Item, index: number) => {
    return <></>;
  };

  const handleChooseItem = async (item: any, index: number) => {
    if (index == -1) {
      onChange('600');
    }
    onChange(item.name);
  };

  const handleChooseItemNormal = (item: any) => {
    onChange(item.name);
  };

  if (subscriptionInfo?.plan == 'pro' || Platform.OS === 'ios') {
    return (
      <Dropdown
        data={data ?? []}
        label={'Choose a frequency'}
        placeholder={'Choose a frequency'}
        exactKey={'Frequency'}
        labelField={'description'}
        valueField={'name'}
        onSelectItem={handleChooseItemNormal}
      />
    );
  }

  return (
    <Dropdown
      data={data ?? []}
      label={'Choose a frequency'}
      exactKey={'Frequency'}
      labelField={'description'}
      valueField={'name'}
      placeholder={'Choose a frequency'}
      customRenderItems={(item: any, index: number) => RenderItemCustom(item, index)}
      onSelectCustomItem={handleChooseItem}
    />
  );
};
export default DropdownFrequency;
