import { Fan } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function FanDetailPage() {
  const { fanId } = useParams();

  return (
    <FeaturePlaceholder
      icon={<Fan className="h-5 w-5" />}
      title={`Chi tiết thiết bị ${fanId || ''}`.trim()}
      description="Theo dõi thông số vận hành, trạng thái yêu cầu và xác nhận thực tế của quạt."
      entityLabel="Mã thiết bị"
      entityId={fanId}
    />
  );
}

export default FanDetailPage;
