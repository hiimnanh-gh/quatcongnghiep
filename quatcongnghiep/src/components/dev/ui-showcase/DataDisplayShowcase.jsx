import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function DataDisplayShowcase() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar size="sm">
          <AvatarFallback>AV</AvatarFallback>
        </Avatar>
        <Avatar size="default">
          <AvatarFallback>QT</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback>IoT</AvatarFallback>
        </Avatar>
        <Separator orientation="vertical" className="h-8" />
        <span className="text-text-secondary text-xs">Ví dụ Avatar và Separator</span>
      </div>

      <ScrollArea className="border-border-default max-h-56 rounded-[var(--radius-md)] border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mã mẫu</TableHead>
              <TableHead>Mô tả</TableHead>
              <TableHead>Giá trị</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-technical">ITEM-01</TableCell>
              <TableCell>Hàng dữ liệu mẫu 1</TableCell>
              <TableCell className="font-technical">100</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-technical">ITEM-02</TableCell>
              <TableCell>Hàng dữ liệu mẫu 2</TableCell>
              <TableCell className="font-technical">240</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
}
