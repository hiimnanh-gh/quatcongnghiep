import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

export function SelectionShowcase() {
  const [checked, setChecked] = useState(true);
  const [radioValue, setRadioValue] = useState('auto');
  const [enabled, setEnabled] = useState(true);
  const [sliderValue, setSliderValue] = useState([65]);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
          <Checkbox id="chk-1" checked={checked} onCheckedChange={setChecked} />
          <Label htmlFor="chk-1">Tùy chọn đã chọn</Label>
        </div>
        <div className="flex items-center gap-2.5">
          <Checkbox id="chk-2" checked="indeterminate" />
          <Label htmlFor="chk-2">Trạng thái bán phần</Label>
        </div>
        <div className="flex items-center gap-2.5">
          <Switch id="sw-1" checked={enabled} onCheckedChange={setEnabled} />
          <Label htmlFor="sw-1">Công tắc bật/tắt ({enabled ? 'Bật' : 'Tắt'})</Label>
        </div>
      </div>

      <div className="space-y-4">
        <RadioGroup
          value={radioValue}
          onValueChange={setRadioValue}
          className="flex flex-wrap gap-4"
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem id="rad-auto" value="auto" />
            <Label htmlFor="rad-auto">Tự động</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem id="rad-manual" value="manual" />
            <Label htmlFor="rad-manual">Thủ công</Label>
          </div>
        </RadioGroup>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span>Thanh trượt giá trị</span>
            <span className="font-technical">{sliderValue[0]}%</span>
          </div>
          <Slider value={sliderValue} onValueChange={setSliderValue} max={100} step={5} />
        </div>
      </div>
    </div>
  );
}
