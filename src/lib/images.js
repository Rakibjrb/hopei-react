const FALLBACK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  <rect width="600" height="600" fill="#f4f4f5"/>
  <path d="M210 235h180l-14 170H224z" fill="none" stroke="#a1a1aa" stroke-width="10" stroke-linejoin="round"/>
  <path d="M255 235v-25a45 45 0 0 1 90 0v25" fill="none" stroke="#a1a1aa" stroke-width="10" stroke-linecap="round"/>
  <text x="300" y="470" text-anchor="middle" font-family="system-ui, sans-serif" font-size="26" fill="#a1a1aa">Hopei</text>
</svg>`;

export const IMAGE_FALLBACK = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  FALLBACK_SVG,
)}`;

export function handleImageError(event) {
  event.currentTarget.onerror = null;
  event.currentTarget.src = IMAGE_FALLBACK;
}
