export type DropdownDirection = 'down' | 'up';
export type DropdownAlign = 'left' | 'center' | 'right';

export interface DropdownPlacement {
  direction: DropdownDirection;
  align: DropdownAlign;
}

export function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 640;
}

export function findScrollContainer(el: HTMLElement | null): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node && node !== document.body && node !== document.documentElement) {
    const overflowY = window.getComputedStyle(node).overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 2
    ) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

/**
 * Computes edge-safe vertical and horizontal placement relative to both the
 * viewport and any enclosing scrollable container (such as the floating widget
 * dialog), respecting sticky headers so upward-flipped popovers never hide behind tabs.
 */
export function computeDropdownPlacement(
  trigger: HTMLElement | null,
  options: {
    estimatedHeight: number;
    estimatedWidth: number;
    preferredAlign?: DropdownAlign;
    stickyTopInset?: number;
  }
): DropdownPlacement {
  const preferredAlign = options.preferredAlign ?? 'left';
  if (!trigger || typeof window === 'undefined') {
    return { direction: 'down', align: preferredAlign };
  }

  const rect = trigger.getBoundingClientRect();
  const scrollParent = findScrollContainer(trigger);
  const parentRect = scrollParent ? scrollParent.getBoundingClientRect() : null;

  // Offset top edge by floating nav (~74px) on page or sticky widget tab bar (52px) inside dialog
  const topInset = options.stickyTopInset ?? (parentRect ? 52 : 84);
  const boundsTop = parentRect ? Math.max(8, parentRect.top + topInset) : topInset;
  const boundsBottom = parentRect
    ? Math.min(window.innerHeight - 8, parentRect.bottom - 6)
    : window.innerHeight - 12;
  const boundsLeft = parentRect ? Math.max(8, parentRect.left + 6) : 12;
  const boundsRight = parentRect
    ? Math.min(window.innerWidth - 8, parentRect.right - 6)
    : window.innerWidth - 12;

  const spaceBelow = boundsBottom - rect.bottom;
  const spaceAbove = rect.top - boundsTop;

  let direction: DropdownDirection = 'down';
  if (spaceBelow < options.estimatedHeight && spaceAbove > spaceBelow + 24) {
    direction = 'up';
  }

  const panelW = Math.max(rect.width, options.estimatedWidth);
  const fitsLeft = rect.left + panelW <= boundsRight;
  const fitsRight = rect.right - panelW >= boundsLeft;
  const centerX = rect.left + rect.width / 2;
  const fitsCenter = centerX - panelW / 2 >= boundsLeft && centerX + panelW / 2 <= boundsRight;

  let align: DropdownAlign = preferredAlign;
  if (preferredAlign === 'left' && !fitsLeft) {
    align = fitsRight ? 'right' : fitsCenter ? 'center' : 'left';
  } else if (preferredAlign === 'right' && !fitsRight) {
    align = fitsLeft ? 'left' : fitsCenter ? 'center' : 'right';
  } else if (preferredAlign === 'center' && !fitsCenter) {
    if (fitsLeft) align = 'left';
    else if (fitsRight) align = 'right';
    else align = 'center';
  }

  return { direction, align };
}
