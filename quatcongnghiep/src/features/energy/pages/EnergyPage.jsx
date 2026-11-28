import { Zap } from 'lucide-react';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function EnergyPage() {
  return (
    <FeaturePlaceholder
      icon={<Zap className="h-5 w-5" />}
      title="Điện năng"
      description="Phân tích công suất tiêu thụ và hiệu suất sử dụng điện của hệ thống quạt."
    />
  );
}

export default EnergyPage;
