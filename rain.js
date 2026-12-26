// Фон: сверху вниз падают строки Python из уроков курса
(()=>{
const cv=document.getElementById('rain'),g=cv.getContext('2d'),STEP=22,ROW=19,calm=matchMedia('(prefers-reduced-motion: reduce)');
const LINES=['import numpy as np','import pandas as pd','model.fit(X_train, y_train)','y_pred = model.predict(X_test)','loss.backward()','optimizer.step()','np.dot(w, x) + b','df.groupby("city").mean()','for epoch in range(100):','w = w - lr * grad','accuracy_score(y, y_pred)','train_test_split(X, y)','softmax(q @ k.T) @ v','if loss < 0.01: break','mse = ((y - p) ** 2).mean()','010011010111001011010','relu(x) = max(0, x)','KMeans(n_clusters=3)'];
const pick=a=>a[Math.floor(Math.random()*a.length)];let cols=[],W=0,H=0,timer=0;
const fresh=(c,start)=>{c.t=pick(LINES);c.v=.35+Math.random()*.65;c.y=start?Math.random()*(H/ROW+c.t.length):-Math.random()*25;return c};
// Буква ведущая почти белая, хвост краснеет и гаснет к началу строки
function draw(){
 g.clearRect(0,0,W,H);g.font='600 16px ui-monospace,Consolas,monospace';g.textAlign='center';
 cols.forEach((c,i)=>{const head=Math.floor(c.y),n=c.t.length;
  for(let k=0;k<n;k++){const y=(head-k)*ROW;if(y<0||y>H+ROW)continue;g.fillStyle=k?`rgba(255,59,46,${(.95*(1-k/n)**.8).toFixed(2)})`:'rgba(255,236,232,1)';g.fillText(c.t[n-1-k],i*STEP+STEP/2,y)}
 });
}
const tick=()=>{for(const c of cols){c.y+=c.v;if((c.y-c.t.length)*ROW>H)fresh(c)}draw()};
function play(){clearInterval(timer);timer=0;if(!calm.matches&&!document.hidden)timer=setInterval(tick,66)}
function fit(){
 const w=innerWidth,h=innerHeight;if(w===W&&Math.abs(h-H)<120)return;
 W=cv.width=w;H=cv.height=h;const n=Math.ceil(W/STEP);cols=cols.slice(0,n);while(cols.length<n)cols.push(fresh({},true));draw();
}
const mode=()=>cv.classList.toggle('read',!/^#?(home|program)?$/.test(location.hash));
addEventListener('resize',fit);addEventListener('hashchange',mode);document.addEventListener('visibilitychange',play);calm.onchange=play;
fit();mode();play();
})();
