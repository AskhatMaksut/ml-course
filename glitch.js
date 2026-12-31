// Глитч на фото: короткие сбои со сдвигом полос и расхождением цветов
(()=>{
const cv=document.getElementById('glitch');if(!cv)return;const g=cv.getContext('2d'),W=cv.width,H=cv.height,img=new Image;
const calm=matchMedia('(prefers-reduced-motion: reduce)'),R=(a,b)=>a+Math.random()*(b-a);
let red,cyan,seen=true,timer=0;
// Копия кадра, в которой остался только один цвет. Фото целиком по ширине: лишнее на узком экране обрезает рамка
const tint=color=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(img,0,8,W,H,0,0,W,H);x.globalCompositeOperation='multiply';x.fillStyle=color;x.fillRect(0,0,W,H);return c};
// Полоса кадра со сдвигом: красный и голубой слои складываются обратно в обычный цвет
const band=(y,h,dx,split)=>{g.globalCompositeOperation='source-over';g.fillStyle='#08090b';g.fillRect(0,y,W,h);g.globalCompositeOperation='lighter';g.drawImage(red,0,y,W,h,dx-split,y,W,h);g.drawImage(cyan,0,y,W,h,dx+split,y,W,h)};
function frame(power){
 band(0,H,R(-4,4)*power,R(3,13)*power);
 for(let i=0,n=R(4,13)*power;i<n;i++)band(Math.floor(R(0,H)),Math.floor(R(5,R(20,110))),R(-75,75)*power,R(4,26)*power);
 g.globalCompositeOperation='source-over';
 for(let i=0,n=R(0,7)*power;i<n;i++){g.fillStyle=Math.random()<.6?'#ff3b2ecc':'#7fe9ffaa';g.fillRect(R(0,W),R(0,H),R(20,170),R(2,9))}
 g.fillStyle='#0003';for(let y=0;y<H;y+=4)g.fillRect(0,y,W,1.5);
}
// Сбой длится меньше секунды, сменяя кадр 14 раз в секунду, затем фото снова чистое
function burst(){
 clearTimeout(timer);if(!seen||document.hidden||calm.matches||!red){cv.hidden=true;return}
 const total=Math.round(R(5,13));let i=0;
 const next=()=>{if(i++>=total||!seen||document.hidden){cv.hidden=true;timer=setTimeout(burst,R(900,3000));return}
  // Иногда кадр на миг возвращается в норму: так сбой выглядит рваным
  cv.hidden=i>2&&Math.random()<.18;if(!cv.hidden)frame(i===1||i===total?.45:R(.6,1));timer=setTimeout(next,70)};
 next();
}
img.onload=()=>{red=tint('#f00');cyan=tint('#0ff');timer=setTimeout(burst,900)};img.src='img/hero.jpg';
new IntersectionObserver(e=>{const was=seen;seen=e[0].isIntersecting;if(seen&&!was)burst()}).observe(cv.parentNode);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)burst()});
calm.onchange=burst;
})();
