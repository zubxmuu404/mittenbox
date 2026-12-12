export const materials=Object.freeze(['acrylic','jelly','pearl','metal']);
export const shapes=Object.freeze({
round:'M50 5A45 45 0 1 1 50 95A45 45 0 1 1 50 5Z',
heart:'M50 24C18 -8 -17 39 50 94C117 39 82 -8 50 24Z',
star:'M50 4L64 35L97 39L73 62L79 95L50 79L21 95L27 62L3 39L36 35Z',
oval:'M50 4A32 46 0 1 1 50 96A32 46 0 1 1 50 4Z',
diamond:'M50 4L94 50L50 96L6 50Z',
teardrop:'M50 4C36 26 12 49 12 66A38 30 0 0 0 88 66C88 49 64 26 50 4Z',
emerald:'M22 5H78L91 18V82L78 95H22L9 82V18Z',
marquise:'M50 4Q-20 50 50 96Q120 50 50 4Z',
flower:'M50 26C28 -13 0 22 25 43C-12 51 9 91 39 75C39 109 80 105 72 72C108 83 117 40 80 38C91 3 57 -6 50 26Z',
clover:'M50 30C20 -13 -8 28 30 50C-13 80 28 108 50 70C80 113 108 72 70 50C113 20 72 -8 50 30Z',
bow:'M50 40Q-2 -5 5 48Q8 70 43 53L23 94L49 79L76 94L57 53Q92 70 95 48Q102 -5 50 40Z',
butterfly:'M48 44C-8 -25 -8 60 36 56C-8 100 47 111 50 59C53 111 108 100 64 56C108 60 108 -25 52 44Z'
});
export function normalizeGem(g={}){
 const color=typeof g.color==='string'&&/^#[0-9a-f]{6}$/i.test(g.color)?g.color:'#F28BB9';
 return {material:materials.includes(g.material)?g.material:'acrylic',shape:Object.hasOwn(shapes,g.shape)?g.shape:'heart',color,opacity:typeof g.opacity==='number'&&Number.isFinite(g.opacity)?Math.max(0,Math.min(1,g.opacity)):1};
}
