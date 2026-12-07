'use strict';
(async()=>{
// Free, approximate article views; no display on public site.
 const pvBase='https://abacus.jasoncameron.dev/',pvNamespace='dharashivtoday-news-pv-20261127';
 async function pvKey(slug){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(slug)));return Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');}
 async function pvRequest(action,slug){const r=await fetch(pvBase+action+'/'+pvNamespace+'/'+await pvKey(slug),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',keepalive:action==='hit'});if(action==='get'&&r.status===404)return 0;if(r.status===429){const e=Error('Page Views: सेवा मर्यादा');e.rateLimited=true;throw e;}if(!r.ok)throw Error('Page Views सेवा उपलब्ध नाही');const j=await r.json();if(!Number.isSafeInteger(j.value)||j.value<0)throw Error('Page Views डेटा उपलब्ध नाही');return j.value;}

 const trackedViews=new Set(),pendingViews=new Set();
 async function trackArticleView(slug){
  slug=String(slug||'');if(!['https://dharashivtoday.com','https://www.dharashivtoday.com'].includes(location.origin)||!/^[a-z0-9][a-z0-9_-]{2,115}$/.test(slug)||trackedViews.has(slug)||pendingViews.has(slug))return;
  if(document.visibilityState!=='visible'){const resume=()=>{if(document.visibilityState==='visible'){document.removeEventListener('visibilitychange',resume);trackArticleView(slug)}};document.addEventListener('visibilitychange',resume);return;}
  const key='free-pv-v1:'+slug;try{if(localStorage.getItem(key)){trackedViews.add(slug);return}}catch{}
  pendingViews.add(slug);try{await pvRequest('hit',slug);trackedViews.add(slug);try{localStorage.setItem(key,'1')}catch{}}catch{}finally{pendingViews.delete(slug)}
 }
 const ROOT='/dharashivtoday/';
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[x]));
 const categories=['मुख्यपृष्ठ','ताज्या बातम्या','विशेष बातम्या','जिल्हा','क्राईम','राजकारण','शेती','विकास','शिक्षण','नोकरी','पर्यटन','क्रीडा','मनोरंजन','विशेष लेख','संपादकीय'];
 const district=['धाराशिव','तुळजापूर','कळंब','भूम','परंडा','वाशी','उमरगा','लोहारा'];
 const categorySlugs={"मुख्यपृष्ठ":"home","ताज्या बातम्या":"latest-news","धाराशिव ठळक बातम्या":"dharashiv-highlights","विशेष बातम्या":"featured-news","जिल्हा":"district","क्राईम":"crime","राजकारण":"politics","शेती":"agriculture","विकास":"development","शिक्षण":"education","नोकरी":"jobs","पर्यटन":"tourism","क्रीडा":"sports","मनोरंजन":"entertainment","विशेष लेख":"special-articles","संपादकीय":"editorial"};
 const talukaSlugs={"धाराशिव":"dharashiv","तुळजापूर":"tuljapur","कळंब":"kallam","भूम":"bhoom","परंडा":"paranda","वाशी":"washi","उमरगा":"umarga","लोहारा":"lohara"};
 const reverse=map=>Object.fromEntries(Object.entries(map).map(([label,slug])=>[slug,label]));
 const categoryLabels=reverse(categorySlugs),talukaLabels=reverse(talukaSlugs);
 const categoryUrl=label=>Object.hasOwn(talukaSlugs,label)?ROOT+'?taluka='+talukaSlugs[label]:ROOT+'?category='+encodeURIComponent(Object.hasOwn(categorySlugs,label)?categorySlugs[label]:label);
 const talukaUrl=label=>categoryUrl(label);
 const CHANNEL='UCgXmATfMB5qHTrwDBlcZNpA';
 const PLAYLIST='UU'+CHANNEL.slice(2);
 let stories=[],settings={},layout={},query='';
 const storyUrl=p=>ROOT+'batmi/'+encodeURIComponent(p.slug)+'/';
 const dateFmt=s=>{try{return new Intl.DateTimeFormat('mr-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'}).format(new Date(String(s).slice(0,10)+'T12:00:00+05:30'))}catch{return String(s||'')}};
 $('todayDate').textContent=new Intl.DateTimeFormat('mr-IN',{day:'numeric',month:'long',year:'numeric',weekday:'long',timeZone:'Asia/Kolkata'}).format(new Date());
 $('footerYear').textContent=new Date().getFullYear();
 const visible=()=>stories.filter(p=>p&&p.slug&&p.title&&p.published!==false&&p.status!=='draft').sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.updated||'').localeCompare(String(a.updated||'')));
 const image=(p,full=false)=>{const raw=String((!full&&p.thumbImage)||p.image||'');if(/^assets\/(?:uploads|branding)\/[a-zA-Z0-9_.-]+\.(?:png|jpg|jpeg|webp)$/i.test(raw))return ROOT+raw;try{const u=new URL(raw);if(u.protocol==='https:'&&u.hostname==='dharashivlive.com'&&u.pathname.startsWith('/wp-content/uploads/')&&/\.(png|jpg|jpeg|webp)$/i.test(u.pathname))return u.href}catch{}return ''};
 const cover=p=>{const src=image(p,true);return '<span class="thumb">'+(src?'<img loading="lazy" decoding="async" src="'+esc(src)+'" alt="'+esc(p.title)+'">':'<span class="placeholder">धाराशिव टुडे</span>')+'</span>'};
 const info=p=>'<div class="post-mini-meta">'+esc(dateFmt(p.date))+'</div>';
 const subheading=p=>{const explicit=String(p.subheading||p.subtitle||'').trim();if(explicit)return explicit;const summary=String(p.summary||p.description||'').replace(/\s*\[…\]\s*$/,'').trim();if(!summary)return '';const first=summary.match(/^.*?[.!?।](?=\s|$)/u)?.[0]||summary;return first.length<=180?first:first.slice(0,180).replace(/\s+\S*$/u,'')+'…';};
 const card=p=>'<a class="news-card" href="'+storyUrl(p)+'">'+cover(p)+'<div class="category">'+esc(p.category||'बातमी')+'</div><h3>'+esc(p.title)+'</h3>'+(subheading(p)?'<p>'+esc(subheading(p))+'</p>':'')+info(p)+'</a>';
 // All editorial sections use exact Admin category membership, not title, tags or summary.
 const isPublished=p=>!!(p&&p.slug&&p.title&&p.published!==false&&p.status!=='draft');
 const categoryStories=(list,cat)=>list.filter(p=>isPublished(p)&&p.category===cat);
 // Home, search and the explicitly mixed highlights feed are not editorial categories.
 const listingStories=(list,cat)=>!cat||cat==='मुख्यपृष्ठ'||cat==='धाराशिव ठळक बातम्या'?list.filter(isPublished):categoryStories(list,cat);
 const inSearch=p=>!query||[p.title,p.summary,p.category,p.author,...(p.tags||[])].join(' ').toLocaleLowerCase('mr-IN').includes(query.toLocaleLowerCase('mr-IN'));
 function nav(){
  const menu=Array.isArray(layout.menu)&&layout.menu.length?layout.menu:categories;
  $('navLinks').innerHTML=menu.map((cat,i)=>'<a data-category="'+esc(cat)+'" href="'+(cat==='मुख्यपृष्ठ'?ROOT:categoryUrl(cat))+'">'+(cat==='मुख्यपृष्ठ'?'<svg class="nav-home-icon" xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#d60012" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9"/><path d="M10 21v-7h4v7"/></svg>':esc(cat))+'</a>').join('');
  $('listingLinks').innerHTML=menu.filter(t=>t!=='मुख्यपृष्ठ').map(t=>'<a href="'+categoryUrl(t)+'">'+esc(t)+'</a>').join('');
 }
 function breaking(list){
  const latest=Array.isArray(list)?list:visible();
  const requested=Array.isArray(layout.breaking)?layout.breaking.filter(x=>String(x||'').trim()):[];
  const headlines=requested.length?requested:latest.slice(0,7).map(p=>p.title);
  const news=headlines.length?headlines:[settings.breakingText||'जिल्ह्याचा आवाज... जनतेची बातमी!'];
  const items=news.map((headline)=>{
   const clean=String(headline).replace(/\s+/g,' ').trim();
   const match=latest.find(p=>p.title.trim()===clean)||latest.find(p=>p.title.includes(clean)||clean.includes(p.title));
   const destination=match?storyUrl(match):categoryUrl('ताज्या बातम्या');
   const label=match?'संपूर्ण बातमी वाचा':'ताज्या बातम्या पाहा';
   return '<a class="ticker-item" href="'+destination+'" title="'+esc(clean)+'" aria-label="'+esc(clean+' — '+label)+'">'+esc(clean)+'</a>';
  }).join('');
  const track=$('tickerNews');
  track.classList.remove('ticker-running');
  track.innerHTML='<span class="ticker-group">'+items+'</span><span class="ticker-group" aria-hidden="true">'+items+'</span>';
  const first=track.firstElementChild, second=track.lastElementChild;
  const measure=()=>{
   const width=track.parentElement.clientWidth;
   const base=first.getBoundingClientRect().width/(Number(first.dataset.copies)||1);
   if(!width||!base)return;
   const copies=Math.max(1,Math.ceil((width+100)/base));
   if(first.dataset.copies!==String(copies)){
    first.innerHTML=items.repeat(copies);second.innerHTML=items.repeat(copies);
    first.dataset.copies=String(copies);
    second.querySelectorAll('a').forEach(a=>a.tabIndex=-1);
   }
   track.style.setProperty('--ticker-duration',Math.max(4,first.getBoundingClientRect().width/80)+'s');
   track.classList.add('ticker-running');
  };
  measure();
  if(document.fonts?.ready)document.fonts.ready.then(measure);
  if(typeof ResizeObserver!=='undefined'){
   if(track._tickerObserver)track._tickerObserver.disconnect();
   track._tickerObserver=new ResizeObserver(measure);
   track._tickerObserver.observe(track.parentElement);
  }
 }
 function homepage(list){
  const latestCategory=categoryStories(list,'ताज्या बातम्या');
  const p=latestCategory[0];
  $('heroGrid').innerHTML=p?'<a class="lead-card" href="'+storyUrl(p)+'">'+cover(p)+'<h2>'+esc(p.title)+'</h2>'+info(p)+'</a>':'<div class="front-empty"><span>धाराशिव टुडे</span><h2>जिल्ह्याच्या ताज्या बातम्या</h2><p>‘ताज्या बातम्या’ कॅटेगरीतील बातमी प्रकाशित झाल्यावर येथे दिसेल.</p><a href="'+ROOT+'admin/">बातमी प्रसिद्ध करा →</a></div>';
  $('headlineBrief').innerHTML=latestCategory.slice(1,5).map(x=>'<a class="brief-card" href="'+storyUrl(x)+'"><h3>'+esc(x.title)+'</h3>'+cover(x)+'</a>').join('')||'<div class="brief-empty">‘ताज्या बातम्या’ कॅटेगरीतील इतर बातम्या येथे दिसतील.</div>';
  const specialStories=categoryStories(list,'विशेष बातम्या').slice(0,3);
  $('specialList').innerHTML=specialStories.map(x=>'<a class="special-card" href="'+storyUrl(x)+'"><div class="special-story-copy"><span class="tag">'+esc(x.category||'विशेष')+'</span><h3>'+esc(x.title)+'</h3></div>'+cover(x)+'</a>').join('')||'<div class="brief-empty">विशेष बातम्या येथे प्रसिद्ध होतील.</div>';
  const frontSlugs=new Set([...latestCategory.slice(0,5),...specialStories].map(x=>x.slug));
  $('latestGrid').innerHTML=list.filter(x=>!frontSlugs.has(x.slug)).slice(0,6).map(card).join('')||'<div class="empty-results">Admin मधून बातम्या प्रकाशित झाल्यावर येथे दिसतील.</div>';
  $('districtGrid').innerHTML=(settings.districts||district).map(x=>'<a href="'+talukaUrl(x)+'">'+esc(x)+' →</a>').join('');
  const sectionCats=['क्राईम','राजकारण','शेती','विकास','शिक्षण','नोकरी','पर्यटन','जिल्हा','क्रीडा','मनोरंजन','विशेष लेख','संपादकीय'].filter(cat=>categoryStories(list,cat).length>0);
  // Each topic displays only published stories assigned to its own category.
  const compactRow=p=>'<a class="topic-row" href="'+storyUrl(p)+'" title="'+esc(p.title)+'">'+cover(p)+'<span><strong>'+esc(p.title)+'</strong></span></a>';
  const sectionHTML=cat=>{
   const relevant=categoryStories(list,cat);
   const chosen=relevant.slice(0,3);
   const more=categoryUrl(cat);
   const rows=chosen.map((p,i)=>i===0?'<a class="topic-main" href="'+storyUrl(p)+'" title="'+esc(p.title)+'">'+cover(p)+'<strong>'+esc(p.title)+'</strong>'+'</a>':compactRow(p)).join('');
   return '<section class="topic-panel"><div class="topic-heading"><h3>'+esc(cat)+'</h3><span class="heading-line"></span><a class="view-more" href="'+more+'">View More →</a></div><div class="topic-stories">'+rows+'</div></section>';
  };
  const band=$('categoryBand');
  band.dataset.count=String(sectionCats.length);
  band.dataset.odd=String(sectionCats.length%2===1);
  const cols=sectionCats.length<=4?Math.max(1,sectionCats.length):sectionCats.length===5?3:3;
  band.style.setProperty('--dt-category-cols',String(cols));
  band.innerHTML=sectionCats.map(sectionHTML).join('');
  band.closest('.category-section').hidden=sectionCats.length===0;
  if(sectionCats.length===5){band.dataset.five='true';}else{delete band.dataset.five;}
 }
 // Category archive: ten stories per page.
function newsArchivePage(items,requested,link){
 const size=10,total=Math.max(1,Math.ceil(items.length/size));
 const parsed=Number(requested),page=Number.isSafeInteger(parsed)&&parsed>0?Math.min(parsed,total):1;
 const rows=items.slice((page-1)*size,page*size);
 if(!items.length)return {rows,nav:'',page};
 const button=(n,label,rel='')=>'<a href="'+esc(link(n))+'"'+(rel?' rel="'+rel+'"':'')+'>'+label+'</a>';
 const numbers=[...new Set([1,total,...Array.from({length:5},(_,i)=>page+i-2).filter(n=>n>=1&&n<=total)])].sort((a,b)=>a-b);
 let nav='<div class="news-archive-pagination" role="navigation" aria-label="बातम्यांची पृष्ठे">';
 if(page>1)nav+=button(page-1,'‹ मागील','prev');
 numbers.forEach((n,i)=>{if(i&&n>numbers[i-1]+1)nav+='<span aria-hidden="true">…</span>';nav+=n===page?'<span aria-current="page">'+n+'</span>':button(n,n);});
 if(page<total)nav+=button(page+1,'पुढील ›','next');
 nav+='<span class="news-archive-count">पृष्ठ '+page+' / '+total+' · एकूण '+items.length+' बातम्या</span></div>';
 if(!document.getElementById('news-archive-pagination-style')){const style=document.createElement('style');style.id='news-archive-pagination-style';style.textContent='.news-archive-pagination{display:flex!important;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin:24px 0;padding:12px 0;background:transparent!important;border:0!important;grid-column:1/-1}.news-archive-pagination a,.news-archive-pagination span[aria-current]{display:inline-flex;align-items:center;justify-content:center;min-width:40px;min-height:40px;padding:5px 12px;border:1px solid #b6b6b6;border-radius:5px;color:inherit;text-decoration:none;font-weight:700;box-sizing:border-box}.news-archive-pagination span[aria-current]{background:#b71922;color:#fff;border-color:#b71922}.news-archive-count{flex-basis:100%;text-align:center;font-size:13px;opacity:.8;margin-top:4px}.news-archive-pagination a:hover,.news-archive-pagination a:focus-visible{outline:2px solid #b71922;outline-offset:2px}';document.head.appendChild(style);}
 return {rows,nav,page};
}
function newsArchiveQueryLink(n){const u=new URL(location.href);if(n===1)u.searchParams.delete('newsPage');else u.searchParams.set('newsPage',String(n));return u.pathname+u.search+u.hash;}

 function listing(cat,list){
  $('homeSections').hidden=true;$('listingSections').hidden=false;$('articleSection').hidden=true;
  const title=cat?(query?cat+' — शोध : '+query:cat):(query?'शोध : '+query:'ताज्या बातम्या');$('listingHeading').textContent=title;
  const exact=listingStories(list,cat).filter(inSearch);
  const paged=cat?newsArchivePage(exact,new URLSearchParams(location.search).get('newsPage'),newsArchiveQueryLink):{rows:exact,nav:''};
  $('listingGrid').innerHTML=(paged.rows.map(card).join('')||'<div class="empty-results">या विभागात अजून प्रकाशित बातम्या नाहीत.</div>')+paged.nav;
  document.title=title+' | धाराशिव टुडे';
 }
 const validVideoId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{11}$/.test(id);
function videoPlayer(id){
 const box=document.createElement('div');box.className='dt-inline-video-player';box.style.cssText='width:100%;max-width:100%;aspect-ratio:16/9;margin:20px 0;background:#111;border-radius:8px;overflow:hidden';
 const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1';frame.title='YouTube व्हिडिओ';frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';frame.allow='accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';frame.allowFullscreen=true;frame.style.cssText='display:block;width:100%;height:100%;border:0';
 box.append(frame);
 const fallback=document.createElement('a');fallback.href='https://www.youtube.com/watch?v='+id;fallback.target='_blank';fallback.rel='noopener noreferrer';fallback.textContent='▶ YouTube वर पहा';fallback.style.cssText='display:block;margin:-10px 0 20px;font-size:14px;color:#b00012';
 const wrapper=document.createElement('div');wrapper.append(box,fallback);return wrapper;
}
 function cleanHtml(raw){
  const doc=new DOMParser().parseFromString(String(raw||''),'text/html');
  const allowed=new Set(['P','BR','B','STRONG','H2','H3','I','EM','U','S','OL','UL','LI','BLOCKQUOTE','A','IMG']);
  const refuse=new Set(['SCRIPT','STYLE','IFRAME','SVG','FORM','INPUT','OBJECT','BUTTON','LINK','META','EMBED']);
  const dst=document.createElement('div');
  function copy(root,out){for(const n of [...root.childNodes]){
   if(n.nodeType===3){out.appendChild(document.createTextNode(n.textContent));continue}if(n.nodeType!==1)continue;
   if(n.tagName==='DIV'&&n.classList.contains('dt-inline-video')){const id=n.getAttribute('data-youtube-id');if(validVideoId(id))out.appendChild(videoPlayer(id));continue}
   if(refuse.has(n.tagName))continue;
   if(!allowed.has(n.tagName)){copy(n,out);continue}
   const el=document.createElement(n.tagName.toLowerCase());
   if(n.tagName==='A'){let u;try{u=new URL(n.getAttribute('href')||'')}catch{continue}if(!['https:','http:'].includes(u.protocol))continue;el.href=u.href;el.rel='noopener noreferrer nofollow';el.target='_blank'}
   if(n.tagName==='IMG'){const src=n.getAttribute('src')||'';let url;try{url=new URL(src,location.origin)}catch{continue}
    const match=url.pathname.match(/^\/(?:dharashivtoday\/)?(assets\/uploads\/[a-z0-9_.-]+\.(?:png|jpg|jpeg|webp))$/i);
    if(!match||!(url.origin===location.origin||url.origin==='https://catonpe-droid.github.io'||url.origin==='https://dharashivtoday.com'||url.origin==='https://www.dharashivtoday.com'))continue;el.src=new URL(ROOT+match[1],location.origin).href;el.alt=(n.getAttribute('alt')||'').slice(0,150);el.loading='lazy';out.appendChild(el);continue}
   copy(n,el);out.appendChild(el)
  }}copy(doc.body,dst);return dst.innerHTML;
 }
 const socialIcon={
  whatsapp:'<path d="M20.5 3.5a11.1 11.1 0 0 0-17 13.3L2 22l5.4-1.5a11.1 11.1 0 0 0 13.1-17Z"/><path d="M9 7.5c.4-.4.8-.4 1.1.2l.9 2c.1.3 0 .6-.3.9l-.6.7c1 1.8 2 2.6 3.6 3.5l.9-.7c.3-.2.6-.3.9-.1l1.8.9c.5.3.6.7.2 1.1-.6.8-1.4 1.1-2.4.9-3.5-.8-6.9-4.2-7.7-7.5-.2-1 .2-1.8 1.6-2.9Z"/>',
  facebook:'<path d="M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h3l.5-4H13V7c0-.7.4-1 1-1h1V3Z"/>',
  x:'<path d="M4 4l16 16M20 4 4 20M4 4h4l12 16h-4M20 4h-4L4 20h4"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  share:'<path d="M12 16V3m0 0L7 8m5-5 5 5"/><path d="M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/>',
  home:'<path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9"/><path d="M10 21v-7h4v7"/>'
 };
 const iconSvg=(name)=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+socialIcon[name]+'</svg>';
 function article(slug,list){
  $('homeSections').hidden=true;$('listingSections').hidden=true;$('articleSection').hidden=false;
  const p=list.find(x=>x.slug===slug);
  if(!p){$('articleMount').innerHTML='<div class="empty-results">ही बातमी उपलब्ध नाही. <a href="'+ROOT+'">मुख्यपृष्ठावर जा</a></div>';return}
  document.title=(p.seoTitle||p.title)+' | धाराशिव टुडे';
  const body=Array.isArray(p.body)?p.body.join('\n\n'):String(p.body||'');
  const html=p.bodyHtml?cleanHtml(p.bodyHtml):body.split(/\n\s*\n/).filter(Boolean).map(par=>'<p>'+esc(par).replace(/\n/g,'<br>')+'</p>').join('');
  // Gallery uploads are stored separately from the cover and rich-text body.
  const usedImages=new Set([image(p,true)]);
  const renderedBody=new DOMParser().parseFromString(html,'text/html');
  for(const node of renderedBody.querySelectorAll('img[src]')){
   try{usedImages.add(new URL(node.getAttribute('src'),location.origin).pathname)}catch{}
  }
  const gallery=(Array.isArray(p.gallery)?p.gallery:[]).map(path=>image({image:path},true)).filter(src=>{
   if(!src||usedImages.has(src))return false;
   usedImages.add(src);return true;
  });
  const galleryHtml=gallery.length?'<section class="article-gallery" aria-label="बातमीतील छायाचित्रे">'+gallery.map((src,i)=>'<figure class="article-figure"><img src="'+esc(src)+'" alt="'+esc(p.title+' — छायाचित्र '+(i+1))+'" loading="lazy" decoding="async"></figure>').join('')+'</section>':'';
  const shareUrl=new URL(storyUrl(p),location.origin).href;
  const shareTitle=p.title+' | धाराशिव टुडे';
  const shareStrip='<div class="social-share" aria-label="बातमी शेअर करा">'
   +'<div class="share-label">'+iconSvg('share')+' <span>ही बातमी शेअर करा</span></div>'
   +'<div class="share-options">'
   +'<a class="share-option share-wa" href="https://wa.me/?text='+encodeURIComponent(shareTitle+'\n'+shareUrl)+'" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp वर बातमी शेअर करा">'+iconSvg('whatsapp')+'<span>WhatsApp</span></a>'
   +'<a class="share-option share-fb" href="https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(shareUrl)+'" target="_blank" rel="noopener noreferrer" aria-label="Facebook वर बातमी शेअर करा">'+iconSvg('facebook')+'<span>Facebook</span></a>'
   +'<a class="share-option share-x" href="https://twitter.com/intent/tweet?text='+encodeURIComponent(shareTitle)+'&url='+encodeURIComponent(shareUrl)+'" target="_blank" rel="noopener noreferrer" aria-label="X वर बातमी शेअर करा">'+iconSvg('x')+'<span>Post</span></a>'
   +'<button class="share-option share-copy copy-news-link" type="button" aria-label="बातमीची लिंक कॉपी करा">'+iconSvg('copy')+'<span>लिंक कॉपी</span></button>'
   +(typeof navigator.share==='function'?'<button class="share-option share-native" type="button" aria-label="इतर ॲपवर शेअर करा">'+iconSvg('share')+'<span>Share</span></button>':'')
   +'</div><span class="share-status" aria-live="polite"></span></div>';
  const related=categoryStories(list,p.category).filter(x=>x.slug!==slug).slice(0,6);
  const relatedHtml=related.map(x=>'<a class="related-story" href="'+storyUrl(x)+'">'+cover(x)+'<span>'+esc(x.title)+'</span></a>').join('');
  const main='<article class="article-main"><div class="article-kicker"><span class="article-category">'+esc(p.category||'बातमी')+'</span><span class="article-source-brand">DHARASHIV TODAY</span></div>'
   +'<h1>'+esc(p.title)+'</h1>'
   +'<div class="article-meta">'+iconSvg('share')+' <span>'+esc(dateFmt(p.date))+'</span> <span class="article-meta-dot">•</span> <span>'+esc(!p.author||/^(धाराशिव (?:टुडे|लाईव्ह)(?: न्यूज)? डेस्क)$/u.test(String(p.author).trim())?'धाराशिव टुडे डेस्क':p.author)+'</span></div>'
   +(subheading(p)?'<p class="article-intro">'+esc(subheading(p))+'</p>':'')
   +(image(p,true)?'<figure class="article-figure"><img src="'+esc(image(p,true))+'" alt="'+esc(p.title)+'" decoding="async"><figcaption>छायाचित्र : '+esc(p.imageCredit||p.source||'धाराशिव टुडे')+'</figcaption></figure>':'')
   +'<div class="article-body">'+html+'</div>'+galleryHtml
   +(p.sourceUrl&&/^https:\/\/dharashivlive\.com\//.test(p.sourceUrl)?'<div class="source-credit">स्रोत : <a href="'+esc(p.sourceUrl)+'" target="_blank" rel="noopener noreferrer">धाराशिव लाईव्ह — मूळ बातमी</a> · '+esc(dateFmt(p.date))+'</div>':'')
   +'<div class="article-after"><span>ही बातमी उपयोगी वाटली? आपल्या मित्रांपर्यंत पोहोचवा.</span>'+shareStrip+'</div>'
   +'<a class="back-to-home" href="'+ROOT+'">'+iconSvg('home')+' मुख्यपृष्ठावर परत जा</a></article>';
  trackArticleView(p.slug);
  $('articleMount').innerHTML='<div class="article-layout">'+main+'<aside class="article-sidebar"><div class="article-sidebar-heading"><span>आणखी बातम्या</span></div>'+relatedHtml+'</aside></div>';
  $('articleMount').querySelectorAll('.copy-news-link').forEach(btn=>btn.addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(shareUrl);
    const status=btn.closest('.social-share')?.querySelector('.share-status');if(status)status.textContent='✓ लिंक कॉपी झाली';
    btn.querySelector('span').textContent='कॉपी झाली';
   }catch(e){const status=btn.closest('.social-share')?.querySelector('.share-status');if(status)status.textContent='लिंक कॉपी झाली नाही. ब्राउझरची परवानगी तपासा.'}
  }));
  $('articleMount').querySelectorAll('.share-native').forEach(btn=>btn.addEventListener('click',async()=>{
   try{await navigator.share({title:shareTitle,text:p.title,url:shareUrl})}catch(e){if(e.name!=='AbortError'){const status=btn.closest('.social-share')?.querySelector('.share-status');if(status)status.textContent='शेअर करता आले नाही.'}}
  }));
 }
 function render(){
  const list=visible(),params=new URLSearchParams(location.search);
  let slug=document.documentElement.dataset.story||params.get('article')||'';
  if(!slug){const m=location.pathname.match(/\/batmi\/([a-z0-9_-]+)\/?/i);if(m)slug=m[1]}
  // Taluka navigation is an exact editorial category, never a full-text search.
  const taluka=params.get('taluka')||'';
  query=params.get('q')||'';
  const rawCat=params.get('category')||'';
  const talukaCat=Object.hasOwn(talukaLabels,taluka)?talukaLabels[taluka]:Object.hasOwn(talukaSlugs,taluka)?taluka:'';
  const cat=taluka?talukaCat||'अवैध तालुका':Object.hasOwn(categoryLabels,rawCat)?categoryLabels[rawCat]:Object.hasOwn(talukaLabels,rawCat)?talukaLabels[rawCat]:rawCat;
  if(rawCat&&Object.hasOwn(categorySlugs,rawCat)){params.set('category',categorySlugs[rawCat]);history.replaceState(history.state,'',location.pathname+'?'+params.toString()+location.hash);}
  $('searchInput').value=query;
  $('breadcrumb').hidden=!slug&&!cat&&!query;$('breadcrumb').innerHTML='<a href="'+ROOT+'">मुख्यपृष्ठ</a> / '+esc(cat|| (slug?'बातमी':'शोध'));
  if(slug)article(slug,list);else if(cat||query)listing(cat,list);else{
   $('homeSections').hidden=false;$('listingSections').hidden=true;$('articleSection').hidden=true;homepage(list);document.title='धाराशिव टुडे | जिल्ह्याचा आवाज... जनतेची बातमी!';
  }
  $('navLinks').querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.dataset.category===(cat||(!slug&&!query?'मुख्यपृष्ठ':''))));
 }
 $('searchToggle').addEventListener('click',()=>{$('searchPanel').hidden=!$('searchPanel').hidden;if(!$('searchPanel').hidden)$('searchInput').focus()});
 $('searchInput').addEventListener('input',e=>{const v=e.target.value.trim();const next=v?ROOT+'?q='+encodeURIComponent(v):ROOT;history.replaceState({},'',next);render()});
 $('searchClear').addEventListener('click',()=>{history.replaceState({},'',ROOT);render()});
 $('menuToggle').addEventListener('click',()=>{const next=!$('navLinks').classList.contains('expanded');$('navLinks').classList.toggle('expanded',next);$('menuToggle').setAttribute('aria-expanded',String(next))});
 const playlistSrc='https://www.youtube-nocookie.com/embed/videoseries?list='+PLAYLIST+'&autoplay=1&mute=1&playsinline=1&rel=0';
 const liveSrc='https://www.youtube-nocookie.com/embed/live_stream?channel='+CHANNEL+'&autoplay=1&mute=1&playsinline=1';
 function player(mode){$('videoPlayer').src=mode==='live'?liveSrc:playlistSrc;$('liveBtn').classList.toggle('is-active',mode==='live');$('playlistBtn').classList.toggle('is-active',mode!=='live');}
 $('liveBtn').addEventListener('click',()=>player('live'));$('playlistBtn').addEventListener('click',()=>player('playlist'));
 player('playlist');
 try{
  const [newsRes,settingsRes,layoutRes]=await Promise.all([fetch(ROOT+'data/news.json?t='+Date.now(),{cache:'no-store'}),fetch(ROOT+'data/settings.json?t='+Date.now(),{cache:'no-store'}),fetch(ROOT+'data/layout.json?t='+Date.now(),{cache:'no-store'})]);
  if(newsRes.ok)stories=await newsRes.json();if(settingsRes.ok)settings=await settingsRes.json();if(layoutRes.ok)layout=await layoutRes.json();if(!Array.isArray(stories))stories=[];
 }catch(e){console.warn('DharashivToday initial load:',e)}
 nav();breaking(visible());render();window.addEventListener('popstate',render);
})();


// PUBLIC_TEXT_COPY_PROTECTION_V1 — UI deterrent only; never alters indexed content or share URLs.
(function () {
  'use strict';
  if (/(?:^|\/)(?:admin(?:[-_][^/]*)?|editor|dashboard|login|cms)(?:\/|\.html?$|$)/i.test(location.pathname)) return;
  if (document.getElementById('public-text-copy-protection')) return;
  const style = document.createElement('style');
  style.id = 'public-text-copy-protection';
  style.textContent = 'body, body * {-webkit-user-select:none!important;user-select:none!important;} body input,body textarea,body select,body [contenteditable]:not([contenteditable="false"]),body [contenteditable]:not([contenteditable="false"]) *,body [role="textbox"],body [role="textbox"] *{-webkit-user-select:text!important;user-select:text!important;}';
  document.head.appendChild(style);
  const element = node => node && (node.nodeType === 1 ? node : node.parentElement);
  const editable = node => {
    const e = element(node);
    return !!(e && (e.isContentEditable || e.closest('input,textarea,select,[role="textbox"]')));
  };
  const preventText = event => {
    if (editable(event.target)) return;
    event.preventDefault();
  };
  document.addEventListener('selectstart', preventText, true);
  document.addEventListener('copy', preventText, true);
  document.addEventListener('cut', preventText, true);
  document.addEventListener('contextmenu', event => {
    const e = element(event.target);
    if (editable(e) || (e && e.closest('a,button,video,audio,iframe'))) return;
    event.preventDefault();
  }, true);
})();
