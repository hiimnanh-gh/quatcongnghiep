import { CardContainer } from '@/components/data-display/CardContainer';
import { FormattingShowcase } from '@/components/dev/shared-showcase/FormattingShowcase';
import { MetricCardShowcase } from '@/components/dev/shared-showcase/MetricCardShowcase';
import { PageHeaderShowcase } from '@/components/dev/shared-showcase/PageHeaderShowcase';
import { StatusShowcase } from '@/components/dev/shared-showcase/StatusShowcase';
import { TechnicalInformationShowcase } from '@/components/dev/shared-showcase/TechnicalInformationShowcase';

/**
 * Isolated development-only showcase for shared application presentation components.
 */
export function SharedApplicationShowcase() {
  return (
    <section className="space-y-6">
      <CardContainer
        title="Thành phần ứng dụng dùng chung (Dữ liệu minh họa)"
        description="Minh họa PageHeader, SectionHeader, MetricCard, StatusBadge, InfoRow và hàm định dạng."
      >
        <div className="space-y-6">
          <PageHeaderShowcase />
          <MetricCardShowcase />
          <StatusShowcase />
          <TechnicalInformationShowcase />
          <FormattingShowcase />
        </div>
      </CardContainer>
    </section>
  );
}
