const placeholders = new WeakMap<HTMLImageElement, HTMLElement>();
const selector = '.gallery-card__cover,.news-card>img,#detail-cover,.project-cover';
const handleError = (image: HTMLImageElement) => {
  if (!image.matches(selector) || placeholders.has(image)) return;
  const placeholder = document.createElement('div');
  placeholder.className = 'image-unavailable';
  placeholder.textContent = 'Görsel şu anda yüklenemiyor.';
  image.hidden = true;
  image.after(placeholder); placeholders.set(image, placeholder);
};
document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement) handleError(event.target);
}, true);
document.addEventListener('load', event => {
  if (!(event.target instanceof HTMLImageElement)) return;
  const placeholder = placeholders.get(event.target);
  if (placeholder) { placeholder.remove(); placeholders.delete(event.target); event.target.hidden = false; }
}, true);
document.querySelectorAll<HTMLImageElement>(selector).forEach(image => {
  if (image.complete && image.getAttribute('src') && !image.naturalWidth) handleError(image);
});
