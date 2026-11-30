import sys
from PIL import Image
# crop.py out.png box(x,y,w,h) scale img1 img2 ...
out=sys.argv[1]; x,y,w,h=map(int,sys.argv[2].split(',')); sc=int(sys.argv[3]); ims=sys.argv[4:]
tiles=[Image.open(p).convert('RGB').crop((x,y,x+w,y+h)).resize((w*sc,h*sc),Image.NEAREST) for p in ims]
W=sum(t.width for t in tiles)+8*(len(tiles)-1); H=tiles[0].height
o=Image.new('RGB',(W,H),(20,20,30)); cx=0
for t in tiles: o.paste(t,(cx,0)); cx+=t.width+8
o.save(out)
