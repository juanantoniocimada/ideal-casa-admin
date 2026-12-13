import { stripHtml } from './html-text';

describe('stripHtml', () => {
  it('elimina etiquetas y decodifica entidades', () => {
    expect(stripHtml('<p>Hola <strong>mundo</strong> &amp; casa</p>')).toBe(
      'Hola mundo & casa',
    );
  });

  it('devuelve cadena vacía para valores nulos', () => {
    expect(stripHtml(null)).toBe('');
    expect(stripHtml(undefined)).toBe('');
    expect(stripHtml('')).toBe('');
  });

  it('compacta espacios y saltos de línea', () => {
    expect(stripHtml('<p>Uno</p>\n\n<p>Dos</p>')).toBe('Uno Dos');
  });
});
