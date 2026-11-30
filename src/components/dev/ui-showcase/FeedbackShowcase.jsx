import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

export function FeedbackShowcase() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Badge variant="default">Mặc định</Badge>
        <Badge variant="secondary">Phụ</Badge>
        <Badge variant="outline">Viền</Badge>
        <Badge variant="success">Thành công</Badge>
        <Badge variant="warning">Cảnh báo</Badge>
        <Badge variant="destructive">Lỗi</Badge>
        <Badge variant="info">Thông tin</Badge>
        <Badge variant="neutral">Trung tính</Badge>
      </div>
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span>Tiến trình đồng bộ</span>
          <span className="font-technical">72%</span>
        </div>
        <Progress value={72} aria-label="Tiến trình đồng bộ" />
      </div>
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    </div>
  );
}
