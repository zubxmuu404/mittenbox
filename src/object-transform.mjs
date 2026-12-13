const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const rotate = (x, y, rad) => [x * Math.cos(rad) - y * Math.sin(rad), x * Math.sin(rad) + y * Math.cos(rad)];

export function transformObject(position, handle, start, point, paper) {
  const {width, height, left, top} = paper;
  if (!width || !height) return position;
  const {x, y, w, h, angle} = position;
  const dx = point.x - start.x;
  const dy = point.y - start.y;
  if (handle === 'move') {
    return {...position, x:clamp(x + dx * 100 / width, 0, 100 - w), y:clamp(y + dy * 100 / height, 0, 100 - h)};
  }
  if (handle === 'rotate') {
    const cx = left + (x + w / 2) * width / 100;
    const cy = top + (y + h / 2) * height / 100;
    const delta = Math.atan2(point.y - cy, point.x - cx) - Math.atan2(start.y - cy, start.x - cx);
    const nextAngle = ((angle + delta * 180 / Math.PI + 540) % 360) - 180;
    const rad = nextAngle * Math.PI / 180;
    const cosine = Math.abs(Math.cos(rad)), sine = Math.abs(Math.sin(rad));
    const marginX = Math.min(50,(w * cosine + h * height / width * sine) / 2);
    const marginY = Math.min(50,(h * cosine + w * width / height * sine) / 2);
    const nextX = clamp(clamp(x+w/2,marginX,100-marginX)-w/2,0,100-w);
    const nextY = clamp(clamp(y+h/2,marginY,100-marginY)-h/2,0,100-h);
    return {...position, x:nextX, y:nextY, angle:nextAngle};
  }

  const rad = angle * Math.PI / 180;
  const [localX, localY] = rotate(dx, dy, -rad);
  const sideX = handle.includes('e') ? 1 : handle.includes('w') ? -1 : 0;
  const sideY = handle.includes('s') ? 1 : handle.includes('n') ? -1 : 0;
  const nextWidth = clamp(w + sideX * localX * 100 / width, Math.min(5,w), 100);
  const nextHeight = clamp(h + sideY * localY * 100 / height, Math.min(5,h), 100);
  const candidate = progress => {
    const dw = (nextWidth - w) * progress;
    const dh = (nextHeight - h) * progress;
    const [cx,cy] = rotate(sideX * dw * width / 200, sideY * dh * height / 200, rad);
    return {x:x + cx * 100 / width - dw / 2, y:y + cy * 100 / height - dh / 2, w:w+dw, h:h+dh, angle};
  };
  const fits = p => p.x >= -1e-9 && p.y >= -1e-9 && p.x+p.w <= 100+1e-9 && p.y+p.h <= 100+1e-9;
  let result = candidate(1);
  if (!fits(result)) {
    let low = 0, high = 1;
    for (let i=0;i<22;i++) {
      const midpoint = (low+high)/2;
      if (fits(candidate(midpoint))) low=midpoint;
      else high=midpoint;
    }
    result = candidate(low);
  }
  return {...result, x:clamp(result.x,0,100-result.w), y:clamp(result.y,0,100-result.h)};
}
