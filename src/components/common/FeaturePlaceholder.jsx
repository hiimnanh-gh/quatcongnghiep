import { PageHeader } from '@/components/common/PageHeader';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';

/**
 * Reusable placeholder layout for feature pages prior to business implementation.
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.description
 * @param {import('react').ReactNode} [props.icon]
 * @param {string} [props.entityId]
 * @param {string} [props.entityLabel]
 * @param {import('react').ReactNode} [props.actions]
 */
export function FeaturePlaceholder({
  title,
  description,
  icon,
  entityId,
  entityLabel = 'Mã định danh',
  actions,
}) {
  return (
    <div className="space-y-6">
      <PageHeader icon={icon} title={title} description={description} actions={actions} />

      <CardContainer
        title="Phân khu chức năng đang được chuẩn bị"
        description={description}
        actions={<Badge variant="info">Đang phát triển</Badge>}
      >
        <div className="space-y-3 text-sm">
          {entityId && (
            <p className="text-text-primary">
              {entityLabel}:{' '}
              <span className="font-technical bg-bg-muted rounded px-2 py-0.5 font-semibold">
                {entityId}
              </span>
            </p>
          )}
          <p className="text-text-secondary leading-relaxed">
            Nội dung nghiệp vụ, dữ liệu thời gian thực và các thao tác điều khiển cho mục này sẽ
            được triển khai ở các giai đoạn tiếp theo.
          </p>
        </div>
      </CardContainer>
    </div>
  );
}
