import type { FieldAdapter } from './shared';
import { setNativeValue, triggerEvents, wait } from './shared';

function findNestedEditable(element: HTMLElement): HTMLInputElement | HTMLTextAreaElement | null {
  return element.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea'
  );
}

function isContentEditableElement(element: HTMLElement): boolean {
  return element.isContentEditable || element.getAttribute('contenteditable') === 'true';
}

export const fallbackInputAdapter: FieldAdapter = {
  kind: 'input',
  match() {
    return true;
  },
  async fill(element, value) {
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      setNativeValue(element, value);
      await wait(40);
      return true;
    }

    const nested = findNestedEditable(element);
    if (nested) {
      setNativeValue(nested, value);
      await wait(40);
      return true;
    }

    if (isContentEditableElement(element)) {
      element.textContent = value;
      triggerEvents(element);
      await wait(40);
      return true;
    }

    return false;
  },
  readBack(element) {
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      return element.value.trim();
    }

    const nested = findNestedEditable(element);
    if (nested) return nested.value.trim();

    if (element instanceof HTMLSelectElement) return element.value.trim();
    if (isContentEditableElement(element)) return (element.textContent || '').trim();
    return (element.textContent || '').trim();
  },
};
