import json, subprocess
SPEED=1.15; GAP=0.25; START=0.3
durs=[]
for i in range(1,8):
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'../audio/s{i}.mp3']))
    durs.append(round(d/SPEED,3))
starts=[]; t=START
for d in durs:
    starts.append(round(t,3)); t+=d+GAP
bounds=[round(s-0.12,3) for s in starts[1:]]
dur=round(t-GAP+1.4,2)
ev=dict(starts=starts,durs=durs,stamp=1.0,meter=starts[1]+durs[1]*0.62,check=starts[2]+0.8,
        versions=[round(starts[3]+k*(durs[3]/5),3) for k in range(5)],
        shield=starts[4]+1.2,balance=starts[5]+durs[5]*0.45,cta=starts[6]+0.6,final=round(dur-1.2,3))
sfx=[dict(t=0.0,type='impact',gain=.9),dict(t=1.0,type='impact',gain=.8),dict(t=1.0,type='clap',gain=.7)]
sfx+=[dict(t=b-.32,type='whoosh',d=.5,gain=.55) for b in bounds]
sfx+=[dict(t=b,type='thud',gain=.35) for b in bounds]
sfx+=[dict(t=ev['meter'],type='rise',d=1.4,gain=.7),dict(t=ev['meter']+1.4,type='thud',gain=.8)]
sfx+=[dict(t=ev['check'],type='bell',f=1318,gain=.45),dict(t=ev['check'],type='pop',gain=.8)]
sfx+=[dict(t=v,type='pop',gain=.75) for v in ev['versions']]
sfx+=[dict(t=ev['shield'],type='sparkle'),dict(t=ev['balance'],type='thud',gain=.8),
      dict(t=ev['cta'],type='sparkle'),dict(t=ev['final'],type='sparkle')]
music=dict(bpm=122,bars=['Am','Am','F','G','Am','Am','F','E','Am','F','C','G','Am','F','G','Am','F','G','Am','Am','F','G','Am','E','Am','F','C','G'],
           breaks=[[starts[4],starts[5]]],build=[starts[6]-1.0,starts[6]],final=ev['final'],arp_from=starts[1],hat_from=1.0,clap_from=2.0,final_chord='Am')
json.dump(dict(dur=dur,fps=30,bounds=bounds,ev=ev,sfx=sfx,music=music,speed=SPEED),open('src/cues.json','w'),indent=1)
print('dur',dur,'starts',starts,'durs',durs)
