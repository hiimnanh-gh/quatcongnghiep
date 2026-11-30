import { CardContainer } from '@/components/data-display/CardContainer';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { OPERATION_MODE } from '@/constants/operationMode';
import { SENSOR_QUALITY } from '@/constants/sensorType';
import {
  getSensorTypeMeta,
  ORDERED_SENSOR_TYPES,
} from '@/features/environment/utils/sensorFormatters';

/**
 * Hypothetical input controls for the dry-run rule simulator.
 */
export function SimulationInputs({ simulation, barns = [] }) {
  return (
    <CardContainer
      title="Tham số đầu vào mô phỏng (Dry-Run)"
      description="Không làm thay đổi telemetry thực tế hay thiết bị trong kho dữ liệu."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="sim-barn" className="text-xs">
              Chuồng nuôi
            </Label>
            <Select value={simulation.activeBarnId} onValueChange={simulation.setSelectedBarnId}>
              <SelectTrigger id="sim-barn" className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {barns.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name} ({b.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="sim-rule" className="text-xs">
              Quy tắc kiểm thử
            </Label>
            <Select value={simulation.selectedRuleId} onValueChange={simulation.setSelectedRuleId}>
              <SelectTrigger id="sim-rule" className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả quy tắc của chuồng</SelectItem>
                {simulation.barnRules.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="sim-mode" className="text-xs">
              Chế độ vận hành giả lập
            </Label>
            <Select value={simulation.operationMode} onValueChange={simulation.setOperationMode}>
              <SelectTrigger id="sim-mode" className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={OPERATION_MODE.AUTO}>Tự động (AUTO)</SelectItem>
                <SelectItem value={OPERATION_MODE.REMOTE}>Từ xa (REMOTE)</SelectItem>
                <SelectItem value={OPERATION_MODE.LOCAL}>Tại chỗ (LOCAL)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="sim-conn" className="text-xs">
              Kết nối cảm biến giả lập
            </Label>
            <Select
              value={simulation.connectionStatus}
              onValueChange={simulation.setConnectionStatus}
            >
              <SelectTrigger id="sim-conn" className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CONNECTION_STATUS.ONLINE}>Trực tuyến (ONLINE)</SelectItem>
                <SelectItem value={CONNECTION_STATUS.STALE}>Chậm cập nhật (STALE)</SelectItem>
                <SelectItem value={CONNECTION_STATUS.OFFLINE}>Ngoại tuyến (OFFLINE)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="sim-quality" className="text-xs">
              Chất lượng dữ liệu giả lập
            </Label>
            <Select
              value={simulation.measurementQuality}
              onValueChange={simulation.setMeasurementQuality}
            >
              <SelectTrigger id="sim-quality" className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SENSOR_QUALITY.VALID}>Hợp lệ (VALID)</SelectItem>
                <SelectItem value={SENSOR_QUALITY.STALE}>Dữ liệu cũ (STALE)</SelectItem>
                <SelectItem value={SENSOR_QUALITY.INVALID}>Không hợp lệ (INVALID)</SelectItem>
                <SelectItem value={SENSOR_QUALITY.MISSING}>Thiếu dữ liệu (MISSING)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="sim-time" className="text-xs">
              Giờ giả lập
            </Label>
            <Input
              id="sim-time"
              type="time"
              value={simulation.timeStr}
              onChange={(e) => simulation.setTimeStr(e.target.value)}
              className="font-mono-tech h-9 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {ORDERED_SENSOR_TYPES.map((sensorType) => {
            const meta = getSensorTypeMeta(sensorType);
            return (
              <div key={sensorType} className="space-y-1">
                <Label htmlFor={`sim-val-${sensorType}`} className="text-xs">
                  {meta.shortLabel} ({meta.unit})
                </Label>
                <Input
                  id={`sim-val-${sensorType}`}
                  type="number"
                  step="0.1"
                  value={simulation.readingsInput[sensorType]}
                  onChange={(e) => simulation.setReadingValue(sensorType, Number(e.target.value))}
                  className="font-mono-tech h-8 text-xs"
                />
              </div>
            );
          })}
        </div>
      </div>
    </CardContainer>
  );
}
