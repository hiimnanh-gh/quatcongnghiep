import { cn } from '@/utils/cnUtility';

describe('cnUtility', () => {
  it('merges conditional and conflicting Tailwind classes', () => {
    const isHidden = false;
    expect(cn('px-2 py-1', isHidden && 'hidden', 'px-4')).toBe('py-1 px-4');
  });
});
