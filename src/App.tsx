import {useEffect,useState} from 'react';
import {search,type Track} from './services/music';
import {useSonora} from './contexts/useSonora';
import {Tracks,Player,Icon} from './components/Parts';
const MOODS:Record<string,string>={Happy:'happy',Sad:'sad',Chill:'chillout',Focus:'ambient',Relax:'relaxing',Energetic:'energetic',Romantic:'romantic','Night Drive':'synthwave'};
export default function App(){
  const s=useSonora();
  const [page,setPage]=useState('home'),[q,setQ]=useState(''),[term,setTerm]=useState(''),[res,setRes]=useState<Track[]>([]),[state,setState]=useState<'load'|'ok'|'err'>('load'),[light,setLight]=useState(false),[n,setN]=useState(0);
  useEffect(()=>{let live=true;setState('load');search(term).then(r=>{if(live){setRes(r);setState('ok')}}).catch(()=>live&&setState('err'));return()=>{live=false}},[term,n]);
  useEffect(()=>{document.documentElement.dataset.theme=light?'light':'dark'},[light]);
  const find=(t:string)=>{setTerm(t);setQ(t);setPage('search')};
  const count:Record<string,number>={};s.history.forEach(t=>{if(t.genre)count[t.genre]=(count[t.genre]??0)+1});
  const top=Object.entries(count).sort((a,b)=>b[1]-a[1])[0]?.[0];
  const results=state==='load'?<p className="empty">Memuat musik…</p>:state==='err'?<p className="empty">Sumber musik tidak bisa dihubungi. <button onClick={()=>setN(n+1)}>Coba lagi</button></p>:<Tracks list={res} s={s} empty="Tidak ada hasil. Coba kata lain."/>;
  return <div className="app">
    <nav className="glass">
      <strong>SONORA</strong>
      {[['home','Beranda'],['search','Cari'],['library','Koleksi']].map(([id,l])=><button key={id} className={page===id?'on':''} onClick={()=>setPage(id)}><Icon n={id}/><span>{l}</span></button>)}
    </nav>
    <main>
      <header><form onSubmit={e=>{e.preventDefault();find(q.trim())}}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Cari lagu, artis, album, genre" aria-label="Cari"/></form>
        <button onClick={()=>setLight(!light)}>{light?'Gelap':'Terang'}</button></header>
      {page!=='library'&&<div className="chips">{Object.entries(MOODS).map(([l,t])=><button key={l} onClick={()=>find(t)}>{l}</button>)}</div>}
      {page==='home'&&<>
        <h1>{new Date().getHours()<11?'Selamat pagi':new Date().getHours()<18?'Selamat siang':'Selamat malam'}</h1>
        {s.history.length>0&&<><h2>Baru diputar</h2><Tracks list={[...new Map(s.history.map(t=>[t.id,t])).values()].slice(0,5)} s={s} empty=""/></>}
        {top&&<button onClick={()=>find(top)}>Lebih banyak {top}</button>}
        <h2>{term?'Hasil: '+term:'Populer di sumber terbuka'}</h2>{results}</>}
      {page==='search'&&<><h2>{term?'Hasil: '+term:'Jelajahi'}</h2>{results}</>}
      {page==='library'&&<>
        <h2>Favorit</h2><Tracks list={s.favs} s={s} empty="Tekan ikon hati untuk menyimpan lagu."/>
        <h2>Playlist</h2>
        <button onClick={()=>{const name=prompt('Nama playlist')?.trim();if(name)s.setLists(l=>[...l,{id:String(Date.now()),name,tracks:[]}])}}>Buat playlist</button>
        {s.lists.map(p=><section key={p.id}><h3>{p.name}
          <button onClick={()=>{const name=prompt('Nama baru',p.name)?.trim();if(name)s.setLists(l=>l.map(x=>x.id===p.id?{...x,name}:x))}}>Ubah nama</button>
          <button onClick={()=>{if(confirm('Hapus playlist ini?'))s.setLists(l=>l.filter(x=>x.id!==p.id))}}>Hapus</button></h3>
          <Tracks list={p.tracks} s={s} empty="Tambahkan lagu lewat tombol ＋." remove={t=>s.setLists(l=>l.map(x=>x.id===p.id?{...x,tracks:x.tracks.filter(y=>y.id!==t.id)}:x))}/></section>)}
        <h2>Antrean</h2><Tracks list={s.queue} s={s} empty="Antrean kosong."/>
        <h2>Pengatur tidur</h2><select value={s.sleep} onChange={e=>s.setSleep(+e.target.value)}><option value="0">Mati</option><option value="15">15 menit</option><option value="30">30 menit</option><option value="60">60 menit</option></select>
      </>}
    </main>
    <Player s={s}/>
  </div>;
}
