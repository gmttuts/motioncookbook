# blender -b -P matter.py -- chrome,clay,ice   writes one still each into the folder you are in. Stills of the invented cafe "MAI" in many materials
import bpy, sys, math, random, os
from mathutils import Vector
HERE=os.path.dirname(os.path.abspath(__file__)); F=os.environ.get('FONTS','/Library/Fonts/')  # a folder with Be Vietnam Pro (free, OFL) as .ttf
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(7); s=bpy.context.scene; s.render.engine='CYCLES'
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices()
    for d in p.devices: d.use=True
    s.cycles.device='GPU'; s.cycles.samples=110; s.cycles.use_denoising=True; s.render.resolution_x=1280; s.render.resolution_y=720; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    s.world=bpy.data.worlds.new('w'); s.world.use_nodes=True; world((.5,.5,.5),.4); return s
def world(c,k): n=bpy.context.scene.world.node_tree.nodes['Background']; n.inputs[0].default_value=(*c,1); n.inputs[1].default_value=k
def hexc(h): h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)
def mat(c='#ffffff',rough=.5,bump=0,scale=8,detail=6,**k):
    m=bpy.data.materials.new('m'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*hexc(c),1); b.inputs['Roughness'].default_value=rough
    for a,v in k.items():
        n={'metal':'Metallic','glass':'Transmission Weight','coat':'Coat Weight','sheen':'Sheen Weight','sss':'Subsurface Weight','ior':'IOR','emit':'Emission Strength','film':'Thin Film Thickness'}[a]; b.inputs[n].default_value=v
        if a=='emit': b.inputs['Emission Color'].default_value=(*hexc(c),1)
    if bump:
        n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail; co=t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Object'],n.inputs['Vector'])
        u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.05; t.links.new(n.outputs[0],u.inputs['Height']); t.links.new(u.outputs[0],b.inputs['Normal'])
    return m
def add(o,m=None):
    if o.name not in bpy.context.collection.objects: bpy.context.collection.objects.link(o)
    if m: o.data.materials.clear(); o.data.materials.append(m)
    return o
def smooth(o):
    for p in o.data.polygons: p.use_smooth=True
    return o
def lathe(pts,m,n=96,loc=(0,0,0),s=1):
    v=[];f=[];k=len(pts)
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in pts: v.append((r*math.cos(a)*s,r*math.sin(a)*s,z*s))
    for i in range(n):
        for j in range(k-1): f.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new('l',me); o.location=loc; return smooth(add(o,m))
def tube(pts,r,m,loc=(0,0,0),cyc=False,res=12):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.resolution_u=res; sp=c.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1); sp.use_cyclic_u=cyc
    for p,q in zip(sp.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    c.use_fill_caps=True; o=bpy.data.objects.new('t',c); o.location=loc; return add(o,m)
def cup(m,coffee=None,saucer=None,loc=(0,0,0),s=1,handle=True,rot=0):
    x,y,z=loc; out=[]
    out.append(lathe([(0,.06),(.34,.06),(.36,0),(.4,0),(.42,.07),(.62,.25),(.76,.55),(.82,.95),(.8,.97),(.775,.94),(.71,.56),(.58,.3),(.38,.14),(0,.13)],m,loc=loc,s=s))
    if handle:
        h=tube([(.74,0,.78),(1.0,0,.86),(1.18,0,.66),(1.08,0,.42),(.68,0,.34)],.055,m); h.location=loc; h.scale=(s,s,s); h.rotation_euler[2]=rot; out.append(h)
    if coffee: out.append(lathe([(0,.80),(.70,.80),(.745,.812)],coffee,loc=loc,s=s))
    if saucer: out.append(lathe([(0,.0),(.5,.0),(.55,-.02),(.9,.05),(1.25,.16),(1.27,.18),(1.24,.19),(.9,.1),(.5,.045),(0,.045)],saucer,loc=(x,y,z-.06*s),s=s))
    return out
def text(w,m,font='BeVietnamPro-Black.ttf',size=1,ext=.12,bev=.03,res=4,loc=(0,0,0),rot=(math.pi/2,0,0),sp=1,mesh=False):
    c=bpy.data.curves.new('x','FONT'); c.body=w; c.font=bpy.data.fonts.load(font if font[0]=='/' else F+font); c.size=size; c.extrude=ext; c.bevel_depth=bev; c.bevel_resolution=res; c.align_x='CENTER'; c.align_y='CENTER'; c.space_character=sp; c.resolution_u=16
    o=bpy.data.objects.new('x',c); o.location=loc; o.rotation_euler=rot; add(o,m)
    if mesh:
        bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); n=bpy.data.objects.new('xm',me); n.matrix_world=o.matrix_world; bpy.data.objects.remove(o); add(n,m); return n
    return o
def mod(o,t,**k):
    m=o.modifiers.new(t,t)
    for a,v in k.items(): setattr(m,a,v)
    return m
def plane(m,size=30,loc=(0,0,0),rot=(0,0,0)): bpy.ops.mesh.primitive_plane_add(size=size,location=loc,rotation=rot); return add(bpy.context.object,m)
def box(m,d,loc,rot=(0,0,0),bev=.02):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=d; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: mod(o,'BEVEL',width=bev,segments=4); smooth(o)
    return add(o,m)
def sweep(m,y=3.2,z=0): # seamless ground
    pts=[(-20,z),(y,z)]+[(y+2*math.sin(a),z+2-2*math.cos(a)) for a in [i*math.pi/24 for i in range(1,13)]]+[(y+2,20)]; v=[];f=[]
    for py,pz in pts: v+=[(-30,py,pz),(30,py,pz)]
    for i in range(len(pts)-1): f.append((i*2,i*2+1,i*2+3,i*2+2))
    me=bpy.data.meshes.new('s'); me.from_pydata(v,[],f); o=bpy.data.objects.new('s',me); return smooth(add(o,m))
def area(loc,to,size,power,c='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=hexc(c)
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return add(o)
def sun(rot,power,c='#ffffff',ang=1): l=bpy.data.lights.new('s','SUN'); l.energy=power; l.angle=math.radians(ang); l.color=hexc(c); o=bpy.data.objects.new('s',l); o.rotation_euler=[math.radians(x) for x in rot]; return add(o)
def cam(loc,to,lens=50,f=0,focus=None,ortho=0):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); add(o); bpy.context.scene.camera=o
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(Vector(focus or to)-Vector(loc)).length
COF=lambda: mat('#2a1206',.12,coat=.6)
def puff(o,voxel=.035,it=30,amt=.10):
    mod(o,'REMESH',mode='VOXEL',voxel_size=voxel); mod(o,'SMOOTH',factor=.5,iterations=it); mod(o,'DISPLACE',strength=amt,mid_level=0); mod(o,'SMOOTH',factor=.5,iterations=10); mod(o,'SUBSURF',levels=1,render_levels=1); return smooth(o)
S={}
def scene(fn): S[fn.__name__]=fn; return fn
@scene
def photo_window():
    sweep(mat('#cdb697',.7,bump=.05,scale=3)); cup(mat('#f4efe6',.25,coat=.3),COF(),mat('#f4efe6',.25,coat=.3),loc=(.5,0,.07),rot=.5); world((.55,.62,.75),.35)
    sun((62,0,-62),5,'#ffd9a0',.6)
    for x in (-.9,.1,1.1,2.1): box(mat('#000000'),(.10,.05,6),(-5+x*1.0,-2.6+x*1.9,3),bev=0)
    box(mat('#000000'),(.1,8,.12),(-4.4,-1,2.2),bev=0); cam((-.2,-5.4,2.3),(.15,0,.6),58,2.8,(.5,-.6,.6))
@scene
def photo_top():
    plane(mat('#b9a48a',.8,bump=.2,scale=30)); cup(mat('#f6f3ec',.25,coat=.3),COF(),mat('#f6f3ec',.25,coat=.3),loc=(0,0,.07),rot=-.6); sun((50,0,-40),4.5,'#fff0d8',1); world((.6,.7,.9),.4); cam((0,-.01,9),(0,0,0),62)
@scene
def photo_night():
    plane(mat('#1a1410',.25)); cup(mat('#d8d2c8',.2,coat=.5),COF(),mat('#d8d2c8',.2,coat=.5),loc=(0,0,.07),rot=.6); world((.01,.012,.02),1); area((-3.4,1.6,2.6),(0,0,.5),.7,260,'#ff9a3c'); area((4,2.5,1.6),(0,0,.5),.5,60,'#4a78ff'); cam((.3,-5,1.5),(0,0,.5),60,2,(0,-.6,.6))
@scene
def photo_macro():
    plane(mat('#0e0a08',.5)); cup(mat('#efe7da',.18,coat=.6),COF(),None,rot=2); world((.2,.15,.12),.3); area((-2,2.6,2.4),(0,0,.8),1.4,160,'#ffcf96'); area((3,1,1.4),(0,0,.8),.6,40,'#ffffff')
    for i in range(26): a=random.random()*6.28; r=random.random()**.5*.66; bpy.ops.mesh.primitive_uv_sphere_add(radius=random.uniform(.008,.03),location=(r*math.cos(a),r*math.sin(a),.806)); add(smooth(bpy.context.object),mat('#8a5226',.08,glass=.5))
    cam((.25,-1.9,1.55),(0,.06,.78),70,1.4,(0,-.45,.82))
def alpha(top):
    bpy.context.scene.render.film_transparent=True; cup(mat('#f6f1e7',.25,coat=.3),COF(),mat('#f6f1e7',.25,coat=.3),loc=(0,0,.07),rot=.35 if not top else -.6); world((.8,.85,.95),.55); area((-4,-3,5),(0,0,.4),2,520,'#fff2dd'); cam((0,-.01,9) if top else (0,-6,2.6),(0,0,0 if top else .42),60 if top else 70)
@scene
def cut_cup(): alpha(False)
@scene
def cut_top(): alpha(True)
@scene
def chrome():
    sweep(mat('#c9ced8',.35)); world((.55,.62,.75),.55); o=text('MAI',mat('#f2f4f8',.03,metal=1),size=2.0,ext=.14,bev=.05,res=10,loc=(0,0,.95),sp=1.28,mesh=True); puff(o,.028,10,.05)
    area((-3,-4,5),(0,0,1),1.2,500); area((4,-3,2),(0,0,1),.3,260,'#9fc0ff',5); area((-5,-1,1),(0,0,1),.3,260,'#ffb08a',5); box(mat('#101218',.6),(9,.1,1.6),(0,-7,3.4),bev=0); box(mat('#ffffff',.5,emit=3),(12,.1,1.1),(0,-9,6),bev=0); box(mat('#0a0c12',.6),(20,.1,1.2),(0,-9,1.2),bev=0); cam((-.9,-6.9,1.1),(0,0,.95),52)
@scene
def inflated():
    sweep(mat('#f3b6c8',.6)); world((1,.85,.9),.6); o=text('6:00',mat('#e8254f',.12,metal=.85,bump=.25,scale=5,detail=3),font='/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf',size=1.75,ext=.10,bev=.02,loc=(-.1,0,.85),sp=1.14,mesh=True); puff(o,.035,12,.15); area((-3,-4,5),(0,0,1),2,620); area((4,-3,2),(0,0,1),.5,200,'#ffe0e8',4); cam((.8,-6.4,1.5),(0,0,.88),56)
@scene
def ice():
    plane(mat('#9cc4d8',.08)); world((.35,.6,.8),.5); o=text('MAI',mat('#e4f6ff',.06,glass=1,ior=1.31,bump=.35,scale=3),size=2,ext=.26,bev=.05,loc=(0,0,.78)); area((0,5,3),(0,0,.8),4,700,'#d6f0ff'); area((-4,-3,4),(0,0,1),1,260); 
    for i in range(70): x=random.uniform(-4,4); y=random.uniform(-2.4,2.2); r=random.uniform(.03,.13); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=(x,y,r*.6),rotation=(x*9,y*9,1)); add(bpy.context.object,mat('#e9f8ff',.05,glass=1,ior=1.31))
    cam((.4,-5.6,1.15),(0,0,.72),50,4,(0,-.3,.8))
@scene
def clay():
    sweep(mat('#f0c987',.9,bump=.35,scale=2.5,detail=3)); world((1,.93,.85),.55); k=dict(rough=.85,bump=.55,scale=3.2,detail=4); sun((48,10,-38),3.6,'#fff0dc',5)
    for o in cup(mat('#d9573b',**k),mat('#4a2716',**k),mat('#3f7f78',**k),loc=(-1.1,0,.07),rot=2.6): 
        if o.type=='MESH': d=mod(o,'DISPLACE',strength=.07,mid_level=.5); tx=bpy.data.textures.new('c','CLOUDS'); tx.noise_scale=.5; d.texture=tx
    o=text('MAI',mat('#fbf3e2',**k),size=.95,ext=.07,bev=.03,loc=(1.25,.1,.46),sp=1.3,mesh=True); puff(o,.026,10,.05); o.rotation_euler[1]=.06
    for x,y,r,c in ((2.9,-.5,.24,'#e9a13b'),(.1,-1.1,.16,'#3f7f78'),(-2.9,.3,.3,'#e9a13b')): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,r*.9)); q=bpy.context.object; q.scale=(1,1.08,.9); add(smooth(q),mat(c,**k))
    cam((0,-6.4,2.5),(0,0,.5),52)
@scene
def neon():
    w=plane(mat('#4a2f2a',.8,bump=.4,scale=14),30,(0,.45,0),(math.pi/2,0,0)); 
    for r in range(-6,11):
        for c in range(-8,9): box(mat(random.choice(['#3b2420','#45291f','#33201d']),.85,bump=.5,scale=9),(.94,.12,.36),(c*1.0+(r%2)*.5,.4,r*.42),bev=.02)
    world((.02,.02,.05),.6); m=mat('#ff4d6d',.3,emit=9); o=text('MAI',m,font='/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf',size=1.7,ext=0,bev=.035,loc=(0,-.05,1.35),sp=1.15); o.data.fill_mode='NONE'
    c=mat('#ffd27a',.3,emit=8); tube([(-.55,0,.35),(-.5,0,-.05),(-.25,0,-.25),(.25,0,-.25),(.5,0,-.05),(.55,0,.35)],.03,c,(0,-.05,.25)); tube([(-.55,0,.35),(.55,0,.35)],.03,c,(0,-.05,.25)); tube([(.53,0,.22),(.85,0,.2),(.78,0,-.08),(.42,0,-.12)],.03,c,(0,-.05,.25)); area((-4,-5,5),(0,0,1),3,60,'#7088ff'); cam((.9,-6,1),(0,0,.95),50)
@scene
def emboss():
    m=mat('#f4f1ea',.85,bump=.12,scale=60); plane(m); world((.9,.93,1),.25); text('MAI',m,size=2.6,ext=.012,bev=.035,loc=(0,.35,.0),rot=(0,0,0)); text('CÀ PHÊ SÁNG  6:00',m,font='BeVietnamPro-Bold.ttf',size=.34,ext=.004,bev=.012,loc=(0,-1.15,0),rot=(0,0,0),sp=1.25); tube([(x/10*3.4,0,0) for x in range(-10,11,5)],.02,m,(0,-.82,0)); area((-7,3.5,2.0),(0,0,0),1.4,1500); cam((0,-.11,7.2),(0,-.08,0),49)
@scene
def concrete():
    m=mat('#a9a49c',.95,bump=.5,scale=7,detail=12); plane(m,30,(0,0,0),(math.pi/2,0,0)); world((.7,.8,1),.3); text('MAI',mat('#98938b',.95,bump=.6,scale=7,detail=12),size=2.5,ext=.34,bev=.01,loc=(0,-.3,.1)); sun((52,0,-58),5,'#fff1da',.5); cam((-1.1,-7,.3),(0,0,.1),52)
@scene
def toyblocks():
    sweep(mat('#f6efe0',.7)); world((1,.97,.9),.6); sun((45,0,-35),3.2,'#fff3df',4); col=['#d8452f','#f0b02e','#2d6f9f']
    for i,(ch,c) in enumerate(zip('MAI',col)): x=(i-1)*1.32; r=(.12,-.08,.16)[i]; box(mat(c,.45,bump=.06,scale=3,coat=.2),(1.15,1.15,1.15),(x,0,.58),(0,0,r),.07); text(ch,mat('#fbf4e6',.5),size=.95,ext=.02,bev=.012,loc=(x-.58*math.sin(-r),-.58*math.cos(r),.6),rot=(math.pi/2,0,r))
    box(mat('#3f8a5c',.45,coat=.2),(1.15,1.15,1.15),(.66,.1,1.74),(0,0,-.2),.07); lathe([(0,0),(.35,0),(.35,.75),(0,.75)],mat('#f0b02e',.45),loc=(2.9,-.1,0)); o=lathe([(.5,0),(.5,.02),(0,1)],mat('#d8452f',.45),loc=(-2.9,.1,0)); cam((.6,-7.4,2.6),(.1,0,1.15),44)
@scene
def iridescent():
    world((.08,.05,.16),1); plane(mat('#0b0814',.2)); o=text('MAI',mat('#ffffff',.08,glass=.35,film=430,ior=1.5,metal=.3),size=2.0,ext=.12,bev=.04,res=8,loc=(0,0,.95),sp=1.28,mesh=True); puff(o,.028,10,.06); area((-4,-3,4),(0,0,1),2,520,'#8fd0ff'); area((4,-3,3),(0,0,1),2,520,'#ff8fd6'); area((0,4,4),(0,0,1),3,500,'#ffe08a'); cam((.3,-6.4,1.2),(0,0,.9),56)
@scene
def fur():
    sweep(mat('#ffb54a',.7)); world((1,.9,.8),.6); o=text('MAI',mat('#f26ba8',.8,sheen=.6),size=2.1,ext=.12,bev=.05,loc=(0,0,.95),mesh=True); mod(o,'REMESH',mode='VOXEL',voxel_size=.05); mod(o,'SMOOTH',factor=.5,iterations=4); bpy.context.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH') if False else None
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); n=bpy.data.objects.new('f',me); n.matrix_world=o.matrix_world; bpy.data.objects.remove(o); add(n,mat('#f26ba8',.8,sheen=.6)); bpy.context.view_layer.update(); p=mod(n,'PARTICLE_SYSTEM').particle_system.settings; p.type='HAIR'; p.count=26000; p.hair_length=.26; p.render_type='PATH'; p.child_type='INTERPOLATED'; p.rendered_child_count=8; p.roughness_1=.03; p.roughness_2=.05; p.root_radius=.5; p.tip_radius=.1; p.radius_scale=.012; p.effector_weights.gravity=1; area((-3,-4,5),(0,0,1),2,620); area((4,-2,2),(0,0,1),1,160,'#ffd0e8'); cam((0,-6.6,1.3),(0,0,.95),54)
@scene
def sand():
    me=bpy.data.meshes.new('g'); N=420; M=240; v=[];f=[]; cx,cy=.9,.1
    for j in range(M):
        for i in range(N):
            x=(i/(N-1)-.5)*9; y=(j/(M-1)-.5)*5.2; d=math.hypot(x-cx,y-cy); w=.5+.5*math.tanh((d-1.9)*3); z=.05*((1-w)*abs(math.sin(d*11))+w*abs(math.sin((y+.25*math.sin(x*.7))*11))); v.append((x,y,z))
    for j in range(M-1):
        for i in range(N-1): a=j*N+i; f.append((a,a+1,a+N+1,a+N))
    me.from_pydata(v,[],f); smooth(add(bpy.data.objects.new('g',me),mat('#dcc39b',.95,bump=.5,scale=90))); cup(mat('#2c2a28',.5,bump=.2,scale=5),COF(),None,loc=(cx,cy,0),s=.9,rot=2.4); world((.7,.78,1),.3); sun((66,0,-60),4.6,'#ffdcae',.6); cam((0,-3.0,6.2),(0,0,0),52)
@scene
def voxel():
    world((.75,.88,1),.8); sun((42,0,-32),3.6,'#fff2dd',2); cols={'w':'#f4eee2','r':'#d9482f','c':'#3a1d10','g':'#6fb04e','y':'#f2b632','d':'#8a5a35'}; ms={k:mat(c,.7) for k,c in cols.items()}; u=.14
    def vx(x,y,z,c): box(ms[c],(u*.97,)*3,(x*u,y*u,z*u),bev=.008)
    for x in range(-11,12):
        for y in range(-11,12): vx(x,y,0,'g' if (x*7+y*13)%11 else 'y')
    for z in range(1,10):
        R=3.2+min(z,6)*.45
        for x in range(-7,8):
            for y in range(-7,8):
                d=math.hypot(x,y)
                if d<=R and (d>R-1.25 or z<2): vx(x,y,z,'r' if z in(4,5) else 'w')
                elif z==8 and d<=R-1.1: vx(x,y,z,'c')
    for x,z in ((7,8),(8,8),(9,7),(9,6),(9,5),(8,4),(7,4)): vx(x,0,z,'w')
    for i,(x,y) in enumerate(((-9,-8),(9,-9),(-9,8))): 
        for z in range(1,4): vx(x,y,z,'d')
        for a in (-1,0,1):
            for b in (-1,0,1): vx(x+a,y+b,4,'g'); 
        vx(x,y,5,'g')
    for x,y,z in ((1,0,11),(0,0,12),(0,1,13),(1,1,14)): vx(x,y,z,'w')
    cam((7,-7,6.4),(0,0,.55),50,ortho=5.2)
@scene
def isotown():
    bpy.context.scene.view_settings.look='None'; world((.9,.93,1),.9); sun((40,8,-30),2.8,'#fff4e2',3); W=mat('#f6efe2',.8); O=mat('#e8603c',.7); B=mat('#2b4a6f',.7); G=mat('#8dbb87',.8); D=mat('#3a2a22',.8); plane(mat('#f2cf9b',.9)); gl=mat('#ffd98a',.4,emit=1.2)
    for gx in range(-3,4):
        for gy in range(-3,4):
            x,y=gx*1.5,gy*1.5
            if (gx,gy)==(0,0): box(W,(1.15,1.15,.9),(x,y,.45)); box(O,(1.3,.3,.08),(x,y-.68,.72),(.35,0,0)); box(gl,(.7,.02,.34),(x-.1,y-.585,.42),bev=0); cup(O,D,None,loc=(x,y,.9),s=.55,rot=-.8); continue
            h=.35+((gx*5+gy*3)%5)*.24; c=[W,B,O,G,W][(gx*2+gy*7)%5]
            if (gx+gy*2)%4==1: 
                for q in range(3): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.24,location=(x-.35+q*.35,y+.2*(q%2),.45)); add(bpy.context.object,G); box(D,(.05,.05,.35),(x-.35+q*.35,y+.2*(q%2),.15),bev=0)
            else:
                box(c,(1,1,h),(x,y,h/2))
                for a in range(3): box(gl if (a+gx)%2 else D,(.16,.02,.16),(x-.28+a*.28,y-.505,h*.55),bev=0)
    cam((9,-9,8),(0,0,.3),50,ortho=6.4)
@scene
def papercut3d():
    world((1,.96,.9),.35); cols=['#173a4a','#256070','#4d8f8e','#9cc2a8','#f2d8a0','#f6b25e']; sun((35,0,-35),3.2,'#fff1dc',3)
    for i,c in enumerate(cols):
        v=[];n=120; R=3.1-i*.42
        for k in range(n): a=2*math.pi*k/n; r=R*(1+.05*math.sin(a*5+i*1.7)+.035*math.sin(a*9+i)); v.append((r*1.35*math.cos(a),r*.86*math.sin(a),0))
        me=bpy.data.meshes.new('p'); O=[(-8,-5,0),(8,-5,0),(8,5,0),(-8,5,0)]; cu=bpy.data.curves.new('p','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=.02
        for pts in (O,v): sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1); sp.use_cyclic_u=True; [setattr(p,'co',(*q,1)) for p,q in zip(sp.points,pts)]
        ob=bpy.data.objects.new('p',cu); ob.location=(0,0,2.2-i*.34); add(ob,mat(c,.9,bump=.08,scale=40))
    plane(mat('#fbe9c4',.9),30,(0,0,0)); text('MAI',mat('#d9482f',.9,bump=.08,scale=40),size=1.15,ext=.02,bev=0,loc=(0,0,.35),rot=(0,0,0)); cam((0,-.01,9.4),(0,0,1),58)
@scene
def blockfield():
    bpy.context.scene.view_settings.look='AgX - High Contrast'; world((.05,.06,.1),.8); m=mat('#15171d',.35); h=mat('#ff8a2b',.4,emit=3.5); area((-6,4,7),(0,0,0),3,900,'#9fb4ff'); area((6,6,4),(0,0,0),1,300,'#ffffff')
    for x in range(-17,18):
        for y in range(-9,15):
            d=math.hypot(x-2,y+1); on=abs(d-5)<.55; z=.28+.16*math.sin(x*.5)*math.cos(y*.45)+(.45 if on else 0); box(h if on else m,(.36,.36,z),(x*.42,y*.42,z/2),bev=.03)
    cam((-1.2,-6.6,4.2),(.3,.3,0),42,5.6,(.8,-1.5,.3))
@scene
def molecule():
    bpy.context.scene.view_settings.look='AgX - High Contrast'; world((.02,.06,.16),1.2); R=1.0; C=mat('#1d2430',.15,coat=1); N=mat('#2f7dff',.15,coat=1); O=mat('#ff4a36',.15,coat=1); H=mat('#eef2f7',.2,coat=1); st=mat('#9fb2cc',.25,metal=.6)
    A={'N1':(0,1.2),'C2':(1.04,.6),'N3':(1.04,-.6),'C4':(0,-1.2),'C5':(-1.04,-.6),'C6':(-1.04,.6),'N7':(-2.2,-1.0),'C8':(-2.85,0),'N9':(-2.2,1.0),'O2':(2.1,1.15),'O6':(0,-2.3),'M1':(0,2.45),'M3':(2.15,-1.2),'M7':(-2.65,-2.2)}
    def s(p,r,m): bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=p); add(smooth(bpy.context.object),m)
    P={k:(x,.25*math.sin(x*2+z),z) for k,(x,z) in A.items()}
    for k,p in P.items(): s(p,.4 if k[0]!='O' else .42,{'N':N,'O':O}.get(k[0],C))
    for e in ('N1 C2','C2 N3','N3 C4','C4 C5','C5 C6','C6 N1','C5 N7','N7 C8','C8 N9','N9 C6','C2 O2','C4 O6','N1 M1','N3 M3','N7 M7'): a,b=e.split(); tube([P[a],P[b]],.11,st)
    for k,d in (('M1',((-.6,.3,.35),(.6,.3,.35),(0,-.5,.4))),('M3',((.55,.3,.1),(.3,-.5,-.35),(.1,.4,-.6))),('M7',((-.5,.3,-.3),(.4,.3,-.5),(-.1,-.55,-.3))),('C8',((-.7,0,0),))):
        for q in d: p=tuple(a+b for a,b in zip(P[k],q)); s(p,.22,H); tube([P[k],p],.07,st)
    area((-4,-5,5),(0,0,0),2,700,'#d5e6ff'); area((5,3,3),(0,0,0),2,500,'#3a7bff'); cam((1.2,-9.5,1.2),(-.3,0,0),58,3.2,(0,-.3,0))
@scene
def studio():
    sweep(mat('#e4572e',.55),4); world((1,.6,.45),.25); cup(mat('#f6ead8',.16,coat=.7),COF(),mat('#f6ead8',.16,coat=.7),loc=(0,0,.07),rot=.5); area((-3.5,-2,5),(0,0,.4),3,620,'#fff3e2'); area((4,1,2),(0,0,.5),.4,140,'#ffffff',4); cam((0,-7,1.7),(0,0,.95),62)
@scene
def minroom():
    world((.9,.93,1),.55); sweep(mat('#e9dfcf',.9),6); wl=mat('#3f7f78',.9,bump=.05,scale=20); fl=mat('#b9794a',.6,bump=.1,scale=4); box(fl,(4,3,.12),(0,0,.06)); box(wl,(4,.12,2.4),(0,1.5,1.3)); box(wl,(.12,3,2.4),(-2,0,1.3)); wd=mat('#6b3f22',.5,bump=.1,scale=6); cr=mat('#f4ecdc',.5); rd=mat('#d9482f',.6)
    box(wd,(1.9,.55,.75),(.6,.85,.5)); box(cr,(2.0,.66,.06),(.6,.85,.9)); 
    for z in (1.35,1.8): box(wd,(1.9,.28,.05),(.6,1.32,z)); [cup(random.choice([cr,rd]),None,None,loc=(-.2+i*.26,1.32,z+.03),s=.1) for i in range(7)]
    cup(cr,COF(),None,loc=(.1,.8,.93),s=.16); box(mat('#c9ccd2',.25,metal=.9),(.5,.4,.45),(1.15,.9,1.16),bev=.05)
    for x,y in ((-1.1,-.6),(.5,-.8)): lathe([(0,0),(.3,0),(.06,.04),(.05,.6),(.42,.62),(.42,.66),(0,.66)],cr,loc=(x,y,.12)); cup(rd,COF(),None,loc=(x,y,.78),s=.14); [lathe([(0,0),(.17,0),(.17,.36),(0,.36)],wd,loc=(x+d,y+.1,.12)) for d in (-.62,.62)]
    box(mat('#ffd98a',.4,emit=5),(.04,.9,.9),(-1.93,-.3,1.4),bev=0); tube([(0,0,0),(0,0,.7)],.01,wd,(-.3,0,1.9)); lathe([(.05,.2),(.32,0),(.3,0),(.04,.18)],rd,loc=(-.3,0,1.75)); area((-.3,0,1.72),(-.3,0,0),.2,26,'#ffc070'); sun((48,0,-20),2.4,'#ffedd0',3); cam((4.4,-5.6,4),(0,.1,.85),58)
@scene
def softtoy():
    sweep(mat('#8f7bff',.5)); world((.8,.75,1),.6); m=lambda c:mat(c,.3,coat=.5,sss=.15); area((-3,-4,5),(0,0,1),2.5,640); area((4,-1,3),(0,0,1),1,200,'#ffc9f0')
    bpy.ops.mesh.primitive_torus_add(major_radius=.95,minor_radius=.42,major_segments=96,minor_segments=48,location=(-2.1,.2,1.36),rotation=(1.4,0,.3)); add(smooth(bpy.context.object),m('#6a4dff'))
    box(m('#b9a8ff'),(1.5,1.3,1.0),(-.05,0,.5),(0,0,.2),.36); cup(m('#ffffff'),mat('#7a3b1d',.2,coat=.6),None,loc=(-.05,0,1.0),s=.85,rot=-.3); bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=.72,location=(2.0,-.1,.72)); add(smooth(bpy.context.object),m('#ffb3e6')); bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=.34,location=(1.15,-1.1,.34)); add(smooth(bpy.context.object),m('#ffd66b')); cam((0,-7,1.9),(0,0,1.0),54)
@scene
def lightdark():
    world((.004,.005,.01),1); plane(mat('#08080a',.25)); area((0,3.5,3.2),(0,0,.8),.5,420,'#ffb066',5); text('MAI',mat('#8a8a90',.35,metal=.5),size=2.0,ext=.25,bev=.035,loc=(0,0,.8),sp=1.12); area((-3.6,-.9,3.2),(-.4,0,.9),.25,900,'#ffb066',3); area((4.6,.5,1.6),(0,0,.9),.3,700,'#5f8dff',3); cam((.5,-6.4,1.2),(0,0,.85),52)
@scene
def woven():
    sweep(mat('#e9ddc8',.9)); world((1,.95,.88),.5); area((-4,-4,6),(0,0,1),2,900,'#fff1dc'); pal=[mat('#c43d2b',.9,sheen=.4,bump=.3,scale=40),mat('#f3ead8',.9,sheen=.4,bump=.3,scale=40)]
    G=["1...1..1..111","11.11.1.1..1.","1.1.1.111..1.","1...1.1.1..1.","1...1.1.1.111"]; W0=29; H0=17
    for r in range(H0):
        for c in range(W0):
            gr=(r-3)//2; gc=(c-2)//2; on=0<=gr<5 and 0<=gc<13 and G[gr][gc]=='1' and True; x=(c-W0/2+.5)*.2; z=(H0/2-r-.5)*.17+1.55; m=pal[1] if on else pal[0]
            for s in (-1,1): tube([(x+s*.085,0,z+.10),(x+s*.06,-.07,z+.02),(x+s*.005,-.03,z-.10)],.05,m,res=5)
    cam((0,-7.4,1.6),(0,0,1.52),45)
@scene
def deepglass():
    world((.95,.96,1),1.0); sun((40,0,-50),3,'#fff6ea',1); cs=['#ff6a3d','#ffc04d','#37c2a8','#5a7bff']
    for i,c in enumerate(cs): box(mat(c,.03,glass=1,ior=1.45),(1.9,.08,2.3),(-1.5+i*1.0,1.2-i*.75,1.15),(0,0,-.32),.03)
    sweep(mat('#f4f2ee',.5),6); text('MAI',mat('#15161a',.4),font='BeVietnamPro-Bold.ttf',size=.7,ext=.01,bev=0,loc=(1.45,-1.16,1.15),rot=(math.pi/2,0,-.32)); cam((-1.6,-7,1.7),(0,0,1.05),52)
@scene
def lowpoly():
    bpy.context.scene.view_settings.view_transform='Standard'; bpy.context.scene.view_settings.look='None'; world((.55,.75,1),.8); sun((50,0,-40),3,'#ffd9a8',1); plane(mat('#6da34d',1)); R=random.Random(3)
    def lp(p,n,m,loc,s=1): o=lathe(p,m,n=n,loc=loc,s=s); [setattr(q,'use_smooth',False) for q in o.data.polygons]; return o
    for i in range(16): x=R.uniform(-9,9); y=R.uniform(4,11); lp([(1.6,0),(.9,1.2),(0,2.2)],5,mat(R.choice(['#7c8fb0','#8ea3c4','#6a7a9c']),1),(x,y,0),R.uniform(.9,1.7))
    for i in range(20): x=R.uniform(-6,6); y=R.uniform(-.5,5); 
    for x,y in ((-3.2,1),(-2.4,2.2),(3.3,1.5),(2.7,2.9),(-4.2,2.6),(4.4,.4)): lp([(.1,0),(.1,.5)],5,mat('#6b4428',1),(x,y,0)); lp([(.6,0),(0,1.3)],6,mat('#3f7d3c',1),(x,y,.45))
    w=mat('#f2ead8',1); lp([(.36,0),(.62,.25),(.8,.95),(.7,.95),(.5,.3),(0,.25)],8,w,(0,0,0),1.5); lp([(0,.8),(.72,.8)],8,mat('#4a2412',1),(0,0,0),1.5); h=tube([(1.15,0,1.2),(1.7,0,1.2),(1.7,0,.6),(1.0,0,.5)],.1,w,res=1); h.data.bevel_resolution=0; lp([(.3,0),(.3,.1)],6,mat('#ffcf4a',1,emit=1),(-3,5,4.4),2.2).rotation_euler=(1.5,0,0); cam((1.2,-6,2.3),(0,0,1.0),42)
@scene
def beans():
    plane(mat('#ecdcc0',.9,bump=.1,scale=30)); world((.9,.93,1),.5); sun((48,0,-42),4,'#fff0d8',1); o=text('MAI',mat('#000000'),font='BeVietnamPro-Black.ttf',size=2.6,ext=0,bev=0,loc=(0,0,0),rot=(0,0,0),sp=1.06,mesh=True); bpy.context.view_layer.update()
    from mathutils.bvhtree import BVHTree
    t=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); inv=o.matrix_world.inverted(); ms=[mat(c,.35,coat=.3,bump=.15,scale=6) for c in ('#3b1c0d','#4a2512','#2c140a','#5a2f18')]
    v=[];f=[]; n=20
    for i in range(n+1):
        for j in range(n): th=math.pi*i/n; ph=2*math.pi*j/n; x=math.cos(th)*.125; r=math.sin(th); y=r*math.cos(ph)*.085; z=r*math.sin(ph)*.06; z-= .035*math.exp(-(y/.012)**2)*(1 if z>0 else 0)*r; v.append((x,y,z))
    for i in range(n):
        for j in range(n): f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    me=bpy.data.meshes.new('bean'); me.from_pydata(v,[],f); [setattr(p,'use_smooth',True) for p in me.polygons]; ds=[]; 
    for m in ms: d=me.copy(); d.materials.append(m); ds.append(d)
    pts=[]
    for k in range(60000):
        x=random.uniform(-3.4,3.4); y=random.uniform(-1.3,1.3); far=random.random()<.0016
        if not far and t.ray_cast(Vector((x,y,1)),Vector((0,0,-1)))[0] is None: continue
        if any((x-a)**2+(y-b)**2<.0155 for a,b in pts): continue
        pts.append((x,y)); b=bpy.data.objects.new('b',random.choice(ds)); b.location=(x,y,.05); b.rotation_euler=(random.uniform(-.5,.5),random.uniform(-.3,.3),random.random()*6.28); b.scale=(1.1,)*3; bpy.context.collection.objects.link(b)
    bpy.data.objects.remove(o); cam((0,-.9,7.4),(0,0,0),46)
@scene
def wire():
    w=mat('#e8c9b4',.9); plane(w,30,(0,.6,0),(math.pi/2,0,0)); world((.9,.92,1),.5); sun((58,0,-40),4,'#fff0dc',.7); m=mat('#15161a',.3,metal=.7)
    tube([(-3.6,.3,-.9),(-2.4,.1,-.75),(-1.35,-.1,-.8),(-1.45,-.2,.2),(-1.5,-.1,1.2),(0,-.35,1.36),(1.5,-.1,1.2),(0,.2,1.05),(-1.5,-.1,1.2),(-1.35,0,0),(-.8,0,-.72),(0,0,-.8),(.8,0,-.72),(1.35,0,0),(1.5,-.05,.9),(2.2,-.2,1.0),(2.35,-.2,.2),(1.3,-.05,-.1),(.9,0,-.7),(1.6,.1,-.95),(3.6,.3,-.9)],.035,m); tube([(-.5,-.1,1.6),(-.75,-.1,2.0),(-.35,-.1,2.35),(-.55,-.1,2.8)],.03,mat('#d8432c',.3)); tube([(.35,-.1,1.6),(.1,-.1,2.0),(.5,-.1,2.35),(.3,-.1,2.8)],.03,mat('#d8432c',.3)); cam((.4,-7.4,1.1),(.1,0,.85),46)
names=[a for a in sys.argv[sys.argv.index('--')+1].split(',')] if '--' in sys.argv else list(S)
for n in (S if names==['all'] else names):
    try:
        s=reset(); S[n](); s.render.image_settings.file_format='PNG'; s.render.filepath=os.path.join(os.getcwd(),n+'.png'); bpy.ops.render.render(write_still=True); print('OK',n,flush=True)
    except Exception as e: import traceback; traceback.print_exc(); print('BAD',n,e,flush=True)
