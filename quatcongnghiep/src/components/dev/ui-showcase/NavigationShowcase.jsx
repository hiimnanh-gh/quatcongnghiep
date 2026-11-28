import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function NavigationShowcase() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Tabs defaultValue="tab-1">
        <TabsList>
          <TabsTrigger value="tab-1">Tổng quan</TabsTrigger>
          <TabsTrigger value="tab-2">Cấu hình</TabsTrigger>
          <TabsTrigger value="tab-3">Nhật ký</TabsTrigger>
        </TabsList>
        <TabsContent value="tab-1">
          <p className="text-text-secondary text-sm">Nội dung thẻ Tổng quan.</p>
        </TabsContent>
        <TabsContent value="tab-2">
          <p className="text-text-secondary text-sm">Nội dung thẻ Cấu hình.</p>
        </TabsContent>
        <TabsContent value="tab-3">
          <p className="text-text-secondary text-sm">Nội dung thẻ Nhật ký.</p>
        </TabsContent>
      </Tabs>

      <Accordion type="single" collapsible>
        <AccordionItem value="item-1">
          <AccordionTrigger>Mục mở rộng thứ nhất</AccordionTrigger>
          <AccordionContent>Nội dung chi tiết của mục thứ nhất.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
          <AccordionTrigger>Mục mở rộng thứ hai</AccordionTrigger>
          <AccordionContent>Nội dung chi tiết của mục thứ hai.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
