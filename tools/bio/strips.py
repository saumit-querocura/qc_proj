"""python strips.py name ...   joins the strips scenes.js drew (out/r/name.0.png ...) into out/r/name.png"""
import sys,os,glob
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
for n in sys.argv[1:]:
    F=[Image.open(f'out/r/{n}.{i}.png').convert('RGB') for i in range(len(glob.glob(f'out/r/{n}.[0-9].png')))]
    s=Image.new('RGB',(sum(f.width for f in F),F[0].height));x=0
    for f in F: s.paste(f,(x,0));x+=f.width
    s.save(f'out/r/{n}.png')
