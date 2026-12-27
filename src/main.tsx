import {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import i18n from 'i18next';
import {initReactI18next,useTranslation} from 'react-i18next';
import fa from './locales/fa.json';
import en from './locales/en.json';
import {createScene} from './scene';
import './styles.css';
const get=(k:string)=>{try{return localStorage.getItem(k)}catch{return null}};
const put=(k:string,v:string)=>{try{localStorage.setItem(k,v)}catch{}};
i18n.use(initReactI18next).init({resources:{fa:{translation:fa},en:{translation:en}},lng:get('lang')||'fa',fallbackLng:'en',interpolation:{escapeValue:false}});
const tracks=Object.values(import.meta.glob('./assets/*.{mp3,wav}',{eager:true,query:'?url',import:'default'})) as string[];
type Place={name:string;desc:string;story:string;secret:string};
const XY=[[90,80],[200,190],[320,120],[440,220],[530,90]];

function Player({start}:{start:number}){
  const {t,i18n:l}=useTranslation();const a=useRef<HTMLAudioElement>(null);const fade=useRef(0),want=useRef(false);
  const [n,setN]=useState(0),[on,setOn]=useState(false),[time,setTime]=useState(0),[dur,setDur]=useState(0),[mute,setMute]=useState(false),[vol,setVol]=useState(Number(get('vol')??.6)),[err,setErr]=useState(false);
  const ramp=(to:number,done?:()=>void)=>{clearInterval(fade.current);let v=a.current!.volume;fade.current=window.setInterval(()=>{const e=a.current!,d=to-v;if(Math.abs(d)<.05){e.volume=to;clearInterval(fade.current);done?.()}else e.volume=v+=Math.sign(d)*.04},50)};
  const play=()=>{const e=a.current!;want.current=true;e.volume=0;e.play().then(()=>ramp(vol),()=>setErr(true))};
  useEffect(()=>{if(start&&get('music')!=='off')play()},[start]);
  useEffect(()=>{if(want.current)play()},[n]);
  const clock=(s:number)=>{const f=new Intl.NumberFormat(l.language,{minimumIntegerDigits:2});return f.format(Math.floor(s/60))+':'+f.format(Math.floor(s%60))};
  return <aside className="player" aria-label={t('player')}>
    <audio ref={a} src={tracks[n]} muted={mute} onPlay={()=>setOn(true)} onPause={()=>setOn(false)} onTimeUpdate={e=>setTime(e.currentTarget.currentTime)} onLoadedMetadata={e=>setDur(e.currentTarget.duration)} onEnded={()=>setN((n+1)%tracks.length)} onError={()=>setErr(true)}/>
    <button onClick={()=>{if(on){put('music','off');want.current=false;ramp(0,()=>a.current!.pause())}else{put('music','on');play()}}} aria-label={t(on?'pause':'play')}>{on?'❚❚':'▶'}</button>
    <div><b>{t(tracks[n]?.includes('crossing')?'track2':'track1')}</b><small>{err?t('audioError'):t('source')}</small>
      <input type="range" aria-label={t('progress')} max={dur||1} step=".1" value={time} onChange={e=>{a.current!.currentTime=+e.target.value}}/><small>{clock(time)} / {clock(dur)}</small></div>
    <button onClick={()=>setN((n+1)%tracks.length)} aria-label={t('next')}>⏭</button>
    <button onClick={()=>setMute(!mute)} aria-label={t(mute?'unmute':'mute')}>{mute?'🔇':'🔊'}</button>
    <input className="vol" type="range" aria-label={t('volume')} max="1" step=".05" value={vol} onChange={e=>{const v=+e.target.value;setVol(v);put('vol',String(v));clearInterval(fade.current);a.current!.volume=v}}/>
  </aside>;
}

function App(){
  const {t,i18n:l}=useTranslation();const places=t('places',{returnObjects:true}) as Place[];
  const cv=useRef<HTMLCanvasElement>(null);const world=useRef<ReturnType<typeof createScene>>();
  const [shots,setShots]=useState<string[]>([]),[sel,setSel]=useState(0),[secret,setSecret]=useState<number|null>(null),[view,setView]=useState<number|null>(null),[start,setStart]=useState(0),[noGl,setNoGl]=useState(false);
  useEffect(()=>{try{world.current=createScene(cv.current!,setSecret);setShots(world.current.shots)}catch{setNoGl(true)}return()=>world.current?.dispose()},[]);
  useEffect(()=>{document.documentElement.lang=l.language;document.documentElement.dir=l.dir();put('lang',l.language)},[l.language]);
  useEffect(()=>{const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)world.current?.go(+(e.target as HTMLElement).dataset.i!)}),{threshold:.55});document.querySelectorAll('[data-i]').forEach(x=>o.observe(x));return()=>o.disconnect()},[]);
  const jump=(id:string)=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'});
  return <>
    <canvas ref={cv} aria-hidden="true"/>
    <nav>{['p0','map','journal','gallery'].map((id,i)=><button key={id} onClick={()=>jump(id)}>{t(['world','map','journal','gallery'][i])}</button>)}
      <button className="lang" onClick={()=>l.changeLanguage(l.language==='fa'?'en':'fa')}>{l.language==='fa'?'English':'فارسی'}</button></nav>
    <main>
      <header data-i="0"><h1>{t('title')}</h1><p>{t('tagline')}</p><button className="cta" onClick={()=>{setStart(Date.now());jump('p0')}}>{t('enter')}</button>{noGl&&<p role="alert">{t('noGl')}</p>}</header>
      {places.map((p,i)=><div className="stop" id={'p'+i} data-i={i} key={i}><article><h2>{p.name}</h2><p>{p.desc}</p><button onClick={()=>setSecret(i)}>{t('discover')}</button></article></div>)}
      <section className="panel" id="map"><h2>{t('map')}</h2><p>{t('mapHint')}</p>
        <svg viewBox="0 0 600 300" className="map"><path className="river" d="M0 250C130 200 170 270 300 190S450 140 600 170"/><path className="road" d="M90 80L200 190 320 120 440 220 530 90"/>
          {[40,70,100,130,160].map(x=><path key={x} d={`M${x-25} 55l22 -38 22 38`}/>)}{[170,190,215,235,185,225].map((x,i)=><path key={x} className="wood" d={`M${x} ${145+(i%3)*14}l7 -18 7 18z`}/>)}
          {[400,455,500].map(x=><path key={x} d={`M${x} 275h45l-10 -22h-25z`}/>)}
          {places.map((p,i)=><g key={i} role="button" tabIndex={0} aria-label={p.name} className={sel===i?'on':''} onClick={()=>setSel(i)} onKeyDown={e=>e.key==='Enter'&&setSel(i)}><circle cx={XY[i][0]} cy={XY[i][1]} r="16"/><text x={XY[i][0]} y={XY[i][1]+34}>{p.name}</text></g>)}
        </svg>
        <h3>{places[sel].name}</h3><p>{places[sel].desc}</p><button onClick={()=>jump('p'+sel)}>{t('travel')}</button><button onClick={()=>setSecret(sel)}>{t('discover')}</button></section>
      <section className="panel paper" id="journal"><h2>{t('journal')}</h2>{places.map((p,i)=><details key={i} open={i===0}><summary>{p.name}</summary><p>{p.story}</p></details>)}</section>
      <section className="panel" id="gallery"><h2>{t('gallery')}</h2><div className="grid">{shots.map((s,i)=><button key={i} onClick={()=>setView(i)}><img src={s} alt={places[i].desc} loading="lazy"/><span>{places[i].name}</span></button>)}</div></section>
      <footer>{t('footer')}</footer>
    </main>
    {(secret!==null||view!==null)&&<dialog open onClick={()=>{setSecret(null);setView(null)}} onKeyDown={e=>e.key==='Escape'&&(setSecret(null),setView(null))}>
      <div>{view!==null?<><img src={shots[view]} alt={places[view].desc}/><p>{places[view].name}</p></>:<><h3>{places[secret!].name}</h3><p>{places[secret!].secret}</p></>}<button autoFocus>{t('close')}</button></div></dialog>}
    <Player start={start}/>
  </>;
}
createRoot(document.getElementById('root')!).render(<App/>);
