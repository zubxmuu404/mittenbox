// Frozen material metadata. Design approval is not a distribution license.
const names=["Fine Paper","Kraft Paper","Watercolor Paper","Handmade Paper","Linen","Cotton Canvas","Velvet","Felt","Aged Paper","Crumpled Paper","Recycled Paper","Parchment","Metallic Foil","Pearlescent","Fine Glitter","Glossy Coating","Ribbed Paper","Hammered Paper","Embossed Dots","Embossed Lace"];
const groups=['paper','fabric','vintage','special-finish','embossed'];
export const textureRegistry=Object.freeze(names.map((name,i)=>Object.freeze({id:name.toLowerCase().replaceAll(' ','-'),name,group:groups[Math.floor(i/4)],width:236,height:436,designApproval:'approved',assetRights:'unverified',assetPath:null})));
export const getTexture=id=>textureRegistry.find(t=>t.id===id);
export const canPublishTexture=t=>!!t&&t.designApproval==='approved'&&t.assetRights==='verified'&&typeof t.assetPath==='string'&&/^assets\/textures\/[a-z0-9-]+\.png$/.test(t.assetPath);
