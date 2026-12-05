// The basement cabinet is also loadable as a single classic script in the game.
window.BasementProps = (() => {
  'use strict';
  const P = { stone:'#6c7486', stoneDark:'#3f4659', paper:'#dad4c1', ink:'#06080e',
    glow:'#ffb34b', brass:'#d1a14b', wood:'#5c3b24', woodDark:'#36210f',
    woodLight:'#8a5f3a', felt:'#4e2522', plaster:'#c9bd9c', glass:'#121826' };
  const pieces = [];
  function mix(a,b,u) {
    return '#' + [1,3,5].map(i => {
      const v = parseInt(a.slice(i,i+2),16), w = parseInt(b.slice(i,i+2),16);
      return Math.round(v+(w-v)*u).toString(16).padStart(2,'0');
    }).join('');
  }
  function mulberry(a) {
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function path(points, closed=true) {
    if (typeof points === 'string') return new Path2D(points);
    const p = new Path2D();
    points.forEach(([x,y],i) => i ? p.lineTo(x,y) : p.moveTo(x,y));
    if (closed) p.closePath();
    return p;
  }
  function box(x,y,w,h) { const p=new Path2D(); p.rect(x,y,w,h); return p; }
  function fill(c,p,color) { c.fillStyle=color; c.fill(p); }
  function ink(c,p,width=3,color=P.ink) { c.strokeStyle=color; c.lineWidth=width; c.stroke(p); }
  function hatch(c,p,w,h) {
    c.save(); c.clip(p);
    for(let x=-h;x<w;x+=6) ink(c,path([[x,0],[x+h,h]],false),0.9,'rgba(6,8,14,.38)');
    c.restore();
  }
  function shade(c,p,color,w,h) { fill(c,p,mix(color,P.ink,.32)); hatch(c,p,w,h); }
  function mottle(c,p,rng,w,h,n=30) {
    c.save(); c.clip(p); c.fillStyle='rgba(218,212,193,.24)';
    for(let i=0;i<n;i++) c.fillRect(rng()*w,rng()*h,1+rng()*2,1);
    c.restore();
  }
  // Draw in local pixels: top of back rim at 0, top of front face at 18, floor at H.
  // A four-pixel field around this local drawing contains the outer paper cut.
  function add(spec,paint) {
    const [cx] = spec.cells;
    const W = spec.artWidth ?? cx*110, H = Math.round(spec.heightUnits*110)+18;
    const w=W+8, h=H+8, seed=Array.from(spec.id).reduce((s,ch)=>Math.imul(s,31)+ch.charCodeAt(0)|0,17);
    pieces.push({...spec, w,h,ppu:110,anchor:[4,H+4],tiles:spec.tiles ?? {x:false,y:false},
      draw(c) {
        c.save(); c.translate(4,4); c.lineJoin='round'; c.lineCap='round';
        // Clip joinable tiles on their exact cell boundaries, including pen strokes.
        if(spec.tiles?.x) {
          c.beginPath(); c.rect(0,-4,W,H+(spec.tiles.y?4:8)); c.clip();
        }
        paint(c,W,H,mulberry(seed)); c.restore();
      }
    });
  }

  // Joinery, packing and storage. y=18 is the front edge of a horizontal top.
  {
    const timber = mix(P.woodLight,P.plaster,.32);
    const cut = mix(P.woodLight,P.paper,.5);
    const rail = mix(P.wood,P.woodLight,.56);
    const leather = mix(P.felt,P.woodLight,.45);

    function stroke(c,points,width=1,color=P.ink) {
      ink(c,path(points,false),width,color);
    }
    function part(c,p,color,width=2) { fill(c,p,color); ink(c,p,width); }
    function cutout(c,p,color) { ink(c,p,6,P.paper); part(c,p,color,2.8); }
    function woodgrain(c,x,y,w,h,rng,rows) {
      for(let n=0;n<rows;n++) {
        const start=x+rng()*w*.7, level=y+2+rng()*Math.max(1,h-4);
        const span=(w-(start-x))*(.15+.7*rng());
        stroke(c,[[start,level],[start+span*.56,level-.75],[start+span,level+.4]],.65,
          n%3 ? 'rgba(54,33,15,.48)' : 'rgba(218,212,193,.52)');
      }
    }
    function nail(c,x,y) {
      c.fillStyle=P.ink;c.beginPath();c.arc(x,y,1.25,0,2*Math.PI);c.fill();
      c.fillStyle=P.plaster;c.fillRect(x+.1,y-.9,.7,.7);
    }
    function board(c,x,y,w,h,color,rng) {
      part(c,box(x,y,w,h),color,1.65);
      stroke(c,[[x+1,y+1.8],[x+w-1,y+1.8]],.85,cut);
      woodgrain(c,x,y,w,h,rng,Math.ceil(w/18));
    }
    function stencil(c,text,x,y,size,color=P.woodDark) {
      c.fillStyle=color;c.font='bold '+size+'px Georgia,serif';c.fillText(text,x,y);
    }
    function lid(c,W,rng,color=cut) {
      part(c,box(0,0,W,18),color,2);
      for(const y of [6,12])stroke(c,[[0,y],[W,y]],.85,rail);
      woodgrain(c,1,1,W-2,16,rng,10);
    }
    function ropeHandle(c,x,y) {
      const loop=path(`M${x} ${y} q2 13 12 12 q9 -1 12 -12`);
      ink(c,loop,5.2);ink(c,loop,2.8,P.plaster);
      for(let i=0;i<3;i++)stroke(c,[[x+7+i*4,y+8.5],[x+8+i*4,y+12.5]],.9,rail);
      nail(c,x,y);nail(c,x+24,y);
    }
    function corner(c,variant,W,H) {
      if(variant!=='left' && variant!=='right')return;
      const x=variant==='left'?1.5:W-1.5;
      stroke(c,[[x,2],[x,H-2]],2,P.paper);
    }
    function packingCrate(c,W,H,rng,variant) {
      const body=box(0,0,W,H);
      cutout(c,body,timber);
      const bay=H-18;
      for(let i=0;i<4;i++)board(c,0,18+i*bay/4,W,bay/4,mix(timber,P.wood,i%2*.1),rng);
      shade(c,path([[0,18],[17,18],[12,H],[0,H]]),timber,W,H);
      const forward=variant==='mid-b'||variant==='right';
      const brace=forward?[[3,29],[12,23],[W-2,H-16],[W-13,H-12]]:[[4,H-14],[4,H-28],[W-10,23],[W-2,29]];
      part(c,path(brace),cut,1.8);
      stroke(c,forward?[[13,32],[W-12,H-22]]:[[11,H-26],[W-13,32]],.85,rail);
      lid(c,W,rng);board(c,0,18,W,11,rail,rng);board(c,0,H-12,W,12,rail,rng);
      for(const x of [5,W-5])for(const y of [23,H-6])nail(c,x,y);
      const x=forward?18:63;
      ropeHandle(c,forward?65:19,39);
      stencil(c,({left:'N.H.S.','mid-a':'ST. J.','mid-b':'No. 8',right:'N.B.'})[variant],x-3,H-29,12);
      if(variant==='left'||variant==='right') {
        const post=variant==='left'?0:W-8;
        board(c,post,18,8,H-18,rail,rng);nail(c,post+4,23);nail(c,post+4,H-6);
      }
      corner(c,variant,W,H);
    }
    function trunk(c,W,H,rng,variant) {
      const tint=variant==='mid-b'?mix(P.stoneDark,P.wood,.42):mix(leather,P.ink,.14);
      cutout(c,box(0,0,W,H),tint);
      part(c,box(0,0,W,18),mix(tint,P.plaster,.35),2);
      shade(c,path([[0,18],[13,18],[9,H],[0,H]]),tint,W,H);
      mottle(c,box(1,19,W-2,H-20),rng,W,H,75);
      board(c,0,41,W,7,rail,rng);
      for(const x of [15,W-25]) {
        part(c,box(x,0,10,H),P.woodDark,1.7);
        stroke(c,[[x+7,1],[x+7,17],[x+7,H-2]],1.25,rail);
        for(const y of [18,48,H-7])nail(c,x+5,y);
        part(c,box(x-1,45,12,11),P.brass,1.5);
        part(c,box(x+2,48,6,4),P.woodDark,.9);
      }
      part(c,box(46,36,18,16),P.brass,1.8);stroke(c,[[55,42],[55,48]],2.5);
      ink(c,path('M38 58 Q53 73 72 58'),5);ink(c,path('M38 58 Q53 73 72 58'),2,rail);
      const tagX=variant==='mid-a'?28:55;
      const tag=path([[tagX,84],[tagX+28,80],[tagX+30,93],[tagX+2,97]]);
      part(c,tag,P.plaster,1.3);
      stroke(c,[[tagX+5,88],[tagX+23,85]],1.5,rail);
      stroke(c,[[tagX+6,91],[tagX+17,89]],.85,rail);
      for(const x of [0,W-12]) {
        part(c,path([[x,H-14],[x+12,H-12],[x+12,H],[x,H]]),mix(P.brass,rail,.4),1.3);
        nail(c,x+6,H-6);
      }
      corner(c,variant,W,H);
    }
    function parcel(c,x,y,w,h) {
      const p=path([[x,y+5],[x+6,y+1],[x+w-8,y],[x+w,y+4],[x+w-2,y+h],[x+1,y+h]]);
      cutout(c,p,P.plaster);
      fill(c,path([[x+1,y+5],[x+7,y+2],[x+10,y+h-2],[x+2,y+h-1]]),mix(P.plaster,rail,.4));
      stroke(c,[[x+3,y+5],[x+w-4,y+4]],1,rail);
      for(const u of [.26,.7])stroke(c,[[x+w*u+3,y+1],[x+w*u,y+5],[x+w*u+1,y+h]],1.6,P.wood);
    }
    function shelving(c,W,H,rng,variant) {
      const levels=[18,Math.round(H*.39),Math.round(H*.67),H-14];
      const left=variant==='left',right=variant==='right';
      const rear=path([[5,H-12],[8,H-24],[W-13,18],[W-5,18],[W-7,27]]);
      cutout(c,rear,rail);
      for(const x of [left?5:0,right?W-13:W-8])cutout(c,box(x,0,8,H-9),P.wood);
      for(const y of levels) {
        cutout(c,box(0,y-18,W,18),cut);
        woodgrain(c,0,y-17,W,16,rng,12);
        board(c,0,y-1,W,9,rail,rng);
      }
      const index=['left','mid-a','mid-b','right'].indexOf(variant);
      parcel(c,24+index*26,levels[1]-22,52+index*3,20);
      parcel(c,index%2?38:133,levels[index%2?3:2]-29,45,27);
      for(const x of [0,W-(right?12:6)]) {
        const span=x===0?(left?12:6):(right?12:6);
        cutout(c,box(x,18,span,H-18),rail);
        stroke(c,[[x+span-2,20],[x+span-2,H-2]],1,cut);
        for(const y of levels)nail(c,x+span/2,y+3);
      }
      corner(c,variant,W,H);
    }

    const runs=[
      ['crate','Packing crate',1,'crate',1,packingCrate,true,'The Society could pack heavy specimens between straw in a nailed wooden shipping crate.'],
      ['trunk','Steamer trunk',1,'crate',1,trunk,true,'A flat-topped travelling trunk could carry collecting equipment by rail or steamship.'],
      ['rack','Storage bay',2,'tall',2.15,shelving,false,'An open timber rack keeps wrapped museum stores off the cellar floor.']
    ];
    const variants={left:'left end','mid-a':'middle A','mid-b':'middle B',right:'right end'};
    for(const [family,name,cx,height,heightUnits,paint,stackable,note] of runs) {
      for(const [variant,label] of Object.entries(variants)) {
        add({id:family+'-'+variant,name:name+' · '+label,family,variant,cells:[cx,1],
          height,heightUnits,role:'wall',tiles:{x:true,y:stackable},note},
          (c,W,H,rng)=>paint(c,W,H,rng,variant));
      }
    }

    add({id:'half-crate',name:'Shallow packing box',cells:[1,1],height:'low',heightUnits:.42,
      role:'step',note:'Shallow wooden boxes hold smaller collecting trays for transport.'},(c,W,H,rng)=>{
      cutout(c,box(0,0,W,H),timber);lid(c,W,rng);
      board(c,0,18,W,H-18,timber,rng);
      for(const x of [1,W-12]){board(c,x,18,11,H-18,rail,rng);nail(c,x+5,23);nail(c,x+5,H-5);}
      const opening=path('M41 30 Q41 27 45 27 H66 Q71 27 70 31 Q69 35 66 35 H45 Q41 35 41 30Z');
      part(c,opening,P.woodDark,1.5);
      stroke(c,[[1,H-8],[W-1,H-8]],1,rail);
    });
    for(const direction of ['right','left']) {
      add({id:'ramp-'+direction,name:'Cleated ramp · rises '+direction,cells:[2,1],
        height:'crate',heightUnits:1,role:'ramp',note:'A cleated timber ramp lets porters ease a packing case up to a loading platform.'},
        (c,W,H,rng)=>{
          const x=u=>direction==='right'?u:W-u;
          const top=u=>H-18-u*(H-18)/W;
          const slope=(u,dy)=>[x(u),top(u)+dy];
          const bearer=box(0,H-5,W,5);
          cutout(c,bearer,rail);
          for(const u of [36,94,154,211]){
            const upright=path([slope(u,18),slope(u+8,18),[x(u+8),H-4],[x(u),H-4]]);
            cutout(c,upright,rail);hatch(c,upright,W,H);
          }
          const stringer=path([slope(0,12),slope(W,12),slope(W,28),[x(21),H],[x(0),H]]);
          cutout(c,stringer,rail);hatch(c,stringer,W,H);
          const deck=path([slope(0,0),slope(W,0),slope(W,18),slope(0,18)]);
          ink(c,deck,6,P.paper);
          part(c,path([slope(0,0),slope(W,0),slope(W,18),slope(0,18)]),timber);
          for(const d of [6,12])stroke(c,[slope(0,d),slope(W,d)],1,rail);
          for(let u=12;u<W-4;u+=26){
            part(c,path([slope(u,0),slope(u+5,0),slope(u+5,17),slope(u,17)]),cut,1.2);
            nail(c,x(u+2),top(u+2)+5);
            stroke(c,[slope(u+8,9),slope(u+13+rng()*6,8.6)],.7,rail);
          }
        });
    }
    add({id:'bridge',name:'Loose plank bridge',cells:[2,1],height:'low',heightUnits:.09,
      role:'platform',note:'Stout spare boards can span a short gap between two loading platforms.'},(c,W,H,rng)=>{
      cutout(c,box(0,0,W,H),rail);lid(c,W,rng);
      board(c,0,18,W,H-18,timber,rng);
      for(const x of [9,W-9])for(const y of [4,9,15])nail(c,x,y);
    });
    add({id:'pallets',name:'Loading skids',cells:[1,1],height:'low',heightUnits:.32,
      role:'step',note:'Stacked wooden skids keep heavy freight above a damp cellar floor.'},(c,W,H,rng)=>{
      for(const y of [H-18,H-37]) {
        for(const x of [4,49,W-16])cutout(c,box(x,y+4,12,14),rail);
        cutout(c,box(0,y,W,7),timber);woodgrain(c,2,y,W-4,7,rng,5);
      }
      lid(c,W,rng);
      for(const x of [27,54,81])stroke(c,[[x,0],[x,17]],2,P.woodDark);
    });
    add({id:'frames',name:'Leaning picture frames',cells:[1,1],height:'low',heightUnits:.43,
      role:'obstacle',note:'Framed teaching illustrations could wait in the stacks between displays.'},(c,W,H,rng)=>{
      function frame(pts,color) {
        const p=path(pts),cx=pts.reduce((n,v)=>n+v[0],0)/4,cy=pts.reduce((n,v)=>n+v[1],0)/4;
        cutout(c,p,color);
        const inner=path(pts.map(([x,y])=>[cx+(x-cx)*.84,cy+(y-cy)*.78]));
        part(c,inner,P.plaster,1.8);return inner;
      }
      frame([[9,3],[82,1],[74,H-6],[1,H-4]],P.woodDark);
      frame([[23,8],[W-1,10],[W-8,H-2],[14,H-4]],rail);
      const front=frame([[8,18],[72,20],[65,H],[1,H-1]],P.brass);
      c.save();c.clip(front);
      stroke(c,[[11,H-13],[24,H-20],[32,H-17],[45,H-28],[61,H-17]],1.5,rail);
      stroke(c,[[13,H-10],[35,H-12],[56,H-10]],.9,rail);c.restore();
      woodgrain(c,28,10,57,4,rng,3);
    });
  }

  // Objects kept on the basement floor. Large shadow shapes carry at game scale;
  // finer cuts, timber grain and marks on the labels appear on closer inspection.
  {
    function landmark(id,name,width,height,heightUnits,note,draw) {
      add({ id,name,cells:[width,1],height,heightUnits,role:'landmark',note },draw);
    }
    function cut(c,d,colour,border=false) {
      const p=path(d);
      if(border) ink(c,p,6,P.paper);
      fill(c,p,colour); ink(c,p,2.3);
      return p;
    }
    function mark(c,d,colour=P.ink,width=1.3) { ink(c,path(d),width,colour); }
    function linePair(c,d) { mark(c,d,P.ink,3.6); mark(c,d,'#d1af76',1.6); }
    function oval(c,x,y,rx,ry,colour) {
      c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fillStyle=colour; c.fill();
    }
    function base(c,w,h,depth=15) {
      const y=h-depth;
      cut(c,[[1,y],[8,y-8],[w-7,y-8],[w-1,y],[w-1,h-1],[1,h-1]],P.woodLight,true);
      cut(c,[[1,y],[w-1,y],[w-1,h-1],[1,h-1]],P.wood);
      mark(c,`M8 ${y+4} q17 -2 36 0 m12 1 q27 -3 43 0`,'#aa8252',1);
      for(const x of [8,w-8]) oval(c,x,h-6,1.7,1.2,P.ink);
    }
    function tag(c,x,y,angle=0) {
      c.save(); c.translate(x,y); c.rotate(angle);
      cut(c,'M0 0 L16 0 L16 10 L0 10 L-3 5 Z',P.paper);
      oval(c,0,5,1,1,P.ink);
      mark(c,'M4 3.5 h8 M4 6.5 h5',P.wood,0.9); c.restore();
    }
    landmark('whale-vertebra','Fundy whale vertebra',1,'crate',1,
      'A whale vertebra from the Bay of Fundy rests on a timber block for comparative anatomy.',(c,W,H,rng)=>{
      base(c,W,H,20);
      const outline='M34 95 Q32 87 33 77 Q24 76 6 68 Q0 66 2 59 Q3 55 12 56 L34 61 Q33 51 40 42 Q48 29 49 9 Q50 0 57 2 Q64 4 61 19 L61 36 Q76 44 78 61 L99 51 Q106 48 108 55 Q111 62 98 68 L79 78 Q84 94 73 101 Q62 109 47 104 Q38 103 34 95 Z';
      const bone=cut(c,outline,'#d9c9a4',true);
      shade(c,path('M3 62 Q16 71 36 69 Q35 57 43 48 Q49 41 52 32 Q45 56 45 66 Q39 83 48 99 L59 105 Q36 106 34 93 L33 77 Q15 73 3 66Z'),'#c3b18d',W,H);
      cut(c,'M46 61 Q48 51 55 46 Q63 49 68 60 Q58 57 46 61Z','#51473b');
      const end=cut(c,'M39 72 Q43 59 59 61 Q77 62 79 78 Q82 94 68 100 Q53 105 43 97 Q35 87 39 72Z','#bdad8a');
      mark(c,'M43 88 Q39 65 58 65 Q74 65 76 79','#f0e4bf',2.4);
      c.save(); c.clip(end);
      for(let i=0;i<82;i++) oval(c,37+rng()*45,60+rng()*42,.6+rng()*1.4,.5+rng()*1.2,i%4?'#8d795d':'#ecddba');
      c.restore(); mottle(c,bone,rng,W,H,40);
      mark(c,'M62 42 q10 7 12 16 M82 65 l17 -8 M13 61 l14 4','#a18d70',1.6);
      tag(c,80,109,.04);
    });

    const covers=[
      {id:'high',name:'High-shouldered',linen:'#c4b698',
       cloth:'M3 99 Q10 87 18 49 Q22 32 45 30 Q65 29 79 10 Q87 -1 110 2 Q128 1 139 15 Q152 29 177 31 Q200 32 203 53 L217 101 Q205 109 191 103 Q178 111 163 104 Q150 110 132 106 Q113 113 94 105 Q77 110 58 104 Q40 109 30 102 Q14 108 3 99Z',
       shadow:'M3 99 Q14 72 19 49 Q26 35 43 33 L28 88 L47 79 L34 101 L18 105Z M67 102 L88 42 L82 88 L100 101 L91 106Z M153 32 L174 45 L192 96 L171 74Z',
       folds:'M48 35 Q47 57 37 74 M107 11 Q127 14 134 31 M132 82 l12 19 M182 44 l13 37',
       tie:'M59 29 Q58 48 52 68 L43 105 M152 25 Q155 62 165 106'},
      {id:'twin',name:'Twin-peaked',linen:'#abae9d',
       cloth:'M3 100 Q15 72 18 49 Q23 17 42 8 Q52 1 69 8 Q83 12 91 33 Q106 49 123 38 Q137 31 146 14 Q152 1 169 2 Q188 4 190 27 L207 63 L217 101 Q208 107 193 103 Q174 111 152 104 Q132 110 110 105 Q88 112 64 104 Q50 110 35 103 Q16 109 3 100Z',
       shadow:'M3 100 L20 45 Q26 18 42 11 L33 61 L25 88 L46 64 L34 102 L18 105Z M78 19 Q93 48 112 42 L125 37 L116 70 L97 99 L105 54Z M164 40 L186 97 L172 83Z',
       folds:'M54 15 Q65 13 73 23 M52 44 l-9 34 M132 49 l-14 43 M180 18 l9 41 M191 69 l10 24',
       tie:'M70 9 Q75 37 70 62 L61 106 M147 14 Q144 56 151 104'}
    ];
    for(const s of covers) landmark('covered-pallet-'+s.id,s.name+' covered pallet',2,'crate',1,
      'A tied dust sheet keeps cellar grit off bulky material waiting to go on display.',(c,W,H,rng)=>{
      base(c,W,H,13);
      const cloth=cut(c,s.cloth,s.linen,true);
      c.save(); c.clip(cloth);
      shade(c,path(s.shadow),s.linen,W,H);
      mark(c,s.folds,mix(s.linen,P.wood,.45),1.7);
      mottle(c,cloth,rng,W,H,160);
      linePair(c,'M0 65 Q54 76 106 69 Q163 64 217 70');
      linePair(c,s.tie); c.restore();
      linePair(c,'M51 69 q-9 -10 -12 -5 q0 5 13 6 q4 -10 8 -6 q2 4 -8 6 l-5 12');
    });

    landmark('moose-antlers','Moose antlers on a crate',1,'crate',1,
      'A moose antler rack awaits mounting as a New Brunswick mammal specimen.',(c,W,H)=>{
      base(c,W,H,34);
      mark(c,'M8 102 h94 M9 112 h92','#3c291e',1);
      cut(c,'M4 93 l10 0 21 31 -11 0Z','#906d44'); cut(c,'M83 94 h10 l-18 29 h-11Z','#906d44');
      const palm='M53 86 Q47 75 36 68 Q20 59 12 44 L3 27 Q0 17 4 17 L15 32 L10 11 Q10 5 13 7 L23 29 L23 5 Q23 1 26 2 L33 26 L39 6 Q41 3 42 6 L40 33 L47 22 Q51 18 50 24 Q48 39 36 49 Q29 55 39 61 Q53 69 58 83Z';
      cut(c,palm,'#ad8b60',true);
      mark(c,'M12 33 Q21 51 34 55 M26 28 Q30 41 33 45 M39 31 L35 42','#75583d',1.5);
      c.save(); c.translate(111,-1);c.scale(-1,.94);
      cut(c,palm,'#c9a373',true);
      mark(c,'M8 27 Q17 47 31 53 M24 18 l6 23 M39 30 l-5 13','#826344',1.6);
      c.restore();
      cut(c,'M46 77 Q53 74 61 77 L67 85 L61 95 L53 99 L46 90Z','#d4bf98');
      tag(c,40,101,-.05);
    });

    landmark('sheeted-mount','Sheeted mount with a visible hoof',1,'tall',2.05,
      'A calico cover protects a mounted hoofed mammal while its plinth is in storage.',(c,W,H,rng)=>{
      base(c,W,H,15);
      cut(c,'M64 191 L79 193 L77 211 L83 220 L70 222 L64 217Z','#71543e',true);
      cut(c,'M67 211 L77 209 L84 219 Q80 224 63 221Z','#352d29');
      const cloth=cut(c,'M4 202 Q9 163 10 119 Q9 98 18 84 Q26 75 28 46 Q30 29 45 25 L51 12 Q54 1 62 2 Q70 3 75 12 Q89 15 88 26 Q88 34 74 42 Q68 52 79 73 Q96 90 96 115 Q94 155 106 201 Q94 208 82 201 Q70 198 60 208 Q48 218 35 210 Q25 205 16 211Z','#c3b7a0',true);
      c.save();c.clip(cloth);
      shade(c,path('M3 209 L12 109 Q12 93 23 80 L34 49 L29 91 Q16 136 20 173 L34 123 L24 203Z M37 211 L51 98 L55 159 L66 191 L55 209Z M78 38 L67 51 L76 72 L60 59 L60 47Z'),'#c3b7a0',W,H);
      mark(c,'M54 16 q8 -6 15 2 M43 36 q10 -6 16 -6 M81 94 q-3 36 7 76 M41 127 l-6 60 M86 179 l7 17','#948673',1.7);
      mottle(c,cloth,rng,W,H,140);
      c.setLineDash([3,4]);mark(c,'M0 197 Q10 207 17 203 Q27 198 37 204 Q49 211 60 202 Q71 192 83 195 Q96 203 108 194','#786d61',1);c.restore();
      tag(c,42,H-13,0);
    });

    landmark('specimen-trolley','Specimen jars on a trolley',1,'low',.47,
      'Stoppered glass jars travel on a low trolley so the staff can move wet specimens together.',(c,W,H)=>{
      for(const x of [15,89]) { oval(c,x,H-7,7,7,P.paper); oval(c,x,H-7,5.6,5.6,P.ink); oval(c,x,H-7,2,2,P.brass); }
      cut(c,'M2 43 L10 37 L103 37 L108 42 L106 55 L3 56Z',P.woodLight,true);
      mark(c,'M3 44 L107 43',P.ink,2.4);
      function jar(x,y,w,h,tint,specimen) {
        c.save();c.translate(x,y);c.scale(w/26,h/39);
        const vessel='M6 5 L20 5 L20 10 Q24 12 25 15 L25 34 Q25 38 22 39 L4 39 Q1 38 1 34 L1 15 Q2 12 6 10Z';
        const p=path(vessel);
        ink(c,p,4,P.paper);fill(c,p,'rgba(164,192,178,.40)');
        c.save();c.clip(p);
        fill(c,path('M0 16 Q6 14 13 16 Q20 18 27 15 L28 40 H0Z'),tint);
        mark(c,'M-1 16 Q5 14 13 16 Q19 18 27 15','#66776a',1);
        cut(c,specimen,'#847968'); c.restore();
        ink(c,p,1.7);
        cut(c,'M5 2 Q12 0 21 2 L20 8 L6 8Z','#ae8960');
        mark(c,'M4 18 v9 M22 19 v10','#efe5cc',1.7);
        cut(c,'M7 27 L20 26 L20 33 L7 34Z',P.paper);mark(c,'M9 30 l8 -1',P.wood,1);c.restore();
      }
      jar(5,9,26,33,'rgba(159,143,72,.52)','M9 24 Q6 16 13 20 Q20 22 16 26 Q12 23 9 24Z');
      jar(35,1,31,42,'rgba(164,117,58,.48)','M7 24 Q14 15 18 20 L23 17 L21 25 L18 23 Q12 30 7 24Z');
      jar(73,11,27,32,'rgba(119,144,113,.55)','M7 23 Q8 16 15 18 Q23 21 16 26 Q11 30 7 23Z');
    });

    landmark('chart-barrel','Charts in a stave barrel',1,'low',.48,
      'Rolled survey maps and coastal charts stand upright in a barrel between uses.',(c,W,H)=>{
      cut(c,'M19 30 Q52 18 93 29 L88 60 Q87 68 57 69 Q28 69 22 62Z','#9f7850',true);
      cut(c,'M19 30 Q48 18 93 29 Q86 39 49 38 Q27 37 19 30Z','#463728');
      function roll(x,y,angle,length,tone) {
        c.save(); c.translate(x,y); c.rotate(angle);
        cut(c,`M-5 0 Q0 -4 7 0 L7 ${length} L-5 ${length}Z`,tone,true);
        oval(c,.8,0,5.7,2.2,P.ink);oval(c,1,0,3.7,1.2,'#bdad8f');
        mark(c,`M3 4 v${length-6}`,'#ad997c',1);
        mark(c,'M-5 16 q6 2 12 0',P.wood,2);c.restore();
      }
      roll(11,10,-.52,35,'#c3b694'); roll(38,5,-.19,32,'#e0cfab');
      roll(56,8,.10,27,'#d7c298'); roll(88,5,.47,37,'#dfd4b4'); roll(100,15,.68,31,'#cab995');
      cut(c,'M19 30 Q53 42 93 29 L89 61 Q84 69 56 69 Q27 69 22 61Z','#99734c');
      for(const x of [27,38,53,69,84])mark(c,`M${x} 36 l${(55-x)*.10} 28`,'#5e442d',1.8);
      for(const y of [35,54])cut(c,`M21 ${y} Q54 ${y+12} 92 ${y-1} l-1 4 Q55 ${y+17} 22 ${y+5}Z`,'#595950');
    });

    landmark('wrapped-case','Glass case in sacking',2,'crate',1,
      'Sacking and twine cushion the corners of a glass exhibition case in storage.',(c,W,H)=>{
      base(c,W,H,12);
      cut(c,'M4 18 L16 3 L205 3 L217 18 L216 111 L4 111Z','#9b8b69',true);
      cut(c,'M15 22 L205 21 L205 99 L15 100Z','#718785');
      fill(c,path('M15 22 H205 V45 L15 88Z'),'#536763');
      fill(c,path('M40 97 L133 22 L155 22 L62 97Z'),'#a4b3a3');
      fill(c,path('M66 97 L160 22 L166 22 L72 97Z'),'#c2c8b5');
      mark(c,'M11 18 H210 M14 105 H206 M109 21 V100',P.wood,4);
      const bag=cut(c,'M2 18 L15 2 L79 1 Q62 14 53 28 L36 53 L28 51 L19 67 L7 60 L3 67Z','#baa785',true);
      shade(c,path('M4 21 L19 12 L12 53 L23 40 L18 62 L7 59 L4 66Z'),'#aba083',W,H);
      hatch(c,bag,36,22);
      cut(c,'M152 3 L204 1 L218 18 L217 105 L204 97 L199 81 L183 72 L179 48 L168 42Z','#c7b392',true);
      mark(c,'M161 8 q12 5 18 23 M199 13 q-7 22 4 48 M185 47 l4 18','#958465',1.8);
      linePair(c,'M29 0 L23 18 L34 110 M184 2 L194 18 L186 111 M3 70 Q112 76 216 64');
      tag(c,162,73,-.12);
    });

    landmark('ship-model','Ship model in an open crate',2,'crate',1,
      'A model of a sailing ship illustrates the shipbuilding trade of the port of Saint John.',(c,W,H,rng)=>{
      cut(c,'M3 80 L14 65 L206 65 L218 82 L218 125 L2 126Z',P.woodLight,true);
      cut(c,'M7 81 L15 69 L203 69 L212 82Z',P.woodDark);
      // Rigging and furled canvas rise above the open crate. The exposed hull
      // crosses the back rim, with its keel disappearing behind the front slats.
      for(const [x,y,len] of [[80,18,50],[127,3,63],[157,26,42]]) {
        mark(c,`M${x} ${y} l4 ${len+10}`,P.paper,5);
        mark(c,`M${x} ${y} l4 ${len+10}`,P.woodDark,2.5);
        mark(c,`M${x} ${y+4} L${x-27} 73 M${x} ${y+4} L${x+23} 74`,P.ink,1);
        for(const [level,span] of [[12,12],[26,18]]) {
          const y0=y+level;
          cut(c,`M${x-span} ${y0} q${span} 1 ${span*2} -2 l-2 4 q-6 3 -11 1 q-8 5 -16 1Z`,'#cfc2a2');
        }
      }
      mark(c,'M22 57 L55 72 M21 58 L127 8 M35 65 L80 21',P.woodDark,1.4);
      cut(c,'M31 60 Q98 78 176 60 L187 54 L183 67 Q173 81 156 84 L65 83 Q48 80 31 60Z','#583d30',true);
      mark(c,'M44 68 Q111 82 177 65','#c3a274',2);
      cut(c,'M2 86 L217 85 L217 126 L2 126Z','#946b43',true);
      for(const y of [99,113]) mark(c,`M3 ${y} q55 -1 112 0 t102 -1`,P.woodDark,1.5);
      for(let i=0;i<17;i++) {
        const x=8+rng()*179,y=89+rng()*34;
        mark(c,`M${x} ${y} q8 -1 16 0`,'#735234',.8);
      }
      for(const x of [9,196]) {
        cut(c,`M${x} 84 h12 v42 h-12Z`,'#af875a');
        for(const y of [89,119])oval(c,x+6,y,1.5,1.5,P.ink);
      }
      tag(c,99,97,-.07);
    });
  }

  // Floor dressing. The empty cell footprint leaves the aisle passable.
  function dressing(id, name, artWidth, heightUnits, note, paint) {
    add({id,name,artWidth,heightUnits,note,cells:[0,0],height:'low',role:'dressing'},paint);
  }

  dressing('spilled-straw','Spilled packing straw',94,.1,
    'Loose packing straw cushions fragile specimens on the railway journey to the museum.',
    (c,W,H,rng) => {
      const stalks = [];
      for (let i=0;i<18;i++) {
        const x=11+rng()*69, y=7+rng()*12;
        const dx=9+rng()*13, dy=(rng()-.5)*14;
        stalks.push(path([[Math.max(1,x-dx),y+dy],[x,y],[Math.min(W-1,x+dx*.8),y-dy+2]],false));
      }
      for (const stalk of stalks) ink(c,stalk,4.3,P.paper);
      stalks.forEach((stalk,i) => {
        ink(c,stalk,2.8,P.woodDark);
        ink(c,stalk,1.4,i%3 ? '#c29854' : '#dec28a');
      });
    });

  dressing('rope-coil','Loose rope coil',80,.12,
    'Hemp rope secures cases on the museum handcart and lies coiled after unloading.',
    c => {
      const coil=path('M33 16 C42 11 51 14 49 17 C47 22 26 22 23 17 C18 11 36 6 51 9 C67 12 58 23 41 25 C23 28 7 23 9 16 C12 5 43 1 60 7 C72 12 68 21 58 24 Q53 27 57 28 Q62 30 76 23');
      ink(c,coil,8,P.paper);
      ink(c,coil,6.1,P.woodDark);
      ink(c,coil,3.9,'#b08b54');
      c.save(); c.setLineDash([1.1,4]);
      ink(c,coil,3.4,'#705135'); c.restore();
      ink(c,path('M66 9 Q56 4 46 5'),1.1,'#e0c48d');
    });

  dressing('fallen-tag','Fallen label tag',67,.07,
    'A string tag carries a case number so the storeroom keeper can match a shipment to its entry.',
    c => {
      const string=path('M29 14 C16 2 4 8 8 14 C15 22 17 2 2 7');
      ink(c,string,3.7,P.paper); ink(c,string,1.6,P.wood);
      const tag=path([[21,13],[29,7],[61,1],[65,14],[32,23],[24,20]]);
      ink(c,tag,5,P.paper); fill(c,tag,'#c9b689'); ink(c,tag,2);
      fill(c,path([[24,18],[32,20],[64,12],[65,14],[32,23],[24,20]]),'#938365');
      c.save(); c.translate(33,15); c.rotate(-.23);
      ink(c,path('M0 0 H3 L1 4 M6 -2 Q10 -5 9 -1 L6 2 H10'),1.3);
      ink(c,path('M15 -4 H24 M15 -1 H23 M15 2 H20'),.8,P.wood);
      c.restore();
      fill(c,path('M30 13 a2 2 0 1 1 -4 0 a2 2 0 1 1 4 0'),P.woodDark);
    });

  dressing('hook-lantern','Lantern on a hook',40,.43,
    'An unlit hand lantern hangs from an iron hook ready to light a search in the cellar.',
    c => {
      const iron=path('M32 2 C23 -1 20 5 20 10 C20 16 28 16 28 10');
      ink(c,iron,6,P.paper); ink(c,iron,3.2,P.ink); ink(c,iron,1,P.stone);
      const bail=path('M9 29 C7 9 25 5 28 27');
      ink(c,bail,4,P.paper); ink(c,bail,2,P.ink);
      const body=path('M7 61 L6 57 L11 53 L9 33 L6 31 L9 27 L15 25 L16 20 L22 20 L23 25 L29 27 L32 31 L29 34 L28 53 L33 57 L32 61 Q21 65 7 61Z');
      ink(c,body,5.5,P.paper); fill(c,body,P.stoneDark); ink(c,body,2.6);
      fill(c,path('M13 33 L27 33 L25 51 Q20 54 14 51Z'),'#a6a99a');
      fill(c,path('M13 34 L17 34 L18 49 L14 51Z'),'#6c777a');
      ink(c,path('M16 34 L26 51 M26 34 L15 51'),1.5,P.woodDark);
      ink(c,path('M24 36 L23 41'),1.6,P.paper);
      fill(c,path('M16 51 Q20 45 23 51Z'),P.brass);
      ink(c,path('M10 29 Q23 30 28 28 M11 57 Q20 59 30 56'),1,P.brass);
    });

  return pieces;
})();
