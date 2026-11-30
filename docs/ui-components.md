# AgriVent IoT — Shared UI Component Library (`src/components/ui/`)

> **Mandatory Reuse Rule**: Before creating any new UI primitive, always inspect `src/components/ui/` and reuse an existing component whenever possible. Never duplicate primitives or introduce arbitrary hex colors.

---

## 1. Technology & Conventions

- **Stack**: ReactJS (JavaScript ES6+/JSX), Tailwind CSS v4, Radix UI primitives (`shadcn/ui` JavaScript mode, `"tsx": false` in `components.json`), `class-variance-authority`, and `lucide-react`.
- **Class Merging**: Centralized `cn()` helper in `@/utils/cnUtility` (`clsx` + `tailwind-merge`).
- **Styling**: All components consume semantic CSS tokens from `src/styles/themes.css` and `src/styles/tokens.css`, supporting both Light and Dark modes automatically.
- **No Business Logic**: `src/components/ui/` contains domain-agnostic primitives only. Domain-specific components (e.g., `StatusBadge`, `MetricCard`, `ConfirmDialog`, `DataTable`) live in `src/components/common/`, `src/components/feedback/`, `src/components/data-display/`, or `src/features/<feature>/components/`.

---

## 2. Available UI Primitives

| Component    | File                                  | Key Exports                                                                                                                                                                                                                                                                          |
| :----------- | :------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button       | `src/components/ui/button.jsx`        | `Button`, `buttonVariants` (`default`, `secondary`, `outline`, `ghost`, `destructive`, `link`; sizes `sm`, `default`, `lg`, `icon`; `isLoading`, `leadingIcon`, `trailingIcon`, `asChild`)                                                                                           |
| IconButton   | `src/components/ui/icon-button.jsx`   | `IconButton` (reuses `Button`, requires `ariaLabel`, optional `title`)                                                                                                                                                                                                               |
| Input        | `src/components/ui/input.jsx`         | `Input` (supports `type`, `disabled`, `readOnly`, `aria-invalid`)                                                                                                                                                                                                                    |
| Label        | `src/components/ui/label.jsx`         | `Label` (supports `required`, `htmlFor`)                                                                                                                                                                                                                                             |
| Textarea     | `src/components/ui/textarea.jsx`      | `Textarea` (supports `rows`, vertical resize, `aria-invalid`, `disabled`, `readOnly`)                                                                                                                                                                                                |
| Select       | `src/components/ui/select.jsx`        | `Select`, `SelectGroup`, `SelectValue`, `SelectTrigger`, `SelectContent`, `SelectLabel`, `SelectItem`, `SelectSeparator`                                                                                                                                                             |
| Checkbox     | `src/components/ui/checkbox.jsx`      | `Checkbox` (checked, unchecked, `indeterminate`, disabled)                                                                                                                                                                                                                           |
| RadioGroup   | `src/components/ui/radio-group.jsx`   | `RadioGroup`, `RadioGroupItem`                                                                                                                                                                                                                                                       |
| Switch       | `src/components/ui/switch.jsx`        | `Switch`                                                                                                                                                                                                                                                                             |
| Slider       | `src/components/ui/slider.jsx`        | `Slider` (single & range values, keyboard support)                                                                                                                                                                                                                                   |
| Card         | `src/components/ui/card.jsx`          | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`                                                                                                                                                                                      |
| Badge        | `src/components/ui/badge.jsx`         | `Badge`, `badgeVariants` (`default`, `secondary`, `outline`, `success`, `warning`, `destructive`, `info`, `neutral`)                                                                                                                                                                 |
| Separator    | `src/components/ui/separator.jsx`     | `Separator` (`horizontal` / `vertical`)                                                                                                                                                                                                                                              |
| Avatar       | `src/components/ui/avatar.jsx`        | `Avatar` (`sm`, `default`, `lg`), `AvatarImage`, `AvatarFallback`                                                                                                                                                                                                                    |
| Tooltip      | `src/components/ui/tooltip.jsx`       | `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent`                                                                                                                                                                                                                     |
| Popover      | `src/components/ui/popover.jsx`       | `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverAnchor`                                                                                                                                                                                                                       |
| DropdownMenu | `src/components/ui/dropdown-menu.jsx` | `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent` |
| Dialog       | `src/components/ui/dialog.jsx`        | `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`                                                                                                                                                        |
| AlertDialog  | `src/components/ui/alert-dialog.jsx`  | `AlertDialog`, `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogAction`, `AlertDialogCancel`                                                                                          |
| Sheet        | `src/components/ui/sheet.jsx`         | `Sheet`, `SheetTrigger`, `SheetClose`, `SheetContent` (`top`, `bottom`, `left`, `right`), `SheetHeader`, `SheetFooter`, `SheetTitle`, `SheetDescription`                                                                                                                             |
| Tabs         | `src/components/ui/tabs.jsx`          | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`                                                                                                                                                                                                                                     |
| Accordion    | `src/components/ui/accordion.jsx`     | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`                                                                                                                                                                                                                 |
| Skeleton     | `src/components/ui/skeleton.jsx`      | `Skeleton`                                                                                                                                                                                                                                                                           |
| Progress     | `src/components/ui/progress.jsx`      | `Progress` (`value` 0–100)                                                                                                                                                                                                                                                           |
| ScrollArea   | `src/components/ui/scroll-area.jsx`   | `ScrollArea`, `ScrollBar`                                                                                                                                                                                                                                                            |
| Table        | `src/components/ui/table.jsx`         | `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableHead`, `TableRow`, `TableCell`, `TableCaption`                                                                                                                                                                             |

---

## 3. Import & Composition Example

```jsx
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function ExamplePanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Thông tin cơ bản</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name" required>
            Tên
          </Label>
          <Input id="name" placeholder="Nhập tên..." />
        </div>
        <Button type="submit">Lưu thay đổi</Button>
      </CardContent>
    </Card>
  );
}
```

---

## 4. Accessibility & Extending Rules

- Preserve Radix UI keyboard navigation, focus trapping, `aria-*` attributes, and native HTML semantics.
- Never use `Tooltip` as the sole mechanism for critical operational alerts or instructions.
- When extending or adding shadcn/ui primitives, generate JavaScript (`.jsx`) only, map styles to existing semantic tokens, and verify both light and dark modes in `/_dev/design-system`.
