#!/usr/bin/env python3
"""Create a transparent 30-fps fireworks and title overlay for CABANTING."""
import math, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS, DURATION = 720, 1280, 30, 15.6  # Match the final 30 fps MP4 exactly
OUT = "work/fireworks"
os.makedirs(OUT, exist_ok=True)
random.seed(20270101)

# Bursts are deliberately staggered so the display never freezes into one frame.
bursts = []
palette = [(255,190,55),(255,70,90),(70,190,255),(180,90,255),(90,255,190),(255,245,170)]
for t, x, y, count, color in [
    (0.6,115,270,74,0),(1.8,590,330,82,2),(3.1,350,205,96,5),
    (4.5,150,430,80,1),(5.8,570,500,90,3),(7.0,350,300,110,0),
    (8.4,105,360,82,4),(9.7,610,270,96,2),(11.0,355,220,115,5),
    (12.3,170,450,90,3),(13.5,555,410,105,0),(14.7,355,310,120,1)
]:
    base = palette[color]
    particles = []
    for _ in range(count):
        a = random.random()*math.tau
        speed = random.uniform(65,205)
        particles.append((math.cos(a)*speed, math.sin(a)*speed, random.uniform(.65,1.55), random.randint(1,3)))
    bursts.append((t,x,y,base,particles))

for frame in range(round(DURATION*FPS)):
    t = frame/FPS
    im = Image.new("RGBA",(W,H),(0,0,0,0))
    glow = Image.new("RGBA",(W,H),(0,0,0,0))
    gd = ImageDraw.Draw(glow)
    d = ImageDraw.Draw(im)
    for start,x,y,c,particles in bursts:
        age = t-start
        if not 0 <= age <= 1.65: continue
        fade = max(0,1-age/1.65)
        for vx,vy,life,r in particles:
            if age > life: continue
            px=x+vx*age
            py=y+vy*age+48*age*age
            alpha=int(255*fade*max(0,1-age/life))
            if alpha <= 0: continue
            d.ellipse((px-r,py-r,px+r,py+r),fill=(*c,alpha))
            # Draw the glow on every frame; skipping frames makes bursts flicker.
            gd.ellipse((px-5,py-5,px+5,py+5),fill=(*c,int(alpha*.32)))
        # bright central flash at the instant of each burst
        if age < .11:
            a=int(190*(1-age/.11))
            d.ellipse((x-4,y-4,x+4,y+4),fill=(255,255,230,a))
    glow=glow.filter(ImageFilter.GaussianBlur(8))
    im=Image.alpha_composite(glow,im)
    im.save(f"{OUT}/fx_{frame:04d}.png", optimize=True)

# Elegant, legible title layer with restrained gold/blue glow.
title=Image.new("RGBA",(W,H),(0,0,0,0))
fonts="/usr/share/fonts/truetype/freefont"
def centered(text,font,size,y,fill,stroke=(65,35,0,230),sw=2):
    f=ImageFont.truetype(f"{fonts}/{font}",size)
    box=ImageDraw.Draw(title).textbbox((0,0),text,font=f,stroke_width=sw)
    x=(W-(box[2]-box[0]))//2
    # soft glow behind the metallic lettering
    g=Image.new("RGBA",(W,H),(0,0,0,0)); q=ImageDraw.Draw(g)
    q.text((x,y),text,font=f,fill=(255,190,45,170),stroke_width=8,stroke_fill=(255,175,35,110))
    title.alpha_composite(g.filter(ImageFilter.GaussianBlur(10)))
    ImageDraw.Draw(title).text((x,y),text,font=f,fill=fill,stroke_width=sw,stroke_fill=stroke)
centered("Happy New Year","FreeSerifBold.ttf",61,805,(255,238,170,255))
centered("CABANTING","FreeSerifBoldItalic.ttf",49,875,(255,205,75,255),(105,62,5,255),2)
centered("family","FreeSerifItalic.ttf",37,943,(170,205,255,255),(30,55,100,255),2)
title.save("work/title.png")
