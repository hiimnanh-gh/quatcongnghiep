import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

describe('Shared UI Primitives', () => {
  it('handles Button click, disabled, and loading states', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(<Button onClick={onClick}>Lưu</Button>);
    await user.click(screen.getByRole('button', { name: 'Lưu' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button disabled onClick={onClick}>
        Lưu
      </Button>
    );
    expect(screen.getByRole('button', { name: 'Lưu' })).toBeDisabled();

    rerender(
      <Button isLoading onClick={onClick}>
        Lưu
      </Button>
    );
    const loadingBtn = screen.getByRole('button', { name: 'Lưu' });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
  });

  it('updates Input value on typing', async () => {
    const user = userEvent.setup();
    render(<Input aria-label="Tên" placeholder="Nhập..." />);

    const input = screen.getByLabelText('Tên');
    await user.type(input, 'AgriVent');
    expect(input).toHaveValue('AgriVent');
  });

  it('toggles Checkbox, Switch, and RadioGroup selection', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Checkbox aria-label="Đồng ý" />
        <Switch aria-label="Kích hoạt" />
        <RadioGroup defaultValue="a">
          <div className="flex items-center gap-2">
            <RadioGroupItem id="opt-a" value="a" />
            <Label htmlFor="opt-a">Phương án A</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem id="opt-b" value="b" />
            <Label htmlFor="opt-b">Phương án B</Label>
          </div>
        </RadioGroup>
      </div>
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Đồng ý' });
    await user.click(checkbox);
    expect(checkbox).toBeChecked();

    const switchEl = screen.getByRole('switch', { name: 'Kích hoạt' });
    await user.click(switchEl);
    expect(switchEl).toHaveAttribute('aria-checked', 'true');

    const radioB = screen.getByRole('radio', { name: 'Phương án B' });
    await user.click(radioB);
    expect(radioB).toBeChecked();
  });

  it('supports Select value changes', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Select onValueChange={onValueChange}>
        <SelectTrigger aria-label="Chọn khu">
          <SelectValue placeholder="Chọn..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="khu-1">Khu 1</SelectItem>
          <SelectItem value="khu-2">Khu 2</SelectItem>
        </SelectContent>
      </Select>
    );

    await user.click(screen.getByRole('combobox', { name: 'Chọn khu' }));
    await user.click(screen.getByRole('option', { name: 'Khu 2' }));
    expect(onValueChange).toHaveBeenCalledWith('khu-2');
  });

  it('supports Slider keyboard value changes', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Slider defaultValue={[50]} min={0} max={100} step={10} onValueChange={onValueChange} />
    );
    const thumb = screen.getByRole('slider');
    thumb.focus();
    await user.keyboard('{ArrowRight}');
    expect(onValueChange).toHaveBeenCalledWith([60]);
  });

  it('opens, closes, and dismisses Dialog with Escape', async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Mở hộp thoại</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Tiêu đề</DialogTitle>
          <DialogDescription>Mô tả</DialogDescription>
          <DialogClose asChild>
            <Button>Đóng lại</Button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    );

    await user.click(screen.getByRole('button', { name: 'Mở hộp thoại' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mở hộp thoại' }));
    await user.click(screen.getByRole('button', { name: 'Đóng lại' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens and closes Sheet', async () => {
    const user = userEvent.setup();
    render(
      <Sheet>
        <SheetTrigger asChild>
          <Button>Mở ngăn kéo</Button>
        </SheetTrigger>
        <SheetContent>
          <SheetTitle>Chi tiết</SheetTitle>
          <SheetDescription>Nội dung ngăn kéo</SheetDescription>
        </SheetContent>
      </Sheet>
    );

    await user.click(screen.getByRole('button', { name: 'Mở ngăn kéo' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Đóng ngăn kéo' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('switches Tabs content', async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="t1">
        <TabsList>
          <TabsTrigger value="t1">Thẻ 1</TabsTrigger>
          <TabsTrigger value="t2">Thẻ 2</TabsTrigger>
        </TabsList>
        <TabsContent value="t1">Nội dung 1</TabsContent>
        <TabsContent value="t2">Nội dung 2</TabsContent>
      </Tabs>
    );

    expect(screen.getByText('Nội dung 1')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Thẻ 2' }));
    expect(screen.getByText('Nội dung 2')).toBeInTheDocument();
  });
});
