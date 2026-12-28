{
const API=(window.TETAPAN||{}).API||'',app=document.getElementById('app'),$=s=>app.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),isAr=s=>/[\u0600-\u06FF]/.test(s);
const ar=(s,c='')=>`<span lang="ar"${c&&` class="${c}"`}>${esc(s)}</span>`;
const mix=s=>s.split(/([\u0600-\u06FF][\u0600-\u06FF ،_]*[\u0600-\u06FF]|[\u0600-\u06FF])/).map((x,i)=>i%2?`<bdi lang="ar">${esc(x)}</bdi>`:esc(x)).join('');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pecah=s=>s.split(';').map(x=>x.split('|'));
const U=UNIT.map((u,i)=>({...u,i:i+1,k:pecah(u.k),a:pecah(u.a),c:pecah(u.c)}));
// Keadaan disimpan dalam peranti supaya aplikasi berfungsi tanpa internet.
let S={murid:null,terbaik:{},lemah:{},tunggu:[],kosa:[]};
try{S={...S,...JSON.parse(localStorage.lughati||'{}')}}catch{}
const simpan=()=>{try{localStorage.lughati=JSON.stringify(S)}catch{}};
const campur=()=>U.forEach((u,i)=>{u.k=pecah(UNIT[i].k);S.kosa.forEach(([n,a,m])=>{if(n===u.i&&!u.k.some(x=>x[0]===a||x[1]===m))u.k.push([a,m])})});campur();

const hantar=async d=>{const r=await fetch(API,{method:'POST',body:JSON.stringify(d)});const j=await r.json();if(!j.ok)throw Object.assign(new Error(j.ralat||'Ralat pelayan.'),{pelayan:true});return j};
let sibuk=false;
const segerak=async()=>{if(!API||sibuk||!S.murid?.id||!S.tunggu.length)return;sibuk=true;const b=S.tunggu.slice(0,50);try{await hantar({aksi:'markah',id:S.murid.id,rekod:b});S.tunggu=S.tunggu.filter(x=>!b.some(y=>y.kod===x.kod));simpan()}catch{}sibuk=false;const e=$('#status');if(e)e.textContent=status()};
const status=()=>!API?'Mod pratonton: markah disimpan dalam peranti ini sahaja.':S.tunggu.length?`${S.tunggu.length} markah menunggu untuk dihantar kepada guru.`:'Semua markah sudah dihantar kepada guru.';
addEventListener('online',segerak);
const sebut=t=>{try{const s=speechSynthesis,v=s.getVoices(),a=v.find(x=>/^ar/i.test(x.lang));if(v.length&&!a){const e=$('#suara');if(e)e.hidden=false;return}const u=new SpeechSynthesisUtterance(t);u.lang='ar-SA';if(a)u.voice=a;u.rate=.8;s.cancel();s.speak(u)}catch{}};
try{speechSynthesis.getVoices()}catch{}
let pasang=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();pasang=e;const b=$('#pasang');if(b)b.hidden=false});

const I={belajar:'<path d="M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.600 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14"/>',ulang:'<path d="M4 12a8 8 0 0 1 14-5.300L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.300L4 15M4 20v-5h5"/>',profil:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.200 2 8 6"/>',suara:'<path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'};
const ik=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const rangka=(h,isi)=>{app.innerHTML=`<header><img src="ikon/lencana.png" alt="Lencana Maahad Sains Tok Guru"><div><b>Lughati Tingkatan 1</b><small>Maahad Sains Tok Guru</small></div><nav class="main" aria-label="Menu utama">${[['belajar','Belajar',utama],['ulang','Ulang kaji',ulang],['profil','Profil',profil]].map(x=>`<button data-n="${x[0]}" ${x[0]===h?'aria-current="page"':''}>${ik(x[0])}${x[1]}</button>`).join('')}</nav></header><main>${isi}<p id="suara" class="note" role="status" hidden>Peranti ini belum ada suara Bahasa Arab. Tambah suara Arab dalam tetapan teks-ke-pertuturan peranti.</p></main>`;
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)({belajar:utama,ulang,profil})[b.dataset.n]()};scrollTo(0,0)};
const klik=(s,f)=>{const e=$(s);if(e)e.onclick=f};

const masuk=()=>{app.innerHTML=`<div class="login"><aside><span><img src="ikon/lencana.png" alt="Lencana Maahad Sains Tok Guru"></span><div lang="ar">لُغَتِي</div><p>Bahasa Arab Tingkatan 1<br>Maahad Sains Tok Guru</p></aside>
<form id="f"><h1>Ahlan wa sahlan</h1><p class="sub">${API?'Log masuk supaya guru dapat melihat kemajuan anda.':'Mod pratonton. Isi nama dan kelas untuk mencuba.'}</p>
<label>Nama penuh<input id="nama" required minlength="3" maxlength="80" autocomplete="name"></label><label>Kelas<input id="kelas" required maxlength="30" placeholder="Contoh: 1 Al-Farabi"></label>
${API?'<label>PIN 4 angka pilihan anda<input id="pin" required inputmode="numeric" pattern="[0-9]{4}" maxlength="4" type="password" autocomplete="off"></label><label>Kod kelas daripada guru<input id="kod" required maxlength="20" autocapitalize="characters" autocomplete="off"></label>':''}
<p class="err" id="e" role="alert"></p><button class="btn" id="go">Mula belajar</button><button type="button" class="link" id="guru">Saya guru</button></form></div>`;
klik('#guru',()=>guru());
$('#f').onsubmit=async e=>{e.preventDefault();const v=i=>$('#'+i)?.value.trim(),b=$('#go');b.disabled=true;b.textContent='Sebentar…';try{const m=API?await hantar({aksi:'masuk',nama:v('nama'),kelas:v('kelas'),pin:v('pin'),kod:v('kod')}):{nama:v('nama').toUpperCase(),kelas:v('kelas').toUpperCase(),terbaik:{}};S.murid={id:m.id,nama:m.nama,kelas:m.kelas};S.terbaik=m.terbaik||{};simpan();utama()}catch(x){$('#e').textContent=x.pelayan?x.message:'Tidak dapat dihubungi. Semak sambungan internet dan cuba lagi.';b.disabled=false;b.textContent='Mula belajar'}}};

const utama=()=>{const n=U.find(u=>!(S.terbaik[u.i]>=70))||U[0],siap=U.filter(u=>S.terbaik[u.i]>=70).length;
rangka('belajar',`<h1>Ahlan, ${esc(S.murid.nama.split(' ')[0])}</h1><p class="sub">${siap} daripada 10 unit sudah dikuasai (markah 70% ke atas).</p>
<section class="next"><span lang="ar">${esc(n.t)}</span><div><b>Unit ${n.i}: ${esc(n.m)}</b><br>${esc(n.gm)}</div><button class="btn" data-u="${n.i}">${S.terbaik[n.i]===undefined?'Mula unit':'Sambung unit'}</button></section>
<h2>Semua unit</h2><div class="units">${U.map(u=>{const p=S.terbaik[u.i];return `<button class="unit" data-u="${u.i}"><span class="ring" style="--p:${p||0}">${u.i}</span><span>${ar(u.t)}<small>${esc(u.m)}</small></span><b class="${p>=70?'ok':''}">${p===undefined?'Belum':p+'%'}</b></button>`}).join('')}</div>`);
$('main').onclick=e=>{const b=e.target.closest('[data-u]');if(b)unit(+b.dataset.u)}};

const unit=(n,tab='k')=>{const u=U[n-1];rangka('belajar',`<button class="back" id="b">Kembali ke semua unit</button><div class="title" lang="ar">${esc(u.t)}</div><h1>Unit ${n}: ${esc(u.m)}</h1>
<div class="tabs" role="tablist">${[['k','Kalimah'],['a','Ayat'],['n','Nahu'],['q','Kuiz']].map(t=>`<button role="tab" data-t="${t[0]}" aria-selected="${t[0]===tab}">${n>5&&t[0]==='n'?(n>8?'Balaghah':'Saraf'):t[1]}</button>`).join('')}</div><div id="isi"></div>`);
klik('#b',utama);$('.tabs').onclick=e=>{const b=e.target.closest('button');if(b)unit(n,b.dataset.t)};
const isi=$('#isi');
if(tab==='k')isi.innerHTML=`<p class="sub">Tekan perkataan untuk mendengar sebutan.</p><div class="words">${u.k.map(w=>`<button class="word" data-s="${esc(w[0])}"><span>${ik('suara')}${esc(w[1])}</span>${ar(w[0])}</button>`).join('')}</div>`;
if(tab==='a')isi.innerHTML=`<p class="sub">Dengar, kemudian baca dengan kuat.</p>${u.a.map(w=>`<button class="sent" data-s="${esc(w[0])}">${ar(w[0])}<span class="sub">${esc(w[1])}</span></button>`).join('')}`;
if(tab==='n')isi.innerHTML=`<div class="gram"><div><h2 lang="ar">${esc(u.g)}</h2><h2>${esc(u.gm)}</h2>${u.n.map(x=>`<p>${mix(x)}</p>`).join('')}</div><div>${u.c.map(w=>`<div class="word"><span>${esc(w[1])}</span>${ar(w[0])}</div>`).join('')}</div></div>`;
if(tab==='q'){isi.innerHTML=`<div class="quiz"><h2>10 soalan</h2><p class="sub">Enam soalan kalimah dan empat soalan tatabahasa. Markah terbaik anda direkodkan${API?' dan dihantar kepada guru':''}.</p><p style="margin:12px 0 20px">Markah terbaik: <b>${S.terbaik[n]===undefined?'belum ada':S.terbaik[n]+'%'}</b></p><button class="btn" id="m">Mula kuiz</button></div>`;klik('#m',()=>kuiz(n))}
isi.onclick=e=>{const b=e.target.closest('[data-s]');if(b)sebut(b.dataset.s)}};

const kuiz=n=>{const u=U[n-1],Q=shuf([...u.s.map(s=>({q:mix(s[0]),c:s[1],o:s[2],x:s[3]})),...shuf(u.k).slice(0,6).map((w,i)=>{const o=shuf(u.k.filter(v=>v!==w)).slice(0,3);return i%2?{q:`Perkataan Arab bagi "${esc(w[1])}" ialah…`,c:w[0],o:o.map(v=>v[0]),w:w[0],x:`${w[0]} bermaksud ${w[1]}.`}:{q:'Apakah maksud perkataan ini?'+ar(w[0],'big'),c:w[1],o:o.map(v=>v[1]),w:w[0],x:`${w[0]} bermaksud ${w[1]}.`}})]);
let i=0,sc=0;const salah=[];
const soal=()=>{const q=Q[i];rangka('belajar',`<div class="quiz"><button class="back" id="b">Keluar kuiz</button><p class="sub">Unit ${n}, soalan ${i+1} daripada 10</p><div class="prog"><i style="width:${i*10}%"></i></div><div class="ask">${q.q}</div><div class="opts">${shuf([q.c,...q.o]).map(o=>`<button data-o="${esc(o)}">${isAr(o)?ar(o):esc(o)}</button>`).join('')}</div><p class="why" role="status"></p><button class="btn" id="s" hidden>${i<9?'Seterusnya':'Lihat markah'}</button></div>`);
klik('#b',()=>unit(n,'q'));let jawab=false;
$('.opts').onclick=e=>{const b=e.target.closest('button');if(!b||jawab)return;jawab=true;const ok=b.dataset.o===q.c;b.classList.add(ok?'good':'bad');if(ok){sc++;if(q.w&&S.lemah[q.w]&&!--S.lemah[q.w])delete S.lemah[q.w]}else{[...$('.opts').children].find(x=>x.dataset.o===q.c).classList.add('good');salah.push(q.w||q.c);if(q.w)S.lemah[q.w]=2}simpan();$('.why').innerHTML=`<b>${ok?'Betul.':'Belum tepat.'}</b> ${mix(q.x)}`;$('.prog i').style.width=(i+1)*10+'%';$('#s').hidden=false;$('#s').focus()};
klik('#s',()=>{i++;i<10?soal():tamat()})};
const tamat=()=>{const p=sc*10;S.terbaik[n]=Math.max(S.terbaik[n]||0,p);if(API)S.tunggu.push({kod:Date.now().toString(36)+Math.random().toString(36).slice(2,10),unit:n,betul:sc,jumlah:10,salah,masa:new Date().toISOString()});simpan();
rangka('belajar',`<div class="quiz"><p class="sub">Unit ${n}: ${esc(u.m)}</p><div class="score">${p}%</div><h1>${p>=90?'Mumtaz!':p>=70?'Jayyid jiddan!':'Teruskan usaha'}</h1><p style="margin:8px 0">${sc} daripada 10 jawapan betul. ${p>=70?'Unit ini sudah dikuasai.':'Capai 70% untuk menguasai unit ini.'}</p>${salah.length?`<h3 style="margin-top:18px">Ulang kaji semula</h3>${[...new Set(salah)].map(w=>`<div class="word"><span>${esc(u.k.find(k=>k[0]===w)?.[1]||'Soalan tatabahasa')}</span>${isAr(w)?ar(w):`<b>${esc(w)}</b>`}</div>`).join('')}`:''}<p id="status" class="sub" style="margin:16px 0">${status()}</p><div class="row"><button class="btn" id="l">Cuba lagi</button><button class="btn alt" id="t">Semua unit</button></div></div>`);
klik('#l',()=>kuiz(n));klik('#t',utama);segerak()};soal()};

const ulang=()=>{const semua=U.flatMap(u=>u.k),L=semua.filter(w=>S.lemah[w[0]]),mula=U.filter(u=>S.terbaik[u.i]!==undefined),D=shuf(L.length?L:(mula.length?mula:[U[0]]).flatMap(u=>u.k)).slice(0,12);let i=0,buka=false,tahu=0;
const kad=()=>{if(i>=D.length){rangka('ulang',`<div class="quiz"><div class="score">${tahu}/${D.length}</div><h1>Set selesai</h1><p style="margin:8px 0 20px">Perkataan yang belum diingat akan muncul semula dalam set seterusnya.</p><button class="btn" id="l">Set baharu</button></div>`);return klik('#l',ulang)}
const w=D[i];rangka('ulang',`<div class="quiz"><h1>Ulang kaji</h1><p class="sub">${L.length?'Perkataan yang pernah anda silap.':'Kad imbas daripada unit yang anda pelajari.'} Kad ${i+1} daripada ${D.length}.</p><button class="flash" id="k"><span>${ar(w[0])}<p>${buka?`<b>${esc(w[1])}</b>`:'<span class="sub">Tekan untuk melihat maksud</span>'}</p></span></button>${buka?'<div class="two"><button class="btn alt" id="x">Belum ingat</button><button class="btn" id="y">Sudah ingat</button></div>':'<button class="btn alt" id="d">Dengar sebutan</button>'}</div>`);
klik('#k',()=>{if(!buka){buka=true;kad()}else sebut(w[0])});klik('#d',()=>sebut(w[0]));
const t=ok=>{if(ok){tahu++;if(S.lemah[w[0]]&&!--S.lemah[w[0]])delete S.lemah[w[0]]}else S.lemah[w[0]]=2;simpan();i++;buka=false;kad()};klik('#x',()=>t(false));klik('#y',()=>t(true))};kad()};

const profil=()=>{const v=Object.values(S.terbaik),io=/iphone|ipad/i.test(navigator.userAgent)&&!navigator.standalone;rangka('profil',`<h1>${esc(S.murid.nama)}</h1><p class="sub">Kelas ${esc(S.murid.kelas)}</p><div class="figs"><div><b>${v.filter(x=>x>=70).length}</b>unit dikuasai</div><div><b>${v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length)+'%':'–'}</b>purata markah</div><div><b>${Object.keys(S.lemah).length}</b>perkataan perlu diulang</div></div><p id="status" class="note">${status()}</p>${io?'<p class="note">Pasang di iPhone: buka dalam Safari, tekan butang Kongsi, kemudian "Add to Home Screen".</p>':''}<div class="row"><button class="btn" id="pasang" ${pasang?'':'hidden'}>Pasang aplikasi</button><button class="btn alt" id="g">Laporan guru</button><button class="btn alt" id="o">Tukar murid</button></div><p class="err" id="e" role="alert"></p>`);
klik('#pasang',async()=>{const p=pasang;pasang=null;p.prompt();$('#pasang').hidden=true});klik('#g',()=>guru());let sah=false;
klik('#o',async()=>{await segerak();if(!sah&&(!API||S.tunggu.length)){sah=true;$('#e').textContent=API?'Ada markah yang belum dihantar dan akan hilang. Tekan sekali lagi untuk teruskan.':'Markah dalam peranti ini akan dipadam. Tekan sekali lagi untuk teruskan.';return}S={...S,murid:null,terbaik:{},lemah:{},tunggu:[]};simpan();masuk()});segerak()};

const CONTOH={murid:[['AIMAN (CONTOH)','1 A',[90,80,70]],['HAZIQ (CONTOH)','1 A',[60,50]],['NURIN (CONTOH)','1 B',[100,90,90,80]],['SOFEA (CONTOH)','1 B',[80,70,60]]].map(m=>({nama:m[0],kelas:m[1],unit:Object.fromEntries(m[2].map((p,i)=>[i+1,p])),cuba:m[2].length+1})),salah:[['مِمْحَاةٌ',6],['مَقْصِفٌ',4],['يَحْتَرِمُ',3]]};
const guru=()=>{const balik=()=>S.murid?utama():masuk();if(!API)return laporan(CONTOH,balik,true);
app.innerHTML=`<main class="quiz"><button class="back" id="b">Kembali</button><h1>Laporan guru</h1><form id="f" style="display:grid;gap:14px;margin-top:18px"><label>PIN guru<input id="p" type="password" required autocomplete="off"></label><p class="err" id="e" role="alert"></p><button class="btn" id="go">Buka laporan</button></form></main>`;klik('#b',balik);
$('#f').onsubmit=async e=>{e.preventDefault();$('#go').disabled=true;try{laporan(await hantar({aksi:'guru',pin:$('#p').value}),balik)}catch(x){$('#e').textContent=x.pelayan?x.message:'Tidak dapat dihubungi. Semak sambungan internet.';$('#go').disabled=false}}};
const laporan=(d,balik,contoh,kls='')=>{const K=[...new Set(d.murid.map(m=>m.kelas))].sort(),M=d.murid.filter(m=>!kls||m.kelas===kls).sort((a,b)=>a.nama.localeCompare(b.nama)),pur=m=>{const v=Object.values(m.unit);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null},P=M.map(pur).filter(x=>x!==null),mx=Math.max(1,...d.salah.map(x=>x[1]));
app.innerHTML=`<main><button class="back" id="b">Kembali</button><h1>Laporan kelas</h1>${contoh?'<p class="note" style="margin-top:12px">Ini data contoh. Nama dan markah sebenar akan muncul selepas Google Apps Script disambungkan.</p>':''}<div class="row" id="kl" style="margin-top:14px">${['',...K].map(k=>`<button class="btn ${k===kls?'':'alt'}" data-k="${esc(k)}">${esc(k||'Semua kelas')}</button>`).join('')}</div>
<div class="figs"><div><b>${M.length}</b>murid</div><div><b>${P.length?Math.round(P.reduce((a,b)=>a+b,0)/P.length)+'%':'–'}</b>purata markah terbaik</div><div><b>${P.filter(x=>x<70).length}</b>murid bawah 70%</div></div>
<div class="scroll"><table><thead><tr><th>Murid</th>${U.map(u=>`<th>U${u.i}</th>`).join('')}<th>Purata</th><th>Cubaan</th></tr></thead><tbody>${M.map(m=>`<tr><td>${esc(m.nama)}<br><small class="sub">${esc(m.kelas)}</small></td>${U.map(u=>{const p=m.unit[u.i];return `<td class="${p===undefined?'':p<70?'lo':'hi'}">${p??'·'}</td>`}).join('')}<td><b>${pur(m)??'–'}</b></td><td>${m.cuba}</td></tr>`).join('')||'<tr><td colspan="13">Belum ada murid mendaftar.</td></tr>'}</tbody></table></div>
${d.salah.length?`<h2>Paling kerap silap (semua kelas)</h2><div class="bars">${d.salah.map(x=>`<div>${isAr(x[0])?ar(x[0]):`<span>${esc(x[0])}</span>`}<i style="width:${x[1]/mx*100}%"></i><b>${x[1]}</b></div>`).join('')}</div>`:''}</main>`;scrollTo(0,0);klik('#b',balik);$('#kl').onclick=e=>{const b=e.target.closest('button');if(b)laporan(d,balik,contoh,b.dataset.k)}};

S.murid?utama():masuk();segerak();
if(API)fetch(API).then(r=>r.json()).then(j=>{if(j.ok){S.kosa=j.kosa;simpan();campur()}}).catch(()=>{});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
