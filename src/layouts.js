import layouts from '../layouts/master-layouts.json';
export const getLayout=(count,ratio)=>layouts.find(l=>l.boxCount===count&&l.aspectRatio===ratio);
