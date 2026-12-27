import math,random,wave,array,subprocess,shutil
R=22050
def make(name,bpm,chords,seed):
    random.seed(seed);b=60/bpm;n=int(R*b*32);o=[0.0]*n
    def pluck(t,f,g):
        p=int(R/f);s=[random.uniform(-1,1) for _ in range(p)];a=int(t*R)
        for i in range(int(R*1.8)):
            k=i%p;v=s[k];s[k]=(v+s[(k+1)%p])*.498;o[(a+i)%n]+=v*g
    def bow(t,f,d,g):
        a=int(t*R);L=int(d*R)
        for i in range(L):
            x=i/R;ph=2*math.pi*f*x+1.5*math.sin(2*math.pi*5*x)*min(1,x)
            o[(a+i)%n]+=g*math.sin(math.pi*i/L)**2*(math.sin(ph)+.3*math.sin(2*ph))
    hz=lambda m:440*2**((m-69)/12)
    for bar in range(8):
        c=chords[bar%4]
        for j,k in enumerate([0,2,1,2,3,2,1,2]):pluck((bar*4+j/2)*b,hz(c[k]),.22)
        bow(bar*4*b,hz(random.choice(c[1:])+12),4*b,.09)
    w=0
    for i in range(n):
        w+=.02*(random.uniform(-1,1)-w);o[i]+=w*.25*math.sin(math.pi*i/n)
    m=max(map(abs,o));p=f"src/assets/{name}.wav"
    with wave.open(p,"wb") as f:
        f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes(array.array("h",[int(v/m*26000) for v in o]).tobytes())
    if shutil.which("ffmpeg"):
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",p,"-b:a","64k",f"src/assets/{name}.mp3"],check=True);__import__("os").remove(p)
make("lantern",72,[[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59]],3)
make("crossing",58,[[40,47,52,55],[48,55,60,64],[43,50,55,59],[38,45,50,54]],9)
