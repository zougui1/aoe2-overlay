/** A plain object, unlike DOMRect, so it can be sent to the main process. */
export function getRect(element: Element) {
  const { x, y, width, height } = element.getBoundingClientRect();

  return { x, y, width, height };
}
