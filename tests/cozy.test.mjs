import test from 'node:test';
import assert from 'node:assert/strict';
import {siteMetadata} from '../seo.mjs';
import {giftTemplateStyle} from '../src/gift-templates.mjs';
import {validRelease} from '../src/cozy-settings.mjs';

test('Staging is noindex; production indexes only a confirmed HTTPS URL',()=>{
 const stage=siteMetadata();
 assert.match(stage.meta,/noindex, nofollow/);
 assert.equal(stage.sitemap,null);
 assert.throws(()=>siteMetadata({environment:'production'}));
 const production=siteMetadata({environment:'production',url:'https://example.com'});
 assert.doesNotMatch(production.meta,/noindex/);
 assert.match(production.meta,/rel="canonical"/);
 assert.match(production.sitemap,/<loc>https:\/\/example.com\/<\/loc>/);
});
test('template palettes are independent and selected times are canonical UTC instants',()=>{
 const style=giftTemplateStyle('birthday',{});
 style.colors[0]='edited';
 assert.notEqual(giftTemplateStyle('birthday',{}).colors[0],'edited');
 assert.equal(validRelease('2026-12-13T10:00:00.000Z'),true);
 assert.equal(validRelease('2026-02-30T10:00:00.000Z'),false);
});
