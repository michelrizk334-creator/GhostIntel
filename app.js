'use strict';
const $=id=>document.getElementById(id);
const key='ghostintel.references.v1';
const google=q=>'https://www.google.com/search?q='+encodeURIComponent(q);
const bing=q=>'https://www.bing.com/search?q='+encodeURIComponent(q);
const quoted=s=>'"'+s.replace(/"/g,'')+'"';
const providers=[
 ['Google','General public webpages',q=>google(q)],
 ['Bing','Alternative web index',q=>bing(q)],
 ['Google News','Public reporting',q=>'https://news.google.com/search?q='+encodeURIComponent(q)],
 ['LinkedIn · public index','Public professional profile candidates',q=>google(q+' site:linkedin.com/in/')],
 ['Instagram','Public creator and organization pages',q=>google(q+' site:instagram.com')],
 ['Facebook','Public pages and indexed public content',q=>google(q+' site:facebook.com')],
 ['TikTok','Public creator content',q=>google(q+' site:tiktok.com')],
 ['Snapchat','Public creator profiles and content',q=>google(q+' site:snapchat.com')],
 ['X / Twitter','Public posts and profiles',q=>google(q+' (site:x.com OR site:twitter.com)')],
 ['YouTube','Public channels and videos',q=>google(q+' site:youtube.com')],
 ['GitHub','Public developer profile candidates',q=>'https://github.com/search?type=users&q='+encodeURIComponent(q)],
 ['Google Scholar','Publications and author candidates',q=>'https://scholar.google.com/scholar?q='+encodeURIComponent(q)],
 ['Official and organization pages','Public organizational references',q=>google(q+' official OR organization OR university')]
];
function read(){try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[]}catch{return []}}
function write(v){try{localStorage.setItem(key,JSON.stringify(v));return true}catch{$('status').textContent='Local storage unavailable.';return false}}
function node(tag,txt,cls){const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e}
function safeUrl(v){try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}}
function external(url,title){const a=node('a',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
$('search').addEventListener('submit',e=>{e.preventDefault();const n=$('name').value.trim(),c=$('context').value.trim();if(!n)return;const q=quoted(n)+(c?' '+c:'');$('links').replaceChildren();for(const [title,desc,link] of providers){const card=node('div',null,'source');card.append(external(link(q),title+' ↗'),node('small',desc));$('links').append(card)}$('sources').hidden=false;$('status').textContent='Search links ready. Verify each result independently.'});
$('reset').addEventListener('click',()=>{$('search').reset();$('sources').hidden=true;$('links').replaceChildren();$('status').textContent=''});
function render(){const rows=read(),root=$('records');root.replaceChildren();if(!rows.length){root.append(node('p','No references saved.','muted'));return}for(const r of rows){const url=safeUrl(r.url);if(!url)continue;const div=node('div',null,'record');div.append(external(url,String(r.title)),node('div',new URL(url).hostname,'muted'),node('p',String(r.note||'')));const b=node('button','Remove','secondary');b.addEventListener('click',()=>{if(write(read().filter(x=>x.id!==r.id)))render()});div.append(b);root.append(div)}}
$('save').addEventListener('submit',e=>{e.preventDefault();const url=safeUrl($('url').value),title=$('label').value.trim();if(!url||!title){$('status').textContent='Enter a valid HTTP(S) source URL and title.';return}const rows=read();rows.unshift({id:crypto.randomUUID?.()||String(Date.now()),url,title,note:$('note').value.trim()});if(write(rows.slice(0,200))){$('save').reset();render();$('status').textContent='Reference saved locally.'}});
$('clearNotes').addEventListener('click',()=>{if(confirm('Delete all saved references from this browser?')&&write([]))render()});render();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
