// Helpers for pictures that live on another server instead of under /public.

// true for a full web address, false for a path such as "/images/photo.jpg"
export const isRemote = (src) => /^https?:\/\//.test(src);

// For next/image: photos kept on Unsplash's image servers are asked for at
// exactly the width the screen needs. Photos stored in /public do not need a
// loader; they go through Next as usual.
export const unsplashLoader = ({ src, width, quality }) => `${src}?auto=format&fit=crop&w=${width}&q=${quality || 75}`;
