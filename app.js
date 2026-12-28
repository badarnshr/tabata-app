const $=id=>document.getElementById(id);
const F=[['siap','Persiapan (detik)',0],['kerja','Latihan (detik)',1],['rehat','Istirahat (detik)',0],['ronde','Jumlah ronde',1],['set','Jumlah set',1],['antar','Istirahat antar set (detik)',0]];
let profil=[{nama:'Tabata klasik',siap:10,kerja:20,rehat:10,ronde:8,set:1,antar:60},{nama:'HIIT lari',siap:10,kerja:40,rehat:20,ronde:6,set:2,antar:60},{nama:'Plank',siap:5,kerja:30,rehat:15,ronde:4,set:1,antar:0}];
try{const s=JSON.parse(localStorage.getItem('tabata'));if(Array.isArray(s))profil=s}catch(e){}
function save(){try{localStorage.setItem('tabata',JSON.stringify(profil))}catch(e){$('info').textContent='Browser menolak menyimpan. Latihan hilang jika halaman ditutup.'}}
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function fase(p){const a=[];if(p.siap)a.push(['Bersiap',p.siap,'var(--t0)','']);
for(let s=1;s<=p.set;s++){for(let r=1;r<=p.ronde;r++){const t=`Ronde ${r}/${p.ronde}, set ${s}/${p.set}`;a.push(['Latihan',p.kerja,'var(--t1)',t,p.gerak&&p.gerak.length?p.gerak[(r-1)%p.gerak.length]:'']);if(p.rehat&&r<p.ronde)a.push(['Istirahat',p.rehat,'var(--t2)',t])}
if(s<p.set&&p.antar)a.push(['Istirahat set',p.antar,'var(--t3)',`Set ${s} selesai`])}return a}
function el(tag,text,fn){const e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=fn;return e}
function ikon(b,d,nama){b.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block"><path d="${d}"/></svg>`;b.title=nama;b.setAttribute('aria-label',nama)}
function render(){$('list').replaceChildren(...profil.map((p,i)=>{const f=fase(p),d=el('div',''),top=el('div',''),strip=el('div',''),acts=el('div','');d.className='card';top.className='top';strip.className='strip';acts.className='acts';
top.append(el('b',p.nama),el('span',mmss(f.reduce((n,x)=>n+x[1],0))));top.lastChild.className='time';
f.forEach(x=>{const k=el('i','');k.style.flex=x[1];k.style.background=`var(--c${['Bersiap','Latihan','Istirahat','Istirahat set'].indexOf(x[0])})`;strip.append(k)});
const hapus=el('button','',()=>{const ya=el('button','',()=>{profil.splice(i,1);save();render()}),batal=el('button','Batal',render);ikon(ya,'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13','Ya, hapus');ya.append('Ya, hapus');ya.className='main hapus';batal.style.flex=1;acts.replaceChildren(el('span','Hapus latihan?'),batal,ya);acts.style.alignItems='center';acts.firstChild.style.flex='1 0 100%';acts.style.flexWrap='wrap';batal.focus()});
const m=el('button','▶ Mulai',()=>mulai(p));m.className='main neon';const ubah=el('button','',()=>edit(i));ikon(ubah,'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4','Ubah latihan');ikon(hapus,'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5','Hapus latihan');acts.append(m,ubah,hapus);
d.append(top,strip,el('small',`${p.kerja} dtk latihan · ${p.rehat} dtk istirahat · ${p.ronde} ronde × ${p.set} set`),...(p.gerak&&p.gerak.length?[el('div',p.gerak.join(' · '))]:[]),acts);return d}));
$('baru').className=profil.length?'':'main kosong';
if(!profil.length)$('list').append(el('p','Belum ada latihan. Buat satu untuk mulai latihan.'))}
let ed=-1;
function baca(){const p={nama:$('nama').value.trim()||'Tanpa nama'};F.forEach(([k,,min])=>p[k]=Math.min(k==='ronde'||k==='set'?99:3600,Math.max(min,parseInt($(k).value)||0)));p.gerak=$('daftargerak').value.split('\n').map(x=>x.trim()).filter(Boolean);return p}
function ringkas(){$('ringkas').textContent='Total durasi '+mmss(fase(baca()).reduce((n,x)=>n+x[1],0))}
function edit(i){ed=i;const p=profil[i]||{nama:'',siap:10,kerja:20,rehat:10,ronde:8,set:1,antar:60};$('judul').textContent=i<0?'Latihan baru':'Ubah latihan';$('nama').value=p.nama;$('daftargerak').value=(p.gerak||[]).join('\n');
$('fields').replaceChildren(...F.map(([k,t,min])=>{const l=el('label',''),w=el('div',''),n=el('input',''),d=k==='ronde'||k==='set'?1:5;w.className='step';n.type='number';n.inputMode='numeric';n.id=k;n.value=p[k];n.oninput=ringkas;
const geser=(tx,v)=>{const x=el('button',tx,()=>{n.value=Math.max(min,(parseInt(n.value)||0)+v);ringkas()});x.type='button';x.setAttribute('aria-label',(v<0?'Kurangi ':'Tambah ')+t);return x};
w.append(geser('−',-d),n,geser('+',d));l.htmlFor=k;l.append(el('span',t),w);return l}));
ringkas();$('daftar').hidden=true;$('form').hidden=false}
function tutup(){$('form').hidden=true;$('daftar').hidden=false;render()}
$('baru').onclick=()=>edit(-1);$('batal').onclick=tutup;
$('simpan').onclick=()=>{const p=baca();if(ed<0)profil.push(p);else profil[ed]=p;save();tutup()};
let q,i,end,sisa,timer,ac,lock,last;
let senyap=false;try{senyap=localStorage.getItem('tabata-bisu')==='1'}catch(e){}
function labelBisu(){$('bisu').textContent=senyap?'🔇 Suara mati':'🔊 Suara aktif'}
function bip(f,d=.15){if(senyap)return;try{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.3;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function pluit(n){if(senyap)return;try{for(let k=0;k<n;k++){const t=ac.currentTime+k*.35,d=n>1?.22:.7,o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();o.frequency.value=2800;l.frequency.value=35;lg.gain.value=180;l.connect(lg).connect(o.frequency);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.5,t+.02);g.gain.setValueAtTime(.5,t+d-.05);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d)}}catch(e){}}
async function awake(){try{lock=await navigator.wakeLock.request('screen')}catch(e){}}
function mulai(p){q=fase(p);i=0;sisa=0;try{ac=ac||new AudioContext();ac.resume()}catch(e){}
labelBisu();$('tanya').hidden=true;$('kontrol').hidden=false;$('run').style.color='';$('kegiatan').textContent=p.nama;$('run').hidden=false;$('jeda').textContent='Jeda';$('stop').textContent='Berhenti';$('jeda').hidden=$('lewati').hidden=false;end=Date.now()+q[0][1]*1000;last=0;awake();try{$('run').requestFullscreen().catch(()=>{})}catch(e){}q[0][0]==='Latihan'?pluit(1):bip(880);clearInterval(timer);timer=setInterval(tick,100);tick()}
function tick(){let now=Date.now(),ganti=false;while(i<q.length&&now>=end){i++;ganti=true;if(i<q.length)end+=q[i][1]*1000}
if(i>=q.length)return selesai();if(ganti){q[i][0]==='Latihan'?pluit(1):q[i-1][0]==='Latihan'?pluit(2):bip(600,.4);last=0}
const [n,d,w,t]=q[i],s=Math.ceil((end-now)/1000);if(s>0&&s<=3&&s<d&&s!==last){bip(880);last=s}
$('run').classList.toggle('besar',n!=='Latihan'||!q[i][4]);
$('run').style.background=w;$('fase').textContent=n;$('angka').textContent=s>59?mmss(s):s;$('hitung').textContent=t;$('isi').style.strokeDashoffset=Math.max(0,(end-now)/(d*10));
const berikut=q.slice(i+1).find(f=>f[0]==='Latihan');
const nanti=n!=='Latihan'&&berikut?berikut[4]||'':'';
$('lanjutan').textContent=nanti?'Selanjutnya':'';$('gerak').textContent=n==='Latihan'?q[i][4]:nanti;
$('next').textContent=q[i+1]?`Setelah ini: ${q[i+1][0]} ${q[i+1][1]} dtk`:'Fase terakhir';
$('total').textContent='Sisa total '+mmss(s+q.slice(i+1).reduce((a,f)=>a+f[1],0))}
function selesai(){clearInterval(timer);pluit(2);$('run').style.background='#14202e';$('run').style.color='#fff';$('tanya').hidden=true;$('kontrol').hidden=false;$('run').classList.add('besar');$('fase').textContent='Selesai!';$('gerak').textContent='';$('lanjutan').textContent='';$('angka').textContent='✓';$('hitung').textContent=`${q.filter(f=>f[0]==='Latihan').length} interval latihan selesai`;$('total').textContent='Total rencana '+mmss(q.reduce((a,f)=>a+f[1],0));$('isi').style.strokeDashoffset=0;$('next').textContent='Waktu kerja '+mmss(q.reduce((a,f)=>a+(f[0]==='Latihan'?f[1]:0),0));$('stop').textContent='Tutup';$('jeda').hidden=$('lewati').hidden=true}
$('jeda').onclick=()=>{if(sisa){end=Date.now()+sisa;sisa=0;timer=setInterval(tick,100);$('jeda').textContent='Jeda'}else{sisa=Math.max(1,end-Date.now());clearInterval(timer);$('jeda').textContent='Lanjut'}};
$('lewati').onclick=()=>{const jeda=sisa;end=Date.now();sisa=0;tick();if(jeda&&i<q.length){sisa=q[i][1]*1000;clearInterval(timer)}};
let dijeda;
function keluar(){try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}clearInterval(timer);$('run').hidden=true;try{lock.release()}catch(e){}}
$('stop').onclick=()=>{if(i>=q.length)return keluar();dijeda=!!sisa;if(!dijeda)$('jeda').click();$('kontrol').hidden=true;$('tanya').hidden=false};
$('urung').onclick=()=>{$('tanya').hidden=true;$('kontrol').hidden=false;if(!dijeda)$('jeda').click()};
$('ya').onclick=keluar;
$('bisu').onclick=()=>{senyap=!senyap;try{localStorage.setItem('tabata-bisu',senyap?'1':'0')}catch(e){}labelBisu()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('run').hidden)awake()});
render();
const temaMedia=matchMedia('(prefers-color-scheme:dark)');
let tema='sistem';
try{const t=localStorage.getItem('tabata-tema');if(t==='terang'||t==='gelap'||t==='sistem')tema=t}catch(e){}
function terapkanTema(t){
  tema=t==='terang'||t==='gelap'?t:'sistem';
  if(tema==='terang')document.documentElement.dataset.theme='light';
  else if(tema==='gelap')document.documentElement.dataset.theme='dark';
  else delete document.documentElement.dataset.theme;
  const gelap=tema==='gelap'||(tema==='sistem'&&temaMedia.matches);
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=gelap?'#111216':'#f3f1ec';
  document.querySelectorAll('#tema button').forEach(b=>{
    const aktif=b.dataset.tema===tema;
    b.classList.toggle('on',aktif);
    b.setAttribute('aria-pressed',String(aktif));
  });
}
terapkanTema(tema);
temaMedia.addEventListener?.('change',()=>{if(tema==='sistem')terapkanTema('sistem')});
document.querySelectorAll('#tema button').forEach(b=>{
  b.onclick=()=>{try{localStorage.setItem('tabata-tema',b.dataset.tema)}catch(e){}terapkanTema(b.dataset.tema)};
});
$('cadang').onclick=async()=>{
  const data={};
  try{
    ['tabata','tabata-jadwal','tabata-kelompok','tabata-bisu','tabata-tema'].forEach(k=>data[k]=localStorage.getItem(k));
  }catch(e){
    $('info').textContent='Data tidak bisa dibaca dari browser ini.';
    return;
  }
  const kotak=$('hasil');
  kotak.value=JSON.stringify(data);
  kotak.hidden=false;
  kotak.select();
  try{
    await navigator.clipboard.writeText(kotak.value);
    $('info').textContent='Cadangan tersalin. Tempel dan simpan di Catatan atau WhatsApp.';
  }catch(e){
    $('info').textContent='Salin semua teks di kotak, lalu simpan di Catatan atau WhatsApp.';
  }
};
$('pulih').onclick=()=>{$('areapulih').hidden=false;$('masuk').focus()};
$('batalpulih').onclick=()=>{$('areapulih').hidden=true;$('masuk').value=''};
$('yapulih').onclick=()=>{
  const kunci=['tabata','tabata-jadwal','tabata-kelompok','tabata-bisu','tabata-tema'];
  let data;
  try{
    data=JSON.parse($('masuk').value.trim());
    if(!data||typeof data!=='object'||Array.isArray(data))throw 0;
    if(typeof data.tabata!=='string'||!Array.isArray(JSON.parse(data.tabata)))throw 0;
    ['tabata-jadwal','tabata-kelompok'].forEach(k=>{
      if(data[k]!==null&&data[k]!==undefined){
        if(typeof data[k]!=='string'||!Array.isArray(JSON.parse(data[k])))throw 0;
      }
    });
    if(data['tabata-bisu']!==null&&data['tabata-bisu']!==undefined&&data['tabata-bisu']!=='0'&&data['tabata-bisu']!=='1')throw 0;
    if(data['tabata-tema']!==null&&data['tabata-tema']!==undefined&&!['terang','gelap','sistem'].includes(data['tabata-tema']))throw 0;
  }catch(e){
    $('info').textContent='Teks cadangan tidak cocok. Pastikan tersalin utuh.';
    return;
  }
  try{
    kunci.forEach(k=>{
      if(typeof data[k]==='string')localStorage.setItem(k,data[k]);
      else localStorage.removeItem(k);
    });
    location.reload();
  }catch(e){
    $('info').textContent='Browser menolak menyimpan data.';
  }
};
