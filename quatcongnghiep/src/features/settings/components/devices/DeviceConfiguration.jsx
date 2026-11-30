import { useMemo, useState } from 'react';
import { Fan, ShieldAlert } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { EmptyState } from '@/components/feedback/EmptyState';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { SearchInput } from '@/components/filters/SearchInput';
import { useBarns } from '@/features/barns/hooks/useBarns';
import { useFans } from '@/features/fans/hooks/useFans';
import { DeviceConfigurationForm } from '@/features/settings/components/devices/DeviceConfigurationForm';
import { useUpdateFanMetadata } from '@/features/settings/hooks/useDeviceConfiguration';
import { cn } from '@/utils/cnUtility';

export function DeviceConfiguration({ onDirtyChange }) {
  const { data: fans = [], isLoading: fansLoading } = useFans();
  const { data: barns = [] } = useBarns();
  const updateFanMetadata = useUpdateFanMetadata();

  const [search, setSearch] = useState('');
  const [barnFilter, setBarnFilter] = useState('all');
  const [selectedFanId, setSelectedFanId] = useState(null);

  const filteredFans = useMemo(() => {
    const q = search.trim().toLowerCase();
    return fans.filter((fan) => {
      if (barnFilter !== 'all' && fan.barnId !== barnFilter) return false;
      if (!q) return true;
      return (
        fan.name.toLowerCase().includes(q) ||
        fan.code.toLowerCase().includes(q) ||
        fan.id.toLowerCase().includes(q)
      );
    });
  }, [fans, barnFilter, search]);

  const activeFan = useMemo(() => {
    if (filteredFans.length === 0) return null;
    return filteredFans.find((item) => item.id === selectedFanId) || filteredFans[0];
  }, [filteredFans, selectedFanId]);

  const barnOptions = [
    { value: 'all', label: 'Tất cả chuồng' },
    ...barns.map((barn) => ({ value: barn.id, label: `${barn.name} (${barn.code})` })),
  ];

  return (
    <CardContainer
      title="Cấu hình thiết bị quạt"
      description="Chỉnh sửa thông tin nhận diện và gán chuồng cho quạt thông gió. Các giới hạn tốc độ và khóa an toàn được giữ ở chế độ chỉ đọc."
    >
      <div className="mb-4 flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] p-3 text-xs text-[var(--text-secondary)]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
        <span>
          Để đảm bảo an toàn vận hành, không cho phép xóa thiết bị khi đang có dữ liệu phụ thuộc hoặc lệnh điều khiển chưa hoàn tất.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Tìm tên, mã quạt..."
              ariaLabel="Tìm kiếm thiết bị quạt"
            />
            <FilterSelect
              label="Chuồng"
              value={barnFilter}
              onValueChange={setBarnFilter}
              options={barnOptions}
            />
          </div>

          {fansLoading && fans.length === 0 ? (
            <div className="h-48 animate-pulse rounded-[var(--radius-md)] bg-[var(--bg-muted)]" />
          ) : filteredFans.length === 0 ? (
            <EmptyState
              title="Không tìm thấy thiết bị"
              description="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc chuồng."
            />
          ) : (
            <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {filteredFans.map((fan) => {
                const isSelected = activeFan?.id === fan.id;
                return (
                  <button
                    key={fan.id}
                    type="button"
                    onClick={() => setSelectedFanId(fan.id)}
                    className={cn(
                      'w-full rounded-[var(--radius-md)] border p-3 text-left transition-colors',
                      isSelected
                        ? 'border-[var(--brand-primary)] bg-[var(--bg-muted)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)]'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                        <Fan className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                        {fan.name}
                      </span>
                      <span className="font-mono text-xs text-[var(--text-muted)]">{fan.code}</span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {fan.manufacturer} • {fan.model} • {fan.barnId}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          {activeFan ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-4">
              <DeviceConfigurationForm
                fan={activeFan}
                barns={barns}
                isSubmitting={updateFanMetadata.isPending}
                onDirtyChange={onDirtyChange}
                onSubmit={(values) => {
                  updateFanMetadata.mutate({
                    fanId: activeFan.id,
                    updates: values,
                  });
                }}
              />
            </div>
          ) : null}
        </div>
      </div>
    </CardContainer>
  );
}
