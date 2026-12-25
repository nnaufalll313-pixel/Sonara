export type Track={id:string;title:string;artist:string;album:string;art:string;url:string;license:string;genre:string};
const KEY=(import.meta as any).env?.VITE_JAMENDO_CLIENT_ID as string|undefined;
async function get(url:string){const r=await fetch(url);if(!r.ok)throw new Error('Sumber musik menjawab '+r.status);return r.json()}
async function jamendo(q:string):Promise<Track[]>{
  const d=await get(`https://api.jamendo.com/v3.0/tracks/?client_id=${KEY}&format=json&limit=24&include=musicinfo&audioformat=mp32&order=popularity_total&${q?'fuzzytags='+encodeURIComponent(q):''}`);
  if(d.headers.status!=='success')throw new Error(d.headers.error_message);
  return d.results.map((t:any)=>({id:'j'+t.id,title:t.name,artist:t.artist_name,album:t.album_name,art:t.image,url:t.audio,license:t.license_ccurl,genre:t.musicinfo?.tags?.genres?.[0]??''}));
}
/* Internet Archive: hanya item netlabel yang mencantumkan lisensi */
async function archive(q:string):Promise<Track[]>{
  const term=q.replace(/[^\p{L}\p{N} ]/gu,' ').trim();
  const query=`collection:netlabels AND mediatype:audio AND licenseurl:*creativecommons*${term?` AND (${term})`:''}`;
  const d=await get(`https://archive.org/advancedsearch.php?q=${encodeURIComponent(query)}&fl[]=identifier&sort[]=downloads+desc&rows=10&output=json`);
  const all=await Promise.allSettled(d.response.docs.map(async(x:any)=>{
    const m=await get('https://archive.org/metadata/'+x.identifier),md=m.metadata;
    return m.files.filter((f:any)=>/\.mp3$/i.test(f.name)).slice(0,3).map((f:any):Track=>({id:x.identifier+'/'+f.name,title:f.title??f.name.replace(/\.mp3$/i,''),artist:String(f.creator??md.creator??'Tidak diketahui'),album:String(md.title),art:'https://archive.org/services/img/'+x.identifier,
      url:`https://archive.org/download/${x.identifier}/${f.name.split('/').map(encodeURIComponent).join('/')}`,license:String(md.licenseurl),genre:String([md.subject].flat()[0]??'')}));
  }));
  return all.flatMap(r=>r.status==='fulfilled'?r.value:[]);
}
export async function search(q:string){
  if(KEY){try{return await jamendo(q)}catch(e){console.warn(e)}}
  return archive(q);
}
