// Teaching models for the museum. Each drawing occupies a transparent 240 × 180 field.
window.MuseumPieces = (() => {
  const ink = '#29241e', paper = '#d9ccb0', slate = '#52626a', gold = '#b98e55';
  function shape(ctx, geometry, colour, width = 2) {
    const outline = new Path2D(geometry);
    ctx.fillStyle = colour;
    ctx.fill(outline);
    stroke(ctx, outline, ink, width);
  }
  function stroke(ctx, geometry, colour = ink, width = 1.4) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke(typeof geometry === 'string' ? new Path2D(geometry) : geometry);
  }

  function scallop(ctx) {
    shape(ctx, 'M110 144 L92 148 L95 128 Q68 118 45 82 Q35 68 44 61 Q43 50 55 48 Q55 37 67 38 Q72 25 85 30 Q94 16 106 25 Q118 13 131 24 Q144 15 154 29 Q167 24 174 38 Q189 36 192 50 Q205 51 201 65 Q212 71 201 85 Q177 120 143 131 L149 146 L130 141 Q120 153 110 144Z', '#c59a73', 3);
    for (let i = 0; i <= 14; i++) {
      const angle = (208 + i * 9) * Math.PI / 180;
      const x = 122 + 92 * Math.cos(angle), y = 135 + 107 * Math.sin(angle);
      stroke(ctx, `M121 137 Q${(x+120)/2} 96 ${x} ${y}`, i % 2 ? '#78533f' : paper, 2);
    }
    for (let i = 0; i < 4; i++) stroke(ctx, `M${62+i*8} ${87+i*9} Q119 ${134+i*5} ${185-i*8} ${87+i*9}`, '#85644f', 1);
  }

  function quartz(ctx) {
    function crystal(x,y,scale,tilt) {
      ctx.save(); ctx.translate(x,y); ctx.rotate(tilt); ctx.scale(scale,scale);
      shape(ctx,'M-20 0 L-23 -79 L-4 -108 L17 -86 L21 -8 L8 3Z','#b8c6bb');
      shape(ctx,'M-23 -79 L-4 -108 L-6 -76 L-4 0 L-20 0Z','#859799');
      shape(ctx,'M-6 -76 L-4 -108 L17 -86 L8 -71Z','#e5dec7');
      stroke(ctx,'M8 -71 L11 -3 M-17 -63 l8 -3 M-16 -57 l8 -3');
      ctx.restore();
    }
    crystal(85,135,.81,-.46); crystal(120,137,1.08,.07); crystal(149,137,.77,.48);
    shape(ctx,'M50 141 L67 125 L82 129 L95 118 L112 130 L126 124 L139 131 L164 120 L184 139 L169 152 L83 156Z',slate);
    stroke(ctx,'M67 141 l10 -7 15 8 13 -9 M126 143 l11 -7 11 3 M156 138 l10 -7',paper);
  }

  function feather(ctx) {
    shape(ctx,'M68 136 Q68 98 98 70 L97 80 Q121 43 171 24 L193 18 Q182 53 153 76 L163 72 Q133 106 85 123Z','#68746b',3);
    for(let i=0;i<11;i++) {
      const x=82+i*9, y=122-i*8;
      stroke(ctx,`M${x-5} ${y-10} Q${x} ${y-6} ${x+1} ${y} l19 -6`, i%2 ? '#c0b59b' : '#393d39');
    }
    stroke(ctx,'M50 155 Q119 86 187 25',ink,5);
    stroke(ctx,'M50 155 Q120 85 187 25',paper,2);
  }

  function pineCone(ctx) {
    shape(ctx,'M115 145 Q75 133 79 95 Q77 67 100 40 Q116 18 129 29 Q157 48 163 89 Q173 123 131 144 L127 156 L116 154Z','#725641',3);
    for(let row=0;row<7;row++) {
      const count=[1,2,3,4,4,3,2][row];
      for(let i=0;i<count;i++) {
        const x=119+(i-(count-1)/2)*19, y=37+row*15;
        shape(ctx,`M${x-10} ${y+3} q2 -8 10 -11 q9 4 12 12 l-10 9Z`,row%2?gold:'#a57d54');
        stroke(ctx,`M${x-6} ${y+1} l8 -4 5 4`,paper,1);
      }
    }
  }
  return Object.freeze([
    {id:'scallop', name:'Scallop valve', draw:scallop},
    {id:'quartz', name:'Quartz cluster', draw:quartz},
    {id:'feather', name:'Flight feather', draw:feather},
    {id:'pine-cone', name:'Pine cone', draw:pineCone}
  ]);
})();
