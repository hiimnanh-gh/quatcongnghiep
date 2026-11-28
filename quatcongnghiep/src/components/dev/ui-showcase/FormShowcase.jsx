import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

export function FormShowcase() {
  const [zone, setZone] = useState('zone-a');

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="showcase-name" required>
          Tên khu vực
        </Label>
        <Input id="showcase-name" placeholder="Nhập tên khu vực..." />
      </div>
      <div className="space-y-2">
        <Label htmlFor="showcase-invalid">Trường không hợp lệ</Label>
        <Input id="showcase-invalid" aria-invalid="true" defaultValue="Giá trị lỗi" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="showcase-disabled">Trường vô hiệu hóa</Label>
        <Input id="showcase-disabled" disabled defaultValue="Không thể chỉnh sửa" />
      </div>
      <div className="space-y-2">
        <Label>Chọn phân khu</Label>
        <Select value={zone} onValueChange={setZone}>
          <SelectTrigger aria-label="Chọn phân khu">
            <SelectValue placeholder="Chọn một phân khu" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Danh sách mẫu</SelectLabel>
              <SelectItem value="zone-a">Khu vực A</SelectItem>
              <SelectItem value="zone-b">Khu vực B</SelectItem>
              <SelectItem value="zone-c" disabled>
                Khu vực C (Khóa)
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="showcase-notes">Ghi chú vận hành</Label>
        <Textarea id="showcase-notes" placeholder="Nhập mô tả chi tiết..." rows={3} />
      </div>
    </div>
  );
}
