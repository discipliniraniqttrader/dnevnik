from PIL import Image,ImageDraw,ImageFont
S='/tmp/claude-0/s/673309961611/scratchpad/hero/'; Z='/home/user/zenit/'; O=Z+'topics/hr_lean_to/out/upload/'
F=lambda s:ImageFont.truetype(Z+'assets/montserrat-black.ttf',s)
def text(d,x,y,t,size,fill,W):
    f=F(size)
    while d.textlength(t,font=f)>W: size-=4; f=F(size)
    d.text((x-d.textlength(t,font=f)/2,y),t,font=f,fill=fill,stroke_width=max(6,size//9),stroke_fill='#000')
cold=Image.open(S+'c_30.png').convert('RGB'); wide=Image.open(S+'c_846.png').convert('RGB')
th=Image.new('RGB',(1280,720)); a=cold.crop((0,190,1080,1416)).resize((636,722),Image.LANCZOS); b=wide.crop((0,640,900,1662)).resize((636,722),Image.LANCZOS); th.paste(a,(0,0)); th.paste(b,(644,0)); d=ImageDraw.Draw(th); d.rectangle((636,0,644,720),fill='#fff')
text(d,318,540,'-30°',160,'#8fd4ff',560); text(d,962,540,'+10°',160,'#ffb03a',560); text(d,640,6,'ONLY BRANCHES',88,'#ffd21e',1220); th.save(O+'thumb_hr_lean_to.jpg',quality=92)
cv=wide.copy(); d=ImageDraw.Draw(cv); text(d,540,330,'MINUS 30°.',150,'#ffffff',960); text(d,540,500,'ONLY BRANCHES.',150,'#ffd21e',960); cv.save(O+'cover_hr_lean_to.jpg',quality=92)
o=Image.new('RGB',(1685,720)); o.paste(th,(0,0)); o.paste(cv.resize((405,720)),(1280,0)); o.save(S+'th.jpg')
