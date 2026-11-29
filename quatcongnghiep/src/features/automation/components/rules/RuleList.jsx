import { useMemo, useState } from 'react';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { SearchInput } from '@/components/filters/SearchInput';
import { ViewModeToggle } from '@/components/filters/ViewModeToggle';
import { RuleCard } from '@/features/automation/components/rules/RuleCard';
import { RuleTable } from '@/features/automation/components/rules/RuleTable';

const STATUS_OPTIONS = [
  { value: 'enabled', label: 'Đang bật' },
  { value: 'disabled', label: 'Đang tắt / Nháp' },
];

/**
 * Filterable, searchable, sortable automation rule list with grid/table switch and delete confirmation.
 */
export function RuleList({
  rules = [],
  barns = [],
  stages = [],
  conflictReport,
  canManage = false,
  isMutating = false,
  onToggle,
  onEdit,
  onDuplicate,
  onDelete,
}) {
  const [search, setSearch] = useState('');
  const [barnFilter, setBarnFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [deletingRule, setDeletingRule] = useState(null);

  const barnMap = useMemo(() => new Map(barns.map((b) => [b.id, b])), [barns]);
  const barnOptions = barns.map((b) => ({ value: b.id, label: `${b.name} (${b.code})` }));

  const filteredRules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rules.filter((r) => {
      if (barnFilter && r.barnId !== barnFilter) return false;
      if (statusFilter === 'enabled' && !r.enabled) return false;
      if (statusFilter === 'disabled' && r.enabled) return false;
      if (q) {
        const hay = `${r.id} ${r.name} ${r.barnId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rules, barnFilter, statusFilter, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Tìm mã hoặc tên quy tắc..."
            ariaLabel="Tìm kiếm quy tắc tự động"
            className="w-full sm:w-64"
          />
          <FilterSelect
            ariaLabel="Lọc quy tắc theo chuồng"
            placeholder="Tất cả chuồng"
            allLabel="Tất cả chuồng"
            value={barnFilter}
            onChange={setBarnFilter}
            options={barnOptions}
          />
          <FilterSelect
            ariaLabel="Lọc theo trạng thái quy tắc"
            placeholder="Tất cả trạng thái"
            allLabel="Tất cả trạng thái"
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_OPTIONS}
          />
        </div>
        <ViewModeToggle value={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === 'table' ? (
        <RuleTable
          rules={filteredRules}
          barns={barns}
          stages={stages}
          conflictReport={conflictReport}
          canManage={canManage}
          isMutating={isMutating}
          onToggle={onToggle}
          onEdit={onEdit}
          onDuplicate={onDuplicate}
          onDelete={setDeletingRule}
        />
      ) : filteredRules.length === 0 ? (
        <EmptyState
          title="Không có quy tắc phù hợp"
          description="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredRules.map((rule) => (
            <RuleCard
              key={rule.id}
              rule={rule}
              barn={barnMap.get(rule.barnId)}
              stages={stages}
              conflicts={conflictReport?.getConflictsFor(rule.id) || []}
              canManage={canManage}
              isMutating={isMutating}
              onToggle={onToggle}
              onEdit={onEdit}
              onDuplicate={onDuplicate}
              onDelete={setDeletingRule}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingRule)}
        onOpenChange={(open) => {
          if (!open) setDeletingRule(null);
        }}
        title="Xác nhận xóa quy tắc tự động"
        description={`Bạn có chắc muốn xóa quy tắc "${deletingRule?.name || ''}"? Thao tác này chỉ áp dụng trên cấu hình mô phỏng.`}
        confirmLabel="Xóa quy tắc"
        variant="destructive"
        onConfirm={async () => {
          if (deletingRule) {
            await onDelete?.(deletingRule);
            setDeletingRule(null);
          }
        }}
      />
    </div>
  );
}
