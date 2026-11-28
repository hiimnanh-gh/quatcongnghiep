import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ChartTooltip } from '@/components/charts/ChartTooltip';
import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';
import { SearchInput } from '@/components/filters/SearchInput';

function DebouncedSearchHarness({ onDebounced }) {
  const [value, setValue] = useState('');
  return (
    <SearchInput
      value={value}
      onChange={setValue}
      onDebouncedChange={onDebounced}
      debounceMs={250}
    />
  );
}

describe('Filters and Charts', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('debounces search input changes', () => {
    vi.useFakeTimers();
    const onDebounced = vi.fn();

    render(<DebouncedSearchHarness onDebounced={onDebounced} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'quạt' } });
    expect(onDebounced).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(onDebounced).toHaveBeenCalledWith('quạt');
  });

  it('preserves missing chart values without converting null to zero', () => {
    render(
      <ChartTooltip
        active
        label="10:00"
        unitMap={{ temp: '°C' }}
        payload={[{ dataKey: 'temp', name: 'Nhiệt độ', value: null, color: '#d97706' }]}
      />
    );

    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.queryByText('0 °C')).not.toBeInTheDocument();

    render(
      <TimeSeriesChart
        title="Biểu đồ thử nghiệm"
        data={[
          { timestamp: '08:00', temp: 28 },
          { timestamp: '09:00', temp: null },
        ]}
        series={[{ key: 'temp', label: 'Nhiệt độ', unit: '°C' }]}
      />
    );
    expect(screen.getByRole('img', { name: 'Biểu đồ thử nghiệm' })).toBeInTheDocument();
  });
});
