/**
 * 画面の中身が替わったときに、キーボードと画面読み上げの位置を、新しい中身の先頭へ移す。
 * `ref` に渡すと、出てきたときに1回だけ動く。
 */
export function focusWhenShown(element: HTMLElement | null): void {
  element?.focus({ preventScroll: true });
}
