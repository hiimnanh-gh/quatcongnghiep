import { Fan } from 'lucide-react';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function FansPage() {
  return (
    <FeaturePlaceholder
      icon={<Fan className="h-5 w-5" />}
      title="Điều khiển quạt"
      description="Giám sát trạng thái hoạt động, chế độ vận hành và điều khiển hệ thống quạt."
    />
  );
}

export default FansPage;
