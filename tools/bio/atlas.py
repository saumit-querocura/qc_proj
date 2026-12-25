"""Turns the frames that go.js draws (out/f, out/r) into the pictures the site uses (assets/bio).

    node go.js jobs.json        draws frames; frames.json is the lens set, morning.json the opening picture
    python atlas.py heart brain ... morning morning-night morning-s morning-s-night
"""
import sys,os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)));O='../../assets/bio/';os.makedirs(O,exist_ok=True)
for k in sys.argv[1:]:
    if k.split('-')[0] in ('morning','clinic','doses','reading','cups'):  # the opening picture: average away the last of the grain, keep the edges
        import cv2
        im=cv2.fastNlMeansDenoisingColored(cv2.imread(f'out/r/{k}.png'),None,2.2,2.6,3,11)
        im=Image.fromarray(im[:,:,::-1]);im.save(O+k+'.webp',quality=84,method=6)
        if not k.startswith('morning-s'):  # phones show only the right part
            im.crop((round(im.width*.44),0,im.width,im.height)).resize((round(im.width*.56*800/im.height),800),Image.LANCZOS).save(O+k+'-p.webp',quality=80,method=6)
        continue
    F=[Image.open(f'out/f/{k}{i:02d}.png').convert('RGBA') for i in range(16)]
    F[8 if k not in('heart','lungs','neurons','blood') else 0].resize((440,440),Image.LANCZOS).save(O+k+'-still.webp',quality=82,method=6)
    for n,sfx,q in((480,'',62 if k in('blood','cell') else 74),(300,'-s',58 if k in('blood','cell') else 70)):
        S=Image.new('RGBA',(n*4,n*4))
        for i,f in enumerate(F): S.paste(f.resize((n,n),Image.LANCZOS),((i%4)*n,(i//4)*n))
        S.save(O+k+sfx+'.webp',quality=q,alpha_quality=80,method=5)
