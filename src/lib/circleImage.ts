interface CircleImageOptions {
  // The whole circle, outline included.
  diameterPixels: number;
  fillColor: string;
  outlineColor: string;
  outlineWidthPixels: number;
  // How many image pixels to draw per screen pixel (2 or 3 is sharp on Retina screens).
  pixelRatio: number;
}

// Draws a filled circle with an outline, as an image MapLibre can use as an icon.
export function drawCircleImage({
  diameterPixels,
  fillColor,
  outlineColor,
  outlineWidthPixels,
  pixelRatio,
}: CircleImageOptions): ImageData {
  const imageSize = Math.ceil(diameterPixels * pixelRatio);
  const canvas = document.createElement("canvas");
  canvas.width = imageSize;
  canvas.height = imageSize;
  const context = canvas.getContext("2d");
  // Only happens if the browser has no 2D canvas at all: an empty (see-through) image.
  if (!context) return new ImageData(imageSize, imageSize);

  const center = imageSize / 2;
  const outlineWidth = outlineWidthPixels * pixelRatio;
  context.beginPath();
  // The outline is drawn half inside and half outside this circle, so keep it in the image.
  context.arc(center, center, (diameterPixels * pixelRatio - outlineWidth) / 2, 0, 2 * Math.PI);
  context.fillStyle = fillColor;
  context.fill();
  context.strokeStyle = outlineColor;
  context.lineWidth = outlineWidth;
  context.stroke();
  return context.getImageData(0, 0, imageSize, imageSize);
}
