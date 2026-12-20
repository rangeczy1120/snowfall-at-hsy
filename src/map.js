// The surveyed diagram is north-up. All labels and camera stations use scene metres.
export const spots=[
  ['南大门',0,154,0,.066,0,133],
  ['「华」字雕塑',0,22.8,0,.103,0,0],
  ['厚德广场',0,-36,0,.191,0,-54],
  ['科教中心',-3.4,-77,-.137,.418,0,-109],
  ['1 号教学楼',19,-20,-1.053,.238,65,-28],
  ['2 号教学楼',58,-39,-.39,.411,70,-60],
  ['3 号教学楼',76,-70,-.325,.437,84,-91],
  ['4 号教学楼',-19,-20,1.053,.238,-65,-28],
  ['5 号教学楼',-58,-39,.39,.411,-70,-60],
  ['6 号教学楼',-76,-70,.325,.437,-84,-91],
  ['艺术中心',0,-126,0,.239,0,-171],
  ['图书馆',107,-102,.548,.36,87,-139],
  ['行政楼',-106,-119,-.745,.28,-86,-146],
  ['博雅湖',-124,-52, .856,.035,-156,-42],
  ['田径场',284,-110,1.73,.115,255.6,-106.5],
  ['体育馆',175,-16,3.256,.195,166,62],
  ['饮食中心',247,2,-Math.PI/2,.15,296,2],
  ['棕榈大道',6.25,84,.056,.068,0,68],
  ['教学区全景',0,47,0,-.5,0,-23,61],
  ['晚霞观景',15.5,-15,1.958,.159,15.5,-15]
];
export const sunsetSpot=19;
export function placeName(x,z){
  // The camera often stands in a neighbouring courtyard to frame the façade.
  for(const [name,sx,sz,,,,,height] of spots){
    if(!height && (x-sx)**2+(z-sz)**2<25)return name;
  }
  if(x < -119)return '博雅湖';
  if(x>203&&z>64)return '学生公寓';
  if(x>232&&z> -27)return '饮食中心';
  if(x>168&&z< -17)return '田径场';
  if(x>131&&z>0)return '体育馆';
  if(x>120)return '石板路';
  if(z< -124&&Math.abs(x)<61)return z< -202?'校史馆':'艺术中心';
  if(z< -107&&x>74)return '图书馆';
  if(z< -112&&x< -73)return '行政楼';
  if(z< -92&&Math.abs(x)<77)return '科教中心';
  if(z< -10&&Math.abs(x)>29)return ((z<= -70?3:z< -36?2:1)+(x<0?3:0))+' 号教学楼';
  if(z< -20)return '厚德广场';
  if(z<33 && Math.abs(x)<38)return '「华」字雕塑';
  if(z<27)return '湖畔步道';
  if(Math.abs(x)>40&&z<118)return x<0?'西球场':'东球场';
  if(z<105)return '棕榈大道';
  return '南大门';
}
export function atlas(onJump){
  const $=id=>document.getElementById(id);
  const axis=[0,1,2,3], classrooms=[7,4,8,5,9,6], other=[17,10,12,11,13,14,15,16,18,sunsetSpot];
  for(const [id,list] of [['mainStops',axis],['rooms',classrooms],['more',other]]){
    for(const i of list){
      const b=document.createElement('button');b.dataset.spot=i;
      if(i===sunsetSpot){b.className='sunsetStop';b.title='到「华」字雕塑东侧看晚霞'}
      b.innerHTML=(i<=3?'<span>0'+(i+1)+'</span>':'')+(i>=4&&i<=9?(i-3)+' 号楼':spots[i][0]);
      $(id).append(b);
    }
  }
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-209 -250 582 435" role="img" aria-label="校园北向平面图">
    <rect x="-210" y="-251" width="585" height="440" fill="#dde8e8"/>
    <path fill="#eaf0ec" d="M-186 -226H315L360 158 144 142H-189Z"/>
    <g stroke="#fdfdfc" fill="none" stroke-width="10">
      <path d="M-198 149H150L370 169 M-190 170V-232H340 M-123 -80A123 122 0 0 0 123 -80L120 -132 M-123 -80L-112 -145 M0 155V-151 M105 -148L240 -209 M121 -62L176 -96 M111 -9L338 19 M220 -23L209 156 M-175 -54H0"/>
      <path stroke-width="5" d="M-167 145V37H-108L-79 12 M132 119H225L286 52H340 M-104 -154L-60 -220H63L104 -165"/>
    </g>
    <g fill="#aac9d5">
      <path d="M-169 -37Q-180 -17 -156 2T-105 -9L-128 -43Q-144 -55 -169 -37 M-169 -61Q-180 -84 -153 -118L-147 -170Q-125 -198 -117 -168L-143 -99Q-118 -52 -169 -61"/>
      <path id="lake" d="M31 -8Q51 4 74 -7L86 -5 36 18Z"/><use href="#lake" transform="scale(-1 1)"/>
    </g>
    <g fill="#d3dcda" stroke="#fff" stroke-width="1.5">
     <rect x="-115" y="-104" width="230" height="85" rx="9" fill="#f4f5f4"/>
     <circle cx="0" cy="3" r="30" fill="#f9faf8"/>
     <rect x="-15" y="41" width="30" height="75" fill="#fff"/>
     <path stroke="#c6d4c7" stroke-width="12" stroke-dasharray="11 5" d="M0 44V102"/>
     <rect x="-97" y="48" width="51" height="66"/><rect x="46" y="48" width="51" height="66"/>
     <rect x="230" y="100" width="123" height="16"/><rect x="208" y="127" width="144" height="15"/>
     <g transform="translate(255 -106) rotate(-9.3)">
       <rect x="-48" y="-88" width="96" height="176" rx="48" fill="#b4cedc"/><rect x="-37" y="-77" width="74" height="154" rx="37"/>
       <rect x="-31" y="-49" width="62" height="98" fill="#c3d8c6"/><path d="M-31 0H31"/><circle r="9" fill="none"/>
       <rect x="-68" y="-60" width="16" height="120" rx="4"/>
     </g>
    </g>
    <g stroke="#a9907e" fill="#debb9d" stroke-width=".85">
     <g id="wing">
       <path fill="none" stroke-width="4" stroke="#bdb2a4" d="M43 -28V-61H66V-116 M81 -29Q113 -48 110 -94"/>
       <rect x="40" y="-34" width="49" height="12"/>
       <rect x="32" y="-67" width="75" height="13"/>
       <rect x="56" y="-97" width="55" height="12"/>
       <circle cx="43" cy="-44" r="7"/><circle cx="66" cy="-76" r="6"/>
       <path d="M8 -96Q46 -97 78 -124L71 -138Q43 -116 8 -115Z"/>
       <rect x="18" y="125" width="11" height="9"/>
     </g>
     <use href="#wing" transform="scale(-1 1)"/>
     <rect x="-8" y="132" width="16" height="3" fill="#b6453b"/>
     <path d="M-60 -210H60V-168H21V-151H-21V-168H-60Z"/>
     <circle cx="-81" cy="-146" r="14"/>
     <rect x="70" y="-152" width="30" height="30" transform="rotate(-31 85 -137)"/>
     <rect x="141" y="11" width="50" height="102" transform="rotate(6.5 166 62)"/>
     <rect x="268" y="-19" width="56" height="42"/>
    </g>
    <path d="M0 130L6 112V41L0 24 21 6 20 -8 1 -24 0 -44 6 -62 0 -85V-121" fill="none" stroke="#b54336" stroke-width="1.6" stroke-dasharray="3 3"/>
    <g font-family="Microsoft YaHei,sans-serif" font-size="9" fill="#647e87" text-anchor="middle">
     <text x="-72" y="83">西球场</text><text x="72" y="83">东球场</text><text x="281" y="132">学生公寓</text>
     <g transform="translate(340 -218)"><text y="-8" font-weight="bold" font-size="11">北</text><path d="M0 0L6 20 0 16 -6 20Z" fill="#253c50"/></g>
     <g transform="translate(-164 120)"><path d="M0 -4V0H50V-4" stroke="#647e87" fill="none"/><text x="25" y="-7">50 m</text></g>
    </g>
    <g text-anchor="middle" font-size="11">
    ${spots.slice(0,18).map(([name,,,,,x,z],i)=>`<g class="jump" data-spot="${i}" transform="translate(${x} ${z})"><rect width="${(i>3&&i<10)?44:62}" x="${(i>3&&i<10)?-22:-31}" y="-10" height="20" fill="transparent"/><text y="3.6">${i>3&&i<10?(i-3)+'号楼':name}</text></g>`).join('')}
    </g>
    <g id="here" pointer-events="none"><circle r="10" fill="#bd4435" opacity=".2"/><path d="M0 -10 4 -3H-4Z" fill="#b73227"/><circle r="4.6" fill="#b73227" stroke="#fff" stroke-width="1.8"/></g>
  </svg>`;
  $('mapArea').innerHTML=svg;
  $('mapDialog').addEventListener('click',e=>{
    const target=e.target.closest('[data-spot]');
    if(target)onJump(Number(target.dataset.spot));
  });
  return (x,z,yaw)=>$('here').setAttribute('transform','translate('+x+' '+z+') rotate('+(-yaw*180/Math.PI)+')');
}
