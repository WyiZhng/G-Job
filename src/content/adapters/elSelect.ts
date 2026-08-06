import type { FieldAdapter } from './shared';
import {
  dismissOpenPopups,
  expandSelectValueAliases,
  findVisibleDropdown,
  realClick,
  textsMatch,
  wait,
} from './shared';

function getElSelectRoot(element: HTMLElement): HTMLElement | null {
  return element.closest<HTMLElement>('.el-select, .el-select__wrapper');
}

export const elSelectAdapter: FieldAdapter = {
  kind: 'el-select',
  match(element) {
    if (element.closest('.el-date-editor, .el-date-picker')) return false;
    return Boolean(getElSelectRoot(element));
  },
  async fill(element, value) {
    const root = getElSelectRoot(element);
    if (!root) return false;
    const opener =
      root.querySelector<HTMLElement>('.el-select__wrapper, .select-trigger, .el-input__wrapper') ||
      root;
    let ok = false;
    try {
      opener.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      opener.focus();
      // Element Plus registers its toggle on the trigger. A single native
      // click is important here; replaying a click event and then calling
      // HTMLElement.click() toggles the dropdown open and immediately shut.
      opener.click();
      await wait(450);

      // Element Plus remote selects (for example Lenovo's university field)
      // only render matching options after the internal search input receives text.
      const searchInput = root.querySelector<HTMLInputElement>(
        '.el-select__input:not([readonly]), input.el-input__inner:not([readonly])'
      );
      if (searchInput && value.trim()) {
        searchInput.focus();
        const nativeSetter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          'value'
        )?.set;
        nativeSetter?.call(searchInput, value);
        // Remote Element Plus selects close on blur/change. Send only the
        // input event so Lenovo can finish its debounced search in the open popper.
        searchInput.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }));
        await wait(650);
      }

      const optionSelector =
        '.el-select-dropdown__item, li.el-select-dropdown__item, [role="option"]';
      const isVisibleOption = (node: HTMLElement): boolean => {
        const style = window.getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        return (
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          style.opacity !== '0' &&
          !node.className.toString().includes('hidden') &&
          node.getClientRects().length > 0 &&
          rect.width > 0 &&
          rect.height > 0
        );
      };

      const getOptions = (): { dropdown: HTMLElement | null; options: HTMLElement[] } => {
        const dropdown = findVisibleDropdown([
          '.el-select-dropdown:not([style*="display: none"])',
          '.el-popper:not([style*="display: none"])',
        ]);
        const scopedOptions = Array.from(
          (dropdown || document).querySelectorAll<HTMLElement>(optionSelector)
        );
        // There can be several hidden Element Plus poppers on the page. Only
        // visible options are allowed into the matching pool.
        const portalOptions = Array.from(document.querySelectorAll<HTMLElement>(optionSelector));
        return {
          dropdown,
          options: Array.from(new Set([...scopedOptions, ...portalOptions])).filter(
            isVisibleOption
          ),
        };
      };

      // Remote options may arrive after the select opens. Re-query the active
      // popper so a slow university search does not get mistaken for a miss.
      const variants = expandSelectValueAliases(value);
      for (let attempt = 0; attempt < 12; attempt++) {
        let { options } = getOptions();
        if (options.length === 0 && attempt > 0 && attempt % 3 === 0) {
          // Some Element Plus instances ignore the first synthetic click while
          // the field is being scrolled into view; reopen the trigger and retry.
          opener.click();
          await wait(300);
          ({ options } = getOptions());
        }
        const matchingOption = options.find(option => {
          const text = (option.textContent || '').replace(/\s+/g, ' ').trim();
          return variants.some(variant => textsMatch(text, variant));
        });
        // Element Plus toggles selected items on each click. Use exactly one
        // native option click so a multi-select university chip is not selected
        // and immediately removed by a replayed pointer sequence.
        if (matchingOption) realClick(matchingOption);
        await wait(180);
        ok = variants.some(variant =>
          textsMatch(elSelectAdapter.readBack(element), variant)
        );
        if (ok) break;
        await wait(120);
      }

      // Lenovo's remote university select commits typed text from its blur
      // handler when synthetic option events are ignored by the page.
      if (!ok && searchInput && root.querySelector('.el-select__tags')) {
        searchInput.blur();
        await wait(180);
        ok = variants.some(variant =>
          textsMatch(elSelectAdapter.readBack(element), variant)
        );
      }
      if (ok) await wait(200);
      return ok;
    } finally {
      await dismissOpenPopups({ hard: !ok });
    }
  },
  readBack(element) {
    const root = getElSelectRoot(element);
    return (
      root?.querySelector(
        '.el-select__tags-text, .el-select__selected-item, .el-select__placeholder, .el-input__inner'
      )?.textContent ||
      (element as HTMLInputElement).value ||
      ''
    ).trim();
  },
};
