import subprocess,numpy as np,cv2
rng=np.random.default_rng(3)
P=[(.28,.06,-1.3,.5,.25),(-.3,.08,1.3,.7,.22),(.1,.2,-1.0,1.0,.35),(.25,.08,1.2,.35,.35),(-.15,.16,-.7,1.3,.3),(-.12,.12,1.2,.6,.45)]
def go(i,W,H,cx,cy,z,p,out,q=78):
    r=subprocess.run(['art/face',str(i),str(W),str(H),str(cx),str(cy),str(z),*map(str,p)],capture_output=True).stdout
    im=np.frombuffer(r,np.uint8).reshape(H,W).astype(np.float32)
    im=cv2.GaussianBlur(im,(0,0),W/300*.75); im=255*np.clip((im-10)/235,0,1)**1.12
    im=im+.4*cv2.GaussianBlur(np.maximum(im-150,0),(0,0),W/40)
    g=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),.8); im=im+g*(9+im*.05)
    im=np.clip(im,0,255).astype(np.uint8); cv2.imwrite(out,im,[cv2.IMWRITE_JPEG_QUALITY,q]); return im
s=[go(i,300,318,0,-.2,3.0,P[i],f'art/f{i}.jpg') for i in range(6)]
h=go(2,780,1100,0,-.62,3.9,(.0,.22,-.5,1.5,.12),'art/hero.jpg',70)
cv2.imwrite('shots/f.png',np.vstack([np.hstack(s[:3]),np.hstack(s[3:])])); cv2.imwrite('shots/h.png',h)
