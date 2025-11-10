import Dropdown from '@/components/Dropdown/Dropdown';
import { useEffect, useState } from 'react';

interface DropdownChainProps {
  onChange: (value: string) => void;
  value?: string;
}

const DropdownServices = (props: DropdownChainProps) => {
  const { onChange } = props;
  const [data, setData] = useState([{ name: 'position', description: 'Monitor defi position health' }]);
  useEffect(() => {
    const fetchData = async () => {
      // const res = await defiNotifyRequest.getServices();
      // if (res) {
      //   setData(res.data);
      // }
      onChange('position');
    };

    void fetchData();
  }, []);

  const handleChooseItem = (item: any) => {
    onChange(item.name);
  };
  return (
    <Dropdown
      data={data ?? []}
      label={'Choose a service'}
      placeholder={'Monitor defi position health'}
      exactKey={'Service'}
      labelField={'description'}
      valueField={'name'}
      isDisabled={true}
      onSelectItem={handleChooseItem}
    />
  );
};
export default DropdownServices;
