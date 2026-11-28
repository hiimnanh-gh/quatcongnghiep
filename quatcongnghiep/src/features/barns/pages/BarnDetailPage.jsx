import { Warehouse } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function BarnDetailPage() {
  const { barnId } = useParams();

  return (
    <FeaturePlaceholder
      icon={<Warehouse className="h-5 w-5" />}
      title={`Chi tiết chuồng ${barnId || ''}`.trim()}
      description="Thông tin chi tiết, danh sách quạt và cảm biến thuộc chuồng nuôi."
      entityLabel="Mã chuồng"
      entityId={barnId}
    />
  );
}

export default BarnDetailPage;
