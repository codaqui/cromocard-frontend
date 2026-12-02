import { type KeyboardEvent, type RefObject, useEffect } from 'react';

const ARROW_STEPS: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };
const MENU_ITEM = '[role^="menuitem"]';

export function useMenuKeyboard(menuRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    menuRef.current?.querySelector<HTMLElement>(MENU_ITEM)?.focus();
  }, [menuRef]);

  return (event: KeyboardEvent) => {
    const step = ARROW_STEPS[event.key];
    if (!step || !menuRef.current) return;
    event.preventDefault();
    const items = Array.from(menuRef.current.querySelectorAll<HTMLElement>(MENU_ITEM));
    const current = items.findIndex((item) => item === document.activeElement);
    items.at((current + step) % items.length)?.focus();
  };
}
