/**
 * Convierte descripciones con HTML heredado en texto legible para el panel.
 * No se inyecta HTML en la vista: se eliminan las etiquetas y se decodifican
 * las entidades para evitar interpretar contenido no confiable.
 */
export function stripHtml(value: string | null | undefined): string {
  if (!value) return '';
  const withoutTags = value.replace(/<[^>]*>/g, ' ');
  const textarea = document.createElement('textarea');
  textarea.innerHTML = withoutTags;
  return textarea.value.replace(/\s+/g, ' ').trim();
}
