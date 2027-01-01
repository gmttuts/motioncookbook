# blender -b -P matter.py -- chrome,clay,ice   writes one still each into the folder you are in. Stills of the invented cafe "MAI" in many materials
# name:30 makes 30 moving frames (30 a second) as name/001.jpg and on, for the scenes that read NOW.
# DRAFT=1 in front: a third of the size, few samples. CPU=1: leave the graphics chip alone. FONTS=folder: where the .ttf files are.
import bpy, sys, math, random, os
import numpy as np
from mathutils import Vector, Matrix, Quaternion
HERE=os.path.dirname(os.path.abspath(__file__)); DRAFT=bool(os.environ.get('DRAFT')); W,H=1920,1080; NOW=None   # NOW: seconds into the shot, None for a still
FONTS=[os.environ.get('FONTS',''),os.path.join(HERE,'fonts'),'/Library/Fonts',os.path.expanduser('~/Library/Fonts'),os.path.expanduser('~/.local/share/fonts'),'C:/Windows/Fonts','/usr/share/fonts/truetype','/System/Library/Fonts/Supplemental']
BLACK,BOLD,ROUND='BeVietnamPro-Black.ttf','BeVietnamPro-Bold.ttf','Arial Rounded Bold.ttf'   # Be Vietnam Pro: free (OFL)

# ---------- tools ----------
def chip():
    """The graphics chip Cycles can use here, else the processor."""
    p=bpy.context.preferences.addons['cycles'].preferences
    for t in () if os.environ.get('CPU') else ('OPTIX','CUDA','HIP','METAL','ONEAPI'):
        try: p.compute_device_type=t
        except TypeError: continue   # not in this build of Blender
        p.get_devices()
        if any(d.type==t for d in p.devices):
            for d in p.devices: d.use=d.type==t
            return 'GPU'
    return 'CPU'
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(7); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device=chip()
    s.cycles.samples=32 if DRAFT else 256 if NOW is None else 160; s.cycles.use_denoising=True; s.cycles.sample_clamp_indirect=8; s.cycles.max_bounces=16; s.cycles.transmission_bounces=16; s.cycles.transparent_max_bounces=24
    s.render.resolution_x=W; s.render.resolution_y=H; s.render.resolution_percentage=40 if DRAFT else 100; view('AgX','AgX - Medium High Contrast')
    s.world=bpy.data.worlds.new('w'); s.world.use_nodes=True; world((.5,.5,.5),.4); return s
def view(transform,look='None',exposure=0): v=bpy.context.scene.view_settings; v.view_transform=transform; v.look=look; v.exposure=exposure
def hexc(h): h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)
def font(f):
    for d in FONTS:
        if d and os.path.exists(os.path.join(d,f)): return bpy.data.fonts.load(os.path.join(d,f))
    if f!=BLACK: return font(BLACK)
    print('FONT MISSING',f,'- set FONTS to its folder; Blender\'s own face is used'); return bpy.data.fonts.load('<builtin>')
def node(t,kind,inp=None,**attr):
    """A shader node; inputs are values or the outputs of other nodes."""
    n=t.nodes.new('ShaderNode'+kind)
    for a,v in attr.items(): setattr(n,a,v)
    for a,v in (inp or {}).items():
        if isinstance(v,bpy.types.NodeSocket): t.links.new(v,n.inputs[a])
        else: n.inputs[a].default_value=v
    return n
def calc(t,op,a,b=0.,c=0.,clamp=False): return node(t,'Math',{0:a,1:b,2:c},operation=op,use_clamp=clamp).outputs[0]
def ramp(t,fac,stops):
    r=node(t,'ValToRGB',{0:fac}); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for q,(p,c) in zip(e,stops): q.position=p; q.color=(*(hexc(c) if isinstance(c,str) else c),1)
    return r.outputs[0]
def noise(t,scale,detail=4,rough=.5,stretch=(1,1,1),space='Object',w=None):
    """Soft patches, 0 to 1. w: a number that changes with the time lets them move."""
    n=node(t,'TexNoise',{'Vector':node(t,'Mapping',{0:node(t,'TexCoord').outputs[space],3:stretch}).outputs[0],'Scale':scale,'Detail':detail,'Roughness':rough},noise_dimensions='3D' if w is None else '4D')
    if w is not None: n.inputs['W'].default_value=w
    return n.outputs[0]
NAMES=dict(metal='Metallic',glass='Transmission Weight',coat='Coat Weight',sheen='Sheen Weight',sss='Subsurface Weight',ior='IOR',emit='Emission Strength',film='Thin Film Thickness',filmior='Thin Film IOR',aniso='Anisotropic',spec='Specular IOR Level')
def mat(c='#ffffff',rough=.5,bump=0,scale=8,detail=6,stretch=(1,1,1),c2=None,cscale=None,spread=.2,**k):
    """Principled material. bump: uneven surface. c2: a second colour in soft patches."""
    m=bpy.data.materials.new('m'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*hexc(c),1); b.inputs['Roughness'].default_value=rough
    for a,v in k.items():
        b.inputs[NAMES[a]].default_value=v
        if a=='emit': b.inputs['Emission Color'].default_value=(*hexc(c),1)
        if a=='sss': b.inputs['Subsurface Radius'].default_value=(.1,.06,.04)
    if c2: t.links.new(ramp(t,noise(t,cscale or scale,detail,.6,stretch),[(.5-spread,c),(.5+spread,c2)]),b.inputs['Base Color'])
    if bump: t.links.new(node(t,'Bump',{'Strength':bump,'Distance':.05,'Height':noise(t,scale,detail,.5,stretch)}).outputs[0],b.inputs['Normal'])
    return m
def parts(m): return m.node_tree,m.node_tree.nodes['Principled BSDF'],m.node_tree.nodes['Material Output']
def glass(c='#ffffff',rough=0,ior=1.45,**k):
    """Clear glass that lets light through to the table: for shadow rays it is only tinted."""
    m=mat(c,rough,glass=1,ior=ior,**k); t,b,o=parts(m)
    t.links.new(node(t,'MixShader',{0:node(t,'LightPath').outputs['Is Shadow Ray'],1:b.outputs[0],2:node(t,'BsdfTransparent',{0:(*hexc(c),1)}).outputs[0]}).outputs[0],o.inputs[0]); return m

# --- shapes
def add(o,m=None):
    if o.name not in bpy.context.collection.objects: bpy.context.collection.objects.link(o)
    if m: o.data.materials.clear(); o.data.materials.append(m)
    return o
def smooth(o): o.data.shade_smooth(); return o
def mesh(v,f,m,loc=(0,0,0),soft=True): me=bpy.data.meshes.new('m'); me.from_pydata(v,[],f); me.update(); o=add(bpy.data.objects.new('m',me),m); o.location=loc; return smooth(o) if soft else o
def spline(pts,k=8,cyc=False):
    """A soft curve through the points (Catmull-Rom with even pace, so that tight corners do not loop)."""
    P=[np.array(p,float) for p in pts]; P=[P[-1]]+P+P[:2] if cyc else [2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; out=[]
    for a,b,c,d in zip(P,P[1:],P[2:],P[3:]):
        q=[0.]
        for u,v in ((a,b),(b,c),(c,d)): q.append(q[-1]+max(1e-6,np.linalg.norm(v-u))**.5)
        A,B,C,D=q
        for i in range(k):
            x=B+(C-B)*i/k; L=lambda p,r,s,e:((e-x)*p+(x-s)*r)/(e-s); u,v,w=L(a,b,A,B),L(b,c,B,C),L(c,d,C,D); out.append(L(L(u,v,A,C),L(v,w,B,D),B,C))
    return out+([] if cyc else [P[-2]])
def lathe(pts,m,n=160,loc=(0,0,0),s=1,soft=6):
    """Turns a profile (radius, height) around the upright axis. soft: points between two given ones, 0 keeps the corners."""
    p=np.array(spline(pts,soft) if soft else pts,float); p[:,0]=np.maximum(p[:,0],0); k=len(p); a=np.arange(n)*2*math.pi/n
    v=np.stack([np.outer(np.cos(a),p[:,0]),np.outer(np.sin(a),p[:,0]),np.outer(np.ones(n),p[:,1])],-1).reshape(-1,3)*s
    return mesh(v.tolist(),[(i*k+j,(i+1)%n*k+j,(i+1)%n*k+j+1,i*k+j+1) for i in range(n) for j in range(k-1)],m,loc,soft>0 or n>40)
def tube(pts,r,m,loc=(0,0,0),cyc=False,res=12):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.resolution_u=res; sp=c.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1); sp.use_cyclic_u=cyc
    for p,q in zip(sp.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    c.use_fill_caps=True; o=bpy.data.objects.new('t',c); o.location=loc; return add(o,m)
def ear(pts,a,b,m,flare=.6,n=24,end=1,wall=None):
    """A handle in the XZ plane: an oval rod (half widths a in the plane, b across) that grows wider where it meets the body. end: thickness at the far end. wall: outline (r,z) of the body, so that both ends stop inside it."""
    p=np.array(spline(pts,10)); k=len(p); d=np.gradient(p,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; x=np.linspace(0,1,k); g=(1+flare*(np.exp(-x/.07)+np.exp(-(1-x)/.07)))*(1+(end-1)*x); v=[]
    for q,t,e in zip(p,d,g):
        for j in range(n): h=2*math.pi*j/n; v.append((q[0]-t[2]*a*e*math.cos(h),b*e*math.sin(h),q[2]+t[0]*a*e*math.cos(h)))
    if wall:
        v=np.array(v); w=np.sqrt(np.maximum(np.interp(v[:,2],[z for _,z in wall],[r for r,_ in wall])**2-v[:,1]**2,0))-.018; i=np.arange(len(v)); v[:,0]=np.where((i<n)|(i>=len(v)-n),w,np.maximum(v[:,0],w)); v=v.tolist()
    return mesh(v,[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for i in range(k-1) for j in range(n)]+[tuple(range(n)),tuple(range(n*(k-1),n*k))[::-1]],m)
def group(out,loc=(0,0,0),s=1,rot=(0,0,0)):
    """Hangs things on one empty, which comes last in the list."""
    r=add(bpy.data.objects.new('g',None))
    for o in out:
        if not o.parent: o.parent=r
    r.location=loc; r.scale=(s,)*3; r.rotation_euler=rot; return out+[r]
CUP=[(0,.055),(.3,.055),(.335,.025),(.355,.002),(.385,0),(.405,.03),(.425,.07),(.53,.14),(.665,.31),(.75,.54),(.795,.77),(.818,.94),(.816,.966),(.803,.976),(.789,.966),(.775,.93),(.75,.77),(.702,.55),(.61,.34),(.47,.195),(.3,.13),(0,.12)]
DISH=[(0,.02),(.5,.02),(.54,.002),(.59,.002),(.64,.03),(.9,.085),(1.2,.18),(1.262,.212),(1.262,.226),(1.245,.228),(1.1,.187),(.85,.115),(.62,.074),(.5,.07),(.43,.07),(0,.066)]
def cup(m,coffee=None,saucer=None,loc=(0,0,0),s=1,handle=True,rot=0,tilt=(0,0)):
    """A thin porcelain cup, .98 high. On a saucer it stands at z=.07."""
    out=[lathe(CUP,m)]
    if handle: out.append(ear([(.795,0,.79),(.93,0,.86),(1.11,0,.80),(1.15,0,.63),(1.02,0,.44),(.83,0,.35),(.68,0,.31)],.036,.062,m,wall=CUP[4:13]))
    if coffee: out.append(lathe([(0,.80),(.5,.80),(.72,.80),(.745,.805),(.758,.82)],coffee))
    if saucer: out.append(lathe(DISH,saucer,loc=(0,0,-.07)))
    return group(out,loc,s,(*tilt,rot))
def tumbler(liquid=None,loc=(0,0,0),r=.52,h=1.5,level=1.1,milk=0,ice=0,drops=0,m=None):
    """A straight glass with a thick bottom. milk: height of the white layer under the coffee. ice: cubes on top. drops: cold water outside."""
    m=m or glass(); R=lambda z:r*(.84+.16*z/h); out=[lathe([(0,.03),(R(0)*.8,.03),(R(0)*.95,0),(R(0)*1.0,.05),(R(.3*h),.3*h),(R(.7*h),.7*h),(R(h),h-.012),(R(h)-.018,h),(R(h)-.036,h-.012),(R(.7*h)-.04,.7*h),(R(.3*h)-.045,.3*h),(R(.14)-.06,.17),(R(0)*.7,.13),(0,.12)],m)]
    if liquid: out.append(lathe([(0,.119),(R(0)*.7,.129),(R(.14)-.058,.169),(R(.3*h)-.043,.3*h),(R(level)-.038,level-.02),(R(level)-.038,level+.01),(R(level)-.06,level-.008),(R(level)-.12,level-.012),(0,level-.012)],liquid))
    for i in range(ice):
        a=.25+i*.95; q=r*.46; o=box(glass('#f4fbff',.06,1.31,bump=.25,scale=5),(r*.62,)*3,(q*math.cos(a),q*math.sin(a),level+.02-.1*(i%3)),(a,i*.7,i*1.3),.05); out.append(o)
    w=glass('#ffffff',0,1.33)
    for i in range(drops): a=random.random()*6.28; z=random.uniform(.12,h*.86); q=random.choice((.006,.008,.011,.016,.022))*random.uniform(.7,1.2); o=ball(w,1,(R(z)*math.cos(a),R(z)*math.sin(a),z),(q*.45,q,q*random.uniform(1,1.5)),12); o.rotation_euler[2]=a; out.append(o)
    return group(out,loc)
def phin(m,loc=(0,0,0),s=1,lid=True,rot=0):
    """The Vietnamese drip filter: plate, pot, lid. Its plate lies at z=0."""
    out=[lathe([(0,-.15),(.34,-.14),(.46,-.09),(.50,-.01),(.6,.0),(.92,.02),(1.0,.05),(1.02,.065),(1.0,.075),(.92,.042),(.66,.03),(.655,.05),(.66,.5),(.68,1.0),(.7,1.02),(.69,1.035),(.665,1.02),(.645,.5),(.64,.06),(0,.05)],m)]
    for a in (0,math.pi): o=ear([(.66,0,.82),(.82,0,.86),(.95,0,.78),(.93,0,.62),(.80,0,.52),(.655,0,.50)],.018,.07,m,.3); o.rotation_euler[2]=a; out.append(o)
    if lid: out.append(lathe([(0,1.15),(.07,1.15),(.085,1.19),(.15,1.23),(.16,1.26),(.12,1.285),(0,1.29)],m)); out.append(lathe([(0,1.15),(.3,1.15),(.62,1.13),(.72,1.09),(.735,1.05),(.735,.95),(.725,.95),(.72,1.04),(.6,1.11),(0,1.135)],m))
    return group(out,loc,s,(0,0,rot))
def kettle(m,grip=None,loc=(0,0,0),s=1,rot=0):
    """Kettle with a high handle (grip = material of its wood), or a teapot with an ear when there is no grip. Spout points to +X."""
    out=[lathe([(0,.02),(.62,.02),(.72,0),(.80,.03),(.93,.22),(.97,.46),(.90,.74),(.70,.95),(.54,1.03),(.52,1.06),(.50,1.03),(.3,1.0),(0,1.0)],m),lathe([(.3,1.05),(.53,1.05),(.55,1.07),(.53,1.09),(.36,1.16),(.12,1.20),(.07,1.23),(.075,1.28),(.13,1.33),(.13,1.39),(.07,1.43),(0,1.435)],m)]
    out.append(ear([(.80,0,.34),(1.10,0,.46),(1.27,0,.74),(1.40,0,.98),(1.60,0,1.10)],.17,.17,m,.25,end=.45))
    if grip: out+=[tube([(-.80,0,.86),(-.84,0,1.25),(-.52,0,1.78),(0,0,1.95),(.52,0,1.78),(.84,0,1.25),(.80,0,.86)],.03,m),tube([(-.46,0,1.825),(0,0,1.95),(.46,0,1.825)],.065,grip)]
    else: out.append(ear([(-.82,0,.80),(-1.10,0,.90),(-1.36,0,.78),(-1.34,0,.48),(-1.12,0,.28),(-.88,0,.24)],.05,.085,m))
    return group(out,loc,s,(0,0,rot))
def spoon(m,loc=(0,0,0),rot=(0,0,0),s=1):
    """A small spoon along X, bowl at the origin."""
    v=[]; f=[]; n,k=40,12
    for i in range(n+1):
        x=i/n; w=.17*math.sqrt(max(0,1-((x-.13)/.13)**2)) if x<.235 else .028+.045*max(0,(x-.55)/.45)**2+.07*math.exp(-(x-.235)/.018); w=max(w*(1 if x<.97 else math.sqrt(max(0,1-((x-.97)/.03)**2))),.002); z=-.085*math.exp(-((x-.13)/.085)**2)+.16*max(0,x-.24)*math.exp(-max(0,x-.24)*1.5)
        for j in range(k+1): y=-1+2*j/k; v.append((x*1.5-.2,y*w,z+(.085*y*y*math.exp(-((x-.13)/.1)**2) if x<.3 else .02*(1-y*y)*.5)))
    f=[(i*(k+1)+j,i*(k+1)+j+1,(i+1)*(k+1)+j+1,(i+1)*(k+1)+j) for i in range(n) for j in range(k)]; o=mesh(v,f,m,loc); mod(o,'SOLIDIFY',thickness=.018); mod(o,'SUBSURF',levels=1,render_levels=1); o.rotation_euler=rot; o.scale=(s,)*3; return o
def twig(m,a,b,n=9,size=.5,seed=1):
    """A branch from a to b with pointed leaves: for its shadow, or far out of focus."""
    R=random.Random(seed); a,b=Vector(a),Vector(b); tube([a,(a+b)/2+Vector((0,0,.15)),b],.02,m); L=mesh([(x,y*(x*(1-x))**.8*.55,-.25*x*x+.1*abs(y)) for i in range(9) for x in (i/8,) for y in (-1,0,1)],[(i*3+j,i*3+j+1,i*3+j+4,i*3+j+3) for i in range(8) for j in (0,1)],m); L,o=L.data,L; bpy.data.objects.remove(o)
    for i in range(n): o=put(L,a.lerp(b,(i+.6)/n),(R.uniform(-.6,.6),R.uniform(-.5,.8),math.atan2(*(b-a).yx)+(1 if i%2 else -1)*R.uniform(.5,1.1)),size*R.uniform(.7,1.2))
def stool(m,loc=(0,0,0),s=1,rot=0):
    """The low plastic stool of the pavement, one unit high."""
    out=[box(m,(.92,.92,.07),(0,0,.965),bev=.05),box(m,(.80,.80,.10),(0,0,.89),bev=.04)]
    for x in (-1,1):
        for y in (-1,1): o=box(m,(.17,.17,.92),(x*.42,y*.42,.46),(y*-.07,x*.07,0),.05); out.append(o)
    for a in range(4): out.append(box(m,(.74,.035,.09),(.44*math.cos(a*math.pi/2),.44*math.sin(a*math.pi/2),.45),(0,0,a*math.pi/2+math.pi/2),.015)); out.append(box(m,(.72,.03,.16),(.405*math.cos(a*math.pi/2),.405*math.sin(a*math.pi/2),.80),(0,0,a*math.pi/2+math.pi/2),.012))
    return group(out,loc,s,(0,0,rot))
def steel(c='#d9dbde',rough=.22,**k): return mat(c,rough,metal=1,bump=.015,scale=9,detail=3,stretch=(1,1,14),**k)
def bean(ms,n=40):
    """One coffee bean in each material: flat side up with its curved crease."""
    v=[]
    for i in range(n+1):
        for j in range(n):
            th=math.pi*i/n; ph=2*math.pi*j/n; x=math.cos(th); r=math.sin(th); y=r*math.cos(ph); z=r*math.sin(ph); z=z*.42 if z>0 else z; c=y-.10*math.sin(x*2.6); z-=(.34*math.exp(-(c/.055)**2)+.10*math.exp(-(c/.22)**2))*(z>0)*min(1,r*1.6); v.append((x*.125,y*.088*(1-.06*x),z*.066))
    out=[]
    for m in ms: me=bpy.data.meshes.new('bean'); me.from_pydata(v,[],[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(n) for j in range(n)]); me.shade_smooth(); me.materials.append(m); out.append(me)
    return out
def put(me,loc,rot=(0,0,0),s=1): o=bpy.data.objects.new('p',me); o.location=loc; o.rotation_euler=rot; o.scale=(s,)*3; return add(o)
ROAST=lambda: [mat(c,.38,coat=.35,bump=.22,scale=22,detail=5,c2=d,cscale=14) for c,d in (('#3a1a0b','#57290f'),('#2a1208','#44200d'),('#4a2410','#6a3416'),('#331709','#4d2510'))]
def drop_all(obs,ground,frames=90):
    """Lets things fall and lie as they would (rigid bodies), then keeps the last moment."""
    s=bpy.context.scene; bpy.ops.rigidbody.world_add(); s.rigidbody_world.point_cache.frame_end=frames; s.rigidbody_world.substeps_per_frame=12
    for o,kind in [(o,'ACTIVE') for o in obs]+[(g,'PASSIVE') for g in ground]:
        bpy.context.view_layer.objects.active=o; bpy.ops.rigidbody.object_add(); b=o.rigid_body; b.type=kind; b.collision_shape='CONVEX_HULL' if kind=='ACTIVE' else 'MESH'; b.friction=.8; b.restitution=.05; b.use_margin=True; b.collision_margin=.002; b.linear_damping=.2; b.angular_damping=.4
    for f in range(1,frames+1): s.frame_set(f)
    at=[o.matrix_world.copy() for o in obs]; bpy.ops.rigidbody.world_remove()
    for o,m in zip(obs,at): o.matrix_world=m
def text(w,m,face=BLACK,size=1,ext=.12,bev=.03,res=4,loc=(0,0,0),rot=(math.pi/2,0,0),sp=1,align='CENTER'):
    c=bpy.data.curves.new('x','FONT'); c.body=w; c.font=font(face); c.size=size; c.extrude=ext; c.bevel_depth=bev; c.bevel_resolution=res; c.align_x=align; c.align_y='CENTER'; c.space_character=sp; c.resolution_u=16
    o=bpy.data.objects.new('x',c); o.location=loc; o.rotation_euler=rot; return add(o,m)
def outline(w,face=BLACK,size=1,sp=1,pad=.3,h=.012):
    """A word as a field: xs, ys and the distance to the nearest outline (minus inside)."""
    o=text(w,None,face,size,0,0,sp=sp,rot=(0,0,0)); o.data.fill_mode='NONE'; bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    p=np.array([v.co[:2] for v in me.vertices]); E=np.array([e.vertices[:] for e in me.edges]); lo,hi=p.min(0)-pad,p.max(0)+pad; xs,ys=np.arange(lo[0],hi[0],h),np.arange(lo[1],hi[1],h); X,Y=np.meshgrid(xs,ys,indexing='ij'); D=np.full(X.shape,1e9); I=np.zeros(X.shape,bool)
    for a,b in E:
        (ax,ay),(bx,by)=p[a],p[b]; ex,ey=bx-ax,by-ay; t=np.clip(((X-ax)*ex+(Y-ay)*ey)/(ex*ex+ey*ey+1e-12),0,1); D=np.minimum(D,(X-ax-t*ex)**2+(Y-ay-t*ey)**2)
        if ay!=by: I^=((ay>Y)!=(by>Y))&(X<ex*(Y-ay)/ey+ax)
    return xs,ys,np.where(I,-1,1)*np.sqrt(D)
def surface(F,lo,h,m,smoothing=6,exact=None):
    """The skin where a volume of numbers F (above 0 = inside) passes zero. lo: its first corner, h: size of a cell.
    exact(points) gives value and slope at any place, in cells: then points and normals sit right on the surface, and mirrors show no steps."""
    try: import openvdb as vdb
    except ImportError: import pyopenvdb as vdb   # Blender 4
    g=vdb.FloatGrid(-9.); g.copyFromArray(np.clip(F,-9,9).astype(np.float32)); v,q=g.convertToQuads(0.); v=v.astype(float)
    for _ in range(4 if exact else 0): f,d=exact(v); v-=(f/(d*d).sum(1))[:,None]*d
    o=mesh((v*h+np.array(lo)).tolist(),q[:,::-1].tolist(),m)
    if exact: d=exact(v)[1]; o.data.normals_split_custom_set_from_vertices((-d/np.linalg.norm(d,axis=1)[:,None]).tolist())
    else: mod(o,'SMOOTH',factor=.5,iterations=smoothing)
    return o
def cubic(a,x,y):
    """Smooth reading between the numbers of a table."""
    x=np.clip(x,1,a.shape[0]-3.001); y=np.clip(y,1,a.shape[1]-3.001); i,j=x.astype(int),y.astype(int); w=lambda t:(((2-t)*t-1)*t/2,((3*t-5)*t*t+2)/2,((4-3*t)*t+1)*t/2,(t-1)*t*t/2); return sum(p*q*a[i+k-1,j+l-1] for k,p in enumerate(w(x-i)) for l,q in enumerate(w(y-j)))
def foil(w,m,face=ROUND,size=1,fat=0,d=.045,air=9,loc=(0,0,0),rot=(math.pi/2,0,0),frames=36):
    """A balloon as it is made: two flat sheets welded at the outline, then blown up as cloth. The creases at the seam come by themselves. fat: makes thin letters wider."""
    import bmesh; from mathutils.geometry import delaunay_2d_cdt
    xs,ys,D=outline(w,face,size,1,.2+fat,.01); D=D-fat; G=np.stack(np.gradient(D,.01),-1); R=random.Random(3); at=lambda a,x,y:a[min(len(xs)-1,int((x-xs[0])/.01+.5)),min(len(ys)-1,int((y-ys[0])/.01+.5))]; P=[]; E=[]
    for j in range(int((ys[-1]-ys[0])/(d*.87))):
        for i in range(int((xs[-1]-xs[0])/d)):
            x=xs[0]+(i+.5*(j%2))*d; y=ys[0]+j*d*.87; q=at(D,x,y)
            if q<-d*.55: P.append((x+R.uniform(-.1,.1)*d,y+R.uniform(-.1,.1)*d))
            elif q<d*.55:
                for _ in range(3): g=at(G,x,y); q=at(D,x,y); x-=g[0]*q; y-=g[1]*q
                if all((x-a)**2+(y-b)**2>(.55*d)**2 for a,b in E): E.append((x,y))
    n=len(E); P=E+P; r=delaunay_2d_cdt([Vector(p) for p in P],[],[],0,1e-6); V=r[0]; N=len(V); rim=[bool(k) and k[0]<n for k in r[3]]; T=[f for f in r[2] if at(D,*(sum((V[i] for i in f),Vector((0,0)))/3))<-.004]
    b=lambda i:i if rim[i] else i+N; o=mesh([(p.x,p.y,0 if rim[i] else .012) for i,p in enumerate(V)]+[(p.x,p.y,-.012) for p in V],[tuple(t) for t in T]+[tuple(b(i) for i in t[::-1]) for t in T],m,loc); o.rotation_euler=rot
    q=bmesh.new(); q.from_mesh(o.data); bmesh.ops.delete(q,geom=[x for x in q.verts if not x.link_faces],context='VERTS'); bmesh.ops.recalc_face_normals(q,faces=q.faces); q.to_mesh(o.data); q.free()
    k=mod(o,'CLOTH'); c=k.settings; c.quality=10; c.mass=.05; c.tension_stiffness=c.compression_stiffness=60; c.shear_stiffness=30; c.bending_stiffness=.02; c.air_damping=3; c.use_pressure=True; c.uniform_pressure_force=air; c.effector_weights.gravity=0; k.collision_settings.use_collision=False; k.point_cache.frame_end=frames
    for i in range(1,frames+1): bpy.context.scene.frame_set(i)
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=me; mod(o,'SUBSURF',levels=2,render_levels=2); return smooth(o)
def bend(pts,r):
    """A wire path: straight lines with corners of about radius r."""
    P=[np.array(p,float) for p in pts]; out=[P[0]]
    for a,b,c in zip(P,P[1:],P[2:]):
        u,v=a-b,c-b; lu,lv=np.linalg.norm(u),np.linalg.norm(v); u,v=b+u/lu*min(r,lu/2.01),b+v/lv*min(r,lv/2.01); out+=[u*(1-t)**2+b*2*t*(1-t)+v*t*t for t in np.linspace(0,1,9)]
    return out+[P[-1]]
def rod(pts,r,m,loc=(0,0,0)):
    """A round rod exactly along many given points."""
    c=bpy.data.curves.new('r','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.use_fill_caps=True; q=c.splines.new('POLY'); q.points.add(len(pts)-1); q.points.foreach_set('co',[x for p in pts for x in (*p,1)]); q.use_smooth=True; o=bpy.data.objects.new('r',c); o.location=loc; return add(o,m)
def haze(density=.05,size=30,at=(0,0,0),c='#ffffff',forward=.3):
    """Dust in the air, so that light can be seen on its way."""
    m=bpy.data.materials.new('haze'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(node(t,'VolumeScatter',{'Color':(*hexc(c),1),'Density':density,'Anisotropy':forward}).outputs[0],o.inputs[1]); return box(m,(size,)*3,at,bev=0)
def develop(fn):
    """Works on the finished picture: fn(numpy picture, 0 to 1, height x width x 3) gives a new one."""
    p=bpy.context.scene.render.filepath; im=bpy.data.images.load(p); im.colorspace_settings.name='Non-Color'; w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(h,w,4); a[:,:,:3]=np.clip(fn(a[:,:,:3]),0,1); im.pixels.foreach_set(a.ravel()); im.filepath_raw=p; im.file_format='PNG'; im.save()
def puff(w,m,face=BLACK,size=1,sp=1.1,fat=1.3,edge=2.5,h=.012,loc=(0,0,0),rot=(math.pi/2,0,0)):
    """A word blown up like a skin under pressure, perfectly smooth, holes stay open: solves the soap-film equation on the letters and takes the surface out of a volume.
    fat: 1.4 round like a tube, less is flatter. edge: how round the corners are. About 15 cells of h should fit into the thinnest stroke. h: fineness."""
    xs,ys,D=outline(w,face,size,sp,h*8,h); K=4*np.clip(D/(3*h)+.5-edge*.25,0,1); u=np.zeros(D.shape); i,j=np.indices(D.shape); odd=(i+j)%2==1
    for n in range(900):
        for c in (odd,~odd): r=(np.roll(u,1,0)+np.roll(u,-1,0)+np.roll(u,1,1)+np.roll(u,-1,1)+1)/(4+K); u=np.where(c,u+1.85*(r-u),u); u[0]=u[-1]=0; u[:,0]=u[:,-1]=0
    for _ in range(5):
        for x in (0,1): u=(np.roll(u,1,x)+2*u+np.roll(u,-1,x))/4   # takes out the last trace of the grid
    top=u.max(); u=u-edge*math.sqrt(top); n=int(fat*math.sqrt(top))+4; z=np.arange(-n,n+1); F=(u[:,:,None]-(z/fat)[None,None,:]**2).astype(np.float32)
    gx,gy=np.gradient(u); ex=lambda v:(cubic(u,v[:,0],v[:,1])-((v[:,2]-n)/fat)**2,np.stack([cubic(gx,v[:,0],v[:,1]),cubic(gy,v[:,0],v[:,1]),-2*(v[:,2]-n)/fat**2],1)); o=surface(F,(xs[0],ys[0],-n*h),h,m,exact=ex); o.location=loc; o.rotation_euler=rot; return o
def stand(o,z=0):
    """Puts a thing with its lowest point on the height z."""
    bpy.context.view_layer.update(); o.location.z+=z-min((o.matrix_world@Vector(c)).z for c in o.bound_box); return o
def mod(o,t,**k):
    m=o.modifiers.new(t,t)
    for a,v in k.items(): setattr(m,a,v)
    return m
def plane(m,size=30,loc=(0,0,0),rot=(0,0,0)): bpy.ops.mesh.primitive_plane_add(size=size,location=loc,rotation=rot); return add(bpy.context.object,m)
def ball(m,r,loc,s=(1,1,1),n=48): bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=n//2,radius=r,location=loc); o=bpy.context.object; o.scale=s; return add(smooth(o),m)
def box(m,d,loc,rot=(0,0,0),bev=.02):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=d; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: mod(o,'BEVEL',width=bev,segments=4 if bev<.1 else 16); smooth(o)
    return add(o,m)
def sweep(m,y=3.2,z=0,r=2): # seamless ground that curves up into the wall
    pts=[(-20,z),(y,z)]+[(y+r*math.sin(a),z+r-r*math.cos(a)) for a in [i*math.pi/48 for i in range(1,25)]]+[(y+r,24)]; return mesh([(x,py,pz) for py,pz in pts for x in (-40,40)],[(i*2,i*2+1,i*2+3,i*2+2) for i in range(len(pts)-1)],m)
def wisps(seed=1,mouth=(.36,.44,.5,.57,.65),wide=.016,curl=1.,lean=0.,n=512,pace=120):
    """Steam as a picture: thin threads carried up by a stream that whirls more and more. mouth: where they leave (0 to 1), wide: how wide, lean: wind, pace: steps a second when it moves."""
    R=np.random.default_rng(seed); y,x=np.mgrid[0:n,0:n].astype(float); k=np.hypot(np.fft.fftfreq(n)[None,:],np.fft.fftfreq(n)[:,None])*n; flow=[]
    for waves,a in ((3.2,1.5),(7,1.1),(15,.55)): p=np.fft.ifft2(np.fft.fft2(R.normal(size=(n,n)))*np.exp(-((k-waves)/(waves*.45))**2)).real; gy,gx=np.gradient(p); q=a/gx.std(); flow.append((gy*q,-gx*q))
    shift=lambda a,q:np.roll(a,int(q),0)*(1-q%1)+np.roll(a,int(q)+1,0)*(q%1)
    d=np.zeros((n,n)); grow=np.clip((y/n-.04)*2.6,0,1.25)*curl; ph=R.random(len(mouth))*6
    for s in range(int(n*.95+(NOW or 0)*pace)):
        u=sum(shift(f[0],s*c) for f,c in zip(flow,(1.2,1.5,1.7)))*grow+lean*y/n; v=2.2+.5*sum(shift(f[1],s*c) for f,c in zip(flow,(1.2,1.5,1.7)))*grow
        yy=np.clip(y-v,0,n-1.01); xx=np.clip(x-u,0,n-1.01); i=yy.astype(int); j=xx.astype(int); p=yy-i; q=xx-j; d=(d[i,j]*(1-p)*(1-q)+d[i+1,j]*p*(1-q)+d[i,j+1]*(1-p)*q+d[i+1,j+1]*p*q)*.9985
        for c,f in zip(mouth,ph): d[18:22]=np.maximum(d[18:22],(.6+.4*math.sin(s*.06+f))*np.exp(-((x[18:22]-n*(c+.012*math.sin(s*.031+f*3)))/(n*wide))**2))
    return d*np.clip((1-y/n)*1.5,0,1)*np.clip(np.minimum(x,n-x)/n*8,0,1)*np.clip((y/n-.04)*14,0,1)
def steam(loc,w,h,k=.5,c='#ffffff',seed=1,turn=0,layers=3,**flow):
    """Hangs steam in the air, its foot at loc: a few soft pictures behind each other. It catches light from every side and throws no shadow."""
    for l in range(layers):
        d=wisps(seed+l*7,**flow); n=len(d); im=bpy.data.images.new('steam',n,n,float_buffer=True); im.colorspace_settings.name='Non-Color'; im.pixels.foreach_set(np.repeat(d[:,:,None],4,2).astype(np.float32).ravel())
        m=mat(c,1); t,b,o=parts(m); a=node(t,'TexImage',{0:node(t,'TexCoord').outputs['UV']},image=im,interpolation='Cubic').outputs[0]; lit=node(t,'AddShader',{0:node(t,'BsdfDiffuse',{0:(*hexc(c),1)}).outputs[0],1:node(t,'BsdfTranslucent',{0:(*hexc(c),1)}).outputs[0]}).outputs[0]
        t.links.new(node(t,'MixShader',{0:calc(t,'MULTIPLY',a,k,clamp=True),1:node(t,'BsdfTransparent').outputs[0],2:lit}).outputs[0],o.inputs[0]); q=l/max(1,layers-1)-.5; p=plane(m,1,(loc[0],loc[1]+q*w*.25,loc[2]+h*.5),(math.pi/2,0,turn+q*.5)); p.scale=(w*(1+q*.3),h,1); p.visible_shadow=False

# --- light
def world(c,k): n=bpy.context.scene.world.node_tree.nodes['Background']; n.inputs[0].default_value=(*c,1); n.inputs[1].default_value=k
def sky(stops,k=1):
    """World that changes with height: 0 straight down, .5 horizon, 1 straight up."""
    t=bpy.context.scene.world.node_tree; z=node(t,'SeparateXYZ',{0:node(t,'TexCoord').outputs['Generated']}).outputs[2]; t.links.new(ramp(t,calc(t,'MULTIPLY_ADD',z,.5,.5),stops),t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value=k
def aim(o,loc,to): o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return add(o)
def area(loc,to,size,power,c='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=hexc(c)
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    return aim(bpy.data.objects.new('a',l),loc,to)
def sun(rot,power,c='#ffffff',ang=1): l=bpy.data.lights.new('s','SUN'); l.energy=power; l.angle=math.radians(ang); l.color=hexc(c); o=bpy.data.objects.new('s',l); o.rotation_euler=[math.radians(x) for x in rot]; return add(o)
def card(loc,to,w,h,k,c='#ffffff',fade=.35,seen=False):
    """A soft box: bright in the middle, fading to its edge, so that reflections look like a studio. k=0 makes a black card."""
    m=bpy.data.materials.new('card'); m.use_nodes=True; t=m.node_tree; uv=node(t,'SeparateXYZ',{0:node(t,'TexCoord').outputs['UV']}).outputs; f=[calc(t,'DIVIDE',calc(t,'SUBTRACT',.5,calc(t,'ABSOLUTE',calc(t,'SUBTRACT',uv[i],.5))),max(fade,.001)*.5,clamp=True) for i in (0,1)]
    e=calc(t,'MULTIPLY',calc(t,'MULTIPLY',f[0],f[1]),calc(t,'SUBTRACT',1.,node(t,'NewGeometry').outputs['Backfacing'])); t.links.new(node(t,'Emission',{0:(*hexc(c),1),1:calc(t,'MULTIPLY',e,k)}).outputs[0],t.nodes['Material Output'].inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc,rotation=(Vector(to)-Vector(loc)).to_track_quat('Z','Y').to_euler()); o=add(bpy.context.object,m); o.scale=(w,h,1); o.visible_camera=seen; o.visible_shadow=seen; return o
def room(key=9,fill=.25,rim=.7,warm='#fff0dc',cool='#dfeaff',at=(0,0,1),size=1,turn=0):
    """A small light room for things that shine: big key left, weak fill right, strips behind and above, black cards between them. fill and rim are shares of the key."""
    R=Matrix.Rotation(math.radians(turn),3,'Z'); A=Vector(at); P=lambda *p:tuple(A+R@Vector(p)*size)
    for p,w,h,k,c in (((-5,-3,3),4,4,key,warm),((5.5,-2.5,1),1.2,6,key*fill*2,cool),((-4.5,4,2.5),1,6,key*rim,cool),((4.5,4,3),1,6,key*rim,warm),((0,-1,6),7,1.2,key*.6,'#ffffff'),((-2,-6,.2),1.4,5,0,'#000000'),((2.6,-6.5,0),2,6,0,'#000000')): card(P(*p),at,w*size,h*size,k,c)
def glow(stops,scale=1,k=1,detail=3):
    """A surface that shines in soft patches of colour: far out of focus it is a garden or a street."""
    m=mat(); t,b,o=parts(m); t.links.new(node(t,'Emission',{0:ramp(t,noise(t,scale,detail),stops),1:k}).outputs[0],o.inputs[0]); return m
def cam(loc,to,lens=50,f=0,focus=None,ortho=0,roll=0,shift=(0,0)):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.shift_x,c.shift_y=shift; o=aim(bpy.data.objects.new('c',c),loc,to); bpy.context.scene.camera=o; c.clip_end=500; q=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y')
    if roll: o.rotation_euler=(q@Quaternion((0,0,1),math.radians(roll))).to_euler()
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(q@Vector((0,0,-1))).dot(Vector(focus or to)-Vector(loc))
def bloom(strength=.3,threshold=1.,size=.6):
    """Light that spills over in the lens (Blender 5 and later; left out before)."""
    s=bpy.context.scene
    if not hasattr(s,'compositing_node_group'): return
    t=s.compositing_node_group=bpy.data.node_groups.new('post','CompositorNodeTree'); t.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor'); a=t.nodes.new('CompositorNodeRLayers'); g=t.nodes.new('CompositorNodeGlare'); o=t.nodes.new('NodeGroupOutput')
    for n,v in (('Type','Bloom'),('Threshold',threshold),('Strength',strength),('Size',size)): g.inputs[n].default_value=v
    t.links.new(a.outputs[0],g.inputs[0]); t.links.new(g.outputs[0],o.inputs[0])
COF=lambda: mat('#1d0b04',.04,ior=1.34,coat=.3)
S={}
def scene(fn): S[fn.__name__.lstrip('_')]=fn; return fn   # a scene may return a function for develop()

# ---------- scenes ----------

# ---------- photographs ----------
MOUTH=(.24,.34,.43,.5,.58,.67,.76)   # steam over a whole cup
def near(loc,to,share): u=(NOW or 0)*30/29; u=u*u*(3-2*u)*.4+u*.6; return tuple(a+(b-a)*share*u for a,b in zip(loc,to))   # a camera that goes that share of the way
WHITE=lambda: mat('#efe9dd',.16,coat=.5,sss=.06,bump=.02,scale=1.6,detail=2)
BLIND=lambda: mat('#000000',1,spec=0)
def wood(c='#8a5a34',c2='#5f3a1f',rough=.45,turn=0,row=1.15):
    """Planks with grain along X."""
    m=mat(c,rough); t,b,o=parts(m); p=node(t,'Mapping',{0:node(t,'TexCoord').outputs['Object'],2:(0,0,turn)}).outputs[0]; br=node(t,'TexBrick',{'Vector':p,'Color1':(.25,.25,.25,1),'Color2':(.8,.8,.8,1),'Mortar':(0,0,0,1),'Scale':1,'Mortar Size':.006,'Brick Width':9.,'Row Height':row},offset=.37); g=node(t,'TexNoise',{'Vector':node(t,'Mapping',{0:node(t,'VectorMath',{0:p,1:br.outputs[0]},operation='ADD').outputs[0],3:(.35,5,5)}).outputs[0],'Scale':2.2,'Detail':9,'Roughness':.62,'Distortion':.5}).outputs[0]
    f=calc(t,'ADD',calc(t,'MULTIPLY',g,.8),calc(t,'MULTIPLY',br.outputs[0],.2)); col=ramp(t,f,[(.34,c2),(.62,c)]); t.links.new(node(t,'MixRGB',{0:br.outputs[1],1:col,2:(.01,.006,.004,1)}).outputs[0],b.inputs['Base Color']); t.links.new(node(t,'Bump',{'Strength':.35,'Distance':.02,'Height':calc(t,'SUBTRACT',g,br.outputs[1])}).outputs[0],b.inputs['Normal']); t.links.new(calc(t,'MULTIPLY_ADD',g,.35,rough-.15),b.inputs['Roughness']); return m
def granito(c='#d9d3c6',chips=('#8f8a80','#3f3b36','#b9a78c','#f4f0e6'),scale=16,rough=.25):
    """Polished stone chips in cement, the table top of every old coffee place."""
    m=mat(c,rough,coat=.2); t,b,o=parts(m); p=node(t,'TexCoord').outputs['Object']; col=(*hexc(c),1)
    for i,q in enumerate(chips):
        v=node(t,'TexVoronoi',{'Vector':node(t,'Mapping',{0:p,1:(i*3.7,i*1.9,0),2:(0,0,i)}).outputs[0],'Scale':scale*(1+i*.45),'Randomness':1}); k=calc(t,'LESS_THAN',calc(t,'ADD',v.outputs[0],calc(t,'MULTIPLY',noise(t,scale*3,2),.35)),.36); col=node(t,'MixRGB',{0:k,1:col,2:(*hexc(q),1)}).outputs[0]
    t.links.new(col,b.inputs['Base Color']); return m
def milky(h=1.15):
    """Coffee above, condensed milk below, not yet stirred; the border drifts with the time."""
    m=mat('#3b1a0c',.25,coat=.2); t,b,o=parts(m); z=node(t,'SeparateXYZ',{0:node(t,'TexCoord').outputs['Object']}).outputs[2]; f=calc(t,'ADD',calc(t,'DIVIDE',z,h),calc(t,'MULTIPLY',calc(t,'SUBTRACT',noise(t,2.2,5,.6,(1,1,.6),w=(NOW or 0)*.7),.5),.30)); t.links.new(ramp(t,f,[(.20,'#f6e6c8'),(.32,'#e6c594'),(.46,'#b87d47'),(.66,'#6b3518'),(.95,'#35160a')]),b.inputs['Base Color']); return m
@scene
def photo_window(): # first sun through the window bars; the cup keeps its place in the frame, look 22 cuts it out
    plane(mat('#cfb692',.75,bump=.10,scale=5,detail=10,c2='#c2a67f',cscale=.8)); cup(WHITE(),COF(),WHITE(),loc=(.5,0,.07),rot=.3); world((.55,.66,.9),.42)
    sun((62,0,-62),5.2,'#ffd09a',.7); d=BLIND()
    for x in (-.9,.1,1.1,2.1): box(d,(.10,.05,6),(-5+x*1.0,-2.6+x*1.9,3),bev=0)
    box(d,(.1,8,.12),(-4.4,-1,2.2),bev=0); twig(d,(-5.2,1.6,3.4),(-4.6,3.4,2.6),9,.7,2); twig(d,(-5.4,3.4,3.9),(-4.6,2.2,3.2),8,.6,5); steam((.5,.1,.80),1.6,2.1,.20,seed=3,curl=.8,wide=.045,mouth=MOUTH)
    cam(near((-.2,-5.4,2.3),(.5,0,.6),.05),(.15,0,.6),58,2.8,(.5,-.6,.6),shift=(0 if NOW is None else .073,0))
@scene
def photo_phin(): # the drip filter on a glass of iced coffee with condensed milk, garden window behind
    plane(wood('#8a5d3a','#573620',.4,1.57)); x=.95; tumbler(milky(1.05),(x,0,0),r=.60,h=1.55,level=1.0,ice=4,drops=240); phin(steel(),(x,0,1.60),.70,rot=.35)
    w=mat('#1d0b04',.05,ior=1.34); f=(NOW*30 if NOW is not None else 15.)+4; f=f%19; g=min(1,f/11); q=1.475-.055*g-(max(0,f-11)/8)**2*.40   # a drop gathers, lets go, falls
    ball(w,.016+.030*g,(x,0,q),(1,1,1.25 if f>11 else 1.1+.5*g)); [ball(w,.016*(1-f/11)+.004,(x,0,1.49)) for _ in (0,) if f<11]; spoon(steel(),(-.95,-.45,.09),(0,0,.45),.95)
    sky([(0,'#4a382c'),(.5,'#8a7a66'),(1,'#a8b6c8')],.35); gd=plane(glow([(.36,'#46583a'),(.47,'#8f9f6c'),(.56,'#dccf9f'),(.66,'#f7ead0')],14,1.05,1),1,(0,14,5),(math.pi/2,0,0)); gd.scale=(24,14,1); [ball(mat(random.choice(('#fff4d6','#ffe3a8','#eef2c8')),1,emit=random.uniform(2,6)),random.uniform(.03,.07),(random.gauss(-1.2,4.2),13.6,random.uniform(2.2,8)),n=12) for _ in range(80)]; fr=mat('#3c2a1e',.6)
    for a in (-5.6,-1.9,1.8,5.5): box(fr,(.22,.2,9),(a,7.5,4.5))
    box(fr,(20,.5,.5),(0,7.5,.25)); box(fr,(20,.2,.2),(0,7.5,3.9)); card((-4,-3,3),(0,0,1.2),2.4,3.4,5,'#ffe9cf'); card((3.8,-1.5,1.4),(x,0,1.2),.6,4,4,'#ffffff'); cam(near((.2,-8.2,2.3),(x,0,1.3),.06),(.15,0,1.22),60,.26,(x,-.55,1.1)); area((-5,6.5,5),(0,0,0),3,700,'#ffe6bd'); view('AgX','AgX - Medium High Contrast',.4)
@scene
def photo_night(): # ten to five: the kettle on the charcoal stove, lamp on one side and the blue street on the other
    k=(0,0,1.0); kettle(mat('#b9bcc0',.28,metal=1,bump=.05,scale=3.5,detail=3),mat('#2a160c',.5),k,1,-.35); clay=mat('#6b3a24',.85,bump=.5,scale=6,c2='#3f2317')
    lathe([(0,.0),(.8,0),(.9,.1),(1.05,.7),(1.08,.84),(1.0,.86),(.9,.8),(.82,.6),(0,.58)],clay); ember=mat('#1a0d08',.9); t,b,o=parts(ember); e=ramp(t,noise(t,3.5,5,.6,w=(NOW or 0)*.55),[(.45,'#000000'),(.58,'#ff4a0a'),(.75,'#ffb040')]); t.links.new(e,b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=9
    for i in range(46): a=random.random()*6.28; r=.72*random.random()**.5; o=box(ember,(.24,.17,.15),(r*math.cos(a),r*math.sin(a),.66+random.random()*.14),(a,r*4,a*3),.03)
    for a in (.6,2.7,4.8): box(clay,(.16,.16,.2),(.9*math.cos(a),.9*math.sin(a),.92),(0,0,a),.03)
    sweep(mat('#1b1512',.5,bump=.3,scale=5,detail=10),5); world((.006,.01,.022),1); area((-4,.8,3.6),(0,0,1.5),.5,420,'#ff9a42'); area((4.2,2.2,2.8),(0,0,1.5),1.2,330,'#3f78ff',3); area((0,5,5),(0,0,2),1,160,'#5f8dff')
    steam((1.56,-.55,1.98),1.2,1.7,.34,seed=5,mouth=(.49,.51),wide=.045,curl=.9,pace=260)
    wn=glow([(.3,'#0a1428'),(.6,'#16294d')],3,.9,1); [box(wn,(.88,.05,1.45),(-4.7+i*.98,6.7,2.9+j*1.55),bev=0) for i in range(3) for j in range(2)]; e=.22*(2*(NOW or 0)*30/29-1)*(NOW is not None); cam((.2+e,-8.2,2.0),(.2+e,0,1.62),58,.6,(0,-.9,1.6)); bloom(.25,1.2)
@scene
def photo_macro(): # a drop falls into the coffee: hollow, crown, rings, and the jet that lets a small drop go
    f=26. if NOW is None else NOW*30; q=f-6.; n=520; L=4.6; g=np.linspace(-L/2,L/2,n); X,Y=np.meshgrid(g,g,indexing='ij'); r=np.hypot(X,Y); up=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1)); cof=mat('#3a1606',.03,ior=1.34,coat=.4); Z=r*0
    if q>0:
        D=.27*math.sin(math.pi*min(1,q/10))**.8 if q<10 else 0; w=.10+.20*float(up(0,6,q)); Z+=-D*np.exp(-(r/w)**4)+.42*D*np.exp(-((r-1.32*w)/(.30*w))**2); front=.12+.062*q
        Z+=.068*math.exp(-q/60)*np.cos(15.5*(r-.050*q)+.6)*up(front+.35,front-.25,r)*up(.05,.42,r)*np.exp(-.55*r)*float(up(1,6,q)); Z-=.10*float(up(8,12,q))*np.exp(-(r/.26)**2)
    mesh(np.stack([X,Y,Z],-1).reshape(-1,3).tolist(),[(i*n+j,i*n+n+j,i*n+n+j+1,i*n+j+1) for i in range(n-1) for j in range(n-1)],cof); d=mat('#4a1c08',.02,ior=1.34,coat=.4,glass=.55)
    if q<=0: ball(d,.085,(0,0,1.02-.94*((f+1.2)/7.2)**2),(1,1,1.06))
    if q>8:   # the jet
        k=float(up(8,15,q))*(1-.28*float(up(17,26,q))); R=.050+.032*float(up(13,16,q)); top=-.12+.578*k; c=top-R; neck=c-1.5*R
        foot=[(.30,-.12),(.20,-.088)]+[(w,z) for w,z in ((.125,-.12+.09*k),(.088,-.12+.17*k),(.066,-.12+.26*k),(.056,-.12+.34*k)) if z<neck-.02]; lathe(foot+[(.057,neck),(R*.86,c-.58*R),(R,c),(R*.86,c+.5*R),(R*.5,c+.866*R),(R*.2,c+.98*R),(0,top)],cof)
        if q>12: s=q-12; z=.365+.058*s-.0033*s*s; ball(d,.070*min(1,.55+s*.15),(.012*min(1,s/4),0,z),(1,1,1.1+.25*math.exp(-s/2)))
    for vx,vy,vz,rr in ((-.030,.008,.062,.020),(.034,-.004,.050,.013),(.016,.008,.071,.010),(-.018,-.010,.056,.008)):
        s=q-1.5; z=.06+vz*s-.0025*s*s
        if s>0 and z>-.02: ball(d,rr,(.16*(1 if vx>0 else -1)+vx*s*.55,vy*s,z),n=24)
    sky([(0,'#000000'),(.5,'#1a0c05'),(.62,'#7a3c14'),(.8,'#1a0c06'),(1,'#050302')],.9); card((0,5.2,1.9),(0,0,.3),5,2.4,9,'#ffbe74',.6,True); card((-3.0,1.8,1.6),(0,0,.3),.6,2.4,16,'#ffffff'); card((3.0,1.0,1.4),(0,0,.3),.5,2,8,'#8fb4ff'); cam((.0,-3.5,1.05),(.0,0,.31),92,2.2,(0,-.05,.3)); bloom(.15,1.2)
@scene
def photo_studio(): # the porcelain set on one loud colour
    sweep(mat('#e8502a',.6),5); w=WHITE(); kettle(w,None,(-1.35,.35,0),1.12,.35); cup(w,None,w,loc=(1.2,-.7,.07),rot=-.4)
    for i,(x,t) in enumerate(((0,0),(.03,.05),(.1,.12))): cup(w,None,None,loc=(2.55+x,.9,.02+i*.40),rot=.7+i*.9,tilt=(t,t*.6))
    world((1,.72,.6),.4); card((-4.5,-2.5,5),(0,0,.6),3.2,3.2,22,'#fff3e2'); card((4.4,.4,2.4),(0,0,.7),.6,4,8); cam((.0,-9.9,2.5),(.16,0,.95),54)
@scene
def photo_top(): # from above: granito table, leaf shadows
    plane(granito()); w=WHITE(); cup(w,COF(),w,loc=(0,0,.07),rot=-.6); spoon(steel(),(.2,-1.02,.26),(.10,-.12,.42),.85); tumbler(milky(),(3.15,1.25,0),r=.62,h=1.5,ice=3); ms=bean(ROAST())
    for x,y in ((-2.2,-1.1),(-2.45,-.85),(-1.95,-1.32),(-2.75,-1.3),(1.9,-1.55)): put(random.choice(ms),(x,y,.06),(.3,0,random.random()*6),1.15)
    sun((48,0,-42),5,'#ffe2b4',.9); d=BLIND(); [twig(d,(-6.6+i*.5,-.9+i*.6,3.2),(-4.6+i*.4,-1.5+i*.9,2.9),11,.8,i) for i in range(3)]; world((.6,.72,1),.5); cam((.25,-.01,9.4),(.25,0,0),58)
@scene
def photo_beans(): # roasted beans, a hand's width, very shallow
    ro=ROAST(); ms=bean(ro); lo=bean(ro[:1],10)[0]; obs=[put(lo,(random.uniform(-.9,.9),random.uniform(-.7,1.3),.12+i*.006),[random.random()*6.28 for _ in range(3)],random.uniform(.92,1.12)) for i in range(430)]
    g=box(mat('#1a0f08',.8),(4,4,.1),(0,.3,-.05),bev=0); walls=[box(BLIND(),d,p,bev=0) for d,p in (((.1,4,5),(-1.1,.3,2)),((.1,4,5),(1.1,.3,2)),((3,.1,5),(0,-.9,2)),((3,.1,5),(0,1.5,2)))]; drop_all(obs,[g]+walls,110)   # light beans fall, fine ones are shown
    for o in obs: o.data=random.choice(ms)
    for q in walls: bpy.data.objects.remove(q)
    world((.35,.28,.24),.6); top=max((o.location.copy() for o in obs if math.hypot(o.location.x-.1,o.location.y-.02)<.16),key=lambda p:p.z); h=top+Vector((0,0,.075)); put(ms[1],h,(.42,-.16,.55),1.12)
    card(h+Vector((-1.4,1.9,1.3)),h,2.0,1.0,26,'#ffd9a6'); card(h+Vector((1.6,-.5,1.0)),h,.5,1.6,10,'#dfe9ff'); cam(h+Vector((.05,-1.75,1.25)),h+Vector((-.13,.06,-.02)),78,2.6,h)
@scene
def photo_shelf(): # cups on a shelf, hard sun from the side
    plane(mat('#d8c7a8',.9,bump=.35,scale=2.6,detail=11,c2='#cdb994',cscale=.7),30,(0,.9,0),(math.pi/2,0,0)); wd=wood('#6f452a','#3f2415',.5); box(wd,(12,1.7,.13),(0,.05,-.065),bev=.015); box(wd,(12,1.7,.13),(0,.05,3.0),bev=.015); w=WHITE(); r=mat('#c9431f',.18,coat=.5); b=mat('#2f5d62',.18,coat=.5)
    for x,k,c in ((-2.35,4,w),(-.55,5,w),(1.3,3,b)):
        for i in range(k): q=random.uniform(-.03,.03); cup(c if i or c is not w else w,None,None,loc=(x+q,q*2,.0+i*.40),s=.82,rot=random.uniform(-.6,.9),tilt=(q,q))
    cup(r,None,None,loc=(3.1,-.1,0),s=.82,rot=.35); sun((56,0,-54),6,'#ffdda8',.5); world((.55,.68,1),.45); d=BLIND(); [box(d,(.1,.1,8),(-7,-5+i*1.5,3),bev=0) for i in range(4)]; view('AgX','AgX - Medium High Contrast',.35); cam((-.9,-7.8,1.5),(.35,0,1.05),54,4,(0,-.6,1))
@scene
def photo_steam(): # steam lit from behind
    plane(wood('#5a3a24','#2e1b10',.35,row=40)); cup(WHITE(),COF(),WHITE(),loc=(-.9,0,.07),rot=.2); world((.003,.003,.004),1); area((.6,4.6,3.6),(-.6,0,1.4),.8,900,'#ffd6a0'); area((-4,2.6,2.6),(-.9,0,1),.6,120,'#ffffff'); card((3.5,-3,2.4),(-.9,0,.6),1.5,2.5,.5,'#9fb8ff')
    steam((-.9,.1,.78),1.6,3.0,.085,'#fff6ea',seed=4,wide=.022,curl=1,layers=3,mouth=MOUTH)
    cam((.1,-7.2,1.9),(.1,0,1.35),60,2.4,(-.9,-.6,.8)); bloom(.12,1.5)
@scene
def photo_pavement(): # low stools and a glass table on the pavement, first sun along the wall
    t_=mat('#8f877b',.85,bump=.35,scale=6,detail=10,c2='#6d665c',cscale=1.2); t,b,o=parts(t_); br=node(t,'TexBrick',{'Vector':node(t,'TexCoord').outputs['Object'],'Scale':1.1,'Mortar Size':.012,'Brick Width':.8,'Row Height':.8},offset=0); t.links.new(node(t,'Bump',{'Strength':.8,'Distance':.03,'Height':calc(t,'SUBTRACT',noise(t,14,8),calc(t,'MULTIPLY',br.outputs[1],1.5))}).outputs[0],b.inputs['Normal']); plane(t_,60)
    wall=mat('#d3a24a',.95,bump=.4,scale=2.2,detail=12,c2='#b98a3e',cscale=.5); box(wall,(30,.3,9),(0,4.2,4.5),bev=0); box(mat('#6a6258',.9,bump=.4,scale=5),(30,.36,.7),(0,4.16,.35),bev=.02); gr=mat('#2f5a4a',.6,bump=.2,scale=8,stretch=(1,1,6))
    for x in (-3.3,-1.75): box(gr,(1.5,.12,4.3),(x,4.0,2.5),bev=.03); [box(gr,(1.2,.1,.09),(x,3.93,.8+i*.17),(.5,0,0),.01) for i in range(21)]; [box(gr,(.17,.12,4.3),(x+q,3.9,2.5),bev=.02) for q in (-.665,.665)]
    stool(mat('#b8271d',.38,coat=.15),(-1.35,-.35,0),1.0,.35); stool(mat('#1f5f9a',.38,coat=.15),(1.95,.75,0),1.0,-.5); stool(mat('#b8271d',.38,coat=.15),(3.5,2.3,0),1.0,.2)
    al=steel('#c9ccd0',.35); [tube([(.35+x*.62,.1+y*.45,0),(.35+x*.55,.1+y*.40,1.25)],.03,al) for x in (-1,1) for y in (-1,1)]; box(al,(1.5,1.1,.05),(.35,.1,1.27),bev=.02); tumbler(milky(.8),(.15,-.05,1.3),r=.2,h=.55,level=.40,ice=3); tumbler(mat('#b5772a',.05,glass=.8,ior=1.34),(.72,.25,1.3),r=.17,h=.38,level=.28)
    sun((70,0,-58),5.5,'#ffc98a',.6); world((.5,.64,.95),.5); d=BLIND(); [twig(d,(-9,-1.5+i*.9,4.6),(-7.4,.2+i*.9,3.4+i*.2),10,1.2,i) for i in range(3)]; cam((-.9,-6.2,1.5),(.45,0,1.02),42,2.8,(.2,-.2,1.5))
@scene
def photo_street(): # ten to six, rain has stopped, one window is lit
    road=mat('#16181c',.5); t,b,o=parts(road); pu=node(t,'ValToRGB',{0:noise(t,.35,5,.6)}); pu.color_ramp.elements[0].position=.44; pu.color_ramp.elements[1].position=.60; pu=pu.outputs[0]; t.links.new(calc(t,'MULTIPLY_ADD',pu,.24,.03),b.inputs['Roughness']); t.links.new(node(t,'Bump',{'Strength':calc(t,'MULTIPLY_ADD',pu,.55,.03),'Distance':.03,'Height':noise(t,16,8,.7)}).outputs[0],b.inputs['Normal']); plane(road,80)
    pl=mat('#5b6068',.9,bump=.5,scale=1.4,detail=12,c2='#474b53',cscale=.5); dk=mat('#20272b',.6); wd=mat('#3a2214',.5,bump=.2,scale=5,stretch=(1,1,.2)); box(mat('#4a4d52',.6,bump=.4,scale=3),(40,2.0,.22),(0,5.2,.11),bev=.04); Y=6.3
    for d,x,z in (((6.2,.4,9),-6.5,4.5),((9,.4,9),7.9,4.5),((7.4,.4,5.6),0,6.55)): box(pl,d,(x,Y,z),bev=0)
    box(mat('#e2c49a',.9),(6.9,.1,3.8),(0,9.4,1.9),bev=0); box(mat('#7a5232',.7),(6.9,3.2,.05),(0,7.9,.24),bev=0); box(mat('#e6c69a',.9),(6.9,3.2,.05),(0,7.9,3.72),bev=0); [box(mat('#e2c49a',.9),(.1,3.2,3.8),(x,7.9,1.9),bev=0) for x in (-3.4,3.4)]
    for z in (1.9,2.6): box(wd,(4.6,.35,.06),(.9,9.15,z)); [cup(random.choice([WHITE(),mat('#c9431f',.3)]),None,None,loc=(-1.1+i*.42,9.1,z+.03),s=.17,rot=random.random()) for i in range(11)]
    box(wd,(3.6,.7,1.1),(1.1,8.1,.78)); phin(steel(),(.3,8.0,1.34),.2); kettle(steel(),wd,(1.5,8.1,1.34),.28); [tumbler(None,(2.1+i*.2,8.0,1.34),r=.08,h=.24) for i in range(3)]
    for x in (-.9,.9,2.3): tube([(x,7.3,3.7),(x,7.3,2.95)],.012,dk); lathe([(.05,.18),(.26,0),(.25,0),(.04,.17)],mat('#a8341c',.4),loc=(x,7.3,2.82)); ball(mat('#ffc477',.4,emit=40),.07,(x,7.3,2.84)); area((x,7.3,2.78),(x,7.3,0),.3,80,'#ffc888')
    for x in (-3.05,-1.35,1.2,3.05): box(wd,(.1,.14,3.0),(x,Y,1.72),bev=.01)
    for z in (.35,3.2): box(wd,(6.2,.14,.14),(0,Y,z),bev=.01)
    box(wd,(4.3,.12,.5),(.85,Y,.55),bev=.01); text('Mai',mat('#ffe6c0',.4,emit=4),face=BOLD,size=.62,ext=.02,bev=.005,loc=(.75,Y-.34,3.95)); aw=mat('#7d2a1c',.8); mesh([(-3.4,Y-.2,3.62),(3.4,Y-.2,3.62),(3.4,Y-1.35,3.2),(-3.4,Y-1.35,3.2)],[(0,1,2,3)],aw); box(aw,(6.8,.03,.18),(0,Y-1.35,3.12),bev=0)
    for x in (-7.6,-5.4,6.0,8.4): box(mat('#2c3a3d',.5,bump=.2,scale=6,stretch=(1,1,6)),(1.5,.2,3.0),(x,Y-.2,1.75)); box(mat('#0d1318',.15),(1.1,.1,1.3),(x,Y-.2,5.4),bev=0)
    for x,c in ((-2.5,'#a5241b'),(-1.75,'#1f5f9a')): stool(mat(c,.4),(x,4.9,.22),.5,x)
    for x in (3.9,4.5): lathe([(0,0),(.2,0),(.27,.45),(.24,.45),(0,.4)],mat('#6b3a24',.8),loc=(x,5.6,.22)); [twig(mat('#1f3a22',.6),(x,5.6,.6),(x+.5*math.cos(a),5.6+.4*math.sin(a),1.5+.3*math.sin(a*3)),7,.34,int(a*9)) for a in (0,1.2,2.4,3.6,4.9)]
    for z in (6.6,6.9,7.3): tube([(-14,4.4,z+.5),(-4,4.6,z-.1),(6,4.5,z),(15,4.4,z+.6)],.02,dk)
    sky([(0,'#0a0f18'),(.5,'#4a5f8a'),(.58,'#3f5f9a'),(1,'#1a3060')],1.6); area((-9,-6,9),(0,5,2),5,900,'#7f9fe0'); tube([(-5.2,4.6,0),(-5.2,4.6,5.2),(-4.9,4.5,5.7),(-4.2,4.3,5.8)],.05,dk); ball(mat('#ffcf8a',.4,emit=30),.13,(-4.1,4.3,5.7),(1.6,1,.6)); area((-4.1,4.25,5.6),(-4.1,3.5,0),.3,260,'#ffbe74'); cam((-3.6,-6.6,1.05),(-.5,5,1.72),33,2.8,(0,6,1.8)); bloom(.35,1.0,.7)
def cut(top):
    bpy.context.scene.render.film_transparent=True; cup(WHITE(),COF(),WHITE(),loc=(0,0,.07),rot=.2 if not top else -.6); world((.8,.85,.95),.45); card((-4.5,-3,5),(0,0,.5),3,3,15,'#fff2dd'); card((4,1,3),(0,0,.5),1,4,5); cam((0,-.01,9) if top else (0,-6,2.6),(0,0,0 if top else .42),60 if top else 70)
@scene
def cut_cup(): cut(False)
@scene
def cut_top(): cut(True)

# ---------- looks ----------
@scene
def chrome(): # 146: low and wide along the word, the M larger than the frame
    plane(mat('#6f7a90',.14,bump=.03,scale=.6),300); sky([(0,'#15171d'),(.49,'#3a4254'),(.505,'#f3e3d4'),(.56,'#c6d6f0'),(.72,'#5c78ad'),(1,'#16203c')],.9); stand(puff('MAI',mat('#f4f6fa',.02,metal=1),size=2.2,sp=1.12,fat=1.25,edge=3,h=.008))
    card((-5,-3,3.6),(0,0,1),4,4,9,'#ffb98a'); card((5,-3.5,2.4),(0,0,1),1.4,6,10,'#8fbcff'); card((0,-1,6),(0,0,1),7,1.2,6); card((0,4.5,3.5),(0,0,1),8,1,8,'#ffe0c8'); [card((x,y,1.05),(0,0,1.05),w,1.3,0) for x,y,w in ((0,-9,24),(-10,0,18))]
    cam((-2.1,-1.75,.34),(-.40,0,.76),23); bloom(.12,1.5)
@scene
def inflated(): # 147: number balloons under the ceiling, seen from below
    sky([(0,'#e9a3b6'),(.5,'#f7c3cf'),(1,'#ffdfe4')],.75); plane(mat('#f2b3c3',.7),30,(0,3.4,0),(math.pi/2,0,0)); m=mat('#e01d48',.13,metal=.92); rb=mat('#f7d7de',.4)
    for w,x,y,z,t,f,size in (('6',-2.2,.25,.12,.10,.05,2.9),('0',.95,-.2,.40,-.10,.06,2.9),('0',2.75,.3,.0,.14,.06,2.9),('•',-.55,0,.72,0,0,3.6),('•',-.66,.1,-.45,0,0,3.6)):
        o=foil(w,m,BOLD if w!='•' else ROUND,size=size,fat=f,d=.045 if size<3 else .05,loc=(x,y,z),rot=(math.pi/2-.08,t,y)); bpy.context.view_layer.update(); p=min((o.matrix_world@v.co for v in o.data.vertices),key=lambda p:p.z)
        rod([(p.x+.10*(math.sin(k*.35+x)-math.sin(x)),p.y+.02,p.z+.03-k*.16) for k in range(26)],.011,rb)   # each on its ribbon
    room(8,.4,.8,'#fff2ea','#ffdbe6',size=1.3,at=(0,0,0)); cam((-.3,-7.2,-1.5),(.25,0,.05),41)
@scene
def ice(): # 148: near, long lens, light from behind
    R=random.Random(5); plane(mat('#0d2230',.07,bump=.25,scale=1.3)); m=glass('#eef9ff',.03,1.31,bump=.30,scale=2.2,detail=8); text('MAI',m,size=2.3,ext=.24,bev=.06,res=6,loc=(0,0,.84),sp=1.06)
    fro=mat('#ffffff',.22,bump=.5,scale=9,glass=1,ior=1.12); air=mat('#ffffff',0,glass=1,ior=.763)
    xs,ys,D=outline('MAI',BLACK,2.3,1.06,.1,.04); q=np.argwhere(D<-.13); spots=[(xs[i],ys[j]+.84) for i,j in q[np.random.default_rng(2).choice(len(q),26,False)]]
    for x,z in spots:
        n=9; rr=R.uniform(.08,.19); p=[(rr*R.uniform(.6,1.1)*math.cos(a*6.283/n),rr*R.uniform(.6,1.1)*math.sin(a*6.283/n),R.uniform(-.03,.03)) for a in range(n)]; o=mesh(p+[(0,0,.03)],[(i,(i+1)%n,n) for i in range(n)],fro,(x,R.uniform(-.1,.1),z)); o.rotation_euler=(R.random()*3,R.random()*3,0)
    for _ in range(260): i,j=q[R.randrange(len(q))]; x,z=xs[i],ys[j]+.84; u=R.choice((.006,.008,.012,.02,.028)); ball(air,u,(x+R.uniform(-.02,.02),R.uniform(-.2,.2),z),(1,1,R.choice((1,1,2.2))),16)
    for i in range(90):
        x=R.uniform(-4,4); y=R.uniform(-2.2,1.6); r=R.choice((.03,.05,.08,.14)); o=box(glass('#eef9ff',.04,1.31,bump=.3,scale=5),(r*R.uniform(.6,1.8),r*R.uniform(.5,1.2),r*R.uniform(.5,1)),(x,y,r*.4),(R.random(),R.random(),R.random()*3),r*.08)
    sky([(0,'#03080d'),(.5,'#0c2a3d'),(.6,'#2a6f94'),(1,'#06131c')],.6); card((.9,7,1.5),(0,0,1.2),13,6.5,3.6,'#9fd8ff',1.,True); card((3.8,2.0,3),(0,0,.9),1.2,3,14,'#ffffff'); card((-4.5,-2,2.4),(0,0,.9),.7,3,7,'#dff3ff')
    cam((-3.0,-7.6,.9),(-.12,0,.80),66,1.2,(-.9,-.3,.9)); bloom(.15,1.3)
@scene
def neon(): # 149: from under the sign, along the wall
    R=random.Random(4); plane(mat('#2a211f',.95,bump=.5,scale=14),30,(0,.47,0),(math.pi/2,0,0)); br=[mat(c,.85,bump=.5,scale=7,detail=10,c2=d,cscale=3) for c,d in (('#4a2a22','#33201b'),('#57332a','#3b241e'),('#3a2521','#4a302a'))]
    for r in range(-9,13):
        for c in range(-8,11): box(R.choice(br),(.93,.16,.285),(c*1.0+(r%2)*.5,.4+R.uniform(-.012,.012),r*.34),(0,R.uniform(-.008,.008),R.uniform(-.008,.008)),.022)
    def tubes(c,hot,k):
        m=mat(c,.2); t,b,o=parts(m); e=ramp(t,node(t,'LayerWeight',{0:.35}).outputs[1],[(.0,hot),(.55,c)]); t.links.new(node(t,'Emission',{0:e,1:k}).outputs[0],o.inputs[0]); return m
    p,y=tubes('#ff1238','#ff8d9e',6.),tubes('#ff8a12','#ffe2a0',4.6); dk,st=mat('#0c0c0e',.5),steel(rough=.3)
    for pts in ([(-1.95,0),(-1.95,1.5),(-1.3,.55),(-.65,1.5),(-.65,0)],[(-.25,0),(.38,1.55),(1.0,0)],[(1.5,0),(1.5,1.5)]):
        q=[(x,0,z+.95) for x,z in pts]; rod(bend(q,.13),.042,p)
        for e in (q[0],q[-1]): tube([e,(e[0],.05,e[2]-.07),(e[0],.35,e[2]-.10)],.043,dk)
        for i in (0,-1): x,_,z=q[i]; z+=.45 if (i==0 or len(pts)>2) else -.35; rod([(x,.4,z),(x,.03,z)],.016,st); rod([(x-.07,.0,z),(x+.07,.0,z)],.014,st)
    rod(bend([(.02,0,1.45),(.72,0,1.45)],.1),.042,p)
    rod(bend([(-.75,0,.35),(-.72,0,-.52),(.62,0,-.52),(.65,0,.35),(-.68,0,.35)],.42)[:19]+bend([(.63,0,0),(.65,0,.35),(-.72,0,.35)],.08),.036,y); rod(bend([(.67,0,.24),(1.05,0,.24),(1.0,0,-.16),(.62,0,-.2)],.14),.036,y)
    box(dk,(.9,.2,.34),(2.45,.25,-.35),bev=.03); tube([(2.3,.2,-.2),(2.0,.12,.35),(1.6,.3,.75)],.02,dk); tube([(2.7,.2,-.5),(3.2,.25,-1.2),(3.0,.3,-3)],.022,dk); world((.012,.014,.03),.6); area((-6,-4,5),(0,0,1),3,160,'#6a86ff')
    cam((-3.2,-4.3,-.45),(-.42,0,1.0),29,4,(-.6,0,1)); bloom(.5,1.,.7)
@scene
def emboss(): # 150: near, flat along the sheet
    h=.011; X=np.arange(-4.2,4.2,h); Y=np.arange(-3,3,h); Z=np.zeros((len(X),len(Y)))
    for w,f,size,sp,x,y,hi in (('MAI',BLACK,2.5,1.03,0,.25,.05),('CÀ PHÊ SÁNG  6:00',BOLD,.30,1.2,.36,-1.12,.02)):
        xs,ys,D=outline(w,f,size,sp,.2,h); i=int((xs[0]+x-X[0])/h); j=int((ys[0]+y-Y[0])/h); e=.055 if size>1 else .02; q=np.clip(.5-D/e*.5,0,1); Z[i:i+len(xs),j:j+len(ys)]+=hi*q*q*(3-2*q)
    a,b=np.meshgrid(X,Y,indexing='ij'); Z+=.012*np.sin(a*.9+b*.5)+.008*np.sin(b*1.7-a*.4); n=len(Y); I=np.arange(len(X)*n).reshape(len(X),n); q=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4)
    view('Standard',exposure=.25); p=mat('#f4f0e8',.95,bump=.10,scale=48,detail=12,spec=.2); mesh(np.stack([a,b,Z],-1).reshape(-1,3).tolist(),q.tolist(),p); world((.86,.92,1),.42); card((-5.5,3.6,1.5),(0,0,0),2.2,1.3,120,'#fff1dc',.9); cam((1.15,-4.5,2.9),(.12,-.14,.0),55,1.6,(-.2,-.5,.05))
@scene
def concrete(): # 151: letters as houses, seen by somebody on the square
    def cast(c,c2):
        m=mat(c,.93,c2=c2,cscale=1.1,spread=.3,detail=12,stretch=(1,1,.35)); t,b,o=parts(m); x=node(t,'SeparateXYZ',{0:node(t,'TexCoord').outputs['Object']}).outputs; seam=calc(t,'SMOOTH_MIN',calc(t,'PINGPONG',x[1],.17),.012,.01); pore=node(t,'TexVoronoi',{'Vector':node(t,'TexCoord').outputs['Object'],'Scale':9.}).outputs[0]
        H=calc(t,'ADD',calc(t,'ADD',calc(t,'MULTIPLY',seam,14.),calc(t,'MULTIPLY',noise(t,7,12,.65),.45)),calc(t,'MULTIPLY',calc(t,'LESS_THAN',pore,.11),-.35)); t.links.new(node(t,'Bump',{'Strength':.75,'Distance':.035,'Height':H}).outputs[0],b.inputs['Normal']); return m
    c=cast('#a8a298','#857f76'); [stand(text(w,c,size=5.2,ext=1.0,bev=.03,loc=(x,y,0)),-.02) for w,x,y in (('M',-3.2,0),('A',1.0,.7),('I',3.95,1.2))]
    plane(mat('#b3aca0',.9,bump=.35,scale=2.5,detail=12,c2='#9a9388',cscale=.35),200); stool(mat('#c5281c',.4),(-1.0,-2.75,0),.36,.3); stool(mat('#1f5f9a',.4),(-.25,-3.05,0),.36,1); al=steel(rough=.35); box(al,(.42,.42,.02),(-.6,-2.4,.44)); [rod([(-.6+a*.17,-2.4+b*.17,0),(-.6+a*.17,-2.4+b*.17,.44)],.012,al) for a in (-1,1) for b in (-1,1)]; tumbler(milky(.2),(-.62,-2.42,.455),r=.05,h=.15,level=.1)
    sky([(0,'#9a9388'),(.5,'#e9dcc4'),(.56,'#b9cfe2'),(.75,'#6f9cc8'),(1,'#3a6ea8')],.8); sun((75,0,81),7.5,'#ffcf96',.6); cam((-2.9,-8.6,2.1),(-.85,0,1.55),24)
@scene
def toyblocks(): # 152: a tower that only just stands
    sweep(mat('#efe4cf',.75),6); sky([(0,'#d8c9b0'),(.5,'#fff6e6'),(1,'#cfe0f2')],.55); sun((50,0,-48),3.4,'#ffedd0',3); card((5,-3,4),(0,0,1.5),3,3,1.5,'#dfeaff')
    def paint(c,d): return mat(c,.5,bump=.22,scale=1.6,detail=10,stretch=(1,1,9),c2=d,cscale=1.2,spread=.35,coat=.12)
    r,y,b,g=paint('#d23c27','#dd5038'),paint('#eda827','#f4b940'),paint('#27628f','#33729f'),paint('#35805a','#43906a'); cr=mat('#fbf1de',.6); raw=mat('#d9b27c',.6,bump=.2,scale=1.6,detail=9,stretch=(1,1,9),c2='#c79a60')
    def block(m,ch,x,z,turn,tip): o=box(m,(1.2,1.2,1.2),(0,0,0),bev=.06); q=text(ch,cr,size=1.0,ext=.004,bev=.004,loc=(0,-.602,0)); return group([o,q],(x,0,z),1,(0,tip,turn))
    block(b,'M',1.75,.60,.10,0); block(y,'A',1.93,1.80,-.16,0); block(r,'I',1.66,3.0,.2,0); lathe([(0,0),(.52,0),(.56,.04),(.56,.22),(.52,.26),(0,.26)],g,loc=(1.60,0,3.6),soft=0); ball(y,.27,(1.74,0,4.13))
    box(raw,(3.3,.5,.16),(-1.55,.3,.68),(0,-.20,.06),.03); lathe([(0,0),(.32,0),(.34,.03),(.34,.68),(.32,.70),(0,.70)],r,loc=(-1.4,.3,-.08),soft=0,n=96); lathe([(0,0),(.56,0),(.58,.03),(.03,1.12),(0,1.14)],g,loc=(-2.85,.3,.43),soft=0).rotation_euler=(0,-.20,0); o=lathe([(.24,0),(.56,0),(.6,.04),(.6,.24),(.56,.28),(.24,.28),(.22,.14),(.24,0)],b,loc=(-.25,-1.2,.6),soft=0); o.rotation_euler=(1.35,0,.5); block(g,'6',-3.9,.6,.5,0)
    cam((-.4,-15.5,2.4),(-.35,0,2.22),68,5.6,(1.8,-.6,2))
@scene
def iridescent(): # 153: one form, near, with drops of the same skin
    m=mat('#fff4fb',.10,coat=1,film=430,filmior=1.9,spec=1.); t,b,o=parts(m); f=node(t,'LayerWeight',{0:.45}).outputs[1]; k=calc(t,'ADD',f,calc(t,'MULTIPLY',calc(t,'SUBTRACT',noise(t,.9,2),.5),.55)); t.links.new(ramp(t,k,[(.0,'#ffe9f2'),(.22,'#ffc9e4'),(.42,'#cfc2ff'),(.62,'#a5dcff'),(.85,'#dcfff0')]),b.inputs['Base Color'])
    sweep(mat('#1a0f38',.35),6); puff('6h',m,size=3.3,sp=1.02,fat=1.3,h=.014,loc=(.1,0,1.45),rot=(math.pi/2,-.10,-.28))
    for x,y,z,r in ((-1.72,-.9,2.15,.21),(-1.85,-.3,.72,.12),(1.72,-1.0,.62,.27),(1.72,-.5,2.35,.10),(-1.3,-1.4,.42,.06),(-.05,-1.0,2.52,.065)): ball(m,r,(x,y,z),n=96)
    sky([(0,'#0a0618'),(.5,'#1c1142'),(1,'#0c0722')],.8); card((-4.5,-3,4),(0,0,1.4),3.4,3.4,11,'#a8dcff'); card((4.6,-2.6,2.6),(0,0,1.4),2,4,10,'#ffa8d8'); card((0,3.5,5),(0,0,1.4),6,1.6,9,'#ffe2a0'); card((0,-5,-1),(0,0,1.4),5,1.5,4,'#c9bcff'); cam((.5,-7.4,1.05),(.02,0,1.45),62,3.2,(0,-.5,1.4)); bloom(.12,1.2)
@scene
def fur(): # 154: long hair, near enough to touch
    sweep(mat('#ffab3d',.75),5); sky([(0,'#ff9d3a'),(.5,'#ffd9a0'),(1,'#ffe9cc')],.5); o=puff('MAI',None,size=2.3,sp=1.15,fat=1.1,h=.016,loc=(0,0,1.05)); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=me
    hair=bpy.data.materials.new('hair'); hair.use_nodes=True; t=hair.node_tree; t.nodes.clear(); out=t.nodes.new('ShaderNodeOutputMaterial'); n=t.nodes.new('ShaderNodeBsdfHairPrincipled'); n.parametrization='COLOR'; n.inputs['Color'].default_value=(*hexc('#f2468f'),1); n.inputs['Roughness'].default_value=.28; n.inputs['Radial Roughness'].default_value=.45; t.links.new(n.outputs[0],out.inputs[0]); me.materials.clear(); me.materials.append(mat('#c81e6a',.8)); me.materials.append(hair)
    p=mod(o,'PARTICLE_SYSTEM').particle_system.settings; p.type='HAIR'; p.count=15000; p.hair_step=8; p.render_step=6; p.display_step=6; p.material=2; p.use_advanced_hair=True; p.hair_length=.50; p.normal_factor=.034; p.object_align_factor=(.014,-.030,0); p.factor_random=.007; p.brownian_factor=.012
    p.child_type='INTERPOLATED'; p.rendered_child_count=14; p.clump_factor=.45; p.clump_shape=-.2; p.roughness_1=.012; p.roughness_endpoint=.03; p.roughness_2=.03; p.kink='CURL'; p.kink_amplitude=.008; p.kink_frequency=2; p.root_radius=.6; p.tip_radius=.05; p.radius_scale=.008
    card((-4,-3.4,5),(0,0,1),3,3,26,'#fff0dc'); card((3.5,3,3.6),(0,0,1),2,3,30,'#ffd0b0'); card((5,-2,1),(0,0,1),1.2,4,5,'#ffc4e6'); cam((-1.7,-4.6,2.0),(-.22,0,1.0),40,2.2,(-.7,-.5,1.1))
@scene
def lightdark(): # 56: one light behind a wall, the word is the hole
    dk=mat('#0c0c0e',.8,bump=.2,scale=6); o=box(dk,(40,.16,14),(0,0,6.9),bev=0); t=text('MAI',dk,size=3.0,ext=.6,bev=0,loc=(0,0,2.25),sp=1.1); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); k=add(bpy.data.objects.new('k',me)); k.matrix_world=t.matrix_world; bpy.data.objects.remove(t); k.hide_render=True; mod(o,'BOOLEAN',operation='DIFFERENCE',object=k,solver='EXACT')
    plane(mat('#17130f',.32,bump=.25,scale=3,detail=9)); haze(.045,26,(0,-4,6),forward=.55); l=bpy.data.lights.new('s','SPOT'); l.energy=60000; l.spot_size=1.1; l.shadow_soft_size=.10; l.color=hexc('#ffb56a'); aim(bpy.data.objects.new('s',l),(1.3,9.5,6.4),(0,0,2.0)); stool(mat('#2a0d0a',.45),(-2.0,-3.2,0),.8,.4); cup(WHITE(),None,None,loc=(-2.0,-3.2,.80),s=.26,rot=2.4); world((.002,.003,.006),1); cam((-3.5,-8.6,1.25),(-.3,0,1.70),33); bloom(.3,1.0,.7)
@scene
def deepglass(): # 158: between the panes, on the way through
    def pane(c): m=mat(); t,b,o=parts(m); t.links.new(node(t,'MixShader',{0:calc(t,'MULTIPLY',node(t,'Fresnel',{0:1.35}).outputs[0],calc(t,'SUBTRACT',1,node(t,'LightPath').outputs['Is Shadow Ray'])),1:node(t,'BsdfTransparent',{0:(*hexc(c),1)}).outputs[0],2:node(t,'BsdfAnisotropic',{0:(1,1,1,1),1:.02}).outputs[0]}).outputs[0],o.inputs[0]); return m
    sweep(mat('#f6f2ea',.6),9); sky([(0,'#e9e4da'),(.5,'#ffffff'),(1,'#dfe9f6')],.75); sun((48,0,-66),3.6,'#fff2dc',.8)
    for c,x,y,w,z in (('#ff7a4a',-2.7,-2.3,2.2,3.4),('#ffd24a',-1.1,-.6,2.5,2.9),('#3cc7b4',.9,.7,2.6,3.3),('#86a8ff',2.35,-.9,2.3,2.7),('#ff8ab8',6.6,2.2,2.5,3.6),('#ffd24a',-3.5,2.9,2.4,3.0)): box(pane(c),(w,.035,z),(x,y,z/2),(0,0,-.42),.008)
    d=Vector((math.cos(-.42),math.sin(-.42),0)); text('Mai',mat('#16171c',.4),face=BOLD,size=1.05,ext=.006,bev=0,loc=Vector((2.35,-.9,1.55))+Vector((d.y,-d.x,0))*.05,rot=(math.pi/2,0,-.42)); cam((-.7,-6.9,1.5),(.25,0,1.42),28,4,(2.1,-1,1.5))
@scene
def lowpoly(): # 157: wide morning valley with the house and the cup
    view('Standard'); R=random.Random(3); flat=lambda c,**k:mat(c,1,spec=0,**k); sky([(0,'#f6b184'),(.5,'#ffd9a0'),(.58,'#f9b9a0'),(.72,'#9fb6dc'),(1,'#5f86c4')],.85); sun((74,0,142),3.4,'#ffd09a',.5)
    n=46; H=lambda x,y:.35*math.sin(x*.55+1)*math.cos(y*.42)+.05*max(0,y)**1.15+.22*max(0,abs(x-.4)-2.2)*(1-math.exp(-max(0,y+2)*.35)); v=[]
    for j in range(n):
        for i in range(n): x=(i/(n-1)-.5)*34+R.uniform(-.2,.2); y=-8+j/(n-1)*30+R.uniform(-.2,.2); v.append((x,y,H(x,y)+R.uniform(-.07,.07)))
    g=mesh(v,[t for j in range(n-1) for i in range(n-1) for a in (j*n+i,) for t in ((a,a+1,a+n+1),(a,a+n+1,a+n))],None,soft=False); [g.data.materials.append(flat(c)) for c in ('#7fa84a','#6f9a45','#92b356')]
    for p in g.data.polygons: p.material_index=R.randrange(3)
    def lp(p,n,m,loc,s=1,turn=0): o=lathe(p,m,n=n,loc=loc,s=s,soft=0); o.data.shade_flat(); o.rotation_euler[2]=turn; return o
    for i in range(15): x=-17+i*2.5+R.uniform(-.8,.8); y=19+R.uniform(0,5); k=R.uniform(1.7,3.3); q=R.random()*6; lp([(1.9,0),(1.15,1.05),(.42,2.0)],6,flat(R.choice(['#7f8fb8','#8d9cc2','#7484ae'])),(x,y,.5),k,q); lp([(.42,2.0),(0,2.55)],6,flat('#fff1e4'),(x,y,.5),k,q)
    for i in range(64):
        x=R.uniform(-12,12); y=R.uniform(-1.5,16)
        if abs(x-.5)<2.6+y*.06: continue
        k=R.uniform(.55,1.05); z=H(x,y); lp([(.11,0),(.11,.5)],5,flat('#6e4a30'),(x,y,z-.1),k); c=flat(R.choice(['#3f7a45','#4d8a4b','#356b40'])); [lp([(.62-a*.15,.4+a*.45),(0,1.2+a*.5)],6,c,(x,y,z-.1),k,a+x) for a in range(3)]
    w=flat('#fff3df'); z=H(-.9,-1.3); lp([(.38,0),(.66,.28),(.84,1.0),(.74,1.0),(.56,.34),(0,.25)],9,w,(-.9,-1.3,z),1.25,.2); lp([(0,.84),(.76,.84)],9,flat('#4a2717'),(-.9,-1.3,z),1.25,.2); o=rod([(-.15,0,1.07),(.35,0,1.12),(.45,0,.62),(-.1,0,.42)],.09,w,(-.1,-1.3,z)); o.data.bevel_resolution=0; o.data.splines[0].use_smooth=False
    for x,q,r in ((0,1.75,.16),(.16,2.1,.21),(-.02,2.55,.27)): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=(-.9+x,-1.3,z+q)); add(bpy.context.object,w)
    hx,hy=2.3,3.4; hz=H(hx,hy)-.1; box(flat('#f4e2c6'),(1.7,1.3,1.2),(hx,hy,hz+.6),(0,0,-.3),0); q=mesh([(-1,-.85,0),(1,-.85,0),(1,.85,0),(-1,.85,0),(-1,0,.8),(1,0,.8)],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(0,3,2,1)],flat('#c9452e'),(hx,hy,hz+1.15),False); q.rotation_euler[2]=-.3; c,s=math.cos(-.3),math.sin(-.3); e=flat('#ffcf6a',emit=1.2)
    for a,w2,h2,z in ((-.38,.4,.4,.72),(.36,.36,.78,.42)): box(e,(w2,.03,h2),(hx+a*c+.66*s,hy+a*s-.66*c,hz+z),(0,0,-.3),0)
    ball(mat('#fff2c4',1,emit=1.6),2.3,(-7.5,30,8.6),n=12).data.shade_flat(); cam((-.35,-7.2,1.75),(.35,2.2,1.55),27)
@scene
def wire(): # 160: in the air only a tangle, its shadow is the cup
    plane(mat('#ead2bd',.92,bump=.12,scale=3,detail=10),40,(0,0,0),(math.pi/2,0,0)); L=Vector((.62,.60,-.42)).normalized(); cup2=[(-3.4,-.98),(-1.5,-.98),(.30,-.98),(.80,-.70),(1.05,-.2),(1.80,-.28),(1.80,.42),(1.17,.35),(1.25,.65),(-1.35,.65),(-1.28,0),(-.95,-.70),(-.45,-.98),(1.5,-.98),(3.4,-.98)]
    def cast(path,a,b,seed,r,m): # every point slides toward the lamp by its own amount; the shadow does not change
        q=np.array(path); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; u/=u[-1]; rod([tuple(Vector((p[0],0,p[2]+1.25))-L*(a+b*(.5+.5*math.sin(seed+u[i]*6+.8*math.sin(u[i]*9))))) for i,p in enumerate(path)],r,m)
    cast([tuple(p) for p in spline(bend([(x,0,z) for x,z in cup2],.30),4)],.25,1.5,.6,.026,mat('#1a1b20',.3,metal=.8))
    for k,x in enumerate((-.6,-.1,.4)): cast([(x+.12*math.sin(t*6.2),0,.95+t*.85) for t in np.linspace(0,1,90)],.5+k*.15,.22,2+k*1.3,.02,mat('#c8321f',.35,metal=.3))
    s=bpy.data.lights.new('s','SUN'); s.energy=4.6; s.angle=math.radians(.35); s.color=hexc('#ffe6c6'); add(bpy.data.objects.new('s',s)).rotation_euler=L.to_track_quat('-Z','Y').to_euler(); world((.72,.82,1),.17); cam((2.0,-7.8,1.75),(-.15,0,1.38),44)
@scene
def studio(): # 49: one thing in one soft light, coming apart along a slanted line
    sweep(mat('#c9a27e',.65),6,-2.4); m=steel('#e2e3e6',.2); sky([(0,'#2a1d14'),(.5,'#7a5a42'),(1,'#d8c4b0')],.45); R=random.Random(1); g=mat('#4a2512',.8)
    part=lambda z,*p:[lathe([(r,h+z) for r,h in q],m) for q in p]; pot=part(.55,[(0,0),(.63,0),(.655,.03),(.66,.5),(.68,1.0),(.70,1.02),(.69,1.035),(.665,1.02),(.645,.5),(.64,.05),(0,.03)])
    for a in (.5,.5+math.pi): o=ear([(.66,0,1.37),(.82,0,1.41),(.95,0,1.33),(.93,0,1.17),(.80,0,1.07),(.655,0,1.05)],.018,.07,m,.3); o.rotation_euler[2]=a; pot.append(o)
    plate=part(0,[(0,-.15),(.34,-.14),(.46,-.09),(.50,-.01),(.6,0),(.92,.02),(1.0,.05),(1.02,.065),(1.0,.075),(.92,.042),(.62,.03),(0,.03)]); press=part(2.75,[(0,0),(.58,0),(.60,.02),(.60,.05),(.58,.07),(.10,.07),(.06,.12),(.055,.34),(.11,.38),(.12,.43),(.08,.47),(0,.475)]); lid=part(3.7,[(0,.20),(.3,.2),(.62,.18),(.72,.14),(.735,.10),(.735,0),(.725,0),(.72,.09),(.6,.16),(0,.185)],[(0,.19),(.07,.2),(.085,.24),(.15,.28),(.16,.31),(.12,.335),(0,.34)])
    v=[]; f=[]
    for _ in range(2200): # coffee grounds: small uneven crumbs in one mesh
        c=np.array((R.gauss(0,.24),R.gauss(0,.24),2.12+R.gauss(0,.14))); q=R.uniform(.008,.026); n=len(v); e=Quaternion((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized(); v+=[tuple(c+np.array(e@Vector(d))*q*R.uniform(.6,1.3)) for d in ((1,0,0),(0,1,0),(-1,0,0),(0,-1,0),(0,0,1),(0,0,-1))]; f+=[(n+i,n+(i+1)%4,n+4) for i in range(4)]+[(n+(i+1)%4,n+i,n+5) for i in range(4)]
    dust=[mesh(v,f,g,soft=False)]; T=(0,1.02,0); d=Vector((math.sin(1.02),0,math.cos(1.02))); group(plate+pot+dust+press+lid,tuple(-d*1.72),1,T); ball(mat('#1d0b04',.04,ior=1.34,coat=.3),.055,tuple(-d*2.35+Vector((0,0,-.12))),(1,1,1.25)); ball(mat('#1d0b04',.04,ior=1.34,coat=.3),.035,tuple(-d*2.45+Vector((0,0,-.42))),(1,1,1.2))
    card((-5,-3.4,4.6),(0,0,0),5,5,13,'#fff1df',.6); card((4.6,1.5,2),(0,0,0),.9,7,9); card((2.6,-6,1),(0,0,0),1.5,7,0); card((0,-3,-2.2),(0,0,0),6,1,2,'#ffd9b0'); cam((0,-13,1.1),(0,0,.0),74,6)
@scene
def _057_fluid(): # coffee in the air that becomes the cup
    h=.014; lo=np.array((-1.5,-1.25,-.45)); n=(np.array((3.3,2.5,4.0))/h).astype(int); x,y,z=(lo[i]+h*np.arange(n[i],dtype=np.float32).reshape([-1 if j==i else 1 for j in range(3)]) for i in range(3)); R=np.sqrt(x*x+y*y)+0*z; A=np.arctan2(y,x); g=random.Random(8)
    def both(a,b,k): q=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-q)+a*q-k*q*(1-q)   # soft union, like two drops that meet
    def path(d,p,r,k=.05,w=.30):
        p=[np.array(q,np.float32) for q in p]
        for i,(a,b) in enumerate(zip(p,p[1:])):
            e=b-a; s=tuple(slice(max(0,int((min(a[j],b[j])-w-lo[j])/h)),max(0,min(n[j],int((max(a[j],b[j])+w-lo[j])/h)+1))) for j in range(3))
            if any(q.start>=q.stop for q in s): continue
            X,Y,Z=x[s[0]],y[:,s[1]],z[:,:,s[2]]; t=np.clip(((X-a[0])*e[0]+(Y-a[1])*e[1]+(Z-a[2])*e[2])/float(e@e+1e-9),0,1); d[s]=both(d[s],np.sqrt((X-a[0]-t*e[0])**2+(Y-a[1]-t*e[1])**2+(Z-a[2]-t*e[2])**2)-r((i+t)/max(1,len(p)-1)),k)
        return d
    prof=np.array(spline([(0,.06),(.34,.08),(.55,.17),(.68,.33),(.76,.55),(.80,.78),(.82,.94)],8)); rr=np.linspace(0,2.1,500); zz=lo[2]+h*np.arange(n[2]); T=np.min(np.hypot(rr[:,None,None]-prof[None,None,:,0],zz[None,:,None]-prof[None,None,:,1]),-1); wob=.030*np.sin(A*3+z*4)+.018*np.sin(A*7-z*6+1); ri=np.clip((R+wob*z*.6)/2.1*499,0,498.9); i=ri.astype(int); q=ri-i; k=np.broadcast_to(np.arange(n[2]),i.shape); d=(T[i,k]*(1-q)+T[i+1,k]*q-.050-.014*np.sin(A*5+z*7)).astype(np.float32)
    d=both(d,np.maximum(np.abs(z-.50-.035*np.sin(R*13))-.05,R-.70).astype(np.float32),.08)
    d=path(d,spline([(.78,0,.80),(.98,.02,.90),(1.20,.02,.80),(1.24,0,.58),(1.08,0,.40),(.70,0,.28)],7),lambda u:.060+.022*np.cos(u*9),.09); d=path(d,spline([(.16,.05,3.75),(.13,.03,3.0),(.02,0,2.3),(.05,.02,1.6),(.0,0,1.0),(0,0,.5)],7),lambda u:.135-.06*u+.016*np.sin(u*26)+.16*np.clip(u-.86,0,1)*2,.14)
    d=both(d,np.maximum(np.abs(z-.045)-.045,R-.34-.012*np.sin(A*4)).astype(np.float32),.07)   # the foot
    for j in range(19):
        a=j/19*6.283+g.uniform(-.1,.1); H=g.choice((.06,.10,.16,.24,.40)); f=lambda r,z_:(r*math.cos(a),r*math.sin(a),z_); o=.84+H*.30; d=path(d,spline([f(.82,.90),f(.83+H*.1,.94+H*.5),f(o,.94+H)],4),lambda u:.040-.018*u); d=path(d,[f(o,.94+H),f(o,.945+H)],lambda u:.036+.02*H,.03)
        if H>.15: e=g.choice((.026,.034,.045)); d=path(d,[f(o+.05,1.06+H*1.35),f(o+.05,1.07+H*1.35)],lambda u:e,.001)
    for p,r in (((-.30,-.1,-.16),.040),((-.27,-.1,-.34),.026),((.16,-.1,-.24),.03),((1.45,.1,1.18),.04),((-1.15,.1,1.62),.05),((-1.3,0,1.35),.025),((.55,-.2,1.9),.03)): d=path(d,[p,(p[0],p[1],p[2]+.004)],lambda u:r,.001)
    o=surface(-d/h,lo,h,mat('#1f0a04',.05,ior=1.36,coat=.5)); o.location=(.55,0,.55); sweep(mat('#f0e4d0',.8),6); sky([(0,'#d9c7ab'),(.5,'#fff7ea'),(1,'#e6eefa')],.55); room(10,.45,1.,'#fff0da','#e9f2ff',at=(.5,0,1.5),size=1.1); card((-1.5,-5,-.6),(.5,0,1),4,1,7,'#fff0da'); card((-3.5,-4.5,1.4),(.5,0,1.2),.5,4,16); cam((.15,-9.3,2.15),(.12,0,1.50),68)
@scene
def _123_xray(): # every thing takes away light by its thickness; then the picture is turned into its negative
    s=bpy.context.scene; view('Standard'); world((1,1,1),1); s.cycles.transparent_max_bounces=256; s.cycles.use_denoising=False
    def body(k,edge='#a0a0a0'): m=bpy.data.materials.new('x'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(node(t,'BsdfTransparent',{0:ramp(t,node(t,'LayerWeight',{0:.5}).outputs[1],[(0,'#ffffff'),(.55,'#f4f4f4'),(1,edge)])}).outputs[0],o.inputs[0]); t.links.new(node(t,'VolumeAbsorption',{0:(0,0,0,1),1:k}).outputs[0],o.inputs[1]); return m
    lo=bean([body(1)],10)[0]; be=bean([body(1.0,'#8c8c8c')])[0]; R=random.Random(4); wall=lathe(CUP[11:][::-1],body(0),n=64); obs=[put(lo,(R.uniform(-.42,.42),R.uniform(-.42,.42),.45+i*.05),[R.random()*6.28 for _ in range(3)],1.75) for i in range(26)]; drop_all(obs,[wall],130); bpy.data.objects.remove(wall)
    for o in obs: # only what stayed in the cup, lifted with it onto the saucer
        o.data=be; o.location.z+=.07
        if o.location.z<.1 or o.location.xy.length>.76: bpy.data.objects.remove(o)
    c=body(2.6); cup(c,None,body(1.3),loc=(0,0,.07)); spoon(body(26),(-.28,-.1,.42),(0,-1.02,0),1.05); cam((.0,-20,.78),(.0,0,.72),50,ortho=4.0)
    def film(a):
        h,w,_=a.shape; l=np.clip(a[:,:,0],0,1); l=np.where(l<=.04045,l/12.92,((l+.055)/1.055)**2.4); d=1-np.exp(np.log(np.clip(l,.0015,1))*.62); y,x=np.mgrid[0:h,0:w]; v=1-.55*np.clip(np.hypot((x/w-.5)*1.1,(y/h-.5))*1.35,0,1)**2; g=np.random.default_rng(1).normal(0,1,(h,w)); g=(g+np.roll(g,1,0)+np.roll(g,1,1)+np.roll(g,(1,1),(0,1)))/2; d=np.clip(.035+.96*d+.018*g,0,1)*v
        return np.stack([np.interp(d,(0,.12,.42,.75,1),q) for q in zip(*[[int(c[i:i+2],16)/255 for i in (1,3,5)] for c in ('#02060c','#0c2434','#4d8098','#bfdfe8','#f6ffff')])],-1)
    return film
def scanned(m,reach=.5):
    """A scanner's lamp is close: what lies further from the glass (z=0) sinks into black."""
    t,b,o=parts(m); f=calc(t,'EXPONENT',calc(t,'DIVIDE',node(t,'SeparateXYZ',{0:node(t,'NewGeometry').outputs['Position']}).outputs[2],-reach)); l=o.inputs[0].links[0].from_socket; t.links.new(node(t,'MixShader',{0:f,1:node(t,'Emission',{0:(0,0,0,1)}).outputs[0],2:l}).outputs[0],o.inputs[0]); return m
@scene
def _143_scan(): # lying on the glass, seen from below; the left side stays free for a note
    view('AgX','AgX - Medium High Contrast',.2); R=random.Random(12); ro=[scanned(m,.17) for m in ROAST()]; ms=bean(ro); lo=bean(ro[:1],10)[0]; g=box(BLIND(),(30,20,.2),(0,0,-.1),bev=0)
    plane(BLIND(),40,(0,0,4)); spoon(scanned(steel(rough=.24),.9),(-.05,-1.35,.145),(math.pi,0,1.12),2.15); tag=scanned(mat('#d8b27a',.95,bump=.25,scale=9,detail=12,c2='#cfa76c',cscale=3),.5); obs=[]
    near=lambda x,y:abs((x+.05)*math.sin(1.12)-(y+1.35)*math.cos(1.12))<(.42 if y<-.7 else .22) and -2<y<1.4 or x>1.55 and y<-.70   # room for the spoon and the tag
    for i in range(210):
        x,y=(R.gauss(2.7,1.15),R.gauss(.45,.95)) if i<170 else (R.uniform(-.5,4.7),R.uniform(-2.6,2.6))
        if x<-.55 or x>4.9 or abs(y)>2.8 or near(x,y): continue
        obs.append(put(lo,(x,y,.16+i*.012),[R.random()*6.28 for _ in range(3)],1.7))
    drop_all(obs,[g],120); bpy.data.objects.remove(g)
    for o in obs:
        o.data=R.choice(ms)
        if near(*o.location.xy) or o.location.x<-.6: bpy.data.objects.remove(o)
    ink=scanned(mat('#2a1a12',.9),.5); c=mesh([(x,y,.012+.02*max(0,x-.5)**2) for x in np.linspace(-1.05,1.05,22) for y in (-.52,-.44,.44,.52)],[(i*4+j,i*4+j+1,i*4+j+5,i*4+j+4) for i in range(21) for j in range(3)],tag); hole=lathe([(.05,0),(.115,0),(.115,.008),(.05,.008),(.05,0)],scanned(steel('#c9a24a',.3),.5),loc=(-.84,0,.004),soft=0)
    th=tube([(-.84,0,.03),(-1.15,.12,.03),(-1.5,-.1,.05),(-1.75,.25,.12),(-1.55,.5,.10),(-1.2,.35,.04),(-.9,.05,.05)],.014,scanned(mat('#e9dcc0',.9,bump=1,scale=60),.4)); group([c,hole,th,text('MAI',ink,size=.46,ext=.001,bev=0,loc=(.12,-.13,.009),rot=(math.pi,0,0)),text('rang 5:50',ink,face=BOLD,size=.20,ext=.001,bev=0,loc=(.12,.24,.009),rot=(math.pi,0,0))],(3.45,-1.75,0),1.15,(0,0,-.16))
    w=mat('#ffffff',1,emit=.35)
    for i in range(260): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=R.choice((.003,.004,.006,.009)),location=(R.uniform(-4.9,4.9),R.uniform(-2.8,2.8),-.01)); add(bpy.context.object,w)
    for i in range(14): x,y,a=R.uniform(-4.9,4.9),R.uniform(-2.8,2.8),R.random()*6; l=R.uniform(.04,.16); rod([tuple(p) for p in spline([(x,y,-.01),(x+l*math.cos(a),y+l*math.sin(a),-.01),(x+l*1.7*math.cos(a+.35),y+l*1.7*math.sin(a+.35),-.01)],5)],.0015,w)
    world((1,1,1),.10); [area((0,y,-3.2),(0,0,0),11,520,'#f4f8ff',.5) for y in (-3.4,3.4)]; cam((0,0,-12),(0,0,0),50,ortho=9.6); bpy.context.scene.camera.rotation_euler=(math.pi,0,0)
@scene
def _145_bokeh(): # the glass at the edge of the counter, rain on the window, the street far behind
    R=random.Random(21); box(wood('#4a2c1a','#25140b',.28),(14,2.6,.2),(0,.3,-.1),bev=.03); x=.95; tumbler(milky(.9),(x,0,0),r=.52,h=1.42,level=.95,ice=4,drops=140); world((.006,.009,.02),1); cols=['#ffb347']*6+['#ffd9a0']*4+['#ff5a3c']*3+['#ff3b2f']*2+['#58d0a0','#6fa8ff','#8fc4ff','#fff1d6']
    for i in range(95): # nearer to the horizon they stand closer
        y=R.uniform(24,70); px=R.uniform(-.03,.28) if i%12 else R.uniform(-.20,-.06); ball(mat(R.choice(cols),1,emit=R.uniform(3,16)*(1 if i%12 else .2)),.10*y/30*R.uniform(.7,1.3),(px*(y+6.6),y,1.15+(R.gauss(.018,.045))*(y+6.6)),n=24)
    for i in range(8): y=26+i*6; ball(mat('#ffb347',1,emit=26),.15*y/30,((.30-i*.034)*(y+6.6),y,1.15+(.135-i*.012)*(y+6.6)),n=24)
    drop=glass('#ffffff',0,1.33)
    for i in range(210): r=R.choice((.008,.012,.018,.026,.04))*R.uniform(.7,1.2); ball(drop,1,(R.uniform(-3.4,3.8),2.4,R.uniform(.0,3.4)),(r,r*.45,r*R.uniform(1,1.5)),16)
    box(mat('#0c0a09',.5),(12,.16,.22),(0,2.4,.02)); area((-3.5,-3.4,3.2),(x,0,.7),1.2,520,'#ffcf96'); card((4.2,1.4,1.6),(x,0,.7),.5,2.6,7,'#8fb4ff'); cam((.0,-6.6,1.25),(.0,0,.92),66,.3,(x,-.45,.8)); bloom(.12,1.5)
@scene
def clay():
    sweep(mat('#f0c987',.9,bump=.35,scale=2.5,detail=3)); world((1,.93,.85),.55); k=dict(rough=.85,bump=.55,scale=3.2,detail=4); sun((48,10,-38),3.6,'#fff0dc',5)
    for i,o in enumerate(cup(mat('#d9573b',**k),mat('#4a2716',**k),mat('#3f7f78',**k),loc=(-1.1,0,.07),rot=-.35)):
        if o.type=='MESH' and i!=2: d=mod(o,'DISPLACE',strength=.07,mid_level=.5); tx=bpy.data.textures.new('c','CLOUDS'); tx.noise_scale=.5; d.texture=tx
    stand(puff('MAI',mat('#fbf3e2',**k),size=1.05,sp=1.12,fat=1.2,h=.006,loc=(1.45,.1,0))).rotation_euler[1]=.04
    for x,y,r,c in ((2.9,-.5,.24,'#e9a13b'),(.1,-1.1,.16,'#3f7f78'),(-2.9,.3,.3,'#e9a13b')): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,r*.9)); q=bpy.context.object; q.scale=(1,1.08,.9); add(smooth(q),mat(c,**k))
    cam((0,-6.4,2.5),(0,0,.5),52)
@scene
def sand():
    me=bpy.data.meshes.new('g'); N=1000; M=580; v=[];f=[]; cx,cy=.9,.1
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
def minroom():
    world((.9,.93,1),.55); sweep(mat('#e9dfcf',.9),6); wl=mat('#3f7f78',.9,bump=.05,scale=20); fl=mat('#b9794a',.6,bump=.1,scale=4); box(fl,(4,3,.12),(0,0,.06)); box(wl,(4,.12,2.4),(0,1.5,1.3)); box(wl,(.12,3,2.4),(-2,0,1.3)); wd=mat('#6b3f22',.5,bump=.1,scale=6); cr=mat('#f4ecdc',.5); rd=mat('#d9482f',.6)
    box(wd,(1.9,.55,.75),(.6,.85,.5)); box(cr,(2.0,.66,.06),(.6,.85,.9)); 
    for z in (1.35,1.8): box(wd,(1.9,.28,.05),(.6,1.32,z)); [cup(random.choice([cr,rd]),None,None,loc=(-.2+i*.26,1.32,z+.03),s=.1) for i in range(7)]
    cup(cr,COF(),None,loc=(.1,.8,.93),s=.16); box(mat('#c9ccd2',.25,metal=.9),(.5,.4,.45),(1.15,.9,1.16),bev=.05)
    for x,y in ((-1.1,-.6),(.5,-.8)): lathe([(0,0),(.3,0),(.06,.04),(.05,.6),(.42,.62),(.42,.66),(0,.66)],cr,loc=(x,y,.12),soft=0,n=96); cup(rd,COF(),None,loc=(x,y,.78),s=.14); [lathe([(0,0),(.17,0),(.17,.36),(0,.36)],wd,loc=(x+d,y+.1,.12),soft=0,n=96) for d in (-.62,.62)]
    box(mat('#ffd98a',.4,emit=5),(.04,.9,.9),(-1.93,-.3,1.4),bev=0); tube([(0,0,0),(0,0,.7)],.01,wd,(-.3,0,1.9)); lathe([(.05,.2),(.32,0),(.3,0),(.04,.18)],rd,loc=(-.3,0,1.75),soft=0,n=96); area((-.3,0,1.72),(-.3,0,0),.2,26,'#ffc070'); sun((48,0,-20),2.4,'#ffedd0',3); cam((4.4,-5.6,4),(0,.1,.85),58)
@scene
def softtoy():
    sweep(mat('#8f7bff',.5)); world((.8,.75,1),.6); m=lambda c:mat(c,.3,coat=.5,sss=.15); area((-3,-4,5),(0,0,1),2.5,640); area((4,-1,3),(0,0,1),1,200,'#ffc9f0')
    bpy.ops.mesh.primitive_torus_add(major_radius=.95,minor_radius=.42,major_segments=96,minor_segments=48,location=(-2.1,.2,1.36),rotation=(1.4,0,.3)); add(smooth(bpy.context.object),m('#6a4dff'))
    box(m('#b9a8ff'),(1.5,1.3,1.0),(-.05,0,.5),(0,0,.2),.36); cup(m('#ffffff'),mat('#7a3b1d',.2,coat=.6),None,loc=(-.05,0,1.0),s=.85,rot=-.3); bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=.72,location=(2.0,-.1,.72)); add(smooth(bpy.context.object),m('#ffb3e6')); bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=.34,location=(1.15,-1.1,.34)); add(smooth(bpy.context.object),m('#ffd66b')); cam((0,-7,1.9),(0,0,1.0),54)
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
def beans(): # 159: the word is laid with the product, a few have rolled away
    plane(mat('#ecdcc0',.9,bump=.1,scale=30)); world((.9,.93,1),.5); sun((48,0,-42),4,'#fff0d8',1); xs,ys,D=outline('MAI',BLACK,2.9,1.1,.1,.02); ms=bean(ROAST()); pts=[]
    for k in range(60000):
        x=random.uniform(-3.4,3.4); y=random.uniform(-1.3,1.3); i,j=int((x-xs[0])/.02),int((y-ys[0])/.02); on=0<=i<len(xs) and 0<=j<len(ys) and D[i,j]<-.05
        if (on or random.random()<.0005) and all((x-a)**2+(y-b)**2>=.0100 for a,b in pts): pts.append((x,y)); put(random.choice(ms),(x,y,.06),(random.uniform(-.5,.5),random.uniform(-.3,.3),random.random()*6.28),.82)
    cam((0,-.9,7.4),(0,0,0),46)

def shoot(path,after=None,kind='PNG'):
    s=bpy.context.scene; s.render.image_settings.file_format=kind; s.render.image_settings.quality=92; s.render.filepath=path; bpy.ops.render.render(write_still=True)
    if after: develop(after)
if __name__=='__main__':
    names=sys.argv[sys.argv.index('--')+1].split(',') if '--' in sys.argv else ['all']
    for n in (S if names==['all'] else names):
        n,_,many=n.partition(':'); a,_,b=many.partition('-')   # name, name:30, name:1-15
        try:
            for i in range(int(a) if b else 1,int(b or a)+1) if many else (0,):
                NOW=(i-1)/30 if many else None; reset(); after=S[n]()
                path=os.path.join(os.getcwd(),n+'.png'); shoot(*((os.path.join(path[:-4],'%03d.jpg'%i),after,'JPEG') if many else (path,after)))
            print('OK',n,flush=True)
        except Exception as e: import traceback; traceback.print_exc(); print('BAD',n,e,flush=True)
