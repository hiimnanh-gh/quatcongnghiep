import { useState } from 'react';
import { ActiveFilterList } from '@/components/filters/ActiveFilterList';
import { ClearFiltersButton } from '@/components/filters/ClearFiltersButton';
import { DateRangeFilter } from '@/components/filters/DateRangeFilter';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { MultiSelectFilter } from '@/components/filters/MultiSelectFilter';
import { SearchInput } from '@/components/filters/SearchInput';
import { ViewModeToggle } from '@/components/filters/ViewModeToggle';

const DEMO_OPTIONS = [
  { value: 'opt-1', label: 'Nhóm mẫu 1' },
  { value: 'opt-2', label: 'Nhóm mẫu 2' },
  { value: 'opt-3', label: 'Nhóm mẫu 3' },
];

export function FilterShowcaseSection() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [multi, setMulti] = useState(['opt-1']);
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [viewMode, setViewMode] = useState('table');

  const activeFilters = [
    ...(search ? [{ key: 'search', label: 'Từ khóa', value: search }] : []),
    ...(category ? [{ key: 'category', label: 'Nhóm', value: category }] : []),
    ...(multi.length ? [{ key: 'multi', label: 'Nhiều mục', value: `${multi.length} mục` }] : []),
    ...(dateRange.from || dateRange.to
      ? [
          {
            key: 'date',
            label: 'Ngày',
            value: `${dateRange.from || '...'} → ${dateRange.to || '...'}`,
          },
        ]
      : []),
  ];

  const handleClearAll = () => {
    setSearch('');
    setCategory('');
    setMulti([]);
    setDateRange({ from: '', to: '' });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={setSearch} className="w-full sm:w-60" />
        <FilterSelect value={category} onChange={setCategory} options={DEMO_OPTIONS} />
        <MultiSelectFilter
          label="Chọn nhiều"
          values={multi}
          onChange={setMulti}
          options={DEMO_OPTIONS}
        />
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
        <ClearFiltersButton activeCount={activeFilters.length} onClear={handleClearAll} />
        <ViewModeToggle value={viewMode} onChange={setViewMode} className="ml-auto" />
      </div>

      <ActiveFilterList
        filters={activeFilters}
        onRemove={(key) => {
          if (key === 'search') setSearch('');
          if (key === 'category') setCategory('');
          if (key === 'multi') setMulti([]);
          if (key === 'date') setDateRange({ from: '', to: '' });
        }}
      />
    </div>
  );
}
