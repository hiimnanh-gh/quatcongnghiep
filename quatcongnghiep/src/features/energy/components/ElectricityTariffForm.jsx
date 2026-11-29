import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { COST_ESTIMATION_DISCLAIMER } from '@/features/energy/utils/electricityCost';

/**
 * Validated tariff configuration form (flat rate + optional time-of-use demo rates).
 */
export function ElectricityTariffForm({
  tariff,
  canEdit = false,
  onSave,
  onReset,
}) {
  const [mode, setMode] = useState(tariff?.mode || 'flat');
  const [flatRateVnd, setFlatRateVnd] = useState(String(tariff?.flatRateVnd ?? 2200));
  const [peakRateVnd, setPeakRateVnd] = useState(String(tariff?.peakRateVnd ?? 3100));
  const [normalRateVnd, setNormalRateVnd] = useState(String(tariff?.normalRateVnd ?? 2200));
  const [offPeakRateVnd, setOffPeakRateVnd] = useState(String(tariff?.offPeakRateVnd ?? 1450));
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = onSave?.({
      mode,
      flatRateVnd: Number(flatRateVnd),
      peakRateVnd: Number(peakRateVnd),
      normalRateVnd: Number(normalRateVnd),
      offPeakRateVnd: Number(offPeakRateVnd),
    });
    if (res && !res.success) {
      setError(res.error);
    } else {
      setError('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="tariff-mode" className="text-xs">
            Phương thức tính giá (Giá minh họa)
          </Label>
          <Select value={mode} onValueChange={setMode} disabled={!canEdit}>
            <SelectTrigger id="tariff-mode" className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="flat">Đơn giá đồng nhất (VND/kWh)</SelectItem>
              <SelectItem value="tou">Theo khung giờ (Cao/Bình thường/Thấp điểm)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="tariff-flat" className="text-xs">
            Đơn giá điện minh họa (VND/kWh)
          </Label>
          <Input
            id="tariff-flat"
            type="number"
            min={1}
            value={flatRateVnd}
            disabled={!canEdit}
            onChange={(e) => {
              setError('');
              setFlatRateVnd(e.target.value);
            }}
            className="font-mono-tech h-9 text-xs"
          />
        </div>

        {mode === 'tou' && (
          <>
            <div className="space-y-1">
              <Label htmlFor="tariff-peak" className="text-xs">
                Giờ cao điểm (VND/kWh)
              </Label>
              <Input
                id="tariff-peak"
                type="number"
                min={1}
                value={peakRateVnd}
                disabled={!canEdit}
                onChange={(e) => setPeakRateVnd(e.target.value)}
                className="font-mono-tech h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="tariff-normal" className="text-xs">
                Giờ bình thường (VND/kWh)
              </Label>
              <Input
                id="tariff-normal"
                type="number"
                min={1}
                value={normalRateVnd}
                disabled={!canEdit}
                onChange={(e) => setNormalRateVnd(e.target.value)}
                className="font-mono-tech h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="tariff-offpeak" className="text-xs">
                Giờ thấp điểm (VND/kWh)
              </Label>
              <Input
                id="tariff-offpeak"
                type="number"
                min={1}
                value={offPeakRateVnd}
                disabled={!canEdit}
                onChange={(e) => setOffPeakRateVnd(e.target.value)}
                className="font-mono-tech h-9 text-xs"
              />
            </div>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="text-[var(--status-fault-fg)] text-xs font-medium">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-text-muted text-[11px]">{COST_ESTIMATION_DISCLAIMER}</p>
        {canEdit && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setError('');
                onReset?.();
                setFlatRateVnd('2200');
                setMode('flat');
              }}
            >
              Mặc định
            </Button>
            <Button type="submit" size="sm">
              Áp dụng đơn giá
            </Button>
          </div>
        )}
      </div>
    </form>
  );
}
