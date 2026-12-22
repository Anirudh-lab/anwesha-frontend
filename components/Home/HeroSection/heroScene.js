/**
 * Anwesha 2027 hero: a small WebGL2 scene that brings the festival collage to life.
 * No dependencies. Uses the two collage images the page already ships.
 *
 * What it does
 *  1. Living ink   - the monochrome/colour border is a moving, halftone-printed edge.
 *  2. Painting     - the pointer (or finger) paints colour that bleeds, then dries.
 *  3. Origami bird - cut out of the collage at runtime, folded in 3D, flies and paints.
 *  4. Moving art   - vinyl spins, stage beams sweep, crowd jumps, dancer sways, etc.
 *  5. Bursts       - a camera flash or a click floods colour outward with paper confetti.
 *
 * Every coordinate below is in "art units": the collage is 1900 units wide, origin top-left.
 * If the collage artwork is ever re-composed, only the ART block needs new numbers.
 */

const AW = 1900

const ART = {
    // Hero-box space (fractions of a 1900 x 816 hero): the Figma colour wipe.
    wipeTop: [[318, 640], [345, 606], [385, 578], [440, 545], [500, 533], [560, 531], [620, 532], [680, 522], [740, 505], [800, 478], [860, 448], [920, 412], [980, 365], [1040, 310], [1100, 262], [1170, 226], [1250, 197], [1340, 170], [1440, 141], [1540, 118], [1640, 95], [1740, 70], [1820, 44], [1910, 8]],
    wipeBottom: [[1910, 728], [1840, 712], [1760, 698], [1660, 682], [1560, 670], [1470, 663], [1380, 661], [1280, 667], [1180, 664], [1110, 662], [1040, 676], [960, 692], [860, 702], [740, 704], [640, 700], [540, 700], [450, 706], [400, 722], [340, 750], [318, 700]],

    // Depth, back to front: [grey level 0-255, polygon]. Drives the pointer parallax.
    depth: [
        [70, [[690, 400], [760, 230], [900, 100], [1090, 72], [1270, 130], [1375, 330], [1300, 400]]],
        [100, [[0, 330], [90, 295], [200, 380], [560, 460], [800, 350], [960, 318], [1100, 370], [1280, 440], [1420, 440], [1700, 380], [1900, 400], [1900, 1100], [0, 1100]]],
        [175, [[500, 460], [560, 330], [540, 190], [560, 85], [690, 85], [790, 210], [780, 340], [690, 410]]],
        [205, [[160, 250], [215, 110], [370, 44], [500, 70], [545, 160], [525, 300], [505, 350], [460, 380], [460, 440], [540, 480], [420, 520], [260, 440], [190, 370]]],
        [255, [[330, 110], [440, 90], [530, 170], [530, 290], [470, 350], [350, 290]]],
        [130, [[540, 430], [835, 385], [1088, 430], [1088, 660], [540, 660]]],
        [150, [[1115, 686], [1130, 610], [1200, 535], [1283, 516], [1370, 540], [1440, 620], [1452, 686]]],
        [185, [[50, 545], [220, 445], [440, 540], [440, 800], [50, 800]]],
        [215, [[0, 720], [440, 720], [555, 650], [680, 710], [1000, 700], [1117, 642], [1260, 706], [1386, 664], [1565, 590], [1665, 640], [1900, 690], [1900, 1100], [0, 1100]]],
    ],
    vinyl: { c: [1283, 686], r: 169, clip: [[1100, 500], [1460, 500], [1460, 640], [1386, 662], [1386, 740], [1354, 742], [1346, 699], [1250, 699], [1117, 640], [1100, 640]] },
    film: [[1500, 432], [1600, 365], [1680, 310], [1760, 275], [1850, 260], [1905, 262], [1905, 365], [1800, 380], [1720, 415], [1640, 465], [1560, 510], [1510, 530]],
    stage: [[572, 452], [835, 432], [1058, 452], [1058, 700], [572, 700]],
    // The thread that runs from the lily, through the diamond, to the bird.
    wire: [[690, 125], [760, 92], [830, 65], [895, 47], [950, 43], [1000, 45], [1060, 60], [1110, 82], [1160, 118], [1210, 165], [1260, 195], [1310, 213], [1370, 222], [1440, 217], [1500, 193], [1560, 163]],

    bird: {
        box: [1484, 24, 336, 200],
        centre: [1640, 155],
        outline: [[1490, 133], [1517, 88], [1570, 107], [1624, 127], [1635, 116], [1654, 128], [1736, 24], [1741, 34], [1705, 148], [1812, 119], [1810, 134], [1708, 186], [1719, 215], [1679, 202], [1590, 222], [1530, 130]],
        verts: [[1496, 130], [1518, 95], [1532, 120], [1565, 112], [1626, 134], [1594, 212.5], [1611, 171], [1635, 123.5], [1661, 137], [1651, 134], [1732.5, 36], [1697, 157], [1621, 175.5], [1804, 128], [1679, 194.5], [1702, 183], [1710, 206]],
        tris: [[8, 11, 12], [9, 10, 8], [10, 11, 8], [12, 14, 5], [14, 15, 16], [4, 7, 6], [7, 8, 12], [7, 12, 6], [6, 12, 5], [0, 1, 2], [1, 3, 2], [3, 4, 2], [2, 4, 6], [2, 6, 5], [12, 13, 14]],
        // Fold lines: which vertices swing around which edge, and how far.
        folds: [
            { verts: [0, 1, 2, 3], a: 4, b: 5, k: 1 },
            { verts: [13], a: 12, b: 14, k: -1.05 },
            { verts: [10], a: 9, b: 11, k: 0.35 },
        ],
        // The bit of thread hidden behind the bird, redrawn after it is lifted off.
        hiddenWire: { from: [1557, 164], ctrl: [1592, 145], to: [1622, 129], sample: [1546, 169], w: 4 },
        // Flight path in fractions of the hero box, between two visits to the perch.
        path: [[0.71, 0.33], [0.55, 0.16], [0.42, 0.1], [0.3, 0.3], [0.17, 0.52], [0.07, 0.34], [0.15, 0.13], [0.34, 0.17], [0.52, 0.36], [0.68, 0.42], [0.8, 0.3]],
    },
}

const QUAD_VS = `#version 300 es
void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}`

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.03+7.1)*.29+vn(p*4.1+3.7)*.16;}`

// Ink simulation: r = wetness, gb = velocity. Runs at about 1/6 resolution.
const INK_FS = `#version 300 es
precision highp float;
uniform sampler2D uPrev;uniform vec2 uSize,uRes;uniform float uDt,uT;
uniform vec4 uSeg[6];uniform vec4 uSegP[6];uniform int uN;out vec4 o;
${NOISE}
void main(){
 vec2 uv=gl_FragCoord.xy/uSize,t=1./uSize,asp=vec2(uRes.x/uRes.y,1.);
 vec2 vel=texture(uPrev,uv).gb;
 vec2 q=uv*asp*5.;float e=.15,n0=vn(q+uT*.15);
 vec2 curl=vec2(vn(q+vec2(0,e)+uT*.15)-n0,n0-vn(q+vec2(e,0)+uT*.15))/e;
 vec2 c=uv-(vel+curl*.022)*uDt/asp;
 vec4 s=texture(uPrev,c)*.6+(texture(uPrev,c+vec2(t.x,0))+texture(uPrev,c-vec2(t.x,0))+texture(uPrev,c+vec2(0,t.y))+texture(uPrev,c-vec2(0,t.y)))*.1;
 s.r=max(0.,s.r*exp(-uDt*.3)-uDt*.05);s.gb*=exp(-uDt*1.7);
 vec2 p=uv*uRes;
 for(int i=0;i<uN;i++){
  vec2 a=uSeg[i].xy,b=uSeg[i].zw,d=b-a;float h=clamp(dot(p-a,d)/max(dot(d,d),1e-3),0.,1.);
  float r=length(p-a-d*h)/uSegP[i].x,g=exp(-r*r);
  s.r=max(s.r,g*uSegP[i].y);s.gb+=uSegP[i].zw*g*.5;
 }
 s.gb=clamp(s.gb,-1.5,1.5);o=vec4(s.rgb,1.);
}`

const MAIN_FS = `#version 300 es
precision highp float;
uniform sampler2D uColor,uBase,uRegion,uWipe,uInk;
uniform vec2 uRes,uPtr,uOff;uniform vec3 uSpark;
uniform float uW,uT,uDpr,uImgH,uBaseA,uSettle,uScroll,uEnergy,uBeat;
uniform vec4 uBurst[4];uniform vec2 uBurstP[4];uniform vec3 uFlash;
out vec4 o;
${NOISE}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ell(vec2 q,vec2 c,vec2 r){return 1.-smoothstep(.55,1.,length((q-c)/r));}
vec2 spin(vec2 q,vec2 c,float r,float a){float w=ell(q,c,vec2(r));return mix(q,c+rot(a)*(q-c),w);}
vec3 hue(vec3 c,float a){const vec3 k=vec3(.57735);float s=sin(a),d=cos(a);return c*d+cross(k,c)*s+k*dot(k,c)*(1.-d);}
float beam(vec2 q,vec2 l,float a,float w){vec2 d=q-l;float y=dot(d,vec2(sin(a),cos(a))),x=abs(dot(d,vec2(cos(a),-sin(a))));
 return step(0.,y)*smoothstep(1.,.35,x/(5.+y*w))*exp(-y*.0052);}
void main(){
 vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y),uv=px/uRes;
 vec2 q=(px-uOff)/uW*${AW}.;
 vec2 rs=vec2(${AW}.,1069.);

 // Depth parallax: near things slide more than far things.
 float dep=texture(uRegion,q/rs).r;
 vec2 look=uPtr+vec2(sin(uT*.23),cos(uT*.31))*.12;
 q+=look*(dep-.28)*vec2(-34.,-20.);

 // Shock ring from each burst bends the artwork as it passes.
 float n=fbm(q*.0125+vec2(uT*.05,-uT*.035));
 float flood=0.;
 for(int i=0;i<4;i++){
  float age=uBurst[i].z;if(age<0.)continue;
  vec2 d=px-uBurst[i].xy;float l=length(d),R=uBurst[i].w*(1.-exp(-age*1.7));
  float ring=exp(-pow((l-R)/(46.*uDpr),2.))*exp(-age*1.5);
  q-=d/max(l,1.)*ring*26.;
  float f=clamp(.5+(R-l+(n-.5)*R*.55)/(120.*uDpr),0.,1.);
  float dry=smoothstep(uBurstP[i].x,uBurstP[i].x+uBurstP[i].y,age);
  flood=max(flood,f*(1.-dry*.55)-dry*(1.02-n)*.95);
 }

 // --- things inside the picture move ---------------------------------------
 float bt=uBeat;
 {vec2 r=q-vec2(1768.,655.);float up=clamp(-r.y/250.,0.,1.);float w=ell(q,vec2(1748.,520.),vec2(165.,190.));
  q.x-=w*(sin(uT*1.5)*20.*pow(up,1.4)+sin(uT*2.6+q.x*.03)*3.*up);q.y-=w*sin(uT*1.5+1.)*5.*up;}
 {float up=clamp((455.-q.y)/370.,0.,1.);float w=ell(q,vec2(668.,265.),vec2(150.,215.));
  q.x-=w*up*(sin(uT*.9)*13.+sin(uT*1.7+q.y*.02)*3.);}
 q=spin(q,vec2(213.,552.),78.,sin(uT*1.1)*.11);
 q=spin(q,vec2(284.,612.),62.,sin(uT*1.1+2.2)*.13);
 q=spin(q,vec2(684.,628.),58.,sin(bt*3.14159)*.10);
 {float w=ell(q,vec2(840.,590.),vec2(62.,70.));q.x-=w*sin(bt*1.5708)*7.*clamp((640.-q.y)/90.,0.,1.);}
 {float w=smoothstep(622.,648.,q.y)*(1.-smoothstep(690.,712.,q.y))*smoothstep(585.,600.,q.x)*(1.-smoothstep(1050.,1090.,q.x));
  float hop=abs(sin(bt*3.14159+vn(vec2(q.x*.045,2.))*5.));q.y+=w*hop*(7.+uEnergy*8.);}
 {vec2 c=vec2(1464.,207.);float w=ell(q,c,vec2(62.));float s=1.+.28*sin(uT*2.1);q=mix(q,c+(q-c)*vec2(s,2.-s),w);}
 {vec2 c=vec2(895.,47.);float w=ell(q,c,vec2(24.));q=mix(q,c+rot(.5*sin(uT*1.3))*(q-c),w);}

 vec4 reg=texture(uRegion,q/rs);
 vec2 st=vec2(q.x/${AW}.,q.y/uImgH);
 vec2 vc=vec2(${ART.vinyl.c[0]}.,${ART.vinyl.c[1]}.),vd=q-vc;float vr=length(vd);
 float vin=smoothstep(.4,.6,reg.g)*(1.-smoothstep(${ART.vinyl.r - 4}.,${ART.vinyl.r - 2}.,vr));
 vec3 c=texture(uColor,st).rgb,g=texture(uBase,st).rgb;
 // The record: only its upper half is drawn in the art, so that half is folded round the disc.
 {float a=mod(atan(-vd.y,vd.x)+uT*(1.15+uEnergy*2.),3.14159);float a0=max(.28,asin(min(25./vr,.95)));a=a0+a*(1.-2.*a0/3.14159);
  vec2 vs=vc+vec2(cos(a),-sin(a))*vr;vs=vec2(vs.x/${AW}.,vs.y/uImgH);
  c=mix(c,textureLod(uColor,vs,0.).rgb,vin);g=mix(g,textureLod(uBase,vs,0.).rgb,vin);}
 // Film strip: colour travels through the frames.
 c=mix(c,clamp(hue(c,sin(uT*.6-q.x*.012)*.95),0.,1.),reg.b*smoothstep(.12,.4,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b))));
 // String lights twinkle.
 float lum=dot(c,vec3(.3,.59,.11));
 float warm=smoothstep(.62,.85,lum)*smoothstep(.22,.42,c.r-c.b)*smoothstep(640.,650.,q.y)*(1.-smoothstep(690.,720.,q.y))*smoothstep(1390.,1410.,q.x);
 c*=1.+warm*.6*sin(uT*3.+vn(q*.06)*14.);

 // Stage beams.
 vec3 lt=vec3(0.);float sw=.42+uEnergy*.25;
 lt+=beam(q,vec2(622.,468.), .45+sw*sin(uT*.9),.17)*vec3(1.,.35,.15);
 lt+=beam(q,vec2(720.,458.), .25+sw*sin(uT*1.1+1.),.15)*vec3(.1,.8,1.);
 lt+=beam(q,vec2(776.,457.), .05+sw*sin(uT*.8+2.),.15)*vec3(1.,.25,.9);
 lt+=beam(q,vec2(905.,457.),-.10+sw*sin(uT*1.2+.5),.15)*vec3(.2,1.,.55);
 lt+=beam(q,vec2(1000.,464.),-.45+sw*sin(uT*.95+3.),.17)*vec3(1.,.7,.1);
 lt*=reg.a*(.42+.3*uEnergy+.18*pow(1.-fract(bt),3.));

 // --- where is it in colour? -------------------------------------------------
 vec2 flow=vec2(vn(q*.006+uT*.12),vn(q*.006+9.-uT*.1))-.5;
 float wipe=texture(uWipe,uv+flow*vec2(.022,.05)).r;
 float ink=texture(uInk,uv).r;
 float f=max(wipe*uSettle,flood);
 f=max(f,smoothstep(.0,.62,ink)*.86);
 f+=(n-.5)*.34*smoothstep(0.,.3,f)*(1.-smoothstep(.7,1.,f));
 // Print the edge as halftone dots, like the dot screens already in the collage.
 float cell=7.5*uDpr;vec2 hp=rot(.6)*px/cell;float dd=length(fract(hp)-.5);
 float aa=.9/cell;
 float dots=1.-smoothstep(-aa,aa,dd-.72*smoothstep(.12,.52,f));
 float fw=max(fwidth(f),.004);
 float k=max(smoothstep(.5-fw,.5+fw,f),dots*step(.12,f));

 float grain=vn(px*.7+fract(uT)*60.)-.5;
 vec3 mono=g*uBaseA+lt*vec3(.10)*uSettle;
 vec3 col=c+lt*(1.-c*.55);
 vec3 r=mix(mono,col,clamp(k,0.,1.));
 // Hot gilded rim, brightest while the ink is fresh.
 float rim=exp(-pow((f-.5)/.055,2.));
 r+=vec3(1.,.72,.3)*rim*(.10+.75*smoothstep(.25,.9,ink)*(1.-wipe)+.07*step(.05,flood)*(1.-wipe));
 // Wet paint catches light.
 vec2 e=2./vec2(textureSize(uInk,0));vec2 gr=vec2(texture(uInk,uv+vec2(e.x,0)).r-texture(uInk,uv-vec2(e.x,0)).r,texture(uInk,uv+vec2(0,e.y)).r-texture(uInk,uv-vec2(0,e.y)).r);
 r+=k*clamp(dot(gr,vec2(-.7,-.7))*.3,-.07,.16);
 // Spark running along the thread.
 {vec2 d=(px-uSpark.xy)/uDpr;float l=length(d);
  r+=uSpark.z*(vec3(1.,.86,.55)*exp(-l*.16)+vec3(1.,.6,.2)*exp(-l*.035)*.45+vec3(1.)*exp(-abs(d.x)*.09-abs(d.y)*1.2)*.7+vec3(1.)*exp(-abs(d.y)*.09-abs(d.x)*1.2)*.7);}
 r+=grain*.022;
 float fl=uFlash.z*(.35+.9*exp(-length(px-uFlash.xy)/(uRes.x*.32)));
 r=mix(r,vec3(1.,.97,.9),clamp(fl,0.,.92));

 // Scrolling away un-prints the picture from the bottom up.
 float out1=smoothstep(0.,1.,(uv.y+(n-.5)*.22-(1.18-uScroll*1.35))/.3);
 float keep=step(.001,uScroll)*out1;
 float hole=step(.001,keep)*smoothstep(-aa,aa,.78*keep-dd);
 o=vec4(r*(1.-hole),1.-hole);
}`

const BIRD_VS = `#version 300 es
in vec2 aP;in vec2 aUv;in float aS;uniform vec2 uRes,uShift;out vec2 vUv;out float vS;
void main(){vUv=aUv;vS=aS;vec2 p=(aP+uShift)/uRes*2.-1.;gl_Position=vec4(p.x,-p.y,0.,1.);}`
const BIRD_FS = `#version 300 es
precision highp float;in vec2 vUv;in float vS;uniform sampler2D uTex;uniform float uShadow;out vec4 o;
void main(){if(uShadow>0.){o=vec4(0.,0.,0.,uShadow);return;}o=vec4(texture(uTex,vUv).rgb*vS,1.);}`

const CHIP_VS = `#version 300 es
in vec4 aR;uniform vec2 uRes,uO;uniform float uAge,uDpr,uPow;out vec3 vC;out vec2 vK;
void main(){
 float a=aR.x*6.2832,sp=(.25+.75*aR.y)*uPow,t=max(uAge-.04*aR.z,0.);
 vec2 p=uO+vec2(cos(a),sin(a)*.8-.35)*sp*(1.-exp(-t*2.2));
 p.y+=(28.+60.*aR.w)*uDpr*t*t*.55;p.x+=sin(t*(2.+3.*aR.z)+aR.w*20.)*16.*uDpr*min(t,1.);
 float life=1.-smoothstep(1.6+aR.y,2.6+aR.y,t);
 gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);
 gl_PointSize=(7.+11.*aR.w)*uDpr*life*step(.0001,uAge);
 int i=int(aR.z*5.99);
 vC=i==0?vec3(1.,.64,.1):i==1?vec3(.94,.05,.5):i==2?vec3(.05,.72,.8):i==3?vec3(1.,.27,.1):i==4?vec3(.42,.12,.6):vec3(1.,.86,.66);
 vK=vec2(t*(2.+5.*aR.y)+a,cos(t*(4.+6.*aR.w)+a*3.));
}`
const CHIP_FS = `#version 300 es
precision highp float;in vec3 vC;in vec2 vK;out vec4 o;
void main(){vec2 p=gl_PointCoord-.5;float c=cos(vK.x),s=sin(vK.x);p=mat2(c,-s,s,c)*p;p.x/=max(abs(vK.y),.12);
 if(abs(p.x)>.33||abs(p.y)>.22)discard;o=vec4(vC*(.72+.28*vK.y),1.);}`

/* ---------- helpers ---------- */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
}

function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.decoding = 'async'
        img.onload = () => resolve(img)
        img.onerror = () => reject(new Error(`Hero image failed to load: ${src}`))
        img.src = src
    })
}

function makeCanvas(w, h) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    return c
}

function boxBlur(src, w, h, r, passes = 3) {
    let a = Float32Array.from(src)
    let b = new Float32Array(a.length)
    const run = (from, to, n, lines, step, stride) => {
        for (let l = 0; l < lines; l++) {
            const o = l * stride
            let sum = 0
            for (let i = -r; i <= r; i++) sum += from[o + clamp(i, 0, n - 1) * step]
            for (let i = 0; i < n; i++) {
                to[o + i * step] = sum / (2 * r + 1)
                sum += from[o + Math.min(n - 1, i + r + 1) * step] - from[o + Math.max(0, i - r) * step]
            }
        }
    }
    for (let p = 0; p < passes; p++) {
        run(a, b, w, h, 1, w)
        run(b, a, h, w, w, 1)
    }
    return a
}

// Rasterise polygons to one 8-bit channel, softened by `blur` pixels.
function rasterise(w, h, sx, sy, shapes, blur) {
    const g = makeCanvas(w, h).getContext('2d', { willReadFrequently: true })
    g.fillStyle = '#000'
    g.fillRect(0, 0, w, h)
    for (const [level, pts] of shapes) {
        g.fillStyle = `rgb(${level},${level},${level})`
        g.beginPath()
        pts.forEach(([x, y]) => g.lineTo(x * sx, y * sy))
        g.fill()
    }
    const d = g.getImageData(0, 0, w, h).data
    const one = new Float32Array(w * h)
    for (let i = 0; i < one.length; i++) one[i] = d[i * 4]
    return blur ? boxBlur(one, w, h, blur) : one
}

// Lift the bird off the artwork: fill the hole it leaves from the surrounding paper.
function liftBird(img) {
    const s = img.naturalWidth / AW
    const full = makeCanvas(img.naturalWidth, img.naturalHeight)
    const fg = full.getContext('2d', { willReadFrequently: true })
    fg.drawImage(img, 0, 0)
    const [bx, by, bw, bh] = ART.bird.box.map((v) => Math.round(v * s))
    const cut = makeCanvas(bw, bh)
    cut.getContext('2d').drawImage(full, bx, by, bw, bh, 0, 0, bw, bh)

    const area = fg.getImageData(bx, by, bw, bh)
    const mask = rasterise(bw, bh, s, s, [[255, ART.bird.outline.map(([x, y]) => [x - ART.bird.box[0], y - ART.bird.box[1]])]], 0)
    // Pull known pixels down a pyramid, then push them back up into the hole.
    const levels = [{ w: bw, h: bh, d: new Float32Array(bw * bh * 4) }]
    for (let i = 0; i < bw * bh; i++) {
        const k = mask[i] > 8 ? 0 : 1
        for (let c = 0; c < 3; c++) levels[0].d[i * 4 + c] = area.data[i * 4 + c] * k
        levels[0].d[i * 4 + 3] = k
    }
    while (Math.min(levels.at(-1).w, levels.at(-1).h) > 2) {
        const p = levels.at(-1)
        const w = Math.ceil(p.w / 2)
        const h = Math.ceil(p.h / 2)
        const d = new Float32Array(w * h * 4)
        for (let y = 0; y < p.h; y++)
            for (let x = 0; x < p.w; x++)
                for (let c = 0; c < 4; c++) d[((y >> 1) * w + (x >> 1)) * 4 + c] += p.d[(y * p.w + x) * 4 + c]
        for (let i = 0; i < w * h; i++) {
            const a = d[i * 4 + 3]
            if (a > 1) for (let c = 0; c < 4; c++) d[i * 4 + c] /= a
        }
        levels.push({ w, h, d })
    }
    for (let l = levels.length - 2; l >= 0; l--) {
        const f = levels[l]
        const q = levels[l + 1]
        for (let y = 0; y < f.h; y++)
            for (let x = 0; x < f.w; x++) {
                const o = (y * f.w + x) * 4
                const a = f.d[o + 3]
                if (a >= 1) continue
                const u = clamp(x / 2 - 0.25, 0, q.w - 1)
                const v = clamp(y / 2 - 0.25, 0, q.h - 1)
                const x0 = u | 0
                const y0 = v | 0
                const x1 = Math.min(x0 + 1, q.w - 1)
                const y1 = Math.min(y0 + 1, q.h - 1)
                const fx = u - x0
                const fy = v - y0
                for (let c = 0; c < 4; c++) {
                    const m =
                        (q.d[(y0 * q.w + x0) * 4 + c] * (1 - fx) + q.d[(y0 * q.w + x1) * 4 + c] * fx) * (1 - fy) +
                        (q.d[(y1 * q.w + x0) * 4 + c] * (1 - fx) + q.d[(y1 * q.w + x1) * 4 + c] * fx) * fy
                    f.d[o + c] += m * (1 - a)
                }
            }
    }
    for (let i = 0; i < bw * bh; i++) {
        if (mask[i] <= 8) continue
        const grain = (Math.random() - 0.5) * 7
        for (let c = 0; c < 3; c++) area.data[i * 4 + c] = levels[0].d[i * 4 + c] / (levels[0].d[i * 4 + 3] || 1) + grain
    }
    fg.putImageData(area, bx, by)
    const w = ART.bird.hiddenWire
    const tone = fg.getImageData(Math.round(w.sample[0] * s), Math.round(w.sample[1] * s), 1, 1).data
    fg.strokeStyle = `rgb(${tone[0]},${tone[1]},${tone[2]})`
    fg.lineWidth = w.w * s
    fg.beginPath()
    fg.moveTo(w.from[0] * s, w.from[1] * s)
    fg.quadraticCurveTo(w.ctrl[0] * s, w.ctrl[1] * s, w.to[0] * s, w.to[1] * s)
    fg.stroke()
    return { clean: full, cut }
}

function catmull(pts, u) {
    const n = pts.length - 1
    const f = clamp(u, 0, 0.99999) * n
    const i = f | 0
    const t = f - i
    const P = (k) => pts[clamp(k, 0, n)]
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]
    return [0, 1].map(
        (j) =>
            0.5 *
            (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)
    )
}

/* ---------- scene ---------- */

/**
 * @param {HTMLCanvasElement} canvas  sized by CSS to cover the hero
 * @param {{ colorSrc: string, baseSrc: string }} opts
 * @returns {Promise<object|null>} scene API, or null when WebGL2 is unavailable
 */
export async function createHeroScene(canvas, { colorSrc, baseSrc }) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' })
    if (!gl) return null
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null

    const [colorImg, baseImg] = await Promise.all([loadImage(colorSrc), loadImage(baseSrc)])

    const program = (vs, fs) => {
        const p = gl.createProgram()
        for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
            const s = gl.createShader(type)
            gl.shaderSource(s, src)
            gl.compileShader(s)
            gl.attachShader(p, s)
            gl.deleteShader(s)
        }
        gl.linkProgram(p)
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
            const logs = gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join('\n')
            throw new Error(`Hero shader failed: ${gl.getProgramInfoLog(p)}\n${logs}`)
        }
        const cache = {}
        return { p, u: (name) => (name in cache ? cache[name] : (cache[name] = gl.getUniformLocation(p, name))) }
    }
    const texture = (source, { mip = false, wrap = gl.CLAMP_TO_EDGE } = {}) => {
        const t = gl.createTexture()
        gl.bindTexture(gl.TEXTURE_2D, t)
        if (source.data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, source.w, source.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, source.data)
        else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
        if (mip) gl.generateMipmap(gl.TEXTURE_2D)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
        return t
    }

    const inkP = program(QUAD_VS, INK_FS)
    const mainP = program(QUAD_VS, MAIN_FS)
    const birdP = program(BIRD_VS, BIRD_FS)
    const chipP = program(CHIP_VS, CHIP_FS)

    const color = liftBird(colorImg)
    const base = liftBird(baseImg)
    const colorT = texture(color.clean, { mip: true, wrap: gl.MIRRORED_REPEAT })
    const baseT = texture(base.clean, { mip: true, wrap: gl.MIRRORED_REPEAT })
    const birdT = texture(color.cut, { mip: true })
    const imgAspect = colorImg.naturalHeight / colorImg.naturalWidth

    // Region map: r depth, g vinyl, b film strip, a stage.
    const RW = 760
    const RH = 428
    const k = RW / AW
    const channels = [
        rasterise(RW, RH, k, k, ART.depth, 14),
        rasterise(RW, RH, k, k, [[255, ART.vinyl.clip]], 1),
        rasterise(RW, RH, k, k, [[255, ART.film]], 2),
        rasterise(RW, RH, k, k, [[255, ART.stage]], 5),
    ]
    const regionData = new Uint8Array(RW * RH * 4)
    channels.forEach((ch, c) => ch.forEach((v, i) => (regionData[i * 4 + c] = v)))
    const regionT = texture({ data: regionData, w: RW, h: RH })

    // Colour wipe in hero space; phones use the wider Figma-mobile placement.
    let wipeT = null
    let wipeMobile = null
    const buildWipe = (mobile) => {
        if (wipeMobile === mobile) return
        wipeMobile = mobile
        const W = 512
        const H = 256
        const from = { x: 0.1319, y: 0.0202, w: 0.8681, h: 0.9083 }
        const to = mobile ? { x: 0.04, y: 0.0312, w: 0.96, h: 0.88 } : from
        const pts = [...ART.wipeTop, ...ART.wipeBottom].map(([x, y]) => [
            (x / 1900 - from.x) * (to.w / from.w) + to.x,
            (y / 816 - from.y) * (to.h / from.h) + to.y,
        ])
        const ch = rasterise(W, H, W, H, [[255, pts]], 4)
        const data = new Uint8Array(W * H * 4)
        ch.forEach((v, i) => (data[i * 4] = v))
        if (wipeT) gl.deleteTexture(wipeT)
        wipeT = texture({ data, w: W, h: H })
    }

    const quadVao = gl.createVertexArray()

    const nTri = ART.bird.tris.length
    const birdData = new Float32Array(nTri * 3 * 5)
    const birdVao = gl.createVertexArray()
    const birdBuf = gl.createBuffer()
    gl.bindVertexArray(birdVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, birdBuf)
    gl.bufferData(gl.ARRAY_BUFFER, birdData, gl.DYNAMIC_DRAW)
    for (const [name, size, off] of [['aP', 2, 0], ['aUv', 2, 8], ['aS', 1, 16]]) {
        const l = gl.getAttribLocation(birdP.p, name)
        gl.enableVertexAttribArray(l)
        gl.vertexAttribPointer(l, size, gl.FLOAT, false, 20, off)
    }

    const N_CHIPS = 150
    const chipVao = gl.createVertexArray()
    const chipBuf = gl.createBuffer()
    gl.bindVertexArray(chipVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, chipBuf)
    gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: N_CHIPS * 4 }, Math.random), gl.STATIC_DRAW)
    const aR = gl.getAttribLocation(chipP.p, 'aR')
    gl.enableVertexAttribArray(aR)
    gl.vertexAttribPointer(aR, 4, gl.FLOAT, false, 0, 0)
    gl.bindVertexArray(null)

    /* ----- size ----- */
    let quality = 1
    let W = 0
    let H = 0
    let dpr = 1
    let art = { x: 0, y: 0, w: 1 }
    let ink = null

    const freeInk = () => {
        ink?.forEach((b) => {
            gl.deleteFramebuffer(b.f)
            gl.deleteTexture(b.t)
        })
        ink = null
    }
    const resize = () => {
        const cw = canvas.clientWidth
        const ch = canvas.clientHeight
        if (!cw || !ch) return
        dpr = Math.min(window.devicePixelRatio || 1, 1.5) * quality
        const w = Math.round(cw * dpr)
        const h = Math.round(ch * dpr)
        if (w === W && h === H) return
        W = canvas.width = w
        H = canvas.height = h
        const mobile = cw <= 768
        buildWipe(mobile)
        // Same maths as object-fit: cover with object-position: center top (42% top on phones).
        const aw = Math.max(W, H / imgAspect)
        art = { x: (W - aw) * (mobile ? 0.42 : 0.5), y: 0, w: aw }
        freeInk()
        const iw = Math.max(64, Math.round(cw / 5))
        const ih = Math.max(48, Math.round(ch / 5))
        ink = [0, 1].map(() => {
            const t = gl.createTexture()
            gl.bindTexture(gl.TEXTURE_2D, t)
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, iw, ih, 0, gl.RGBA, gl.HALF_FLOAT, null)
            for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
                gl.texParameteri(gl.TEXTURE_2D, a, b)
            const f = gl.createFramebuffer()
            gl.bindFramebuffer(gl.FRAMEBUFFER, f)
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
            gl.clearColor(0, 0, 0, 0)
            gl.clear(gl.COLOR_BUFFER_BIT)
            return { t, f, w: iw, h: ih }
        })
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    }
    const toScreen = ([x, y]) => [art.x + (x / AW) * art.w, art.y + (y / AW) * art.w]

    /* ----- state ----- */
    let time = 0
    let beat = 0
    let lost = false
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, px: null, py: null, lx: null, ly: null }
    const bursts = Array.from({ length: 4 }, () => ({ x: 0, y: 0, age: -1, r: 0, hold: 0, dry: 1 }))
    let nextBurst = 0
    const chips = { x: 0, y: 0, age: 0, pow: 0, on: false }
    const flash = { x: 0, y: 0, v: 0 }
    const intro = { on: false, t: 0, base: 0.2, settle: 0 }
    const spark = { u: -1, wait: 9, last: null }
    const bird = { u: -1, dur: 10.5, wait: 14, flap: 0, yaw: 0, last: null, x: 0, y: 0, route: null }
    let scroll = 0
    let energy = 0
    let energyTo = 0

    const addBurst = (x, y, r, hold, dry, chipPow) => {
        Object.assign(bursts[nextBurst], { x, y, r, hold, dry, age: 0 })
        nextBurst = (nextBurst + 1) % bursts.length
        Object.assign(chips, { x, y, age: 0, pow: chipPow, on: true })
    }
    // Phones crop into the art, so the bird shrinks a little once it leaves the paper.
    const flightScale = () => (art.w / W > 1.5 ? 0.72 : 1.12)
    const launchBird = () => {
        if (bird.u >= 0) return false
        bird.u = 0
        const perch = toScreen(ART.bird.centre)
        const mid = ART.bird.path.map(([x, y]) => [
            (x + (Math.random() - 0.5) * 0.05) * W,
            // Keep the raised tail inside the frame.
            Math.max((y + (Math.random() - 0.5) * 0.07) * H, (125 * flightScale() * art.w) / AW),
        ])
        bird.route = [perch, ...mid, perch]
        return true
    }

    /* ----- bird geometry ----- */
    const poseBird = (dt) => {
        const B = ART.bird
        let g = 0
        let pos = toScreen(B.centre)
        // Follow the same parallax as the paper behind it while perched.
        const sway = 0.2 - 0.28
        const lookX = ptr.x + Math.sin(time * 0.23) * 0.12
        const lookY = ptr.y + Math.cos(time * 0.31) * 0.12
        pos[0] += (lookX * sway * 34 * art.w) / AW
        pos[1] += (lookY * sway * 20 * art.w) / AW
        let slope = 0
        let dir = -1
        if (bird.u >= 0) {
            bird.u += dt / bird.dur
            const e = (u) => u + Math.sin(u * Math.PI * 2) * -0.055
            if (bird.u >= 1) {
                bird.u = -1
                bird.wait = 11 + Math.random() * 6
            } else {
                g = smooth(0, 0.07, bird.u) * (1 - smooth(0.9, 1, bird.u))
                const a = catmull(bird.route, e(bird.u))
                const b = catmull(bird.route, e(Math.min(1, bird.u + 0.01)))
                const land = smooth(0.94, 1, bird.u)
                pos = [a[0] + (pos[0] - a[0]) * land, a[1] + (pos[1] - a[1]) * land]
                dir = b[0] - a[0] < 0 ? -1 : 1
                slope = Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0]) + 1)
            }
        }
        const yawTo = dir > 0 && bird.u < 0.88 ? Math.PI : 0
        bird.yaw += (yawTo - bird.yaw) * (1 - Math.exp(-dt * 5))
        if (g === 0) bird.yaw *= Math.exp(-dt * 8)
        const glide = 0.35 + 0.65 * smooth(-0.3, 0.5, Math.sin(time * 1.3))
        bird.flap += dt * (g > 0 ? 7 + 4 * glide : 0)
        const fold = g * (0.25 + Math.sin(bird.flap) * (0.35 + 0.6 * glide)) + (1 - g) * 0.07 * Math.sin(time * 1.7)

        const V = B.verts.map(([x, y]) => [x - B.centre[0], y - B.centre[1], 0])
        for (const f of B.folds) {
            const a = V[f.a]
            const b = V[f.b]
            const L = Math.hypot(b[0] - a[0], b[1] - a[1])
            const ux = (b[0] - a[0]) / L
            const uy = (b[1] - a[1]) / L
            for (const i of f.verts) {
                const p = V[i]
                const along = (p[0] - a[0]) * ux + (p[1] - a[1]) * uy
                const across = -(p[0] - a[0]) * uy + (p[1] - a[1]) * ux
                const ang = fold * f.k
                const c = across * Math.cos(ang)
                V[i] = [a[0] + ux * along - uy * c, a[1] + uy * along + ux * c, Math.abs(across) * Math.sin(ang) * Math.sign(f.k)]
            }
        }
        const tilt = 0.75 * g
        const roll = slope * 0.5 * g * (bird.yaw > Math.PI / 2 ? 1 : -1)
        const [cy, sy, ct, st, cr, sr] = [Math.cos(bird.yaw), Math.sin(bird.yaw), Math.cos(tilt), Math.sin(tilt), Math.cos(roll), Math.sin(roll)]
        const scale = (art.w / AW) * (1 + (flightScale() - 1) * g)
        const P = V.map(([x, y, z]) => {
            let X = x * cy + z * sy
            const Z0 = -x * sy + z * cy
            let Y = y * ct - Z0 * st
            const Z = y * st + Z0 * ct
            ;[X, Y] = [X * cr - Y * sr, X * sr + Y * cr]
            const per = 900 / (900 - Z)
            return [pos[0] + X * per * scale, pos[1] + Y * per * scale, Z * scale]
        })
        const order = B.tris.map((t, i) => ({ t, i, z: (P[t[0]][2] + P[t[1]][2] + P[t[2]][2]) / 3 }))
        if (g > 0) order.sort((a, b) => a.z - b.z || a.i - b.i)
        let o = 0
        for (const { t } of order) {
            const [a, b, c] = t.map((i) => P[i])
            const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
            const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
            let nx = e1[1] * e2[2] - e1[2] * e2[1]
            let ny = e1[2] * e2[0] - e1[0] * e2[2]
            let nz = e1[0] * e2[1] - e1[1] * e2[0]
            const l = (Math.hypot(nx, ny, nz) || 1) * (nz < 0 ? -1 : 1)
            nx /= l
            ny /= l
            nz /= l
            const shade = 0.6 + 0.4 * nz - 0.38 * ny - 0.16 * nx
            t.forEach((i) => {
                birdData[o++] = P[i][0]
                birdData[o++] = P[i][1]
                birdData[o++] = (B.verts[i][0] - B.box[0]) / B.box[2]
                birdData[o++] = (B.verts[i][1] - B.box[1]) / B.box[3]
                birdData[o++] = shade
            })
        }
        bird.x = pos[0]
        bird.y = pos[1]
        return g
    }

    /* ----- one frame ----- */
    const bind = (unit, tex, prog, name) => {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.uniform1i(prog.u(name), unit)
    }
    const segA = new Float32Array(24)
    const segB = new Float32Array(24)
    const burstA = new Float32Array(16)
    const burstB = new Float32Array(8)

    const tick = (rawDt) => {
        if (lost || !ink) return
        const dt = clamp(rawDt, 0.001, 0.05)
        time += dt
        beat += dt * (1.95 + energy * 0.35)
        energy += (energyTo - energy) * (1 - Math.exp(-dt * 4))
        ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 5))
        ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 5))
        if (intro.on) {
            intro.t += dt
            intro.base = 0.2 + 0.36 * smooth(0, 1.6, intro.t)
            intro.settle = smooth(0.2, 1.6, intro.t)
        }
        flash.v *= Math.exp(-dt * 5.5)
        bursts.forEach((b) => {
            if (b.age >= 0) b.age += dt
            if (b.age > b.hold + b.dry) b.age = -1
        })
        if (chips.on) chips.age += dt
        if (chips.age > 4) chips.on = false

        // Ink strokes this frame: pointer, spark, bird.
        let n = 0
        const stroke = (a, b, radius, amount, push = 0) => {
            if (n >= 6) return
            segA.set([a[0], a[1], b[0], b[1]], n * 4)
            segB.set([radius, amount, ((b[0] - a[0]) / H / dt) * push, ((b[1] - a[1]) / H / dt) * push], n * 4)
            n++
        }
        if (ptr.px !== null) {
            if (ptr.lx !== null) {
                const move = Math.hypot(ptr.px - ptr.lx, ptr.py - ptr.ly)
                if (move > 0.5) stroke([ptr.lx, ptr.ly], [ptr.px, ptr.py], (46 + Math.min(44, move * 0.8)) * dpr, 0.95, 0.12)
            }
            ptr.lx = ptr.px
            ptr.ly = ptr.py
        }
        let sparkGlow = 0
        let sparkAt = [-999, -999]
        if (intro.on) {
            if (spark.u >= 0) {
                spark.u += dt / 2.1
                if (spark.u >= 1) {
                    spark.u = -1
                    spark.wait = 1e9
                    spark.last = null
                    launchBird()
                } else {
                    sparkAt = toScreen(catmull(ART.wire, spark.u))
                    sparkGlow = smooth(0, 0.08, spark.u)
                    if (spark.last) stroke(spark.last, sparkAt, 17 * dpr, 0.8)
                    spark.last = sparkAt
                }
            } else if (bird.u < 0 && (spark.wait -= dt) <= 0) spark.u = 0
        }
        const wasFlying = bird.u >= 0
        const g = poseBird(dt)
        if (g > 0.2) {
            if (bird.last) stroke(bird.last, [bird.x, bird.y], 62 * dpr * (art.w / W > 1.5 ? 0.7 : 1), 0.95, 0.05)
            bird.last = [bird.x, bird.y]
        } else bird.last = null
        if (wasFlying && bird.u < 0) spark.wait = bird.wait

        gl.disable(gl.BLEND)
        gl.bindVertexArray(quadVao)
        gl.useProgram(inkP.p)
        gl.bindFramebuffer(gl.FRAMEBUFFER, ink[1].f)
        gl.viewport(0, 0, ink[1].w, ink[1].h)
        bind(0, ink[0].t, inkP, 'uPrev')
        gl.uniform2f(inkP.u('uSize'), ink[1].w, ink[1].h)
        gl.uniform2f(inkP.u('uRes'), W, H)
        gl.uniform1f(inkP.u('uDt'), dt)
        gl.uniform1f(inkP.u('uT'), time)
        gl.uniform4fv(inkP.u('uSeg'), segA)
        gl.uniform4fv(inkP.u('uSegP'), segB)
        gl.uniform1i(inkP.u('uN'), n)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        ink.reverse()

        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        gl.viewport(0, 0, W, H)
        gl.useProgram(mainP.p)
        bind(0, colorT, mainP, 'uColor')
        bind(1, baseT, mainP, 'uBase')
        bind(2, regionT, mainP, 'uRegion')
        bind(3, wipeT, mainP, 'uWipe')
        bind(4, ink[0].t, mainP, 'uInk')
        bursts.forEach((b, i) => {
            burstA.set([b.x, b.y, b.age, b.r], i * 4)
            burstB.set([b.hold, b.dry], i * 2)
        })
        gl.uniform2f(mainP.u('uRes'), W, H)
        gl.uniform2f(mainP.u('uPtr'), ptr.x, ptr.y)
        gl.uniform2f(mainP.u('uOff'), art.x, art.y)
        gl.uniform3f(mainP.u('uSpark'), sparkAt[0], sparkAt[1], sparkGlow)
        gl.uniform1f(mainP.u('uW'), art.w)
        gl.uniform1f(mainP.u('uT'), time)
        gl.uniform1f(mainP.u('uDpr'), dpr)
        gl.uniform1f(mainP.u('uImgH'), imgAspect * AW)
        gl.uniform1f(mainP.u('uBaseA'), intro.base)
        gl.uniform1f(mainP.u('uSettle'), intro.settle)
        gl.uniform1f(mainP.u('uScroll'), scroll)
        gl.uniform1f(mainP.u('uEnergy'), energy)
        gl.uniform1f(mainP.u('uBeat'), beat)
        gl.uniform4fv(mainP.u('uBurst'), burstA)
        gl.uniform2fv(mainP.u('uBurstP'), burstB)
        gl.uniform3f(mainP.u('uFlash'), flash.x, flash.y, flash.v)
        gl.drawArrays(gl.TRIANGLES, 0, 3)

        if (intro.settle > 0.02 && scroll < 0.75) {
            gl.enable(gl.BLEND)
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
            gl.useProgram(birdP.p)
            gl.bindVertexArray(birdVao)
            gl.bindBuffer(gl.ARRAY_BUFFER, birdBuf)
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, birdData)
            bind(0, birdT, birdP, 'uTex')
            gl.uniform2f(birdP.u('uRes'), W, H)
            if (g > 0.01) {
                // Soft paper shadow, dropped further the higher it flies.
                gl.uniform2f(birdP.u('uShift'), 16 * g * dpr, 44 * g * dpr)
                gl.uniform1f(birdP.u('uShadow'), 0.16 * g)
                gl.drawArrays(gl.TRIANGLES, 0, nTri * 3)
            }
            gl.uniform2f(birdP.u('uShift'), 0, 0)
            gl.uniform1f(birdP.u('uShadow'), 0)
            gl.drawArrays(gl.TRIANGLES, 0, nTri * 3)
            if (chips.on) {
                gl.useProgram(chipP.p)
                gl.bindVertexArray(chipVao)
                gl.uniform2f(chipP.u('uRes'), W, H)
                gl.uniform2f(chipP.u('uO'), chips.x, chips.y)
                gl.uniform1f(chipP.u('uAge'), chips.age)
                gl.uniform1f(chipP.u('uDpr'), dpr)
                gl.uniform1f(chipP.u('uPow'), chips.pow)
                gl.drawArrays(gl.POINTS, 0, N_CHIPS)
            }
        }
        gl.bindVertexArray(null)

        // Slow device: trade sharpness for smoothness, in at most two steps.
        if (intro.t > 2 && rawDt < 0.25) {
            perf.sum += rawDt
            if (++perf.n >= 50) {
                if (perf.sum / perf.n > 0.026 && quality > 0.5) {
                    quality -= 0.25
                    resize()
                }
                perf.sum = perf.n = 0
            }
        }
    }
    const perf = { sum: 0, n: 0 }

    const onLost = (e) => {
        e.preventDefault()
        lost = true
        api.onLost?.()
    }
    canvas.addEventListener('webglcontextlost', onLost)
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()

    // Public methods take CSS pixels relative to the canvas.
    const api = {
        tick,
        onLost: null,
        /** Camera flash: floods the whole hero with colour from (x, y). */
        flash(x, y, { first = false } = {}) {
            const X = x * dpr
            const Y = y * dpr
            if (first) {
                intro.on = true
                spark.wait = 2.6
            }
            Object.assign(flash, { x: X, y: Y, v: first ? 0.95 : 0.6 })
            addBurst(X, Y, Math.hypot(Math.max(X, W - X), Math.max(Y, H - Y)) * 1.35, 3.1, 2.6, W * 0.42)
        },
        /** Smaller splash for clicks and taps. */
        splash(x, y) {
            addBurst(x * dpr, y * dpr, Math.min(W, H * 1.6) * 0.2, 1.5, 1.8, 190 * dpr)
        },
        pointer(x, y) {
            ptr.px = x * dpr
            ptr.py = y * dpr
            ptr.tx = ptr.px / W - 0.5
            ptr.ty = ptr.py / H - 0.5
            // Get close to the perched bird and it takes off.
            if (intro.t > 6 && bird.u < 0 && spark.u < 0 && Math.hypot(ptr.px - bird.x, ptr.py - bird.y) < (110 * art.w) / AW) launchBird()
        },
        pointerEnd() {
            ptr.px = ptr.py = ptr.lx = ptr.ly = null
            ptr.tx = ptr.ty = 0
        },
        setScroll(v) {
            scroll = clamp(v, 0, 1)
        },
        /** 0 = calm, 1 = the stage goes wild. */
        setEnergy(v) {
            energyTo = clamp(v, 0, 1)
        },
        /** Centre of the stage in CSS pixels: flash origin when the camera is hidden. */
        stagePoint() {
            return toScreen([838, 560]).map((v) => v / dpr)
        },
        destroy() {
            ro.disconnect()
            canvas.removeEventListener('webglcontextlost', onLost)
            freeInk()
            ;[colorT, baseT, birdT, regionT, wipeT].forEach((t) => gl.deleteTexture(t))
            ;[birdBuf, chipBuf].forEach((b) => gl.deleteBuffer(b))
            ;[quadVao, birdVao, chipVao].forEach((v) => gl.deleteVertexArray(v))
            ;[inkP, mainP, birdP, chipP].forEach((p) => gl.deleteProgram(p.p))
            lost = true
        },
    }
    return api
}