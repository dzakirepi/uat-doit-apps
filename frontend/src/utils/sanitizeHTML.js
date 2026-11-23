import DOMPurify from 'dompurify';

export function sanitizeHTML(html = '') {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: [
      'script',
      'iframe',
      'object',
      'embed',
      'form',
      'input',
      'button',
    ],
    FORBID_ATTR: [
      'onerror',
      'onload',
      'onclick',
      'onmouseover',
    ],
    ALLOW_DATA_ATTR: false,
  });
}
