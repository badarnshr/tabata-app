const WARNA={tepat:'#149e00',selesai:'#9b72ff',disusulkan:'#0090c4',sebagian:'#d99a00',terlewat:'#f0002f',dijadwalkan:'#999'};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
profil.forEach((p,i)=>p.id=p.id||'p'+i+uid());save();
let jadwal=[];try{const a=JSON.parse(localStorage.getItem('tabata-jadwal'));if(Array.isArray(a))jadwal=a}catch(e){}
const simpanJ=()=>{try{localStorage.setItem('tabata-jadwal',JSON.stringify(jadwal))}catch(e){alertKal.textContent='Browser menolak menyimpan.'}};
const status=e=>e.status==='digeser'?'disusulkan':(e.ekstra&&e.status==='tepat'?'selesai':(e.status||(e.tgl<iso(new Date())?'terlewat':'dijadwalkan')));
$('simpan').onclick=()=>{const p=baca();p.id=ed<0?uid():profil[ed].id;if(ed<0)profil.push(p);else profil[ed]=p;save();tutup()};
$('daftar').insertAdjacentHTML('beforebegin','<div id="tab"><button class="on" id="t1">Latihan</button><button id="t2">Kalender</button></div>');
$('form').insertAdjacentHTML('afterend',`<section id="kal" hidden><div><div class="bln"><button id="mundur" aria-label="Bulan sebelumnya">‹</button><b id="bulan"></b><button id="maju" aria-label="Bulan berikutnya">›</button></div><div id="grid"></div><p class="ket" id="ket"></p><div id="rekap"></div></div><div><h2 id="hari"></h2><div id="isihari"></div><details id="fj"><summary>+ Jadwalkan latihan</summary><p class="tgl-form" id="tglForm"></p><p class="lb">Latihan</p><select id="sp" aria-label="Latihan"></select><p class="lb">Kelompok</p><select id="siapa" aria-label="Kelompok latihan"></select><div class="tambahk"><input id="kbaru" maxlength="30" placeholder="Kelompok baru, mis. Atlet A"><button id="kadd">Tambah</button></div><div id="khapus"></div><p class="lb">Hari latihan</p><div id="hr"></div><p class="lb">Lama program</p><select id="ulang" aria-label="Lama program"><option value="">— Pilih lama program —</option><option value="1">1 minggu</option><option value="2">2 minggu</option><option value="4">4 minggu</option><option value="8">8 minggu</option><option value="12">12 minggu</option></select><div class="row"><button class="main" id="tambah">Jadwalkan</button></div><p><small id="alertKal"></small></p></details></div></section>`);
document.body.insertAdjacentHTML('beforeend',`<div id="nilai" hidden><div><h2>Seberat apa tadi?</h2><input id="catatan" placeholder="Catatan (opsional)"><div id="skala"></div><button id="nanti">Lewati penilaian</button></div></div>`);
let kel=[{id:'saya',nama:'Saya'}];try{const a=JSON.parse(localStorage.getItem('tabata-kelompok'));if(Array.isArray(a)&&a.length)kel=a}catch(e){}
if(jadwal.some(e=>e.siapa==='atlet')&&!kel.some(k=>k.id==='atlet'))kel.push({id:'atlet',nama:'Atlet'});
const simpanK=()=>{try{localStorage.setItem('tabata-kelompok',JSON.stringify(kel))}catch(e){}};
const namaK=id=>(kel.find(k=>k.id===id)||{nama:'Lainnya'}).nama;
const hariPilih=new Set();
const cocokSeri=(x,e)=>e.seri?x.seri===e.seri:x.pid===e.pid&&x.siapa===e.siapa;
function opsiKosong(teks){const o=el('option',teks);o.value='';return o}
function hr(){$('hr').replaceChildren(...[1,2,3,4,5,6,0].map(d=>{const b=el('button',['Min','Sen','Sel','Rab','Kam','Jum','Sab'][d],()=>{hariPilih.has(d)?hariPilih.delete(d):hariPilih.add(d);hr()});b.className=hariPilih.has(d)?'on':'';b.setAttribute('aria-pressed',hariPilih.has(d));return b}))}
function kelompok(pakai){const v=pakai!==undefined?pakai:$('siapa').value;$('siapa').replaceChildren(opsiKosong('— Pilih kelompok —'),...kel.map(k=>{const o=el('option',k.nama);o.value=k.id;return o}));$('siapa').value=kel.some(k=>k.id===v)?v:'';tombolHapus()}
function tombolHapus(){const id=$('siapa').value,box=$('khapus');box.replaceChildren();if(!id||id==='saya')return;
box.append(el('button','Hapus kelompok ini',()=>{if(jadwal.some(e=>e.siapa===id))return box.replaceChildren(el('small','Hapus dulu semua jadwal kelompok ini, baru kelompoknya bisa dihapus.'));
box.replaceChildren(el('span',`Hapus kelompok ${namaK(id)}? `),el('button','Batal',tombolHapus),el('button','Ya, hapus',()=>{kel=kel.filter(k=>k.id!==id);simpanK();kelompok('')}))}))}
function resetFormJadwal(){hariPilih.clear();$('sp').value='';$('siapa').value='';$('ulang').value='';$('alertKal').textContent='';tombolHapus();hr()}
function pilihTanggal(t){if(t!==pilih){pilih=t;resetFormJadwal()}else $('alertKal').textContent=''}
$('siapa').onchange=tombolHapus;
$('kadd').onclick=()=>{const nama=$('kbaru').value.trim();if(!nama)return $('kbaru').focus();const k={id:uid(),nama};kel.push(k);simpanK();$('kbaru').value='';kelompok(k.id)};
let bln=new Date(),pilih=iso(new Date()),aktif=null,catat=null;
$('ket').append(...Object.entries(WARNA).map(([k,w])=>{const s=el('span',''),i=el('i','');i.style.background=w;s.append(i,k+'  ');return s}));
function kal(){const y=bln.getFullYear(),m=bln.getMonth(),awal=(new Date(y,m,1).getDay()+6)%7,hariIni=iso(new Date());
$('bulan').textContent=bln.toLocaleDateString('id-ID',{month:'long',year:'numeric'});
const g=['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(h=>el('small',h));for(let k=0;k<awal;k++)g.push(el('span',''));
for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const t=iso(new Date(y,m,d)),b=el('button',d,()=>{pilihTanggal(t);kal()});b.append(el('br',''));if(t===pilih)b.classList.add('pilih');if(t===hariIni){b.classList.add('hari-ini');b.setAttribute('aria-current','date');b.title='Hari ini'}
jadwal.filter(e=>e.tgl===t).slice(0,3).forEach(e=>{const i=el('i','');i.style.background=WARNA[status(e)];b.append(i)});g.push(b)}
$('grid').replaceChildren(...g);
const bulanAll=jadwal.filter(e=>e.tgl.startsWith(iso(bln).slice(0,7)));
const bulanIni=bulanAll.filter(e=>!e.ekstra);
$('rekap').replaceChildren(...kel.map(k=>k.id).map(w=>{const a=bulanIni.filter(e=>e.siapa===w&&status(e)!=='dijadwalkan'),sp=bulanAll.filter(e=>e.siapa===w&&e.ekstra);if(!a.length&&!sp.length)return '';
const n=s=>a.filter(e=>status(e)===s).length,r=a.filter(e=>e.skala),c=el('div',''),infoSp=sp.length?` · +${sp.length} spontan`:'';c.className='card';
c.append(el('b',namaK(w)),...(a.length?[el('div',`${n('tepat')+n('disusulkan')} dari ${a.length} sesi terlaksana`),el('small',`${n('tepat')} tepat, ${n('disusulkan')} disusulkan, ${n('sebagian')} sebagian, ${n('terlewat')} terlewat`+(r.length?` · rata-rata kesulitan ${(r.reduce((x,e)=>x+e.skala,0)/r.length).toFixed(1)}`:'')+infoSp)]:[el('div',`${sp.length} sesi spontan`),el('small','Di luar jadwal program')]));return c}));
const teksHari=new Date(pilih+'T00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'});
$('hari').textContent=teksHari+(pilih===hariIni?' · Hari ini':'');
$('tglForm').textContent='Mulai tanggal: '+teksHari;
const grup=[],petaGrup=new Map();
jadwal.filter(e=>e.tgl===pilih).forEach(e=>{const st=status(e),key=`${e.siapa}|${st}|${e.ekstra?1:0}`;let g=petaGrup.get(key);if(!g){g={siapa:e.siapa,st,ekstra:!!e.ekstra,items:[]};petaGrup.set(key,g);grup.push(g)}g.items.push(e)});
$('isihari').replaceChildren(...grup.map(g=>{const wrap=el('div',''),tabKel=el('div',''),toggle=el('button',''),lencana=el('span',g.st),titik=el('i',''),panah=el('span','▾'),c=el('div',''),details=[];
wrap.className='sesi-wrap';wrap.style.setProperty('--st',WARNA[g.st]);
tabKel.className='tab-kel';tabKel.append(el('strong',namaK(g.siapa)));
if(g.ekstra){const ex=el('span','· di luar jadwal');ex.className='tag-ekstra';tabKel.append(ex)}
toggle.type='button';toggle.className='toggle-sesi';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label',`${g.st}, tampilkan detail ${namaK(g.siapa)}`);
lencana.className='lencana';lencana.style.background=WARNA[g.st]+'26';titik.style.background=WARNA[g.st];lencana.prepend(titik);
panah.className='panah';panah.setAttribute('aria-hidden','true');
toggle.append(lencana,panah);
c.className='card sesi';c.append(toggle);
const setBuka=()=>{const buka=wrap.classList.toggle('buka');toggle.setAttribute('aria-expanded',String(buka));details.forEach(d=>d.hidden=!buka)};
toggle.onclick=setBuka;
g.items.forEach(e=>{const p=profil.find(x=>x.id===e.pid),judul=p?p.nama:e.nama,row=el('div',''),utama=el('div',''),det=el('div',''),info=el('div',''),a=el('div','');
row.className='baris-sesi';utama.className='baris-utama';utama.append(el('b',judul));utama.onclick=setBuka;
if(p&&!e.status){const go=el('button','▶');go.type='button';go.className='mini-go';go.title='Mulai '+judul;go.setAttribute('aria-label','Mulai '+judul);go.onclick=ev=>{ev.stopPropagation();mulai(p,e.id)};utama.append(go)}
det.className='baris-detail';det.hidden=true;info.className='detail-info';
if(p){info.append(el('small',`${p.kerja}/${p.rehat} dtk · ${p.ronde} ronde × ${p.set} set · ${mmss(fase(p).reduce((n,x)=>n+x[1],0))}`));if(p.gerak&&p.gerak.length){const gr=el('div',''),lb=el('span','Gerakan: ');gr.className='gerak-sesi';lb.className='label-gerak';gr.append(lb,p.gerak.join(' · '));info.append(gr)}}
if(e.tglSelesai&&e.tglSelesai!==e.tgl){const ts=el('div','Dikerjakan '+new Date(e.tglSelesai+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short'}));ts.className='tgl-selesai';info.append(ts)}
if(e.skala){const k=el('div','Kesulitan ');k.className='nilaik';k.append(el('strong',e.skala+'/5'));info.append(k)}
if(e.catatan){const q=el('p','“'+e.catatan+'”');q.className='cat';info.append(q)}
a.className='acts';
const aksi=()=>{a.replaceChildren();const h=el('button','',()=>{const lanjutan=!e.status?jadwal.filter(x=>x!==e&&!x.status&&x.tgl>e.tgl&&cocokSeri(x,e)):[];
const n=el('button','Batal',aksi);
if(lanjutan.length){const t=el('span',`Hapus jadwal ini? Ada ${lanjutan.length} sesi berikutnya yang belum dijalankan.`),y1=el('button','Hanya tanggal ini',()=>{jadwal=jadwal.filter(x=>x!==e);simpanJ();kal()}),y2=el('button',`Ini & ${lanjutan.length} berikutnya`,()=>{const buang=new Set([e,...lanjutan]);jadwal=jadwal.filter(x=>!buang.has(x));simpanJ();kal()});t.className='tanyah';y1.className='hapus-satu';y2.className='main hapus';a.replaceChildren(t,n,y1,y2)}
else{const t=el('span','Hapus jadwal ini?'),y=el('button','Ya, hapus',()=>{jadwal=jadwal.filter(x=>x!==e);simpanJ();kal()});t.className='tanyah';y.className='main hapus';a.replaceChildren(t,n,y)}});h.className='buang';ikon(h,'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13','Hapus jadwal');a.append(h)};
aksi();det.append(info,a);details.push(det);row.append(utama,det);c.append(row)});
wrap.append(tabKel,c);return wrap}));
const spPilih=$('sp').value;$('sp').replaceChildren(opsiKosong('— Pilih latihan —'),...profil.map(p=>{const o=el('option',p.nama);o.value=p.id;return o}));$('sp').value=profil.some(p=>p.id===spPilih)?spPilih:'';kelompok();hr()}
function tab(k){$('kal').hidden=!k;$('daftar').hidden=k;$('form').hidden=true;$('t1').className=k?'':'on';$('t2').className=k?'on':'';if(k)kal()}
$('t1').onclick=()=>tab(false);$('t2').onclick=()=>tab(true);
$('mundur').onclick=()=>{bln=new Date(bln.getFullYear(),bln.getMonth()-1,1);kal()};$('maju').onclick=()=>{bln=new Date(bln.getFullYear(),bln.getMonth()+1,1);kal()};
$('tambah').onclick=()=>{const p=profil.find(x=>x.id===$('sp').value),w=$('siapa').value,ulang=+$('ulang').value,pesan=$('alertKal');if(!p)return pesan.textContent=profil.length?'Pilih latihan dulu.':'Buat latihan dulu di tab Latihan.';if(!w)return pesan.textContent='Pilih kelompok dulu.';if(!hariPilih.size)return pesan.textContent='Pilih minimal satu hari.';if(!ulang)return pesan.textContent='Pilih lama program dulu.';
const seri=uid();let n=0;for(let k=0;k<7*ulang;k++){const d=new Date(pilih+'T00:00');d.setDate(d.getDate()+k);const t=iso(d);if(!hariPilih.has(d.getDay())||jadwal.some(e=>e.tgl===t&&e.pid===p.id&&e.siapa===w&&!e.status))continue;jadwal.push({id:uid(),seri,tgl:t,pid:p.id,nama:p.nama,siapa:w});n++}
simpanJ();pesan.textContent=n?`${n} sesi dijadwalkan untuk ${namaK(w)}.`:'Tidak ada sesi baru (sudah terjadwal).';kal()};
const mulai0=mulai,selesai0=selesai,keluar0=keluar;
mulai=(p,id)=>{const hari=iso(new Date()),lalu=iso(new Date(Date.now()-7*864e5)),a=jadwal.filter(e=>e.pid===p.id&&!e.status),saya=a.filter(e=>e.siapa==='saya');
aktif={p,e:id?a.find(e=>e.id===id):(saya.find(e=>e.tgl===hari)||saya.filter(e=>e.tgl<hari&&e.tgl>=lalu).sort((x,y)=>y.tgl.localeCompare(x.tgl))[0])};catat=null;mulai0(p)};
function rekam(penuh){if(!aktif||catat)return;const hari=iso(new Date());let e=aktif.e;
if(!e){e={id:uid(),tgl:hari,pid:aktif.p.id,nama:aktif.p.nama,siapa:'saya',ekstra:true};jadwal.push(e)}
e.status=!penuh?'sebagian':e.ekstra?'selesai':e.tgl===hari?'tepat':'disusulkan';e.tglSelesai=hari;catat=e;simpanJ()}
selesai=()=>{selesai0();rekam(true)};
keluar=()=>{if(q.slice(0,i).some(f=>f[0]==='Latihan'))rekam(false);keluar0();if(catat){$('catatan').value='';$('nilai').hidden=false}else if(!$('kal').hidden)kal()};
$('ya').onclick=keluar;
const tutupNilai=()=>{$('nilai').hidden=true;catat=aktif=null;if(!$('kal').hidden)kal()};
$('skala').append(...['Sangat ringan','Ringan','Sedang','Berat','Hampir tidak sanggup'].map((t,k)=>el('button',`${k+1} · ${t}`,()=>{catat.skala=k+1;catat.catatan=$('catatan').value.trim();simpanJ();tutupNilai()})));
$('nanti').onclick=tutupNilai;
/* Agenda mendatang */
let rentang=3;
$('isihari').insertAdjacentHTML('afterend','<div id="agenda"></div>');
function agenda(){
const batas=new Date();batas.setDate(batas.getDate()+rentang);
const hari=iso(new Date()),akhir=iso(batas);
const a=jadwal.filter(e=>!e.status&&e.tgl>hari&&e.tgl<=akhir).sort((x,y)=>x.tgl.localeCompare(y.tgl));
const opsi=el('div','');opsi.className='opsi';
[[1,'Besok'],[3,'3 hari'],[7,'7 hari']].forEach(([n,t])=>{const b=el('button',t,()=>{rentang=n;agenda()});b.className=n===rentang?'on':'';b.setAttribute('aria-pressed',n===rentang);opsi.append(b)});
const isi=a.map(e=>{const p=profil.find(x=>x.id===e.pid),tgl=new Date(e.tgl+'T00:00');
const b=el('button','',()=>{pilihTanggal(e.tgl);bln=new Date(tgl.getFullYear(),tgl.getMonth(),1);kal()});
b.className='item';
const t=el('span',''),k=el('span','');t.className='tgl';k.className='ket2';
t.append(el('strong',tgl.getDate()),el('span',tgl.toLocaleDateString('id-ID',{weekday:'short'})));
k.append(el('b',p?p.nama:e.nama),el('small',namaK(e.siapa)));
b.append(t,k);return b});
const kosong=jadwal.some(e=>e.tgl===pilih)?[]:[el('p','Tidak ada latihan di tanggal ini.')];
if(kosong.length)kosong[0].className='kosong-hari';
const judul=el('h3','Agenda mendatang');
$('agenda').replaceChildren(...kosong,judul,opsi,...(isi.length?isi:[el('small','Belum ada jadwal di rentang ini.')]))}
const kal0=kal;
kal=()=>{kal0();agenda()};
/* Ubin kemenangan */
const sudahPop=new Set();
const kal1=kal;
kal=()=>{kal1();const bulan=iso(bln).slice(0,7);
$('grid').querySelectorAll('button').forEach(b=>{const t=bulan+'-'+String(parseInt(b.textContent)).padStart(2,'0');
const a=jadwal.filter(e=>e.tgl===t),s=['tepat','selesai','disusulkan','sebagian'].find(x=>a.some(e=>status(e)===x));
if(!s)return;b.classList.add('menang');b.style.setProperty('--w',WARNA[s]);
if(!$('kal').hidden&&!sudahPop.has(t)){sudahPop.add(t);b.classList.add('pop')}})};
/* Animasi layar selesai */
const tenang=matchMedia('(prefers-reduced-motion:reduce)');
const selesai1=selesai;
selesai=()=>{selesai1();if(tenang.matches)return;
$('angka').animate([{scale:0,opacity:0},{scale:1.3,opacity:1,offset:.7},{scale:1,opacity:1}],{duration:600,easing:'ease-out'});
['fase','hitung','next','total'].forEach((id,n)=>$(id).animate([{translate:'0 16px',opacity:0},{translate:'0 0',opacity:1}],{duration:400,delay:200+n*120,fill:'backwards'}))};
/* Grafik tren mingguan */
let trenK='saya';
$('rekap').insertAdjacentHTML('afterend','<div id="tren" class="card"></div>');
function tren(){
if(!kel.some(k=>k.id===trenK))trenK='saya';
const senin=new Date();senin.setDate(senin.getDate()-(senin.getDay()+6)%7);
const data=[...Array(8)].map((_,k)=>{const a=new Date(senin);a.setDate(a.getDate()-7*(7-k));const z=new Date(a);z.setDate(z.getDate()+6);
const n=jadwal.filter(e=>{const t=e.tglSelesai||e.tgl;return e.siapa===trenK&&e.status&&e.status!=='terlewat'&&t>=iso(a)&&t<=iso(z)}).length;
const kamis=new Date(a);kamis.setDate(kamis.getDate()+3);
return{n,label:a.getDate()+'/'+(a.getMonth()+1),lama:iso(kamis).slice(0,7)!==iso(new Date()).slice(0,7)}});
const max=Math.max(1,...data.map(d=>d.n));
const pilihK=el('select','');pilihK.setAttribute('aria-label','Kelompok pada grafik');
kel.forEach(k=>{const o=el('option',k.nama);o.value=k.id;pilihK.append(o)});pilihK.value=trenK;pilihK.onchange=()=>{trenK=pilihK.value;tren()};
const batang=el('div','');batang.className='batang';
data.forEach(d=>{const c=el('div',''),i=el('i','');i.style.height=d.n/max*90+'px';c.setAttribute('role','img');c.setAttribute('aria-label',`Minggu mulai ${d.label}: ${d.n} sesi`);if(d.lama)c.className='lama';c.append(el('b',d.n),i,el('small',d.label));batang.append(c)});
$('tren').replaceChildren(el('h3','Sesi per minggu'),...(kel.length>1?[pilihK]:[]),batang)}
const kalT=kal;
kal=()=>{kalT();tren()};
