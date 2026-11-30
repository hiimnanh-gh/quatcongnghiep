import * as SliderPrimitive from '@radix-ui/react-slider';
import { cn } from '@/utils/cnUtility';

/**
 * Accessible range/single-value slider primitive.
 */
export function Slider({ className, defaultValue, value, min = 0, max = 100, ...props }) {
  const thumbValues = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : [min];

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        'relative flex w-full touch-none items-center py-2 select-none data-[disabled]:opacity-50',
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track className="bg-bg-muted border-border-default relative h-2 w-full grow overflow-hidden rounded-full border">
        <SliderPrimitive.Range className="bg-brand-primary absolute h-full" />
      </SliderPrimitive.Track>
      {thumbValues.map((_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          className="border-brand-primary bg-bg-surface block h-5 w-5 rounded-full border-2 shadow-[var(--shadow-sm)] transition-colors disabled:pointer-events-none"
        />
      ))}
    </SliderPrimitive.Root>
  );
}
