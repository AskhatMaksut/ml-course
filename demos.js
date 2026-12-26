// Интерактивные схемы: векторы, матрицы, производная
{
const $=i=>document.getElementById(i),f=(v,d=1)=>(Math.abs(v)<.5*10**-d?0:v).toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−');
const S=480,U=48,X=x=>S/2+x*U,Y=y=>S/2-y*U;
const line=(x1,y1,x2,y2,c,w,ex='')=>`<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" stroke="${c}" stroke-width="${w}" ${ex}/>`;
const axes=()=>{let o='';for(let i=-5;i<=5;i++)o+=line(i,-5,i,5,'var(--line)',i?1:2.5)+line(-5,i,5,i,'var(--line)',i?1:2.5);return o};
const arrow=(x,y,c,name)=>{const L=Math.hypot(x,y);if(L<.05)return'';const ux=x/L,uy=y/L,h=.32,bx=x-ux*h,by=y-uy*h,p=[[x,y],[bx-uy*.16,by+ux*.16],[bx+uy*.16,by-ux*.16]].map(q=>X(q[0])+','+Y(q[1])).join(' ');
 return line(0,0,bx,by,c,5)+`<polygon points="${p}" fill="${c}"/><text x="${X(x+ux*.35)}" y="${Y(y+uy*.35)+7}" text-anchor="middle" style="font-size:22px;font-weight:600">${name}</text>`};
const GREEN='#ff4a3d';

function vectors(){const[ax,ay,bx,by]=['ax','ay','bx','by'].map(i=>+$(i).value);for(const i of['ax','ay','bx','by'])$(i+'v').textContent=f(+$(i).value);
 $('vsvg').innerHTML=axes()+line(ax,ay,ax+bx,ay+by,GREEN,2,'stroke-dasharray="6 6"')+line(bx,by,ax+bx,ay+by,'var(--ink)',2,'stroke-dasharray="6 6"')+arrow(ax,ay,'var(--ink)','a')+arrow(bx,by,GREEN,'b');
 const d=ax*bx+ay*by,l=Math.hypot(ax,ay)*Math.hypot(bx,by),c=l?d/l:0;$('vdot').textContent=f(d,2);$('vcos').textContent=l?f(c,2):'–';
 $('vmsg').textContent=!l?'У нулевого вектора нет направления.':Math.abs(c)<.03?'Почти перпендикулярны: ничего общего.':c>.95?'Смотрят почти в одну сторону: очень похожи.':c>0?'Угол острый: немного похожи.':c<-.95?'Смотрят в противоположные стороны.':'Угол тупой: скорее противоположны.'}
for(const i of['ax','ay','bx','by'])$(i).oninput=vectors;

function matrix(){const[a,b,c,d]=['ma','mb','mc','md'].map(i=>+$(i).value);for(const i of['ma','mb','mc','md'])$(i+'v').textContent=f(+$(i).value);
 const T=(x,y)=>[a*x+b*y,c*x+d*y];let o=axes();const seg=(p,q)=>line(...T(...p),...T(...q),GREEN,1.5,'opacity=".6"');for(let i=-4;i<=4;i++)o+=seg([i,-4],[i,4])+seg([-4,i],[4,i]);
 o+=`<polygon points="${[[0,0],[1,0],[1,1],[0,1]].map(p=>{const q=T(...p);return X(q[0])+','+Y(q[1])}).join(' ')}" fill="${GREEN}" opacity=".35"/>`+arrow(a,c,'var(--ink)','x')+arrow(b,d,GREEN,'y');$('msvg').innerHTML=o;
 const D=a*d-b*c;$('mdet').textContent=f(D,2);$('mmsg').textContent=Math.abs(D)<.02?'Плоскость сплющена в линию или точку: вернуть её обратно нельзя.':D<0?'Знак минус: плоскость перевернулась, как в зеркале.':Math.abs(D-1)<.02?'Площадь не изменилась.':`Площадь закрашенного квадрата изменилась в ${f(D,2)} раза.`}
const ms=['ma','mb','mc','md'];for(const i of ms)$(i).oninput=matrix;
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{b.dataset.m.split(',').forEach((v,i)=>$(ms[i]).value=v);matrix()});

const F={sq:[x=>x*x/2,x=>x],sin:[x=>2*Math.sin(x),x=>2*Math.cos(x)],cub:[x=>(x**3-6*x)/4,x=>(3*x*x-6)/4]};
function deriv(){const[g,dg]=F[$('fn').value],x=+$('dx').value,h=[2,1.5,1,.6,.3,.1,.03,.001][+$('dh').value],k=(g(x+h)-g(x))/h;$('dxv').textContent=f(x);$('dhv').textContent=f(h,h<.01?3:h<.1?2:1);
 let p='';for(let t=-5;t<=5.001;t+=.05)p+=(p?'L':'M')+X(t).toFixed(1)+' '+Y(g(t)).toFixed(1);
 $('dsvg').innerHTML=axes()+`<path d="${p}" fill="none" stroke="var(--ink)" stroke-width="4"/>`+line(-6,g(x)+k*(-6-x),6,g(x)+k*(6-x),GREEN,3)+[x,x+h].map(t=>`<circle cx="${X(t)}" cy="${Y(g(t))}" r="8" fill="${GREEN}" stroke="var(--bg)" stroke-width="2"/>`).join('');
 $('dk').textContent=f(k,3);$('dt').textContent=f(dg(x),3);$('dmsg').textContent=h<.01?(Math.abs(k)<.05?'Линия горизонтальна: здесь вершина или дно.':'Точки слились, и линия касается графика. Её наклон и есть производная.'):'Уменьшайте h: красная линия будет поворачиваться к касательной.'}
for(const i of['fn','dx','dh'])$(i).oninput=deriv;
vectors();matrix();deriv();
}
