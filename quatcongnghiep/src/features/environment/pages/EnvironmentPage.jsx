import { Thermometer } from 'lucide-react';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function EnvironmentPage() {
  return (
    <FeaturePlaceholder
      icon={<Thermometer className="h-5 w-5" />}
      title="Giám sát môi trường"
      description="Theo dõi nhiệt độ, độ ẩm, lưu lượng gió và chất lượng không khí trong chuồng."
    />
  );
}

export default EnvironmentPage;
