import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, useCurrentFrame, staticFile, Easing, delayRender, continueRender, random} from 'remotion';
import cues from './cues.json';

export const FPS=30,W=1080,H=1920;
export const fr=(s:number)=>Math.round(s*FPS);
const clampO={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const spr=(frame:number,delay=0,damping=11,stiffness=170)=>spring({frame:Math.max(0,frame-delay),fps:FPS,config:{damping,stiffness,mass:0.7}});
export const lin=(frame:number,a:number,b:number,from=0,to=1,easing=Easing.inOut(Easing.cubic))=>interpolate(frame,[a,b],[from,to],{...clampO,easing});

const BG='#160A0C',RED='#E5322D',DRED='#8F1611',CREAM='#FFF3E8',AMBER='#FFB020',GREY='#C9B8B4',GREEN='#35C759';

const useFonts=()=>{
  const [h]=React.useState(()=>delayRender('fonts'));
  React.useEffect(()=>{
    Promise.all([
      new FontFace('Pop',`url(${staticFile('pop-900.woff2')})`,{weight:'900'}).load(),
      new FontFace('Pop',`url(${staticFile('pop-600.woff2')})`,{weight:'600'}).load(),
    ]).then(fs=>{fs.forEach(x=>(document as any).fonts.add(x));continueRender(h);})
      .catch(()=>continueRender(h));
  },[h]);
};

const Kinetic:React.FC<{text:string;frame:number;delay?:number;size:number;color:string;stagger?:number}> =
({text,frame,delay=0,size,color,stagger=3})=>(
  <div style={{display:'flex',flexWrap:'wrap',justifyContent:'center',gap:size*0.25,fontFamily:'Pop',fontWeight:900,fontSize:size,lineHeight:1.05,color,textAlign:'center'}}>
    {text.split(' ').map((w,i)=>{
      const p=spr(frame,delay+i*stagger,10,190);
      return(<span key={i} style={{display:'inline-block',overflow:'hidden',paddingBottom:size*0.12}}>
        <span style={{display:'inline-block',transform:`translateY(${(1-p)*115}%) rotate(${(1-p)*6}deg)`}}>{w}</span></span>);
    })}
  </div>
);

const Particles:React.FC<{frame:number;n:number;color:string;seed?:string}>=({frame,n,color,seed='p'})=>(
  <svg width={W} height={H} style={{position:'absolute'}}>
    {Array.from({length:n}).map((_,i)=>{
      const x=random(`${seed}x${i}`)*W,sp=0.4+random(`${seed}s${i}`)*1.2,r=3+random(`${seed}r${i}`)*7;
      const y=H-((frame*sp*2+random(`${seed}y${i}`)*H)%H);
      return <circle key={i} cx={x+Math.sin(frame*0.05+i)*16} cy={y} r={r} fill={color} opacity={0.18+0.3*random(`${seed}o${i}`)}/>;
    })}
  </svg>
);

const Stripes:React.FC<{frame:number;y:number}>=({frame,y})=>(
  <div style={{position:'absolute',left:-60,top:y,width:W+120,height:54,overflow:'hidden',transform:'rotate(-2deg)'}}>
    <div style={{display:'flex',width:W+400,transform:`translateX(${-(frame*3)%112}px)`}}>
      {Array.from({length:24}).map((_,i)=>(
        <div key={i} style={{width:56,height:54,flexShrink:0,background:i%2?RED:AMBER,transform:'skewX(-30deg)'}}/>
      ))}
    </div>
  </div>
);

const Bg:React.FC<{frame:number;seed:string}>=({frame,seed})=>(
  <AbsoluteFill style={{background:`radial-gradient(900px 900px at 50% 30%, #3A0E10 0%, ${BG} 65%)`}}>
    <Particles frame={frame} n={36} color={RED} seed={seed}/>
    <Stripes frame={frame} y={70}/>
    <Stripes frame={frame} y={H-130}/>
  </AbsoluteFill>
);

// subtitle block: ends at y=1380 = 71.9% of 1920
const Subs:React.FC<{lines:[number,string][];start:number;dur:number}>=({lines,start,dur})=>{
  const frame=useCurrentFrame();
  const t=start+frame/FPS;
  let cur=lines[0][1];
  for(const [f,txt] of lines){ if(t>=start+f*dur) cur=txt; }
  const idx=lines.findIndex(([f])=>t<start+f*dur);
  const lineStart=start+(idx<=0?0:lines[idx-1][0])*dur;
  const p=spr(frame,fr(lineStart-start),14,220);
  return(
    <div style={{position:'absolute',left:70,right:70,top:1150,height:230,display:'flex',alignItems:'flex-start',justifyContent:'center'}}>
      <div style={{background:'rgba(10,4,5,0.82)',border:`3px solid ${RED}`,borderRadius:26,padding:'26px 34px',
        fontFamily:'Pop',fontWeight:600,fontSize:47,lineHeight:1.28,color:CREAM,textAlign:'center',
        transform:`translateY(${(1-p)*26}px) scale(${0.96+0.04*p})`,opacity:0.35+0.65*p}}>
        {cur}
      </div>
    </div>
  );
};

const S=cues.ev.starts,D=cues.ev.durs;
const local=(i:number)=>{const f=useCurrentFrame();return f;};

const Scene1:React.FC=()=>{
  const frame=useCurrentFrame();
  const slam=spr(frame,fr(1.0),8,260);
  const shake=frame>=fr(1.0)&&frame<fr(1.0)+14?Math.sin(frame*2.4)*(14-(frame-fr(1.0)))/14*13:0;
  const breathe=1+Math.sin(frame*0.06)*0.015;
  return(<AbsoluteFill>
    <Bg frame={frame} seed="a"/>
    <div style={{position:'absolute',top:195,left:60,right:60,transform:`translateX(${shake}px)`}}>
      <Kinetic text="PHP" frame={frame} size={262} color={CREAM}/>
      <div style={{marginTop:6}}><Kinetic text="UPDATE KEAMANAN" frame={frame} delay={8} size={86} color={AMBER}/></div>
      <div style={{display:'flex',justifyContent:'center',marginTop:42}}>
        <div style={{border:`10px solid ${RED}`,borderRadius:22,padding:'18px 64px',fontFamily:'Pop',fontWeight:900,
          fontSize:112,color:RED,letterSpacing:6,background:'rgba(229,50,45,0.10)',
          transform:`rotate(-7deg) scale(${(2.4-1.4*slam)*breathe})`,opacity:slam}}>
          KRITIS
        </div>
      </div>
      <div style={{marginTop:48,opacity:lin(frame,fr(3.4),fr(4.0))}}>
        <Kinetic text="VERSI LAMA? UPGRADE!" frame={frame} delay={fr(3.4)} size={60} color={CREAM} stagger={2}/>
      </div>
    </div>
    <Subs start={S[0]} dur={D[0]} lines={[[0,'PHP baru saja merilis update keamanan kritis.'],[0.42,'Kalau server kamu masih jalan di versi lama,'],[0.72,'ini waktunya upgrade, sekarang juga.']]}/>
  </AbsoluteFill>);
};

const Scene2:React.FC=()=>{
  const frame=useCurrentFrame();
  const meterAt=fr(cues.ev.meter-S[1]);
  const fill=lin(frame,meterAt,meterAt+fr(1.4));
  const labels=['LOW','MEDIUM','HIGH','CRITICAL'];
  return(<AbsoluteFill>
    <Bg frame={frame} seed="b"/>
    <div style={{position:'absolute',top:215,left:70,right:70}}>
      <Kinetic text="16 DESEMBER" frame={frame} size={118} color={CREAM}/>
      <div style={{marginTop:8}}><Kinetic text="PENGUMUMAN RESMI PHP.NET" frame={frame} delay={10} size={52} color={AMBER}/></div>
      <div style={{marginTop:90,background:'rgba(255,243,232,0.06)',border:`3px solid ${DRED}`,borderRadius:30,padding:'44px 48px'}}>
        <div style={{fontFamily:'Pop',fontWeight:900,fontSize:46,color:GREY,letterSpacing:3}}>TINGKAT KEPARAHAN TERTINGGI</div>
        <div style={{display:'flex',gap:16,marginTop:34,alignItems:'flex-end'}}>
          {[0.25,0.5,0.75,1].map((v,i)=>{
            const on=fill>=v-0.01;
            const p=spr(frame,meterAt+i*10,12,200);
            return(<div key={i} style={{flex:1}}>
              <div style={{height:64+i*26,borderRadius:14,background:on?(i===3?RED:AMBER):'rgba(255,243,232,0.14)',
                transform:`scaleY(${0.3+0.7*p})`,transformOrigin:'bottom'}}/>
              <div style={{fontFamily:'Pop',fontWeight:900,fontSize:i===3?40:34,color:on?(i===3?RED:AMBER):GREY,textAlign:'center',marginTop:14}}>{labels[i]}</div>
            </div>);
          })}
        </div>
        <div style={{fontFamily:'Pop',fontWeight:600,fontSize:44,color:CREAM,marginTop:36,textAlign:'center',opacity:lin(frame,meterAt+fr(1.5),meterAt+fr(2.0))}}>
          semua versi yang masih didukung
        </div>
      </div>
    </div>
    <Subs start={S[1]} dur={D[1]} lines={[[0,'Tanggal 16 Desember, tim keamanan PHP mengumumkan rilis keamanan'],[0.45,'untuk semua versi yang masih didukung.'],[0.72,'Tingkat keparahan tertingginya: kritis.']]}/>
  </AbsoluteFill>);
};

const Scene3:React.FC=()=>{
  const frame=useCurrentFrame();
  const check=spr(frame,fr(cues.ev.check-S[2]),9,220);
  return(<AbsoluteFill>
    <Bg frame={frame} seed="c"/>
    <div style={{position:'absolute',top:250,left:60,right:60}}>
      <Kinetic text="17 DESEMBER" frame={frame} size={118} color={CREAM}/>
      <div style={{marginTop:10}}><Kinetic text="RILISNYA RESMI KELUAR" frame={frame} delay={8} size={72} color={AMBER}/></div>
      <div style={{display:'flex',justifyContent:'center',marginTop:80}}>
        <svg width={340} height={340} viewBox="0 0 340 340">
          <circle cx={170} cy={170} r={150} fill="none" stroke={GREEN} strokeWidth={20}
            strokeDasharray={942} strokeDashoffset={942*(1-check)} transform="rotate(-90 170 170)" strokeLinecap="round"/>
          <path d="M95 175 L150 230 L250 115" fill="none" stroke={GREEN} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={260} strokeDashoffset={260*(1-check)}/>
        </svg>
      </div>
    </div>
    <Subs start={S[2]} dur={D[2]} lines={[[0,'Sehari kemudian, 17 Desember, rilisnya resmi keluar.']]}/>
  </AbsoluteFill>);
};

const VERSIONS=['8.2.37','8.3.38','8.4.29','8.5.14','8.6.1'];
const Scene4:React.FC=()=>{
  const frame=useCurrentFrame();
  return(<AbsoluteFill>
    <Bg frame={frame} seed="d"/>
    <div style={{position:'absolute',top:185,left:70,right:70}}>
      <Kinetic text="UPGRADE KE VERSI INI" frame={frame} size={76} color={CREAM}/>
      <div style={{marginTop:40,display:'flex',flexDirection:'column',gap:18}}>
        {VERSIONS.map((v,i)=>{
          const at=fr(cues.ev.versions[i]-S[3]);
          const p=spr(frame,at,10,200);
          const active=frame>=at&&frame<at+fr(D[3]/5);
          return(<div key={v} style={{display:'flex',alignItems:'center',gap:28,background:active?'rgba(229,50,45,0.22)':'rgba(255,243,232,0.06)',
            border:`4px solid ${active?RED:DRED}`,borderRadius:24,padding:'14px 40px',
            transform:`translateX(${(1-p)*-160}px) scale(${active?1.04:1})`,opacity:0.25+0.75*p}}>
            <div style={{fontFamily:'Pop',fontWeight:900,fontSize:52,color:AMBER}}>PHP</div>
            <div style={{fontFamily:'Pop',fontWeight:900,fontSize:68,color:CREAM}}>{v}</div>
            <div style={{marginLeft:'auto',fontFamily:'Pop',fontWeight:900,fontSize:44,color:GREEN,opacity:p}}>✓</div>
          </div>);
        })}
      </div>
    </div>
    <Subs start={S[3]} dur={D[3]} lines={[[0,'PHP 8.2.37'],[0.2,'PHP 8.3.38'],[0.4,'PHP 8.4.29'],[0.6,'PHP 8.5.14'],[0.8,'dan PHP 8.6.1']]}/>
  </AbsoluteFill>);
};

const Scene5:React.FC=()=>{
  const frame=useCurrentFrame();
  const shield=spr(frame,fr(cues.ev.shield-S[4]),10,180);
  return(<AbsoluteFill>
    <Bg frame={frame} seed="e"/>
    <div style={{position:'absolute',top:225,left:70,right:70}}>
      <Kinetic text="CATATAN JUJURNYA" frame={frame} size={84} color={AMBER}/>
      <div style={{display:'flex',justifyContent:'center',marginTop:60,transform:`scale(${0.6+0.4*shield})`,opacity:shield}}>
        <svg width={300} height={340} viewBox="0 0 300 340">
          <path d="M150 15 L270 60 V165 C270 245 215 300 150 325 C85 300 30 245 30 165 V60 Z" fill="rgba(255,176,32,0.14)" stroke={AMBER} strokeWidth={14}/>
          <path d="M95 170 L138 213 L212 120" fill="none" stroke={AMBER} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <div style={{marginTop:56,opacity:lin(frame,fr(2.6),fr(3.2))}}>
        <Kinetic text="CELAH KRITIS = KONFIGURASI NON-DEFAULT" frame={frame} delay={fr(2.6)} size={56} color={CREAM} stagger={2}/>
      </div>
      <div style={{marginTop:30,fontFamily:'Pop',fontWeight:600,fontSize:48,color:GREY,textAlign:'center',opacity:lin(frame,fr(5.4),fr(6.0))}}>
        tidak semua server otomatis kena
      </div>
    </div>
    <Subs start={S[4]} dur={D[4]} lines={[[0,'Catatan jujurnya, celah yang kritis ini butuh konfigurasi non-default,'],[0.5,'atau setup yang tidak umum.'],[0.74,'Jadi tidak semua server otomatis kena.']]}/>
  </AbsoluteFill>);
};

const Scene6:React.FC=()=>{
  const frame=useCurrentFrame();
  const bal=fr(cues.ev.balance-S[5]);
  const tilt=lin(frame,bal,bal+fr(0.9),0,-9);
  const pop1=spr(frame,fr(1.2),10,200),pop2=spr(frame,bal,8,240);
  return(<AbsoluteFill>
    <Bg frame={frame} seed="f"/>
    <div style={{position:'absolute',top:225,left:70,right:70}}>
      <Kinetic text="JANGAN DITUNDA" frame={frame} size={96} color={CREAM}/>
      <div style={{marginTop:110,position:'relative',height:520}}>
        <div style={{position:'absolute',left:0,right:0,top:150,height:18,background:GREY,borderRadius:9,transform:`rotate(${tilt}deg)`,transformOrigin:'center'}}/>
        <div style={{position:'absolute',left:'50%',top:150,width:26,height:300,background:GREY,transform:'translateX(-50%)',borderRadius:13}}/>
        <div style={{position:'absolute',left:10,top:30+ (tilt*-4),width:400,background:'rgba(53,199,89,0.16)',border:`4px solid ${GREEN}`,borderRadius:26,padding:'30px 20px',textAlign:'center',transform:`scale(${0.7+0.3*pop1})`,opacity:pop1}}>
          <div style={{fontFamily:'Pop',fontWeight:900,fontSize:56,color:GREEN}}>UPDATE</div>
          <div style={{fontFamily:'Pop',fontWeight:900,fontSize:72,color:CREAM}}>MURAH</div>
        </div>
        <div style={{position:'absolute',right:10,top:30+(tilt*4),width:400,background:'rgba(229,50,45,0.20)',border:`4px solid ${RED}`,borderRadius:26,padding:'30px 20px',textAlign:'center',transform:`scale(${0.7+0.3*pop2})`,opacity:pop2}}>
          <div style={{fontFamily:'Pop',fontWeight:900,fontSize:56,color:RED}}>KEBOBOLAN</div>
          <div style={{fontFamily:'Pop',fontWeight:900,fontSize:72,color:CREAM}}>MAHAL</div>
        </div>
      </div>
    </div>
    <Subs start={S[5]} dur={D[5]} lines={[[0,'Tapi jangan jadikan itu alasan untuk menunda.'],[0.48,'Update keamanan itu murah.'],[0.74,'Kebobolan, itu yang mahal.']]}/>
  </AbsoluteFill>);
};

const Scene7:React.FC=()=>{
  const frame=useCurrentFrame();
  const items=['CEK VERSI PHP SERVER KAMU','UPGRADE KE RILIS TERBARU','FOLLOW BUAT UPDATE PHP + LARAVEL'];
  return(<AbsoluteFill>
    <Bg frame={frame} seed="g"/>
    <div style={{position:'absolute',top:230,left:70,right:70}}>
      <Kinetic text="LAKUKAN SEKARANG" frame={frame} size={88} color={CREAM}/>
      <div style={{marginTop:70,display:'flex',flexDirection:'column',gap:30}}>
        {items.map((t,i)=>{
          const at=fr(0.6+i*2.2);
          const p=spr(frame,at,10,200);
          return(<div key={t} style={{display:'flex',alignItems:'center',gap:26,background:i===2?'rgba(229,50,45,0.22)':'rgba(255,243,232,0.06)',
            border:`4px solid ${i===2?RED:DRED}`,borderRadius:24,padding:'28px 36px',
            transform:`translateX(${(1-p)*160}px)`,opacity:0.2+0.8*p}}>
            <div style={{width:64,height:64,borderRadius:16,background:GREEN,display:'flex',alignItems:'center',justifyContent:'center',
              fontFamily:'Pop',fontWeight:900,fontSize:44,color:'#0B2412',flexShrink:0}}>✓</div>
            <div style={{fontFamily:'Pop',fontWeight:900,fontSize:50,color:CREAM,lineHeight:1.15}}>{t}</div>
          </div>);
        })}
      </div>
      <div style={{marginTop:64,fontFamily:'Pop',fontWeight:600,fontSize:40,color:GREY,textAlign:'center',opacity:lin(frame,fr(5.8),fr(6.4))}}>
        sumber: php.net, 16-17 Desember 2026
      </div>
    </div>
    <Subs start={S[6]} dur={D[6]} lines={[[0,'Cek versi PHP di server kamu sekarang,'],[0.36,'upgrade ke rilis terbaru,'],[0.62,'dan follow akun ini buat update PHP dan Laravel berikutnya.']]}/>
  </AbsoluteFill>);
};

const Wipes:React.FC=()=>{
  const frame=useCurrentFrame();
  return(<>{cues.bounds.map((bt,i)=>{
    const b=fr(bt);
    const panel=(lag:number,color:string,z:number)=>{
      const f=frame-lag;
      if(f<b-9||f>b+9)return null;
      const y=f<b?interpolate(f,[b-9,b],[H,0],{...clampO,easing:Easing.out(Easing.cubic)})
                 :interpolate(f,[b,b+9],[0,-H],{...clampO,easing:Easing.in(Easing.cubic)});
      return <div key={`${i}-${z}`} style={{position:'absolute',left:0,top:0,width:W,height:H,background:color,transform:`translateY(${y}px)`,zIndex:z}}/>;
    };
    return(<React.Fragment key={i}>{panel(3,AMBER,5)}{panel(0,RED,6)}</React.Fragment>);
  })}</>);
};

export const Main:React.FC=()=>{
  useFonts();
  const frame=useCurrentFrame();
  const bs=cues.bounds.map(fr),total=fr(cues.dur);
  const scenes=[Scene1,Scene2,Scene3,Scene4,Scene5,Scene6,Scene7];
  const starts=[0,...bs],ends=[...bs,total];
  return(<AbsoluteFill style={{background:BG}}>
    <Audio src={staticFile('mix.wav')}/>
    {scenes.map((Sc,i)=>(<Sequence key={i} from={starts[i]} durationInFrames={ends[i]-starts[i]}><Sc/></Sequence>))}
    <Wipes/>
    <AbsoluteFill style={{background:BG,opacity:lin(frame,total-14,total),zIndex:20}}/>
  </AbsoluteFill>);
};
