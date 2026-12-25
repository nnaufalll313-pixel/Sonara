import {useEffect,useRef,useState} from 'react';
import type {Track} from '../services/music';
function useStored<T>(key:string,init:T){
  const [v,set]=useState<T>(()=>{try{return JSON.parse(localStorage.getItem('sonora:'+key)!)??init}catch{return init}});
  useEffect(()=>{localStorage.setItem('sonora:'+key,JSON.stringify(v))},[key,v]);
  return [v,set] as const;
}
export type Playlist={id:string;name:string;tracks:Track[]};
export function useSonora(){
  const [favs,setFavs]=useStored<Track[]>('favs',[]),[history,setHistory]=useStored<Track[]>('history',[]),[lists,setLists]=useStored<Playlist[]>('lists',[]),[volume,setVolume]=useStored('volume',.8);
  const [queue,setQueue]=useState<Track[]>([]),[index,setIndex]=useState(0),[playing,setPlaying]=useState(false),[time,setTime]=useState(0),[duration,setDuration]=useState(0),[shuffle,setShuffle]=useState(false),[repeat,setRepeat]=useState(false),[error,setError]=useState(''),[sleep,setSleep]=useState(0);
  const audio=useRef<HTMLAudioElement>();audio.current??=new Audio();const a=audio.current,track=queue[index];
  const resume=()=>a.play().catch(()=>setPlaying(false));
  const play=(list:Track[],i:number)=>{if(list[i]?.id===track?.id){a.paused?resume():a.pause();setQueue(list);setIndex(i);return}setQueue(list);setIndex(i)};
  const step=(d:number)=>{if(!queue.length)return;let n=index+d;if(shuffle&&queue.length>1){do n=Math.floor(Math.random()*queue.length);while(n===index)}n=(n+queue.length)%queue.length;if(n===index){a.currentTime=0;resume()}else setIndex(n)};
  useEffect(()=>{if(!track)return;setError('');setTime(0);setDuration(0);a.src=track.url;resume();setHistory(h=>[track,...h].slice(0,100));
    if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:track.title,artist:track.artist,artwork:[{src:track.art}]})},[track?.id]);
  useEffect(()=>{a.onplay=()=>setPlaying(true);a.onpause=()=>setPlaying(false);a.ontimeupdate=()=>setTime(a.currentTime);a.onloadedmetadata=()=>setDuration(a.duration);
    a.onerror=()=>setError('Lagu ini tidak bisa diputar. Coba lagu lain.');
    a.onended=()=>{if(repeat){a.currentTime=0;resume()}else if(shuffle||index<queue.length-1)step(1)}});
  useEffect(()=>{a.volume=volume},[volume]);
  useEffect(()=>{if(!sleep)return;const t=setTimeout(()=>{a.pause();setSleep(0)},sleep*60000);return()=>clearTimeout(t)},[sleep]);
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.target as HTMLElement).matches('input,button,select'))return;if(e.code==='Space'){e.preventDefault();a.paused?resume():a.pause()}if(e.code==='ArrowRight')a.currentTime+=5;if(e.code==='ArrowLeft')a.currentTime-=5};addEventListener('keydown',key);return()=>removeEventListener('keydown',key)},[]);
  return {favs,history,lists,setLists,volume,setVolume,queue,setQueue,index,track,playing,time,duration,shuffle,setShuffle,repeat,setRepeat,error,sleep,setSleep,play,step,
    toggle:()=>{a.paused?resume():a.pause()},seek:(s:number)=>{a.currentTime=s},
    fav:(t:Track)=>setFavs(f=>f.some(x=>x.id===t.id)?f.filter(x=>x.id!==t.id):[t,...f])};
}
export type Sonora=ReturnType<typeof useSonora>;
