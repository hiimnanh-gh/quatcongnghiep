import { ThemeSelector } from '@/components/common/theme/ThemeSelector';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';

export function ProfileSecurity({ permissions = [] }) {
  return (
    <div className="space-y-6">
      <CardContainer
        title="Quyền hạn được cấp"
        description="Danh sách quyền thao tác trên giao diện. Hệ thống backend và bộ điều khiển sẽ xác thực lại mọi lệnh quan trọng."
      >
        <div className="flex flex-wrap gap-2">
          {permissions.length > 0 ? (
            permissions.map((perm) => (
              <Badge key={perm} variant="secondary" className="font-technical">
                {perm}
              </Badge>
            ))
          ) : (
            <span className="text-text-muted text-sm">Chưa có quyền được gán.</span>
          )}
        </div>
      </CardContainer>

      <CardContainer
        title="Giao diện hiển thị"
        description="Tùy chỉnh chế độ sáng, tối hoặc đồng bộ theo hệ điều hành."
      >
        <ThemeSelector />
      </CardContainer>
    </div>
  );
}
