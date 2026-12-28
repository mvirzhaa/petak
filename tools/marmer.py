import numpy as np, cv2
def noise(rs,s,o=5):
    a=np.zeros((1080,1080),np.float32); amp=1
    for i in range(o):
        n=max(3,int(1080/s*2**i)); g=rs.randn(n,n).astype(np.float32); a+=cv2.resize(g,(1080,1080),interpolation=cv2.INTER_CUBIC)*amp; amp*=.5
    return a/a.std()
C=[((247,246,243),(108,108,116)),((31,36,33),(222,200,150)),((243,217,220),(176,96,112)),((223,238,233),(38,105,95)),((232,226,244),(98,82,155)),((219,234,244),(38,90,142))]
yy,xx=np.mgrid[0:1080,0:1080].astype(np.float32)
for i,(b,v) in enumerate(C):
    rs=np.random.RandomState(i*7+3)
    dx,dy=noise(rs,420,4)*70,noise(rs,420,4)*70
    base=noise(rs,520,3); w=cv2.remap(base+ (xx+yy)/700,xx+dx,yy+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    vein=np.exp(-np.abs(np.sin(w*1.9))*26)*np.clip(noise(rs,300,2)*.35+.6,0,1)
    fine=np.exp(-np.abs(np.sin(w*4.3+1))*40)*.35
    cloud=np.clip(noise(rs,360,4)*.12+.1,0,.4)
    a=np.clip(vein*.85+fine+cloud*.6,0,1)[...,None]
    im=np.array(b,np.float32)*(1-a)+np.array(v,np.float32)*a
    im=im.astype(np.uint8)[...,::-1]
    cv2.imwrite(f'../app/assets/bg/marmer-{i+1}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,82])
    cv2.imwrite(f'../app/assets/bg/marmer-{i+1}_t.webp',cv2.resize(im,(160,160),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,80])
