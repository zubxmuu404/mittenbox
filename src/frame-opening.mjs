// Select the transparent opening connected to the crop's center. Transparent
// pixels outside a round or heart-shaped frame belong to a separate region.
export function openingAlpha(material, stride, x, y, width, height) {
  const alpha = new Uint8Array(width * height);
  const queue = new Uint32Array(alpha.length);
  let used = 0;
  function add(px, py) {
    if (px < 0 || px >= width || py < 0 || py >= height) return;
    const index = py * width + px;
    if (alpha[index]) return;
    alpha[index] = 255;
    if (material[((y + py) * stride + x + px) * 4] < 128) queue[used++] = index;
  }
  add(Math.floor(width / 2), Math.floor(height / 2));
  for (let head = 0; head < used; head++) {
    const index = queue[head];
    const px = index % width, py = Math.floor(index / width);
    // Underlap the antialiased edge by a pixel. The frame is drawn last.
    add(px-1,py);
    add(px+1,py);
    add(px,py-1);
    add(px,py+1);
  }
  return alpha;
}
