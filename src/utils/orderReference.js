export function orderReference(id) {
  return `#${String(id).padStart(3, '0')}`;
}
