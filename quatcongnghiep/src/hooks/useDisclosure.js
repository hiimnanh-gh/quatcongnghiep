import { useCallback, useState } from 'react';

/**
 * Manage boolean open/close state for modals, drawers, and popovers.
 * @param {boolean} [initialOpen]
 * @returns {{ isOpen: boolean, open: () => void, close: () => void, toggle: () => void, setOpen: (v: boolean) => void }}
 */
export function useDisclosure(initialOpen = false) {
  const [isOpen, setIsOpen] = useState(Boolean(initialOpen));

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  return { isOpen, open, close, toggle, setOpen: setIsOpen };
}
