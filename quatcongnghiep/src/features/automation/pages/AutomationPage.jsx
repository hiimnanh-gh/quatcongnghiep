import { Sliders } from 'lucide-react';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function AutomationPage() {
  return (
    <FeaturePlaceholder
      icon={<Sliders className="h-5 w-5" />}
      title="Tự động hóa"
      description="Thiết lập quy tắc vận hành theo ngưỡng môi trường và lịch trình tự động."
    />
  );
}

export default AutomationPage;
