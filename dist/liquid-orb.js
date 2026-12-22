/* Continental MKT — original interactive liquid-metal globe.
   WebGL 1, procedural sphere mesh, one draw call, no external assets or dependencies. */
(() => {
  const root = document.querySelector('.liquid-orb');
  if (!root) return;
  const canvas = root.querySelector('canvas');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  let fallbackStarted=false;
  function fallback(){
    if(fallbackStarted)return;fallbackStarted=true;
    root.classList.add('orb-fallback');
    let onScreen=false;
    function sync(){root.classList.toggle('orb-fallback-active',onScreen&&!document.hidden&&!motion.matches);}
    function move(e){
      if(motion.matches)return;
      const r=root.getBoundingClientRect();
      root.style.setProperty('--orb-rx',((.5-(e.clientY-r.top)/r.height)*12)+'deg');
      root.style.setProperty('--orb-ry',(((e.clientX-r.left)/r.width-.5)*16)+'deg');
    }
    function reset(){root.style.setProperty('--orb-rx','0deg');root.style.setProperty('--orb-ry','0deg');}
    root.addEventListener('pointermove',move,{passive:true});root.addEventListener('pointerdown',move,{passive:true});
    ['pointerleave','pointerup','pointercancel'].forEach(e=>root.addEventListener(e,reset,{passive:true}));
    if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{onScreen=e.isIntersecting;sync();}).observe(root);else{onScreen=true;sync();}
    document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);
  }
  let gl;
  try {gl=canvas.getContext('webgl', {alpha:true, antialias:true, depth:true, premultipliedAlpha:true, powerPreference:'low-power'});}
  catch(e){fallback();return;}
  if (!gl) {fallback();return;}
  const vertex = `
    attribute vec3 aPosition;
    uniform float uTime, uAspect, uTouch;
    uniform vec2 uPointer;
    varying vec3 vNormal, vPosition;
    vec3 shape(vec3 p) {
      float t=uTime;
      float wave=sin(3.1*p.x+2.6*p.y+1.8*p.z+t*.65)*.056
        +sin(4.4*p.z-2.2*p.y+t*.47)*.038
        +sin(3.4*p.y-2.5*p.x+2.0*p.z-t*.61)*.033;
      vec3 cursor=normalize(vec3(uPointer*.87,1.0));
      float press=pow(max(dot(p,cursor),0.0),8.0);
      float ripple=sin(16.0*(1.0-dot(p,cursor))-t*4.0)*exp(-6.0*(1.0-dot(p,cursor)));
      return p*(1.0+wave-uTouch*(.12*press+.019*ripple));
    }
    void main(){
      vec3 p=normalize(aPosition);
      vec3 q=shape(p);
      vec3 tangent=normalize(cross(p,abs(p.y)>.94?vec3(1,0,0):vec3(0,1,0)));
      vec3 bitangent=cross(p,tangent);
      vec3 a=shape(normalize(p+.003*tangent))-q;
      vec3 b=shape(normalize(p+.003*bitangent))-q;
      vec3 normal=normalize(cross(a,b));
      float tilt=uPointer.x*uTouch*.20+sin(uTime*.25)*.12;
      float pitch=-uPointer.y*uTouch*.14;
      mat3 ry=mat3(cos(tilt),0.,-sin(tilt),0.,1.,0.,sin(tilt),0.,cos(tilt));
      mat3 rx=mat3(1.,0.,0.,0.,cos(pitch),sin(pitch),0.,-sin(pitch),cos(pitch));
      q=ry*rx*q;
      vNormal=ry*rx*normal;
      vPosition=q;
      float perspective=3.8/(3.8-q.z);
      vec2 scale=vec2(min(1.,1./uAspect),min(1.,uAspect));
      gl_Position=vec4(q.xy*perspective*.69*scale+vec2(0.,.025+sin(uTime*.75)*.018),-q.z*.4,1.);
    }`;
  const fragment=`
    precision mediump float;
    uniform vec3 uColor;
    varying vec3 vNormal,vPosition;
    float softbox(vec3 r, vec3 center, vec3 right, vec3 up, vec2 size, float softness){
      float z=dot(r,center);
      if(z<.12)return 0.;
      vec2 uv=vec2(dot(r,right),dot(r,up))/z;
      vec2 d=abs(uv)-size;
      return 1.-smoothstep(0.,softness,length(max(d,0.)));
    }
    void main(){
      vec3 n=normalize(vNormal);
      vec3 v=normalize(vec3(0.,0.,3.8)-vPosition);
      vec3 r=reflect(-v,n);
      float f=pow(1.-max(dot(n,v),0.),3.1);
      // Three photographic studio softboxes reflected across the curved surface.
      vec3 left=normalize(vec3(-.61,.67,.66));
      vec3 right=normalize(vec3(.85,.13,.43));
      vec3 top=normalize(vec3(.15,.96,-.13));
      vec3 lR=normalize(cross(vec3(0.,1.,0.),left));
      vec3 rR=normalize(cross(vec3(0.,1.,0.),right));
      float key=softbox(r,left,lR,cross(left,lR),vec2(.17,.52),.16);
      float rim=softbox(r,right,rR,cross(right,rR),vec2(.065,.66),.10);
      float upper=softbox(r,top,vec3(1.,0.,0.),normalize(cross(top,vec3(1.,0.,0.))),vec2(.58,.12),.20);
      float fill=pow(max(dot(r,normalize(vec3(-.6,-.38,.7))),0.),5.);
      float floorLight=pow(max(-r.y,0.),3.);
      float diff=.21+.79*max(dot(n,normalize(vec3(-.4,.75,.65))),0.);
      vec3 base=uColor*(.12+.88*diff);
      base+=uColor*(.16*fill+.10*floorLight);
      base+=mix(uColor,vec3(1.),.58)*f*.48;
      base+=mix(uColor,vec3(.8,.86,1.),.25)*pow(max(dot(r,normalize(vec3(-.85,.2,-.30))),0.),8.)*.17;
      base=mix(base,mix(uColor,vec3(1.),.92),key*.88);
      base=mix(base,vec3(.99,.97,1.),rim*.88);
      base=mix(base,vec3(1.,.96,.94),upper*.80);
      base+=vec3(.035)*fill;
      gl_FragColor=vec4(clamp(base,0.,1.),1.);
    }`;
  function shader(type,source){
    const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let program, count, uniforms;
  try {
    program=gl.createProgram();
    const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment);
    gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    gl.deleteShader(vs);gl.deleteShader(fs);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const sides=coarse.matches?48:72, rows=coarse.matches?32:48;
    const vertices=[],indices=[];
    for(let y=0;y<=rows;y++){
      const a=Math.PI*y/rows;
      for(let x=0;x<=sides;x++){
        const b=2*Math.PI*x/sides;
        vertices.push(Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b));
      }
    }
    for(let y=0;y<rows;y++)for(let x=0;x<sides;x++){
      const a=y*(sides+1)+x,b=a+sides+1;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
    const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(program,'aPosition');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,3,gl.FLOAT,false,0,0);
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    count=indices.length;
    uniforms=Object.fromEntries(['uTime','uAspect','uTouch','uPointer','uColor'].map(n=>[n,gl.getUniformLocation(program,n)]));
    gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);
  } catch(e) { console.warn('Orb: fallback',e);fallback();return; }
  const colors=[[.89,.024,.08],[.96,.24,.065],[.16,.40,.94],[.52,.17,.82],[.89,.024,.08]];
  let active=false,visible=false,frame=0,last=0,time=0,px=0,py=0,tx=0,ty=0,strength=0,target=0,aspect=1,failed=false;
  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const dpr=Math.min(devicePixelRatio||1,coarse.matches?1.2:1.6,Math.sqrt((coarse.matches?240000:650000)/(w*h)));
    canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));
    aspect=w/h;gl.viewport(0,0,canvas.width,canvas.height);
    if(!active&&!failed)draw();
  }
  function draw(){
    const phase=motion.matches?0:(time/7)%4;
    const k=Math.floor(phase),fraction=phase-k;
    const blend=Math.min(1,Math.max(0,(fraction-.58)/.42)),s=blend*blend*(3-2*blend);
    const c=colors[k].map((v,i)=>v+(colors[k+1][i]-v)*s);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(uniforms.uTime,time);gl.uniform1f(uniforms.uAspect,aspect);gl.uniform1f(uniforms.uTouch,strength);
    gl.uniform2f(uniforms.uPointer,px,py);gl.uniform3fv(uniforms.uColor,c);
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
    if(!root.classList.contains('orb-live'))root.classList.add('orb-live');
  }
  function tick(now){
    frame=0;if(!active)return;
    const interval=coarse.matches?32:16;
    if(!last||now-last>=interval){
      const dt=last?Math.min((now-last)/1000,.07):.016;last=now;time+=dt;
      const ease=1-Math.exp(-dt*7);
      px+=(tx-px)*ease;py+=(ty-py)*ease;strength+=(target-strength)*ease;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    active=visible&&!document.hidden&&!motion.matches&&!failed;
    if(active&&!frame){last=0;frame=requestAnimationFrame(tick);}
    if(!active&&frame){cancelAnimationFrame(frame);frame=0;}
    if(motion.matches&&!failed){time=0;px=py=strength=0;draw();}
  }
  function pointer(e){
    if(motion.matches)return;
    if(e.pointerType==='touch'&&e.buttons===0&&e.type==='pointermove')return;
    const r=canvas.getBoundingClientRect();
    tx=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1));
    ty=Math.max(-1,Math.min(1,1-(e.clientY-r.top)/r.height*2));
    target=e.pointerType==='touch'?1:.82;
  }
  function release(){target=0;tx=ty=0;}
  canvas.addEventListener('pointermove',pointer,{passive:true});
  canvas.addEventListener('pointerdown',pointer,{passive:true});
  ['pointerleave','pointerup','pointercancel'].forEach(event=>canvas.addEventListener(event,release,{passive:true}));
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;root.classList.remove('orb-live');sync();fallback();});
  new ResizeObserver(size).observe(canvas);
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:.1}).observe(root);
  else{visible=true;sync();}
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  size();
})();
