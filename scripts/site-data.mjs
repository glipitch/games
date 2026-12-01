import {games} from '../snapword/dist/arcade-data.js';

export const siteURL='https://glipitch.github.io/games/';
export const collection={id:'',name:'games',title:'Browser games | Words, numbers and logic',previewTitle:'games - words, numbers and logic',description:'Small browser games. Words, numbers and logic, all in one place.',image:'share-card-v1.png?v=5',imageAlt:'games - Words. Numbers. One more go. Four coloured tiles on a navy background.'};
export const catalogue=['flip','quartet','shift','slide','snapword','sudoku','sudoku-solver','twentyfour','weave'].map(id=>{
 const game=games.find(game=>game.id===id)||{
  snapword:{id:'snapword',name:'Snapword',description:'Two clues. One missing word.',colour:'#f6ce72'},
  sudoku:{id:'sudoku',name:'sudoku',description:'Fill the grid. Every row, column and box contains 1 to 9.',colour:'#a6bddc'},
  'sudoku-solver':{id:'sudoku-solver',name:'sudoku solver',description:'Scan a puzzle or upload a photo to solve it.',colour:'#a6bddc'}
 }[id];
 return {...game,title:game.name+' - games',image:`assets/previews/${id}-v${id==='sudoku'?2:1}.png`,imageAlt:game.name+' puzzle on games'};
});
export const pages=[collection,...catalogue];
export const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const canonical=page=>siteURL+(page.id?page.id+'/':'');
export function metadata(html,page){
 return html.replace(/<head>([\s\S]*?)<\/head>/i,(_,head)=>{
  head=head.replace(/<title>[\s\S]*?<\/title>/gi,'').replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi,'').replace(/<meta\b[^>]*\b(?:name|property)=["'](?:description|og:[^"']+|twitter:[^"']+)["'][^>]*>/gi,'');
  const title=page.previewTitle||page.title,url=canonical(page),image=siteURL+page.image;
  const tags=[`<title>${escape(page.title)}</title>`,`<meta name="description" content="${escape(page.description)}">`,`<link rel="canonical" href="${url}">`];
  for(const [property,content] of Object.entries({'og:type':'website','og:site_name':'games','og:title':title,'og:description':page.description,'og:url':url,'og:image':image,'og:image:type':'image/png','og:image:width':'1200','og:image:height':'630','og:image:alt':page.imageAlt}))tags.push(`<meta property="${property}" content="${escape(content)}">`);
  for(const [name,content] of Object.entries({'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':page.description,'twitter:image':image,'twitter:image:alt':page.imageAlt}))tags.push(`<meta name="${name}" content="${escape(content)}">`);
  return '<head>'+head.trim()+'\n'+tags.join('\n')+'\n</head>';
 });
}
export const sitemap=()=>`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(page=>'  <url><loc>'+canonical(page)+'</loc></url>').join('\n')}\n</urlset>\n`;
