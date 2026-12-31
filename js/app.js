const $ = (s, el=document) => el.querySelector(s);
const rp = (n,language='id') => 'Rp' + Number(n).toLocaleString(language==='en'?'en-US':'id-ID');
// v270 Overlay Subathon cek9.
const teksLaguLagiAntrean=(n,en)=>en?`+${n} more song${n===1?'':'s'} in queue`:`+${n} lagu lagi di antrean`;
const angkaRibuan = n => Number(n||0).toLocaleString('id-ID');
const parseAngkaRibuan = v => Number(String(v||'').replace(/[^0-9]/g,''))||0;
// v161 Nominal bebas penonton memakai titik ribuan yang sama
// dengan katalog/kolom lain (7.500 = 7500) dan dibatasi
// Rp10.000.000, sama seperti katalog.
function parseNominalBebas(v,language){
  const en=language==='en';
  const raw=String(v??'').trim();
  if(!raw) return {ok:false,amount:0,kosong:true,reason:en?'Amount is required.':'Nominal wajib diisi.'};
  if(!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(raw))
    return {ok:false,amount:parseAngkaRibuan(raw),reason:en?'Amount must be a number, for example 7.500, in multiples of Rp500.':'Nominal harus angka, contoh 7.500, kelipatan Rp500.'};
  const amount=parseAngkaRibuan(raw);
  if(amount%500!==0)
    return {ok:false,amount,reason:en?'Amount must be a multiple of Rp500.':'Nominal harus kelipatan Rp500.'};
  if(amount>10000000)
    return {ok:false,amount,reason:en?'Maximum amount is Rp10.000.000.':'Nominal maksimal Rp10.000.000.'};
  return {ok:true,amount};
}
// v168 Satu aturan format nominal titik ribuan yang ketat:
// 7.500 dan 1.000.000 sah, 1.00 dan 1000.000 tidak sah.
// Dipakai katalog pesan dan nominal minimal, sama seperti
// nominal bebas penonton, supaya nominal tidak salah dibaca.
function parseNominalKetat(v){
  if(typeof v==='number') return Number.isInteger(v)?v:null;
  const raw=String(v??'').trim();
  if(!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(raw)) return null;
  return parseAngkaRibuan(raw);
}
// v224/v225 Boolean data lama/server satu aturan: true,
// 1, dan string 'true'/'1' (huruf besar/kecil, spasi tepi)
// yang menyala. 'false'/'0' tidak terbaca benar hanya
// karena tidak kosong, dan varian sah tidak terbaca mati.
const nilaiBool=v=>v===true||v===1
  ||(typeof v==='string'&&['true','1'].includes(
    v.trim().toLowerCase()));
// v224 Batas gift besar satu aturan sah yang sama dengan
// Simpan: Rp500-Rp10.000.000 kelipatan Rp500. Data rusak
// kembali bawaan, tidak menembus penahanan gift besar.
function batasGiftBesarSah(v){
  const n=parseNominalKetat(v);
  return n!==null&&n>=500&&n<=10000000&&n%500===0?n:null;
}
// v235 Enum tampilan satu sumber whitelist: bentuk, ukuran,
// posisi tegak/mendatar, dan animasi data rusak/asing kembali
// bawaan di semua permukaan (pratinjau, Tes, overlay asli,
// Contoh, gift besar), tidak disisip mentah ke class. Aksen
// juga hanya hex sah yang masuk style.
const ENUM_TAMPILAN={alertShape:['kartu','tulisan'],
  alertTextSize:['kecil','sedang','besar'],
  alertPosition:['atas','tengah','bawah'],
  alertHorizontalPosition:['kiri','tengah','kanan'],
  alertAnimation:['muncul','geser','pudar']};
function normalkanEnumTampilan(set={}){
  const hasil={};
  for(const [kunci,daftar] of Object.entries(ENUM_TAMPILAN))
    hasil[kunci]=daftar.includes(set?.[kunci])
      ?set[kunci]:DEFAULTS[kunci];
  return hasil;
}
function aksenTampilan(set={}){
  const nilai=String(set?.alertAccent||'');
  return /^#[0-9a-f]{6}$/i.test(nilai)
    ?nilai.toLowerCase():DEFAULTS.alertAccent;
}
// v241/v242 Aksen custom gelap/terang tidak digelapkan/
// diterangkan diam-diam: warnanya tetap persis pilihan
// streamer, CSS hanya memberi tepi berlawanan supaya
// persen/jumlah/bar Milestone tidak hilang di permukaan
// sewarna. Ambang gelap v242 dilebarkan dari ekstrem saja
// ke biru/ungu gelap (luminansi <0,18, kontras kartu gelap
// di bawah ±3,9:1); preset dan oranye desain luminansinya
// di atas ambang itu, tidak berubah. v244 Ambang terang
// dilebarkan dari >0,60 ke >0,45: kuning #eab308 (0,50)
// dan hijau #84cc16 (0,48) kontrasnya hanya ±1,9:1 ke
// putih Kontrol terang dan ikut bertepi gelap, sedangkan
// preset hijau #22c55e (0,41) dan oranye desain (0,32)
// tetap tanpa tepi. v245 Aksen custom pucat ikut bertepi
// gelap di permukaan terang: biru langit custom #38bdf8
// (luminansi 0,44, kontras ±2,1:1 ke putih Kontrol)
// sebelumnya lolos tanpa tepi. Ambang custom diturunkan
// ke >0,40, tetapi lima preset dan oranye desain tidak
// diubah tampilannya; warna pilihan tidak diganti.
function kelasAksenEkstrem(set={}){
  const hex=aksenTampilan(set);
  // Satu sumber daftar preset: ALERT_ACCENTS di bawah.
  if(typeof ALERT_ACCENTS!=='undefined'
      &&ALERT_ACCENTS.includes(hex)) return '';
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
    .map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);
  const lum=.2126*r+.7152*g+.0722*b;
  return lum<.18?'aksen-ekstrem-gelap'
    :lum>.40?'aksen-ekstrem-terang':'';
}
function kelasTampilan(set={}){
  const n=normalkanEnumTampilan(set);
  return {bentuk:n.alertShape,ukuran:n.alertTextSize,
    posisi:n.alertPosition,animasi:n.alertAnimation,
    samping:'alert-samping-'+n.alertHorizontalPosition,
    aksen:aksenTampilan(set)};
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Satu sumber aturan bawaan PRD.
const DEFAULTS = {
  pricePerSecond: 100, minText: 1000, minMedia: 2000, minTts: 2000,
  maxDuration: 300, textDurationSeconds: 10, autoplayLimit: 100000, queueMode: 'tanpa-batas',
  queueMaxCount: 20, queueMaxWaitMinutes: 30, giftClosed:false,
  mainQueueMode:'tanpa-batas', mainQueueMaxCount:20, mainQueueMaxWaitMinutes:30,
  songQueueMode:'tanpa-batas', songQueueMaxCount:20, songQueueMaxWaitMinutes:30,
  ttsOn: true, ttsBeforeVideo: true, ttsVoice:'', ttsVoiceGender:'wanita', ttsRate:1, ttsVolume:100, ttsNickname:'',
  videoOn: false, videoYoutube: true, videoTiktok: true, videoVolume: 70,
  songOn: false, milestoneOn: false,
  textManualLinkOn: true, videoManualLinkOn: true, songManualLinkOn: true,
  songStay: true, songListOn: true, songListMax: 4,
  alertShape:'kartu', alertAccent:'#f97316', alertTextSize:'sedang', alertPosition:'bawah', alertHorizontalPosition:'kanan', alertAnimation:'muncul', alertSound:true, alertSoundVolume:70,
  milestoneTitle: 'Gift masuk', milestoneTarget: null,
  subathonTitle: '', subathonRuleAmount: 10000, subathonRuleMinutes: 5,
  subathonMaxAddedMinutes: 0, subathonStartMinutes: 60,
  subathonClockStyle: 'biasa',
  catalog: [2000,5000,10000,20000,30000], textCatalog: [1000,2000,5000,10000]
};
const TABS = [
  {id:'teks', label:'Pesan', min:DEFAULTS.minText, catalog:DEFAULTS.textCatalog},
  {id:'video', label:'Video', min:DEFAULTS.minMedia, catalog:DEFAULTS.catalog, sliderMax:18000, sliderValue:7500, sliderLabel:'Nominal video'},
  {id:'lagu', label:'Lagu', min:DEFAULTS.minMedia, catalog:DEFAULTS.catalog, sliderMax:24000, sliderValue:12000, sliderLabel:'Nominal lagu'}
];
let activeTab = 'teks';
let kontrolTab = 'video';
let overlayTab = 'umum';
// v211 Satu sumber daftar tab Overlay: alamat ?tab= tidak
// sah jatuh ke Umum, bukan panel kosong.
const OVERLAY_TABS=['umum','teks','video','lagu','milestone','subathon'];
let contohAlertIdx = 0;

// ===== Ronde 2: alur link gift lokal untuk pengujian =====
// PENTING: pemeriksaan bukti di sini hanya pengujian lokal di browser.
// Di versi live, OCR dan anti-editan WAJIB berjalan di server, tidak boleh
// dipercaya di browser penonton karena hasilnya bisa dipalsukan.
const LINK_TTL = 5*60*1000, UPLOAD_GRACE = 2*60*1000;
// v253 Keputusan user 2026-12-31: kode media berlaku
// 1 jam, bukan 24 jam. Email berisi kode + link redeem
// langsung; link mati sesudah kode dipakai/lewat 1 jam.
const CODE_TTL = 60*60*1000;
const MERCHANT = {name:'RakaPlay Contoh', city:'Jakarta'};
// v235 Link gift dan kode unik divalidasi ketat satu sumber
// sejak muat, verify, dan redeem: nominal platform sah
// (Pesan Rp1.000, Video/Lagu Rp2.000, maks Rp10.000.000,
// kelipatan Rp500), total unik = nominal+suffix 1-999, dan
// waktu buat/kedaluwarsa angka ms yang masuk akal. Tipe
// salah (objek/teks/hilang) ditolak jujur, tidak lolos
// perbandingan kedaluwarsa dan tidak membakar kode/bukti.
function waktuMsSah(v){
  return typeof v==='number'&&Number.isFinite(v)&&v>0?v:null;
}
function nominalGiftSah(tab,amount){
  const n=parseNominalKetat(amount);
  const minimal=tab==='teks'?1000:2000;
  return n!==null&&n>=minimal&&n<=10000000&&n%500===0?n:null;
}
function alasanLinkGiftRusak(link){
  if(!link||typeof link!=='object'||Array.isArray(link))
    return 'Link gift sudah selesai atau tidak berlaku.';
  if(!['teks','video','lagu'].includes(link.tab))
    return 'Link gift rusak: jenis gift tidak dikenal. Buat link gift baru; kamu belum membayar dari link ini.';
  if(nominalGiftSah(link.tab,link.amount)===null)
    return 'Link gift rusak: nominalnya tidak sah. Buat link gift baru; kamu belum membayar dari link ini.';
  const dibuat=waktuMsSah(link.createdAt);
  const kedaluwarsa=waktuMsSah(link.expiresAt);
  if(dibuat===null||kedaluwarsa===null
      ||kedaluwarsa<=dibuat
      ||kedaluwarsa-dibuat>LINK_TTL+UPLOAD_GRACE)
    return 'Link gift rusak: masa berlakunya tidak sah. Buat link gift baru; kamu belum membayar dari link ini.';
  const suffix=parseNominalKetat(link.suffix);
  const total=parseNominalKetat(link.total);
  if(suffix===null||suffix<1||suffix>999
      ||total!==link.amount+suffix)
    return 'Link gift rusak: total bayar uniknya tidak sah. Buat link gift baru; kamu belum membayar dari link ini.';
  if(!['menunggu-bayar','terbayar','masuk-antrean']
      .includes(link.status))
    return 'Link gift sudah selesai atau tidak berlaku.';
  return null;
}
function alasanKodeGiftRusak(entry){
  if(!entry||typeof entry!=='object'||Array.isArray(entry))
    return 'Kode unik tidak dikenal.';
  if(typeof entry.linkId!=='string'||!entry.linkId.trim()
      ||waktuMsSah(entry.expiresAt)===null)
    return 'Kode unik rusak: masa berlakunya tidak sah. Kode belum hangus; hubungi streamer.';
  return null;
}
function normalkanSnapshotKataTerlarang(value){
  if(!Array.isArray(value)) return null;
  return value.filter(w=>typeof w==='string')
    .map(w=>w.trim()).filter(w=>w&&w.length<=40).slice(0,100);
}

function tlv(tag,val){ return tag + String(val.length).padStart(2,'0') + val; }
function parseTlv(s){
  const out=[]; let i=0;
  while(i<s.length){ const tag=s.slice(i,i+2), len=Number(s.slice(i+2,i+4)), val=s.slice(i+4,i+4+len);
    if(val.length!==len) throw new Error('payload terpotong di tag '+tag);
    out.push([tag,val]); i+=4+len; }
  return out;
}
function crc16(s){
  let crc=0xFFFF;
  for(const ch of s){ crc ^= ch.charCodeAt(0)<<8;
    for(let k=0;k<8;k++) crc = (crc&0x8000) ? ((crc<<1)^0x1021)&0xFFFF : (crc<<1)&0xFFFF; }
  return crc.toString(16).toUpperCase().padStart(4,'0');
}
function buildPayload(items){
  const body=items.map(([t,v])=>tlv(t,v)).join('')+'6304';
  return body+crc16(body);
}
// QRIS statis contoh sintetis, bukan QRIS asli siapa pun.
function staticQrisContoh(name=MERCHANT.name,city=MERCHANT.city){
  return buildPayload([
    ['00','01'],['01','11'],
    ['26', tlv('00','ID.CO.QRIS.WWW')+tlv('01','936009153000000000')+tlv('02','CONTOH123456')+tlv('03','UMI')],
    ['52','5411'],['53','360'],['58','ID'],['59',name],['60',city],['61','10110']
  ]);
}
// Port dari uji-qris-dinamis.py: tag 01 jadi 12, nominal tag 54, CRC dihitung ulang.
function toDynamicQris(staticPayload, amount){
  const items=parseTlv(staticPayload.trim());
  const crcTag=items.find(([t])=>t==='63');
  if(!crcTag) throw new Error('payload tidak punya CRC');
  const body=items.filter(([t])=>t!=='63');
  if(crc16(body.map(([t,v])=>tlv(t,v)).join('')+'6304')!==crcTag[1].toUpperCase())
    throw new Error('CRC payload statis tidak cocok');
  const out=body.filter(([t])=>!['54','55','56','57'].includes(t))
    .map(([t,v])=>[t, t==='01'?'12':v]);
  out.push(['54',String(amount)]);
  out.sort((a,b)=>a[0]<b[0]?-1:1);
  return buildPayload(out);
}
function qrisAmount(payload){
  const item=parseTlv(payload).find(([t])=>t==='54');
  return item?Number(item[1]):null;
}

// ===== Ronde 5: langganan, admin promo, kata terlarang, laporan =====
const SUB_PRICE=29000, DAY=24*60*60*1000;
function startTrial(store,now=Date.now()){
  store.subscription={plan:'gratis-14-hari',startedAt:now,endsAt:now+14*DAY,promoUntil:null,invoice:null};
  return store.subscription;
}
function subscriptionStatus(store,now=Date.now()){
  ensureState(store); const sub=store.subscription;
  if(sub.plan==='promo-selamanya') return {aktif:true,label:'Promo gratis selamanya',peringatan:false,endsAt:null};
  const aktif=sub.endsAt>now;
  return {aktif,label:!aktif?'Langganan habis, fitur mati':
    sub.plan==='gratis-14-hari'?'Gratis 14 hari pertama':sub.plan==='promo'?'Promo gratis dari admin':'Berbayar Rp29.000/bulan',
    peringatan:aktif && sub.endsAt-now<=7*DAY,endsAt:sub.endsAt};
}
function createSubscriptionInvoice(store,now=Date.now()){
  ensureState(store);
  let suffix; do{ suffix=1+Math.floor(Math.random()*999); }
  while(store.subscription.invoice && store.subscription.invoice.suffix===suffix);
  const invoice={amount:SUB_PRICE,suffix,total:SUB_PRICE+suffix,createdAt:now,expiresAt:now+LINK_TTL,status:'menunggu-bayar'};
  invoice.qrisPayload=toDynamicQris(staticQrisContoh('Cekringan Contoh','Jakarta'),invoice.total);
  store.subscription.invoice=invoice; saveStore(store); return invoice;
}
function recordProof(store,reference,hasil,now=Date.now()){
  ensureState(store);
  // Gambar bukti cocok langsung dihapus. Ditolak/dilaporkan disimpan 30 hari untuk admin, lalu dihapus.
  store.proofs.push({reference:reference||null,hasil,at:now,
    deleteAt:hasil==='cocok'?now:now+30*DAY});
}
function verifySubscriptionProof(store,proofText,now=Date.now()){
  ensureState(store); const inv=store.subscription.invoice;
  const fail=reason=>{ recordProof(store,null,'ditolak',now); saveStore(store); return {ok:false,reason}; };
  if(!inv||inv.status!=='menunggu-bayar') return fail('Tagihan langganan tidak ditemukan atau sudah selesai.');
  if(now>inv.expiresAt+UPLOAD_GRACE) return fail('Tagihan langganan sudah kedaluwarsa, buat tagihan baru.');
  const p=parseProofText(proofText,'Cekringan Contoh');
  if(!p.okStatus) return fail('Status pembayaran berhasil tidak terbaca di bukti.');
  if(p.amount!==inv.total) return fail(`Nominal bukti ${p.amount?rp(p.amount):'tidak terbaca'} tidak sama dengan total langganan ${rp(inv.total)}.`);
  if(!p.recipient) return fail('Nama penerima di bukti tidak cocok dengan QRIS Cekringan.');
  if(!p.paidAt||p.paidAt<inv.createdAt-60000||p.paidAt>inv.expiresAt) return fail('Waktu pembayaran di luar masa berlaku tagihan.');
  if(!p.reference) return fail('Nomor referensi pembayaran tidak terbaca di bukti.');
  if(store.usedRefs.some(r=>String(r).toUpperCase()===p.reference)) return fail('Bukti ini sudah pernah dipakai.');
  store.usedRefs.push(p.reference); recordProof(store,p.reference,'cocok',now);
  inv.status='terbayar';
  const base=Math.max(now,store.subscription.endsAt||now);
  store.subscription.plan='berbayar'; store.subscription.endsAt=base+30*DAY; store.subscription.invoice=null;
  saveStore(store); return {ok:true,endsAt:store.subscription.endsAt};
}
function seedAdminStreamers(store,now=Date.now()){
  ensureState(store);
  if(store.adminStreamers.length) return store.adminStreamers;
  store.adminStreamers=[
    {slug:'rakaplay',name:'RakaPlay',email:'raka@contoh.id',plan:store.subscription.plan,endsAt:store.subscription.endsAt},
    {slug:'aniplay',name:'AniPlay',email:'ani@contoh.id',plan:'berbayar',endsAt:now+21*DAY},
    {slug:'rudi-live',name:'RudiLive',email:'rudi@contoh.id',plan:'gratis-14-hari',endsAt:now+9*DAY},
    {slug:'sari-main',name:'SariMain',email:'sari@contoh.id',plan:'promo-selamanya',endsAt:null}];
  saveStore(store); return store.adminStreamers;
}
function syncAdminCurrent(store){
  const row=store.adminStreamers.find(x=>x.slug==='rakaplay');
  if(row){ row.plan=store.subscription.plan; row.endsAt=store.subscription.endsAt; }
}
function setPromo(store,slug,jenis,bulan=1,now=Date.now()){
  seedAdminStreamers(store,now);
  const row=store.adminStreamers.find(x=>x.slug===slug);
  if(!row) return {ok:false,reason:'Streamer tidak ditemukan.'};
  row.plan=jenis==='selamanya'?'promo-selamanya':'promo';
  row.endsAt=jenis==='selamanya'?null:now+Math.max(1,bulan)*30*DAY;
  if(slug==='rakaplay'){ store.subscription.plan=row.plan; store.subscription.endsAt=row.endsAt; }
  saveStore(store); return {ok:true,row};
}
function revokePromo(store,slug,now=Date.now()){
  seedAdminStreamers(store,now);
  const row=store.adminStreamers.find(x=>x.slug===slug);
  if(!row) return {ok:false,reason:'Streamer tidak ditemukan.'};
  row.plan='berbayar'; row.endsAt=now; // kembali berbayar, mati sampai membayar
  if(slug==='rakaplay'){ store.subscription.plan='berbayar'; store.subscription.endsAt=now; }
  saveStore(store); return {ok:true,row};
}
// Kata terlarang: daftar bawaan + tambahan streamer, tanpa AI.
const DEFAULT_BANNED=['anjing','bangsat','bajingan','brengsek','kontol','memek','ngentot','jancok','jancuk','babi','tolol','goblok','bodoh','asu','fuck','judi','slot'];
const MAKS_NOMINAL_PESAN=10000000, MAKS_KATA_TAMBAHAN=100;
// v230 Durasi tampil pesan diatur streamer 10 detik sampai
// 1 menit (keputusan user 2026-12-30). Satu helper untuk
// setting, snapshot gift, antrean, Kontrol, Tes, overlay:
// data rusak kembali bawaan 10 detik, tidak menembus batas.
function normalkanDurasiPesan(value,fallback=DEFAULTS.textDurationSeconds){
  const n=typeof value==='string'&&/^\d+$/.test(value.trim())
    ?Number(value.trim()):value;
  return Number.isInteger(n)&&n>=10&&n<=60?n:fallback;
}
function durasiPesanGift(item,settings){
  return normalkanDurasiPesan(item?.textDurationSeconds,
    normalkanDurasiPesan(settings?.textDurationSeconds));
}
// v232 Maksimal durasi video & lagu dihitung dalam detik
// seperti durasi pesan (keputusan user 2026-12-30): streamer
// bisa mengatur 1 detik sampai 15 menit (900 detik), lagu
// mengikuti Video. Satu helper untuk setting, katalog,
// halaman streamer, snapshot gift, dan Tes; data lama/rusak
// dirapikan ke rentang yang sama, tidak dibulatkan ke menit.
function normalkanDurasiMaksMedia(value,
    fallback=DEFAULTS.maxDuration){
  const n=typeof value==='string'
    &&/^\d+(\.\d+)?$/.test(value.trim())
    ?Number(value.trim()):value;
  return Number.isFinite(n)
    ?Math.min(900,Math.max(1,Math.floor(n))):fallback;
}
function teksDurasiMaksMediaDetik(value,language='id'){
  const en=language==='en';
  const mentah=typeof value==='string'?value.trim():value;
  const sah=typeof mentah==='number'
    ?Number.isInteger(mentah)
    :/^\d+$/.test(String(mentah??''));
  const n=sah?Number(mentah):NaN;
  const rentang=en?'1 second–15 minutes':'1 detik–15 menit';
  if(!Number.isInteger(n)||n<1||n>900) return rentang;
  const setara=n<60
    ?(en?`${String(Math.round(n/60*100)/100)} minutes`
      :`${String(Math.round(n/60*100)/100).replace('.',',')} menit`)
    :formatDurasiMenitDetik(n,en?'en':'id');
  return en
    ?`${rentang} · ${n} ${jamakEn(n,'second')} = ${setara}`
    :`${rentang} · ${n} detik = ${setara}`;
}
// v231 Snapshot durasi media tidak pernah melewati maksimal
// video & lagu 15 menit, walau data masuk/rusak ekstrem.
function normalkanDurasiMediaSnapshot(value,fallback=null){
  const n=typeof value==='string'&&/^\d+$/.test(value.trim())
    ?Number(value.trim()):value;
  return Number.isInteger(n)&&n>0?Math.min(900,n):fallback;
}
// v234 Snapshot Video gift satu sumber: bagian yang ada
// dipertahankan apa adanya, bagian yang hilang/rusak
// kembali bawaan platform, BUKAN setting streamer terbaru.
// Link/gift lama tanpa snapshot tidak berubah janjinya
// hanya karena streamer mengubah harga/batas sesudahnya.
function normalkanVideoSettingsSnapshot(value){
  const v=value&&typeof value==='object'&&!Array.isArray(value)
    ?value:{};
  const harga=parseNominalKetat(v.pricePerSecond);
  const minimal=parseNominalKetat(v.minMedia);
  const volume=Number(v.videoVolume);
  const katalog=(Array.isArray(v.catalog)?v.catalog:[])
    .map(x=>parseNominalKetat(x))
    .filter(n=>n!==null&&n>=500&&n<=10000000&&n%500===0);
  return {videoOn:nilaiBool(v.videoOn),
    videoYoutube:v.videoYoutube===undefined
      ||v.videoYoutube===null?true:nilaiBool(v.videoYoutube),
    videoTiktok:v.videoTiktok===undefined
      ||v.videoTiktok===null?true:nilaiBool(v.videoTiktok),
    videoVolume:Number.isFinite(volume)
      ?Math.min(100,Math.max(0,Math.round(volume)))
      :DEFAULTS.videoVolume,
    pricePerSecond:harga!==null&&harga>=100&&harga<=10000
      &&harga%50===0?harga:DEFAULTS.pricePerSecond,
    minMedia:minimal!==null&&minimal>=2000
      &&minimal<=10000000&&minimal%500===0
      ?minimal:DEFAULTS.minMedia,
    maxDuration:normalkanDurasiMaksMedia(v.maxDuration),
    catalog:katalog.length?[...new Set(katalog)]
      .sort((a,b)=>a-b).slice(0,8):[...DEFAULTS.catalog],
    ttsBeforeVideo:v.ttsBeforeVideo!==false
      &&v.ttsBeforeVideo!=='false'};
}
function normalkanSnapshotVideoGift(data={},tab,amount){
  const videoSettings=normalkanVideoSettingsSnapshot(
    data.videoSettings);
  // Gift yang sudah masuk antrean tanpa snapshot batas
  // tidak dihidupkan/ditahan ulang oleh batas bawaan:
  // status masuknya dipertahankan (ditahan tetap ditahan,
  // menunggu/selesai tidak jadi ditahan). Link yang belum
  // masuk antrean memakai batas bawaan platform.
  const batasTersimpan=batasGiftBesarSah(
    data.autoplayLimitSnapshot);
  const statusAntrean=['ditahan','menunggu','diputar',
    'selesai','dilewati','dihentikan','gagal']
    .includes(String(data.status||'').trim().toLowerCase());
  const nominal=parseNominalKetat(amount)||0;
  const batasSnapshot=batasTersimpan??(statusAntrean
    ?(String(data.status).trim().toLowerCase()==='ditahan'
      ?Math.max(500,Math.floor((nominal-500)/500)*500)
      :Math.max(DEFAULTS.autoplayLimit,
        Math.ceil(nominal/500)*500))
    :DEFAULTS.autoplayLimit);
  return {videoSettings,
    // v235 Durasi snapshot tidak tembus maksimal snapshot-nya
    // sendiri (900 detik pada maks 30 jadi 30), sama seperti
    // durasi yang dihitung dari nominal.
    durationSeconds:tab==='teks'?null
      :Math.min(videoSettings.maxDuration,
        normalkanDurasiMediaSnapshot(data.durationSeconds,
          durasiMedia(amount,videoSettings))),
    autoplayLimitSnapshot:batasSnapshot};
}
// v234 Durasi media gift satu sumber untuk overlay,
// Kontrol, dan perkiraan antrean: snapshot sah dipakai,
// rusak/hilang dihitung dari snapshot Video gift itu
// (atau bawaan), tidak jadi kosong/selesai seketika dan
// tidak mengikuti setting terbaru.
function durasiMediaGift(item){
  if(!item||item.tab==='teks') return null;
  const snapshot=normalkanVideoSettingsSnapshot(item.videoSettings);
  return Math.min(snapshot.maxDuration,
    normalkanDurasiMediaSnapshot(item.durationSeconds,
      durasiMedia(item.amount,snapshot)));
}
// v147 Normalisasi kata terlarang: aksen dibuang, huruf/angka
// pengganti dibaca, huruf berulang dirapikan. Pemeriksaan per
// kata/frasa, bukan potongan bebas, supaya kata sah yang hanya
// mengandung potongan pendek (mis. kebabi) tidak salah ditolak.
// Frasa terbalik, kata yang dipisah spasi/titik, dan gabungan
// kata panjang tetap tertangkap.
function tokenKataTerlarang(text){
  const leet={'0':'o','2':'z','3':'e','4':'a','5':'s','6':'g','7':'t','8':'b','9':'g','@':'a','$':'s','€':'e','+':'t'};
  // v171 Huruf bergaya Unicode dinormalkan dulu: lebar,
  // bold, lingkaran, sans/script, superscript lewat NFKC;
  // small caps dan huruf kotak dipetakan manual karena
  // NFKC tidak mengubahnya. Huruf mirip alfabet lain tetap
  // dibaca sebagai huruf Latin yang sama.
  const mirip={'а':'a','е':'e','о':'o','р':'p','с':'c','у':'y','х':'x','і':'i','ї':'i','ј':'j','ѕ':'s','һ':'h','к':'k','м':'m','н':'h','т':'t','в':'b','α':'a','ε':'e','ο':'o','ρ':'p','τ':'t','υ':'u','χ':'x','ι':'i','κ':'k','ν':'v',
    // v173 Huruf tanpa titik, g kecil Unicode, dan A Cherokee
    // yang menyerupai huruf Latin dibaca sama.
    'ı':'i','ɡ':'g','Ꭺ':'a'};
  const kecil='ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡʏᴢ';
  const kotak='🅰🅱🅲🅳🅴🅵🅶🅷🅸🅹🅺🅻🅼🅽🅾🅿🆀🆁🆂🆃🆄🆅🆆🆇🆈🆉';
  const latin='abcdefghijklmnopqrstuvwyz';
  [...kecil].forEach((c,i)=>{ mirip[c]=latin[i]; });
  [...kotak].forEach((c,i)=>{ mirip[c]='abcdefghijklmnopqrstuvwxyz'[i]; });
  return [...String(text||'').normalize('NFKC').normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    // Huruf I besar sering dipakai menyerupai l: sIot, k0nt0I.
    .replace(/I/g,'1')]
    .map(c=>{
      // v173 Regional indicator 🇦-🇿 dibaca hurufnya.
      const kode=c.codePointAt(0);
      if(kode>=0x1F1E6&&kode<=0x1F1FF)
        return String.fromCharCode(97+kode-0x1F1E6);
      return mirip[c]||leet[c]||c.toLowerCase();
    }).join('')
    .replace(/[^a-z0-9*_!|]+/g,' ').trim().split(/\s+/).filter(Boolean)
    .map(w=>w.replace(/([a-z])\1+/g,'$1'));
}
function normalizeWord(text){ return tokenKataTerlarang(text).join(''); }
// v171 Karakter ambigu dibaca semua kemungkinannya: 1, |, !
// bisa i atau l (s1ot, sIot, 51ot, t010l, k0nt0I, s|ot).
// Garis bawah bisa pemisah (a_n_j_i_n_g) atau huruf yang
// disensor (anj_ng, anj__ng); bintang huruf yang disensor.
function varianTokenTerlarang(token){
  const dasar=String(token||'');
  const hasil=new Set();
  const tambah=t=>{
    const bersih=t.replace(/([a-z])\1+/g,'$1');
    if(bersih) hasil.add(bersih);
  };
  const kembangkan=(teks,indeks=0,keluar='')=>{
    if(hasil.size>256) return;
    if(indeks>=teks.length){ tambah(keluar); return; }
    const c=teks[indeks];
    if(c==='1'||c==='|'||c==='!'){
      kembangkan(teks,indeks+1,keluar+'i');
      kembangkan(teks,indeks+1,keluar+'l');
    }else if(c==='l'){
      // v173 l bisa mengganti i: anjlng dibaca anjing.
      kembangkan(teks,indeks+1,keluar+'l');
      kembangkan(teks,indeks+1,keluar+'i');
    }else if(c==='*'||c==='_'){
      // Sensor: satu huruf hilang, ditandai \u0001.
      kembangkan(teks,indeks+1,keluar+'\u0001');
      // Pemisah: dibuang.
      kembangkan(teks,indeks+1,keluar);
    }else kembangkan(teks,indeks+1,keluar+c);
  };
  kembangkan(dasar);
  // Rangkaian sensor berulang juga bisa satu huruf hilang.
  if(/[*_]{2,}/.test(dasar))
    kembangkan(dasar.replace(/[*_]+/g,'_'));
  return [...hasil];
}
function cocokTokenTerlarang(varian,utuh){
  if(varian===utuh) return true;
  if(varian.length===utuh.length&&varian.includes('\u0001')
      &&[...varian].every((c,i)=>c==='\u0001'||c===utuh[i]))
    return true;
  return false;
}
function findBannedInWords(words,...texts){
  // v235 Daftar kata snapshot rusak (bukan array / isi bukan
  // teks) tidak crash: hanya kata teks yang diperiksa.
  const daftar=(Array.isArray(words)?words:[])
    .filter(w=>typeof w==='string').map(w=>({
      mentah:w.trim(),kata:tokenKataTerlarang(w)}))
    .filter(w=>w.kata.join('').length>=3);
  const tokens=texts.flatMap(t=>tokenKataTerlarang(t));
  const tokensMentah=texts.flatMap(t=>String(t||'')
    .toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  const varian=tokens.map(varianTokenTerlarang);
  // Kata sah yang hanya diawali potongan pendek tidak salah
  // ditolak: judicially, slothful, babirusa, asuransi,
  // kebabi, slotmachine.
  const amanPersis=new Set(['judicial','judicialy','judiciary',
    'judiciaries','sloth','sloths','slothful','slothlike',
    'slotmachine','slotmachines','asuransi','asuransinya',
    'kebabi','kebabinya','babirusa','babirusanya','babilonia']);
  for(const {mentah,kata} of daftar){
    const utuh=kata.join('');
    // Kata tambahan angka murni hanya menangkap angka itu
    // persis, bukan bacaan leet-nya (123 bukan ize/lze).
    if(/^[0-9]+$/.test(mentah)){
      if(tokensMentah.includes(mentah)) return mentah;
      continue;
    }
    const kataVarian=kata.map(varianTokenTerlarang);
    // Persis per kata/frasa, termasuk varian ambigu/sensor.
    for(let i=0;i+kata.length<=tokens.length;i++){
      let cocok=true, cocokTerbalik=true;
      for(let j=0;j<kata.length;j++){
        if(!varian[i+j].some(v=>kataVarian[j].some(k=>
            cocokTokenTerlarang(v,k)))) cocok=false;
        const kTerbalik=kataVarian[kata.length-1-j];
        if(!varian[i+j].some(v=>kTerbalik.some(k=>
            cocokTokenTerlarang(v,k)))) cocokTerbalik=false;
      }
      if(cocok||cocokTerbalik) return utuh;
    }
    // Dipisah per huruf/kata: a n j i n g, an jing.
    for(let i=0;i<tokens.length;i++){
      let gabungan=new Set(['']);
      for(let j=i;j<Math.min(tokens.length,i+12);j++){
        const berikut=new Set();
        for(const g of gabungan) for(const v of varian[j]){
          const gabung=g+v;
          if(cocokTokenTerlarang(gabung,utuh)) return utuh;
          if(gabung.length<=utuh.length) berikut.add(gabung);
        }
        gabungan=berikut;
        if(!gabungan.size) break;
      }
    }
    for(let ti=0;ti<tokens.length;ti++){
      // Kata sah persis aman untuk semua variannya juga,
      // misalnya judicial yang varian l-i-nya judiciai.
      if(amanPersis.has(tokens[ti].replace(/[*_]/g,''))) continue;
      for(const t of varian[ti]){
        if(amanPersis.has(t.replace(/\u0001/g,''))) continue;
        const bersih=t.replace(/\u0001/g,'');
        // Gabungan kata panjang: anjingbanget.
        if(utuh.length>=5&&bersih.length>utuh.length
            &&bersih.includes(utuh)) return utuh;
        // Akhiran pendek kata pendek: slots, slotan, judian,
        // babian, fucker, asulah. Tambahan dibatasi supaya
        // babirusa/judicial/asuransi tidak kena.
        if(utuh.length===3){
          if(['nya','ku','mu','lah','kah','pun','an','i','s']
              .some(akhir=>bersih===utuh+akhir)) return utuh;
        }else if(utuh.length===4){
          const awalan=['','di','ke','se','me','pe','ber','ter',
            'per','pen','nge','you'];
          const akhiran=['','s','es','i','an','kan','lah','kah',
            'pun','nya','ku','mu','ing','ed','er','you'];
          if(awalan.some(a=>akhiran.some(z=>
              (a||z)&&bersih===a+utuh+z))) return utuh;
          // Gabungan kata lain minimal 4 huruf di tepi:
          // slotgacor/gacorslot tertangkap, kata sah babinsa,
          // babilon, judiman, judika lolos (v173).
          if(bersih.length>=utuh.length+4
              &&(bersih.startsWith(utuh)||bersih.endsWith(utuh)))
            return utuh;
        }
        // Dikelilingi huruf pendek: xslotx, xanjingx. v173
        // Hanya kata 4 huruf ke atas; kata 3 huruf seperti asu
        // di tengah kata sah masuk/kasur/kasus/Rasul tidak
        // boleh menolak kata sah itu.
        if(utuh.length>=4&&bersih.includes(utuh)
            &&bersih.length>utuh.length
            &&bersih.length<=utuh.length+2
            &&!bersih.startsWith(utuh)&&!bersih.endsWith(utuh))
          return utuh;
        // Kata terbalik utuh: gnijna, tols, iduj, ibab.
        // Kata 3 huruf dikecualikan supaya USA tidak kena asu.
        if(utuh.length>=4
            &&[...bersih].reverse().join('')===utuh)
          return utuh;
        // Sensor di dalam gabungan pendek: anj*ngbanget.
        if(t.includes('\u0001')&&t.length>=utuh.length){
          for(let i=0;i+utuh.length<=t.length;i++)
            if(cocokTokenTerlarang(t.slice(i,i+utuh.length),utuh)
                &&(utuh.length>=5||t.length<=utuh.length+3))
              return utuh;
        }
      }
    }
  }
  return null;
}
function findBannedWord(store,...texts){
  ensureState(store);
  return findBannedInWords([...DEFAULT_BANNED,...store.bannedWords],...texts);
}
function cleanBannedWords(words,language='id'){
  const en=language==='en';
  const seen=new Set(DEFAULT_BANNED.map(normalizeWord)), out=[];
  const dilewatiBawaan=[], dilewatiDobel=[];
  const daftar=Array.isArray(words)?words:[];
  if(daftar.filter(w=>String(w||'').trim()).length>MAKS_KATA_TAMBAHAN)
    return {ok:false,field:'words',fieldIndex:MAKS_KATA_TAMBAHAN,
      reason:en?`Extra words are limited to ${MAKS_KATA_TAMBAHAN}.`
        :`Kata tambahan maksimal ${MAKS_KATA_TAMBAHAN} kata.`};
  for(let i=0;i<daftar.length;i++){
    const word=String(daftar[i]||'').trim(); if(!word) continue;
    if(word.length>40)
      return {ok:false,field:'words',fieldIndex:i,
        reason:en?`Extra word ${i+1} is limited to 40 characters.`
          :`Kata tambahan ke-${i+1} maksimal 40 huruf.`};
    if(adaEmoji(word))
      return {ok:false,field:'words',fieldIndex:i,
        reason:en?`Extra word “${word}” must not contain emoji. Remove the emoji first.`
          :`Kata tambahan “${word}” tidak boleh berisi emoji. Hapus emojinya dulu.`};
    // v171 Kata tambahan bersimbol seperti spam!, @spam, ***
    // tidak bekerja menangkap kata polosnya; tolak jelas,
    // jangan lolos diam-diam. Tulis kata polosnya saja.
    if(/[^\p{L}\p{N}\s'’-]/u.test(word))
      return {ok:false,field:'words',fieldIndex:i,
        reason:en?`“${word}” contains symbols. Write the plain word, e.g. “spam”.`
          :`“${word}” berisi simbol. Tulis kata polosnya, contoh “spam”.`};
    const key=normalizeWord(word);
    const varianKunci=varianTokenTerlarang(key);
    if(key.length<3) return {ok:false,field:'words',fieldIndex:i,
      reason:en?`Extra word “${word}” is too short. Use at least 3 letters.`
        :`Kata tambahan “${word}” terlalu pendek. Minimal 3 huruf supaya bisa bekerja.`};
    if(seen.has(key)||varianKunci.some(v=>seen.has(v))){
      if(DEFAULT_BANNED.some(d=>varianKunci.includes(normalizeWord(d))))
        dilewatiBawaan.push(word); else dilewatiDobel.push(word);
      continue;
    }
    seen.add(key); varianKunci.forEach(v=>seen.add(v));
    out.push(word);
  }
  return {ok:true,words:out,dilewatiBawaan,dilewatiDobel};
}
// v173 Kata tambahan sah sebagian: satu kata buruk tidak
// menghapus kata sah lain, baik saat impor maupun ekspor.
function kataTambahanSahSebagian(words,language='id'){
  const out=[], seen=new Set(DEFAULT_BANNED.map(normalizeWord));
  let dilewati=0;
  for(const mentah of Array.isArray(words)?words:[]){
    const word=String(mentah||'').trim();
    if(!word) continue;
    const cek=cleanBannedWords([word],language);
    const key=normalizeWord(word);
    if(!cek.ok||!cek.words.length||seen.has(key)
        ||out.length>=MAKS_KATA_TAMBAHAN){ dilewati++; continue; }
    seen.add(key);
    varianTokenTerlarang(key).forEach(v=>seen.add(v));
    out.push(word);
  }
  return {words:out,dilewati};
}
// v171 Impor kata sebagian: satu kata buruk tidak memblokir
// kata baik lain. Kata tidak sah/dobel/bawaan dilewati dan
// dihitung jujur; frasa berkoma tetap satu frasa.
function imporKataTambahan(existing,masuk,language='id'){
  const en=language==='en';
  const awal=kataTambahanSahSebagian(existing,language);
  const words=[...awal.words];
  const seen=new Set([...DEFAULT_BANNED,...words].map(normalizeWord));
  let ditambah=0,dilewati=0;
  const tidakSah=[];
  for(const mentah of masuk||[]){
    // Baris bernomor dan berkutip dari file lain tetap terbaca:
    // 1. spam, "promo" menjadi spam, promo.
    const word=String(mentah||'').trim()
      .replace(/^\d+[.)]\s+/,'')
      .replace(/^["']+|["']+$/g,'')
      .replace(/,/g,' ')
      .replace(/\s+/g,' ').trim();
    if(!word) continue;
    const cek=cleanBannedWords([word],language);
    if(!cek.ok){ dilewati++; tidakSah.push(word); continue; }
    const key=normalizeWord(word);
    const varianKunci=varianTokenTerlarang(key);
    if(seen.has(key)||words.length>=MAKS_KATA_TAMBAHAN){
      dilewati++; continue;
    }
    seen.add(key); words.push(word); ditambah++;
  }
  return {ok:true,words,ditambah,dilewati,tidakSah,
    existingTidakSah:awal.dilewati>0,
    existingDilewati:awal.dilewati};
}
// v157 Dua kolom suara yang berbeda (user 2026-12-28):
// Pilihan suara Wanita/Pria, bawaan Wanita, dan Pilihan
// bahasa suara seperti sebelumnya berisi suara asli
// browser/OBS. Nilai bahasa kosong berarti suara bahasa
// Indonesia bawaan menurut jenisnya langsung terpilih di
// daftar (tanpa baris teks otomatis); nilai lain adalah
// voiceURI/nama suara pilihan streamer. Nilai dibaca
// langsung dari kolomnya, jadi mematikan suara lalu Simpan
// tidak menghapus pilihan. Nilai lama Wanita/Pria yang
// sempat tersimpan di tts_voice dipindah ke kolom jenis.
const NAMA_SUARA_WANITA=new Set(['female','wanita','perempuan','gadis','damayanti','zira','hazel','aria','jenny','sonia','neerja','samantha','karen','moira','fiona','veena','lekha','tessa','catherine','ana','sangeeta','heera','yasmin','nanami','katja','ayumi','haruka','kyoko','seoyeon','xiaoxiao','salma','fatima','aisha','priya','kavya','emma','sophia','isabella','mia','evelyn','harper','camila','gianna','abigail','luna','ella','elizabeth','sofia','avery','mila','aria','scarlett','penelope','layla','lillian','nora','zoey','riley','victoria','hannah','lily','aurora','nova','emilia','stella','maya','valentina','isla','eliana','ivonne','lucia','elena','carmen','maria','paulina','monica','renata','francisca','catalina','sabina','luciana','leticia','fernanda','chiara','giulia','francesca','alessia','martina','giorgia','greta','beatrice','alice','anna','lea','marie','johanna','laura','sophie','lisa','julia']);
const NAMA_SUARA_PRIA=new Set(['male','pria','laki','andika','ardi','david','mark','george','daniel','alex','fred','thomas','guy','christopher','eric','ryan','brian','andrew','steffan','prabhat','ravi','rishi','osman','keita','ichiro','kenji','hiroshi','minjun','jihoon','yusuf','omar','ahmed','muhammad','ali','hassan','ibrahim','khalid','james','john','robert','michael','william','richard','joseph','charles','matthew','anthony','donald','steven','paul','joshua','kenneth','kevin','edward','ronald','timothy','jason','jeffrey','jacob','gary','nicholas','jonathan','stephen','larry','justin','scott','brandon','benjamin','samuel','gregory','alexander','patrick','frank','raymond','jack','dennis','jerry','tyler','aaron','jose','nathan','adam','henry','douglas','zachary','kyle','noah','ethan','jeremy','harold','keith','christian','roger','gerald','carl','terry','sean','austin','arthur','lawrence','jordan','jesse','bryan','billy','bruce','gabriel','logan','alan','juan','albert','willie','elijah','randy','vincent','mason','roy','eugene','russell','bobby','victor','martin','ernest','phillip','todd','craig','shawn','clarence','philip','chris','johnny','earl','jimmy','antonio','danny','tony','luis','mike','stanley','leonard','dale','manuel','rodney','curtis','norman','allen','marvin','glenn','travis','jeff','chad','lee','melvin','alfred','francis','bradley','jesus','frederick','ray','joel','edwin','don','eddie','ricky','troy','randall','barry','bernard','mario','leroy','francisco','marcus','theodore','clifford','miguel','oscar','jay','jim','tom','calvin','jon','ronnie','bill','lloyd','tommy','leon','derek','warren','darrell','jerome','floyd','leo','alvin','tim','wesley','gordon','dean','greg','jorge','dustin','pedro','derrick','dan','lewis','corey','herman','maurice','vernon','roberto','clyde','glen','hector','shane','ricardo','sam','rick','lester','brent','ramon','charlie','gilbert','gene','marc','reginald','brett','angel','nathaniel','rafael','leslie','edgar','milton','raul','ben','chester','cecil','duane','franklin','andre','elmer','brad','ron','mitchell','roland','arnold','harvey','jared','adrian','karl','cory','claude','erik','darryl','jamie','neil','javier','fernando','clinton','ted','mathew','tyrone','darren','lonnie','lance','cody','julio','kelly','seth','arturo','renato','mauro','luca','matteo','lorenzo','gabriele','francesco','alessandro','marco']);
const PEMISAH_IDENTITAS_SUARA='\u001f';
function normalkanPilihanSuara(v){
  // v171 Identitas suara disimpan utuh tanpa potongan
  // 1.000 huruf; suara beralamat sangat panjang tetap
  // ditemukan lagi, bukan selamanya dianggap hilang.
  const nilai=String(v||'');
  const bersih=nilai.trim();
  return bersih==='wanita'||bersih==='pria'?'':nilai;
}
function nilaiPilihanSuara(voice){
  if(!voice) return '';
  return [voice.voiceURI||'',voice.name||'',voice.lang||'']
    .join(PEMISAH_IDENTITAS_SUARA);
}
function cocokPilihanSuara(voice,pilihan){
  const mau=normalkanPilihanSuara(pilihan);
  if(!voice||!mau) return false;
  if(mau.includes(PEMISAH_IDENTITAS_SUARA)){
    const [uri='',nama='',bahasa='']=mau.split(PEMISAH_IDENTITAS_SUARA);
    const bahasaSama=String(voice.lang||'').replace(/_/g,'-').toLowerCase()
      ===String(bahasa).replace(/_/g,'-').toLowerCase();
    return (voice.voiceURI||'')===uri&&(voice.name||'')===nama&&bahasaSama;
  }
  return (voice.voiceURI||'')===mau||(voice.name||'')===mau;
}
function namaPilihanSuara(pilihan){
  const mau=normalkanPilihanSuara(pilihan);
  if(!mau.includes(PEMISAH_IDENTITAS_SUARA)) return mau;
  const [,nama='',bahasa='']=mau.split(PEMISAH_IDENTITAS_SUARA);
  return nama?(bahasa?`${nama} (${bahasa})`:nama):mau;
}
function normalkanJenisSuara(v){
  return String(v||'').trim().toLowerCase()==='pria'?'pria':'wanita';
}
// v172 Baris teks otomatis di Pilihan bahasa suara dihapus
// (user 2026-12-28): daftar hanya berisi suara asli
// browser/OBS dan suara bahasa Indonesia bawaan menurut
// Pilihan suara langsung terpilih sebagai suara aslinya,
// misalnya Microsoft Gadis Online (id-ID). Nilai tersimpan
// kosong tetap berarti bawaan itu, jadi memilihnya di layar
// tidak mengaktifkan Simpan dan tidak ikut tersimpan sebagai
// pilihan spesifik; streamer memilih suara lain barulah
// nilainya menjadi pilihan spesifik.
function nilaiSuaraFormEl(select){
  if(!select||select.dataset.otomatis==='1') return '';
  return normalkanPilihanSuara(select.value);
}
function jenisSuaraDariNama(nama){
  // v171 Jenis suara dari kata utuh, bukan potongan nama:
  // Daniela bukan Daniel, Thomasina bukan Thomas, dan
  // Maria tidak terbaca wanita hanya karena mengandung aria.
  const token=String(nama||'').toLowerCase()
    .split(/[^a-z]+/).filter(Boolean);
  const wanita=token.some(t=>NAMA_SUARA_WANITA.has(t));
  const pria=token.some(t=>NAMA_SUARA_PRIA.has(t));
  return wanita===pria?'':wanita?'wanita':'pria';
}
function namaSuaraBersih(nama){
  const bersih=teksUntukSuara(nama)
    .replace(/[^\p{L}\p{N} ()-]/gu,' ').replace(/\s+/g,' ').trim();
  return /[\p{L}\p{N}]/u.test(bersih)?bersih:'Suara browser';
}
// v165 Satu aturan nama yang dibacakan TTS: sesudah emoji
// dan simbol dibersihkan harus tersisa huruf atau angka.
// Dipakai nama panggilan streamer dan nama pengirim gift,
// supaya nama emoji saja tidak lolos lalu hilang dari bacaan.
function namaBisaDibacakan(nama){
  return /[\p{L}\p{N}]/u.test(teksUntukSuara(nama));
}
// v243 User 2026-12-30: emoji tidak boleh di semua kolom
// nama/judul/pesan dan permukaan sekelas. Satu pendeteksi
// untuk semua validator: emoji biasa, gabungan ZWJ,
// warna kulit, bendera, keycap, dan simbol bergambar
// (hati, matahari, copyright bertanda emoji, dll.).
// Tanda baca biasa tetap boleh.
function adaEmoji(teks){
  return /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\uFE0F]|[#*0-9]\uFE0F?\u20E3/u
    .test(String(teks||''));
}
function alasanEmoji(label,language='id'){
  return language==='en'
    ?`${label} must not contain emoji.`
    :`${label} tidak boleh berisi emoji.`;
}
// v173 Karakter tak terlihat (zero-width, bidi override)
// dibuang dan tidak dihitung isi: pesan hanya zero-width
// adalah pesan kosong, bukan pesan wajib yang terpenuhi.
function bersihkanTakTerlihat(text){
  return String(text||'')
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g,'');
}
function pesanTerlihat(text){
  return bersihkanTakTerlihat(text).trim().length>0;
}
// v167 Satu aturan untuk semua nama wajib: nama streamer
// Daftar/Profil, nama pemilik wallet, dan judul target
// Milestone. Emoji/simbol saja ditolak di kolomnya, bukan
// lolos lalu tampil kosong atau hilang dari bacaan.
function validateNamaWajib(label,value,field,max=30){
  const nama=String(value||'').replace(/\s+/g,' ').trim();
  if(!nama) return {ok:false,field,reason:`${label} wajib diisi.`};
  if(nama.length>max)
    return {ok:false,field,reason:`${label} maksimal ${max} huruf.`};
  if(adaEmoji(nama))
    return {ok:false,field,reason:alasanEmoji(label)};
  if(!namaBisaDibacakan(nama))
    return {ok:false,field,
      reason:`${label} harus berisi huruf/angka, bukan emoji/simbol saja.`};
  return {ok:true,value:nama};
}
function validateProfileSettings({profileName,profileSlug}={}){
  const nama=validateNamaWajib('Nama streamer',profileName,'profileName',30);
  if(!nama.ok) return nama;
  const slug=String(profileSlug||'').trim().toLowerCase();
  if(!/^[a-z0-9][a-z0-9-]{1,18}[a-z0-9]$/.test(slug))
    return {ok:false,field:'profileSlug',
      reason:'Nama halaman 3-20 karakter: huruf kecil, angka, tanda hubung (tidak di awal/akhir).'};
  return {ok:true,profileName:nama.value,profileSlug:slug};
}
function validateWalletSettings({walletOwner,walletNumber,walletProvider}={}){
  const nama=validateNamaWajib('Nama pemilik',walletOwner,'walletOwner',60);
  if(!nama.ok) return nama;
  if(adaEmoji(walletNumber))
    return {ok:false,field:'walletNumber',
      reason:alasanEmoji('Nomor wallet / bank')};
  if(adaEmoji(walletProvider))
    return {ok:false,field:'walletProvider',
      reason:alasanEmoji('Penyedia wallet / bank')};
  return {ok:true,walletOwner:nama.value};
}
// v214 Target Milestone satu validator: format titik ribuan
// sama kolom nominal lain, tidak diam-diam jadi nominal lain.
// Batas atas sementara Rp100.000.000 (keputusan tercatat:
// batas pastinya menunggu user), kelipatan Rp500.
const MAKS_TARGET_MILESTONE=100000000;
// v216 Batas judul Milestone 40 huruf (user 2026-12-29),
// satu sumber untuk kolom, validator, draft, pratinjau, Tes.
// Judul lama lebih 40 tidak dipotong diam-diam: tetap tampil
// utuh, ditandai tidak sah, streamer memendekkan sebelum Simpan.
const MAKS_JUDUL_MILESTONE=40;
// v229 Judul dihitung per grapheme yang terlihat (emoji
// satu huruf), karakter tak terlihat dibuang, dan judul
// bukan teks dari data rusak tidak tampil [object Object].
function judulMilestoneBersih(value){
  // v242 Emoji gabungan (keluarga dll.) memakai ZWJ
  // U+200D sebagai perekat satu grapheme: perekat itu
  // dipertahankan khusus judul Milestone supaya emoji
  // tidak pecah jadi beberapa dan hitungan 40 huruf
  // benar. Karakter tak terlihat lain tetap dibuang;
  // ZWJ lepas di tepi/dobel/di samping spasi dibuang.
  // v250 Pembersihan harus idempoten: ZWJ lepas di antara
  // spasi yang dibuang menyisakan spasi dobel, jadi spasi
  // diringkas lagi sesudahnya. Tanpa ini hitungan tampil
  // dan batas keras bilang 41/40, sedangkan validator
  // yang membersihkan dua kali menerima 40/40.
  return (typeof value==='string'?value:'')
    .replace(/[\u200B-\u200C\u200E-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g,'')
    .replace(/\s+/g,' ')
    .replace(/\u200D{2,}/g,'\u200D')
    .replace(/(^| )\u200D|\u200D(?=$| )/g,'$1')
    .replace(/\s+/g,' ')
    .trim();
}
function panjangJudulMilestone(value){
  const teks=judulMilestoneBersih(value);
  try{ return [...new Intl.Segmenter('id',
    {granularity:'grapheme'}).segment(teks)].length; }
  catch(e){ return [...teks].length; }
}
// v246 Batas keras kolom (user 2026-12-30): batas 40 huruf
// berarti streamer tidak bisa menulis lebih dari 40 huruf,
// begitu juga kolom lain hanya sampai yang diizinkan.
// Ketik/tempel/seret hanya masuk sebanyak yang muat; data
// lama yang sudah melebihi batas tampil utuh ditandai tidak
// sah, tidak dipotong diam-diam, dan hanya bisa dikurangi
// dulu sebelum menambah lagi. Emoji tetap ditolak merah
// seperti sebelumnya, bukan diblokir diam-diam di sini.
function hitungHurufKolom(teks,hitung){
  const nilai=String(teks??'');
  // v248 Judul Milestone: batas keras memakai hitungan
  // yang sama dengan yang tampil dan validator (spasi
  // tepi dibuang, spasi dobel diringkas). Spasi ekstra
  // tidak mengunci kolom sebelum hitungan mencapai 40.
  if(hitung==='judul-milestone')
    return panjangJudulMilestone(nilai);
  if(hitung!=='grapheme') return nilai.length;
  try{ return [...new Intl.Segmenter('id',
    {granularity:'grapheme'}).segment(nilai)].length; }
  catch(e){ return [...nilai].length; }
}
function potonganHuruf(teks,hitung){
  const nilai=String(teks??'');
  if(hitung==='grapheme'||hitung==='judul-milestone'){
    try{ return [...new Intl.Segmenter('id',
      {granularity:'grapheme'}).segment(nilai)]
      .map(bagian=>bagian.segment); }
    catch(e){}
  }
  return [...nilai];
}
function hasilSisipBatasHuruf(nilai,awal,akhir,sisip,batas,hitung){
  const teks=String(nilai??''), masuk=String(sisip??'');
  const a=Math.max(0,Math.min(teks.length,awal??teks.length));
  const b=Math.max(a,Math.min(teks.length,akhir??a));
  // v248 Tanpa penolakan awal di batas persis: sisipan
  // yang hitungannya tidak bertambah (tanda gabung, spasi
  // tepi judul) tetap masuk; loop calon di bawah yang
  // menjaga batasnya, termasuk data lama lewat batas.
  let diterima='';
  for(const potong of potonganHuruf(masuk,hitung)){
    const calon=teks.slice(0,a)+diterima+potong+teks.slice(b);
    if(hitungHurufKolom(calon,hitung)>batas) break;
    diterima+=potong;
  }
  if(!diterima) return null;
  return {value:teks.slice(0,a)+diterima+teks.slice(b),
    caret:a+diterima.length,penuh:diterima.length<masuk.length};
}
function hasilSisipBatasAngka(nilai,awal,akhir,sisip,maks){
  const teks=String(nilai??''), masuk=String(sisip??'');
  const a=Math.max(0,Math.min(teks.length,awal??teks.length));
  const b=Math.max(a,Math.min(teks.length,akhir??a));
  const dasar=teks.slice(0,a)+teks.slice(b);
  const angkaDasar=Number(dasar.replace(/[^0-9]/g,''));
  if(Number.isFinite(angkaDasar)&&angkaDasar>maks) return null;
  // v252 Sisipan angka yang melewati maks ditolak utuh,
  // tidak dipotong diam-diam jadi nominal sah lain
  // (tempel 200.000.000 tidak boleh jadi 20.000.000).
  const calonUtuh=teks.slice(0,a)+masuk+teks.slice(b);
  const angkaUtuh=Number(calonUtuh.replace(/[^0-9]/g,''));
  if(Number.isFinite(angkaUtuh)&&angkaUtuh>maks) return null;
  const diterima=masuk;
  if(!diterima) return null;
  return {value:teks.slice(0,a)+diterima+teks.slice(b),
    caret:a+diterima.length,penuh:diterima.length<masuk.length};
}
function kolomLewatBatas(input){
  const batasHuruf=Number(input?.dataset?.batasHuruf||0);
  if(batasHuruf&&hitungHurufKolom(input.value,
      input.dataset.batasHitung)>batasHuruf)
    return {jenis:'huruf',batas:batasHuruf};
  const batasAngka=Number(input?.dataset?.batasAngka||0);
  if(batasAngka){
    const angka=Number(String(input.value||'')
      .replace(/[^0-9]/g,''));
    if(Number.isFinite(angka)&&angka>batasAngka)
      return {jenis:'angka',batas:batasAngka};
  }
  return null;
}
function validateMilestoneSettings({title,target,language='id'}={}){
  const en=language==='en';
  const judulMentah=judulMilestoneBersih(title);
  const panjangJudul=panjangJudulMilestone(judulMentah);
  if(!judulMentah) return {ok:false,field:'title',
    reason:en?'Milestone title is required.':'Judul Milestone wajib diisi.'};
  if(panjangJudul>MAKS_JUDUL_MILESTONE)
    return {ok:false,field:'title',
    reason:en?`Title max ${MAKS_JUDUL_MILESTONE} characters (now ${panjangJudul}). Shorten it.`
        :`Judul maksimal ${MAKS_JUDUL_MILESTONE} huruf (sekarang ${panjangJudul}). Pendekkan.`};
  if(adaEmoji(judulMentah)) return {ok:false,field:'title',
    reason:alasanEmoji(en?'Milestone title':'Judul Milestone',
      language)};
  if(!namaBisaDibacakan(judulMentah)) return {ok:false,field:'title',
    reason:en?'Title must contain letters/numbers, not emoji/symbols only.'
       :'Judul harus berisi huruf/angka, bukan emoji/simbol saja.'};
  // v217 Target boleh kosong (user 2026-12-29): tanpa
  // target bawaan, kartu hanya menampilkan jumlah gift
  // yang masuk, tanpa persenan/kekurangan.
  if(target===null||target===undefined
      ||String(target).trim()==='')
    return {ok:true,title:judulMentah,target:null};
  const nominal=parseNominalKetat(target);
  if(nominal===null||nominal<1000
      ||nominal>MAKS_TARGET_MILESTONE||nominal%500!==0)
    return {ok:false,field:'target',
      reason:en?'Target: leave empty, or Rp1.000–Rp100.000.000 in multiples of Rp500.'
         :'Target: kosongkan, atau Rp1.000–Rp100.000.000 kelipatan Rp500.'};
  return {ok:true,title:judulMentah,target:nominal};
}
// v258 Overlay Subathon cek1 + judul opsional (user
// 2026-12-31): judul boleh kosong; kosong overlay hanya
// jam tanpa teks pengganti/label keadaan. Terisi judul
// di atas jam. Keadaan hanya panel/Kontrol. Satu
// validator untuk panel, Simpan, Tes, dan data lama:
// nilai tidak sah ditandai merah, tidak diubah diam-diam.
const MAKS_JUDUL_SUBATHON=40;
const BATAS_SUBATHON={ruleAmount:[500,10000000],
  ruleMinutes:[1,1440],maxAddedMinutes:[0,10080],
  startMinutes:[1,1440]};
function judulSubathonBersih(value){
  return judulMilestoneBersih(value);
}
function panjangJudulSubathon(value){
  return panjangJudulMilestone(judulSubathonBersih(value));
}
// v269 Gaya tampilan jam Subathon (user 2026-12-31):
// daftar gaya streamer yang pilih menggantikan animasi
// lama Berdenyut/Berkedip. Yang bulat, Kotak digital,
// Kaca blur, dan Garis aksen tidak dipakai. Pilihan
// lama denyut/kedip-akhir kembali Biasa.
const GAYA_JAM_SUBATHON=['biasa','neon','minimal','pil',
  'bar','buka-kartu'];
function normalkanGayaJamSubathon(v){
  return GAYA_JAM_SUBATHON.includes(v)?v:'biasa';}
function labelGayaJamSubathon(gaya,language='id'){
  const en=language==='en';
  return {biasa:en?'Normal':'Biasa',
    neon:en?'Neon accent':'Neon aksen',
    minimal:'Minimal',
    pil:en?'Capsule pill':'Pil kapsul',
    bar:en?'Progress bar':'Bar progress',
    'buka-kartu':en?'Flip card':'Buka kartu'}
    [normalkanGayaJamSubathon(gaya)];}
function kelasGayaJamSubathon(gaya){
  return 'subathon-gaya-'+normalkanGayaJamSubathon(gaya);}
// v269 Penyebut Bar progress pilihan aman sementara:
// sisa dibagi total waktu awal + tambahan gift/manual
// yang pernah masuk periode ini. Gift/manual menambah
// sisa dan totalnya, jadi bar ikut membesar lagi.
function totalWaktuSubathon(sub={}){
  // v270 Awal periode dibekukan: mengubah Waktu awal
  // sesudah mulai tidak mengubah penyebut Bar retroaktif,
  // pratinjau sama dengan sesudah Simpan.
  const awal=Math.max(0,Number(sub.periodStartSeconds
    ??sub.startSeconds)||3600);
  const gift=Math.max(0,Number(sub.addedSeconds)||0);
  const manualGross=sub.manualGrossAddedSeconds===undefined
    ?Math.max(0,Number(sub.manualAddedSeconds)||0)
    :Math.max(0,Number(sub.manualGrossAddedSeconds)||0);
  return Math.max(awal+gift+manualGross,
    Math.max(0,Number(sub.remainingSeconds)||0),1);}
function persenBarSubathon(sub={},sisaDetik,totalDetik){
  const sisa=sisaDetik===undefined
    ?Math.max(0,Number(sub.remainingSeconds)||0)
    :Math.max(0,Number(sisaDetik)||0);
  const total=totalDetik===undefined
    ?totalWaktuSubathon({...sub,remainingSeconds:sisa})
    :Math.max(1,Number(totalDetik)||1,sisa);
  return Math.min(100,Math.max(0,sisa/total*100));}
function isiJamSubathonHtml(sisaDetik,gaya,totalDetik){
  const g=normalkanGayaJamSubathon(gaya);
  const jam=formatClock(sisaDetik);
  if(g==='bar'){
    const persen=persenBarSubathon({},sisaDetik,totalDetik);
    return `<b class="subathon-clock-text">${jam}</b><div class="subathon-bar" role="progressbar" aria-label="Subathon" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(persen)}"><span style="width:${persen.toFixed(2)}%"></span></div>`;
  }
  if(g==='buka-kartu'){
    return jam.split(':').map((grup,gi)=>
      (gi?'<span class="subathon-flip-colon" aria-hidden="true">:</span>':'')
      +`<span class="subathon-flip-group">${[...grup].map(d=>
        `<span class="subathon-flip-digit" data-digit="${d}"><span class="subathon-flip-leaf"><span class="subathon-flip-face subathon-flip-front">${d}</span><span class="subathon-flip-face subathon-flip-back" aria-hidden="true">${d}</span></span></span>`).join('')}</span>`
    ).join('');
  }
  return `<b class="subathon-clock-text">${jam}</b>`;
}
function jamSubathonHtml(sub={},opsi={}){
  const gaya=normalkanGayaJamSubathon(sub.clockStyle);
  const sisa=Math.max(0,Number(sub.remainingSeconds)||0);
  const total=opsi.totalDetik===undefined
    ?totalWaktuSubathon(sub):opsi.totalDetik;
  const kelas=opsi.kelas||'subathon-clock';
  const jamPanjang=formatClock(sisa).length>12
    ?' subathon-jam-sangat-panjang'
    :formatClock(sisa).length>9?' subathon-jam-panjang':'';
  return `<div class="${kelas} ${kelasGayaJamSubathon(gaya)}${jamPanjang}" role="timer" aria-label="${formatClock(sisa)}" data-clock-style="${gaya}" data-seconds="${sisa}" data-total-seconds="${total}" ${opsi.timerAttr||'data-subathon-timer'}>${isiJamSubathonHtml(sisa,gaya,total)}</div>`;
}
function perbaruiJamSubathon(el,sisaDetik,opsi={}){
  if(!el||!el.classList) return;
  const gaya=normalkanGayaJamSubathon(
    opsi.gaya||el.dataset?.clockStyle);
  const sisa=Math.max(0,Number(sisaDetik)||0);
  const total=opsi.totalDetik===undefined
    ?Math.max(1,Number(el.dataset?.totalSeconds)||1,sisa)
    :Math.max(1,Number(opsi.totalDetik)||1,sisa);
  const gayaLama=el.dataset?.clockStyle;
  el.dataset.clockStyle=gaya;
  el.dataset.seconds=String(sisa);
  el.dataset.totalSeconds=String(total);
  el.setAttribute?.('aria-label',formatClock(sisa));
  for(const g of GAYA_JAM_SUBATHON)
    el.classList.toggle('subathon-gaya-'+g,g===gaya);
  const jam=formatClock(sisa);
  // v270 Jam menyeberang 100 jam saat halaman terbuka
  // ikut menyusut, tidak hanya saat pertama digambar.
  el.classList.toggle('subathon-jam-panjang',
    jam.length>9&&jam.length<=12);
  el.classList.toggle('subathon-jam-sangat-panjang',
    jam.length>12);
  if(gaya==='buka-kartu'){
    const digitBaru=jam.replace(/:/g,'');
    const digitEl=[...el.querySelectorAll(
      '.subathon-flip-digit')];
    if(gayaLama!=='buka-kartu'
        ||digitEl.length!==digitBaru.length){
      el.innerHTML=isiJamSubathonHtml(sisa,gaya,total);
      return;
    }
    const kurangiGerak=typeof window!=='undefined'
      &&(window.matchMedia?.(
        '(prefers-reduced-motion: reduce)').matches
        ||window.matchMedia?.(
          '(forced-colors: active)').matches);
    digitEl.forEach((kotak,i)=>{
      const lama=kotak.dataset.digit;
      const baru=digitBaru[i];
      if(lama===baru) return;
      kotak.dataset.digit=baru;
      const leaf=kotak.querySelector('.subathon-flip-leaf');
      const depan=kotak.querySelector('.subathon-flip-front');
      const belakang=kotak.querySelector('.subathon-flip-back');
      if(!leaf||!depan||!belakang||kurangiGerak){
        if(depan) depan.textContent=baru;
        if(belakang) belakang.textContent=baru;
        leaf?.classList.remove('subathon-flip-jalan');
        return;
      }
      depan.textContent=lama;
      belakang.textContent=baru;
      leaf.classList.remove('subathon-flip-jalan');
      void leaf.offsetWidth;
      leaf.classList.add('subathon-flip-jalan');
      leaf.onanimationend=()=>{
        depan.textContent=baru;
        leaf.classList.remove('subathon-flip-jalan');
        leaf.onanimationend=null;
      };
    });
    return;
  }
  if(gayaLama==='buka-kartu'
      ||!el.querySelector('.subathon-clock-text')){
    el.innerHTML=isiJamSubathonHtml(sisa,gaya,total);
    return;
  }
  const teks=el.querySelector('.subathon-clock-text');
  if(teks) teks.textContent=jam;
  if(gaya==='bar'){
    let bar=el.querySelector('.subathon-bar');
    if(!bar){
      el.innerHTML=isiJamSubathonHtml(sisa,gaya,total);
      return;
    }
    const persen=persenBarSubathon({},sisa,total);
    bar.setAttribute('aria-valuenow',String(Math.round(persen)));
    const isi=bar.querySelector('span');
    if(isi) isi.style.width=persen.toFixed(2)+'%';
  }else el.querySelector('.subathon-bar')?.remove();
}
function perbaruiKelasGayaJam(el,sisaDetik,berjalan=true){
  // Nama lama dipertahankan untuk pemanggil tick; kini
  // memperbarui isi jam sesuai gaya tampilan, bukan
  // animasi denyut/kedip.
  perbaruiJamSubathon(el,sisaDetik);
}
// v268 Fase animasi jam ditangkap sebelum elemen
// dilepas render dan dipulihkan sesudah terpasang lagi.
// v269 Hanya daun Buka kartu yang beranimasi; fase
// daun yang sedang membalik dipertahankan antar-render.
function tangkapAnimasiJam(el){
  try{
    const animasi=el?.querySelector?.(
      '.subathon-flip-jalan')?.getAnimations?.()
      .find(a=>a.animationName);
    if(!animasi) return null;
    return {nama:animasi.animationName,
      currentTime:Number(animasi.currentTime)||0,
      at:Date.now()};
  }catch(e){ return null; }
}
function pulihkanAnimasiJam(el,fase){
  if(!el||!fase) return;
  try{
    const animasi=el.querySelector?.(
      '.subathon-flip-jalan')?.getAnimations?.()
      .find(a=>a.animationName===fase.nama);
    if(animasi) animasi.currentTime=fase.currentTime
      +Math.max(0,Date.now()-fase.at);
  }catch(e){}
}
function validateSubathonSettings(data={}){
  const en=data.language==='en';
  const fail=(field,reason)=>({ok:false,field,reason});
  const title=judulSubathonBersih(data.title);
  if(panjangJudulSubathon(title)>MAKS_JUDUL_SUBATHON)
    return fail('title',en
      ?`Title max ${MAKS_JUDUL_SUBATHON} characters (now ${panjangJudulSubathon(title)}). Shorten it.`
      :`Judul maksimal ${MAKS_JUDUL_SUBATHON} huruf (sekarang ${panjangJudulSubathon(title)}). Pendekkan.`);
  if(title&&adaEmoji(title))
    return fail('title',alasanEmoji(
      en?'Subathon title':'Judul Subathon',data.language));
  if(title&&!namaBisaDibacakan(title))
    return fail('title',en
      ?'Title must contain letters/numbers, or leave it empty.'
      :'Judul harus berisi huruf/angka, atau kosongkan.');
  const angka=(field,labelId,labelEn)=>{
    const n=parseNominalKetat(data[field]);
    const [min,maks]=BATAS_SUBATHON[field];
    if(n===null||n<min||n>maks
        ||(field==='ruleAmount'&&n%500!==0))
      return {error:fail(field,en
        ?`${labelEn} must be ${angkaRibuan(min)}–${angkaRibuan(maks)}${field==='ruleAmount'?', in multiples of Rp500':''}.`
        :`${labelId} harus ${angkaRibuan(min)}–${angkaRibuan(maks)}${field==='ruleAmount'?', kelipatan Rp500':''}.`)};
    return {value:n};
  };
  const ruleAmount=angka('ruleAmount',
    'Setiap gift sebesar','Gift amount');
  if(ruleAmount.error) return ruleAmount.error;
  const ruleMinutes=angka('ruleMinutes',
    'Waktu bertambah','Added time');
  if(ruleMinutes.error) return ruleMinutes.error;
  const maxAddedMinutes=angka('maxAddedMinutes',
    'Maksimal tambah waktu','Maximum added time');
  if(maxAddedMinutes.error) return maxAddedMinutes.error;
  const startMinutes=angka('startMinutes',
    'Waktu awal','Starting time');
  if(startMinutes.error) return startMinutes.error;
  return {ok:true,title,ruleAmount:ruleAmount.value,
    ruleMinutes:ruleMinutes.value,
    maxAddedMinutes:maxAddedMinutes.value,
    startMinutes:startMinutes.value,
    clockStyle:normalkanGayaJamSubathon(data.clockStyle),
    startSeconds:startMinutes.value*60};
}
// v259 Snapshot Subathon dikunci saat bukti cocok sama
// Milestone: aktif/periode/aturan/maksimal saat uang
// masuk yang berlaku, bukan keadaan redeem/approve.
function snapshotSubathonGift(store){
  const sub=store.subathon||{};
  // v265 Judul lama tidak sah tidak mematikan snapshot:
  // kelayakan hanya aktif + aturan angka sah.
  const valid=validateSubathonSettings({title:'',
    ruleAmount:sub.ruleAmount,ruleMinutes:sub.ruleMinutes,
    maxAddedMinutes:sub.maxAddedMinutes,
    startMinutes:Math.round((Number(sub.startSeconds)||0)/60)
      ||sub.startMinutes});
  return {eligible:!!sub.enabled&&valid.ok,
    periodId:parseNominalKetat(sub.periodId)??1,
    ruleAmount:valid.ok?valid.ruleAmount:DEFAULTS.subathonRuleAmount,
    ruleMinutes:valid.ok?valid.ruleMinutes:DEFAULTS.subathonRuleMinutes,
    maxAddedMinutes:valid.ok?valid.maxAddedMinutes:0};
}
function normalkanSnapshotSubathon(v){
  if(!v||typeof v!=='object'||Array.isArray(v)) return null;
  const valid=validateSubathonSettings({title:'',
    ruleAmount:v.ruleAmount,ruleMinutes:v.ruleMinutes,
    maxAddedMinutes:v.maxAddedMinutes,startMinutes:60});
  const periodId=parseNominalKetat(v.periodId);
  if(!valid.ok||periodId===null||periodId<0) return null;
  return {eligible:typeof v.eligible==='boolean'
      ?v.eligible:nilaiBool(v.eligible),
    periodId,ruleAmount:valid.ruleAmount,
    ruleMinutes:valid.ruleMinutes,
    maxAddedMinutes:valid.maxAddedMinutes};
}
// v268 Snapshot periode masa depan/ekstrem dilewatkan
// permanen di snapshotnya sendiri, bukan hanya field
// turunan: Reset yang mengejar nomornya tidak
// menghidupkannya lagi.
function lewatkanSnapshotSubathon(pemilik,antrean=false){
  const snap=normalkanSnapshotSubathon(
    pemilik.subathonSnapshot);
  if(snap) pemilik.subathonSnapshot={...snap,eligible:false};
  pemilik.subathonLewat=true;
  if(antrean) pemilik.subathonPeriodId=0;
}
// v268 Periode kini adalah bukti kontribusi maksimal;
// tanda lewat hanya menggugurkan periode tak diketahui.
function kontribusiSubathonPeriodeKini(q,periodeKini){
  const p=parseNominalKetat(q.subathonPeriodId);
  const snap=normalkanSnapshotSubathon(
    q.subathonSnapshot);
  return p===periodeKini||snap?.periodId===periodeKini
    ||(p===null&&!snap&&!nilaiBool(q.subathonLewat));
}
// v270 Item yang terbukti sudah menambah (added>0) adalah
// bukti konsumsi maksimal walau dilaporkan/lewat/periode
// depan: gift baru tidak membelanjakan jatah yang sama.
function buktiKontribusiSubathon(q,periodeKini){
  if(!(parseNominalKetat(q.subathonAddedSeconds)>0))
    return false;
  const p=parseNominalKetat(q.subathonPeriodId);
  const snap=normalkanSnapshotSubathon(
    q.subathonSnapshot);
  return (p!==null&&p>=periodeKini)
    ||(snap&&snap.periodId>=periodeKini)
    ||(p===null&&!snap);
}
function kesalahanSubathon(data={}){
  const hasil=[];
  const judul=validateSubathonSettings({title:data.title,
    ruleAmount:10000,ruleMinutes:5,maxAddedMinutes:0,
    startMinutes:60,language:data.language});
  if(!judul.ok) hasil.push(judul);
  for(const field of ['ruleAmount','ruleMinutes',
      'maxAddedMinutes','startMinutes']){
    const valid=validateSubathonSettings({title:'',
      ruleAmount:10000,ruleMinutes:5,maxAddedMinutes:0,
      startMinutes:60,language:data.language,
      [field]:data[field]});
    if(!valid.ok) hasil.push(valid);
  }
  return hasil;
}
function keadaanSubathon(sub={}){
  if(!sub.enabled) return 'mati';
  if(Number(sub.remainingSeconds)<=0) return 'selesai';
  if(sub.running) return 'berjalan';
  return sub.started?'dijeda':'belum-mulai';
}
function teksKeadaanSubathon(sub={},language='id'){
  const en=language==='en';
  return {mati:en?'Off':'Mati',
    selesai:en?'Finished':'Selesai',
    berjalan:en?'Running':'Berjalan',
    dijeda:en?'Paused':'Dijeda',
    'belum-mulai':en?'Not started':'Belum mulai'}
    [keadaanSubathon(sub)];
}
function nilaiSubathonTampil(value){
  if(value===null||value===undefined) return '';
  if(typeof value==='number'&&Number.isFinite(value)){
    if(Number.isInteger(value))
      return value<0?'-'+angkaRibuan(-value):angkaRibuan(value);
    return String(value).replace('.',',');
  }
  return String(value);
}
function normalkanDraftSubathon(data={},fallback={},fallbackOn){
  const sub=fallback||{};
  const tersimpan={
    enabled:fallbackOn===undefined?!!sub.enabled:!!fallbackOn,
    title:judulSubathonBersih(sub.title),
    ruleAmount:sub.ruleAmount,ruleMinutes:sub.ruleMinutes,
    maxAddedMinutes:sub.maxAddedMinutes,
    clockStyle:normalkanGayaJamSubathon(sub.clockStyle),
    startMinutes:Math.round((Number(sub.startSeconds)||0)/60)
      ||sub.startMinutes};
  const ambil=(kunci,nilaiTersimpan)=>data[kunci]===undefined
    ?nilaiTersimpan:data[kunci];
  const draft={
    enabled:nilaiBool(ambil('enabled',tersimpan.enabled)),
    title:judulSubathonBersih(ambil('title',tersimpan.title)),
    titleMentah:String(ambil('title',tersimpan.title)??''),
    ruleAmount:ambil('ruleAmount',tersimpan.ruleAmount),
    ruleMinutes:ambil('ruleMinutes',tersimpan.ruleMinutes),
    maxAddedMinutes:ambil('maxAddedMinutes',
      tersimpan.maxAddedMinutes),
    clockStyle:normalkanGayaJamSubathon(
      ambil('clockStyle',tersimpan.clockStyle)),
    startMinutes:ambil('startMinutes',tersimpan.startMinutes)};
  const valid=validateSubathonSettings({...draft,
    language:data.language});
  const berubah={};
  for(const kunci of ['enabled','title','ruleAmount',
      'ruleMinutes','maxAddedMinutes','clockStyle',
      'startMinutes']){
    const a=kunci==='title'?draft.title
      :kunci==='enabled'?draft.enabled
      :kunci==='clockStyle'?draft.clockStyle
      :parseNominalKetat(draft[kunci]);
    const b=kunci==='title'?tersimpan.title
      :kunci==='enabled'?tersimpan.enabled
      :kunci==='clockStyle'?tersimpan.clockStyle
      :parseNominalKetat(tersimpan[kunci]);
    berubah[kunci]=a!==null&&b!==null?a!==b
      :String(draft[kunci]??'')!==String(tersimpan[kunci]??'');
  }
  return {...draft,tersimpan,berubah,
    adaDraft:Object.values(berubah).some(Boolean),
    sah:valid.ok,valid,
    kesalahan:kesalahanSubathon({...draft,
      language:data.language})};
}
function subathonPreviewHtml(draft={},language='id',
    settings={},sub={}){
  const en=language==='en';
  const on=!!draft.enabled;
  const onTersimpan=!!draft.tersimpan?.enabled;
  const sah=draft.sah!==false;
  const judulDraft=judulSubathonBersih(
    draft.titleMentah??draft.title);
  const judulEmoji=adaEmoji(judulDraft);
  // v261 Draft mati: kartu abu adalah kartu tersimpan yang
  // masih dilihat penonton, judulnya judul tersimpan.
  const judulTampil=(judulEmoji&&draft.berubah?.title)
      ||(!on&&onTersimpan)
    ?judulSubathonBersih(draft.tersimpan?.title)
    :judulDraft;
  // v261 Sebelum mulai sisa asli sudah termasuk gift/manual;
  // pratinjau awal draft ditambah selisih itu, bukan awal
  // polos. Sudah mulai/selesai: sisa asli apa adanya.
  const awalTersimpan=Number(sub.startSeconds)||3600;
  const selisihTambah=(Number(sub.remainingSeconds)||0)
    -awalTersimpan;
  const awalDraftMenit=parseNominalKetat(draft.startMinutes);
  const awalDraft=awalDraftMenit!==null&&awalDraftMenit>0
    ?awalDraftMenit*60:awalTersimpan;
  const sisaContoh=(!on&&onTersimpan)||sub.started
    ?Math.max(0,Number(sub.remainingSeconds)||0)
    :Math.max(0,awalDraft+selisihTambah);
  const contoh={settings:{...settings},
    subathon:{...sub,enabled:true,title:judulTampil,
      startSeconds:(!on&&onTersimpan)||sub.started
        ?awalTersimpan:awalDraft,
      clockStyle:(!on&&onTersimpan)
        ?normalkanGayaJamSubathon(draft.tersimpan?.clockStyle)
        :normalkanGayaJamSubathon(draft.clockStyle),
      periodStartSeconds:(!on&&onTersimpan)||sub.started
        ?(sub.periodStartSeconds??awalTersimpan):awalDraft,
      remainingSeconds:sisaContoh}};
  const status=draft.konflik?.length
      ?(en?'Another tab changed it; their card is shown'
        :'Tab lain mengubahnya; kartu mereka tampil')
    :!sah?(en?'Settings not valid yet'
      :'Pengaturan belum sah')
    :!on&&onTersimpan?(en?'Draft off, saved card still shown'
      :'Draft mati, tersimpan tampil')
    :on&&!onTersimpan?(en?'Draft on, not shown yet'
      :'Draft aktif, belum tampil')
    :!on&&draft.adaDraft?(en?'Draft changes, still off'
      :'Draft berubah, tetap mati')
    :!on?(en?'Off, not shown':'Mati, tidak tampil')
    :draft.tampilanBerubah&&!draft.adaDraft
      ?(en?'Follows Appearance draft':'Ikut draft Tampilan')
    :draft.adaDraft?(en?'Follows draft above'
      :'Ikut draft di atas')
    :(en?'Saved card shown':'Tersimpan tampil');
  const catatan=[];
  // v267 Emoji cukup disebut sekali di error kolom Judul,
  // tidak dobel di catatan pratinjau.
  if(draft.konflik?.length) catatan.push(en
    ?'Another tab changed the same field; their value is kept. Check your draft, save again.'
    :'Tab lain mengubah kolom yang sama; nilai mereka dipertahankan. Periksa draft, simpan lagi.');
  else if(!sah) catatan.push(en
    ?'Fix the red field first; viewers do not see it yet.'
    :'Perbaiki kolom merah dulu; penonton belum melihatnya.');
  else if(on) catatan.push(draft.adaDraft
    ||draft.tampilanBerubah
    ?(en?'After saving, viewers see this card.'
      :'Sesudah disimpan, penonton melihat kartu ini.')
    :(en?'Viewers see this card on the overlay.'
      :'Penonton melihat kartu ini di overlay.'));
  if(normalkanGayaJamSubathon(contoh.subathon.clockStyle)
      ==='bar') catatan.push(en
    ?'Progress bar: remaining divided by starting time plus gift/manual time added this period; added time grows the bar again.'
    :'Bar progress: sisa dibagi waktu awal + tambahan gift/manual yang pernah masuk periode ini; gift menambah, bar ikut membesar.');
  const kartu=subathonHtml(contoh,
    {timerAttr:'data-subathon-preview-timer'})
    .replace('class="subathon-card',
      'class="subathon-card subathon-preview-card'
      +(on?'':' subathon-preview-off')
      +(!sah?' subathon-preview-invalid':''));
  // v268 Kepala/stage/catatan pratinjau satu token lebar
  // CSS mengikuti kartu (web/HP, Kartu/Tulisan saja sama).
  return `<div class="milestone-preview-head subathon-preview-head"><h2>${en?'Subathon preview':'Pratinjau Subathon'}</h2><span title="${esc(status)}">${status}</span></div>
  <div class="milestone-preview-stage subathon-preview-stage${kelasTampilan(settings).bentuk==='tulisan'?' milestone-preview-stage-tulisan':''}" role="img" aria-label="${esc((en?'Subathon preview: ':'Pratinjau Subathon: ')+(judulTampil?judulTampil+', ':'')+formatClock(contoh.subathon.remainingSeconds))}">${kartu}</div>
  <p class="overlay-mini-note milestone-preview-note subathon-preview-note">${esc(catatan.join(' '))}</p>`;
}

function validateTextSettings({minText:minTextRaw,minTts:minTtsRaw,textDurationSeconds:textDurationRaw,textCatalog,words,ttsOn=true,ttsVoice='',ttsVoiceGender='wanita',ttsRate=1,ttsVolume=100,ttsNickname='',textManualLinkOn=true,language='id'}={}){
  const en=language==='en';
  const fail=(id,enText,field,fieldIndex)=>({ok:false,
    reason:en?enText:id,field,fieldIndex});
  // v168 Nominal minimal sama ketatnya dengan katalog dan
  // nominal bebas: format titik ribuan salah ditolak, bukan
  // dibaca diam-diam jadi nominal lain.
  const minText=parseNominalKetat(minTextRaw);
  const minTts=parseNominalKetat(minTtsRaw);
  // v230 Kolom kosong pada pemanggil lama berarti bawaan;
  // isian form diperiksa ketat 10-60 detik bulat.
  const textDurationSeconds=textDurationRaw===undefined
    ?DEFAULTS.textDurationSeconds
    :normalkanDurasiPesan(textDurationRaw,null);
  if(textDurationSeconds===null)
    return fail('Durasi tampil pesan harus 10–60 detik.',
      'Message display duration must be 10–60 seconds.',
      'textDurationSeconds');
  if(minText===null||minText<1000||minText>MAKS_NOMINAL_PESAN||minText%500!==0)
    return fail('Nominal minimal pesan harus Rp1.000 sampai Rp10.000.000 dan kelipatan Rp500.',
      'Minimum message amount must be Rp1.000 to Rp10.000.000 in multiples of Rp500.','minText');
  // v171 Suara mati: kolom suara yang nonaktif tidak
  // memblokir Simpan perubahan lain. Nilai lama dipertahankan
  // bila terbaca; yang rusak dirapikan, dan baru diperiksa
  // ketat lagi saat suara dinyalakan.
  const suaraNyala=ttsOn===true||ttsOn==='true';
  const minTtsSah=minTts!==null&&minTts>=2000
    &&minTts<=MAKS_NOMINAL_PESAN&&minTts%500===0;
  if(suaraNyala&&!minTtsSah)
    return fail('Nominal minimal TTS harus Rp2.000 sampai Rp10.000.000 dan kelipatan Rp500.',
      'Minimum TTS amount must be Rp2.000 to Rp10.000.000 in multiples of Rp500.','minTts');
  const minTtsAkhir=minTtsSah?minTts:Math.max(2000,minText);
  if(suaraNyala&&minTtsAkhir<minText)
    return fail('Nominal minimal TTS tidak boleh di bawah nominal minimal pesan.',
      'Minimum TTS amount cannot be below the minimum message amount.','minTts');
  const mentah=textCatalog||[];
  if(!mentah.length) return fail('Katalog nominal pesan minimal satu nominal.',
    'Message amount catalog needs at least one amount.','textCatalog',0);
  if(mentah.length>8) return fail('Katalog nominal pesan maksimal 8 nominal.',
    'Message amount catalog is limited to 8 amounts.','textCatalog',8);
  const catalog=[];
  for(let i=0;i<mentah.length;i++){
    const raw=String(mentah[i]??'').trim();
    const n=parseNominalKetat(mentah[i]);
    if(n===null)
      return fail(`Katalog ke-${i+1} salah format. Contoh 7.500, kelipatan Rp500.`,
        `Catalog ${i+1} wrong format. Example 7.500, multiples of Rp500.`,'textCatalog',i);
    catalog.push(n);
    if(n>MAKS_NOMINAL_PESAN)
      return fail(`Nominal katalog ke-${i+1} melebihi batas Rp10.000.000.`,
        `Catalog amount ${i+1} exceeds the Rp10.000.000 limit.`,'textCatalog',i);
    if(n%500!==0)
      return fail(`Nominal katalog ke-${i+1} ${rp(n)} harus kelipatan Rp500.`,
        `Catalog amount ${i+1} ${rp(n,'en')} must be a multiple of Rp500.`,'textCatalog',i);
    if(n<minText)
      return fail(`Nominal katalog ke-${i+1} ${rp(n)} di bawah nominal minimal pesan ${rp(minText)}.`,
        `Catalog amount ${i+1} ${rp(n,'en')} is below the minimum message amount ${rp(minText,'en')}.`,'textCatalog',i);
    if(catalog.indexOf(n)!==i)
      return fail(`Nominal katalog ke-${i+1} ${rp(n)} sama dengan katalog sebelumnya.`,
        `Catalog amount ${i+1} ${rp(n,'en')} duplicates an earlier amount.`,'textCatalog',i);
  }
  const voice=normalkanPilihanSuara(ttsVoice);
  let rate=Number(ttsRate), volume=Number(ttsVolume);
  if(suaraNyala&&(!Number.isFinite(rate)||rate<0.7||rate>1.3))
    return fail('Kecepatan suara pesan harus 0,7 sampai 1,3 kali.',
      'Message voice speed must be 0.7 to 1.3 times.','ttsRate');
  if(suaraNyala&&(!Number.isInteger(volume)||volume<0||volume>100))
    return fail('Volume suara pesan harus 0 sampai 100%.',
      'Message voice volume must be 0 to 100%.','ttsVolume');
  if(!Number.isFinite(rate)) rate=1;
  rate=Math.min(1.3,Math.max(0.7,rate));
  if(!Number.isFinite(volume)) volume=100;
  volume=Math.min(100,Math.max(0,Math.round(volume)));
  const cleaned=cleanBannedWords(words,language);
  if(!cleaned.ok) return cleaned;
  const nickname=String(ttsNickname||'').replace(/\s+/g,' ').trim();
  if(adaEmoji(nickname))
    return fail('Nama panggilan TTS tidak boleh berisi emoji. Hapus emojinya dulu.',
      'TTS nickname must not contain emoji. Remove the emoji first.','ttsNickname');
  if(suaraNyala&&nickname.length>30)
    return fail('Nama panggilan TTS maksimal 30 huruf.',
      'TTS nickname is limited to 30 characters.','ttsNickname');
  // v164 Nama panggilan emoji/simbol saja tidak bisa
  // dibacakan; tolak jelas, jangan lolos lalu hilang dari
  // bacaan. Kosong tetap boleh dan memakai nama profil.
  if(suaraNyala&&nickname&&!namaBisaDibacakan(nickname))
    return fail('Nama panggilan TTS harus berisi huruf/angka, bukan emoji/simbol saja.',
      'TTS nickname must contain letters/numbers, not emoji/symbols only.','ttsNickname');
  if(suaraNyala&&nickname&&findBannedInWords([...DEFAULT_BANNED,...cleaned.words],nickname))
    return fail('Nama panggilan TTS mengandung kata terlarang.',
      'TTS nickname contains a banned word.','ttsNickname');
  const sorted=[...catalog].sort((a,b)=>a-b);
  const peringatan=[];
  if(suaraNyala&&volume===0)
    peringatan.push(en?'Message voice volume 0%: inaudible.'
       :'Volume suara pesan 0%: tidak terdengar.');
  if(suaraNyala&&minTtsAkhir>Math.max(...sorted))
    peringatan.push(en?'Minimum TTS is above every catalog amount: message voice will not play. Raise the catalog or lower minimum TTS.'
       :'Minimal TTS di atas semua katalog: suara pesan tidak bunyi. Naikkan katalog atau turunkan minimal TTS.');
  if(cleaned.dilewatiBawaan?.length)
    peringatan.push(en
      ?`“${cleaned.dilewatiBawaan.join('”, “')}” is already built in.`
      :`“${cleaned.dilewatiBawaan.join('”, “')}” sudah ada di daftar bawaan.`);
  if(cleaned.dilewatiDobel?.length)
    peringatan.push(en
      ?`“${cleaned.dilewatiDobel.join('”, “')}” duplicated, saved once.`
      :`“${cleaned.dilewatiDobel.join('”, “')}” dobel, disimpan sekali.`);
  return {ok:true,minText,minTts:minTtsAkhir,textDurationSeconds,textCatalog:sorted,words:cleaned.words,
    ttsOn:suaraNyala,ttsVoice:voice,
    ttsVoiceGender:normalkanJenisSuara(ttsVoiceGender),
    ttsRate:Math.round(rate*10)/10,ttsVolume:volume,
    ttsNickname:nickname,
    textManualLinkOn:textManualLinkOn===true||textManualLinkOn==='true'||textManualLinkOn==='on',
    warning:peringatan.join(' '),warnings:peringatan};
}
// v174 Overlay Video memakai validasi yang sama ketatnya
// dengan Overlay Pesan. Konfirmasi Simpan baru muncul
// sesudah semua isian sah; tidak ada nominal yang dibuang
// atau diubah diam-diam oleh handler simpan.
function validateVideoSettings(data={}){
  const en=data.language==='en';
  const fail=(id,enText,field,fieldIndex)=>({ok:false,
    reason:en?enText:id,field,fieldIndex});
  const bool=v=>v===true||v==='true'||v==='on';
  const videoOn=bool(data.videoOn);
  const videoYoutube=bool(data.videoYoutube);
  const videoTiktok=bool(data.videoTiktok);
  const videoManualLinkOn=data.videoManualLinkOn===undefined
    ?true:bool(data.videoManualLinkOn);
  if(videoOn&&!videoYoutube&&!videoTiktok)
    return fail('Nyalakan minimal satu sumber, atau matikan Video.',
      'Turn on at least one source, or turn Video off.','videoYoutube');
  const priceRaw=String(data.pricePerSecond??'').trim();
  const price=parseNominalKetat(priceRaw);
  // v196 Kelipatan harga video & lagu Rp50 (keputusan user
  // 2026-12-29): 100, 150, 200, ... sampai Rp10.000.
  if(price===null||price<100||price>10000||price%50!==0)
    return fail('Harga harus Rp100–Rp10.000/detik, kelipatan Rp50.',
      'Price must be Rp100–Rp10.000/second, in multiples of Rp50.','pricePerSecond');
  const minMedia=parseNominalKetat(data.minMedia);
  if(minMedia===null||minMedia<2000||minMedia>MAKS_NOMINAL_PESAN
      ||minMedia%500!==0)
    return fail('Minimal harus Rp2.000–Rp10.000.000, kelipatan Rp500.',
      'Minimum must be Rp2.000–Rp10.000.000, in multiples of Rp500.','minMedia');
  // v232 Durasi maksimal diisi dalam detik seperti durasi
  // pesan: 1 detik sampai 15 menit (900 detik). Setara
  // menitnya ditampilkan di hint kolom, bukan kolom menit
  // terpisah. Nilai tidak sah ditolak apa adanya, tidak
  // dibulatkan atau dipotong diam-diam saat Simpan.
  const durasiRaw=String(
    data.maxDurationSeconds??data.maxDuration??'').trim();
  const maxDuration=/^\d+$/.test(durasiRaw)
    ?Number(durasiRaw):null;
  if(!Number.isInteger(maxDuration)
      ||maxDuration<1||maxDuration>900)
    return fail('Durasi maks. harus 1 detik–15 menit (900 detik).',
      'Maximum duration must be 1 second–15 minutes (900 seconds).',
      'maxDurationSeconds');
  const mentah=data.catalog||[];
  if(!mentah.length||mentah.every(v=>String(v??'').trim()===''))
    return fail('Katalog minimal satu nominal.',
      'Catalog needs at least one amount.','catalog',0);
  if(mentah.length>8)
    return fail('Katalog maksimal 8 nominal.',
      'Catalog is limited to 8 amounts.','catalog',8);
  const catalog=[];
  for(let i=0;i<mentah.length;i++){
    const n=parseNominalKetat(mentah[i]);
    if(String(mentah[i]??'').trim()==='')
      return fail(`Katalog ke-${i+1} kosong. Isi nominalnya atau hapus kolomnya.`,
        `Catalog ${i+1} is empty. Fill it or remove the field.`,'catalog',i);
    if(n===null)
      return fail(`Katalog ke-${i+1} salah format. Contoh 7.500, kelipatan Rp500.`,
        `Catalog ${i+1} has the wrong format. Example 7.500, in multiples of Rp500.`,'catalog',i);
    if(n>MAKS_NOMINAL_PESAN)
      return fail(`Katalog ke-${i+1} melebihi Rp10.000.000.`,
        `Catalog ${i+1} exceeds Rp10.000.000.`,'catalog',i);
    if(n%500!==0)
      return fail(`Katalog ke-${i+1} ${rp(n)} harus kelipatan Rp500.`,
        `Catalog ${i+1} ${rp(n,'en')} must be a multiple of Rp500.`,'catalog',i);
    if(n<minMedia)
      return fail(`Katalog ke-${i+1} ${rp(n)} di bawah minimal ${rp(minMedia)}.`,
        `Catalog ${i+1} ${rp(n,'en')} is below the ${rp(minMedia,'en')} minimum.`,'catalog',i);
    if(catalog.includes(n))
      return fail(`Katalog ke-${i+1} ${rp(n)} dobel.`,
        `Catalog ${i+1} ${rp(n,'en')} is a duplicate.`,'catalog',i);
    catalog.push(n);
  }
  const volumeRaw=String(data.videoVolume??'').trim();
  const videoVolume=/^\d+$/.test(volumeRaw)?Number(volumeRaw):NaN;
  if(!Number.isInteger(videoVolume)||videoVolume<0||videoVolume>100
      ||videoVolume%5!==0)
    return fail('Volume harus 0–100%, kelipatan 5%.',
      'Volume must be 0–100%, in steps of 5%.','videoVolume');
  const timing=String(data.ttsTiming??'sebelum');
  if(!['sebelum','sesudah','before','after'].includes(timing))
    return fail('Pilihan waktu suara pesan tidak dikenal.',
      'Message voice timing is not recognized.','ttsTiming');
  const sorted=[...catalog].sort((a,b)=>a-b);
  const peringatan=[];
  if((videoOn||data.songOn===true||data.songOn==='true')&&videoVolume===0)
    peringatan.push(en?'Video & song volume 0%: silent.'
       :'Volume video & lagu 0%: bisu.');
  if(videoOn&&(!videoYoutube||!videoTiktok))
    peringatan.push(en
      ?`${!videoYoutube?'YouTube':'TikTok'} off: gifts from that source are rejected before payment.`
      :`Sumber ${!videoYoutube?'YouTube':'TikTok'} mati: gift-nya ditolak sebelum bayar.`);
  if(!videoOn)
    peringatan.push(en?'Video off: Video tab hidden; paid gifts still play.'
       :'Video mati: tab Video disembunyikan; gift terbayar tetap diputar.');
  const capped=sorted.filter(n=>durasiMedia(n,{pricePerSecond:price,maxDuration})>=maxDuration);
  if(capped.length===sorted.length)
    peringatan.push(en?'All catalog amounts reach the maximum duration.'
      :'Semua katalog sudah mencapai durasi maks.');
  else if(capped.length)
    peringatan.push(en?'Some catalog amounts hit max duration; larger amounts add no time.'
       :'Sebagian katalog mentok durasi maks.; nominal lebih besar tidak menambah waktu.');
  if(sorted.some(n=>durasiMedia(n,{pricePerSecond:price,maxDuration})<=1))
    peringatan.push(en?'Some catalog amounts only play for 1 second.'
      :'Sebagian katalog hanya diputar 1 detik.');
  return {ok:true,videoOn,videoYoutube,videoTiktok,videoManualLinkOn,
    pricePerSecond:price,minMedia,maxDuration,catalog:sorted,
    videoVolume,ttsBeforeVideo:['sebelum','before'].includes(timing),
    warning:peringatan.join(' '),warnings:peringatan};
}
function normalkanSongListMax(value){
  if(value===null||value===undefined||value===''||value===false)
    return DEFAULTS.songListMax;
  const n=Number(value);
  return Number.isFinite(n)
    ?Math.min(10,Math.max(1,Math.round(n)))
    :DEFAULTS.songListMax;
}
function validateSongSettings({songListMax,songManualLinkOn=true,
    songListOn=true,language,songListMaxTersimpan}={}){
  const en=language==='en';
  const listOn=songListOn===true||songListOn==='true'||songListOn==='on';
  const raw=String(songListMax??'').trim();
  // v198 Daftar mati: kolom Maksimal nonaktif dan nilai lama
  // yang tidak sah tidak menghalangi Simpan perubahan lain.
  if(listOn&&(!/^\d+$/.test(raw)||Number(raw)<1||Number(raw)>10))
    return {ok:false,field:'songListMax',
      reason:en?'Maximum up-next songs must be a whole number from 1 to\u00a010.'
        :'Maksimal lagu berikutnya harus angka bulat 1 sampai\u00a010.'};
  // v200 Daftar mati: nilai tersimpan tidak diubah diam-diam
  // oleh isi kolom nonaktif (11 tidak jadi 10, kosong tidak
  // jadi 4); yang dipakai nilai tersimpan yang sah.
  const max=!listOn?normalkanSongListMax(songListMaxTersimpan)
    :Number(raw);
  return {ok:true,songListMax:max,songListOn:listOn,
    songManualLinkOn:songManualLinkOn===true
      ||songManualLinkOn==='true'||songManualLinkOn==='on'};
}
// v213 Satu sumber hint Maksimal lagu berikutnya (render awal
// + hidup): daftar mati dengan isi kolom beda dari tersimpan
// (11/kosong/9) disebut diabaikan, draft tidak diubah diam-diam
// dan hint tidak bertentangan dengan isi kolom nonaktifnya.
function hintMaksimalLagu(listOn,isiKolom,tersimpan,language='id'){
  const en=language==='en';
  if(listOn) return en?'1 to 10 up-next songs'
    :'1 sampai 10 lagu berikutnya';
  const isi=String(isiKolom??'').trim();
  const sama=/^\d+$/.test(isi)&&Number(isi)===Number(tersimpan);
  if(sama) return en
    ?`The song list is off and not used; saved maximum stays ${tersimpan}.`
    :`Daftar lagu mati, tidak dipakai; tersimpan tetap ${tersimpan}.`;
  if(!isi) return en
    ?`The song list is off, the empty field is ignored; saved maximum stays ${tersimpan}.`
    :`Daftar lagu mati, kolom kosong diabaikan; tersimpan tetap ${tersimpan}.`;
  const tampil=isi.length>12?isi.slice(0,12)+'…':isi;
  return en
    ?`The song list is off, the field value "${tampil}" is ignored; saved maximum stays ${tersimpan}.`
    :`Daftar lagu mati, isi kolom "${tampil}" diabaikan; tersimpan tetap ${tersimpan}.`;
}
// v198 Pratinjau kartu lagu Overlay Lagu hidup mengikuti draft:
// Lagu mati dipudarkan berlabel, kartu kosong hanya bila tetap
// tampil menyala, daftar berikutnya mengikuti toggle + maksimal.
function songPreviewHtml(draft={},language='id'){
  const en=language==='en';
  const songOn=!!draft.songOn, stay=draft.songStay!==false;
  const listOn=draft.songListOn!==false;
  const rawMax=String(draft.songListMax??'').trim();
  const maxSah=/^\d+$/.test(rawMax)&&Number(rawMax)>=1&&Number(rawMax)<=10;
  const max=maxSah?Number(rawMax):0;
  const tampil=Math.min(max,4);
  const nama=['Maya','Putra','Sari','Dedi'];
  // v211 Maksimal tidak sah: blok daftar disembunyikan utuh,
  // bukan judul "Lagu berikutnya" menggantung tanpa isi.
  const maksTidakSah=listOn&&!maxSah;
  const berikutnya=!listOn||!maxSah?'':Array.from({length:tampil},(_,i)=>
    `<div class="song-next-row"><span class="song-next-num">${i+1}.</span><span class="song-next-main"><span class="song-next-title">Judul lagu berikutnya - Nama penyanyi</span><span class="song-next-from">dari ${nama[i]}</span></span></div>`).join('')
    +(max>tampil?`<span class="song-next-more song-preview-more">${en?`+${max-tampil} more songs, preview truncated`:`+${max-tampil} lagu lagi, pratinjau dipotong`}</span>`:'');
  const statusBagian=[];
  if(!songOn) statusBagian.push(en?'Song is off':'Lagu mati');
  if(listOn&&!maxSah) statusBagian.push(en?'Maximum is not valid yet':'Maksimal belum sah');
  const status=statusBagian.length?statusBagian.join(' · ')
    :(en?'Follows draft above':'Ikut draft di atas');
  const ringkas=en?'Example song card. The viewer card text stays in Indonesian.'
    :'Contoh kartu lagu.';
  // v205 Label keadaan mengikuti keadaan pratinjau sebenarnya,
  // bukan selalu "antrean penuh" saat daftar mati/Maksimal
  // 1/belum sah/Lagu mati.
  // v206 Label lengkap juga saat Lagu mati: keadaan daftar/
  // maksimal tetap disebut, hanya diberi awalan contoh.
  const dasarDiputar=!listOn
    ?(en?'while a song is playing, without the up-next list':'saat lagu diputar, tanpa daftar berikutnya')
    :!maxSah?(en?'while a song is playing':'saat lagu diputar')
    :max===1?(en?'while a song is playing with 1 up-next song':'saat lagu diputar dengan 1 lagu berikutnya')
    :(en?'while a song is playing and the queue is full':'saat lagu diputar dan antrean penuh');
  const labelDiputar=!songOn
    ?(en?'Example while Song is on, ':'Contoh saat Lagu aktif, ')+dasarDiputar
    :dasarDiputar[0].toUpperCase()+dasarDiputar.slice(1);
  const labelKosong=!songOn
    ?(en?'Example while Song is on and the queue is empty':'Contoh saat Lagu aktif dan antrean kosong')
    :(en?'While the queue is empty':'Saat antrean kosong');
  return `<div class="song-preview-head"><h2>${en?'Song card preview':'Pratinjau kartu lagu'}</h2><span>${status}</span></div>
  <p class="${en?'overlay-mini-note song-preview-language-note':'sr-only'}">${ringkas}</p>
  <p class="song-preview-state-label">${labelDiputar}</p>
  <div class="song-card song-preview-card${songOn?'':' song-preview-off'}${!maxSah&&listOn?' song-preview-invalid':''}" aria-hidden="true">
    <div class="song-now"><div class="cover">♪</div><div class="song-text"><b>Judul lagu contoh - Nama penyanyi</b><span>dari Dimas</span></div></div>
    <div class="song-timer"><span>Sisa <b>1:24</b></span><span>dari 3:45</span></div>
    <div class="song-progress"><span style="width:63%"></span></div>
    ${listOn&&maxSah?`<div class="song-next"><b>Lagu berikutnya</b>${berikutnya}</div>`:''}
  </div>
  ${stay?`<p class="song-preview-state-label">${labelKosong}</p><div class="song-card song-preview-empty${songOn?'':' song-preview-off'}" aria-hidden="true"><div class="song-now"><div class="cover">♪</div><div class="song-text"><b>Lagu terbuka</b><span class="song-empty-sub">Belum ada lagu, kirim gift lagu untuk memutar</span></div></div></div>`
    :''}
  <p class="overlay-mini-note song-preview-note">${maksTidakSah
    ?(en?'Maximum not valid yet. Fix it first.' :'Maksimal belum sah. Perbaiki dulu.')
    :!songOn
    ?(en?'Song off: card hidden.' :'Lagu mati: kartu tidak tampil.')
    :stay?(en?'Empty card shows when no song is queued.' :'Kartu kosong tampil saat belum ada lagu.')
    :(en?'Card only shows while a song plays.' :'Kartu hanya tampil saat lagu diputar.')}</p>`;
}
// v214 Draft Milestone satu sumber untuk pratinjau panel
// dan Tes overlay: judul/target/toggle yang sedang diisi,
// bukan nilai tersimpan lama. Target tidak sah tidak dipakai
// diam-diam; pratinjau/Tes memakai target tersimpan dan
// statusnya menyebut belum sah.
function normalkanDraftMilestone(draft,fallbackMilestone={},fallbackOn=false){
  const data=draft||{};
  // v222 Normalisasi harus idempoten: draft yang sudah
  // dinormalkan (jalur klik Tes asli) membawa titleMentah/
  // targetMentah apa adanya. Membaca title/target hasil
  // normalisasi saja mengganti judul kosong dan target
  // tidak sah dengan nilai tersimpan diam-diam.
  const title=judulMilestoneBersih(data.titleMentah!==undefined
    ?data.titleMentah:data.title??fallbackMilestone.title
    ??DEFAULTS.milestoneTitle);
  const targetMentah=data.targetMentah!==undefined?data.targetMentah
    :data.target!==undefined?data.target
    :fallbackMilestone.target;
  const targetKosong=targetMentah===null
    ||targetMentah===undefined
    ||String(targetMentah).trim()==='';
  const target=targetKosong?null:parseNominalKetat(targetMentah);
  const targetSah=targetKosong||(target!==null&&target>=1000
    &&target<=MAKS_TARGET_MILESTONE&&target%500===0);
  const targetTersimpan=data.targetTersimpan!==undefined
    ?parseNominalKetat(data.targetTersimpan)
    :parseNominalKetat(fallbackMilestone.target);
  const titleTersimpan=judulMilestoneBersih(
    data.titleTersimpan!==undefined?data.titleTersimpan
    :fallbackMilestone.title??DEFAULTS.milestoneTitle);
  const milestoneOn=data.milestoneOn===undefined
      ? !!fallbackOn : nilaiBool(data.milestoneOn);
  const milestoneOnTersimpan=data.milestoneOnTersimpan===undefined
      ? !!fallbackOn : nilaiBool(data.milestoneOnTersimpan);
  const titleBerubah=title!==titleTersimpan;
  const targetBerubah=targetKosong
    ? targetTersimpan!==null
    : target!==targetTersimpan;
  return {milestoneOn,
    // v224 Keadaan tersimpan ikut draft supaya pratinjau/Tes
    // tidak menyebut kartu mati padahal draft belum disimpan
    // dan penonton masih melihat kartu tersimpan.
    milestoneOnTersimpan,titleTersimpan,titleBerubah,
    targetBerubah,adaDraft:milestoneOn!==milestoneOnTersimpan
      ||titleBerubah||targetBerubah,
    title:title||String(fallbackMilestone.title||DEFAULTS.milestoneTitle),
    titleMentah:title,
    titleSah:!!title&&panjangJudulMilestone(title)<=MAKS_JUDUL_MILESTONE
      &&!adaEmoji(title)&&namaBisaDibacakan(title),
    titleEmoji:adaEmoji(title),
    titleTersimpanEmoji:adaEmoji(titleTersimpan),
    titlePanjang:panjangJudulMilestone(title)>MAKS_JUDUL_MILESTONE,
    target:targetSah?target:(targetTersimpan&&targetTersimpan>=1000
      &&targetTersimpan<=MAKS_TARGET_MILESTONE
      &&targetTersimpan%500===0?targetTersimpan:null),
    // v221 Target tidak sah tidak diganti diam-diam:
    // ketikan dan target tersimpan yang dipakai pratinjau/Tes
    // disebut apa adanya di catatan pratinjau/kartu Tes.
    targetMentah:targetKosong?'':String(targetMentah),
    targetTersimpan:targetTersimpan&&targetTersimpan>=1000
      &&targetTersimpan<=MAKS_TARGET_MILESTONE
      &&targetTersimpan%500===0?targetTersimpan:null,
    targetSah,targetKosong};
}
function draftMilestoneDariForm(){
  if(typeof document==='undefined') return null;
  const form=document.querySelector('.milestone-form');
  if(!form) return null;
  const store=loadStore();
  return normalkanDraftMilestone({
    milestoneOn:!!form.querySelector('[name=milestoneOn]')?.checked,
    title:form.querySelector('[name=title]')?.value,
    target:form.querySelector('[name=target]')?.value},
    store.milestone,store.settings.milestoneOn);
}
// v214 Pratinjau kartu Milestone di panelnya memakai
// milestoneHtml yang sama seperti Tes dan overlay asli
// (kartu tetap hitam, bentuk/aksen/ukuran teks ikut),
// terkumpul asli, judul/target/toggle mengikuti draft.
function milestonePreviewHtml(draft={},language='id',settings={},collected=0,catatanDitahan=''){
  const en=language==='en';
  const on=!!draft.milestoneOn;
  const targetSah=draft.targetSah!==false;
  const titleSah=draft.titleSah!==false;
  // v216 Judul tidak sah tampil apa adanya di pratinjau
  // (kosong disebut kosong), bukan judul lama diam-diam.
  // v243 Pengecualian emoji (user: emoji tidak boleh):
  // draft ber-emoji tidak ditampilkan seolah judul kartu;
  // pratinjau jujur memakai judul tersimpan. Judul lama
  // tersimpan yang ber-emoji tetap tampil utuh dan
  // disebut tidak sah di catatan.
  const draftEmoji=!!draft.titleEmoji
    ||adaEmoji(draft.titleMentah??draft.title);
  const judulTampil=draftEmoji&&draft.titleBerubah
    ?(draft.titleTersimpan||DEFAULTS.milestoneTitle)
    :draft.titleMentah!==undefined
    ?(draft.titleMentah||(en?'(Empty title)':'(Judul kosong)'))
    :(draft.title||DEFAULTS.milestoneTitle);
  const contoh={settings:{...settings,milestoneOn:true},
    milestone:{title:judulTampil,
      target:draft.target??null,
      collected:Number(collected)||0}};
  const onTersimpan=draft.milestoneOnTersimpan===undefined
    ?on:!!draft.milestoneOnTersimpan;
  const adaDraft=draft.adaDraft!==undefined?!!draft.adaDraft
    :(on!==onTersimpan||!!draft.titleBerubah
      ||!!draft.targetBerubah);
  // v252 Pratinjau ikut draft Tampilan Umum: label/catatan
  // tidak boleh mengklaim tersimpan/penonton melihatnya
  // padahal bentuk/aksen/ukuran draft belum disimpan.
  const tampilanBerubah=!!draft.tampilanBerubah;
  const adaDraftTotal=adaDraft||tampilanBerubah;
  const status=!targetSah&&!titleSah?(en
      ?'Title and target are not valid yet'
      :'Judul dan target belum sah')
    :!targetSah?(en
      ?'Target not valid yet'
       :'Target belum sah')
    :!titleSah?(en?'Title is not valid yet':'Judul belum sah')
    :!on&&onTersimpan?(en?'Draft off, saved card still shown'
      :'Draft mati, tersimpan tampil')
    :on&&!onTersimpan?(en?'Draft on, not shown yet'
      :'Draft aktif, belum tampil')
    :!on&&adaDraftTotal?(en?'Draft changes, still off'
      :'Draft berubah, tetap mati')
    :!on?(en?'Off, not shown':'Mati, tidak tampil')
    :tampilanBerubah&&!adaDraft
      ?(en?'Follows Appearance draft':'Ikut draft Tampilan')
    :adaDraft?(en?'Follows draft above':'Ikut draft di atas')
    :(en?'Saved card shown':'Tersimpan tampil');
  // v228 Catatan disusun dari semua keadaan sekaligus:
  // judul+target tidak sah disebut dua-duanya, judul draft
  // tidak diklaim dilihat penonton, statistik ada di bawah
  // pratinjau, dan keadaan yang sudah tersimpan tidak
  // disebut "sesudah disimpan" seolah belum berlaku.
  const bagianCatatan=[];
  if(draft.titlePanjang){
    if(!on&&!onTersimpan) bagianCatatan.push(en
      ?`Title over ${MAKS_JUDUL_MILESTONE} characters. Shorten it before saving.`
       :`Judul lebih dari ${MAKS_JUDUL_MILESTONE} huruf. Pendekkan sebelum menyimpan.`);
    else if(draft.titleBerubah) bagianCatatan.push(en
      ?`Title over ${MAKS_JUDUL_MILESTONE} characters. Shorten it before saving.`
       :`Judul lebih dari ${MAKS_JUDUL_MILESTONE} huruf. Pendekkan sebelum menyimpan.`);
    else bagianCatatan.push(en
      ?`Saved title over ${MAKS_JUDUL_MILESTONE} characters. Shorten it, then save.`
       :`Judul tersimpan lebih dari ${MAKS_JUDUL_MILESTONE} huruf. Pendekkan, lalu simpan.`);
  }else if(draftEmoji){
    bagianCatatan.push(draft.titleBerubah?(en
      ?'Title must not contain emoji. Remove it.'
       :'Judul tidak boleh berisi emoji. Hapus emojinya.')
      :(en
      ?'Saved title contains emoji. Remove it, then save.'
       :'Judul tersimpan berisi emoji. Hapus emojinya, lalu simpan.'));
  }else if(!titleSah){
    bagianCatatan.push(en
      ?'Title not valid yet. Fix it first.'
       :'Judul belum sah. Perbaiki dulu.');
  }
  if(!targetSah) bagianCatatan.push(en
    ?'Invalid target, cannot save; viewers do not see it yet.'
     :'Target belum sah, tidak bisa disimpan; penonton belum melihatnya.');
  // v247 Keadaan mati/aktif draft cukup disebut sekali
  // di catatan keadaan panel; pratinjau tidak mengulang
  // kalimat yang sama di bawah kartu (teks inti saja).
  if(on&&titleSah&&targetSah&&draft.targetKosong){
    // v251 Draft menghapus target / draft aktif belum
    // disimpan: penonton belum melihat keadaan tanpa
    // target itu, catatan tidak boleh mengklaim sudah.
    const belumBerlaku=!!draft.targetBerubah
      ||on!==onTersimpan||tampilanBerubah;
    bagianCatatan.push(en
      ?(belumBerlaku
        ?'After saving, viewers only see the gift total.'
         :'No target: viewers only see the gift total.')
      :(belumBerlaku
        ?'Sesudah disimpan, penonton hanya melihat jumlah gift masuk.'
         :'Tanpa target: penonton hanya melihat jumlah gift masuk.'));
  }
  else if(on&&titleSah&&targetSah) bagianCatatan.push(en
    ?(adaDraftTotal
      ?'After saving, viewers see this card.'
      :'Viewers see this card on the overlay.')
    :(adaDraftTotal
      ?'Sesudah disimpan, penonton melihat kartu ini.'
      :'Penonton melihat kartu ini di overlay.'));
  if(catatanDitahan) bagianCatatan.push(catatanDitahan);
  const note=bagianCatatan.join(' ');
  return `<div class="milestone-preview-head"><h2>${en?'Milestone preview':'Pratinjau Milestone'}</h2><span>${status}</span></div>
  <p class="${en?'overlay-mini-note milestone-preview-language-note':'sr-only'}">${en?'Example Milestone card. The viewer card text stays in Indonesian.':'Contoh kartu Milestone.'}</p>
  <div class="milestone-preview-stage${kelasTampilan(settings).bentuk==='tulisan'?' milestone-preview-stage-tulisan':''}" role="img" aria-label="${esc((en?'Milestone preview: ':'Pratinjau Milestone: ')+judulTampil+', '+(draft.target?persenMilestone(milestoneProgress(contoh))+', ':'')+rp(contoh.milestone.collected)+(draft.target?(en?' of ':' dari ')+rp(draft.target):''))}">${milestoneHtml(contoh,judulTampil).replace('class="milestone-card','class="milestone-card milestone-preview-card'+(on?'':' milestone-preview-off')+(!targetSah||!titleSah?' milestone-preview-invalid':''))}</div>
  <p class="overlay-mini-note milestone-preview-note">${note}</p>`;
}
// v190 Link khusus bisa dimatikan sendiri-sendiri untuk
// gift Pesan, Video, dan Lagu di Overlay masing-masing.
// Bawaan menyala supaya perilaku lama tidak berubah.
function linkKhususAktif(settings={},tab){
  const kunci={teks:'textManualLinkOn',video:'videoManualLinkOn',
    lagu:'songManualLinkOn'}[tab];
  if(!kunci) return true;
  const nilai=settings[kunci];
  return !(nilai===false||nilai===0
    ||(typeof nilai==='string'
      &&['false','0'].includes(nilai.trim().toLowerCase())));
}
function validateBatasAntreanSatu(prefix,label,modeValue,countValue,waitValue){
  // v212 Satuan antrean lagu adalah lagu, bukan gift.
  const satuan=prefix==='song'?'lagu':'gift';
  const fail=(reason,field)=>({ok:false,reason,field});
  const mode=['tanpa-batas','jumlah','waktu'].includes(modeValue)?modeValue:null;
  if(!mode) return fail(`Pilihan batas ${label} tidak dikenal.`,prefix+'QueueMode');
  let maxCount=null,maxWait=null;
  if(mode==='jumlah'){
    const raw=String(countValue??'').trim();
    if(!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(raw))
      return fail(`Maksimal ${satuan} menunggu ${label} harus angka bulat, minimal 1.`,prefix+'QueueMaxCount');
    maxCount=parseAngkaRibuan(raw);
    if(maxCount<1||maxCount>1000)
      return fail(`Maksimal ${satuan} menunggu ${label} harus 1 sampai 1.000 ${satuan}.`,prefix+'QueueMaxCount');
  }
  if(mode==='waktu'){
    const raw=String(waitValue??'').trim();
    if(!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(raw))
      return fail(`Maksimal perkiraan tunggu ${label} harus angka bulat menit, minimal 1.`,prefix+'QueueMaxWaitMinutes');
    maxWait=parseAngkaRibuan(raw);
    if(maxWait<1||maxWait>1440)
      return fail(`Maksimal perkiraan tunggu ${label} harus 1 sampai 1.440 menit.`,prefix+'QueueMaxWaitMinutes');
  }
  return {ok:true,mode,maxCount,maxWait};
}
// v145 Batas antrean utama dan lagu benar-benar terpisah:
// streamer bisa membatasi antrean utama 20 gift sedangkan
// antrean lagu hanya 5, atau mode yang berbeda sama sekali.
// Argumen lama queueMode tetap diterima sebagai batas bersama
// supaya data/uji lama tidak pecah.
function validateGiftQueueSettings(data={}){
  const {autoplayLimit,giftClosed}=data;
  const fail=(reason,field)=>({ok:false,reason,field});
  const limitRaw=String(autoplayLimit??'').trim();
  if(!/^\d[\d.]*$/.test(limitRaw))
    return fail('Batas putar otomatis harus diisi angka, kelipatan Rp500.','autoplayLimit');
  const limit=parseAngkaRibuan(limitRaw);
  if(limit<500||limit%500!==0||limit>10000000)
    return fail('Batas putar otomatis harus Rp500 sampai Rp10.000.000 dan kelipatan Rp500.','autoplayLimit');
  const utama=validateBatasAntreanSatu('main','antrean utama',
    data.mainQueueMode??data.queueMode,
    data.mainQueueMaxCount??data.queueMaxCount,
    data.mainQueueMaxWaitMinutes??data.queueMaxWaitMinutes);
  if(!utama.ok) return utama;
  const lagu=validateBatasAntreanSatu('song','antrean lagu',
    data.songQueueMode??data.queueMode,
    data.songQueueMaxCount??data.queueMaxCount,
    data.songQueueMaxWaitMinutes??data.queueMaxWaitMinutes);
  if(!lagu.ok) return lagu;
  return {ok:true,autoplayLimit:limit,giftClosed:!!giftClosed,
    mainQueueMode:utama.mode,mainQueueMaxCount:utama.maxCount,
    mainQueueMaxWaitMinutes:utama.maxWait,
    songQueueMode:lagu.mode,songQueueMaxCount:lagu.maxCount,
    songQueueMaxWaitMinutes:lagu.maxWait,
    queueMode:utama.mode,queueMaxCount:utama.maxCount,
    queueMaxWaitMinutes:utama.maxWait};
}
function batasAntreanSettings(set,queue){
  const prefix=queue==='lagu'?'song':'main';
  return {mode:set?.[prefix+'QueueMode']||set?.queueMode||DEFAULTS.queueMode,
    maxCount:set?.[prefix+'QueueMaxCount']??set?.queueMaxCount,
    maxWaitMinutes:set?.[prefix+'QueueMaxWaitMinutes']??set?.queueMaxWaitMinutes};
}
// v131 Batas putar otomatis yang sangat rendah tidak dilarang,
// tetapi streamer diperingatkan sebelum menyimpan: hampir semua
// gift sesudahnya akan menunggu persetujuan manual.
function peringatanBatasRendah(autoplayLimit,language='id'){
  const enP=language==='en';
  const limit=parseAngkaRibuan(autoplayLimit);
  return limit>0&&limit<10000
    ? (enP?`Low limit: gifts above ${rp(limit)} are held for your approval.`
      :`Batas rendah: gift di atas ${rp(limit)} ditahan untuk persetujuanmu.`)
    : '';
}
// v139 Batas yang terlalu longgar juga diperingatkan sebelum
// disimpan, tetap boleh disimpan: gift besar palsu hampir
// tidak pernah ditahan, antrean bisa menumpuk sangat panjang.
function peringatanBatasTinggi(autoplayLimit,language='id'){
  const enP=language==='en';
  const limit=parseAngkaRibuan(autoplayLimit);
  return limit>1000000
    ? (enP?`High limit: gifts up to ${rp(limit)} play unchecked.`
      :`Batas tinggi: gift sampai ${rp(limit)} langsung diputar tanpa diperiksa.`)
    : '';
}
function peringatanAntreanLonggar(queueMode,value,language='id',prefix='main'){
  const enP=language==='en';
  const jumlah=parseAngkaRibuan(value);
  if(queueMode==='jumlah'&&jumlah>100)
    return enP?`Loose limit: up to ${angkaRibuan(jumlah)} ${prefix==='song'?'songs':'gifts'} waiting.`
      :`Batas longgar: sampai ${angkaRibuan(jumlah)} ${prefix==='song'?'lagu':'gift'} menunggu.`;
  if(queueMode==='waktu'&&jumlah>180)
    return enP?`Loose limit: waits up to ${angkaRibuan(jumlah)} minutes.`
      :`Batas longgar: tunggu sampai ${angkaRibuan(jumlah)} menit.`;
  return '';
}

// v122 Batas antrean benar-benar bekerja sebelum bayar.
// Batas berlaku per antrean tujuan gift: pesan+video di antrean
// utama, lagu di antrean lagu sendiri. Yang dihitung gift yang
// menunggu/ditahan plus link gift aktif yang belum dibayar
// (slotnya sudah terambil selama link 5 menit berlaku), supaya
// banyak penonton tidak lolos bersamaan melewati batas.
// Perkiraan tunggu = sisa gift yang sedang diputar + durasi
// semua gift/link di depannya. Pesan dihitung dari durasi
// tampil snapshot gift/link-nya (10–60 detik),
// video/lagu dari durasi gift-nya. Gift yang sudah dibayar
// tidak pernah ditolak di sini; penolakan hanya sebelum link
// gift dibuat, jadi penonton belum membayar.
function antreanTujuan(tab){ return tab==='lagu'?'lagu':'utama'; }
function durasiAntreanGift(tab,amount,settings){
  return tab==='teks'?normalkanDurasiPesan(settings?.textDurationSeconds):durasiMedia(amount,settings);
}
// v231 Perkiraan antrean memakai perkiraan TTS yang sama
// dengan overlay (teks bacaan utuh + kecepatan snapshot),
// bukan potongan panjang pesan yang meremehkan TTS panjang.
function durasiAntreanItem(store,q){
  const setSuara=pengaturanSuaraGift(store,q);
  const tts=q.ttsEligible?Math.ceil(perkiraanTtsMs(
    potonganBacaanPesan(q,setSuara,namaStreamerGift(store,q)),
    setSuara.ttsRate)/1000):0;
  if(q.tab==='teks') return Math.max(
    durasiPesanGift(q,store.settings),tts?tts+2:0);
  let d=durasiMediaGift(q);
  if(q.tab==='video'){
    d+=tts;
    if(parseMediaLink(q.mediaLink||'')?.kind!=='tiktok-pendek')d+=10;
  }
  return d;
}
function infoAntrean(store,tab,now=Date.now(),termasukContoh=false){
  ensureState(store);
  const queue=antreanTujuan(tab);
  // Data contoh rute *-contoh bukan antrean asli: tidak
  // dihitung batas antrean, ringkasan, atau halaman streamer.
  const items=store.queue.filter(q=>(termasukContoh||!giftContohSeed(q))
    &&(q.queue||antreanTujuan(q.tab))===queue);
  const playing=items.find(q=>q.status==='diputar')||null;
  const waiting=items.filter(q=>q.status==='menunggu');
  const heldItems=items.filter(q=>q.status==='ditahan');
  const reserved=Object.values(store.links||{}).filter(l=>{
    if(antreanTujuan(l.tab)!==queue) return false;
    if(l.status==='menunggu-bayar') return l.expiresAt+UPLOAD_GRACE>now;
    // v193 Slot tetap terambil sesudah bukti cocok sampai
    // kode dipakai atau kedaluwarsa (1 jam), bukan hilang
    // di antara bayar dan redeem.
    if(l.status==='terbayar'){
      const kode=l.code?store.codes?.[l.code]:null;
      return !!kode&&!kode.used&&kode.expiresAt>now;
    }
    return false;
  });
  const durItem=q=>durasiAntreanItem(store,q);
  const lewatPlaying=playing?Math.max(0,((playing.pausedAt||now)
    -(playing.startedAt||now))/1000):0;
  const sisaPlaying=playing?Math.max(0,durItem(playing)
    -(playing.tab==='video'&&lewatPlaying>=10?10:0)
    -lewatPlaying):0;
  const estimatedWaitSeconds=sisaPlaying
    +waiting.concat(heldItems).reduce((sum,q)=>sum+durItem(q),0)
    +reserved.reduce((sum,l)=>sum+durItem(l),0);
  return {queue,playing:!!playing,playingItem:playing,waitingCount:waiting.length,heldCount:heldItems.length,unpaidCount:reserved.filter(l=>l.status==='menunggu-bayar').length,paidReservedCount:reserved.filter(l=>l.status==='terbayar').length,paused:queue==='lagu'
      ?!!(store.control?.song?.paused||songPausedByVideo(store))
      :!!store.control?.queuePaused,
    pausedByVideo:queue==='lagu'&&songPausedByVideo(store),
    reservedCount:reserved.length,totalCount:waiting.length+heldItems.length+reserved.length,
    estimatedWaitSeconds};
}
// v213 Satu helper jamak Inggris dan waktu lalu untuk semua
// permukaan: 1 song/minute/hour/second, bukan 1 songs/minutes.
// Waktu lalu dibulatkan ke bawah supaya tidak ada 60 menit
// atau 24 jam lalu.
function jamakEn(jumlah,satuan){
  return Number(jumlah)===1?satuan:satuan+'s';
}
function waktuLaluTeks(detik,en,baruSaja=false){
  const d=Math.max(0,Math.floor(Number(detik)||0));
  if(d<60) return baruSaja?(en?'just now':'baru saja')
    :en?`${d} ${jamakEn(d,'second')} ago`:`${d} detik lalu`;
  if(d<3600){ const m=Math.floor(d/60);
    return en?`${m} ${jamakEn(m,'minute')} ago`:`${m} menit lalu`; }
  if(d<86400){ const h=Math.floor(d/3600);
    return en?`${h} ${jamakEn(h,'hour')} ago`:`${h} jam lalu`; }
  const hari=Math.floor(d/86400);
  return en?`${hari} ${jamakEn(hari,'day')} ago`:`${hari} hari lalu`;
}
// v205 Label durasi satu format manusiawi di katalog,
// aturan maks., ringkasan gift, dan Kontrol: di bawah
// semenit tetap detik, tepat semenit "5 menit", campuran
// "1 menit 30 detik". Timer sisa/dari tetap m:ss.
function formatDurasiMenitDetik(seconds,language='id'){
  const s=Math.max(0,Math.round(Number(seconds)||0));
  const m=Math.floor(s/60), d=s%60, en=language==='en';
  if(!m) return en?`${d} ${jamakEn(d,'second')}`:`${d} detik`;
  if(!d) return en?`${m} ${jamakEn(m,'minute')}`:`${m} menit`;
  return en?`${m} ${jamakEn(m,'minute')} ${d} ${jamakEn(d,'second')}`
    :`${m} menit ${d} detik`;
}
// v206 Durasi panjang manusiawi untuk efek Subathon:
// 4500 detik jadi "1 jam 15 menit", bukan "+75:00".
function formatDurasiPanjang(seconds,language='id'){
  const s=Math.max(0,Math.round(Number(seconds)||0));
  const jam=Math.floor(s/3600), menit=Math.floor(s%3600/60), d=s%60;
  const en=language==='en';
  const bagian=[];
  if(jam) bagian.push(en?`${jam} ${jamakEn(jam,'hour')}`:`${jam} jam`);
  if(menit) bagian.push(en?`${menit} ${jamakEn(menit,'minute')}`:`${menit} menit`);
  if(d||!bagian.length) bagian.push(en?`${d} ${jamakEn(d,'second')}`:`${d} detik`);
  return bagian.join(' ');
}
function formatPerkiraanTunggu(seconds,language='id'){
  const s=Math.max(0,Math.round(seconds||0));
  const en=language==='en';
  if(!s) return en?'0 minutes':'0 menit';
  if(s<60) return en?'less than 1 minute':'kurang dari 1 menit';
  const m=Math.ceil(s/60);
  return en?`${m} ${jamakEn(m,'minute')}`:`${m} menit`;
}
// v139 Ringkasan antrean sekarang di Overlay Umum, dari
// infoAntrean yang sama dengan batas antrean dan halaman
// streamer, supaya streamer melihat akibat batas yang dipilih
// tanpa pindah ke Kontrol Live.
function ringkasanAntreanTeks(store,now=Date.now(),language){
  const utama=infoAntrean(store,'teks',now);
  const lagu=infoAntrean(store,'lagu',now);
  // v141 Link aktif belum dibayar ikut mengambil slot antrean,
  // jadi disebut terang-terangan supaya angka ringkasan tidak
  // terasa beda dari gift yang terlihat menunggu.
  // v144 Keduanya kosong cukup satu baris pendek, tidak perlu
  // dua perkiraan tunggu 0 menit.
  const enR=(language||store.account?.language)==='en';
  if(!utama.totalCount&&!lagu.totalCount&&!utama.playing&&!lagu.playing)
    return enR?'Main and song queues are empty.'
      :'Antrean utama dan lagu kosong.';
  const kalimat=(info,nama,satuan)=>{
    const bagian=[];
    const satEn=satuan==='lagu'?'song':'gift';
    if(info.playing) bagian.push(enR?`1 ${satEn} playing`:`1 ${satuan} sedang diputar`);
    if(info.waitingCount) bagian.push(enR?`${info.waitingCount} ${satEn}${info.waitingCount===1?'':'s'} waiting`:`${info.waitingCount} ${satuan} menunggu`);
    if(info.heldCount) bagian.push(enR?`${info.heldCount} large gift${info.heldCount===1?'':'s'} held`:`${info.heldCount} gift besar ditahan`);
    if(info.unpaidCount) bagian.push(enR?`${info.unpaidCount} unpaid link${info.unpaidCount===1?'':'s'}`:`${info.unpaidCount} link belum dibayar`);
    if(info.paidReservedCount) bagian.push(enR?`${info.paidReservedCount} paid gift${info.paidReservedCount===1?'':'s'} not queued yet`:`${info.paidReservedCount} gift terbayar belum masuk`);
    const tunggu=info.pausedByVideo
      ?(enR?'unknown (video playing)':'belum bisa diperkirakan (video diputar)')
      :info.paused?(satuan==='lagu'
        ?(enR?'unknown (song paused)':'belum bisa diperkirakan (lagu dijeda)')
        :(enR?'unknown (queue paused)' :'belum bisa diperkirakan (antrean dijeda)'))
      :formatPerkiraanTunggu(info.estimatedWaitSeconds,enR?'en':'id');
    return enR?`${nama} ${bagian.length?bagian.join(', '):'empty'}, estimated wait ${tunggu}`
      :`${nama} ${bagian.length?bagian.join(', '):'kosong'}, perkiraan tunggu ${tunggu}`;
  };
  return kalimat(utama,enR?'Main queue':'Antrean utama','gift')+'. '
    +kalimat(lagu,enR?'Song queue':'Antrean lagu','lagu')+'.';
}
function cekBatasAntrean(store,tab,now=Date.now(),language){
  ensureState(store);
  const enB=(language||store.account?.language)==='en';
  const info=infoAntrean(store,tab,now), set=store.settings;
  // v145 Tutup gift sementara: gift baru ditolak sebelum
  // bayar. Link yang sudah dibayar tidak dibatalkan di sini.
  if(set.giftClosed) return {ok:false,closed:true,...info,
    reason:enB?'Gifts are temporarily closed by the streamer. New gifts are rejected before payment, you have not paid. Try again later.':'Gift sedang ditutup sementara oleh streamer. Gift baru ditolak sebelum bayar, kamu belum membayar. Coba lagi nanti.'};
  const batas=batasAntreanSettings(set,info.queue);
  const nama=enB?(info.queue==='lagu'?'Song queue':'Main queue'):(info.queue==='lagu'?'Antrean lagu':'Antrean utama');
  if(batas.mode==='jumlah'){
    const max=Math.max(1,Number(batas.maxCount)||DEFAULTS.queueMaxCount);
    if(info.totalCount>=max) return {ok:false,...info,
      reason:enB?`${nama} is full, already ${info.totalCount} ${jamakEn(info.totalCount,info.queue==='lagu'?'song':'gift')} in the queue including held/unpaid/paid-reserved (maximum ${max}). New gifts are rejected before payment, you have not paid. Try again later.`:`${nama} sudah penuh, sudah ada ${info.totalCount} ${info.queue==='lagu'?'lagu':'gift'} di antrean termasuk ditahan/link terambil (maksimal ${max} ${info.queue==='lagu'?'lagu':'gift'}). Gift baru ditolak sebelum bayar, kamu belum membayar. Coba lagi nanti.`};
  }
  if(batas.mode==='waktu'){
    const max=Math.max(1,Number(batas.maxWaitMinutes)||DEFAULTS.queueMaxWaitMinutes);
    if(info.estimatedWaitSeconds>max*60) return {ok:false,...info,
      reason:enB?`Estimated wait for the ${nama.toLowerCase()} is already ${formatPerkiraanTunggu(info.estimatedWaitSeconds,'en')}, over the ${max} minute limit set by the streamer. New gifts are rejected before payment, you have not paid. Try again later.`:`Perkiraan tunggu ${nama.toLowerCase()} sudah ${formatPerkiraanTunggu(info.estimatedWaitSeconds)}, melewati batas ${max} menit yang diatur streamer. Gift baru ditolak sebelum bayar, kamu belum membayar. Coba lagi nanti.`};
  }
  return {ok:true,...info};
}
function giftTerakhirTeks(store,now=Date.now(),language){
  ensureState(store);
  const gift=[...store.queue].filter(q=>!giftContohSeed(q))
    .sort((a,b)=>(b.createdAt||0)-(a.createdAt||0))[0];
  const enG=(language||store.account?.language)==='en';
  if(!gift) return enG?'No gifts yet.':'Belum ada gift masuk.';
  const detik=Math.max(0,Math.round((now-(gift.createdAt||now))/1000));
  const lalu=waktuLaluTeks(detik,enG,true);
  const jenis=gift.tab==='lagu'?(enG?'song':'lagu'):gift.tab==='video'?'video':(enG?'message':'pesan');
  // v208 Yang ditampilkan gift paling baru masuk, labelnya
  // "terbaru" bukan "terakhir".
  return enG?`Latest gift: ${jenis} ${rp(gift.amount)} from ${gift.name}, ${lalu}.`
    :`Gift terbaru: ${jenis} ${rp(gift.amount)} dari ${gift.name}, ${lalu}.`;
}
const ALERT_ACCENTS=['#f97316','#0ea5e9','#22c55e','#a855f7','#ef4444'];
function validateAppearanceSettings(data={}){
  return {...normalkanEnumTampilan(data),
    alertAccent:aksenTampilan(data),
    alertSound: !!data.alertSound,
    alertSoundVolume: data.alertSoundVolume===undefined||data.alertSoundVolume===''||data.alertSoundVolume===null
      ? DEFAULTS.alertSoundVolume
      : Math.min(100,Math.max(0,Math.round((Number(data.alertSoundVolume)||0)/5)*5))};
}
// v141 Tes overlay dan Contoh gift besar memakai pilihan
// Tampilan overlay yang sedang diisi (draft), sama seperti
// contoh alert, bukan settingan lama yang sudah tersimpan.
// Snapshot draft hanya menempel di tes/contoh sementara;
// overlay asli tetap memakai settingan tersimpan sampai
// streamer menekan Simpan.
function normalkanDraftTampilan(draft,fallback={}){
  if(!draft) return null;
  return validateAppearanceSettings({...fallback,...draft,
    alertSound:draft.alertSound===undefined
      ? fallback.alertSound : draft.alertSound,
    alertSoundVolume:draft.alertSoundVolume===undefined
      ? fallback.alertSoundVolume : draft.alertSoundVolume});
}
function draftTampilanDariForm(){
  if(typeof document==='undefined') return null;
  const form=document.querySelector('.appearance-form');
  if(!form) return null;
  const nilai=name=>form.querySelector(`[name="${name}"]`)?.value;
  return validateAppearanceSettings({
    alertShape:nilai('alertShape'),alertAccent:nilai('alertAccent'),
    alertTextSize:nilai('alertTextSize'),
    alertPosition:nilai('alertPosition'),
    alertHorizontalPosition:nilai('alertHorizontalPosition'),
    alertAnimation:nilai('alertAnimation'),
    alertSound:!!form.querySelector('[name="alertSound"]')?.checked,
    alertSoundVolume:nilai('alertSoundVolume')});
}
// v171 Tes overlay langkah Pesan memakai draft Pesan yang
// sedang diisi, sama seperti Cek suara dan draft Tampilan,
// bukan setting tersimpan lama. Snapshot hanya untuk tes.
function normalkanDraftPesan(draft,fallback={},profileName=''){
  const data=draft||fallback;
  const durasiMentah=data.textDurationRaw!==undefined
    ?data.textDurationRaw:data.textDurationSeconds;
  const durasiSah=data.textDurationSah!==undefined
    ?!!data.textDurationSah
    :durasiMentah===undefined
      ||normalkanDurasiPesan(durasiMentah,null)!==null;
  const rate=Number(data.ttsRate), volume=Number(data.ttsVolume);
  const minTts=parseNominalKetat(data.minTts);
  return {ttsOn:data.ttsOn===true||data.ttsOn==='true',
    ttsVoice:normalkanPilihanSuara(data.ttsVoice),
    ttsVoiceGender:normalkanJenisSuara(data.ttsVoiceGender),
    ttsRate:Math.min(1.3,Math.max(0.7,Number.isFinite(rate)?rate:1)),
    ttsVolume:Math.min(100,Math.max(0,Math.round(
      Number.isFinite(volume)?volume:100))),
    ttsNickname:String(data.ttsNickname||'').slice(0,30),
    minTts:minTts&&minTts>=2000?minTts:DEFAULTS.minTts,
    textDurationSeconds:normalkanDurasiPesan(
      data.textDurationSeconds,
      normalkanDurasiPesan(fallback.textDurationSeconds)),
    textDurationSah:durasiSah,
    textDurationMentah:durasiMentah===undefined?''
      :String(durasiMentah),
    textDurationTersimpan:normalkanDurasiPesan(
      data.textDurationTersimpan,
      normalkanDurasiPesan(fallback.textDurationSeconds)),
    profileName:String(data.profileName||profileName||'')};
}
function draftPesanDariForm(){
  if(typeof document==='undefined') return null;
  const form=document.querySelector('.text-settings-form');
  if(!form) return null;
  const store=loadStore();
  return normalkanDraftPesan(draftPengaturanPesan(form),
    store.settings,store.profile.name);
}
function contohPesanTes(store){
  const draft=normalkanDraftPesan(store.overlayTest?.textDraft,
    store.settings,store.profile.name);
  const amount=Math.max(10000,draft.minTts);
  return {draft,item:{name:'Sari',amount,
    message:'semangat livenya bg!'}};
}
// v147 Link manual hanya http/https tanpa kredensial tertanam.
// javascript:, data:, file:, dan skema lain tidak pernah jadi
// tautan yang bisa diklik streamer di Kontrol Live.
function linkManualAman(link){
  const raw=String(link||'').trim();
  if(!raw) return '';
  if(/[\s\u0000-\u001f\u007f]/.test(raw)) return null;
  let url;
  try{ url=new URL(raw); }catch(e){ return null; }
  if(!['http:','https:'].includes(url.protocol)) return null;
  if(url.username||url.password) return null;
  const host=url.hostname.toLowerCase().replace(/\.$/,'').replace(/^\[|\]$/g,'');
  if(!host||(!host.includes('.')&&!host.includes(':'))) return null;
  if(host==='localhost'||host.endsWith('.localhost')
      ||host.endsWith('.local')||host.endsWith('.internal')
      ||host.endsWith('.home')||host.endsWith('.lan')||host.endsWith('.invalid')||host.endsWith('.test')||host.endsWith('.example')) return null;
  const ipv4=host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if(ipv4){
    const [a,b,c]=ipv4.slice(1).map(Number);
    if(a===0||a===10||a===127||(a===169&&b===254)
        ||(a===172&&b>=16&&b<=31)||(a===192&&b===168)
        ||(a===100&&b>=64&&b<=127)||(a===198&&(b===18||b===19))
        ||(a===192&&b===0&&(c===0||c===2))||(a===198&&b===51&&c===100)
        ||(a===203&&b===0&&c===113)||(a===192&&b===88&&c===99)
        ||a>=224) return null;
  }
  if(host.includes(':')&&(/^(::1$|::$|fe[89ab]|fc|fd|ff|2001:db8)/i.test(host))) return null;
  return url.href;
}
// v174 ID acak YouTube/TikTok bukan kata penonton. Kata
// terlarang memeriksa host dan bagian link yang bermakna,
// bukan potongan ID seperti xxSLOTxxxxx. Link manual biasa
// tetap diperiksa utuh.
function teksLinkUntukKataTerlarang(link){
  const raw=String(link||'').trim();
  if(!raw) return '';
  let url;
  try{ url=new URL(raw); }catch(e){ return raw; }
  const media=parseMediaLink(raw);
  if(!media){try{return decodeURIComponent(raw)}catch(e){return raw}}
  const bagian=[url.hostname];
  for(const seg of url.pathname.split('/').filter(Boolean)){
    let teks=seg;
    try{ teks=decodeURIComponent(seg); }catch(e){}
    if(teks===media.id) continue;
    if(media.kind==='tiktok-pendek') continue;
    if(/^@/.test(teks)||['watch','shorts','embed','live','v',
        'video','player','v1','v2','t'].includes(teks.toLowerCase()))
      bagian.push(teks.replace(/^@/,''));
    else if(/[a-z]{3,}/i.test(teks)) bagian.push(teks);
  }
  for(const [k,v] of url.searchParams){
    if(['v','t','start','time_continue','feature'].includes(k)) continue;
    bagian.push(k,v);
  }
  return bagian.join(' ');
}
// v177 Link putar manual wajib di kolom link khusus, bukan
// diselipkan di pesan. Deteksi ini menangkap link utuh,
// www, domain telanjang, link pendek, dan samaran sederhana
// seperti "youtube . com" / "youtube titik com". Angka biasa,
// jam, desimal, mention, dan email di pesan tidak dianggap link.
function pesanMengandungLink(message){
  const teks=String(message||'').normalize('NFKC')
    .replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g,'')
    .replace(/\[\s*\.\s*\]/g,'.')
    .replace(/\(\s*dot\s*\)/gi,'.')
    .replace(/[。․]/g,'.')
    .replace(/\bhxxps?\b/gi,'https')
    .replace(/\s+(?:dot|titik)\s+/gi,'.')
    .replace(/\s*([.:/\\])\s*/g,'$1');
  if(/\b(?:https?|ftp|javascript|data|file|mailto|tel):[^\s]+/i.test(teks))
    return true;
  if(/\bwww\.[^\s]+/i.test(teks)) return true;
  const tld='zip|mov|ing|phd|meme|dad|boats|cfd|sbs|com|net|org|id|co|io|me|tv|gg|xyz|site|online|link|app|dev|ai|edu|gov|mil|info|biz|cc|ly|gl|be|to|fm|am|at|de|uk|us|my|sg|ph|vn|th|jp|kr|cn|in|au|nz|ca|br|mx|es|fr|it|nl|ru|store|shop|click|live|stream|video|watch|tube|fun|top|pro|vip|club|world|today|news|media|network|digital|agency|studio|games|game|play|music|audio|photo|pics|one|page|website|host|cloud|tech|systems|solutions|company|group|global|international|asia|zone|space|life|show|movie|film|chat|social|community|center|centre|support|help|tools|works|email|blog|wiki|art|design|fashion|food|health|school|travel|hotel|cafe|guru|expert|tips|guide|review|deals|sale|promo|free|win|bet|casino|poker|song|songs|band|sport|sports|football|soccer|racing|car|cars|auto|flight|tour|house|home|property|land|farm|garden|pet|dog|cat|nature|earth|ae|gy|gd|sh|st|ws|mobi|name|jobs|museum|travel|post|tel|asia|cat|coop|aero|arpa|int|onion|bit|zkey|exit|i2p|bazar|coin|emc|lib|fur|geek|glue|gopher|indy|libre|micro|neo|null|o|oss|parody|pirate|dyn|ubiq|chan|dynu|ddns|no-ip|duckdns|github|gitlab|bitbucket|sourceforge|codeberg|sr|ht|md|rs|su|ua|by|kz|uz|tj|tm|az|ge|am|md|al|ba|hr|rs|me|mk|si|sk|cz|pl|hu|ro|bg|gr|tr|cy|mt|lu|be|ch|at|dk|se|no|fi|is|ie|pt|es|fr|it|de|nl|lu|mc|ad|sm|va|li|gi|im|je|gg|fo|ax|sj|bv|hm|tf|aq|gs|io|sh|ac|eu|su|uk|us|ca|mx|br|ar|cl|co|pe|ve|ec|bo|py|uy|gy|sr|gf|fk|gl|pm|bl|mf|gp|mq|yt|re|mu|sc|km|dj|er|so|et|ke|tz|ug|rw|bi|ss|sd|eg|ly|tn|dz|ma|mr|ml|bf|ne|td|sn|gm|gw|gn|sl|lr|ci|gh|tg|bj|ng|cm|ga|cg|cd|ao|zm|zw|bw|na|mz|mg|mw|ls|sz|za|st|cv|gq|cf|td|ne|ml|bf|sn|gm|gw|gn|sl|lr|ci|gh|tg|bj|ng|cm|ga|cg|cd|ao|zm|zw|bw|na|mz|mg|mw|ls|sz|za';
  const domain=new RegExp('(^|[\\s(<\\[{"\'])((?:[\\p{L}\\p{N}](?:[\\p{L}\\p{N}-]{0,61}[\\p{L}\\p{N}])?\\.)+(?:'+tld+')(?=$|[\\s/?#\\\\:),.!?;\\x22\\x27])(?::\\d{2,5})?(?:[/?#\\\\][^\\s<>"\']*)?)','iu');
  if(domain.test(teks)) return true;
  // Alamat IP baru dianggap link bila ada jalur/port, supaya
  // nomor versi seperti 1.2.3.4 di pesan tetap boleh.
  return /(^|[\s(<\[{"'])(?:\d{1,3}\.){3}\d{1,3}(?::\d{2,5}(?:[/?#\\][^\s<>"']*)?|[/?#\\][^\s<>"']*)/.test(teks);
}
function alasanLinkDiPesan(tab,sesudahBayar=false,linkKhususOn=true,language){
  const en=language==='en';
  const kolom=en?(tab==='teks'?'Video/song link':'Special link for manual playback')
    :(tab==='teks'?'Link video/lagu':'Link khusus untuk putar manual');
  const arahan=linkKhususOn
    ?(en?', then paste the manual playback link in the '+kolom+' field':', lalu tempel link putar manual di kolom '+kolom):'';
  return (en?'Links are not allowed inside the message. Remove the link from the message':'Link tidak boleh di dalam pesan. Hapus link dari pesan')+arahan+'.'
    +(sesudahBayar?(en?' The code is not used up yet, fix the message first.':' Kode belum hangus, perbaiki dulu pesannya.'):'');
}
function sumberMediaDiizinkan(settings,media){
  if(!media) return false;
  if(media.kind==='youtube') return settings.videoYoutube!==false;
  return settings.videoTiktok!==false;
}
function namaSumberMedia(media){
  return media?.kind==='youtube'?'YouTube':'TikTok';
}
function validateGiftRequest(store,data,final=false){
  ensureState(store);
  const enV=(data.language||store.account?.language)==='en';
  const TV=(id,enText)=>enV?enText:id;
  const tab=['teks','video','lagu'].includes(data.tab)?data.tab:null;
  if(final&&data.consent!==true)
    return {ok:false,field:'consent',reason:TV('Persetujuan 17+ wajib dicentang sebelum mengambil link gift. Kamu belum membayar.','The 17+ consent must be ticked before getting a gift link. You have not paid.')};
  if((final||data.tab!==undefined)&&!tab)
    return {ok:false,field:'tab',reason:TV('Jenis gift tidak dikenal. Kamu belum membayar.','Unknown gift type. You have not paid.')};
  if(tab&&!subscriptionStatus(store).aktif)
    return {ok:false,reason:TV('Langganan streamer sudah habis, gift sedang mati. Kamu belum membayar.','The streamer subscription has expired, gifts are off. You have not paid.')};
  if(tab==='video'&&!store.settings.videoOn)
    return {ok:false,reason:TV('Gift video sedang dimatikan streamer. Kamu belum membayar.','Video gifts are turned off by the streamer. You have not paid.')};
  if(tab==='lagu'&&!store.settings.songOn)
    return {ok:false,reason:TV('Gift lagu sedang dimatikan streamer. Kamu belum membayar.','Song gifts are turned off by the streamer. You have not paid.')};
  if(final||data.amount!==undefined){
    const amount=typeof data.amount==='number'?data.amount:NaN;
    const minimal=tab==='teks'?store.settings.minText:store.settings.minMedia;
    if(!Number.isInteger(amount)||amount<minimal
        ||amount>MAKS_NOMINAL_PESAN||amount%500!==0)
      return {ok:false,field:'amount',
        reason:enV?`Amount must be ${rp(minimal)} to Rp10.000.000 in multiples of Rp500. You have not paid.`:`Nominal harus ${rp(minimal)} sampai Rp10.000.000 dan kelipatan Rp500. Kamu belum membayar.`};
  }
  if(final&&(typeof data.name!=='string'||typeof data.message!=='string'
      ||typeof data.email!=='string'))
    return {ok:false,reason:TV('Isian gift belum benar. Kamu belum membayar.','Gift fields are not valid yet. You have not paid.')};
  const namaPengirim=String(data.name||'').replace(/\s+/g,' ').trim();
  if(!namaPengirim)
    return {ok:false,field:'name',reason:TV('Nama wajib diisi.','Name is required.')};
  if(namaPengirim.length>30)
    return {ok:false,field:'name',reason:TV('Nama maksimal 30 huruf. Kamu belum membayar.','Name is at most 30 characters. You have not paid.')};
  // v165 Nama pengirim emoji/simbol saja ditolak sebelum
  // link gift dibuat, termasuk bila kirim sebagai anonim:
  // nama asli tetap tercatat untuk streamer dan harus bisa
  // dibacakan. Penonton belum membayar saat ditolak.
  // v166 Pemberitahuan nama emoji merah rapat di bawah
  // kolom Nama (field:'name'), bukan di bawah tombol gift.
  if(adaEmoji(namaPengirim)||adaEmoji(data.realName||''))
    return {ok:false,field:'name',
      reason:TV('Nama pengirim tidak boleh berisi emoji. Hapus emojinya dulu sebelum mengambil link gift, kamu belum membayar.','Sender name must not contain emoji. Remove the emoji before getting a gift link, you have not paid.')};
  if(pesanMengandungLink(namaPengirim)||pesanMengandungLink(data.realName||''))
    return {ok:false,field:'name',reason:TV('Link tidak boleh di nama pengirim. Hapus link dari nama, lalu tempel link putar manual di kolom link khusus.','Links are not allowed in the sender name. Remove the link from the name, then paste the manual playback link in the special link field.')};
  if(!namaBisaDibacakan(namaPengirim.slice(0,30)))
    return {ok:false,field:'name',reason:TV('Nama pengirim harus berisi huruf atau angka yang bisa dibacakan, bukan emoji/simbol saja. Ubah dulu sebelum mengambil link gift, kamu belum membayar.','Sender name must contain readable letters or numbers, not emoji/symbols only. Change it before getting a gift link, you have not paid.')};
  if(!pesanTerlihat(data.message))
    return {ok:false,field:'message',reason:TV('Pesan wajib diisi.','Message is required.')};
  if(String(data.message||'').length>150)
    return {ok:false,field:'message',reason:TV('Pesan maksimal 150 huruf. Kamu belum membayar.','Message is at most 150 characters. You have not paid.')};
  if(adaEmoji(data.message))
    return {ok:false,field:'message',
      reason:TV('Pesan tidak boleh berisi emoji. Hapus emojinya dulu sebelum mengambil link gift, kamu belum membayar.','Message must not contain emoji. Remove the emoji before getting a gift link, you have not paid.')};
  // v177 Penonton yang mau putar manual dipaksa memakai
  // kolom link khusus; link tidak boleh diselipkan di pesan.
  const linkKhususOn=linkKhususAktif(store.settings,tab);
  if(pesanMengandungLink(data.message))
    return {ok:false,field:'message',
      reason:alasanLinkDiPesan(tab,false,linkKhususOn,enV?'en':'id')};
  const email=String(data.email||'').trim().toLowerCase();
  if(adaEmoji(email))
    return {ok:false,field:'email',
      reason:TV('Email tidak boleh berisi emoji. Hapus emojinya dulu, kamu belum membayar.','Email must not contain emoji. Remove the emoji first, you have not paid.')};
  if((final||data.email!==undefined)
      &&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    return {ok:false,field:'email',reason:TV('Email belum benar. Kamu belum membayar.','Email is not valid yet. You have not paid.')};
  if(store.blockedEmails.includes(email))
    return {ok:false,field:'email',reason:TV('Email ini diblokir permanen karena bukti pembayaran palsu.','This email is permanently blocked for fake payment proof.')};
  const mediaLink=String(data.mediaLink||'').trim();
  if(adaEmoji(mediaLink))
    return {ok:false,field:'mediaLink',
      reason:TV('Link tidak boleh berisi emoji. Hapus emojinya dulu, kamu belum membayar.','Link must not contain emoji. Remove the emoji first, you have not paid.')};
  if(adaEmoji(data.manualLink||''))
    return {ok:false,field:'manualLink',
      reason:TV('Link khusus tidak boleh berisi emoji. Hapus emojinya dulu, kamu belum membayar.','Special link must not contain emoji. Remove the emoji first, you have not paid.')};
  // v176 Link manual pilihan khusus gift Video: penonton
  // bisa sekalian minta streamer putar manual. Boleh kosong,
  // tidak memakan pesan dan tidak pernah dibacakan TTS.
  const manualLink=(tab==='video'||tab==='lagu')?String(data.manualLink||'').trim():'';
  if(tab==='teks'&&mediaLink&&!linkKhususOn)
    return {ok:false,field:'mediaLink',
      reason:TV('Link khusus pesan sedang dimatikan streamer. Hapus linknya. Kamu belum membayar.','The message special link is turned off by the streamer. Remove the link. You have not paid.')};
  if(manualLink&&!linkKhususOn)
    return {ok:false,field:'manualLink',
      reason:TV('Link khusus sedang dimatikan streamer. Hapus link manualnya. Kamu belum membayar.','The special link is turned off by the streamer. Remove the manual link. You have not paid.')};
  if(manualLink.length>2000)
    return {ok:false,field:'manualLink',reason:TV('Link khusus terlalu panjang. Kamu belum membayar.','Special link is too long. You have not paid.')};
  if(manualLink&&!linkManualAman(manualLink))
    return {ok:false,field:'manualLink',reason:TV('Link khusus harus link publik http:// atau https://, bukan alamat lokal/privat, dan tidak boleh berisi kata sandi. Kamu belum membayar.','Special link must be a public http:// or https:// link, not a local/private address, and must not contain a password. You have not paid.')};
  if(mediaLink.length>2000)
    return {ok:false,field:'mediaLink',reason:TV('Link terlalu panjang. Kamu belum membayar.','Link is too long. You have not paid.')};
  if(mediaLink&&!linkManualAman(mediaLink))
    return {ok:false,field:'mediaLink',reason:TV('Link harus link publik http:// atau https://, bukan alamat lokal/privat, dan tidak boleh berisi kata sandi. Kamu belum membayar.','Link must be a public http:// or https:// link, not a local/private address, and must not contain a password. You have not paid.')};
  let media=null;
  if(tab==='video'||tab==='lagu'){
    if(!mediaLink)
      return {ok:false,field:'mediaLink',
        reason:enV?`${tab==='video'?'Video':'Song'} link is required before getting a gift link. You have not paid.`:`Link ${tab==='video'?'video':'lagu'} wajib diisi sebelum mengambil link gift. Kamu belum membayar.`};
    media=parseMediaLink(mediaLink);
    if(!media)
      return {ok:false,field:'mediaLink',
        reason:TV('Link harus video YouTube atau TikTok yang sah. Link Facebook, Vimeo, foto TikTok, atau ID yang salah ditolak sebelum bayar.','Link must be a valid YouTube or TikTok video. Facebook, Vimeo, TikTok photo links, or wrong IDs are rejected before payment.')};
    if(tab==='video'&&!sumberMediaDiizinkan(store.settings,media))
      return {ok:false,field:'mediaLink',
        reason:enV?`${namaSumberMedia(media)} source is turned off by the streamer. Choose another active source. You have not paid.`:`Sumber ${namaSumberMedia(media)} sedang dimatikan streamer. Pilih sumber lain yang aktif. Kamu belum membayar.`};
  }
  const emailNama=email.split('@')[0];
  // v207 Error kata terlarang menunjuk kolom pertamanya,
  // rapat di bawah kolom itu dan fokus pindah ke sana,
  // tanpa menyebut katanya.
  const kolomTerlarang=[
    ['name',TV('Nama','Name'),[data.name,data.realName]],
    ['message',TV('Pesan','Message'),[data.message]],
    ['mediaLink',TV('Link','Link'),[teksLinkUntukKataTerlarang(mediaLink),data.title,data.artist]],
    ['manualLink',TV('Link khusus','Special link'),[teksLinkUntukKataTerlarang(manualLink)]],
    ['email','Email',[emailNama]]];
  for(const [field,label,teks] of kolomTerlarang){
    if(findBannedWord(store,...teks))
      return {ok:false,field,
        reason:enV?`${label} contains a banned word. Change it before getting a gift link, you have not paid.`:`${label} mengandung kata terlarang. Ubah dulu sebelum mengambil link gift, kamu belum membayar.`};
  }
  return {ok:true,media};
}
// v209 Submit menandai semua kolom salah sekaligus: validator
// satu hasil dipakai berulang, kolom yang sudah salah diganti
// isian sah sementara supaya kesalahan berikutnya ikut terlihat.
// Satu sumber alasan/bahasa, bukan validator kedua.
function validateGiftRequestSemua(store,data){
  const errors=[]; const seen=new Set();
  let kerja={...data};
  const perbaiki={amount:()=>Math.max(store.settings.minText||1000,store.settings.minMedia||2000),
    name:()=>'Nama',message:()=>'Pesan',email:()=>'nama@email.com',
    mediaLink:()=>'https://youtube.com/watch?v=aqz-KE-bpKQ',
    manualLink:()=>'',consent:()=>true};
  for(let i=0;i<14;i++){
    const cek=validateGiftRequest(store,kerja,true);
    if(cek.ok) break;
    if(!cek.field){ if(!errors.length) errors.push(cek); break; }
    if(!seen.has(cek.field)){ seen.add(cek.field); errors.push(cek); }
    if(!(cek.field in perbaiki)) break;
    kerja={...kerja,[cek.field]:perbaiki[cek.field]()};
    if(cek.field==='name') kerja.realName='';
  }
  const urutan={amount:0,name:1,email:2,message:3,mediaLink:4,manualLink:5,consent:6};
  errors.sort((a,b)=>(urutan[a.field]??9)-(urutan[b.field]??9));
  return {ok:!errors.length,errors};
}
function supporterHistory(store){
  ensureState(store);
  return [...store.queue].sort((a,b)=>b.createdAt-a.createdAt).map(q=>{
    const namaMentah=q.realName||q.name;
    const namaTerbaca=namaBisaDibacakan(namaMentah);
    const namaEmoji=adaEmoji(namaMentah);
    return {
    id:q.id,tab:q.tab,
    // v243 Nama lama ber-emoji tampil utuh di Pendukung
    // dan ditandai tidak sah, tidak diganti Anonim diam-diam.
    name:(namaTerbaca||namaEmoji)?namaMentah:(store.account?.language==='en'?'Anonymous':'Anonim'),
    anonymous:typeof q.anonymous==='boolean'?q.anonymous
      :(q.name==='Anonim'&&!!q.realName&&q.realName!==q.name),
    nameNote:namaEmoji?'nama lama berisi emoji, tidak sah'
      :!namaTerbaca?'nama tidak terbaca':'',
    messageNote:adaEmoji(q.message)?'pesan lama berisi emoji, tidak sah':'',
    titleNote:adaEmoji(q.title)||adaEmoji(q.artist)
      ?'judul lama berisi emoji, tidak sah':'',
    // v205 Lagu tanpa metadata tetap berpenanda di Pendukung,
    // sama cadangan judul Kontrol/overlay.
    title:q.tab==='lagu'?songTitleArtist(q,store.account?.language)
      :q.tab==='video'?((namaBisaDibacakan(q.title)||adaEmoji(q.title))?String(q.title).trim():(store.account?.language==='en'?'Video from ':'Video dari link ')+mediaPlatformLabel(q.mediaLink)):'',
    email:q.hideEmail?'disembunyikan':(q.email||'-'),
    amount:q.amount,message:q.message,
    status:{menunggu:'menunggu antrean',diputar:q.tab==='lagu'&&songPausedByVideo(store)?'berhenti sementara, video diputar':q.tab==='lagu'&&store.control.song.paused?'dijeda streamer':'sedang diputar',selesai:'selesai diputar',
      dilewati:'dilewati streamer',dihentikan:'dihentikan streamer',gagal:q.tab==='lagu'?'lagu gagal diputar':q.tab==='video'?'video gagal diputar':'gagal ditampilkan',
      ditahan:'ditahan, menunggu persetujuan',dilaporkan:'dilaporkan tidak masuk'}[q.status]||q.status};
  });
}

const STATE_TEMPLATE={links:{},codes:{},queue:[],usedRefs:[],songNotice:null,songNoticeQueue:[],overlayTest:null,heldExample:null,overlayTestStatus:null,heldExampleStatus:null,
  control:{currentId:null,paused:false,muted:false,blur:false,queuePaused:false,refreshNonce:0,ttsReplayNonce:0,ttsReplayId:null,lastMessageId:null,videoHistory:[],
    song:{currentId:null,paused:false,muted:false,refreshNonce:0,history:[]}},
  settings:{minText:DEFAULTS.minText,textDurationSeconds:DEFAULTS.textDurationSeconds,pricePerSecond:DEFAULTS.pricePerSecond,minMedia:DEFAULTS.minMedia,
    maxDuration:DEFAULTS.maxDuration,catalog:[...DEFAULTS.catalog],textCatalog:[...DEFAULTS.textCatalog],
    ttsOn:DEFAULTS.ttsOn,ttsBeforeVideo:DEFAULTS.ttsBeforeVideo,ttsVoice:DEFAULTS.ttsVoice,ttsVoiceGender:DEFAULTS.ttsVoiceGender,ttsRate:DEFAULTS.ttsRate,ttsVolume:DEFAULTS.ttsVolume,ttsNickname:DEFAULTS.ttsNickname,minTts:DEFAULTS.minTts,autoplayLimit:DEFAULTS.autoplayLimit,
    queueMode:DEFAULTS.queueMode,queueMaxCount:DEFAULTS.queueMaxCount,queueMaxWaitMinutes:DEFAULTS.queueMaxWaitMinutes,giftClosed:DEFAULTS.giftClosed,
    mainQueueMode:DEFAULTS.mainQueueMode,mainQueueMaxCount:DEFAULTS.mainQueueMaxCount,mainQueueMaxWaitMinutes:DEFAULTS.mainQueueMaxWaitMinutes,
    songQueueMode:DEFAULTS.songQueueMode,songQueueMaxCount:DEFAULTS.songQueueMaxCount,songQueueMaxWaitMinutes:DEFAULTS.songQueueMaxWaitMinutes,
    videoOn:DEFAULTS.videoOn,videoYoutube:DEFAULTS.videoYoutube,videoTiktok:DEFAULTS.videoTiktok,videoVolume:DEFAULTS.videoVolume,
    songOn:DEFAULTS.songOn,milestoneOn:DEFAULTS.milestoneOn,
    textManualLinkOn:DEFAULTS.textManualLinkOn,videoManualLinkOn:DEFAULTS.videoManualLinkOn,songManualLinkOn:DEFAULTS.songManualLinkOn,
    songStay:DEFAULTS.songStay,songListOn:DEFAULTS.songListOn,songListMax:DEFAULTS.songListMax,
    alertShape:DEFAULTS.alertShape,alertAccent:DEFAULTS.alertAccent,alertTextSize:DEFAULTS.alertTextSize,alertPosition:DEFAULTS.alertPosition,alertHorizontalPosition:DEFAULTS.alertHorizontalPosition,
    alertAnimation:DEFAULTS.alertAnimation,alertSound:DEFAULTS.alertSound,alertSoundVolume:DEFAULTS.alertSoundVolume},
  profile:{name:'RakaPlay',slug:'rakaplay',photo:'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f97316"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><rect width="240" height="240" fill="url(#g)"/><circle cx="120" cy="92" r="42" fill="#fff" opacity=".92"/><path d="M42 240c8-58 42-84 78-84s70 26 78 84z" fill="#fff" opacity=".92"/></svg>'),
    wallet:{provider:'DANA',number:'0812-3456-7890',owner:'RakaPlay Contoh'},qrisName:'',qrisCity:'',qrisProvider:'',qrisMerchantId:''},
  account:{id:null,email:'raka@contoh.id',passwordHash:null,pendingEmail:null,emailCode:null,language:'id',theme:'terang',loggedIn:false,isAdmin:false},
  milestone:{title:DEFAULTS.milestoneTitle,target:DEFAULTS.milestoneTarget,collected:0,giftCount:0,lastGiftAmount:null,lastGiftName:null,lastGiftId:null,periodId:1,periodStartedAt:null},
  subathon:{enabled:false,running:false,started:false,title:DEFAULTS.subathonTitle,startSeconds:3600,periodStartSeconds:3600,remainingSeconds:3600,addedSeconds:0,manualAddedSeconds:0,manualGrossAddedSeconds:0,periodId:1,periodStartedAt:null,
    ruleAmount:DEFAULTS.subathonRuleAmount,ruleMinutes:DEFAULTS.subathonRuleMinutes,
    maxAddedMinutes:0,clockStyle:DEFAULTS.subathonClockStyle,lastTickAt:null},
  // Ronde 5: langganan, admin promo, kata terlarang, blokir pemalsu, bukti.
  subscription:{plan:'gratis-14-hari',startedAt:null,endsAt:null,promoUntil:null,invoice:null},
  adminStreamers:[],bannedWords:[],blockedEmails:[],blockedEmailsHidden:[],proofs:[]};
const memoryStore=structuredClone(STATE_TEMPLATE);
// Lengkapi state lama/uji dengan bawaan ronde 4 tanpa menghapus data yang ada.
function giftBelumDisetujui(store,q){
  // v224 Batas sekarang/snapshot yang rusak tidak boleh
  // meloloskan gift besar: keduanya dirapikan ke aturan
  // sah yang sama, rusak kembali batas bawaan.
  const batasSekarang=batasGiftBesarSah(
    store&&store.settings?store.settings.autoplayLimit:null)
    ??DEFAULTS.autoplayLimit;
  // v174 Janji batas saat link dibuat tidak bisa dilonggarkan
  // diam-diam sebelum redeem. Batas yang diturunkan streamer
  // sesudahnya tetap menahan demi keamanan uang masuk.
  const batasSnapshot=batasGiftBesarSah(q?.autoplayLimitSnapshot);
  const batas=batasSnapshot!==null
    ?Math.min(batasSekarang,batasSnapshot):batasSekarang;
  const nominal=parseNominalKetat(q?.amount);
  // v228 Gift yang sudah selesai/dilewati/dihentikan/gagal
  // secara sah menurut batas snapshot saat masuk tidak
  // hidup lagi jadi ditahan hanya karena batas sekarang
  // diturunkan. Gift akhir di atas snapshot tetap ditahan.
  const statusMentah=typeof q?.status==='string'
    ?q.status.trim().toLowerCase():'';
  const statusAkhir=['selesai','dilewati','dihentikan','gagal',
    'done','finished','skipped','stopped','failed']
    .includes(statusMentah);
  if(statusAkhir&&batasSnapshot!==null&&nominal!==null
      &&nominal<=batasSnapshot) return false;
  return !!q && nominal!==null && nominal>batas
    && !nilaiBool(q.approved);
}
function ensureState(store){
  // v223 Data ekstrem tidak membuat panel crash: store dan
  // wadahnya yang bukan objek/array kembali ke bawaan.
  if(!store||typeof store!=='object'||Array.isArray(store))
    store=structuredClone(STATE_TEMPLATE);
  const objek=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
  store.links=objek(store.links); store.codes=objek(store.codes);
  // v234 Link/kode rusak kosong (null/bukan objek) dibuang
  // sejak muat: buat link dan info antrean tidak crash
  // membaca email/tab entri kosong.
  for(const [k,v] of Object.entries(store.links))
    if(alasanLinkGiftRusak(v)) delete store.links[k];
    else{
      v.id=k;
      // v235 Snapshot kata terlarang bukan daftar dirapikan
      // sejak muat, bukan crash permanen saat redeem.
      if(v.bannedWordsSnapshot!==undefined){
        const snapshot=normalkanSnapshotKataTerlarang(
          v.bannedWordsSnapshot);
        if(snapshot) v.bannedWordsSnapshot=snapshot;
        else delete v.bannedWordsSnapshot;
      }
    }
  for(const [k,v] of Object.entries(store.codes))
    if(alasanKodeGiftRusak(v)
        ||(v.code!==undefined&&String(v.code)!==k))
      delete store.codes[k];
    else{ v.code=k; v.used=nilaiBool(v.used); }
  if(!Array.isArray(store.queue)) store.queue=[];
  store.queue=store.queue.filter(q=>q&&typeof q==='object'
    &&!Array.isArray(q));
  // v226/v227 Id, tab, antrean, dan status dirapikan satu
  // aturan: id angka menjadi teks dan spasi tepinya dibuang;
  // id kosong/tipe asing diberi id unik sendiri supaya gift
  // tidak dobel atau macet saat disetujui/dilaporkan. Tab
  // menentukan antrean (lagu ke lagu, pesan/video ke utama);
  // tab rusak dibaca dari antreannya, sisanya pesan. Gift
  // besar belum disetujui selalu ditahan apa pun status
  // lamanya, termasuk status akhir, bukan tembus terhitung.
  {
    const idSahDari=q=>typeof q.id==='string'?q.id.trim()
      :typeof q.id==='number'&&Number.isFinite(q.id)
        ?String(q.id):'';
    const idTerlihat=new Set(store.queue.map(idSahDari)
      .filter(Boolean));
    store.queue.forEach((q,i)=>{
      const idSah=idSahDari(q);
      if(idSah) q.id=idSah;
      else{
        let calon='gift-rusak-'+(i+1), n=1;
        while(idTerlihat.has(calon))
          calon='gift-rusak-'+(i+1)+'-'+(++n);
        q.id=calon; idTerlihat.add(calon);
      }
      if(!['teks','video','lagu'].includes(q.tab))
        q.tab=q.queue==='lagu'?'lagu':'teks';
      q.queue=antreanTujuan(q.tab);
      const statusMentah=typeof q.status==='string'
        ?q.status.trim().toLowerCase():'';
      const aliasStatus={held:'ditahan',waiting:'menunggu',
        queued:'menunggu',playing:'diputar',
        reported:'dilaporkan',done:'selesai',
        finished:'selesai',skipped:'dilewati',
        stopped:'dihentikan',failed:'gagal'};
      const statusSah=aliasStatus[statusMentah]
        ||(['menunggu','diputar','ditahan','dilaporkan',
          'selesai','dilewati','dihentikan','gagal']
          .includes(statusMentah)?statusMentah:'menunggu');
      q.status=giftBelumDisetujui(store,q)
          &&statusSah!=='dilaporkan'
        ?'ditahan':statusSah;
      // v251 Gift tunggal data rusak yang anonim tetapi
      // nama tampilnya masih nama asli: nama asli hanya
      // untuk Pendukung (realName), semua permukaan lain
      // (kartu ditahan, alert penonton, Gift terbaru
      // Milestone) tampil Anonim. Dulu perlindungan ini
      // hanya berlaku penggabungan duplikat.
      if(nilaiBool(q.anonymous)){
        if(!q.realName&&q.name&&q.name!=='Anonim')
          q.realName=q.name;
        q.anonymous=true; q.name='Anonim';
      }
      if(q.tab==='teks'){
        // Gift lama sebelum v230 dijanjikan tampil 10 detik.
        if(normalkanDurasiPesan(q.textDurationSeconds,null)===null)
          q.textDurationSeconds=10;
      }
      Object.assign(q,normalkanSnapshotVideoGift(q,q.tab,
        parseNominalKetat(q.amount)??q.amount));
    });
  }
  for(const link of Object.values(store.links)){
    if(!link||typeof link!=='object') continue;
    // v231 Link lama sebelum v230 tidak punya snapshot
    // durasi pesan: janjinya 10 detik, bukan setting terbaru
    // saat redeem. Snapshot media ekstrem dibatasi 900.
    if(normalkanDurasiPesan(link.textDurationSeconds,null)===null)
      link.textDurationSeconds=10;
    if(['teks','video','lagu'].includes(link.tab))
      Object.assign(link,normalkanSnapshotVideoGift(link,
        link.tab,parseNominalKetat(link.amount)??link.amount));
  }
  // v225/v227 Satu gift satu entri: duplikat id yang sama
  // dari data rusak dibuang, dan salinan yang terlanjur
  // terhitung dicatat supaya terkumpul/giftCount yang sudah
  // dobel ikut dibersihkan di bawah, bukan menyisakan hantu.
  store._duplikatGiftDihapus=[];
  {
    // v228 Duplikat digabung dulu, bukan salinan pertama
    // menang membabi buta: keadaan paling lengkap (sudah
    // disetujui/terhitung/periode masuk) pindah ke entri
    // yang dipertahankan. Hanya salinan terhitung ekstra
    // di luar satu yang sah yang dikurangkan dari
    // terkumpul, jadi gift yang terlihat tidak jadi Rp0.
    const pertama=new Map(), terhitungTerlihat=new Set(),
      nominalTerhitung=new Map(), semuaSalinan=new Map();
    // v242 Periode asli tiap salinan dicatat sebelum
    // penggabungan mengubah objek salinan pertama (periode
    // masuk paling awal): tanpa catatan ini salinan periode
    // kini yang datang duluan terbaca periode lama sesudah
    // digabung, jadi hasil bergantung urutan salinan.
    const periodeAsliSalinan=new Map(store.queue.map(q=>{
      const n=parseNominalKetat(q.milestonePeriodId);
      return [q,n!==null&&n>=0?n:null];
    }));
    // Nominal/approved/status asli tiap salinan juga
    // dicatat sebelum penggabungan menimpa objek salinan
    // pertama dengan nominal terbesar.
    const keadaanAsliSalinan=new Map(store.queue.map(q=>[q,{
      amount:parseNominalKetat(q.amount)??0,
      approved:nilaiBool(q.approved),status:q.status,
      milestoneLewat:nilaiBool(q.milestoneLewat),
      subathonLewat:nilaiBool(q.subathonLewat),
      milestoneEntryPeriodId:parseNominalKetat(
        q.milestoneEntryPeriodId),
      autoplayLimitSnapshot:q.autoplayLimitSnapshot}]));
    // v245 Potret utuh tiap salinan sebelum digabung:
    // identitas hasil gabungan diambil dari satu salinan
    // kanonis apa adanya, bukan campuran nama salinan
    // satu dengan link/anonim salinan lain yang bergantung
    // urutan datangnya.
    const salinanAsli=new Map(store.queue.map(q=>{
      try{ return [q,structuredClone(q)]; }
      catch(e){ return [q,{...q}]; }
    }));
    const hasil=[];
    for(const q of store.queue){
      semuaSalinan.set(q.id,[...(semuaSalinan.get(q.id)||[]),q]);
      const awal=pertama.get(q.id);
      if(!awal){
        pertama.set(q.id,q); hasil.push(q);
        if(nilaiBool(q.milestoneCounted)){
          terhitungTerlihat.add(q.id);
          nominalTerhitung.set(q.id,[q]);
        }
        continue;
      }
      if(nilaiBool(q.milestoneCounted)){
        if(terhitungTerlihat.has(q.id))
          store._duplikatGiftDihapus.push(q);
        else terhitungTerlihat.add(q.id);
        nominalTerhitung.set(q.id,
          [...(nominalTerhitung.get(q.id)||[]),q]);
      }
      if(q.status==='dilaporkan') awal.status='dilaporkan';
      else if(awal.status!=='dilaporkan'
          &&nilaiBool(q.milestoneCounted)
          &&!nilaiBool(awal.milestoneCounted)
          &&q.status!=='ditahan') awal.status=q.status;
      else if(awal.status==='ditahan'&&nilaiBool(q.approved)
          &&q.status!=='ditahan'&&q.status!=='dilaporkan')
        awal.status=q.status;
      if(nilaiBool(q.approved)) awal.approved=true;
      if(nilaiBool(q.milestoneCounted)
          &&!nilaiBool(awal.milestoneCounted)){
        awal.milestoneCounted=true;
        awal.milestonePeriodId=q.milestonePeriodId;
        awal.milestoneEntryPeriodId=q.milestoneEntryPeriodId;
        awal.milestoneLewat=nilaiBool(q.milestoneLewat);
      }
      // v229 Gabungan duplikat memilih keadaan aman:
      // lewat bila salinan mana pun lewat, periode masuk
      // paling awal, bukan bergantung urutan salinan.
      awal.milestoneLewat=nilaiBool(awal.milestoneLewat)
        ||nilaiBool(q.milestoneLewat);
      const periodeMasukSalinan=[
        awal.milestoneEntryPeriodId,q.milestoneEntryPeriodId]
        .map(v=>parseNominalKetat(v))
        .filter(v=>v!==null&&v>=0);
      if(periodeMasukSalinan.length)
        awal.milestoneEntryPeriodId=
          Math.min(...periodeMasukSalinan);
      const periodeTerhitungSalinan=[
        awal.milestonePeriodId,q.milestonePeriodId]
        .map(v=>parseNominalKetat(v))
        .filter(v=>v!==null&&v>=0);
      if(nilaiBool(awal.milestoneCounted)
          &&periodeTerhitungSalinan.length)
        awal.milestonePeriodId=
          Math.min(...periodeTerhitungSalinan);
      if(Number(q.subathonAddedSeconds)
          >Number(awal.subathonAddedSeconds||0)){
        awal.subathonAddedSeconds=q.subathonAddedSeconds;
        awal.subathonPeriodId=q.subathonPeriodId;
      }
      for(const kunci of ['name','realName','email','message',
          'title','artist','mediaLink','manualLink'])
        if((!awal[kunci]||typeof awal[kunci]!=='string')
            &&typeof q[kunci]==='string'&&q[kunci])
          awal[kunci]=q[kunci];
    }
    // v234 Nominal/snapshot/periode duplikat digabung dari
    // salinan paling aman, bukan salinan pertama: nominal
    // terhitung terbesar menang (menunggu Rp10.000 +
    // terhitung Rp150.000 tetap Rp150.000, terkumpul tidak
    // hantu), snapshot dari salinan terhitung/terbesar,
    // batas gift besar paling ketat, periode masuk paling
    // awal dan periode terhitung salinan terhitung.
    // Ekstra yang dikurangkan = total terhitung dikurangi
    // nominal yang dipertahankan.
    const nominalSalinanSah=q=>{
      const n=parseNominalKetat(q.amount);
      return n!==null&&n>=0?Math.min(100000000,n):0;};
    const periodeKiniMentah=parseNominalKetat(
      store.milestone?.periodId);
    const periodeKini=periodeKiniMentah!==null
      &&periodeKiniMentah>=1?periodeKiniMentah:1;
    for(const [id,salinanSemua] of semuaSalinan){
      if(salinanSemua.length<2) continue;
      const awal=pertama.get(id);
      const salinan=nominalTerhitung.get(id)||[];
      // v235 Salinan terhitung beda periode: periode yang
      // dipertahankan periode kini bila ada salinan terhitung
      // di sana, nominal/snapshot dari salinan periode itu
      // saja (bukan nominal terbesar periode lama yang jadi
      // terkumpul hantu periode kini). Ekstra dikurangkan
      // per periode salinannya di bawah.
      const periodeSalinan=q=>{
        if(periodeAsliSalinan.has(q))
          return periodeAsliSalinan.get(q);
        const n=parseNominalKetat(q.milestonePeriodId);
        return n!==null&&n>=0?n:null;};
      // v242 Salinan terhitung tanpa periode: periode
      // efektifnya sama aturan gift lama di bawah (periode
      // kini bila belum pernah Reset atau terbukti masuk
      // sesudah periode ini mulai, selain itu periode lama),
      // supaya ekstra duplikatnya ikut dikurangkan dari
      // terkumpul periode yang benar, bukan hantu.
      const periodeEfektif=q=>{
        const periode=periodeSalinan(q);
        if(periode!==null) return periode;
        const mulai=Number(store.milestone?.periodStartedAt);
        // v249 Waktu masuk dibaca dari potret asli salinan,
        // bukan objek pertama yang identitasnya sudah
        // ditimpa salinan kanonis: dulu salinan sebelum
        // Reset yang datang duluan terbaca masuk periode
        // kini, ekstra duplikatnya menggerus historis dan
        // hasil gabungan bergantung urutan salinan.
        const masuk=Number((salinanAsli.get(q)||q).createdAt);
        return periodeKini>1
            &&(!(mulai>0)||!Number.isFinite(masuk)
              ||masuk<mulai)
          ?0:periodeKini;
      };
      const periodeTerhitung=[...new Set(salinan
        .map(periodeEfektif))];
      const periodeDipakai=salinan.length
        ?(periodeTerhitung.includes(periodeKini)
          ?periodeKini
          :periodeTerhitung.length
            ?Math.min(...periodeTerhitung):null)
        :null;
      const sumberPeriode=periodeDipakai===null?salinan
        :salinan.filter(q=>periodeEfektif(q)===periodeDipakai);
      const sumber=sumberPeriode.length?sumberPeriode
        :salinan.length?salinan:salinanSemua;
      // v247 Salinan besar belum terhitung (ditahan/
      // menunggu) tidak boleh ditelan salinan kecil yang
      // terhitung: gift besarnya harus tetap diperiksa
      // streamer, identitas/privasi/linknya utuh.
      const nominalTerhitungDipakai=sumberPeriode.length
        ?Math.max(...sumberPeriode.map(q=>
          nominalSalinanSah(salinanAsli.get(q)||q))):0;
      const salinanBesarBelumTerhitung=salinanSemua.filter(q=>{
        const asli=salinanAsli.get(q)||q;
        return !nilaiBool(asli.milestoneCounted)
          &&(nominalSalinanSah(asli)>nominalTerhitungDipakai
            ||(nominalSalinanSah(asli)===nominalTerhitungDipakai
              &&keadaanAsliSalinan.get(q)?.status==='ditahan'
              &&!keadaanAsliSalinan.get(q)?.approved
              &&sumberPeriode.some(c=>
                keadaanAsliSalinan.get(c)?.approved)))
          &&keadaanAsliSalinan.get(q)?.status!=='dilaporkan';
      });
      const sumberKanonis=[...sumber,
        ...salinanBesarBelumTerhitung];
      if(salinan.length){
        awal.milestoneCounted=true;
        awal.milestonePeriodId=periodeDipakai;
        awal.milestoneCountedPeriodId=periodeDipakai;
      }
      // v245 Salinan kanonis dipilih deterministik dari
      // potret aslinya: nominal dipertahankan terbesar,
      // lalu kelengkapan identitas, lalu isi stabilnya.
      // Urutan salinan di antrean tidak menentukan siapa
      // pengirimnya, tabnya, linknya, atau anonimitasnya.
      const kunciStabil=v=>{
        if(!v||typeof v!=='object') return JSON.stringify(v);
        if(Array.isArray(v))
          return '['+v.map(kunciStabil).join(',')+']';
        return '{'+Object.keys(v).sort()
          .map(k=>JSON.stringify(k)+':'+kunciStabil(v[k]))
          .join(',')+'}';
      };
      const lengkapIdentitas=q=>['name','realName','email',
        'payerEmail','message','title','artist','mediaLink','manualLink']
        .filter(k=>typeof q[k]==='string'&&q[k]).length;
      const terbaik=[...sumberKanonis]
        .map(q=>salinanAsli.get(q)||q)
        .sort((a,b)=>nominalSalinanSah(b)-nominalSalinanSah(a)
          // Nominal sama: salinan ditahan belum disetujui
          // menang atas salinan kecil/sama yang terhitung,
          // gift besar tetap diperiksa streamer.
          ||((b.status==='ditahan'&&!nilaiBool(b.approved))
            -(a.status==='ditahan'&&!nilaiBool(a.approved)))
          // Nominal sama: privasi paling aman menang,
          // konflik identitas tidak membuka anonim/email.
          ||(nilaiBool(b.anonymous)-nilaiBool(a.anonymous))
          ||(nilaiBool(b.hideEmail)-nilaiBool(a.hideEmail))
          ||((a.manualLinkOnSnapshot===false)
            -(b.manualLinkOnSnapshot===false))
          ||lengkapIdentitas(b)-lengkapIdentitas(a)
          ||kunciStabil(a).localeCompare(kunciStabil(b)))[0];
      awal.amount=nominalSalinanSah(terbaik);
      const dipertahankanBesarBelumTerhitung=
        salinan.length>0&&!nilaiBool(terbaik.milestoneCounted)
        &&(awal.amount>nominalTerhitungDipakai
          ||terbaik.status==='ditahan');
      if(dipertahankanBesarBelumTerhitung){
        awal.milestoneCounted=false;
        awal.milestonePeriodId=null;
        awal.milestoneCountedPeriodId=null;
        awal.milestoneLewat=nilaiBool(terbaik.milestoneLewat);
        awal.milestoneEntryPeriodId=
          parseNominalKetat(terbaik.milestoneEntryPeriodId)
          ??periodeDipakai;
        awal.subathonAddedSeconds=
          Number(terbaik.subathonAddedSeconds)||0;
        awal.subathonPeriodId=terbaik.subathonPeriodId??null;
      }
      const totalTerbaik=parseNominalKetat(terbaik.total);
      awal.total=totalTerbaik!==null&&totalTerbaik>=awal.amount
        ?totalTerbaik:awal.amount;
      awal.tab=terbaik.tab; awal.queue=antreanTujuan(awal.tab);
      Object.assign(awal,normalkanSnapshotVideoGift(
        terbaik,awal.tab,awal.amount));
      // v242 Persetujuan tidak menular dari salinan kecil
      // ke nominal besar yang dipertahankan: gift besar
      // hasil gabungan hanya approved bila ada salinan
      // sebesar nominal itu yang memang disetujui. Salinan
      // Rp10.000 approved + Rp150.000 ditahan belum
      // disetujui tetap ditahan menunggu streamer, bukan
      // tampil memakai persetujuan salinan kecil.
      awal.approved=salinanSemua.some(q=>{
        const asli=keadaanAsliSalinan.get(q);
        return asli?.approved
          &&Math.min(100000000,Math.max(0,asli.amount))
            >=awal.amount
          &&asli.status!=='dilaporkan';
      });
      if(!awal.approved&&awal.status!=='dilaporkan'
          &&salinanSemua.some(q=>
            keadaanAsliSalinan.get(q)?.status==='ditahan'))
        awal.status='ditahan';
      // v244 Hasil gabungan duplikat dihitung ulang dari
      // keadaan asli semua salinan, bukan urutan datangnya:
      // salinan terhitung membuktikan gift ini memang
      // terhitung, jadi tanda lewat salinan belum terhitung
      // tidak tertinggal dan gift yang ditahan lalu
      // disetujui terhitung kembali. Periode masuk mengikuti
      // periode terhitungnya. Status akhir menang atas
      // menunggu/diputar urutan mana pun, jadi gift selesai
      // tidak diputar ulang hanya karena salinan menunggu
      // datang duluan. Dilaporkan tetap menang semua.
      const asliSemua=salinanSemua
        .map(q=>keadaanAsliSalinan.get(q));
      // Salinan lewat dari periode sebelum periode
      // terhitungnya tetap aman menang (gift masuk sebelum
      // Reset tidak terhitung ke periode baru); salinan
      // lewat seperiode dengan salinan terhitungnya kalah,
      // karena terhitungnya membuktikan gift itu sah.
      if(!dipertahankanBesarBelumTerhitung){
      awal.milestoneLewat=salinan.length
        ?asliSemua.some(a=>a?.milestoneLewat
          &&(a.milestoneEntryPeriodId===null
            ||a.milestoneEntryPeriodId===undefined
            ||a.milestoneEntryPeriodId<periodeDipakai))
        :asliSemua.some(a=>a?.milestoneLewat);
      }
      if(dipertahankanBesarBelumTerhitung){
        // Periode masuk/lewat salinan besar dipertahankan.
      }else if(salinan.length&&!awal.milestoneLewat)
        awal.milestoneEntryPeriodId=periodeDipakai;
      else{
        const masukAsli=asliSemua
          .map(a=>a?.milestoneEntryPeriodId)
          .filter(v=>v!==null&&v!==undefined&&v>=0);
        if(masukAsli.length)
          awal.milestoneEntryPeriodId=Math.min(...masukAsli);
      }
      // v266 Snapshot Subathon duplikat paling aman yang
      // menang, bukan paling longgar: salinan tidak layak
      // atau snapshot rusak mengalahkan salinan layak bila
      // belum ada yang terbukti menambah; aturan beda
      // dipilih paling ketat (periode tertua, maksimal
      // terkecil, menit terkecil, nominal terbesar).
      // Urutan salinan tidak menentukan hasil.
      {
        const mentahSemua=salinanSemua
          .map(q=>salinanAsli.get(q)||q);
        const kandidat=mentahSemua.map(q=>({
          q,snap:normalkanSnapshotSubathon(
            q.subathonSnapshot),
          rusak:q.subathonSnapshot!==undefined
            &&q.subathonSnapshot!==null
            &&!normalkanSnapshotSubathon(q.subathonSnapshot)}));
        const periodeSubKiniDup=parseNominalKetat(
          store.subathon?.periodId)??1;
        const tidakLayak=kandidat.some(x=>x.rusak
          ||nilaiBool(x.q.subathonLewat)
          ||(x.snap&&(!x.snap.eligible
            ||x.snap.periodId>periodeSubKiniDup)));
        // v269 Salinan kanonis ditahan tidak meminjam
        // snapshot longgar salinan lain, dan salinan lain
        // hanya bisa membatasi: snapshot gabungan paling
        // ketat per komponen (tidak layak menang, periode
        // tertua/depan, nominal terbesar, menit terkecil,
        // maksimal terkecil), bukan satu snapshot utuh
        // yang longgar di dimensi lain.
        const snapSemua=kandidat.map(x=>x.snap)
          .filter(Boolean);
        const snapKanonis=normalkanSnapshotSubathon(
          terbaik.subathonSnapshot);
        const kanonisDitahan=terbaik.status==='ditahan'
          &&!nilaiBool(terbaik.approved);
        const kanonisVeto=kanonisDitahan&&(!snapKanonis
          ||nilaiBool(terbaik.subathonLewat)
          ||snapKanonis.periodId>periodeSubKiniDup);
        const adaDepan=snapSemua.some(
          snap=>snap.periodId>periodeSubKiniDup);
        const maksKetat=snapSemua.length
          ?Math.min(...snapSemua.map(
            snap=>snap.maxAddedMinutes||Infinity))
          :Infinity;
        const terpilih=snapSemua.length||tidakLayak
            ||kanonisVeto
          ?{eligible:snapSemua.length>0&&!tidakLayak
              &&!kanonisVeto,
            periodId:snapSemua.length
              ?(adaDepan
                ?Math.max(...snapSemua.map(
                  snap=>snap.periodId))
                :Math.min(...snapSemua.map(
                  snap=>snap.periodId)))
              :Math.max(...mentahSemua.map(q=>
                parseNominalKetat(q.subathonPeriodId)
                ??periodeSubKiniDup)),
            ruleAmount:snapSemua.length
              ?Math.max(...snapSemua.map(
                snap=>snap.ruleAmount))
              :DEFAULTS.subathonRuleAmount,
            ruleMinutes:snapSemua.length
              ?Math.min(...snapSemua.map(
                snap=>snap.ruleMinutes))
              :DEFAULTS.subathonRuleMinutes,
            maxAddedMinutes:maksKetat===Infinity
              ?0:maksKetat}
          :null;
        // v269 Kontribusi periode kini yang dipertahankan
        // adalah terbesar dari salinan, dibatasi hak
        // snapshot paling ketat untuk nominal hasil
        // gabungan: urutan salinan tidak menentukan
        // jatah maksimal, dan kontribusi longgar salinan
        // kecil tidak tertinggal utuh.
        const kontribusiKini=Math.max(0,...mentahSemua
          .filter(q=>kontribusiSubathonPeriodeKini(
            q,periodeSubKiniDup)
            ||buktiKontribusiSubathon(q,periodeSubKiniDup))
          .map(q=>Math.max(0,
            parseNominalKetat(q.subathonAddedSeconds)||0)));
        let hakSub=0;
        if(terpilih
            &&terpilih.periodId===periodeSubKiniDup){
          hakSub=Math.round(awal.amount
            /terpilih.ruleAmount*terpilih.ruleMinutes*60);
          if(terpilih.maxAddedMinutes>0)
            hakSub=Math.min(hakSub,
              terpilih.maxAddedMinutes*60);
        }
        // v270 Legacy tanpa snapshot yang terbukti sudah
        // menambah tidak dihapus: haknya tidak diketahui,
        // kontribusi terbukti dipertahankan apa adanya.
        awal.subathonAddedSeconds=terpilih
          ?Math.min(kontribusiKini,Math.max(0,hakSub))
          :kontribusiKini;
        awal.subathonPeriodId=awal.subathonAddedSeconds>0
          ?periodeSubKiniDup
          :(terpilih?terpilih.periodId:null);
        if(terpilih){
          awal.subathonSnapshot=structuredClone(terpilih);
          if(awal.subathonSnapshot.periodId
              >periodeSubKiniDup)
            awal.subathonSnapshot.eligible=false;
          if(!(Number(awal.subathonAddedSeconds)>0))
            awal.subathonPeriodId=terpilih.periodId;
        }else delete awal.subathonSnapshot;
      }
      awal.subathonLewat=Number(awal.subathonAddedSeconds)>0
        ?false:awal.subathonSnapshot
          ?!awal.subathonSnapshot.eligible
          :asliSemua.some(a=>a?.subathonLewat);
      if(asliSemua.some(a=>a?.status==='dilaporkan'))
        awal.status='dilaporkan';
      else if(dipertahankanBesarBelumTerhitung)
        awal.status=keadaanAsliSalinan.get(
          salinanSemua.find(q=>(salinanAsli.get(q)||q)===terbaik))
          ?.status||terbaik.status||'ditahan';
      else if(awal.approved
          ||!asliSemua.some(a=>a?.status==='ditahan')){
        const statusAkhir=['selesai','dilewati','dihentikan',
          'gagal'].find(st=>asliSemua.some(a=>a?.status===st));
        if(statusAkhir) awal.status=statusAkhir;
        else if(asliSemua.some(a=>a?.status==='diputar'))
          awal.status='diputar';
        else if(asliSemua.some(a=>a?.status==='menunggu'))
          awal.status='menunggu';
      }
      // v244 Batas snapshot dari keadaan asli salinan:
      // objek pertama sudah ditimpa snapshot salinan
      // terbaik di atas, membacanya lagi membuat batas
      // hasil gabungan bergantung urutan salinan.
      const batasSalinan=asliSemua
        .map(a=>batasGiftBesarSah(a?.autoplayLimitSnapshot))
        .filter(v=>v!==null);
      if(batasSalinan.length)
        awal.autoplayLimitSnapshot=Math.min(...batasSalinan);
      if(terbaik.ttsSettings) awal.ttsSettings=terbaik.ttsSettings;
      if(typeof terbaik.ttsEligible==='boolean')
        awal.ttsEligible=terbaik.ttsEligible;
      if(typeof terbaik.manualLinkOnSnapshot==='boolean')
        awal.manualLinkOnSnapshot=terbaik.manualLinkOnSnapshot;
      if(normalkanDurasiPesan(terbaik.textDurationSeconds,null)
          !==null)
        awal.textDurationSeconds=terbaik.textDurationSeconds;
      // v245 Identitas utuh dari salinan kanonis: kolom
      // yang tidak ada di salinan itu dihapus, tidak
      // ditinggal dari salinan lain (link Bob tidak lagi
      // tampil atas nama Alice, anonim tidak berganti
      // mengikuti urutan salinan).
      for(const kunci of ['name','realName','email','payerEmail',
          'milestoneSnapshotEligible','message',
          'title','artist','mediaLink','manualLink',
          'anonymous','hideEmail','createdAt','queueOrderAt',
          'heldLimit','heldAt','linkId','consent',
          'manualLinkOnSnapshot','ttsSettings','ttsEligible',
          'textDurationSeconds','startedAt','finishedAt',
          'approvedAt','videoSettings','durationSeconds']){
        if(Object.prototype.hasOwnProperty.call(terbaik,kunci)){
          try{ awal[kunci]=structuredClone(terbaik[kunci]); }
          catch(e){ awal[kunci]=terbaik[kunci]; }
        }else delete awal[kunci];
      }
      // v247 Privasi paling aman menang dari salinan mana
      // pun: anonim/email tersembunyi/Link khusus mati
      // tidak dibuka oleh salinan kanonis yang lebih besar.
      const salinanMentah=salinanSemua
        .map(q=>salinanAsli.get(q)||q);
      if(salinanMentah.some(q=>nilaiBool(q.anonymous))){
        if(!awal.realName) awal.realName=awal.name;
        awal.anonymous=true; awal.name='Anonim';
      }
      if(salinanMentah.some(q=>nilaiBool(q.hideEmail)))
        awal.hideEmail=true;
      // v255 Snapshot mati salinan mana pun menang bila
      // belum ada salinan terhitung yang membuktikan sah;
      // payerEmail mengikuti salinan kanonis di atas,
      // report tidak memblokir orang lain bergantung urutan.
      if(!salinan.length&&salinanMentah.some(q=>
          q.milestoneSnapshotEligible===false)){
        awal.milestoneSnapshotEligible=false;
        awal.milestoneLewat=true;
      }
      if(salinanMentah.some(q=>
          q.manualLinkOnSnapshot===false))
        awal.manualLinkOnSnapshot=false;
      // v247 Kontribusi Subathon ekstra duplikat ditarik
      // sekali: salinan kecil yang sudah menambah waktu
      // tidak dobel saat gift besar disetujui belakangan.
      {
        const periodeSubKini=Math.min(
          Number.MAX_SAFE_INTEGER,Math.max(1,
            parseNominalKetat(store.subathon?.periodId)??1));
        const kontribusi=salinanMentah
          .filter(q=>kontribusiSubathonPeriodeKini(
            q,periodeSubKini)
            ||buktiKontribusiSubathon(q,periodeSubKini))
          .reduce((a,q)=>a+Math.max(0,
            Number(q.subathonAddedSeconds)||0),0);
        // v270 Ekstra hanya ditarik sebesar bukti di store:
        // duplikat identik yang hanya sekali menambah sisa
        // tidak menggerus sisa sah; salinan yang benar-benar
        // dobel menambah tetap ditarik.
        const buktiStore=Math.max(0,Math.max(
          parseNominalKetat(store.subathon?.addedSeconds)||0,
          (parseNominalKetat(
            store.subathon?.remainingSeconds)||0)
          -(parseNominalKetat(store.subathon?.periodStartSeconds
            ??store.subathon?.startSeconds)||3600)
          -(parseNominalKetat(
            store.subathon?.manualAddedSeconds)||0))
          -Math.max(0,Number(awal.subathonAddedSeconds)||0));
        const ekstraSub=Math.min(buktiStore,Math.max(0,
          kontribusi
          -Math.max(0,Number(awal.subathonAddedSeconds)||0)));
        if(ekstraSub>0)
          store._subathonDuplikatEkstra=
            (store._subathonDuplikatEkstra||0)+ekstraSub;
      }
      if(salinan.length<2
          &&!dipertahankanBesarBelumTerhitung) continue;
      store._duplikatGiftDihapus=
        store._duplikatGiftDihapus.filter(q=>q.id!==id);
      // Ekstra per periode: total salinan periode itu
      // dikurangi nominal yang dipertahankan bila periode
      // itu yang dipakai. Periode lama tidak menggerus
      // terkumpul kini; periode kini/depan dikurangkan
      // oleh pembersihan terkumpul di bawah.
      const perPeriode=new Map();
      for(const q of salinan){
        const periode=periodeEfektif(q);
        const grup=perPeriode.get(periode)||[];
        grup.push(q); perPeriode.set(periode,grup);
      }
      for(const [periode,grup] of perPeriode){
        const dipertahankan=periode===periodeDipakai
          &&!dipertahankanBesarBelumTerhitung?1:0;
        // v245 Ekstra dibaca dari nominal asli salinan,
        // bukan objek pertama yang sudah ditimpa nominal
        // salinan terbaik: dulu urutan menunggu dulu
        // menghapus terkumpul sah lain sampai Rp0.
        const ekstra=grup.reduce(
          (a,q)=>a+nominalSalinanSah(salinanAsli.get(q)||q),0)
          -(dipertahankan?awal.amount:0);
        for(let i=0;i<grup.length-dipertahankan;i++)
          store._duplikatGiftDihapus.push({id,
            milestoneCounted:true,
            milestonePeriodId:periode,
            amount:i===0?Math.max(0,ekstra):0});
      }
    }
    // v237 Gabungan duplikat harus idempoten dalam satu
    // muat: nominal terbesar yang dipertahankan bisa
    // melewati batas gift besar walau status/approved
    // datang dari salinan kecil yang selesai. Gift besar
    // belum disetujui hasil gabungan langsung ditahan di
    // muat yang sama (terhitungnya ditarik pembersihan
    // Milestone di bawah), bukan tampak selesai+terhitung
    // lalu berbalik ditahan pada muat berikutnya. Panel
    // terkumpul/persen/kekurangan jadi satu hitungan.
    for(const q of hasil){
      if(q.status!=='dilaporkan'
          &&giftBelumDisetujui(store,q))
        q.status='ditahan';
    }
    store.queue=hasil;
  }
  // v257 Referensi bukti satu bentuk huruf besar: data
  // lama huruf kecil tetap dikenali sudah dipakai,
  // tidak lolos lagi jadi kode kedua.
  store.usedRefs=[...new Set(
    (Array.isArray(store.usedRefs)?store.usedRefs:[])
      .filter(r=>typeof r==='string'&&r.trim())
      .map(r=>r.trim().toUpperCase()))];
  if(store.songNotice===undefined) store.songNotice=null;
  if(!Array.isArray(store.songNoticeQueue)) store.songNoticeQueue=[];
  if(store.overlayTest===undefined) store.overlayTest=null;
  if(store.heldExample===undefined) store.heldExample=null;
  if(store.overlayTestStatus===undefined) store.overlayTestStatus=null;
  if(store.heldExampleStatus===undefined) store.heldExampleStatus=null;
  const isiBawaan=(obj,bawaan)=>{ for(const [k,v] of Object.entries(bawaan)) if(obj[k]===undefined) obj[k]=structuredClone(v); return obj; };
  store.control=isiBawaan(objek(store.control),STATE_TEMPLATE.control);
  store.control.song=isiBawaan(objek(store.control.song),STATE_TEMPLATE.control.song);
  for(const wadah of [store.control,store.control.song])
    for(const kunci of ['currentId','preparedForId','ttsReplayId'])
      if(typeof wadah[kunci]==='number')
        wadah[kunci]=String(wadah[kunci]);
  if(store.songNotice&&typeof store.songNotice.itemId==='number')
    store.songNotice.itemId=String(store.songNotice.itemId);
  for(const n of store.songNoticeQueue)
    if(n&&typeof n.itemId==='number') n.itemId=String(n.itemId);
  if(!Array.isArray(store.control.videoHistory)) store.control.videoHistory=[];
  if(!Array.isArray(store.control.song.history)) store.control.song.history=[];
  // v145 Data lama satu batas bersama disalin ke batas utama
  // dan lagu, jadi perilaku streamer tidak berubah diam-diam.
  if(store.settings&&store.settings.mainQueueMode===undefined
      &&store.settings.queueMode){
    for(const prefix of ['main','song']){
      store.settings[prefix+'QueueMode']=store.settings.queueMode;
      store.settings[prefix+'QueueMaxCount']=store.settings.queueMaxCount;
      store.settings[prefix+'QueueMaxWaitMinutes']=store.settings.queueMaxWaitMinutes;
    }
  }
  const jenisSuaraLama=['wanita','pria'].includes(store.settings?.ttsVoice)
    ?store.settings.ttsVoice:'';
  const jenisDariSuaraLama=store.settings?.ttsVoiceGender===undefined
    ?jenisSuaraDariNama(store.settings?.ttsVoice):'';
  store.settings=isiBawaan(objek(store.settings),STATE_TEMPLATE.settings);
  // v157 Jenis suara dan bahasa suara dua kolom sendiri.
  // Nilai Wanita/Pria lama di tts_voice dipindah, bukan
  // dibuang; suara spesifik lama yang namanya jelas juga
  // menentukan jenisnya supaya pilihan streamer tidak berubah.
  if(jenisSuaraLama||jenisDariSuaraLama)
    store.settings.ttsVoiceGender=jenisSuaraLama||jenisDariSuaraLama;
  store.settings.ttsVoiceGender=
    normalkanJenisSuara(store.settings.ttsVoiceGender);
  store.settings.ttsVoice=normalkanPilihanSuara(store.settings.ttsVoice);
  delete store.settings.ttsLanguage;
  // v171 Data lama/server dirapikan saat dimuat: katalog
  // dobel/tak urut/di bawah minimal, kata tambahan dobel/
  // bawaan/lebih 100, minimal/volume/kecepatan di luar
  // rentang, dan ttsOn bukan boolean tidak lagi tampil apa
  // adanya atau mengganjal Simpan perubahan lain.
  {
    const set=store.settings;
    const nominalSah=(v,min,bawaan)=>{
      const n=parseNominalKetat(v);
      if(n===null||n<min||n>MAKS_NOMINAL_PESAN||n%500!==0) return bawaan;
      return n;
    };
    set.minText=nominalSah(set.minText,1000,DEFAULTS.minText);
    set.minTts=nominalSah(set.minTts,2000,
      Math.max(2000,set.minText));
    if(set.minTts<set.minText) set.minTts=set.minText;
    set.textDurationSeconds=normalkanDurasiPesan(
      set.textDurationSeconds);
    const rapikanKatalog=(daftar,min,bawaan)=>{
      const bersih=[...new Set((Array.isArray(daftar)?daftar:[])
        .map(v=>parseNominalKetat(v))
        .filter(n=>n!==null&&n>=min&&n<=MAKS_NOMINAL_PESAN&&n%500===0))]
        .sort((a,b)=>a-b).slice(0,8);
      return bersih.length?bersih:[...bawaan]
        .filter(n=>n>=min).slice(0,8);
    };
    set.textCatalog=rapikanKatalog(set.textCatalog,set.minText,
      DEFAULTS.textCatalog);
    if(!set.textCatalog.length) set.textCatalog=[set.minText];
    set.catalog=rapikanKatalog(set.catalog,500,DEFAULTS.catalog);
    // v174 Data lama/server Video dirapikan dengan aturan
    // yang sama seperti Simpan: string 'false' tidak tampil
    // menyala, harga/durasi/volume di luar rentang tidak
    // menembus batas, katalog tidak di bawah minimal.
    const boolSet=nilaiBool;
    set.videoOn=boolSet(set.videoOn);
    set.videoYoutube=set.videoYoutube===undefined||set.videoYoutube===null
      ?true:boolSet(set.videoYoutube);
    set.videoTiktok=set.videoTiktok===undefined||set.videoTiktok===null
      ?true:boolSet(set.videoTiktok);
    if(set.videoOn&&!set.videoYoutube&&!set.videoTiktok)
      set.videoYoutube=true;
    const harga=parseNominalKetat(set.pricePerSecond);
    set.pricePerSecond=harga!==null&&harga>=100&&harga<=10000
      &&harga%50===0?harga:DEFAULTS.pricePerSecond;
    set.minMedia=nominalSah(set.minMedia,2000,DEFAULTS.minMedia);
    // v232 Data lama dalam detik dipertahankan apa adanya
    // (30 tetap 30, 90 tetap 90), hanya dirapikan ke rentang
    // 1 detik–15 menit; data kosong/rusak kembali bawaan.
    set.maxDuration=normalkanDurasiMaksMedia(set.maxDuration);
    set.catalog=rapikanKatalog(set.catalog,set.minMedia,
      DEFAULTS.catalog);
    if(!set.catalog.length) set.catalog=[set.minMedia];
    const volumeVideo=set.videoVolume===null||set.videoVolume===undefined
      ||set.videoVolume==='' ? NaN : Number(set.videoVolume);
    set.videoVolume=Number.isFinite(volumeVideo)
      ?Math.min(100,Math.max(0,Math.round(volumeVideo/5)*5))
      :DEFAULTS.videoVolume;
    set.ttsBeforeVideo=set.ttsBeforeVideo!==false
      &&set.ttsBeforeVideo!=='false';
    set.songOn=boolSet(set.songOn);
    set.milestoneOn=boolSet(set.milestoneOn);
    // v224 Batas gift besar rusak/kegedean kembali bawaan;
    // gift besar belum diperiksa tidak tampil/terhitung
    // tanpa persetujuan hanya karena data batas rusak.
    set.autoplayLimit=batasGiftBesarSah(set.autoplayLimit)
      ??DEFAULTS.autoplayLimit;
    // v190 Data lama belum punya toggle link khusus: bawaan
    // menyala. String 'false' dari server tetap dibaca mati.
    set.textManualLinkOn=set.textManualLinkOn===undefined||set.textManualLinkOn===null
      ?true:boolSet(set.textManualLinkOn);
    set.videoManualLinkOn=set.videoManualLinkOn===undefined||set.videoManualLinkOn===null
      ?true:boolSet(set.videoManualLinkOn);
    set.songManualLinkOn=set.songManualLinkOn===undefined||set.songManualLinkOn===null
      ?true:boolSet(set.songManualLinkOn);
    // v198 Data lama Lagu dirapikan seperti Pesan/Video: null
    // kembali bawaan menyala, maksimal di luar 1-10 dibatasi.
    set.songStay=set.songStay===undefined||set.songStay===null
      ?DEFAULTS.songStay:boolSet(set.songStay);
    set.songListOn=set.songListOn===undefined||set.songListOn===null
      ?DEFAULTS.songListOn:boolSet(set.songListOn);
    set.songListMax=normalkanSongListMax(set.songListMax);
    // v203 Aksen lama tidak sah kembali oranye bawaan,
    // bar progress tidak transparan/hitam tak terlihat.
    set.alertAccent=aksenTampilan(set);
    Object.assign(set,normalkanEnumTampilan(set));
    set.ttsOn=nilaiBool(set.ttsOn);
    const rate=Number(set.ttsRate);
    set.ttsRate=Math.round(Math.min(1.3,Math.max(0.7,
      Number.isFinite(rate)?rate:1))*10)/10;
    const volume=Number(set.ttsVolume);
    set.ttsVolume=Math.min(100,Math.max(0,Math.round(
      Number.isFinite(volume)?volume:100)));
    // v243 Nama panggilan lama ber-emoji tampil utuh di
    // kolomnya dan ditandai tidak sah, tidak dikosongkan
    // atau dipotong diam-diam. Bacaan TTS tetap memakai
    // cadangan aman sampai streamer memperbaikinya.
    set.ttsNickname=String(set.ttsNickname||'')
      .replace(/\s+/g,' ').trim();
    // v246 Nama panggilan lama lebih 30 huruf juga tampil
    // utuh ditandai tidak sah, tidak dipotong diam-diam.
    if(set.ttsNickname&&!adaEmoji(set.ttsNickname)
        &&!namaBisaDibacakan(set.ttsNickname))
      set.ttsNickname='';
    const kataAsli=(Array.isArray(store.bannedWords)
      ?store.bannedWords:[]).map(w=>String(w||'').trim())
      .filter(Boolean);
    const kataEmojiLama=[...new Set(kataAsli.filter(adaEmoji))];
    const kataMentah=kataAsli.filter(w=>!adaEmoji(w))
      .map(w=>w.replace(/[^\p{L}\p{N}\s'’-]/gu,' ')
        .replace(/\s+/g,' ').trim()).filter(Boolean);
    // v173 Bersihkan dobel/tidak sah dulu, baru batasi 100,
    // supaya kata sah sesudah 100 dobel tidak ikut hilang.
    // v243 Kata lama ber-emoji dipertahankan utuh sesudah
    // kata sah supaya kolomnya bisa ditandai tidak sah.
    store.bannedWords=[...kataTambahanSahSebagian(kataMentah).words,
      ...kataEmojiLama];
    if(set.ttsNickname&&!adaEmoji(set.ttsNickname)
        &&findBannedInWords(
        [...DEFAULT_BANNED,...store.bannedWords],set.ttsNickname))
      set.ttsNickname='';
  }
  store.milestone=isiBawaan(objek(store.milestone),STATE_TEMPLATE.milestone);
  // v222 Data Milestone lama/rusak dirapikan satu sumber:
  // target string titik ribuan terbaca, target tidak sah
  // tidak dipakai overlay, terkumpul string/negatif tidak
  // jadi NaN atau gabungan string saat gift berikutnya.
  {
    const m=store.milestone;
    m.title=judulMilestoneBersih(m.title);
    const targetMentah=m.target;
    const target=targetMentah===null||targetMentah===undefined
        ||String(targetMentah).trim()===''
      ?null:parseNominalKetat(targetMentah);
    m.target=target!==null&&target>=1000
      &&target<=MAKS_TARGET_MILESTONE&&target%500===0
      ?target:null;
    const periodeAwal=parseNominalKetat(m.periodId);
    m.periodId=periodeAwal!==null&&periodeAwal>=1
      ?Math.min(Number.MAX_SAFE_INTEGER,periodeAwal):1;
    m.periodStartedAt=Number.isFinite(Number(m.periodStartedAt))
      &&Number(m.periodStartedAt)>0?Number(m.periodStartedAt):null;
    // v223 Satu sumber kebenaran terkumpul/giftCount:
    // nominal gift rusak dirapikan dulu, gift lama tanpa
    // periode hanya milik periode kini bila masuk sesudah
    // periode ini mulai (gift sebelum Reset tidak hidup
    // lagi), gift ditahan/dilaporkan yang terlanjur
    // terhitung ditarik kembali, dan angka kegedean
    // diturunkan ke batas waras.
    const MAKS_TERKUMPUL=999999999999, MAKS_GIFT=10000000;
    const giftPeriodeDepan=[];
    for(const q of store.queue){
      // v228 Email bukan teks dirapikan sejak muat: laporan
      // gift besar tidak crash di tengah sesudah status
      // berubah tapi sebelum blokir/simpan selesai.
      q.email=typeof q.email==='string'
        ?q.email.trim().toLowerCase():'';
      const nominal=parseNominalKetat(q.amount);
      q.amount=nominal!==null&&nominal>=0
        ?Math.min(100000000,nominal):0;
      // v224 Flag/periode string dirapikan satu aturan:
      // 'false' tidak terbaca benar, periode '1' sama
      // dengan periode 1, jadi tidak dobel hitung.
      q.approved=nilaiBool(q.approved);
      q.milestoneCounted=nilaiBool(q.milestoneCounted);
      // v255 Snapshot bukti cocok sumber kebenaran antrean:
      // snapshot aktif tidak jadi lewat hanya karena
      // dimatikan sebelum redeem; snapshot mati tetap lewat
      // walau penanda lewatnya hilang/rusak.
      q.milestoneLewat=typeof q.milestoneSnapshotEligible==='boolean'
        ?!q.milestoneSnapshotEligible
        :nilaiBool(q.milestoneLewat);
      // v266 Snapshot rusak ditandai lewat sejak muat,
      // tidak hilang jadi "tanpa snapshot" lalu diisi
      // snapshot segar layak dari keadaan kini.
      const snapSubMentah=q.subathonSnapshot;
      q.subathonSnapshot=normalkanSnapshotSubathon(
        q.subathonSnapshot);
      q.subathonLewat=q.subathonSnapshot
        ?!q.subathonSnapshot.eligible
        :snapSubMentah!==undefined&&snapSubMentah!==null
          &&!(parseNominalKetat(q.subathonAddedSeconds)>0)
        ?true:nilaiBool(q.subathonLewat);
      const tambahSub=parseNominalKetat(q.subathonAddedSeconds);
      q.subathonAddedSeconds=tambahSub!==null&&tambahSub>=0
        ?Math.min(1000000000,tambahSub):0;
      const periodeGift=parseNominalKetat(q.milestonePeriodId);
      q.milestonePeriodId=periodeGift!==null&&periodeGift>=0
        ?Math.min(Number.MAX_SAFE_INTEGER,periodeGift):null;
      // v257 Penanda sumber terhitung terpisah dari flag:
      // flag yang hilang/rusak tidak membuat terkumpul
      // dobel, karena penanda ini membuktikan nominalnya
      // sudah masuk terkumpul periode itu. Data lama yang
      // flagnya masih ada diisi dari periode terhitungnya.
      const periodeSumber=parseNominalKetat(
        q.milestoneCountedPeriodId);
      q.milestoneCountedPeriodId=periodeSumber!==null
          &&periodeSumber>=0
        ?Math.min(Number.MAX_SAFE_INTEGER,periodeSumber)
        :(q.milestoneCounted?q.milestonePeriodId:null);
      // v225 Periode masuk gift ditahan disimpan sendiri,
      // terpisah dari periode terhitung: gift yang masuk
      // sebelum Reset tidak terhitung ke periode baru
      // sesudah disetujui.
      const periodeMasuk=parseNominalKetat(
        q.milestoneEntryPeriodId);
      q.milestoneEntryPeriodId=periodeMasuk!==null
          &&periodeMasuk>=0
        ?Math.min(Number.MAX_SAFE_INTEGER,periodeMasuk):null;
      const periodeSub=parseNominalKetat(q.subathonPeriodId);
      q.subathonPeriodId=periodeSub!==null&&periodeSub>=0
        ?Math.min(Number.MAX_SAFE_INTEGER,periodeSub):null;
      // v228 Periode masa depan tidak boleh menjadi sah
      // hanya karena Reset mengejar nomornya: periode
      // terhitung/masuk/subathon di depan periode kini
      // diturunkan ke periode lama (0), hitungannya yang
      // terlanjur masuk ditarik di bawah.
      if(q.milestonePeriodId!==null
          &&q.milestonePeriodId>m.periodId){
        if(q.milestoneCounted) giftPeriodeDepan.push(q);
        q.milestoneCounted=false; q.milestonePeriodId=0;
        q.milestoneCountedPeriodId=null;
      }
      if(q.milestoneEntryPeriodId!==null
          &&q.milestoneEntryPeriodId>m.periodId)
        q.milestoneEntryPeriodId=0;
      const periodeSubKini=parseNominalKetat(
        store.subathon?.periodId);
      if(q.subathonPeriodId!==null&&periodeSubKini!==null
          &&periodeSubKini>=1
          &&q.subathonPeriodId>periodeSubKini){
        q.subathonPeriodId=0; q.subathonLewat=true;
      }
      const batasSnapshot=batasGiftBesarSah(
        q.autoplayLimitSnapshot);
      if(batasSnapshot!==null)
        q.autoplayLimitSnapshot=batasSnapshot;
      else delete q.autoplayLimitSnapshot;
      const batasDitahan=batasGiftBesarSah(q.heldLimit);
      q.heldLimit=batasDitahan;
      if(q.milestoneCounted&&q.milestonePeriodId===null){
        const masuk=Number(q.createdAt);
        // v224/v225 Gift lama tanpa periode sesudah Reset
        // tidak hidup sebagai periode baru, termasuk bila
        // periodStartedAt rusak/hilang: periode >1 berarti
        // Reset pernah terjadi, jadi tanpa bukti masuk
        // sesudah periode ini mulai gift itu periode lama.
        q.milestonePeriodId=m.periodId>1
            &&(!m.periodStartedAt||!Number.isFinite(masuk)
              ||masuk<m.periodStartedAt)
          ?0:m.periodId;
      }
      // v225 Gift ditahan lama tanpa periode masuk: buktikan
      // dari waktu masuknya. Tanpa bukti sesudah Reset,
      // dianggap periode lama dan tidak terhitung belakangan.
      if(q.status==='ditahan'
          &&q.milestoneEntryPeriodId===null){
        const masuk=Number(q.createdAt);
        q.milestoneEntryPeriodId=m.periodId>1
            &&(!m.periodStartedAt||!Number.isFinite(masuk)
              ||masuk<m.periodStartedAt)
          ?0:m.periodId;
      }
    }
    const terkumpulMentah=parseNominalKetat(m.collected);
    const jumlahMentah=parseNominalKetat(m.giftCount);
    let terkumpul=terkumpulMentah!==null&&terkumpulMentah>=0
      ?Math.min(MAKS_TERKUMPUL,terkumpulMentah):null;
    let jumlahGift=jumlahMentah!==null&&jumlahMentah>=0
      ?Math.min(MAKS_GIFT,jumlahMentah):null;
    // Gift Rp0 tidak pernah terhitung sah (applyGiftEffects
    // hanya nominal positif): tandanya dilepas supaya tidak
    // jadi gift terakhir/hitungan hantu.
    for(const q of store.queue)
      if(q.milestoneCounted&&!(q.amount>0)){
        q.milestoneCounted=false; q.milestonePeriodId=null;
        q.milestoneCountedPeriodId=null;
      }
    // v255 Gift snapshot mati yang terlanjur terhitung
    // ditarik dari periode kini, tidak hidup dari flag lama.
    for(const q of store.queue){
      if(q.milestoneSnapshotEligible===false
          &&q.milestoneCounted){
        if(q.milestonePeriodId===m.periodId){
          if(terkumpul!==null)
            terkumpul=Math.max(0,terkumpul-q.amount);
          if(jumlahGift!==null)
            jumlahGift=Math.max(0,jumlahGift-1);
        }
        q.milestoneCounted=false; q.milestonePeriodId=null;
        q.milestoneCountedPeriodId=null;
        q.milestoneLewat=true;
      }
    }
    // v247 Gift layak periode kini yang flag terhitungnya
    // hilang dari data rusak direkonsiliasi: masuk saat
    // aktif (tidak lewat, periode masuk kini), sudah
    // boleh tampil (bukan ditahan/dilaporkan), nominal
    // positif. Terkumpul tidak lagi Rp0 bohong.
    // v249 Penandaan terhitung wajib menambah terkumpul
    // dan hitungan gift saat itu juga: gift besar yang
    // baru disetujui melewati jalur ini (applyGiftEffects
    // memanggil ensureState), dan dulu tambahannya hilang
    // bila terkumpul punya kelebihan historis di atas
    // jumlah antrean (Rp500.000 + Rp150.000 tetap
    // Rp500.000). Muat ulang tidak dobel karena flagnya
    // sudah terhitung.
    for(const q of store.queue){
      if(!q.milestoneCounted&&q.amount>0&&!q.milestoneLewat
          &&q.milestoneEntryPeriodId===m.periodId
          &&!['ditahan','dilaporkan'].includes(q.status)
          &&!giftBelumDisetujui(store,q)){
        // v257 Sudah pernah masuk terkumpul periode ini
        // (penanda sumber/periode terhitung masih ada,
        // hanya flagnya hilang): flag dipulihkan tanpa
        // menambah lagi. Gift yang baru disetujui di atas
        // kelebihan historis tidak punya penanda, jadi
        // tetap menambah utuh.
        const sudahMasukTerkumpul=
          q.milestoneCountedPeriodId===m.periodId
          ||q.milestonePeriodId===m.periodId;
        q.milestoneCounted=true;
        q.milestonePeriodId=m.periodId;
        q.milestoneCountedPeriodId=m.periodId;
        if(!sudahMasukTerkumpul){
          if(terkumpul!==null)
            terkumpul=Math.min(MAKS_TERKUMPUL,terkumpul+q.amount);
          if(jumlahGift!==null)
            jumlahGift=Math.min(MAKS_GIFT,jumlahGift+1);
        }
      }
    }
    const giftTerhitung=store.queue.filter(q=>q.milestoneCounted
      &&q.milestonePeriodId===m.periodId&&q.amount>0
      &&!['ditahan','dilaporkan'].includes(q.status));
    const jumlahDariAntrean=Math.min(MAKS_TERKUMPUL,
      giftTerhitung.reduce((s,q)=>s+q.amount,0));
    // v224 Terkumpul rusak dihitung dari gift terhitung yang
    // sah saja; gift ditahan/dilaporkan tidak dikurangi lagi
    // sesudahnya (dulu terkumpul sah ikut hilang dobel).
    const terkumpulDariAntrean=terkumpul===null;
    const jumlahDariAntreanSaja=jumlahGift===null;
    if(terkumpulDariAntrean) terkumpul=jumlahDariAntrean;
    if(jumlahDariAntreanSaja) jumlahGift=giftTerhitung.length;
    for(const q of store.queue){
      if(q.milestoneCounted
          &&['ditahan','dilaporkan'].includes(q.status)){
        if(q.milestonePeriodId===m.periodId){
          if(!terkumpulDariAntrean)
            terkumpul=Math.max(0,terkumpul-q.amount);
          if(!jumlahDariAntreanSaja)
            jumlahGift=Math.max(0,jumlahGift-1);
        }
        q.milestoneCounted=false; q.milestonePeriodId=null;
        q.milestoneCountedPeriodId=null;
      }
    }
    // v227 Salinan duplikat yang terlanjur terhitung di
    // periode ini dikurangkan sekali: antrean sudah satu
    // entri, terkumpul/giftCount tidak boleh tetap dobel.
    for(const q of store._duplikatGiftDihapus||[]){
      const periodeDup=parseNominalKetat(q.milestonePeriodId);
      const nominalDup=parseNominalKetat(q.amount);
      if(nilaiBool(q.milestoneCounted)
          &&(periodeDup===m.periodId
            ||(periodeDup!==null&&periodeDup>m.periodId))){
        if(!terkumpulDariAntrean)
          terkumpul=Math.max(0,terkumpul
            -(nominalDup!==null&&nominalDup>=0
              ?Math.min(100000000,nominalDup):0));
        if(!jumlahDariAntreanSaja)
          jumlahGift=Math.max(0,jumlahGift-1);
      }
    }
    delete store._duplikatGiftDihapus;
    for(const q of giftPeriodeDepan){
      if(!terkumpulDariAntrean)
        terkumpul=Math.max(0,terkumpul-q.amount);
      if(!jumlahDariAntreanSaja)
        jumlahGift=Math.max(0,jumlahGift-1);
    }
    // v224 Satu sumber: terkumpul tidak lebih kecil dari
    // jumlah gift terhitung periode ini yang masih tercatat.
    m.collected=Math.max(terkumpul,jumlahDariAntrean);
    m.giftCount=Math.max(jumlahGift,
      Math.min(MAKS_GIFT,giftTerhitung.length));
    // v245 Terkumpul, hitungan gift, dan gift terakhir
    // tidak boleh saling bertentangan di tampilan Kontrol:
    // terkumpul di atas Rp0 berarti minimal satu gift
    // masuk (bukan "Belum ada gift masuk"), terkumpul Rp0
    // tidak menyisakan hitungan/gift terakhir hantu.
    // Kelebihan historis (antreannya sudah dibersihkan)
    // direkonsiliasi sebagai pasangan nominal+hitungan:
    // hitungan tidak mustahil untuk nominalnya (minimal
    // gift Rp1.000, maksimal satu gift Rp100.000.000).
    const kelebihanTerkumpul=Math.max(0,
      m.collected-jumlahDariAntrean);
    let kelebihanHitungan=Math.max(0,
      m.giftCount-giftTerhitung.length);
    if(kelebihanTerkumpul>0){
      const maksHitungan=Math.max(1,
        Math.floor(kelebihanTerkumpul/1000));
      const minHitungan=Math.ceil(
        kelebihanTerkumpul/100000000);
      kelebihanHitungan=Math.min(maksHitungan,
        Math.max(minHitungan,kelebihanHitungan||1));
    }else kelebihanHitungan=0;
    m.giftCount=Math.min(MAKS_GIFT,
      giftTerhitung.length+kelebihanHitungan);
    // v224 Gift terakhir hanya boleh menunjuk gift terhitung
    // periode ini; penunjuk ke gift ditahan/dilaporkan/lama
    // diganti gift terhitung terbaru atau dikosongkan.
    const terakhirSah=giftTerhitung.find(
      q=>String(q.id)===String(m.lastGiftId));
    // v249 Gift terbaru dinilai dari kejadian terakhirnya
    // (disetujui, selesai, antre, masuk), bukan hanya
    // waktu masuk dan bukan penunjuk lama membabi buta:
    // gift besar yang baru disetujui menjadi Gift terbaru,
    // tidak tertinggal gift lama yang masuk lebih dulu.
    const waktuGiftTerakhir=q=>Math.max(
      Number(q.approvedAt)||0,Number(q.finishedAt)||0,
      Number(q.queueOrderAt)||0,Number(q.createdAt)||0);
    const terakhirTerbaru=[...giftTerhitung].sort(
      (a,b)=>waktuGiftTerakhir(b)-waktuGiftTerakhir(a))[0];
    const terakhir=terakhirTerbaru
        &&(!terakhirSah
          ||waktuGiftTerakhir(terakhirTerbaru)
            >waktuGiftTerakhir(terakhirSah))
      ?terakhirTerbaru:terakhirSah||terakhirTerbaru||null;
    if(terakhir){
      m.lastGiftAmount=terakhir.amount;
      m.lastGiftName=terakhir.name
        ?String(terakhir.name).replace(/\s+/g,' ').trim()||null:null;
      m.lastGiftId=String(terakhir.id);
    }else if(m.lastGiftId&&store.queue.some(
        q=>String(q.id)===String(m.lastGiftId))){
      m.lastGiftAmount=null; m.lastGiftName=null;
      m.lastGiftId=null;
    }else{
      // v245 Gift terakhir dari riwayat yang antreannya
      // sudah dibersihkan hanya sah bila nominalnya masuk
      // akal terhadap terkumpul periode ini; hantu yang
      // lebih besar dari terkumpul (atau terkumpul Rp0)
      // dikosongkan, tidak tampil bohong di Kontrol.
      const giftTerakhir=parseNominalKetat(m.lastGiftAmount);
      const nominalTerakhir=giftTerakhir!==null&&giftTerakhir>0
        ?Math.min(100000000,giftTerakhir):null;
      if(nominalTerakhir!==null&&kelebihanTerkumpul>0
          &&(kelebihanHitungan===1
            ?nominalTerakhir===kelebihanTerkumpul
            :nominalTerakhir<kelebihanTerkumpul)){
        m.lastGiftAmount=nominalTerakhir;
        m.lastGiftName=m.lastGiftName
          ?String(m.lastGiftName).replace(/\s+/g,' ').trim()||null:null;
        m.lastGiftId=m.lastGiftId?String(m.lastGiftId):null;
        if(!m.lastGiftName){
          m.lastGiftAmount=null; m.lastGiftId=null;
        }
      }else if(nominalTerakhir===null&&m.lastGiftName
          &&adaEmoji(String(m.lastGiftName))){
        // Nama terakhir lama ber-emoji tanpa nominal tetap
        // tampil utuh ditandai tidak sah (v243), bukan hantu
        // nominal yang bertentangan dengan terkumpul.
        m.lastGiftAmount=null;
        m.lastGiftName=String(m.lastGiftName)
          .replace(/\s+/g,' ').trim()||null;
        m.lastGiftId=m.lastGiftId?String(m.lastGiftId):null;
      }else{
        m.lastGiftAmount=null; m.lastGiftName=null;
        m.lastGiftId=null;
      }
    }
  }
  store.subathon=isiBawaan(objek(store.subathon),STATE_TEMPLATE.subathon);
  // v259 Data Subathon rusak dinormalkan satu sumber:
  // enabled string, aturan di bawah batas, sisa teks/
  // negatif/Infinity tidak tampil Infinity:NaN dan gift
  // tidak menambah jutaan detik sebelum kolom diperbaiki.
  {
    const sub=store.subathon;
    sub.enabled=nilaiBool(sub.enabled);
    sub.running=nilaiBool(sub.running);
    sub.started=nilaiBool(sub.started);
    sub.title=judulSubathonBersih(sub.title);
    const angkaSah=(v,min,maks,bawaan,kelipatan=1)=>{
      const n=parseNominalKetat(v);
      return n!==null&&n>=min&&n<=maks&&n%kelipatan===0
        ?n:bawaan;};
    sub.ruleAmount=angkaSah(sub.ruleAmount,500,10000000,
      DEFAULTS.subathonRuleAmount,500);
    sub.ruleMinutes=angkaSah(sub.ruleMinutes,1,1440,
      DEFAULTS.subathonRuleMinutes);
    sub.maxAddedMinutes=angkaSah(sub.maxAddedMinutes,0,10080,0);
    sub.clockStyle=normalkanGayaJamSubathon(sub.clockStyle);
    const awalMenit=angkaSah(Math.round(
      (parseNominalKetat(sub.startSeconds)??0)/60),
      1,1440,DEFAULTS.subathonStartMinutes);
    sub.startSeconds=awalMenit*60;
    const awalPeriode=parseNominalKetat(
      sub.periodStartSeconds);
    sub.periodStartSeconds=awalPeriode!==null
        &&awalPeriode>=60&&awalPeriode<=86400
      ?awalPeriode:sub.startSeconds;
    const sisa=parseNominalKetat(sub.remainingSeconds);
    sub.remainingSeconds=sisa!==null&&sisa>=0
      ?Math.min(1000000000,sisa):sub.startSeconds;
    const tambah=parseNominalKetat(sub.addedSeconds);
    sub.addedSeconds=tambah!==null&&tambah>=0
      ?Math.min(1000000000,tambah):0;
    const manual=parseNominalKetat(sub.manualAddedSeconds);
    sub.manualAddedSeconds=manual!==null
      ?Math.max(-1000000000,Math.min(1000000000,manual)):0;
    // v269 Tambahan manual kotor periode ini untuk
    // penyebut Bar: Kurang tidak mengecilkan total yang
    // pernah masuk. Data lama mulai dari manual bersih
    // positif yang sudah tercatat.
    const manualGross=parseNominalKetat(
      sub.manualGrossAddedSeconds);
    sub.manualGrossAddedSeconds=manualGross!==null
        &&manualGross>=0
      ?Math.min(1000000000,manualGross)
      :Math.max(0,sub.manualAddedSeconds);
    const periode=parseNominalKetat(sub.periodId);
    sub.periodId=periode!==null&&periode>=1
      ?Math.min(Number.MAX_SAFE_INTEGER,periode):1;
    sub.periodStartedAt=waktuMsSah(sub.periodStartedAt);
    sub.lastTickAt=waktuMsSah(sub.lastTickAt);
    if(!sub.enabled||sub.remainingSeconds<=0){
      sub.running=false; sub.lastTickAt=null;
    }
    // v266 Snapshot rusak tidak ditulis ulang jadi layak
    // dari keadaan kini: gift masuk saat mati tidak hidup
    // lagi hanya karena snapshotnya rusak. Hanya snapshot
    // yang benar-benar hilang (data lama pra-v259) dikunci
    // sekali dari keadaan kini.
    for(const q of store.queue){
      const snapSah=normalkanSnapshotSubathon(
        q.subathonSnapshot);
      if(q.subathonSnapshot!==undefined
          &&q.subathonSnapshot!==null&&!snapSah){
        delete q.subathonSnapshot;
        if(!q.subathonAddedSeconds) q.subathonLewat=true;
      }else if(!snapSah&&!q.subathonAddedSeconds
          &&!q.subathonLewat
          &&['menunggu','diputar','ditahan'].includes(q.status))
        q.subathonSnapshot=snapshotSubathonGift(store);
      const snapKini=normalkanSnapshotSubathon(
        q.subathonSnapshot);
      // v270 Gift dilaporkan dan periode masa depan tidak
      // menyimpan waktu: addedSeconds-nya ditarik dari
      // added+remaining lalu dinolkan (sama reportHeld),
      // tidak jadi bukti konsumsi hantu. Item lewat
      // periode kini tetap bukti konsumsi maksimal.
      const tambahItem=parseNominalKetat(
        q.subathonAddedSeconds)||0;
      const periodeItem=snapKini?snapKini.periodId
        :parseNominalKetat(q.subathonPeriodId);
      const itemDepan=periodeItem!==null
        &&periodeItem>sub.periodId;
      const itemDilaporkan=q.status==='dilaporkan'
        &&!itemDepan&&(periodeItem===null
          ||periodeItem===sub.periodId);
      if(tambahItem>0&&(itemDepan||itemDilaporkan)){
        sub.addedSeconds=Math.max(0,
          sub.addedSeconds-tambahItem);
        sub.remainingSeconds=Math.max(0,
          sub.remainingSeconds-tambahItem);
        q.subathonAddedSeconds=0;
        if(itemDilaporkan) q.subathonPeriodId=null;
        else if(!snapKini) q.subathonPeriodId=0;
      }
      if(snapKini&&snapKini.periodId>sub.periodId){
        // v268 Periode masa depan dilewatkan permanen;
        // Reset mengejar nomornya tidak menghidupkan.
        q.subathonSnapshot=snapKini;
        lewatkanSnapshotSubathon(q,true);
      }else if(snapKini){
        q.subathonSnapshot=snapKini;
        q.subathonLewat=!snapKini.eligible;
        if(Number(q.subathonAddedSeconds)>0
            &&snapKini.periodId===sub.periodId)
          q.subathonPeriodId=sub.periodId;
        else if(q.subathonPeriodId===null
            ||q.subathonPeriodId===undefined)
          q.subathonPeriodId=snapKini.periodId;
      }
    }
  }
  // v268 Ekstra duplikat ditarik dulu, baru addedSeconds
  // direkonsiliasi ke jumlah item periode kini (termasuk
  // item lewat yang sudah menambah: bukti konsumsi
  // maksimal), gift baru tidak menembus maksimal lagi.
  if(store._subathonDuplikatEkstra>0){
    store.subathon.addedSeconds=Math.max(0,
      (Number(store.subathon.addedSeconds)||0)
      -store._subathonDuplikatEkstra);
    store.subathon.remainingSeconds=Math.max(0,
      (Number(store.subathon.remainingSeconds)||0)
      -store._subathonDuplikatEkstra);
    delete store._subathonDuplikatEkstra;
  }
  {
    const jumlahItem=store.queue
      .filter(q=>kontribusiSubathonPeriodeKini(
        q,store.subathon.periodId)
        ||buktiKontribusiSubathon(q,store.subathon.periodId))
      .reduce((a,q)=>a+Math.max(0,
        parseNominalKetat(q.subathonAddedSeconds)||0),0);
    if(jumlahItem>store.subathon.addedSeconds)
      store.subathon.addedSeconds=jumlahItem;
  }
  store.subscription=isiBawaan(objek(store.subscription),STATE_TEMPLATE.subscription);
  store.profile=isiBawaan(objek(store.profile),STATE_TEMPLATE.profile);
  store.profile.wallet=isiBawaan(objek(store.profile.wallet),STATE_TEMPLATE.profile.wallet);
  store.account=isiBawaan(objek(store.account),STATE_TEMPLATE.account);
  // v167 Nama lama yang hanya simbol tidak tampil kosong:
  // nama streamer kembali ke nama halaman, judul Milestone
  // kembali bawaan, pengirim terakhir jadi Anonim.
  // v243 Data lama ber-emoji pengecualian: tampil utuh dan
  // ditandai tidak sah di permukaan streamer, tidak
  // diganti diam-diam.
  if(!namaBisaDibacakan(store.profile.name)
      &&!adaEmoji(store.profile.name))
    store.profile.name=namaBisaDibacakan(store.profile.slug)
      ?String(store.profile.slug).trim():'Streamer';
  if(!namaBisaDibacakan(store.milestone.title)
      &&!adaEmoji(store.milestone.title))
    store.milestone.title=DEFAULTS.milestoneTitle;
  if(store.milestone.lastGiftName
      &&!namaBisaDibacakan(store.milestone.lastGiftName)
      &&!adaEmoji(store.milestone.lastGiftName))
    store.milestone.lastGiftName='Anonim';
  if(!store.account.passwordHash) store.account.passwordHash=hashLocal('contoh123');
  // v108 Gift di atas batas yang belum disetujui tidak boleh
  // tampil sebagai alert hitam di overlay, apa pun status lamanya
  // (contoh lama yang terlanjur diputar, batas diturunkan sesudah
  // gift masuk antrean). Hanya kartu oranye nama+nominal yang
  // tampil; alert hitam baru sesudah streamer menyetujui.
  // v227 Hanya penanda contoh yang eksplisit yang dibersihkan.
  // Gift asli penonton bernama Budi Rp150.000 berpesan sama
  // bukan contoh dan tidak boleh terhapus seketika.
  const contohLama=q=>q.id==='contoh-besar-tes';
  // v67 Contoh gift besar yang terlanjur dobel (tombol Contoh gift
  // besar ditekan berkali-kali) dibersihkan: simpan yang pertama,
  // hapus salinannya dan kembalikan hitungan Milestone-nya.
  // v79 Contoh gift besar sementara, tidak masuk antrean asli.
  // Contoh lama dari tombol (id contoh-besar-tes) dibersihkan dan
  // hitungan Milestone/Subathon-nya dikembalikan.
  const contohDihapus=[];
  store.queue=store.queue.filter(q=>{
    const contoh=contohLama(q);
    if(!contoh) return true;
    contohDihapus.push(q);
    // v226/v227 Contoh lama dibersihkan sekalian hitungannya,
    // tetapi hanya hitungan periode ini yang dikurangkan:
    // contoh periode lama tidak menggerus terkumpul periode
    // baru, dan giftCount/gift terakhir tidak basi.
    if(q.milestoneCounted&&store.milestone
        &&q.milestonePeriodId===store.milestone.periodId){
      store.milestone.collected=Math.max(0,store.milestone.collected-q.amount);
      store.milestone.giftCount=Math.max(0,
        (store.milestone.giftCount||0)-1);
    }
    if(q.subathonAddedSeconds&&store.subathon){
      store.subathon.addedSeconds=Math.max(0,store.subathon.addedSeconds-q.subathonAddedSeconds);
      store.subathon.remainingSeconds=Math.max(0,store.subathon.remainingSeconds-q.subathonAddedSeconds);
    }
    return false;
  });
  if(contohDihapus.length&&store.milestone
      &&contohDihapus.some(q=>String(q.id)
        ===String(store.milestone.lastGiftId))){
    const sisaTerhitung=store.queue.filter(q=>q.milestoneCounted
      &&q.milestonePeriodId===store.milestone.periodId
      &&!['ditahan','dilaporkan'].includes(q.status))
      .sort((a,b)=>(Number(b.createdAt)||0)
        -(Number(a.createdAt)||0))[0];
    store.milestone.lastGiftAmount=sisaTerhitung
      ?sisaTerhitung.amount:null;
    store.milestone.lastGiftName=sisaTerhitung
      ?(sisaTerhitung.name||null):null;
    store.milestone.lastGiftId=sisaTerhitung
      ?String(sisaTerhitung.id):null;
  }
  // v146 Mematikan Subathon benar-benar menghentikan timer;
  // sisa waktu tidak berkurang diam-diam di belakang layar.
  if(store.subathon&&!store.subathon.enabled&&store.subathon.running){
    store.subathon.running=false; store.subathon.lastTickAt=null;
  }
  store.queue.forEach(q=>{
    // v227 Status akhir/asing sudah menjadi ditahan di atas;
    // pembersihan yang sama tetap melepas gift itu dari yang
    // diputar, notif lagu, dan hitungan yang terlanjur masuk.
    if(giftBelumDisetujui(store,q)
        &&['menunggu','diputar','ditahan'].includes(q.status)){
      // v146 Batas diturunkan sesudah gift terhitung: gift yang
      // menjadi ditahan menarik kembali tambahan Milestone/
      // Subathon periode yang sama. Gift besar belum disetujui
      // tidak boleh tetap menambah apa pun. Batas dinaikkan
      // lagi tidak melepas gift diam-diam; persetujuan streamer
      // tetap wajib dan kartu menyebut batas saat ditahan.
      if(q.milestoneCounted&&store.milestone
          &&q.milestonePeriodId===store.milestone.periodId){
        store.milestone.collected=Math.max(0,
          store.milestone.collected-q.amount);
        store.milestone.giftCount=Math.max(0,
          (store.milestone.giftCount||0)-1);
        if(String(store.milestone.lastGiftId)===String(q.id)){
          store.milestone.lastGiftAmount=null;
          store.milestone.lastGiftName=null;
          store.milestone.lastGiftId=null;
        }
      }
      // v225 Periode masuk dipertahankan saat gift terhitung
      // menjadi ditahan (batas diturunkan): sesudah Reset,
      // persetujuan tidak menghitungnya lagi ke periode baru.
      if(q.milestoneEntryPeriodId===null
          &&q.milestonePeriodId!==null)
        q.milestoneEntryPeriodId=q.milestonePeriodId;
      if(q.milestoneCounted) q.milestoneCounted=false;
      q.milestonePeriodId=null;
      q.milestoneCountedPeriodId=null;
      if(q.subathonAddedSeconds&&store.subathon
          &&(q.subathonPeriodId===undefined
            ||q.subathonPeriodId===store.subathon.periodId)){
        store.subathon.addedSeconds=Math.max(0,
          store.subathon.addedSeconds-q.subathonAddedSeconds);
        store.subathon.remainingSeconds=Math.max(0,
          store.subathon.remainingSeconds-q.subathonAddedSeconds);
      }
      q.subathonAddedSeconds=0; q.subathonPeriodId=null;
      q.heldLimit=q.heldLimit||store.settings.autoplayLimit;
      q.heldAt=q.heldAt||Date.now();
      q.status='ditahan'; q.startedAt=null; q.pausedAt=null;
      q.videoStartedAt=null; q.ttsStartedAt=null; q.ttsFinishedAt=null;
      q.videoEndedEarlyAt=null; q.playerPlayingAt=null; q.playerWaitUntil=null;
      if(store.control.currentId===q.id){
        store.control.currentId=null;
        // v174 Pause/Mute/Blur gift yang berubah ditahan
        // tidak bocor ke gift berikutnya.
        store.control.paused=false; store.control.muted=false;
        store.control.blur=false; store.control.preparedForId=null;
      }
      if(store.control.song.currentId===q.id) store.control.song.currentId=null;
      if(store.songNotice&&store.songNotice.itemId===q.id) store.songNotice=null;
      store.songNoticeQueue=store.songNoticeQueue.filter(n=>n.itemId!==q.id);
    }
  });
  if(!Array.isArray(store.adminStreamers)) store.adminStreamers=[];
  if(!Array.isArray(store.bannedWords)) store.bannedWords=[];
  store.blockedEmails=[...new Set(
    (Array.isArray(store.blockedEmails)?store.blockedEmails:[])
      .filter(e=>typeof e==='string')
      .map(e=>e.trim().toLowerCase()).filter(Boolean))];
  // v253 Email yang disembunyikan penonton tetap diblokir
  // untuk penegakan, tetapi tidak pernah dicetak di
  // Pendukung: penanda tersamar disimpan terpisah dan
  // data lama yang sudah bocor ikut diturunkan dari
  // gift hideEmail yang ada.
  store.blockedEmailsHidden=[...new Set([
    ...(Array.isArray(store.blockedEmailsHidden)
      ?store.blockedEmailsHidden:[]),
    ...store.queue.filter(q=>q.hideEmail&&(q.email||q.payerEmail))
      .flatMap(q=>[q.email,q.payerEmail])
      .filter(e=>typeof e==='string')
      .map(e=>e.trim().toLowerCase())]
    .filter(e=>typeof e==='string')
    .map(e=>e.trim().toLowerCase()).filter(Boolean))];
  // v254 Link terbayar pra-v253 belum punya snapshot
  // Milestone: dikunci sekali saat pertama dimuat versi
  // ini dari keadaan/periode saat itu, sesudahnya Reset/
  // nyala-mati sebelum redeem tidak memindahkannya lagi.
  // Kode lama 1 jam dihitung dari kode terbit (atau bukti
  // cocok/link dibuat), bukan dari halaman dimuat, jadi
  // tidak hidup 90 menit dan tidak diperpanjang.
  for(const link of Object.values(store.links||{})){
    if(!link||typeof link!=='object'||link.status!=='terbayar')
      continue;
    if(typeof link.milestoneSnapshotEligible!=='boolean'){
      link.milestoneSnapshotEligible=
        !!store.settings.milestoneOn;
      link.milestoneEntryPeriodId=
        store.milestone.periodId||1;
    }
    // v266 Snapshot link rusak tidak diganti snapshot
    // segar layak; hanya yang hilang dikunci sekali.
    if(link.subathonSnapshot!==undefined
        &&link.subathonSnapshot!==null
        &&!normalkanSnapshotSubathon(link.subathonSnapshot)){
      delete link.subathonSnapshot;
      link.subathonLewat=true;
    }else if(!normalkanSnapshotSubathon(
        link.subathonSnapshot)&&!link.subathonLewat)
      link.subathonSnapshot=snapshotSubathonGift(store);
    const snapLink=normalkanSnapshotSubathon(
      link.subathonSnapshot);
    if(snapLink){
      link.subathonSnapshot=snapLink;
      // v268 Link terbayar snapshot periode masa depan
      // dilewatkan permanen, redeem sesudah Reset yang
      // mengejar nomornya tidak menambah.
      if(snapLink.periodId>store.subathon.periodId)
        lewatkanSnapshotSubathon(link);
    }
  }
  for(const entry of Object.values(store.codes||{})){
    if(!entry||typeof entry!=='object'||entry.used
        ||typeof entry.expiresAt!=='number') continue;
    const link=store.links?.[entry.linkId];
    // v257 Jangkar 1 jam bukti cocok, bukan issuedAt:
    // issuedAt+expiresAt yang sama-sama bergeser ke masa
    // depan tidak memperpanjang kode melewati 1 jam
    // sejak uang masuk.
    const terbit=waktuMsSah(link?.proofVerifiedAt)
      ||waktuMsSah(entry.issuedAt)
      ||waktuMsSah(link?.createdAt);
    if(terbit) entry.expiresAt=Math.min(entry.expiresAt,
      terbit+CODE_TTL);
    else if(entry.expiresAt>Date.now()+CODE_TTL)
      entry.expiresAt=Date.now()+CODE_TTL;
  }
  if(!Array.isArray(store.proofs)) store.proofs=[];
  if(!store.subscription.startedAt) startTrial(store);
  return store;
}
let storeContoh=null;
function ruteContohAktif(){
  if(typeof location==='undefined') return false;
  const rute=(location.hash.replace('#/','')||'').split('?')[0];
  // v241 Contoh adalah contoh: link gift contoh juga memakai
  // store contoh terpisah, redeem-nya tidak menambah antrean
  // atau terkumpul Milestone asli.
  return rute.endsWith('-contoh')
    ||rute==='gift/contoh'||rute==='gift/contoh-kode';
}
function loadStoreAsli(){
  // v241 Simpan terakhir gagal (storage penuh): keadaan
  // memori adalah keadaan sesi yang benar (mis. akun sudah
  // keluar/berganti), jangan hidupkan lagi akun lama dari
  // localStorage yang belum tertimpa.
  if(simpanLokalGagal) return ensureState(memoryStore);
  try{
    const store=ensureState(JSON.parse(localStorage.getItem('cekringan-ronde2')) || structuredClone(STATE_TEMPLATE));
    store.queue=store.queue.map(q=>({status:'menunggu',...q,
      durationSeconds:q.tab==='teks'?null:durasiMediaGift(q)}));
    return store;
  }catch(e){ return ensureState(memoryStore); }
}
// v146 Rute contoh terpisah dari data asli: salinan di memori
// saja, tidak pernah disimpan ke localStorage. Tombol contoh
// bekerja pada salinan ini; pengaturan, antrean, Milestone,
// dan Subathon asli tidak tertimpa hanya karena membuka contoh.
function buatStoreContoh(){
  const asli=loadStoreAsli();
  if(storeContoh){
    // v255 Contoh mengikuti bahasa/tema/status masuk akun
    // kini; ganti bahasa/logout tab lain tidak meninggalkan
    // Kontrol contoh bahasa lama + nav streamer basi.
    storeContoh.account.language=asli.account.language;
    storeContoh.account.theme=asli.account.theme;
    storeContoh.account.loggedIn=asli.account.loggedIn;
    storeContoh.account.isAdmin=asli.account.isAdmin;
    return storeContoh;
  }
  const contoh=structuredClone(asli);
  contoh.links={}; contoh.codes={}; contoh.queue=[];
  contoh.songNotice=null; contoh.songNoticeQueue=[];
  contoh.overlayTest=null; contoh.heldExample=null;
  contoh.overlayTestStatus=null; contoh.heldExampleStatus=null;
  contoh.control=structuredClone(STATE_TEMPLATE.control);
  contoh.milestone=structuredClone(STATE_TEMPLATE.milestone);
  contoh.subathon=structuredClone(STATE_TEMPLATE.subathon);
  ensureState(contoh);
  seedContoh(contoh,false);
  storeContoh=contoh;
  return storeContoh;
}
function loadStore(){
  return ruteContohAktif()?buatStoreContoh():loadStoreAsli();
}
function storeUntukHalaman(contoh=false){
  return contoh?buatStoreContoh():loadStore();
}
// v228 Simpan lokal yang gagal (penyimpanan penuh/tidak
// tersedia) tidak boleh diam: hasil simpan dikembalikan
// dan pemberitahuan sukses berubah jadi gagal jujur,
// bukan mengaku berhasil lalu reload menghidupkan lama.
let simpanLokalGagal=false;
function teksGagalSimpanLokal(en=false){
  return en
    ?'Not saved: browser storage full, change may vanish after refresh. Free up space and retry.'
     :'Belum tersimpan: penyimpanan browser penuh, perubahan bisa hilang sesudah refresh. Kosongkan ruang, coba lagi.';
}
function saveStore(store){
  if(store&&store===storeContoh) return true;
  Object.assign(memoryStore, store);
  if(typeof localStorage==='undefined') return true;
  try{ localStorage.setItem('cekringan-ronde2', JSON.stringify(store));
    simpanLokalGagal=false; return true;
  }catch(e){ simpanLokalGagal=true; return false; }
}
// v234 Transaksi lokal: bila simpan gagal, keadaan di
// memori dikembalikan persis seperti sebelum tindakan.
// Janji "kode belum hangus" benar di sesi yang sama dan
// perubahan gagal tidak ikut tersimpan diam-diam pada
// simpan berikutnya.
function pulihkanStoreDariSnapshot(store,snapshot){
  for(const kunci of Object.keys(store))
    if(!(kunci in snapshot)) delete store[kunci];
  Object.assign(store,structuredClone(snapshot));
  Object.assign(memoryStore,structuredClone(snapshot));
  simpanLokalGagal=true;
  return store;
}
// v146 Keadaan streamer lama tidak terbawa akun berikutnya di
// browser yang sama. Dipakai saat keluar dan saat akun berganti;
// tema/bahasa perangkat dipertahankan.
function resetDataStreamerLokal(store){
  ensureState(store);
  const tema=store.account.theme, bahasa=store.account.language;
  const segar=structuredClone(STATE_TEMPLATE);
  store.links=segar.links; store.codes=segar.codes; store.queue=[];
  store.usedRefs=[]; store.songNotice=null; store.songNoticeQueue=[];
  store.overlayTest=null; store.heldExample=null;
  store.overlayTestStatus=null; store.heldExampleStatus=null;
  store.control=segar.control; store.settings=segar.settings;
  store.profile=segar.profile; store.milestone=segar.milestone;
  store.subathon=segar.subathon; store.subscription=segar.subscription;
  store.adminStreamers=[]; store.bannedWords=[]; store.blockedEmails=[]; store.blockedEmailsHidden=[];
  store.proofs=[];
  store.account={...segar.account,theme:tema,language:bahasa,
    passwordHash:hashLocal('contoh123')};
  storeContoh=null;
  // v228 Draft di memori dan konfirmasi mengambang milik
  // akun lama tidak boleh bertindak ke akun berikutnya:
  // dibersihkan bersama data streamer saat akun berganti.
  try{ overlayDraftForms.clear(); formSimpanAwal.clear();
    pemilikDraftOverlay=null; }catch(e){}
  try{ hapusDrafOverlaySesiLama(); }catch(e){}
  try{ tutupKonfirmasiMengambang(false); }catch(e){}
  try{ pemberitahuanSimpanTertunda.clear(); }catch(e){}
  return store;
}
function normalizeTheme(theme){ return theme==='gelap'?'gelap':'terang'; }
function applyTheme(theme){
  const value=normalizeTheme(theme);
  if(typeof document!=='undefined') document.documentElement.dataset.theme=value;
  try{ localStorage.setItem('cekringan-tema',value); }catch(e){}
  return value;
}
const CODE_CHARS='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // tanpa O,0,I,1,L
function randomCode(len){
  const buf=new Uint32Array(len);
  (globalThis.crypto||{getRandomValues:a=>a.map(()=>Math.floor(Math.random()*1e9))}).getRandomValues(buf);
  return [...buf].map(n=>CODE_CHARS[n%CODE_CHARS.length]).join('');
}
// v171 Parameter suara dikunci sejak link gift dibuat,
// sama seperti hak suara dan daftar kata: nama panggilan,
// pilihan suara/jenis, kecepatan, volume, timing sebelum/
// sesudah video, dan nama streamer saat penonton memilih.
// Gift besar yang disetujui lama sesudahnya dan Ulangi
// memakai snapshot ini, bukan pengaturan terbaru.
function snapshotSuaraGift(store){
  ensureState(store);
  const set=store.settings;
  return {ttsOn:!!set.ttsOn,ttsVoice:set.ttsVoice||'',
    ttsVoiceGender:normalkanJenisSuara(set.ttsVoiceGender),
    ttsRate:set.ttsRate,ttsVolume:set.ttsVolume,
    ttsNickname:set.ttsNickname||'',
    ttsBeforeVideo:set.ttsBeforeVideo!==false,
    profileName:store.profile.name||''};
}
function pengaturanSuaraGift(store,item){
  return item?.ttsSettings
    ? {...store.settings,...item.ttsSettings}
    : store.settings;
}
function namaStreamerGift(store,item){
  return item?.ttsSettings?.profileName||store.profile.name;
}
function ttsSebelumVideoGift(store,item){
  return item?.ttsSettings
    ? item.ttsSettings.ttsBeforeVideo!==false
    : store.settings.ttsBeforeVideo!==false;
}
function snapshotVideoGift(store,tab,amount){
  const set=store.settings;
  return normalkanSnapshotVideoGift({videoSettings:{
    videoOn:!!set.videoOn,
    videoYoutube:set.videoYoutube!==false,
    videoTiktok:set.videoTiktok!==false,
    videoVolume:set.videoVolume,
    pricePerSecond:set.pricePerSecond,minMedia:set.minMedia,
    maxDuration:normalkanDurasiMaksMedia(set.maxDuration),
    catalog:[...(set.catalog||[])],
    ttsBeforeVideo:set.ttsBeforeVideo!==false},
    durationSeconds:tab==='teks'?null:durasiMedia(amount,set),
    autoplayLimitSnapshot:set.autoplayLimit},tab,amount);
}
function createGiftLink(store, data, now=Date.now()){
  ensureState(store);
  // v174 Pintu terakhir sama persis dengan pemeriksaan form:
  // nominal/email/nama/pesan/link/sumber/fitur/langganan
  // tidak bisa dilewati pemanggil lain sebelum bayar.
  const valid=validateGiftRequest(store,data,true);
  if(!valid.ok) throw new Error(valid.reason);
  const namaPengirim=String(data.name||'').replace(/\s+/g,' ').trim();
  const email=String(data.email||'').trim().toLowerCase();
  const linkAktifEmail=Object.values(store.links).filter(l=>
    String(l.email||'').toLowerCase()===email
    &&((l.status==='menunggu-bayar'&&l.expiresAt+UPLOAD_GRACE>now)
      ||(l.status==='terbayar'&&l.code&&store.codes?.[l.code]
        &&!store.codes[l.code].used&&store.codes[l.code].expiresAt>now))).length;
  if(linkAktifEmail>=3)
    throw new Error((data.language||store.account?.language)==='en'?'You already have 3 active gift links. Finish one or wait for an old link to expire first.':'Kamu sudah punya 3 link gift aktif. Selesaikan atau tunggu link lama kedaluwarsa dulu.');
  // v122 Link gift tidak dibuat bila batas antrean tercapai,
  // jadi penolakan terjadi sebelum penonton membayar.
  const batas=cekBatasAntrean(store,data.tab,now,data.language);
  if(!batas.ok) throw new Error(batas.reason);
  let suffix;
  // v193 Total unik tidak boleh tabrakan antar-nominal:
  // 10.000+980 dan 10.500+480 sama-sama Rp10.980 dan
  // mutasi masuknya tidak bisa dibedakan.
  const totalTerpakai=new Set(Object.values(store.links).filter(l=>
    l.streamer===data.streamer
    &&((l.status==='menunggu-bayar'&&l.expiresAt+UPLOAD_GRACE>now)
      ||(l.status==='terbayar'&&l.code&&store.codes?.[l.code]
        &&!store.codes[l.code].used&&store.codes[l.code].expiresAt>now)))
    .map(l=>l.total));
  const suffixBebas=[];
  for(let n=1;n<=999;n++) if(!totalTerpakai.has(data.amount+n)) suffixBebas.push(n);
  if(!suffixBebas.length)
    throw new Error((data.language||store.account?.language)==='en'?'All unique totals for this amount are in use. Try another amount or wait a moment. You have not paid.':'Semua total unik untuk nominal ini sedang dipakai. Coba nominal lain atau tunggu sebentar. Kamu belum membayar.');
  suffix=suffixBebas[Math.floor(Math.random()*suffixBebas.length)];
  let id;
  do{ id=randomCode(8).toLowerCase(); }while(store.links[id]);
  const snapshotVideo=snapshotVideoGift(store,data.tab,data.amount);
  const link={id, streamer:data.streamer, tab:data.tab, amount:data.amount, suffix,
    total:data.amount+suffix, name:namaPengirim.slice(0,30), email, hideEmail:!!data.hideEmail,
    ...snapshotVideo,
    anonymous:!!data.anonymous, message:data.message, mediaLink:linkManualAman(data.mediaLink)||'', manualLink:(data.tab==='video'||data.tab==='lagu')?linkManualAman(data.manualLink)||'':'',
    // v190 Hak link khusus dikunci saat link gift dibuat,
    // sama seperti hak suara: gift yang sudah dibayar tetap
    // dihormati walau streamer mematikan toggle sesudahnya.
    manualLinkOnSnapshot:linkKhususAktif(store.settings,data.tab),
    title:data.title||'', artist:data.artist||'',
    createdAt:now, expiresAt:now+LINK_TTL, status:'menunggu-bayar', code:null,
    // v168 Hak suara dan daftar kata untuk isi asli dikunci
    // sejak link gift dibuat, saat penonton memilih gift.
    // Streamer mengubah minimal TTS, mematikan suara, atau
    // menambah kata terlarang di jendela 5 menit tidak
    // mengubah janji katalog dan tidak menolak isi asli
    // sesudah uang masuk. Isi yang diedit sesudah bayar
    // tetap diperiksa daftar terbaru di redeemCode.
    ttsEligible:!!((store.settings||DEFAULTS).ttsOn
      &&data.amount>=(store.settings||DEFAULTS).minTts),
    // v230 Durasi tampil pesan dikunci saat link dibuat,
    // sama seperti hak suara: mengubahnya sesudah penonton
    // memilih/membayar tidak mengubah janji gift itu.
    textDurationSeconds:normalkanDurasiPesan(
      store.settings.textDurationSeconds),
    bannedWordsSnapshot:[...(store.bannedWords||[])],
    ttsSettings:snapshotSuaraGift(store)};
  link.qrisPayload=toDynamicQris(staticQrisContoh(), link.total);
  store.links[id]=link;
  if(!saveStore(store)){ delete store.links[id];
    throw new Error((data.language||store.account?.language)==='en'
      ?'Browser storage is full or unavailable, so the gift link was not saved. You have not paid.'
       :'Penyimpanan browser penuh; link gift belum tersimpan. Kamu belum membayar.'); }
  return link;
}
function parseProofText(text,merchantName=MERCHANT.name){
  const raw=String(text||'');
  const negatif=/tidak\s+berhasil|gagal|dibatalkan|kedaluwarsa|pending|menunggu/i.test(raw);
  const totalMatch=raw.match(/(?:total(?:\s+bayar|\s+pembayaran)?|nominal(?:\s+bayar|\s+pembayaran)?|jumlah(?:\s+bayar|\s+pembayaran)?)\D{0,20}Rp\s?([\d.]+)/i);
  const amountMatch=totalMatch||raw.match(/Rp\s?([\d.]+)/i);
  const refMatch=raw.match(/(?:referensi|ref|rrn|id transaksi)\D*([A-Za-z0-9-]{6,})/i);
  let paidAt=null;
  const iso=raw.match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?\s*(WIB|WITA|WIT|UTC|GMT)?/i);
  const dmy=raw.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})[ ,T]+(\d{2}):(\d{2})(?::(\d{2}))?\s*(WIB|WITA|WIT|UTC|GMT)?/i);
  const tzOffset={WIB:7,WITA:8,WIT:9,UTC:0,GMT:0};
  if(iso){paidAt=iso[7]?Date.UTC(+iso[1],+iso[2]-1,+iso[3],+iso[4]-tzOffset[iso[7].toUpperCase()],+iso[5],+(iso[6]||0)):new Date(+iso[1],+iso[2]-1,+iso[3],+iso[4],+iso[5],+(iso[6]||0)).getTime();}
  else if(dmy){paidAt=dmy[7]?Date.UTC(+dmy[3],+dmy[2]-1,+dmy[1],+dmy[4]-tzOffset[dmy[7].toUpperCase()],+dmy[5],+(dmy[6]||0)):new Date(+dmy[3],+dmy[2]-1,+dmy[1],+dmy[4],+dmy[5],+(dmy[6]||0)).getTime();}
  const penerimaBaris=raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const nama=String(merchantName||'').trim().toLowerCase();
  const recipient=penerimaBaris.some(line=>{
    const l=line.toLowerCase().replace(/^(penerima|merchant|tujuan)\s*:?\s+/,'').trim();
    return l===nama;
  });
  return {
    okStatus:!negatif&&/berhasil|sukses/i.test(raw),
    amount:amountMatch?Number(amountMatch[1].replace(/\./g,'')):null,
    recipient,
    paidAt,
    reference:refMatch?refMatch[1].toUpperCase():null
  };
}
function verifyProof(store, link, proofText, now=Date.now()){
  const rusakLink=alasanLinkGiftRusak(link);
  if(rusakLink) return {ok:false,reason:rusakLink};
  ensureState(store);
  const sebelumVerify=structuredClone(store);
  const fail=reason=>{ recordProof(store,null,'ditolak',now);
    if(!saveStore(store))
      pulihkanStoreDariSnapshot(store,sebelumVerify);
    return {ok:false,reason}; };
  if(link.status!=='menunggu-bayar') return fail('Link gift sudah selesai atau tidak berlaku.');
  if(now>link.expiresAt+UPLOAD_GRACE) return fail('Link gift sudah kedaluwarsa.');
  const p=parseProofText(proofText);
  if(!p.okStatus) return fail('Status pembayaran berhasil tidak terbaca di bukti.');
  if(p.amount!==link.total) return fail(`Nominal bukti ${p.amount?rp(p.amount):'tidak terbaca'} tidak sama dengan total bayar ${rp(link.total)}.`);
  if(!p.recipient) return fail('Nama penerima di bukti tidak cocok dengan QRIS streamer.');
  if(!p.paidAt || p.paidAt<link.createdAt-60000 || p.paidAt>link.expiresAt)
    return fail('Waktu pembayaran di bukti di luar masa berlaku link 5 menit.');
  if(!p.reference) return fail('Nomor referensi pembayaran tidak terbaca di bukti.');
  if(store.usedRefs.some(r=>String(r).trim().toUpperCase()
      ===p.reference)) return fail('Bukti ini sudah pernah dipakai.');
  store.usedRefs.push(p.reference); recordProof(store,p.reference,'cocok',now);
  // v168 Kunci hak suara/daftar kata sudah dipasang saat
  // link dibuat. Link lama yang belum punya kunci saja yang
  // dikunci di sini, supaya kunci aslinya tidak ditimpa.
  if(typeof link.ttsEligible!=='boolean')
    link.ttsEligible=!!(store.settings.ttsOn&&link.amount>=store.settings.minTts);
  if(!normalkanSnapshotKataTerlarang(link.bannedWordsSnapshot))
    link.bannedWordsSnapshot=[...store.bannedWords];
  else link.bannedWordsSnapshot=
    normalkanSnapshotKataTerlarang(link.bannedWordsSnapshot);
  if(!link.ttsSettings) link.ttsSettings=snapshotSuaraGift(store);
  // v234 Snapshot yang hilang tidak diisi setting terbaru:
  // bagian yang ada dipertahankan, yang hilang bawaan.
  Object.assign(link,normalkanSnapshotVideoGift(link,
    link.tab,link.amount));
  // Link lama dibuat saat link khusus selalu menyala.
  if(typeof link.manualLinkOnSnapshot!=='boolean')
    link.manualLinkOnSnapshot=true;
  // v253 Kelayakan + periode Milestone dikunci saat
  // bukti cocok, saat uang masuk: redeem sesudah Reset
  // tetap memutar gift, tidak menambah periode baru;
  // dibayar saat aktif tetap terhitung walau dimatikan
  // sebelum redeem, dibayar saat mati tidak terhitung
  // walau dinyalakan sebelum redeem.
  link.milestoneSnapshotEligible=!!store.settings.milestoneOn;
  link.milestoneEntryPeriodId=store.milestone.periodId||1;
  // v259 Subathon sama: aktif/periode/aturan/maksimal
  // dikunci bukti cocok, redeem/approve sesudah Reset
  // atau aturan berubah tidak memindahkan gift.
  link.subathonSnapshot=snapshotSubathonGift(store);
  link.proofVerifiedAt=now;
  let code; do{ code=randomCode(8); }while(store.codes[code]);
  store.codes[code]={code, linkId:link.id, issuedAt:now,
    expiresAt:now+CODE_TTL, used:false};
  link.status='terbayar'; link.code=code;
  if(!saveStore(store)){
    pulihkanStoreDariSnapshot(store,sebelumVerify);
    // Objek link yang dipegang pemanggil ikut dipulihkan,
    // bukan hanya salinan di dalam store.
    const linkPulih=store.links[link.id];
    if(linkPulih){
      for(const kunci of Object.keys(link))
        if(!(kunci in linkPulih)) delete link[kunci];
      Object.assign(link,structuredClone(linkPulih));
    }
    return {ok:false,
    reason:'Penyimpanan browser penuh; kode belum tersimpan. Jangan bayar lagi; kosongkan ruang, periksa bukti lagi.'};
  }
  return {ok:true, code, redeemPath:'#/redeem/'+code,
    expiresAt:now+CODE_TTL};
}
function redeemCode(store, code, media, now=Date.now()){
  const fail=reason=>({ok:false,reason});
  const entryMentah=store&&typeof store==='object'
      &&store.codes&&typeof store.codes==='object'
    ?store.codes[code]:null;
  const rusakKode=alasanKodeGiftRusak(entryMentah);
  if(rusakKode) return fail(rusakKode);
  const linkMentah=store.links?.[entryMentah.linkId];
  const rusakLink=alasanLinkGiftRusak(linkMentah);
  if(rusakLink) return fail(rusakLink
    .replace('kamu belum membayar dari link ini',
      'kode belum hangus'));
  ensureState(store);
  const entry=store.codes[code];
  if(!entry) return fail('Kode unik tidak dikenal.');
  if(entry.used) return fail('Kode unik sudah pernah dipakai.');
  const buktiCocok=waktuMsSah(store.links?.[entry.linkId]
    ?.proofVerifiedAt);
  if(now>entry.expiresAt
      ||(buktiCocok&&now>buktiCocok+CODE_TTL))
    return fail('Kode unik sudah kedaluwarsa.');
  const link=store.links[entry.linkId];
  if(!link||typeof link!=='object')
    return fail('Kode unik tidak dikenal.');
  // v255 Fungsi redeem menjaga sendiri: hanya link
  // terbayar dengan kode persis ini, sekali masuk antrean.
  if(link.status!=='terbayar'
      ||(link.code&&link.code!==code))
    return fail('Kode unik tidak berlaku untuk link ini.');
  if(store.queue.some(q=>q.linkId===link.id))
    return fail('Gift dari kode ini sudah masuk antrean.');
  Object.assign(link,normalkanSnapshotVideoGift(link,
    link.tab,link.amount));
  const mediaLink=String(media.mediaLink??link.mediaLink??'').trim();
  const manualLink=(link.tab==='video'||link.tab==='lagu')
    ?String(media.manualLink??link.manualLink??'').trim():'';
  const linkKhususSnapshot=typeof link.manualLinkOnSnapshot==='boolean'
    ?link.manualLinkOnSnapshot:true;
  const linkKhususSekarang=linkKhususAktif(store.settings,link.tab);
  const linkKhususBoleh=linkKhususSnapshot||linkKhususSekarang;
  // v120 Gift lagu tanpa link / link salah tidak boleh masuk
  // antrean diam-diam jadi lagu tanpa suara; kode belum hangus
  // supaya penonton bisa memperbaiki linknya.
  // v174 Aturan yang sama untuk gift video. Isi asli yang
  // sudah dibayar tetap dihormati walau Video/sumber baru
  // dimatikan; link hasil edit harus sah dan sumbernya aktif.
  if(mediaLink.length>2000)
    return {ok:false,field:'mediaLink',reason:'Link media maksimal 2.000 huruf. Kode belum hangus, perbaiki linknya dulu.'};
  const mediaBaru=(link.tab==='video'||link.tab==='lagu')
    ?parseMediaLink(mediaLink):null;
  if((link.tab==='video'||link.tab==='lagu')&&!mediaBaru)
    return {ok:false,field:'mediaLink',
      reason:`Link ${link.tab==='video'?'video':'lagu'} harus link YouTube atau TikTok yang benar. Kode belum hangus, perbaiki linknya dulu.`};
  if(link.tab==='video'
      &&(linkManualAman(mediaLink)||mediaLink)!==(linkManualAman(link.mediaLink)||String(link.mediaLink||'').trim())
      &&!sumberMediaDiizinkan(store.settings,mediaBaru))
    return {ok:false,field:'mediaLink',
      reason:`Sumber ${namaSumberMedia(mediaBaru)} sedang dimatikan streamer. Kode belum hangus, pakai link asli atau sumber yang aktif.`};
  if(mediaLink&&!linkManualAman(mediaLink))
    return {ok:false,field:'mediaLink',reason:'Link harus link publik http:// atau https://, bukan alamat lokal/privat, dan tidak boleh berisi kata sandi. Kode belum hangus, perbaiki linknya dulu.'};
  if(manualLink.length>2000||(manualLink&&!linkManualAman(manualLink)))
    return {ok:false,field:'manualLink',reason:'Link khusus harus link publik http:// atau https://, bukan alamat lokal/privat, tidak boleh berisi kata sandi, dan tidak terlalu panjang. Kode belum hangus, perbaiki link khususnya dulu.'};
  // v190 Link khusus asli yang sudah dibayar tetap dihormati.
  // Menambah/mengganti link sesudah toggle dimatikan ditolak;
  // menghapus link asli tetap boleh.
  if(link.tab==='teks'&&mediaLink
      &&(linkManualAman(mediaLink)||mediaLink)!==(linkManualAman(link.mediaLink)||String(link.mediaLink||'').trim())
      &&!linkKhususSekarang)
    return {ok:false,field:'mediaLink',
      reason:'Link khusus pesan sedang dimatikan streamer. Kode belum hangus, pakai link asli atau hapus linknya.'};
  if(manualLink&&(linkManualAman(manualLink)||manualLink)!==(linkManualAman(link.manualLink)||String(link.manualLink||'').trim())
      &&!linkKhususSekarang)
    return {ok:false,field:'manualLink',
      reason:'Link khusus sedang dimatikan streamer. Kode belum hangus, pakai link manual asli atau hapus linknya.'};
  const namaMentah=String(media.name??link.name).replace(/[\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
  if(!link.anonymous&&namaMentah.length>30)
    return {ok:false,field:'name',reason:'Nama maksimal 30 huruf. Kode belum hangus, pendekkan dulu namanya.'};
  if(link.anonymous&&media.name!==undefined&&String(media.name).trim()
      &&String(media.name).trim()!==String(link.name||'').trim()
      &&String(media.name).trim()!=='Anonim')
    return {ok:false,field:'name',reason:'Gift ini dikirim sebagai anonim, nama tampil tetap Anonim. Kode belum hangus.'};
  const name=link.anonymous?'Anonim':(namaMentah||link.name);
  // v165 Edit nama sesudah bayar menjadi emoji/simbol saja
  // ditolak dan kode belum hangus. Nama lama dari link yang
  // terlanjur emoji juga harus diperbaiki penonton di sini
  // sebelum gift masuk antrean. Anonim tampil "Anonim".
  if(!link.anonymous&&adaEmoji(name))
    return {ok:false,field:'name',reason:'Nama pengirim tidak boleh berisi emoji. Kode belum hangus, hapus emojinya dulu.'};
  if(pesanMengandungLink(name))
    return {ok:false,field:'name',reason:'Link tidak boleh di nama pengirim. Kode belum hangus, hapus link dari nama dulu.'};
  if(!namaBisaDibacakan(name))
    return {ok:false,field:'name',reason:'Nama pengirim harus berisi huruf atau angka yang bisa dibacakan, bukan emoji/simbol saja. Kode belum hangus, ubah dulu namanya.'};
  // v254 Email redeem dikunci ke email link bayar:
  // menggantinya ditolak, kode belum hangus. Report
  // hanya boleh memblokir pembayarnya, bukan email
  // pengganti orang lain.
  const emailPembayar=String(link.email||'').trim().toLowerCase();
  const email=String(media.email??link.email).trim().toLowerCase()||emailPembayar;
  if(email!==emailPembayar)
    return {ok:false,field:'email',
      reason:'Email harus sama dengan email saat bayar. Kode belum hangus.'};
  const messageMentah=bersihkanTakTerlihat(media.message??link.message).trim();
  if(messageMentah.length>150)
    return {ok:false,field:'message',reason:'Pesan maksimal 150 huruf. Kode belum hangus, pendekkan dulu pesannya.'};
  const message=messageMentah;
  // v168 Pesan wajib sebelum bayar tetap wajib sesudah
  // bayar: mengosongkan pesan saat memakai kode ditolak,
  // kode belum hangus, sama seperti edit nama/kata terlarang.
  if(!pesanTerlihat(message))
    return {ok:false,field:'message',
      reason:'Pesan wajib diisi. Kode belum hangus, isi dulu pesannya.'};
  if(adaEmoji(message))
    return {ok:false,field:'message',
      reason:'Pesan tidak boleh berisi emoji. Kode belum hangus, hapus emojinya dulu.'};
  if(adaEmoji(email))
    return {ok:false,field:'email',
      reason:'Email tidak boleh berisi emoji. Kode belum hangus, hapus emojinya dulu.'};
  if(adaEmoji(mediaLink))
    return {ok:false,field:'mediaLink',
      reason:'Link tidak boleh berisi emoji. Kode belum hangus, hapus emojinya dulu.'};
  if(adaEmoji(manualLink))
    return {ok:false,field:'manualLink',
      reason:'Link khusus tidak boleh berisi emoji. Kode belum hangus, hapus emojinya dulu.'};
  // v177 Edit sesudah bayar juga tidak boleh menyelipkan
  // link putar manual ke pesan; kode belum hangus.
  if(pesanMengandungLink(message))
    return {ok:false,field:'message',
      reason:alasanLinkDiPesan(link.tab,true,linkKhususBoleh,store.account?.language)};
  if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    return {ok:false,field:'email',reason:'Email belum benar. Kode belum hangus, periksa lagi email kamu.'};
  if(store.blockedEmails.includes(email)
      ||store.blockedEmails.includes(String(link.email||'').trim().toLowerCase()))
    return fail('Email ini diblokir permanen karena bukti pembayaran palsu.');
  // v147 Nama tampil hasil edit sesudah bayar diperiksa, bukan
  // hanya nama lama dari link. Isi asli memakai daftar saat
  // bayar; bagian yang diubah memakai daftar terbaru.
  const asli={name:link.anonymous?'Anonim':link.name,
    message:String(link.message||'').trim(),
    mediaLink:String(link.mediaLink||'').trim(),
    manualLink:String(link.manualLink||'').trim()};
  // v173 Kata snapshot yang sudah dicabut streamer dari
  // daftar sekarang tidak lagi menolak isi asli penonton.
  const snapshotMentah=normalkanSnapshotKataTerlarang(
    link.bannedWordsSnapshot)??store.bannedWords;
  const snapshotTambahan=snapshotMentah
    .filter(w=>store.bannedWords.some(c=>
      typeof c==='string'
      &&normalizeWord(c)===normalizeWord(w)));
  const snapshot=[...DEFAULT_BANNED,...snapshotTambahan];
  // v171 Isi asli yang terlanjur kena kata snapshot bisa
  // diperbaiki penonton menjadi bersih sesudah bayar.
  // Kolom yang diubah diperiksa daftar snapshot+terbaru;
  // kolom yang tidak diubah hanya snapshot, jadi kata baru
  // streamer tidak menolak isi asli sesudah uang masuk.
  const kolomAkhir=[
    {field:'name',label:'Nama',nilai:name,asli:asli.name},
    {field:'message',label:'Pesan',nilai:message,asli:asli.message},
    {field:'mediaLink',label:'Link',
      nilai:teksLinkUntukKataTerlarang(mediaLink),
      asli:teksLinkUntukKataTerlarang(asli.mediaLink)},
    {field:'manualLink',label:'Link khusus',
      nilai:teksLinkUntukKataTerlarang(manualLink),
      asli:teksLinkUntukKataTerlarang(asli.manualLink)},
    {field:'email',label:'Email',nilai:email.split('@')[0],
      asli:String(link.email||'').split('@')[0]},
    {field:'mediaLink',label:'Link',nilai:link.title||'',asli:link.title||''},
    {field:'mediaLink',label:'Link',nilai:link.artist||'',asli:link.artist||''}];
  // v207 Error sesudah bayar juga menunjuk kolomnya; kode
  // tidak hangus dan penonton bisa memperbaiki kolom itu.
  const kolomKena=kolomAkhir.find(({nilai,asli:nilaiAsli})=>
    nilai!==nilaiAsli
      ? findBannedInWords([...snapshot,...store.bannedWords],nilai)
      : findBannedInWords(snapshot,nilai));
  if(kolomKena)
    return {ok:false,field:kolomKena.field,
      reason:`${kolomKena.label} mengandung kata terlarang. Kode belum hangus, ubah dulu isinya.`};
  const sebelumRedeem=structuredClone(store);
  entry.used=true; link.status='masuk-antrean';
  const item=enqueueGift(store,{tab:link.tab,amount:link.amount,total:link.total,
    // v165 Nama asli lama yang hanya emoji tidak ditinggalkan
    // di Pendukung; pakai nama perbaikan, atau Anonim.
    name,realName:(link.anonymous
      ||(namaBisaDibacakan(link.name)&&!adaEmoji(link.name)))
      ?link.name:name,
    anonymous:!!link.anonymous,email,payerEmail:emailPembayar,
    hideEmail:link.hideEmail,message,title:link.title||'',artist:link.artist||'',
    ttsEligible:link.ttsEligible,ttsSettings:link.ttsSettings||null,
    textDurationSeconds:link.textDurationSeconds,
    durationSeconds:link.durationSeconds,
    autoplayLimitSnapshot:link.autoplayLimitSnapshot,
    videoSettings:link.videoSettings||null,
    mediaLink:linkManualAman(mediaLink)||'',manualLink:linkManualAman(manualLink)||'',
    manualLinkOnSnapshot:linkKhususBoleh,
    milestoneSnapshotEligible:
      typeof link.milestoneSnapshotEligible==='boolean'
        ?link.milestoneSnapshotEligible:undefined,
    milestoneEntryPeriodId:
      link.milestoneEntryPeriodId??undefined,
    subathonSnapshot:link.subathonSnapshot??undefined,
    subathonLewat:link.subathonLewat?true:undefined,
    linkId:link.id},now);
  const position=store.queue.filter(q=>q.queue===item.queue).length;
  if(item.simpanLokal===false){
    pulihkanStoreDariSnapshot(store,sebelumRedeem);
    return {ok:false,item:null,position:0,
    reason:'Penyimpanan browser penuh; gift belum masuk antrean. Kode belum hangus; kosongkan ruang, kirim lagi.'};
  }
  return {ok:true, item, position};
}
function proofExample(link, paidAt=new Date()){
  const pad=n=>String(n).padStart(2,'0');
  const stamp=`${paidAt.getFullYear()}-${pad(paidAt.getMonth()+1)}-${pad(paidAt.getDate())} ${pad(paidAt.getHours())}:${pad(paidAt.getMinutes())}:${pad(paidAt.getSeconds())}`;
  return `Pembayaran QRIS Berhasil\n${stamp}\nTotal ${rp(link.total)}\nPenerima ${MERCHANT.name}\nNo. Referensi CONTOH${link.id.toUpperCase()}`;
}


function notice(text,kelas=''){ return `<div class="notice${kelas?' '+kelas:''}" role="status">${esc(text)}</div>`; }
// v143 Pemberitahuan hasil Simpan mengambang saja (user
// 2026-12-28): tidak ada tulisan di bawah tombol lagi.
// Koreksi user: pemberitahuannya tetap dekat tombol yang
// memberi sebab pemberitahuan itu keluar sesudah disetujui,
// pas di tengah tombol itu, bukan di tengah layar. Kartunya
// menempel di body, jadi render ulang sesudah simpan tidak
// menghapusnya; hilang sendiri dan bisa ditutup tombol ×.
// v123 Form Overlay yang isianya belum disimpan: render dari tab
// lain/sinkron sesi tidak boleh menghapusnya diam-diam.
let overlayDraftForms=new Set(), contohAlertTimer=null;
let pemilikDraftOverlay=null;
function pemilikAkunKini(){
  try{ const akun=loadStore().account||{};
    // Email stabil sebelum/sesudah id server terisi.
    return String(akun.email||akun.id||'lokal')
      .trim().toLowerCase(); }
  catch(e){ return 'lokal'; }
}
function draftOverlayAkunLain(){
  return !!pemilikDraftOverlay
    &&pemilikDraftOverlay!==pemilikAkunKini();
}
function buangDraftOverlayAkunLain(){
  if(!draftOverlayAkunLain()) return false;
  overlayDraftForms.clear(); formSimpanAwal.clear();
  pemilikDraftOverlay=null; hapusDrafOverlaySesiLama();
  return true;
}
// v245 Pemilik draft dibersihkan begitu tidak ada draft
// hidup: pemilik basi akun A dulu membuat draft akun B
// yang baru dibuat ikut terbuang saat tab lain mengubah
// terkumpul, hilang diam-diam tanpa pemberitahuan.
function bersihkanPemilikDraftBilaKosong(){
  if(!overlayDraftForms.size) pemilikDraftOverlay=null;
}
// v131 Draft Overlay: nilai awal tiap form dibandingkan dengan
// isian sekarang untuk peringatan keluar dan tombol Simpan
// nonaktif/aktif. v143 Info "Belum disimpan" dihapus (user
// 2026-12-28): tombol Simpan yang aktif sudah cukup jadi tanda
// ada perubahan, tidak perlu tulisan tambahan. Sesudah Simpan
// disetujui dan berhasil, tombol nonaktif lagi sampai ada
// perubahan baru, di Overlay maupun Profil/wallet/tampilan.
let formSimpanAwal=new Map(), timerStatusTesPengaturan=null;
// v240 Keputusan user 2026-12-30 membalik v218: refresh
// kembali ke keadaan sebelum diubah. Draft Overlay hanya
// hidup di memori selama halaman ini hidup (pindah submenu,
// render ulang, sinkron tab lain, konfirmasi keluar nav/
// Back/Keluar tetap dijaga); tidak ditulis ke sessionStorage,
// jadi perubahan belum disimpan hilang sesudah refresh dan
// form tampil dari nilai tersimpan. Kunci draft sesi lama
// v218 dibersihkan supaya tidak hidup lagi.
const KUNCI_DRAF_OVERLAY_LAMA='cekringan-draf-overlay-v218:';
function hapusDrafOverlaySesiLama(){
  if(typeof sessionStorage==='undefined') return;
  try{
    for(let i=sessionStorage.length-1;i>=0;i--){
      const k=sessionStorage.key(i);
      if(k&&k.startsWith(KUNCI_DRAF_OVERLAY_LAMA))
        sessionStorage.removeItem(k);
    }
  }catch(e){}
}
function kelasFormOverlay(form){
  return [...form.classList].find(c=>c.endsWith('-form'))||'';
}
function tandaTanganForm(form){
  return JSON.stringify([...form.querySelectorAll('input[name],select[name],textarea[name]')]
    .filter(el=>el.type!=='file'&&!el.hasAttribute('data-subathon-calc'))
    .map(el=>[el.name,el.type==='checkbox'||el.type==='radio'?el.checked
      :el.name==='ttsVoice'?nilaiSuaraFormEl(el)
      // v252 Judul Milestone dinilai bersihnya: spasi ekor/
      // dobel yang bersihnya sama tersimpan bukan draft
      // hantu (Simpan aktif + keluar ditahan).
      :el.name==='title'&&form.classList.contains('milestone-form')
        ?judulMilestoneBersih(el.value)
      :el.name==='title'&&form.classList.contains('subathon-form')
        ?judulSubathonBersih(el.value)
      :form.classList.contains('subathon-form')
          &&['ruleAmount','ruleMinutes','maxAddedMinutes',
            'startMinutes'].includes(el.name)
        ?String(parseNominalKetat(el.value)??el.value.trim())
      :el.name==='target'&&form.classList.contains('milestone-form')
        ?(el.value.trim()===''?''
          :String(parseNominalKetat(el.value)??el.value.trim()))
      :el.name==='songListMax'&&/^\d+$/.test(el.value.trim())
        ?String(Number(el.value)):el.value]));
}
function perbaruiTombolSimpan(form,awal=false){
  const kelas=kelasFormOverlay(form);
  if(!kelas) return;
  if(awal&&!overlayDraftForms.has(kelas))
    formSimpanAwal.set(kelas,tandaTanganForm(form));
  const berubah=formSimpanAwal.get(kelas)!==tandaTanganForm(form);
  // Draft hanya dilacak untuk peringatan keluar Overlay;
  // Profil/wallet/tampilan cukup tombol Simpannya.
  if(form.closest('.overlay-panel')){
    if(berubah){
      // Draft pertama yang hidup milik akun kini, bukan
      // pemilik basi dari draft lama yang sudah selesai.
      if(!overlayDraftForms.size||!pemilikDraftOverlay)
        pemilikDraftOverlay=pemilikAkunKini();
      overlayDraftForms.add(kelas); }
    else{ overlayDraftForms.delete(kelas);
      bersihkanPemilikDraftBilaKosong(); }
    // v240 Perubahan hanya di memori halaman ini; refresh
    // mengembalikan form ke nilai tersimpan.
  }
  // v143 Simpan nonaktif bila belum ada perubahan, supaya tidak
  // bisa dipencet berkali-kali tanpa mengubah apa pun. Sesudah
  // simpan ke server gagal, Simpan aktif lagi untuk coba lagi
  // walau isian sudah dikembalikan seperti semula.
  // v247 Draft dikembalikan persis nilai tersimpan
  // sesudah gagal: tidak ada yang perlu disimpan lagi,
  // tanda gagal lama tidak membuat Simpan tetap aktif.
  if(!berubah) delete form.dataset.simpanGagal;
  const tombolSimpan=form.querySelector('button[type="submit"]');
  if(tombolSimpan&&form.dataset.menyimpan!=='1')
    tombolSimpan.disabled=!berubah&&form.dataset.simpanGagal!=='1';
}
// Simbol mata yang sama dipakai tombol kata sandi dan tombol
// sembunyikan/tampilkan link, supaya tidak ada salinan simbol.
const EYE_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.1 12.4a1 1 0 0 1 0-.8C3.6 7.7 7.3 5 12 5s8.4 2.7 9.9 6.6a1 1 0 0 1 0 .8C20.4 16.3 16.7 19 12 19s-8.4-2.7-9.9-6.6Z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.2A9.8 9.8 0 0 1 12 5c4.7 0 8.4 2.7 9.9 6.6a1 1 0 0 1 0 .8 11.4 11.4 0 0 1-3.4 4.1M6.6 6.9A11.3 11.3 0 0 0 2.1 11.6a1 1 0 0 0 0 .8C3.6 16.3 7.3 19 12 19c1.5 0 2.9-.3 4.2-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
// v140 Link overlay dan Kontrol Live bisa disembunyikan dari
// layar (misalnya saat streamer menunjukkan layar ke penonton).
// Tombolnya simbol mata saja tanpa teks terlihat; nama tombol
// tetap ada untuk pembaca layar dan petunjuk saat diarahkan.
// Titiknya tetap, tidak mengikuti panjang link/token. Keadaan
// sembunyi diingat selama halaman sesi ini digambar ulang;
// Salin link dan Buka tetap bekerja saat link disembunyikan.
const LINK_TERSEMBUNYI='••••••••••••••••';
// v141 Link overlay dan Kontrol Live bawaan tertutup
// (pilihan user 2026-12-28): membuka Overlay Umum saat live
// tidak langsung memperlihatkan link khusus streamer.
// Simbol mata menampilkan; Salin dan Buka tetap bekerja.
let linkTersembunyi=new Set(['overlay','kontrol']);
// v143 Link yang ditampilkan tidak tampil terus selama sesi:
// tertutup lagi sesudah 30 detik atau saat meninggalkan
// Overlay Umum, supaya tidak tidak sengaja terlihat penonton
// saat streamer menunjukkan layar.
const LINK_TAMPIL_MS=30000;
let timerLinkTampil={};
function aturLinkTersembunyi(jenis,tersembunyi){
  if(tersembunyi) linkTersembunyi.add(jenis);
  else linkTersembunyi.delete(jenis);
  return linkTersembunyi.has(jenis);
}
function perbaruiTampilanLink(jenis){
  if(typeof document==='undefined') return;
  const btn=document.querySelector(`[data-toggle-link="${jenis}"]`);
  const card=btn?.closest('.link-bagian')||btn?.closest('.card');
  const teks=card?.querySelector('[data-link-teks]');
  if(!btn||!teks) return;
  const tersembunyi=linkTersembunyi.has(jenis);
  const url=card.querySelector('[data-copy-link]')?.dataset.copyLink||'';
  teks.textContent=tersembunyi?LINK_TERSEMBUNYI:url;
  if(tersembunyi) teks.setAttribute('aria-hidden','true');
  else teks.removeAttribute('aria-hidden');
  btn.innerHTML=tersembunyi?EYE_SVG:EYE_OFF_SVG;
  btn.setAttribute('aria-pressed',String(!tersembunyi));
  const enLink=loadStore().account.language==='en';
  const labelLink=enLink
    ?(btn.dataset.linkLabel==='link Kontrol Live'
      ?'Live Control link':'OBS overlay link')
    :btn.dataset.linkLabel;
  const namaTombol=(tersembunyi
    ?(enLink?'Show ':'Tampilkan ')
    :(enLink?'Hide ':'Sembunyikan '))+labelLink;
  btn.setAttribute('aria-label',namaTombol);
  btn.title=namaTombol;
}
function jadwalkanLinkTertutup(jenis){
  clearTimeout(timerLinkTampil[jenis]);
  if(linkTersembunyi.has(jenis)) return;
  timerLinkTampil[jenis]=setTimeout(()=>{
    aturLinkTersembunyi(jenis,true);
    perbaruiTampilanLink(jenis);
  },LINK_TAMPIL_MS);
}
function sembunyikanSemuaLink(){
  for(const jenis of ['overlay','kontrol']){
    clearTimeout(timerLinkTampil[jenis]);
    aturLinkTersembunyi(jenis,true);
    perbaruiTampilanLink(jenis);
  }
}
function linkBoxHtml(jenis,label,url){
  const tersembunyi=linkTersembunyi.has(jenis);
  const enLink=loadStore().account.language==='en';
  const labelLink=enLink
    ?(label==='link Kontrol Live'?'Live Control link':'OBS overlay link')
    :label;
  const namaTombol=(tersembunyi
    ?(enLink?'Show ':'Tampilkan ')
    :(enLink?'Hide ':'Sembunyikan '))+labelLink;
  return `<div class="link-box link-box-aksi"><span class="link-teks" id="link-${jenis}" data-link-teks="${jenis}"${tersembunyi?' aria-hidden="true"':''}>${tersembunyi?LINK_TERSEMBUNYI:esc(url)}</span><button class="btn ghost btn-small link-toggle" type="button" data-toggle-link="${jenis}" data-link-label="${esc(label)}" aria-controls="link-${jenis}" aria-pressed="${!tersembunyi}" aria-label="${esc(namaTombol)}" title="${esc(namaTombol)}">${tersembunyi?EYE_SVG:EYE_OFF_SVG}</button></div>`;
}
let timerPemberitahuanMengambang=null;
let bersihkanPemberitahuanMengambang=null;
let pemilikPemberitahuanMengambang=null;
// Jangkar pemberitahuan adalah tombol/kontrol penyebabnya.
// Posisinya ditangkap sebelum render ulang: sesudah render,
// tombol lama bisa sudah lepas dari halaman, tetapi letak
// tombol barunya sama, jadi pemberitahuan tetap dekat dan
// pas di tengah tombol itu. Bila tombolnya masih ada,
// posisinya mengikuti tombol saat halaman digeser/diubah.
function tangkapJangkarPemberitahuan(jangkar){
  if(!jangkar||typeof document==='undefined') return null;
  if(jangkar.el||Number.isFinite(jangkar.left)) return jangkar;
  const el=typeof jangkar==='string'
    ? document.querySelector(jangkar) : jangkar;
  if(!el?.getBoundingClientRect) return null;
  const r=el.getBoundingClientRect();
  return {el,left:r.left+window.scrollX,top:r.top+window.scrollY,
    width:r.width,height:r.height};
}
function jangkarDariSelector(selector){
  if(typeof document==='undefined') return null;
  const wadah=document.querySelector(selector);
  if(!wadah) return null;
  return wadah.matches?.('button,select,input') ? wadah
    : wadah.querySelector('button[type="submit"]');
}
// v209 Batas bawah kartu mengambang: nav bawah HP tidak
// ditimpa pemberitahuan/konfirmasi.
function batasBawahMengambang(){
  if(typeof document==='undefined') return window.innerHeight-12;
  const nav=document.querySelector('.sidebar');
  if(nav){ const cs=getComputedStyle(nav), r=nav.getBoundingClientRect();
    if(cs.position==='fixed'&&r.bottom>=window.innerHeight-2&&r.top>window.innerHeight/2)
      return Math.max(12,window.innerHeight-r.height-12); }
  return window.innerHeight-12;
}
// v210 Reset bisa memanjangkan form sampai baris Reset/Simpan
// terdorong ke belakang nav bawah HP; gulir baris itu ke
// pandangan dulu (instant, supaya pemberitahuan tidak tertutup
// di tengah guliran halus) sebelum pemberitahuan ditampilkan.
function gulirBarisResetSimpan(form){
  const baris=form?.querySelector('.overlay-save-row');
  if(!baris||typeof window==='undefined') return;
  const r=baris.getBoundingClientRect(), batas=batasBawahMengambang();
  const geser=r.bottom>batas ? r.bottom-batas
    : (r.top<12 ? r.top-12 : 0);
  if(geser) window.scrollBy({top:geser,behavior:'instant'});
}
function tampilkanPemberitahuanMengambang(pesan,kelas='',ms=5000,jangkar=null){
  if(typeof document==='undefined') return;
  document.querySelectorAll('.pemberitahuan-mengambang')
    .forEach(el=>el.remove());
  clearTimeout(timerPemberitahuanMengambang);
  bersihkanPemberitahuanMengambang?.();
  bersihkanPemberitahuanMengambang=null;
  const tertangkap=tangkapJangkarPemberitahuan(jangkar);
  // v252 Pemberitahuan yang sedang tampil terikat akun/
  // bahasa saat dibuat, sama seperti hasil tertunda dan
  // konfirmasi: ganti akun/bahasa di tab lain menutupnya,
  // tidak tertinggal basi di panel akun baru.
  pemilikPemberitahuanMengambang={
    pemilik:pemilikAkunKini(),
    bahasa:loadStore().account.language||'id'};
  const el=document.createElement('div');
  el.className='pemberitahuan-mengambang'+(kelas?' '+kelas:'');
  el.setAttribute('role',kelas==='gagal'?'alert':'status');
  el.innerHTML=`<span>${esc(pesan)}</span>`
    +`<button type="button" aria-label="${loadStore().account.language==='en'?'Close notice':'Tutup pemberitahuan'}" title="${loadStore().account.language==='en'?'Close':'Tutup'}">×</button>`;
  document.body.appendChild(el);
  const posisikan=()=>{
    const lebar=el.offsetWidth, tinggi=el.offsetHeight;
    let kiri,atas,arah='atas',tengahX;
    if(tertangkap){
      const r=tertangkap.el?.isConnected
        ? tertangkap.el.getBoundingClientRect()
        : {left:tertangkap.left-window.scrollX,
           top:tertangkap.top-window.scrollY,
           width:tertangkap.width,height:tertangkap.height,
           right:tertangkap.left-window.scrollX+tertangkap.width,
           bottom:tertangkap.top-window.scrollY+tertangkap.height};
      tengahX=r.left+r.width/2;
      // v250 Jangkar di bawah lipatan layar HP (tombol
      // Simpan panel panjang) tidak membuang pemberitahuan
      // sebelum terlihat: pemberitahuan dijepit tetap di
      // dalam layar di atas nav bawah, panah menunjuk ke
      // arah tombolnya. Hasil simpan tertunda yang gagal
      // paling merugikan bila hilang diam-diam.
      arah=r.top>=tinggi+16
        ||batasBawahMengambang()-r.bottom<r.top ? 'atas' : 'bawah';
      atas=arah==='atas' ? r.top-tinggi-10 : r.bottom+10;
    }else{
      tengahX=window.innerWidth/2;
      atas=(window.innerHeight-tinggi)/2;
    }
    kiri=Math.min(Math.max(12,tengahX-lebar/2),
      Math.max(12,window.innerWidth-lebar-12));
    atas=Math.min(Math.max(12,atas),
      Math.max(12,batasBawahMengambang()-tinggi));
    el.dataset.arah=arah;
    el.style.left=kiri+'px';
    el.style.top=atas+'px';
    el.style.setProperty('--panah-x',
      Math.min(Math.max(18,tengahX-kiri),Math.max(18,lebar-18))+'px');
  };
  const tutup=()=>{
    // v207 Tutup dengan keyboard/timer: fokus kembali ke
    // tombol penyebab yang masih terhubung, bukan ke body.
    const fokusDiDalam=el.contains(document.activeElement);
    clearTimeout(timerPemberitahuanMengambang);
    window.removeEventListener('resize',posisikan);
    window.removeEventListener('scroll',posisikan,true);
    if(bersihkanPemberitahuanMengambang===tutup)
      bersihkanPemberitahuanMengambang=null;
    pemilikPemberitahuanMengambang=null;
    el.remove();
    // v210 Jangkar bisa sudah nonaktif (Simpan/Reset sesudah
    // berhasil): focus() ke tombol disabled adalah no-op dan
    // fokus jatuh ke awal halaman. Kembalikan ke baris
    // Reset/Simpan, lalu jangkar aktif, lalu formnya.
    if(fokusDiDalam){
      const jangkarEl=tertangkap?.el?.isConnected?tertangkap.el:null;
      const baris=jangkarEl?.closest('.overlay-save-row,.overlay-btns');
      const tujuan=baris
        ||(jangkarEl&&!jangkarEl.disabled?jangkarEl:null)
        ||jangkarEl?.closest('form');
      if(tujuan){
        if(tujuan!==jangkarEl) tujuan.setAttribute('tabindex','-1');
        tujuan.focus({preventScroll:true});
      }
    }
  };
  bersihkanPemberitahuanMengambang=tutup;
  window.addEventListener('resize',posisikan);
  window.addEventListener('scroll',posisikan,true);
  el.querySelector('button').addEventListener('click',()=>{const fokusSebelum=document.activeElement;tutup();if(fokusSebelum===el.querySelector('button')||!document.activeElement||document.activeElement===document.body) tertangkap?.el?.focus?.({preventScroll:true});});
  posisikan();
  if(ms>0) timerPemberitahuanMengambang=setTimeout(tutup,ms);
}
// v207 Pemberitahuan hasil ditutup saat pindah submenu:
// jangkarnya di panel tersembunyi, panahnya menunjuk kosong.
function tutupPemberitahuanMengambang(){
  bersihkanPemberitahuanMengambang?.();
  bersihkanPemberitahuanMengambang=null;
  pemilikPemberitahuanMengambang=null;
  if(typeof document!=='undefined')
    document.querySelectorAll('.pemberitahuan-mengambang')
      .forEach(el=>el.remove());
}
function tutupPemberitahuanBasi(){
  const o=pemilikPemberitahuanMengambang;
  if(!o) return false;
  if(o.pemilik!==pemilikAkunKini()
      ||o.bahasa!==(loadStore().account.language||'id')){
    tutupPemberitahuanMengambang();
    return true;
  }
  return false;
}
// v227 Simpan yang sedang menunggu server tidak boleh
// ditinggal keluar/sign-out dengan janji perubahan hilang,
// dan hasilnya tidak boleh mendarat di panel tersembunyi
// sesudah pindah subtab: hasil ditahan sampai panelnya
// tampil lagi, fokus tidak diarahkan ke panel tersembunyi.
const formSedangMenyimpan=new Set();
const pemberitahuanSimpanTertunda=new Map();
function formPanelTersembunyi(form){
  return !!form?.closest?.('[hidden]');
}
function tampilkanPemberitahuanSimpanTertunda(){
  for(const [selector,info] of pemberitahuanSimpanTertunda){
    // v249 Hasil simpan tertunda kedaluwarsa seumur tampil
    // normalnya (sukses 5 detik, gagal 10 detik): diam di
    // submenu lain melewati umur itu, kembali ke panelnya
    // tidak memunculkan pemberitahuan basi seolah baru
    // saja menyimpan.
    const umurTampil=info.jenis==='gagal'?10000:5000;
    // v251 Hasil simpan akun/bahasa lain tidak tampil di
    // panel akun kini: simpan selesai saat panel
    // tersembunyi lalu akun berganti di tab lain.
    if((info.pemilik&&info.pemilik!==pemilikAkunKini())
        ||(info.bahasa
          &&info.bahasa!==(loadStore().account.language||'id'))){
      pemberitahuanSimpanTertunda.delete(selector);
      continue;
    }
    if(info.pada&&Date.now()-info.pada>umurTampil){
      pemberitahuanSimpanTertunda.delete(selector);
      continue;
    }
    const form=document.querySelector(selector);
    if(!form||formPanelTersembunyi(form)) continue;
    pemberitahuanSimpanTertunda.delete(selector);
    tampilkanPemberitahuanMengambang(info.pesan,info.jenis,
      info.jenis==='gagal'?10000:5000,
      form.querySelector('button[type="submit"]'));
  }
}
function beriTahuTersimpan(selector,pesan='Berhasil disimpan.',renderUlang=true,perbaruiAwal=true,jangkar=null){
  // v243 User: teks Berhasil disimpan buat sama di semua
  // tombol Simpan. Satu jalur ini yang dipakai semuanya:
  // teks persis sama, mengambang dekat pas di tengah
  // tombol penyebabnya, hilang sendiri 5 detik, Simpan
  // nonaktif sesudahnya, dan tidak ada kotak hasil besar
  // di bawah tombol.
  const simpanSama=pesan==='Berhasil disimpan.';
  if(simpanLokalGagal){
    beriTahuGagal(selector,teksGagalSimpanLokal(
      loadStore().account.language==='en'),jangkar);
    return;
  }
  if(loadStore().account.language==='en')
    pesan={'Berhasil disimpan.':'Saved.',
      'Berhasil diubah.':'Changed.','Berhasil dihapus.':'Deleted.',
      'Berhasil direset.':'Reset.','Berhasil dicabut.':'Revoked.'}[pesan]||pesan;
  const formTersembunyi=document.querySelector(selector);
  if(formTersembunyi?.tagName==='FORM'
      &&formPanelTersembunyi(formTersembunyi)){
    const kelas=kelasFormOverlay(formTersembunyi);
    if(kelas){
      overlayDraftForms.delete(kelas);
      bersihkanPemilikDraftBilaKosong();
      formSimpanAwal.set(kelas,tandaTanganForm(formTersembunyi));
    }
    delete formTersembunyi.dataset.simpanGagal;
    const hasilTersembunyi=formTersembunyi
      .querySelector('.form-result');
    if(hasilTersembunyi) hasilTersembunyi.innerHTML='';
    formTersembunyi.dataset.tetapNonaktifSimpan='1';
    const tombol=formTersembunyi
      .querySelector('button[type="submit"]');
    if(tombol) tombol.disabled=true;
    pemberitahuanSimpanTertunda.set(selector,
      {pesan,jenis:'sukses',pada:Date.now(),
        pemilik:pemilikAkunKini(),
        bahasa:loadStore().account.language||'id'});
    return;
  }
  // Tangkap tombol penyebabnya sebelum render ulang melepasnya.
  let tertangkap=tangkapJangkarPemberitahuan(
    jangkar||jangkarDariSelector(selector));
  if(renderUlang){
    // v173 Sesudah simpan berhasil draft form itu selesai:
    // tanda tangan awal diambil ulang dari isian tersimpan,
    // jadi Simpan nonaktif lagi sampai ada perubahan baru.
    const formAwal=document.querySelector(selector);
    const kelasAwal=formAwal?.tagName==='FORM'
      ?kelasFormOverlay(formAwal):'';
    if(kelasAwal){
      overlayDraftForms.delete(kelasAwal);
      bersihkanPemilikDraftBilaKosong();
      formSimpanAwal.delete(kelasAwal);
    }
    render();
    const formSesudahRender=document.querySelector(selector);
    const hasilBaru=formSesudahRender?.querySelector('.form-result');
    if(hasilBaru) hasilBaru.innerHTML='';
    if(simpanSama&&formSesudahRender?.tagName==='FORM'){
      const tombolBaru=formSesudahRender
        .querySelector('button[type="submit"]');
      if(tombolBaru) tombolBaru.disabled=true;
    }
    // Tanpa tombol khusus, pakai tombol Simpan baru sesudah
    // render supaya pemberitahuan mengikuti tombol yang hidup.
    if(!jangkar) tertangkap=tangkapJangkarPemberitahuan(
      jangkarDariSelector(selector))||tertangkap;
    // v207 Jangkar lama lepas sesudah render: cari pengganti
    // sejenis di form baru supaya pemberitahuan pas di tengah
    // tombol penyebab dan fokus tutupnya hidup.
    if(tertangkap?.el&&!tertangkap.el.isConnected){
      const formBaru2=document.querySelector(selector);
      let pengganti=null;
      const dataAttrs=[...tertangkap.el.attributes||[]]
        .filter(a=>a.name.startsWith('data-'));
      for(const a of dataAttrs){
        pengganti=formBaru2?.querySelector(
          `[${a.name}="${CSS.escape(a.value)}"]`);
        if(pengganti) break;
      }
      if(!pengganti&&tertangkap.el.type==='submit')
        pengganti=formBaru2?.querySelector('button[type="submit"]');
      if(pengganti) tertangkap=tangkapJangkarPemberitahuan(pengganti)
        ||tertangkap;
    }
    const formBaru=document.querySelector(selector);
    const barisSimpan=formBaru?.querySelector('.overlay-save-row');
    // v205 Fokus sesudah Simpan berhasil tetap di baris
    // Reset/Simpan, bukan jatuh ke Reset yang masih aktif:
    // Enter tak sengaja berikutnya tidak membuka Reset.
    const tujuanFokus=barisSimpan||formBaru;
    if(tujuanFokus) tujuanFokus.setAttribute('tabindex','-1');
    tujuanFokus?.focus({preventScroll:true});
  }else{
    const form=document.querySelector(selector);
    const hasilForm=form?.querySelector('.form-result');
    if(hasilForm) hasilForm.innerHTML='';
    if(perbaruiAwal&&form?.tagName==='FORM'){
      formSimpanAwal.set(kelasFormOverlay(form),tandaTanganForm(form));
      delete form.dataset.simpanGagal;
      const tombol=form.querySelector('button[type="submit"]');
      if(tombol) tombol.disabled=true;
    }
  }
  tampilkanPemberitahuanMengambang(pesan,'sukses',5000,tertangkap);
}
// Teks merah kesalahan letaknya rapat di bawah kolom yang salah,
// bukan menggantung di bawah tombol Simpan. Berlaku semua form
// pengaturan yang validasinya menyebut kolomnya.
function bersihkanErrorKolom(form){
  // v200 Error statis (placeholder di markup) tidak ikut
  // terhapus; kalau terhapus, ketik tidak sah berikutnya
  // kehilangan teks alasannya sampai render ulang.
  form.querySelectorAll('.field-error:not([data-static-error])')
    .forEach(el=>el.remove());
  form.querySelectorAll('[data-static-error]').forEach(el=>{
    el.textContent=''; el.hidden=true;
    // v244 Error dibersihkan = petunjuk kolomnya kembali,
    // tidak tertinggal sembunyi dari error emoji lama.
    const petunjuk=el.closest('label')
      ?.querySelector('.field-hint');
    if(petunjuk) petunjuk.hidden=false;
  });
  form.querySelectorAll('[aria-invalid="true"]').forEach(el=>{
    el.removeAttribute('aria-invalid');
    el.classList.remove('input-tidak-sah');
    if(el.dataset.describedbyAwal!==undefined){
      if(el.dataset.describedbyAwal)
        el.setAttribute('aria-describedby',el.dataset.describedbyAwal);
      else el.removeAttribute('aria-describedby');
      delete el.dataset.describedbyAwal;
    }
  });
}
function tampilkanErrorKolom(form,valid,opsi={}){
  // v208 Error validasi tampil = tidak sedang mengirim:
  // penjaga submit dilepas supaya perbaiki-lalu-submit-ulang
  // cepat tidak diabaikan diam-diam.
  delete form.dataset.mengirim;
  if(!opsi.janganBersihkan) bersihkanErrorKolom(form);
  const hasil=form.querySelector('.form-result');
  if(hasil&&!opsi.janganBersihkan) hasil.innerHTML='';
  const namaKolom={amount:'custom',mediaLink:'link'}[valid.field]
    ||valid.field;
  const daftarKolom=[...form.querySelectorAll(`[name="${namaKolom}"]`)];
  const kolom=daftarKolom[Math.min(valid.fieldIndex||0,Math.max(0,daftarKolom.length-1))]
    || form.querySelector(`[data-item-field="${valid.field}"] input`);
  const wadah=kolom && (kolom.closest('.item-col') || kolom.closest('label'));
  if(!wadah){ if(hasil) hasil.innerHTML=`<p class="error" role="alert">${esc(valid.reason)}</p>`; return; }
  const errorStatis=wadah.querySelector('[data-static-error]');
  if(errorStatis){
    if(errorStatis.textContent!==valid.reason)
      errorStatis.textContent=valid.reason;
    errorStatis.hidden=false;
    const petunjuk=wadah.querySelector('.field-hint');
    if(petunjuk) petunjuk.hidden=true;
    if(kolom){
      if(kolom.dataset.describedbyAwal===undefined)
        kolom.dataset.describedbyAwal=kolom.getAttribute('aria-describedby')||'';
      const awal=kolom.dataset.describedbyAwal.split(/\s+/)
        .filter(id=>id&&id!==errorStatis.id).join(' ');
      kolom.dataset.describedbyAwal=awal;
      kolom.setAttribute('aria-describedby',
        (awal?awal+' ':'')+errorStatis.id);
      kolom.setAttribute('aria-invalid','true');
      kolom.classList.add('input-tidak-sah');
      {
        const bersihkanStatis=()=>{
          errorStatis.textContent=''; errorStatis.hidden=true;
          if(petunjuk) petunjuk.hidden=false;
          kolom.removeAttribute('aria-invalid');
          kolom.classList.remove('input-tidak-sah');
          if(kolom.dataset.describedbyAwal!==undefined){
            if(kolom.dataset.describedbyAwal)
              kolom.setAttribute('aria-describedby',kolom.dataset.describedbyAwal);
            else kolom.removeAttribute('aria-describedby');
            delete kolom.dataset.describedbyAwal;
          }
        };
        kolom.addEventListener('input',bersihkanStatis,{once:true});
        kolom.addEventListener('change',bersihkanStatis,{once:true});
        if(opsi.fokus!==false){
          errorStatis.scrollIntoView({block:'center',behavior:'instant'});
          kolom.focus({preventScroll:true});
        }
      }
    }
    return;
  }
  const teks=document.createElement('p');
  teks.className='error field-error'; teks.dataset.fieldError=valid.field||'';
  if(valid.field==='consent') form.dataset.consentPernahError='1'; teks.setAttribute('role','alert'); teks.id='error-'+Math.random().toString(36).slice(2,8); if(kolom){ if(kolom.dataset.describedbyAwal===undefined) kolom.dataset.describedbyAwal=kolom.getAttribute('aria-describedby')||''; const awal=kolom.dataset.describedbyAwal.split(/\s+/).filter(id=>id&&id!==teks.id).join(' '); kolom.dataset.describedbyAwal=awal; kolom.setAttribute('aria-describedby',(awal?awal+' ':'')+teks.id); }
  teks.textContent=valid.reason;
  // v208 Error nominal menggantikan peringatan hidupnya,
  // tidak tampil rangkap; error rapat tepat sesudah kolom,
  // bukan sesudah hint di akhir label.
  if(valid.field==='amount'||valid.field==='custom'){
    const peringatan=form.querySelector('[data-nominal-warning]');
    if(peringatan) peringatan.hidden=true;
  }
  if(valid.field==='link'||valid.field==='mediaLink'){
    const peringatan=form.querySelector('[data-link-warning]');
    if(peringatan) peringatan.hidden=true;
  }
  if(kolom.type==='checkbox'&&wadah.classList.contains('toggle-row'))
    wadah.after(teks);
  else if(wadah.classList.contains('check')
      ||wadah.classList.contains('item-col'))
    wadah.appendChild(teks);
  else kolom.after(teks);
  if(kolom){ kolom.setAttribute('aria-invalid','true');
    kolom.classList.add('input-tidak-sah');
    {
      const bersihkan=()=>{ if(form.classList.contains('gift-form')&&['name','email','message','manualLink','consent'].includes(valid.field)) return; if(kolom.name==='consent'&&!kolom.checked) return; teks.remove(); kolom.removeAttribute('aria-invalid'); kolom.classList.remove('input-tidak-sah'); if(kolom.dataset.describedbyAwal!==undefined){ if(kolom.dataset.describedbyAwal) kolom.setAttribute('aria-describedby',kolom.dataset.describedbyAwal); else kolom.removeAttribute('aria-describedby'); delete kolom.dataset.describedbyAwal; } };
      kolom.addEventListener('input',bersihkan,{once:kolom.name!=='consent'});
      kolom.addEventListener('change',bersihkan,{once:kolom.name!=='consent'});
      if(opsi.fokus!==false){
        // v173 Error harus terlihat: geser halaman ke kolomnya
        // dulu, jangan menggantung di luar layar dari Simpan.
        teks.scrollIntoView({block:'center',behavior:'instant'});
        kolom.focus({preventScroll:true});
      }
    } }
}
// v209 Semua error kolom tampil sekaligus, fokus ke pertama.
function tampilkanErrorKolomSemua(form,errors){
  delete form.dataset.mengirim;
  bersihkanErrorKolom(form);
  const hasil=form.querySelector('.form-result'); if(hasil) hasil.innerHTML='';
  const berkumpul=errors.filter(e=>e.field);
  const tanpaKolom=errors.filter(e=>!e.field);
  berkumpul.forEach(e=>tampilkanErrorKolom(form,e,
    {fokus:false,janganBersihkan:true}));
  if(tanpaKolom.length&&hasil)
    hasil.innerHTML=tanpaKolom.map(e=>
      `<p class="error" role="alert">${esc(e.reason)}</p>`).join('');
  const namaPertama=berkumpul[0]
    ?({amount:'custom',mediaLink:'link'}[berkumpul[0].field]||berkumpul[0].field):null;
  const pertama=namaPertama?form.querySelector(`[name="${namaPertama}"]`):null;
  if(pertama){ pertama.scrollIntoView({block:'center',behavior:'instant'});
    pertama.focus({preventScroll:true}); }
}
function beriTahuGagal(selector,pesan,jangkar=null){
  // v143 Simpan gagal: tombol Simpan aktif lagi untuk coba lagi.
  const formGagal=document.querySelector(selector);
  if(formGagal?.tagName==='FORM'
      &&formPanelTersembunyi(formGagal)){
    formGagal.dataset.simpanGagal='1';
    const tombol=formGagal.querySelector('button[type="submit"]');
    if(tombol) tombol.disabled=false;
    pemberitahuanSimpanTertunda.set(selector,
      {pesan,jenis:'gagal',pada:Date.now(),
        pemilik:pemilikAkunKini(),
        bahasa:loadStore().account.language||'id'});
    return;
  }
  if(formGagal?.tagName==='FORM'){
    formGagal.dataset.simpanGagal='1';
    const tombol=formGagal.querySelector('button[type="submit"]');
    if(tombol){ tombol.disabled=false;
      // v207 Fokus keyboard tidak hilang ke body sesudah gagal.
      tombol.focus({preventScroll:true}); }
  }
  // Gagal simpan juga mengambang saja, lebih lama supaya sempat
  // dibaca; teks merah di bawah kolom khusus kesalahan isian.
  tampilkanPemberitahuanMengambang(pesan,'gagal',10000,
    jangkar||jangkarDariSelector(selector));
}
// Pemberitahuan sementara (Link disalin, Tes overlay, Contoh gift
// besar) hilang sendiri seperti pemberitahuan Simpan.
function tampilkanNoticeSementara(box,teks,ms=5000){
  if(!box) return;
  box.innerHTML=notice(teks);
  clearTimeout(box._noticeTimer);
  // v143 ms 0 berarti tetap tampil sampai diganti status
  // berikutnya, untuk Tes/Contoh yang masih menunggu/berjalan.
  if(ms>0) box._noticeTimer=setTimeout(()=>{ box.innerHTML=''; },ms);
}
// v142 Pemberitahuan konfirmasi mengambang (user 2026-12-28):
// tombol yang butuh konfirmasi (Reset tampilan, Reset Subathon,
// Reset terkumpul, Hapus foto, Cabut promo, Laporkan gift besar)
// tidak lagi berubah teks jadi "Yakin …?" di tempatnya. Sekali
// pencet, kartu konfirmasi mengambang muncul dekat tombolnya
// dengan Batal dan tombol ya; klik di luar, Esc, atau pencet
// tombolnya lagi membatalkan. Satu helper untuk semuanya supaya
// tidak beda-beda, dan hanya satu kartu yang tampil.
let konfirmasiMengambang=null;
function tutupKonfirmasiMengambang(kembalikanFokus=true){
  if(!konfirmasiMengambang) return;
  const {el,btn,bersihkan}=konfirmasiMengambang;
  // v234 Bila fokus keyboard sedang di dalam kartu, fokus
  // kembali ke tombol penyebab walau penutupan dipicu
  // sinkron/edit, bukan jatuh ke awal halaman.
  const fokusDiKartu=typeof document!=='undefined'
    &&el.contains(document.activeElement);
  konfirmasiMengambang=null;
  bersihkan();
  el.remove();
  btn?.removeAttribute('aria-expanded');
  if((kembalikanFokus||fokusDiKartu)&&btn?.isConnected
      &&btn.offsetParent!==null)
    btn.focus({preventScroll:true});
}
// v251 Kartu konfirmasi akun/bahasa lama ditutup saat
// sinkron tab lain mengganti akun/bahasa: tidak tertinggal
// basi dengan tombol Ya yang mati diam-diam.
function tutupKonfirmasiBasi(){
  if(!konfirmasiMengambang) return false;
  const o=konfirmasiMengambang.opts||{};
  if((o.pemilik&&o.pemilik!==pemilikAkunKini())
      ||(o.bahasa
        &&o.bahasa!==(loadStore().account.language||'id'))){
    tutupKonfirmasiMengambang(false);
    return true;
  }
  return false;
}
function mintaKonfirmasiMengambang(btn,{judul,pesan,ya='Ya',onYa,masihSah}={}){
  const pemilikKonfirmasi=pemilikAkunKini();
  if(!btn||typeof document==='undefined') return;
  if(konfirmasiMengambang?.btn===btn){
    tutupKonfirmasiMengambang(); return;
  }
  tutupKonfirmasiMengambang(false);
  // v206 Pemberitahuan hasil sebelumnya ditutup saat
  // konfirmasi dibuka: di HP pemberitahuan itu tepat menutupi
  // tombol Batal kartu konfirmasi.
  bersihkanPemberitahuanMengambang?.();
  bersihkanPemberitahuanMengambang=null;
  document.querySelectorAll('.pemberitahuan-mengambang')
    .forEach(x=>x.remove());
  const el=document.createElement('div');
  el.className='konfirmasi-mengambang';
  el.setAttribute('role','alertdialog');
  el.setAttribute('aria-modal','true');
  el.setAttribute('aria-labelledby','konfirmasi-judul');
  el.setAttribute('aria-describedby','konfirmasi-pesan');
  const enKonfirmasi=loadStore().account.language==='en';
  el.innerHTML=`<b id="konfirmasi-judul">${esc(judul)}</b>`
    +`<p id="konfirmasi-pesan">${esc(pesan)}</p>`
    +'<div class="konfirmasi-aksi">'
    +`<button class="btn ghost btn-small" type="button" data-konfirmasi-batal>${enKonfirmasi?'Cancel':'Batal'}</button>`
    +`<button class="btn btn-small" type="button" data-konfirmasi-ya>${esc(ya)}</button></div>`;
  document.body.appendChild(el);
  // v144 Tombol di luar layar (Enter di kolom, Simpan jauh di
  // bawah HP): halaman digeser ke tombolnya dulu supaya kartu
  // konfirmasi benar-benar terlihat, bukan muncul lalu tertutup
  // diam-diam tanpa pemberitahuan.
  const rAwal=btn.getBoundingClientRect();
  if(rAwal.bottom<0||rAwal.top>window.innerHeight
      ||rAwal.right<0||rAwal.left>window.innerWidth)
    btn.scrollIntoView({block:'center',behavior:'instant'});
  btn.setAttribute('aria-haspopup','dialog');
  btn.setAttribute('aria-expanded','true');
  const posisikan=()=>{
    if(!btn.isConnected||btn.closest('[hidden]')){
      tutupKonfirmasiMengambang(false); return; }
    const r=btn.getBoundingClientRect();
    const batas=batasBawahMengambang();
    // v143 Tombol keluar layar: kartu ikut tertutup, tidak
    // melayang di luar layar tidak bisa dipencet.
    // v213 Tombol nav bawah HP (Keluar/tautan) memang di bawah
    // batas kartu tapi terlihat, jadi kartu dipasang di atas
    // nav; tombol konten tertutup nav tetap menutup kartu.
    if(r.bottom<0||r.right<0||r.left>window.innerWidth
        ||(r.top>=batas&&!btn.closest('.sidebar'))){
      // v207 Kartu tertutup karena scroll: fokus pulih ke
      // tombol penyebab, tidak hilang ke body.
      tutupKonfirmasiMengambang(true); return;
    }
    const lebar=Math.min(320,window.innerWidth-24);
    el.style.width=lebar+'px';
    const tinggi=el.offsetHeight;
    const diAtas=r.top>=tinggi+16;
    el.dataset.arah=diAtas?'atas':'bawah';
    // v143 Kartu dibatasi tetap di dalam layar walau tombol
    // dekat tepi atas/bawah.
    const atas=diAtas?r.top-tinggi-10:r.bottom+10;
    el.style.top=Math.min(Math.max(12,atas),
      Math.max(12,batas-tinggi))+'px';
    // v206 Kartu pas di tengah tombol penyebabnya (HP juga),
    // dibatasi tetap di dalam layar; panah tetap menunjuk.
    const kiri=Math.min(Math.max(12,r.left+r.width/2-lebar/2),
      Math.max(12,window.innerWidth-lebar-12));
    el.style.left=kiri+'px';
    el.style.setProperty('--panah-x',
      Math.min(Math.max(18,r.left+r.width/2-kiri),lebar-18)+'px');
  };
  const diLuar=event=>{
    if(!el.contains(event.target)&&event.target!==btn
        &&!btn.contains(event.target)){
      tutupKonfirmasiMengambang(false);
      // v212 Klik luar: perilaku bawaan pointer memindahkan
      // fokus sesudah handler ini; pulihkan sesudahnya hanya
      // bila fokus jatuh ke body, jangan curi klik kolom lain.
      requestAnimationFrame(()=>{
        if((!document.activeElement
            ||document.activeElement===document.body)
            &&btn.isConnected) btn.focus({preventScroll:true});
      });
    }
  };
  const tombolKibor=event=>{
    if(event.key==='Escape'){ event.preventDefault();
      tutupKonfirmasiMengambang(); }
    if(event.key==='Tab'){
      const tombol=[...el.querySelectorAll('button')];
      const pertama=tombol[0], terakhir=tombol[tombol.length-1];
      if(event.shiftKey&&document.activeElement===pertama){
        event.preventDefault(); terakhir.focus();
      }else if(!event.shiftKey&&document.activeElement===terakhir){
        event.preventDefault(); pertama.focus();
      }
    }
  };
  document.addEventListener('pointerdown',diLuar,true);
  document.addEventListener('keydown',tombolKibor,true);
  window.addEventListener('resize',posisikan);
  window.addEventListener('scroll',posisikan,true);
  const shellKonfirmasi=document.querySelector('.shell');
  if(shellKonfirmasi&&'inert' in shellKonfirmasi)
    shellKonfirmasi.inert=true;
  konfirmasiMengambang={el,btn,opts:{judul,pesan,ya,onYa,masihSah,
    pemilik:pemilikKonfirmasi,
    bahasa:loadStore().account.language||'id'},bersihkan:()=>{
    if(shellKonfirmasi&&'inert' in shellKonfirmasi)
      shellKonfirmasi.inert=false;
    document.removeEventListener('pointerdown',diLuar,true);
    document.removeEventListener('keydown',tombolKibor,true);
    window.removeEventListener('resize',posisikan);
    window.removeEventListener('scroll',posisikan,true);
  }};
  el.querySelector('[data-konfirmasi-batal]')
    .addEventListener('click',()=>tutupKonfirmasiMengambang());
  el.querySelector('[data-konfirmasi-ya]')
    .addEventListener('click',()=>{
      // v228 Konfirmasi milik akun lama / keadaan yang sudah
      // berubah tidak dijalankan ke akun/gift berikutnya.
      const masihBerlaku=pemilikKonfirmasi===pemilikAkunKini()
        &&(!masihSah||masihSah());
      tutupKonfirmasiMengambang(true);
      if(masihBerlaku&&onYa) onYa();
    });
  posisikan();
  // Fokus ke Batal, pilihan aman, supaya Enter tidak langsung
  // menjalankan tindakan yang merusak.
  el.querySelector('[data-konfirmasi-batal]').focus({preventScroll:true});
}

// v213 Satu helper konfirmasi keluar Overlay dengan draft
// untuk semua jalan keluar: tautan nav, Back/Forward, dan
// tombol Keluar (web + HP, bukan tautan). Batal fokus kembali
// ke penyebabnya (mintaKonfirmasiMengambang); Ya baru menjalankan
// keluarnya. Mengembalikan true bila kartu ditampilkan.
function konfirmasiKeluarDraft(jangkar,onYa){
  // v227 Keluar/sign-out ditahan selama Simpan menunggu
  // server: kartu keluar tidak menjanjikan perubahan hilang
  // padahal simpan yang sudah dikonfirmasi tetap berjalan,
  // dan judul/target akun lama tidak terbawa akun berikutnya.
  if(formSedangMenyimpan.size){
    const enMenyimpan=loadStore().account.language==='en';
    tampilkanPemberitahuanMengambang(enMenyimpan
      ?'Saving… wait until it finishes before leaving.'
      :'Menyimpan… tunggu sampai selesai sebelum keluar.',
      'gagal',5000,jangkar);
    return true;
  }
  if(!overlayDraftForms.size) return false;
  // v241 Back lagi saat kartu keluar sudah terbuka: kartu
  // tetap terbuka, bukan tertutup diam-diam oleh toggle.
  if(konfirmasiMengambang?.btn===jangkar) return true;
  const en=loadStore().account.language==='en';
  mintaKonfirmasiMengambang(jangkar,{
    judul:en?'Leave without saving?':'Keluar tanpa menyimpan?',
    pesan:en
      ?'Unsaved Overlay changes will be lost. Leave?'
       :'Perubahan Overlay belum disimpan dan akan hilang. Keluar?',
    ya:en?'Yes, leave':'Ya, keluar',onYa});
  return true;
}

// v143 Sebelum menyimpan harus ada konfirmasi mengambang (user
// 2026-12-28), berlaku semua tombol Simpan: Overlay Umum/Pesan/
// Video/Lagu/Milestone/Subathon dan Profil/wallet/tampilan.
// Batal tidak menyimpan apa pun; Ya, simpan menjalankan simpan
// aslinya sekali. Mengubah isian saat kartu tampil membatalkannya.
const FORM_SIMPAN={
  'gift-queue-form':'gift besar dan antrean',
  'appearance-form':'tampilan overlay',
  'text-settings-form':'Pesan',
  'video-settings-form':'Video & lagu',
  'song-settings-form':'Lagu',
  'milestone-form':'Milestone',
  'subathon-form':'Subathon',
  'profile-form':'profil',
  'wallet-form':'wallet / bank',
  'display-form':'tampilan dan bahasa'};
// v222 Menyimpan Milestone hanya menimpa kolom yang benar-
// benar diubah di tab ini. Kolom yang tidak disentuh
// mengikuti nilai tersimpan terbaru tab lain, bukan nilai
// lama saat form pertama digambar.
function nilaiMilestoneUntukSimpan(form,store){
  const data=new FormData(form);
  let awal={};
  try{
    for(const [nama,nilai] of JSON.parse(
        formSimpanAwal.get('milestone-form')||'[]'))
      awal[nama]=nilai;
  }catch(e){}
  const judulForm=String(data.get('title')||'');
  const targetForm=String(data.get('target')||'');
  const onForm=!!data.get('milestoneOn');
  // v223 Kolom yang benar-benar diubah tab ini ditandai,
  // supaya merge sesudah menunggu server hanya menerapkan
  // kolom itu dan tidak menimpa perubahan tab lain.
  // v257 Target dinilai nominalnya di semua jalur: tanda
  // tangan form menyimpan "1000000", kolom tampil
  // "1.000.000"; membandingkan mentah membuat target
  // selalu tampak diedit, jadi target tab lain tertimpa
  // diam-diam dan pratinjau bohong. Judul bersihnya.
  const targetAwalNorm=awal.target===undefined?undefined
    :(String(awal.target).trim()===''?null
      :parseNominalKetat(awal.target));
  const targetFormNorm=String(targetForm).trim()===''?null
    :parseNominalKetat(targetForm);
  const diubah={
    milestoneOn:awal.milestoneOn===undefined
      ||onForm!==!!awal.milestoneOn,
    title:awal.title===undefined
      ||judulMilestoneBersih(judulForm)
        !==judulMilestoneBersih(String(awal.title)),
    target:awal.target===undefined
      ||(targetFormNorm!==null||targetAwalNorm!==null
        ?targetFormNorm!==targetAwalNorm
        :String(targetForm).trim()
          !==String(awal.target).trim())};
  // v225 Nilai awal draft adalah potret tersimpan saat draft
  // dimulai. Kolom sama yang diubah tab lain sesudah itu,
  // sebelum Simpan ditekan, adalah konflik: tidak ditimpa
  // diam-diam, nilai tab lain dipertahankan.
  const awalTersimpan={
    milestoneOn:awal.milestoneOn===undefined
      ?!!store.settings.milestoneOn:!!awal.milestoneOn,
    title:awal.title===undefined
      ?store.milestone.title:String(awal.title),
    target:awal.target===undefined?store.milestone.target
      :(String(awal.target).trim()===''
        ?null:parseNominalKetat(awal.target))};
  const nilaiDraft={milestoneOn:onForm,title:judulForm,
    target:String(targetForm).trim()===''
      ?null:parseNominalKetat(targetForm)};
  const nilaiTersimpan={milestoneOn:!!store.settings.milestoneOn,
    title:store.milestone.title,target:store.milestone.target};
  const konflikAwal=['milestoneOn','title','target'].filter(
    kolom=>diubah[kolom]
      &&nilaiTersimpan[kolom]!==awalTersimpan[kolom]
      &&nilaiTersimpan[kolom]!==nilaiDraft[kolom]);
  return {diubah,awalTersimpan,konflikAwal,
    milestoneOn:diubah.milestoneOn
      ?onForm:!!store.settings.milestoneOn,
    title:diubah.title?judulForm:store.milestone.title,
    target:diubah.target?targetForm
      :(store.milestone.target
        ?angkaRibuan(store.milestone.target):'')};
}
// v258 Penyimpanan Subathon per kolom seperti Milestone:
// kolom tak disentuh mengikuti tab lain, kolom sama
// yang diubah tab lain konflik disebut, tidak ditimpa.
const KOLOM_SUBATHON=['enabled','title','ruleAmount',
  'ruleMinutes','maxAddedMinutes','clockStyle','startMinutes'];
function nilaiSubathonForm(form){
  const data=new FormData(form);
  return {enabled:!!data.get('enabled'),
    title:String(data.get('title')||''),
    ruleAmount:String(data.get('ruleAmount')||''),
    ruleMinutes:String(data.get('ruleMinutes')||''),
    maxAddedMinutes:String(data.get('maxAddedMinutes')||''),
    clockStyle:normalkanGayaJamSubathon(data.get('clockStyle')),
    startMinutes:String(data.get('startMinutes')||'')};
}
function nilaiSubathonTersimpan(store){
  const sub=store.subathon;
  return {enabled:!!sub.enabled,
    title:judulSubathonBersih(sub.title),
    ruleAmount:sub.ruleAmount,ruleMinutes:sub.ruleMinutes,
    maxAddedMinutes:sub.maxAddedMinutes,
    clockStyle:normalkanGayaJamSubathon(sub.clockStyle),
    startMinutes:Math.round((Number(sub.startSeconds)||0)/60)
      ||sub.startMinutes};
}
// v269 Potret keadaan timer untuk konfirmasi Reset/
// Simpan: perubahan Pause/Mulai/Reset/manual/gift/
// habis antar-tab membuka konfirmasi ulang. Sisa persis
// tidak ikut supaya detak wajar tidak membuka ulang.
function potretTimerSubathon(store){
  const salinan=structuredClone(store);
  tickSubathon(salinan);
  const sub=salinan.subathon;
  return JSON.stringify([!!sub.enabled,sub.periodId||1,
    !!sub.started,!!sub.running,keadaanSubathon(sub),
    sub.startSeconds||3600,sub.addedSeconds||0,
    sub.manualAddedSeconds||0,
    sub.manualGrossAddedSeconds||0,
    teksSubathonReset(salinan,salinan.account?.language)]);
}
// v268 Sisa sesudah simpan dari sisa asli kini (tick
// salinan), bukan sisa tersimpan basi saat timer jalan.
function sisaSesudahSimpanSubathon(store,validSimpan,
    now=Date.now()){
  const salinan=structuredClone(store);
  tickSubathon(salinan,now);
  const sub=salinan.subathon;
  return Math.max(0,sub.remainingSeconds+(!sub.started
    ?(validSimpan.startSeconds??validSimpan.startMinutes*60)
      -(sub.startSeconds||3600):0));
}
function subathonTersimpanSudahBawaan(store){
  const n=nilaiSubathonTersimpan(store);
  return !n.enabled&&n.title===''
    &&n.ruleAmount===DEFAULTS.subathonRuleAmount
    &&n.ruleMinutes===DEFAULTS.subathonRuleMinutes
    &&n.maxAddedMinutes===DEFAULTS.subathonMaxAddedMinutes
    &&n.clockStyle===DEFAULTS.subathonClockStyle
    &&n.startMinutes===DEFAULTS.subathonStartMinutes;
}
function bandingSubathon(kolom,nilai){
  if(kolom==='enabled') return !!nilai;
  if(kolom==='title') return judulSubathonBersih(nilai);
  if(kolom==='clockStyle')
    return normalkanGayaJamSubathon(nilai);
  const n=parseNominalKetat(nilai);
  return n===null?String(nilai??'').trim():n;
}
function nilaiSubathonUntukSimpan(form,store){
  let awal={};
  try{
    for(const [nama,nilai] of JSON.parse(
        formSimpanAwal.get('subathon-form')||'[]'))
      awal[nama]=nilai;
  }catch(e){}
  const draft=nilaiSubathonForm(form);
  const tersimpan=nilaiSubathonTersimpan(store);
  const awalTersimpan={},diubah={},efektif={};
  for(const kolom of KOLOM_SUBATHON){
    awalTersimpan[kolom]=awal[kolom]===undefined
      ?tersimpan[kolom]:awal[kolom];
    diubah[kolom]=awal[kolom]===undefined
      ||bandingSubathon(kolom,draft[kolom])
        !==bandingSubathon(kolom,awal[kolom]);
    efektif[kolom]=diubah[kolom]?draft[kolom]:tersimpan[kolom];
  }
  const konflikAwal=KOLOM_SUBATHON.filter(kolom=>
    diubah[kolom]
    &&bandingSubathon(kolom,tersimpan[kolom])
      !==bandingSubathon(kolom,awalTersimpan[kolom])
    &&bandingSubathon(kolom,tersimpan[kolom])
      !==bandingSubathon(kolom,draft[kolom]));
  // Kolom konflik memakai nilai tab lain sejak awal.
  for(const kolom of konflikAwal) efektif[kolom]=tersimpan[kolom];
  return {draft,tersimpan,awalTersimpan,diubah,konflikAwal,
    efektif};
}

function validasiFormSimpan(form){
  const data=new FormData(form);
  let valid=null;
  if(form.classList.contains('text-settings-form'))
    valid=validateTextSettings({minText:form.querySelector('[name=minText]')?.value,
      minTts:form.querySelector('[name=minTts]')?.value,
      textDurationSeconds:form.querySelector('[name=textDurationSeconds]')?.value,
      textCatalog:data.getAll('textCatalog'),words:data.getAll('words'),
      ttsOn:!!data.get('ttsOn'),
      ttsVoice:nilaiSuaraFormEl(form.querySelector('[name=ttsVoice]')),
      ttsVoiceGender:form.querySelector('[name=ttsVoiceGender]')?.value,
      ttsRate:form.querySelector('[name=ttsRate]')?.value,
      ttsVolume:form.querySelector('[name=ttsVolume]')?.value,
      ttsNickname:form.querySelector('[name=ttsNickname]')?.value,
      textManualLinkOn:!!data.get('textManualLinkOn'),
      language:loadStore().account.language});
  else if(form.classList.contains('video-settings-form'))
    valid=validateVideoSettings({videoOn:!!data.get('videoOn'),
      videoYoutube:!!data.get('videoYoutube'),
      videoTiktok:!!data.get('videoTiktok'),
      pricePerSecond:data.get('pricePerSecond'),
      minMedia:data.get('minMedia'),
      maxDurationSeconds:data.get('maxDurationSeconds'),
      catalog:data.getAll('catalog'),
      videoVolume:data.get('videoVolume'),
      videoManualLinkOn:!!data.get('videoManualLinkOn'),
      ttsTiming:data.get('ttsTiming'),songOn:loadStore().settings.songOn,
      language:loadStore().account.language});
  else if(form.classList.contains('song-settings-form'))
    valid=validateSongSettings({songListMax:form.querySelector('[name=songListMax]')?.value,
      songManualLinkOn:!!data.get('songManualLinkOn'),
      songListOn:!!data.get('songListOn'),
      language:loadStore().account.language,
      songListMaxTersimpan:loadStore().settings.songListMax});
  else if(form.classList.contains('profile-form'))
    valid=validateProfileSettings({profileName:data.get('profileName'),
      profileSlug:data.get('profileSlug')});
  else if(form.classList.contains('wallet-form'))
    valid=validateWalletSettings({walletOwner:data.get('walletOwner')});
  else if(form.classList.contains('milestone-form')){
    // v221 Judul dan target sama-sama tidak sah: kedua error
    // tampil sekaligus, error target tidak hilang ditimpa
    // error judul saat Simpan ditekan.
    const storeKini=loadStore();
    const bahasa=storeKini.account.language;
    const nilai=nilaiMilestoneUntukSimpan(form,storeKini);
    const cekJudul=validateMilestoneSettings({title:nilai.title,
      target:'1.000.000',language:bahasa});
    const cekTarget=validateMilestoneSettings({title:'Target',
      target:nilai.target,language:bahasa});
    const salah=[cekJudul,cekTarget].filter(v=>!v.ok);
    // v229 Mematikan Milestone tidak terblokir judul/target
    // tidak sah: hanya toggle yang disimpan, judul/target
    // tersimpan dipertahankan untuk diperbaiki belakangan.
    const hanyaMematikan=!nilai.milestoneOn
      &&storeKini.settings.milestoneOn
      &&nilai.diubah.milestoneOn;
    if(salah.length&&!hanyaMematikan){
      tampilkanErrorKolomSemua(form,salah); return false; }
    if(hanyaMematikan){
      // v231 Hanya kolom yang tidak sah yang tidak ikut
      // disimpan. Kolom lain yang sah dan benar-benar diubah
      // tetap disimpan bersama toggle mati, tidak dibuang.
      const judulSah=cekJudul.ok, targetSah=cekTarget.ok;
      valid={ok:true,
        title:judulSah&&nilai.diubah.title
          ?cekJudul.title:storeKini.milestone.title,
        target:targetSah&&nilai.diubah.target
          ?cekTarget.target:storeKini.milestone.target,
        milestoneOn:false,konflikAwal:nilai.konflikAwal,
        kolomDiubah:{milestoneOn:true,
          title:judulSah&&nilai.diubah.title,
          target:targetSah&&nilai.diubah.target},
        tidakSahKolom:[!judulSah?'title':null,
          !targetSah?'target':null].filter(Boolean),
        // v245 Ketikan tidak sah tetap di form sesudah
        // Milestone dimatikan, untuk diperbaiki streamer;
        // tidak dibuang diam-diam kembali ke nilai lama.
        ketikanTidakSah:{
          title:!judulSah?String(data.get('title')||''):null,
          target:!targetSah?String(data.get('target')||''):null},
        nilaiTersimpan:{milestoneOn:true,
          title:storeKini.milestone.title,
          target:storeKini.milestone.target},
        hanyaMematikan:true};
      return valid;
    }
    valid={...validateMilestoneSettings({title:nilai.title,
      target:nilai.target,language:bahasa}),
      milestoneOn:nilai.milestoneOn,
      konflikAwal:nilai.konflikAwal,
      nilaiTersimpan:{milestoneOn:!!storeKini.settings.milestoneOn,
        title:storeKini.milestone.title,
        target:storeKini.milestone.target}};
  }
  else if(form.classList.contains('subathon-form')){
    const storeKini=loadStore();
    const bahasa=storeKini.account.language;
    const nilai=nilaiSubathonUntukSimpan(form,storeKini);
    const salah=kesalahanSubathon({...nilai.efektif,
      language:bahasa});
    const hanyaMematikan=!nilai.efektif.enabled
      &&storeKini.subathon.enabled&&nilai.diubah.enabled
      &&!nilai.konflikAwal.includes('enabled');
    if(salah.length&&!hanyaMematikan){
      tampilkanErrorKolomSemua(form,salah); return false; }
    if(hanyaMematikan){
      const kolomSalah=new Set(salah.map(e=>e.field));
      const sah={};
      for(const kolom of KOLOM_SUBATHON)
        sah[kolom]=!kolomSalah.has(kolom);
      const validPenuh=validateSubathonSettings({
        title:sah.title?nilai.efektif.title:'',
        ruleAmount:sah.ruleAmount?nilai.efektif.ruleAmount:10000,
        ruleMinutes:sah.ruleMinutes?nilai.efektif.ruleMinutes:5,
        maxAddedMinutes:sah.maxAddedMinutes
          ?nilai.efektif.maxAddedMinutes:0,
        clockStyle:nilai.efektif.clockStyle,
        startMinutes:sah.startMinutes
          ?nilai.efektif.startMinutes:60,language:bahasa});
      const kolomDiubah={enabled:true};
      const hasil={ok:true,enabled:false,
        title:sah.title&&nilai.diubah.title
          ?validPenuh.title:storeKini.subathon.title||'',
        ruleAmount:sah.ruleAmount&&nilai.diubah.ruleAmount
          ?validPenuh.ruleAmount:storeKini.subathon.ruleAmount,
        ruleMinutes:sah.ruleMinutes&&nilai.diubah.ruleMinutes
          ?validPenuh.ruleMinutes:storeKini.subathon.ruleMinutes,
        maxAddedMinutes:sah.maxAddedMinutes
          &&nilai.diubah.maxAddedMinutes
          ?validPenuh.maxAddedMinutes
          :storeKini.subathon.maxAddedMinutes,
        clockStyle:nilai.diubah.clockStyle
          ?validPenuh.clockStyle
          :normalkanGayaJamSubathon(storeKini.subathon.clockStyle),
        startMinutes:sah.startMinutes&&nilai.diubah.startMinutes
          ?validPenuh.startMinutes
          :nilaiSubathonTersimpan(storeKini).startMinutes,
        konflikAwal:nilai.konflikAwal,
        tidakSahKolom:[...kolomSalah],
        ketikanTidakSah:{},hanyaMematikan:true};
      hasil.startSeconds=hasil.startMinutes*60;
      for(const kolom of KOLOM_SUBATHON.slice(1)){
        kolomDiubah[kolom]=!!(sah[kolom]&&nilai.diubah[kolom]
          &&!nilai.konflikAwal.includes(kolom));
        if(kolomSalah.has(kolom))
          hasil.ketikanTidakSah[kolom]=nilai.draft[kolom];
      }
      hasil.kolomDiubah=kolomDiubah;
      hasil.nilaiTersimpan=nilai.tersimpan;
      return hasil;
    }
    valid={...validateSubathonSettings({...nilai.efektif,
        language:bahasa}),
      enabled:!!nilai.efektif.enabled,
      konflikAwal:nilai.konflikAwal,
      nilaiTersimpan:nilai.tersimpan};
  }
  else if(form.classList.contains('gift-queue-form'))
    valid=validateGiftQueueSettings({autoplayLimit:data.get('autoplayLimit'),
      giftClosed:!!data.get('giftClosed'),
      mainQueueMode:data.get('mainQueueMode'),
      mainQueueMaxCount:data.get('mainQueueMaxCount'),
      mainQueueMaxWaitMinutes:data.get('mainQueueMaxWaitMinutes'),
      songQueueMode:data.get('songQueueMode'),
      songQueueMaxCount:data.get('songQueueMaxCount'),
      songQueueMaxWaitMinutes:data.get('songQueueMaxWaitMinutes')});
  if(valid&&!valid.ok){ tampilkanErrorKolom(form,valid); return false; }
  return valid||true;
}
function mainkanSuaraAlert(volume=DEFAULTS.alertSoundVolume){
  try{ const audio=new Audio('audio/suara-alert-koin-lembut.wav?v=56');
    audio.volume=Math.min(100,Math.max(0,Number(volume)||0))/100;
    audio.play().catch(()=>{}); }catch(e){}
}
// v234 Simpan Pesan/Video per kolom seperti Milestone:
// hanya kolom yang diubah tab ini diterapkan; kolom tak
// disentuh mempertahankan nilai tab lain (diubah sebelum
// Simpan ditekan maupun selama server lambat), kolom sama
// yang diubah tab lain konflik jujur, tidak ditimpa diam.
const PETA_KOLOM_SIMPAN={
  pesan:{textManualLinkOn:'textManualLinkOn',ttsOn:'ttsOn',
    ttsNickname:'ttsNickname',ttsVoiceGender:'ttsVoiceGender',
    ttsVoice:'ttsVoice',ttsRate:'ttsRate',ttsVolume:'ttsVolume',
    minText:'minText',minTts:'minTts',
    textDurationSeconds:'textDurationSeconds',
    textCatalog:'textCatalog',words:'bannedWords'},
  video:{videoOn:'videoOn',videoYoutube:'videoYoutube',
    videoTiktok:'videoTiktok',videoManualLinkOn:'videoManualLinkOn',
    pricePerSecond:'pricePerSecond',minMedia:'minMedia',
    maxDurationSeconds:'maxDuration',catalog:'catalog',
    videoVolume:'videoVolume',ttsTiming:'ttsBeforeVideo'}
};
function nilaiBagianSimpan(store,bagian){
  const peta=PETA_KOLOM_SIMPAN[bagian]||{};
  const hasil={};
  for(const kunci of Object.values(peta))
    hasil[kunci]=structuredClone(kunci==='bannedWords'
      ?store.bannedWords:store.settings[kunci]);
  return hasil;
}
function nilaiAwalKolomSimpan(field,values){
  const satu=values[0];
  if(['textManualLinkOn','ttsOn','videoOn','videoYoutube',
      'videoTiktok','videoManualLinkOn'].includes(field))
    return !!satu;
  if(field==='ttsTiming') return satu!=='sesudah';
  if(['ttsRate','ttsVolume','textDurationSeconds',
      'maxDurationSeconds','videoVolume'].includes(field))
    return Number(satu);
  if(['minText','minTts','pricePerSecond','minMedia']
      .includes(field)) return parseNominalKetat(satu);
  if(['textCatalog','catalog'].includes(field))
    return values.map(v=>parseNominalKetat(v))
      .filter(v=>v!==null);
  if(field==='words')
    return values.map(v=>String(v||'').trim()).filter(Boolean);
  return satu??'';
}
function gabungKolomPesanVideo(nilaiKita,terbaru,bagian,form){
  const peta=PETA_KOLOM_SIMPAN[bagian];
  const kelas=bagian==='pesan'?'text-settings-form'
    :'video-settings-form';
  let awal=null, kini=null;
  try{ awal=JSON.parse(formSimpanAwal.get(kelas)||'null'); }
  catch(e){}
  if(form){ try{ kini=JSON.parse(tandaTanganForm(form)); }
    catch(e){} }
  const grup=daftar=>{
    const hasil={};
    for(const [nama,nilai] of daftar||[])
      (hasil[nama]=hasil[nama]||[]).push(nilai);
    return hasil;
  };
  const grupAwal=grup(awal), grupKini=grup(kini);
  const snapshotBagian=structuredClone(
    bagian==='pesan'
      ?{settings:terbaru.settings,bannedWords:terbaru.bannedWords}
      :{settings:terbaru.settings});
  const diterapkan=[];
  const konflik=[];
  for(const [field,kunci] of Object.entries(peta)){
    const diubah=!awal||!kini
      ||JSON.stringify(grupAwal[field]||[])
        !==JSON.stringify(grupKini[field]||[]);
    if(!diubah) continue;
    const kita=nilaiKita[kunci];
    const nilaiTerbaru=kunci==='bannedWords'
      ?terbaru.bannedWords:terbaru.settings[kunci];
    if(awal&&field in grupAwal){
      const nilaiAwal=nilaiAwalKolomSimpan(field,grupAwal[field]);
      if(JSON.stringify(nilaiTerbaru)!==JSON.stringify(nilaiAwal)
          &&JSON.stringify(nilaiTerbaru)!==JSON.stringify(kita)){
        konflik.push(field); continue;
      }
    }
    if(JSON.stringify(kita)!==JSON.stringify(nilaiTerbaru))
      diterapkan.push(field);
    if(kunci==='bannedWords')
      terbaru.bannedWords=structuredClone(kita);
    else terbaru.settings[kunci]=structuredClone(kita);
  }
  // v235 Hasil gabungan kolom berbeda divalidasi utuh:
  // gabungan tak sah (mis. Video aktif dari tab ini, dua
  // sumber mati dari tab lain) tidak diperbaiki diam-diam
  // (YouTube tidak hidup sendiri), melainkan konflik jujur
  // dan nilai tab lain dipertahankan.
  if(diterapkan.length){
    const set=terbaru.settings;
    const sah=bagian==='pesan'
      ?validateTextSettings({minText:set.minText,
          minTts:set.minTts,
          textDurationSeconds:set.textDurationSeconds,
          textCatalog:set.textCatalog,
          words:terbaru.bannedWords,ttsOn:set.ttsOn,
          ttsVoice:set.ttsVoice,
          ttsVoiceGender:set.ttsVoiceGender,
          ttsRate:set.ttsRate,ttsVolume:set.ttsVolume,
          ttsNickname:set.ttsNickname,
          textManualLinkOn:set.textManualLinkOn,
          language:terbaru.account?.language})
      :validateVideoSettings({videoOn:set.videoOn,
          videoYoutube:set.videoYoutube,
          videoTiktok:set.videoTiktok,
          videoManualLinkOn:set.videoManualLinkOn,
          pricePerSecond:set.pricePerSecond,
          minMedia:set.minMedia,
          maxDurationSeconds:set.maxDuration,
          catalog:set.catalog,videoVolume:set.videoVolume,
          ttsTiming:set.ttsBeforeVideo?'sebelum':'sesudah',
          songOn:set.songOn,
          language:terbaru.account?.language});
    if(!sah.ok){
      terbaru.settings=snapshotBagian.settings;
      if(bagian==='pesan')
        terbaru.bannedWords=snapshotBagian.bannedWords;
      for(const field of diterapkan)
        if(!konflik.includes(field)) konflik.push(field);
    }
  }
  return konflik;
}
function nilaiFormTerbaruSimpan(field,store){
  const set=store.settings;
  if(['textManualLinkOn','ttsOn','videoOn','videoYoutube',
      'videoTiktok','videoManualLinkOn'].includes(field))
    return [!!set[field]];
  if(field==='ttsTiming')
    return [set.ttsBeforeVideo?'sebelum':'sesudah'];
  if(['minText','minTts','pricePerSecond','minMedia']
      .includes(field)) return [angkaRibuan(set[field])];
  if(field==='textCatalog') return set.textCatalog.map(angkaRibuan);
  if(field==='catalog') return set.catalog.map(angkaRibuan);
  if(field==='words') return [...store.bannedWords];
  if(field==='maxDurationSeconds') return [String(set.maxDuration)];
  return [String(set[field]??'')];
}
async function simpanPengaturanServer(store,selector,pesan='Berhasil disimpan.',renderUlang=true){
  // v123 Simpan dipisah per form: form antrean hanya mengirim
  // kolom antrean, tampilan hanya kolom tampilan, dan seterusnya.
  // Server ditunggu dulu; bila gagal, nilai baru tidak disimpan
  // lokal seolah sudah tersimpan, isian di form tetap terlihat
  // supaya streamer bisa menekan Simpan lagi.
  // v131 Selama menunggu server tombol Simpan terkunci bertuliskan
  // Menyimpan… dan isian form tidak bisa diubah, supaya klik
  // berkali-kali tidak mengirim simpan dobel dan perubahan di
  // tengah jalan tidak terlihat seolah ikut tersimpan.
  const form=typeof document!=='undefined' ? document.querySelector(selector) : null;
  if(form?.dataset.menyimpan==='1') return false;
  if(selector==='.milestone-form'&&buangDraftOverlayAkunLain()){
    beriTahuGagal(selector,loadStore().account.language==='en'
      ?'Account changed in another tab; old draft discarded. Check current values, save again.'
       :'Akun berganti di tab lain; draft lama dibuang. Periksa nilai sekarang, simpan lagi.');
    render(); return false;
  }
  formSedangMenyimpan.add(selector);
  const akunSaatSimpan=store.account.id||store.account.email||'';
  const tombol=form?.querySelector('button[type="submit"]');
  const teksTombol=tombol?.textContent;
  const kontrol=form?[...form.querySelectorAll('input,select,textarea,button')]:[];
  const kontrolMati=kontrol.map(el=>el.disabled);
  if(form){ form.dataset.menyimpan='1'; form.setAttribute('aria-busy','true'); }
  // v212 Menonaktifkan kontrol yang sedang fokus menjatuhkan
  // fokus ke body selama Menyimpan: pindah ke baris Simpan.
  if(form&&form.contains(document.activeElement)){
    const baris=form.querySelector('.overlay-save-row,.overlay-btns');
    if(baris){ baris.setAttribute('tabindex','-1');
      baris.focus({preventScroll:true}); }
  }
  kontrol.forEach(el=>{ el.disabled=true; });
  if(tombol) tombol.textContent=loadStore().account.language==='en'?'Saving…':'Menyimpan…';
  try{
    const bagian={'.gift-queue-form':'antrean','.appearance-form':'tampilan',
      '.text-settings-form':'pesan','.video-settings-form':'video',
      '.song-settings-form':'lagu','.milestone-form':'milestone',
      '.subathon-form':'subathon','.profile-form':'profil'}[selector]||'semua';
    const mentahAwal=typeof localStorage!=='undefined'
      ?localStorage.getItem('cekringan-ronde2'):null;
    let milestoneKonflik=[];
    let subathonKonflik=[...(store._subathonKonflikAwal||[])];
    const bagianKolom=['pesan','video'].includes(
      {'.text-settings-form':'pesan',
       '.video-settings-form':'video'}[selector])
      ?{'.text-settings-form':'pesan',
        '.video-settings-form':'video'}[selector]:null;
    const nilaiKitaBagian=bagianKolom
      ?nilaiBagianSimpan(store,bagianKolom):null;
    let kolomKonflik=[];
    if(store.account.id){
      const hasil=await saveStreamerToSupabase(store,bagian)
        .catch(()=>({ok:false,reason:alasanKoneksiGagalSimpan()}));
      // v227 Akun berubah di tab lain selama menunggu:
      // hasil simpan akun lama tidak diterapkan ke store
      // akun berikutnya di browser yang sama.
      const akunKini=loadStoreAsli().account;
      if((akunKini.id||akunKini.email||'')!==akunSaatSimpan
          ||!akunKini.loggedIn) return false;
      if(!hasil.ok){ beriTahuGagal(selector,hasil.reason,tombol); return false; }
    }
    // v222 Selama menunggu server, gift/terkumpul tab lain
    // tidak boleh tertimpa snapshot lama tab ini. Hanya
    // bagian yang memang disimpan form ini yang diterapkan
    // ke keadaan terbaru; antrean dan hitungan hidup ikut
    // keadaan terbaru.
    if(typeof localStorage!=='undefined'&&!ruteContohAktif()
        &&(bagianKolom
          ||localStorage.getItem('cekringan-ronde2')!==mentahAwal
          ||(store._milestoneKonflikAwal||[]).length
          ||(store._subathonKonflikAwal||[]).length)){
      const terbaru=loadStoreAsli();
      const kunciSettings={
        antrean:['autoplayLimit','giftClosed','queueMode',
          'queueMaxCount','queueMaxWaitMinutes','mainQueueMode',
          'mainQueueMaxCount','mainQueueMaxWaitMinutes',
          'songQueueMode','songQueueMaxCount',
          'songQueueMaxWaitMinutes'],
        tampilan:['alertShape','alertAccent','alertTextSize',
          'alertPosition','alertHorizontalPosition',
          'alertAnimation','alertSound','alertSoundVolume'],
        pesan:['ttsOn','ttsVoice','ttsVoiceGender','ttsRate',
          'ttsVolume','ttsNickname','minText','minTts','textDurationSeconds',
          'textCatalog','textManualLinkOn'],
        video:['pricePerSecond','minMedia','maxDuration',
          'catalog','videoOn','videoYoutube','videoTiktok',
          'videoVolume','videoManualLinkOn','ttsBeforeVideo'],
        lagu:['songOn','songStay','songListOn','songListMax',
          'songManualLinkOn'],
        milestone:[],subathon:[],profil:[]
      }[bagian];
      if(kunciSettings){
        if(bagianKolom){
          kolomKonflik=gabungKolomPesanVideo(
            nilaiKitaBagian,terbaru,bagian,form);
        }else{
          for(const kunci of kunciSettings)
            terbaru.settings[kunci]=structuredClone(store.settings[kunci]);
        }
        if(bagian==='milestone'){
          // v223/v224 Hanya kolom yang diubah tab ini yang
          // diterapkan, dan kolom yang sama yang diubah tab
          // lain selama menunggu server tidak ditimpa diam-
          // diam: nilai tab lain dipertahankan, draft tab ini
          // tetap ada dan kegagalannya disebut jujur.
          const diubah=store._milestoneKolomDiubah
            ||{milestoneOn:true,title:true,target:true};
          const awal=store._milestoneNilaiAwal||{};
          const nilaiTerbaru={
            milestoneOn:!!terbaru.settings.milestoneOn,
            title:terbaru.milestone.title,
            target:terbaru.milestone.target};
          const nilaiKita={
            milestoneOn:!!store.settings.milestoneOn,
            title:store.milestone.title,
            target:store.milestone.target};
          for(const kolom of ['milestoneOn','title','target']){
            if(!diubah[kolom]) continue;
            if(kolom in awal
                &&nilaiTerbaru[kolom]!==awal[kolom]
                &&nilaiTerbaru[kolom]!==nilaiKita[kolom]){
              milestoneKonflik.push(kolom); continue;
            }
            if(kolom==='milestoneOn')
              terbaru.settings.milestoneOn=nilaiKita.milestoneOn;
            else terbaru.milestone[kolom]=nilaiKita[kolom];
          }
        }
        if(bagian==='subathon'){
          const diubah=store._subathonKolomDiubah
            ||Object.fromEntries(KOLOM_SUBATHON.map(k=>[k,true]));
          const awal=store._subathonNilaiAwal||{};
          const nilaiTerbaru=nilaiSubathonTersimpan(terbaru);
          const nilaiKita=nilaiSubathonTersimpan(store);
          for(const kolom of KOLOM_SUBATHON){
            if(!diubah[kolom]) continue;
            if(kolom in awal
                &&bandingSubathon(kolom,nilaiTerbaru[kolom])
                  !==bandingSubathon(kolom,awal[kolom])
                &&bandingSubathon(kolom,nilaiTerbaru[kolom])
                  !==bandingSubathon(kolom,nilaiKita[kolom])){
              if(!subathonKonflik.includes(kolom))
                subathonKonflik.push(kolom);
              continue;
            }
            if(kolom==='startMinutes'){
              terbaru.subathon.startSeconds=
                nilaiKita.startMinutes*60;
            }else terbaru.subathon[kolom]=store.subathon[kolom];
          }
          if(!terbaru.subathon.enabled){
            terbaru.subathon.running=false;
            terbaru.subathon.lastTickAt=null;
          }
          if(!terbaru.subathon.started&&diubah.startMinutes
              &&!subathonKonflik.includes('startMinutes'))
            // v267 Delta dari nilai terbaru tab lain, bukan
            // nilai awal: perubahan sama yang sudah
            // diterapkan tab lain tidak ditambah dua kali.
            terbaru.subathon.remainingSeconds=Math.max(0,
              terbaru.subathon.remainingSeconds
              +(nilaiKita.startMinutes
                -nilaiTerbaru.startMinutes)*60);
        }
        if(bagian==='profil'){
          terbaru.profile.name=store.profile.name;
          terbaru.profile.slug=store.profile.slug;
        }
        Object.assign(store,terbaru);
      }
    }
    // v258 Kolom server Subathon yang konflik selama
    // menunggu dikirim ulang nilai gabungan tab lain,
    // supaya server tidak menyimpan nilai yang ditolak.
    let kirimUlangSubathonGagal=false;
    if(bagian==='subathon'&&store.account.id
        &&subathonKonflik.some(k=>['enabled','ruleAmount',
          'ruleMinutes','startMinutes'].includes(k))){
      const kolomSebelum=store._subathonKolomDiubah;
      const konflikSebelum=store._subathonKonflikAwal;
      store._subathonKolomDiubah=Object.fromEntries(
        KOLOM_SUBATHON.map(k=>[k,true]));
      store._subathonKonflikAwal=[];
      const ulang=await saveStreamerToSupabase(store,'subathon')
        .catch(()=>({ok:false}));
      store._subathonKolomDiubah=kolomSebelum;
      store._subathonKonflikAwal=konflikSebelum;
      if(!ulang.ok) kirimUlangSubathonGagal=true;
    }
    // v234 Bagian Pesan/Video yang sudah terkirim utuh ke
    // server dikirim ulang hasil gabungan per kolom bila
    // berbeda, supaya kolom tab lain tidak tertimpa di
    // server juga. Ulang terbatas; gagal disebut jujur.
    let kirimUlangKolomGagal=false;
    if(bagianKolom&&store.account.id
        &&JSON.stringify(nilaiBagianSimpan(store,bagianKolom))
          !==JSON.stringify(nilaiKitaBagian)){
      for(let percobaan=0;percobaan<3;percobaan++){
        const sebelumKirim=loadStoreAsli();
        if((sebelumKirim.account.id
            ||sebelumKirim.account.email||'')
            !==akunSaatSimpan||!sebelumKirim.account.loggedIn)
          return false;
        kolomKonflik=gabungKolomPesanVideo(
          nilaiKitaBagian,sebelumKirim,bagianKolom,form);
        Object.assign(store,sebelumKirim);
        const terkirim=nilaiBagianSimpan(store,bagianKolom);
        const hasilKirim=await saveStreamerToSupabase(
          store,bagianKolom).catch(()=>({ok:false}));
        if(!hasilKirim.ok){ kirimUlangKolomGagal=true; break; }
        const sesudahKirim=loadStoreAsli();
        if((sesudahKirim.account.id
            ||sesudahKirim.account.email||'')
            !==akunSaatSimpan||!sesudahKirim.account.loggedIn)
          return false;
        kolomKonflik=gabungKolomPesanVideo(
          nilaiKitaBagian,sesudahKirim,bagianKolom,form);
        Object.assign(store,sesudahKirim);
        if(JSON.stringify(nilaiBagianSimpan(store,bagianKolom))
            ===JSON.stringify(terkirim)) break;
        if(percobaan===2) kirimUlangKolomGagal=true;
      }
    }
    // v225 Toggle yang konflik selama menunggu server sudah
    // sempat terkirim: kirim ulang nilai tab lain yang
    // dipertahankan supaya server tidak menyalakan/mematikan
    // Milestone diam-diam pada sinkron berikutnya.
    let kirimUlangToggleGagal=false;
    if(milestoneKonflik.includes('milestoneOn')
        &&store.account.id){
      // v228 Kirim ulang toggle konflik dibaca ulang dulu
      // dan diulang bila tab lain mengubahnya lagi selama
      // kirim ulang berjalan; kegagalannya disebut jujur,
      // tidak ditelan diam-diam.
      for(let percobaan=0;percobaan<3;percobaan++){
        const sebelumKirim=loadStoreAsli();
        if((sebelumKirim.account.id
            ||sebelumKirim.account.email||'')
            !==akunSaatSimpan||!sebelumKirim.account.loggedIn)
          return false;
        store.settings.milestoneOn=
          !!sebelumKirim.settings.milestoneOn;
        const hasilKirim=await saveStreamerToSupabase(
          store,bagian).catch(()=>({ok:false}));
        if(!hasilKirim.ok){ kirimUlangToggleGagal=true; break; }
        const sesudahKirim=loadStoreAsli();
        if(!!sesudahKirim.settings.milestoneOn
            ===!!store.settings.milestoneOn) break;
        if(percobaan===2) kirimUlangToggleGagal=true;
      }
    }
    if(milestoneKonflik.includes('milestoneOn')
        &&store.account.id){
      // v229 Perubahan tab lain selama kirim ulang toggle
      // tidak tertimpa snapshot lama saat saveStore akhir.
      const terbaruAkhir=loadStoreAsli();
      if((terbaruAkhir.account.id
          ||terbaruAkhir.account.email||'')
          !==akunSaatSimpan||!terbaruAkhir.account.loggedIn)
        return false;
      if(!!terbaruAkhir.settings.milestoneOn
          !==!!store.settings.milestoneOn)
        kirimUlangToggleGagal=true;
      Object.assign(store,terbaruAkhir);
    }
    delete store._milestoneKolomDiubah;
    delete store._milestoneNilaiAwal;
    delete store._milestoneKonflikAwal;
    delete store._subathonKolomDiubah;
    delete store._subathonNilaiAwal;
    delete store._subathonKonflikAwal;
    const ketikanTidakSahMilestone=
      store._milestoneKetikanTidakSah;
    delete store._milestoneKetikanTidakSah;
    const ketikanTidakSahSubathon=
      store._subathonKetikanTidakSah;
    delete store._subathonKetikanTidakSah;
    if(!saveStore(store)){
      // v257 Simpan lokal gagal: nilai bagian ini di
      // memori dikembalikan ke nilai tersimpan terakhir,
      // bukan nilai baru hantu. Draft di form tetap;
      // mengembalikan isian persis tersimpan membuat
      // pratinjau "Tersimpan tampil" dan Simpan nonaktif,
      // bukan "Ikut draft" terbalik.
      try{
        const tersimpan=JSON.parse(
          localStorage.getItem('cekringan-ronde2')||'null');
        if(tersimpan&&typeof tersimpan==='object'){
          if(bagian==='milestone'){
            store.milestone.title=tersimpan.milestone?.title
              ??store.milestone.title;
            store.milestone.target=tersimpan.milestone?.target
              ??null;
            store.settings.milestoneOn=
              !!tersimpan.settings?.milestoneOn;
          }else if(bagian==='profil'){
            store.profile.name=tersimpan.profile?.name
              ??store.profile.name;
            store.profile.slug=tersimpan.profile?.slug
              ??store.profile.slug;
          }else if(bagian==='subathon'&&tersimpan.subathon){
            for(const kunci of ['enabled','title','ruleAmount',
                'ruleMinutes','maxAddedMinutes','clockStyle',
                'startSeconds',
                'remainingSeconds','running','started',
                'lastTickAt','addedSeconds','manualAddedSeconds',
                'manualGrossAddedSeconds'])
              store.subathon[kunci]=tersimpan.subathon[kunci];
          }else if(tersimpan.settings){
            const kunciRollback={
              antrean:['autoplayLimit','giftClosed','queueMode',
                'queueMaxCount','queueMaxWaitMinutes',
                'mainQueueMode','mainQueueMaxCount',
                'mainQueueMaxWaitMinutes','songQueueMode',
                'songQueueMaxCount','songQueueMaxWaitMinutes'],
              tampilan:['alertShape','alertAccent',
                'alertTextSize','alertPosition',
                'alertHorizontalPosition','alertAnimation',
                'alertSound','alertSoundVolume'],
              pesan:['ttsOn','ttsVoice','ttsVoiceGender',
                'ttsRate','ttsVolume','ttsNickname','minText',
                'minTts','textDurationSeconds','textCatalog',
                'textManualLinkOn'],
              video:['pricePerSecond','minMedia','maxDuration',
                'catalog','videoOn','videoYoutube',
                'videoTiktok','videoVolume',
                'videoManualLinkOn','ttsBeforeVideo'],
              lagu:['songOn','songStay','songListOn',
                'songListMax','songManualLinkOn']}[bagian]||[];
            for(const kunci of kunciRollback)
              store.settings[kunci]=structuredClone(
                tersimpan.settings[kunci]);
            if(bagian==='pesan'&&Array.isArray(
                tersimpan.bannedWords))
              store.bannedWords=[...tersimpan.bannedWords];
          }
          Object.assign(memoryStore,structuredClone(store));
          simpanLokalGagal=true;
        }
      }catch(e){}
      beriTahuGagal(selector,teksGagalSimpanLokal(
        store.account.language==='en'),tombol);
      form?._perbaruiMilestone?.();
      form?._perbaruiSubathon?.();
      if(form) perbaruiTombolSimpan(form);
      return false;
    }
    if(kolomKonflik.length||kirimUlangKolomGagal){
      if(form&&kolomKonflik.length){
        const kelas=selector.replace(/^\./,'');
        let tanda=[];
        try{ tanda=JSON.parse(formSimpanAwal.get(kelas)||'[]'); }
        catch(e){}
        for(const field of kolomKonflik){
          const posisi=tanda.findIndex(([nama])=>nama===field);
          tanda=tanda.filter(([nama])=>nama!==field);
          const entri=nilaiFormTerbaruSimpan(field,store)
            .map(nilai=>[field,nilai]);
          tanda.splice(posisi<0?tanda.length:posisi,0,...entri);
        }
        formSimpanAwal.set(kelas,JSON.stringify(tanda));
        overlayDraftForms.add(kelas);
      }
      const enKolom=store.account.language==='en';
      const namaBagian=bagianKolom==='pesan'
        ?(enKolom?'Message':'Pesan'):(enKolom?'Video':'Video');
      beriTahuGagal(selector,kirimUlangKolomGagal
        ?(enKolom
          ?`Another tab changed ${namaBagian}; resending failed. Their values kept; check your draft, save again.`
          :`Tab lain mengubah ${namaBagian}; kirim ulang gagal. Nilai mereka dipertahankan; periksa draftmu, simpan lagi.`)
        :(enKolom
          ?`Another tab changed the same ${namaBagian} field; their value kept. Check your draft, save again.`
          :`Tab lain mengubah kolom ${namaBagian} yang sama; nilai mereka dipertahankan. Periksa draftmu, simpan lagi.`),
        tombol);
      return false;
    }
    if(subathonKonflik.length){
      if(form){
        const nilaiTersimpan=nilaiSubathonTersimpan(store);
        let tanda=JSON.parse(tandaTanganForm(form))
          .map(([nama,nilai])=>{
            if(subathonKonflik.includes(nama))
              return [nama,nama==='enabled'
                ?!!nilaiTersimpan.enabled
                :nama==='title'?nilaiTersimpan.title
                :nama==='clockStyle'?nilaiTersimpan.clockStyle
                :angkaRibuan(nilaiTersimpan[nama])];
            if(ketikanTidakSahSubathon
                &&ketikanTidakSahSubathon[nama]!=null)
              return [nama,nama==='title'
                ?nilaiTersimpan.title
                :angkaRibuan(nilaiTersimpan[nama])];
            return [nama,nilai];
          });
        formSimpanAwal.set('subathon-form',JSON.stringify(tanda));
        pemilikDraftOverlay=pemilikAkunKini();
        overlayDraftForms.add('subathon-form');
        form._perbaruiSubathon?.();
      }
      const enKonflik=store.account.language==='en';
      beriTahuGagal(selector,kirimUlangSubathonGagal
        ?(enKonflik
          ?'Another tab changed Subathon; resending failed. Their value kept; check your draft, save again.'
           :'Tab lain mengubah Subathon; kirim ulang gagal. Nilai mereka dipertahankan; periksa draftmu, simpan lagi.')
        :(enKonflik
          ?'Another tab changed the same Subathon field; their value kept. Check your draft, save again.'
           :'Tab lain mengubah kolom Subathon yang sama; nilai mereka dipertahankan. Periksa draftmu, simpan lagi.'),
        tombol);
      return false;
    }
    if(milestoneKonflik.length){
      // Kolom tanpa konflik sudah tersimpan; kolom konflik
      // tetap draft di form dengan nilai awal = nilai tab
      // lain, jadi streamer bisa memeriksa lalu Simpan lagi.
      if(form){
        // v247 tanda ditimpa di bawah untuk ketikan tidak
        // sah; const membuat konflik tab crash diam dan
        // pemberitahuan konflik tidak pernah tampil.
        let tanda=JSON.parse(tandaTanganForm(form))
          .map(([nama,nilai])=>{
            if(!milestoneKonflik.includes(nama)) return [nama,nilai];
            if(nama==='milestoneOn')
              return [nama,!!store.settings.milestoneOn];
            if(nama==='title') return [nama,store.milestone.title];
            return [nama,store.milestone.target
              ?angkaRibuan(store.milestone.target):''];
          });
        // Ketikan tidak sah yang bukan kolom konflik tetap
        // draft: nilai awalnya nilai tersimpan/tab lain,
        // bukan ketikan itu sendiri.
        if(ketikanTidakSahMilestone){
          tanda=tanda.map(([nama,nilai])=>{
            if(nama==='title'
                &&ketikanTidakSahMilestone.title!=null)
              return [nama,store.milestone.title];
            if(nama==='target'
                &&ketikanTidakSahMilestone.target!=null)
              return [nama,store.milestone.target
                ?angkaRibuan(store.milestone.target):''];
            return [nama,nilai];
          });
          pemilikDraftOverlay=pemilikAkunKini();
        }
        formSimpanAwal.set('milestone-form',JSON.stringify(tanda));
        overlayDraftForms.add('milestone-form');
        form._perbaruiMilestone?.();
      }
      const enKonflik=store.account.language==='en';
      beriTahuGagal(selector,kirimUlangToggleGagal
        ?(enKonflik
          ?'Another tab changed Milestone on/off; resending failed. Their value kept; check your draft, save again.'
           :'Tab lain mengubah aktif/mati Milestone; kirim ulang gagal. Nilai mereka dipertahankan; periksa draftmu, simpan lagi.')
        :(enKonflik
          ?'Another tab changed the same Milestone field; their value kept. Check your draft, save again.'
           :'Tab lain mengubah kolom Milestone yang sama; nilai mereka dipertahankan. Periksa draftmu, simpan lagi.'),
        tombol);
      return false;
    }
    if(form) delete form.dataset.simpanGagal;
    overlayDraftForms.delete(selector.replace(/^\./,''));
    bersihkanPemilikDraftBilaKosong();
    formSimpanAwal.delete(selector.replace(/^\./,''));
    const ketikanTidakSah=ketikanTidakSahMilestone;
    const ketikanSubathon=ketikanTidakSahSubathon;
    beriTahuTersimpan(selector,pesan,renderUlang,true,tombol);
    // v245 Sesudah toggle mati tersimpan, ketikan judul/
    // target tidak sah dipulihkan ke form baru sebagai
    // draft (nilai awal = nilai tersimpan), jadi streamer
    // tinggal memperbaikinya, bukan mengetik ulang.
    if(selector==='.milestone-form'&&ketikanTidakSah){
      const formBaru=document.querySelector(selector);
      if(formBaru){
        // Nilai awal dari nilai tersimpan, bukan ketikan
        // tidak sah yang masih di form (panel tersembunyi
        // tidak render ulang), supaya draftnya hidup.
        const tandaAwal=JSON.parse(tandaTanganForm(formBaru))
          .map(([nama,nilai])=>{
            if(nama==='milestoneOn')
              return [nama,!!store.settings.milestoneOn];
            if(nama==='title') return [nama,store.milestone.title];
            if(nama==='target') return [nama,store.milestone.target
              ?angkaRibuan(store.milestone.target):''];
            return [nama,nilai];
          });
        formSimpanAwal.set('milestone-form',
          JSON.stringify(tandaAwal));
        if(ketikanTidakSah.title!==null
            &&ketikanTidakSah.title!==undefined){
          const el=formBaru.querySelector('[name=title]');
          if(el) el.value=ketikanTidakSah.title;
        }
        if(ketikanTidakSah.target!==null
            &&ketikanTidakSah.target!==undefined){
          const el=formBaru.querySelector('[name=target]');
          if(el) el.value=ketikanTidakSah.target;
        }
        pemilikDraftOverlay=pemilikAkunKini();
        overlayDraftForms.add('milestone-form');
        // v247 Ketikan tidak sah yang dipulihkan adalah
        // draft hidup: jangan dipaksa nonaktif oleh hasil
        // simpan panel tersembunyi di finally.
        delete formBaru.dataset.tetapNonaktifSimpan;
        formBaru._perbaruiMilestone?.();
        perbaruiTombolSimpan(formBaru);
      }
    }
    if(selector==='.subathon-form'&&ketikanSubathon){
      const formBaru=document.querySelector(selector);
      if(formBaru){
        const nilaiTersimpan=nilaiSubathonTersimpan(store);
        const tandaAwal=JSON.parse(tandaTanganForm(formBaru))
          .map(([nama,nilai])=>[nama,nama==='enabled'
            ?!!nilaiTersimpan.enabled
            :nama==='title'?nilaiTersimpan.title
            :nama==='clockStyle'?nilaiTersimpan.clockStyle
            :angkaRibuan(nilaiTersimpan[nama])]);
        formSimpanAwal.set('subathon-form',
          JSON.stringify(tandaAwal));
        for(const [nama,ketikan] of Object.entries(ketikanSubathon)){
          if(ketikan==null) continue;
          const el=formBaru.querySelector(`[name=${nama}]`);
          if(el) el.value=ketikan;
        }
        pemilikDraftOverlay=pemilikAkunKini();
        overlayDraftForms.add('subathon-form');
        delete formBaru.dataset.tetapNonaktifSimpan;
        formBaru._perbaruiSubathon?.();
        perbaruiTombolSimpan(formBaru);
      }
    }
    return true;
  }finally{
    formSedangMenyimpan.delete(selector);
    if(form?.isConnected){
      delete form.dataset.menyimpan;
      delete form.dataset.mengirim;
      form.removeAttribute('aria-busy');
      kontrol.forEach((el,i)=>{ if(el.isConnected) el.disabled=kontrolMati[i]; });
      // v227 Simpan selesai di panel tersembunyi tetap
      // nonaktif sampai ada perubahan baru di panel itu.
      if(form.dataset.tetapNonaktifSimpan==='1'){
        delete form.dataset.tetapNonaktifSimpan;
        if(tombol?.isConnected) tombol.disabled=true;
      }
      if(tombol?.isConnected) tombol.textContent=teksTombol;
    }
  }
}
function switchHtml(name,checked,attrs=''){
  return `<span class="switch"><input type="checkbox" role="switch" name="${name}" ${checked?'checked':''} ${attrs}><span class="switch-track" aria-hidden="true"></span></span>`;
}
function toggleHtml(name,label,checked,className=''){
  return `<label class="toggle-row${className?' '+className:''}"><span>${label}</span>${switchHtml(name,checked)}</label>`;
}
// v120 Durasi media satu sumber: harga per detik streamer,
// dibatasi durasi maksimal, dan tidak pernah 0 detik (harga
 // Rp10.000/detik + gift Rp2.000 dulu tampil dan diputar 0 detik).
function durasiMedia(amount,settings={}){
  const price=Math.max(1,Number(settings.pricePerSecond)||DEFAULTS.pricePerSecond);
  const max=normalkanDurasiMaksMedia(settings.maxDuration);
  return Math.min(max,Math.max(1,Math.floor((Number(amount)||0)/price)));
}
function catalogHtml(tab){
  const price=tab.pricePerSecond||DEFAULTS.pricePerSecond, minTts=tab.minTts||DEFAULTS.minTts, ttsOn=tab.ttsOn!==false;
  const en=tab.language==='en';
  // v153 Pratinjau katalog di panel Pesan hanya contoh:
  // tidak bisa dipencet, tanpa tanda terpilih palsu.
  const preview=!!tab.preview;
  return `<div class="gift" role="group" aria-label="${en?'Gift catalog':'Katalog gift'}">${tab.catalog.map((n,i)=>`
    <button type="button" class="catalog ${!preview&&i===Math.min(1,tab.catalog.length-1)?'on':''}" data-amount="${n}" ${preview?'disabled aria-disabled="true" tabindex="-1"':''}><b>${rp(n,en?'en':'id')}</b>${tab.id==='teks' ? (ttsOn&&n>=minTts?(en?'message + TTS':'pesan + TTS'):(en?'message shown':'pesan tampil')) : `${formatDurasiMenitDetik(durasiMedia(n,{pricePerSecond:price,maxDuration:tab.maxDuration}),en?'en':'id')}${tab.id!=='lagu'&&ttsOn&&n>=minTts?' + TTS':''}`}</button>`).join('')}</div>`;
}
function teksRingkasanGift({tab,amount,durasi,textDurationSeconds,media,autoplayLimit,ttsDibacakan,minNominal,mediaLink,volume,ttsVolume,maxAmount,language}={}){
  const en=language==='en';
  // v207 Catatan ditahan tampil di semua cabang ringkasan,
  // termasuk link kosong/belum sah dan di bawah minimal.
  const sufiksDitahan=amount>Number(autoplayLimit)
    ?` <span class="gift-summary-held">· ${en?'held until the streamer approves':'ditahan sampai streamer menyetujui'}</span>`:'';
  // v208 Ringkasan tidak mengulang alasan yang sudah tampil
  // rapat di kolom nominal (peringatan hidup/error submit).
  if(!amount) return '';
  if(maxAmount&&amount>maxAmount)
    return `<b class="gift-summary-amount">${rp(amount)}</b>`;
  if(minNominal&&amount<minNominal)
    return `<b class="gift-summary-amount">${rp(amount)}</b>${sufiksDitahan}`;
  const sumber=media?` ${namaSumberMedia(media)}`:'';
  if((tab==='video'||tab==='lagu')&&mediaLink!==undefined&&!media)
    return String(mediaLink||'').trim()
      ?`<b class="gift-summary-amount">${rp(amount)}</b>${sufiksDitahan}`
      :`<b class="gift-summary-amount">${rp(amount)}</b> <span class="gift-summary-detail">· ${en?`fill in the ${tab==='lagu'?'song':'video'} YouTube/TikTok link first`:`isi link ${tab==='lagu'?'lagu':'video'} YouTube/TikTok dulu`}</span>${sufiksDitahan}`;
  const catatan=[volume===0?(en?'volume 0% (muted)':'volume 0% (bisu)'):'',ttsDibacakan&&ttsVolume===0?(en?'message voice 0% (not heard)':'suara pesan 0% (tidak terdengar)'):'',media?.startSeconds?(en?`starts at second ${media.startSeconds}`:`mulai detik ${media.startSeconds}`):'',''].filter(Boolean).join(' · ');
  const durasiPesan=normalkanDurasiPesan(textDurationSeconds);
  const isi=tab==='teks'
    ?(ttsDibacakan
      ?(en?`Message shows at least ${durasiPesan} seconds and is read aloud`:`Pesan tampil minimal ${durasiPesan} detik dan dibacakan`)
      :(en?`Message shows for ${durasiPesan} seconds`:`Pesan tampil ${durasiPesan} detik`))
    :media?.kind==='tiktok-pendek'
      ?(en?`${tab==='lagu'?'Song':'Video'} TikTok short link cannot play automatically yet; the streamer opens the original link from Live Control`:`${tab==='lagu'?'Lagu':'Video'} TikTok link pendek belum bisa diputar otomatis; streamer membuka link aslinya dari Kontrol Live`)
      :(en?`${tab==='lagu'?'Song':'Video'}${sumber} plays ${formatDurasiMenitDetik(durasi,'en')}${tab!=='lagu'&&ttsDibacakan?' and the message is read aloud':''}`:`${tab==='lagu'?'Lagu':'Video'}${sumber} diputar ${formatDurasiMenitDetik(durasi)}${tab!=='lagu'&&ttsDibacakan?' dan pesan dibacakan':''}`);
  return `<b class="gift-summary-amount">${rp(amount)}</b> <span class="gift-summary-detail">· ${isi}${catatan?' · '+catatan:''}</span>${sufiksDitahan}`;
}
function parseCatalog(value,fallback){
  const list=[...new Set(String(Array.isArray(value)?value.join(','):value||'').split(',').map(x=>Number(String(x).replace(/[^0-9]/g,'')))
    .filter(n=>n>=500 && n%500===0))].sort((a,b)=>a-b);
  return list.length?list.slice(0,8):[...fallback];
}
// Katalog harga dan kata terlarang per kolom: tiap item kotak sendiri, bisa ditambah/dihapus satu per satu.
function itemColHtml(name,value,opts={}){
  const attrs=opts.type==='number'?'type="text" inputmode="numeric" autocomplete="off" data-format-ribuan data-batas-angka="10000000"':'type="text" maxlength="40" data-batas-huruf="40"';
  const shown=opts.type==='number'&&value!==''?angkaRibuan(value):value;
  const nomor=Number(opts.index||0)+1;
  const label=`${opts.label||name} ${nomor}`;
  const hapusLabel=opts.language==='en'?'Remove':'Hapus';
  return `<div class="item-col"><input name="${name}" ${attrs} value="${esc(shown)}" placeholder="${esc(opts.placeholder||'')}" aria-label="${esc(label)}">
    <button type="button" class="item-remove" data-remove-item aria-label="${hapusLabel} ${esc(label)}" title="${hapusLabel}">×</button></div>`;
}
function itemListHtml(name,label,values,opts={}){
  const items=values&&values.length?values:[''];
  const maks=opts.max||0;
  return `<div class="item-field" data-item-field="${name}" data-item-type="${opts.type||'text'}" data-item-placeholder="${esc(opts.placeholder||'')}" data-item-label="${esc(label)}" data-item-language="${esc(opts.language||'id')}" ${maks?`data-item-max="${maks}"`:''}>
    <span class="item-label">${label}</span>
    <div class="item-list">${items.map((v,i)=>itemColHtml(name,v,{...opts,label,index:i})).join('')}</div>
    <button type="button" class="btn ghost btn-small" data-add-item ${maks&&items.length>=maks?'disabled':''}>${esc(opts.addText||('+ Tambah '+(opts.addLabel||'kolom')))}</button>
    ${maks?`<small class="item-count" data-item-count>${esc(opts.countText||(items.length+'/'+maks))}</small>`:''}
  </div>`;
}
function perbaruiItemList(field){
  if(!field) return;
  const list=field.querySelector('.item-list');
  const label=field.dataset.itemLabel||field.dataset.itemField;
  [...list.children].forEach((col,i)=>{
    const input=col.querySelector('input');
    if(input) input.setAttribute('aria-label',`${label} ${i+1}`);
    const hapus=col.querySelector('[data-remove-item]');
    if(hapus){
      const hapusLabel=field.dataset.itemLanguage==='en'?'Remove':'Hapus';
      hapus.setAttribute('aria-label',`${hapusLabel} ${label} ${i+1}`);
      hapus.title=hapusLabel;
    }
  });
  const maks=Number(field.dataset.itemMax||0);
  const tambah=field.querySelector('[data-add-item]');
  if(tambah&&maks) tambah.disabled=list.children.length>=maks;
  const hitung=field.querySelector('[data-item-count]');
  // Hitungan hanya kolom terisi; kolom kosong bukan 1 item.
  const terisi=[...list.querySelectorAll('input')]
    .filter(input=>input.value.trim()).length;
  if(hitung&&maks) hitung.textContent=`${terisi}/${maks}`;
}
function sliderHtml(tab){
  if(!tab.sliderMax) return '';
  // Maksimum dan nilai awal diselaraskan ke langkah Rp500 dari minimum,
  // supaya tombol geser selalu bisa digeser sampai habis ke ujung kanan
  // walau minimum gift diubah streamer.
  const max=Math.max(tab.min,tab.min+Math.floor((tab.sliderMax-tab.min)/500)*500);
  const value=Math.min(max,Math.max(tab.min,tab.min+Math.round((tab.sliderValue-tab.min)/500)*500));
  const enS=tab.language==='en';
  const labelGeser=enS?(tab.id==='lagu'?'Song amount':'Video amount'):tab.sliderLabel;
  return `<label>${labelGeser} <b data-slider-value>${rp(value)}</b> · ${enS?'max.':'maks.'} ${rp(max)}
    <input class="slider" type="range" min="${tab.min}" max="${max}" step="500" value="${value}" data-price="${tab.pricePerSecond||DEFAULTS.pricePerSecond}" data-max-duration="${normalkanDurasiMaksMedia(tab.maxDuration)}"></label>`;
}
// v185 Teks di bawah katalog halaman streamer teks saja tanpa
// kolom/kotak; nominal oranye, keterangan abu, ditahan merah.
// v184 Teks di bawah katalog halaman streamer menyebut hasil
// gift dengan jelas, termasuk pesan yang ikut dibacakan.
// v183 Baris aturan halaman streamer tab Pesan hanya nominal
// minimal; harga per detik dan durasi maks. hanya Video/Lagu.
// v182 Label halaman streamer "Nominal *" saja, tanpa teks sendiri.
// v181 Nominal halaman streamer tandanya wajib (*), bukan opsional.
// v180 Label Pesan halaman streamer hanya "Pesan *".
// v179 Teks form gift dan Overlay Video dipadatkan:
// label/hint singkat, ringkasan nominal tidak dobel.
// v178 Tanda kolom form gift simbol saja: * wajib diisi,
// \u25cb boleh kosong. Arti lengkapnya di title untuk yang
// mengarahkan kursor; input wajib tetap memakai required.
function tandaWajib(en){return `<span class="tanda-wajib" title="${en?'Required':'Wajib diisi'}" aria-hidden="true">*</span>`;}
function tandaOpsional(en){return `<span class="tanda-opsional" title="${en?'Optional':'Boleh kosong'}" aria-hidden="true">\u25cb</span>`;}
function messageFieldHtml(value,labelText='Pesan',language){
  const text=String(value||'');
  const satuan=language==='en'?'characters':'huruf';
  return `<label class="message-field"><span class="message-head"><span>${labelText}</span><span class="message-count" data-message-count data-count-unit="${satuan}" aria-live="polite">${text.length}/150 ${satuan}</span></span><textarea name="message" minlength="1" maxlength="150" data-batas-huruf="150" rows="6" data-message-input required>${esc(text)}</textarea></label>`;
}
function giftForm(tab){
  const en=tab.language==='en';
  const T=(id,enText)=>en?enText:id;
  const linkLabel = tab.id==='teks' ? T('Link video/lagu','Video/song link')+' '+tandaOpsional(en) :
    tab.id==='video' ? T('Link video YouTube/TikTok','YouTube/TikTok video link')+' '+tandaWajib(en) : T('Link lagu YouTube/TikTok','YouTube/TikTok song link')+' '+tandaWajib(en);
  const linkHint = tab.id==='teks'
    ? `<span class="field-hint">${T('Putar manual.','Manual playback.')}</span>` : '';
  const sumber=tab.id==='video'&&tab.sources
    ? `<p class="field-hint">${T('Sumber','Sources')}: ${esc(tab.sources)}.</p>`:'';
  // v206 Kolom nominal terisi nominal terpilih, bukan kosong.
  const terpilih=tab.catalog&&tab.catalog.length
    ?tab.catalog[Math.min(1,tab.catalog.length-1)]:tab.min;
  return `${tab.disabledReason?`<div class="notice gift-closed-notice" role="alert">${esc(tab.disabledReason)}</div>`:''}<form class="gift-form" data-tab="${tab.id}" novalidate
      data-price="${tab.pricePerSecond||DEFAULTS.pricePerSecond}"
      data-max-duration="${normalkanDurasiMaksMedia(tab.maxDuration)}"
      data-min="${tab.min}" data-autoplay-limit="${tab.autoplayLimit||DEFAULTS.autoplayLimit}"
      data-tts-on="${tab.ttsOn!==false}" data-min-tts="${tab.minTts||DEFAULTS.minTts}">
    <fieldset ${tab.disabledReason?'disabled':''}>
    <label>${T('Nominal','Amount')} ${tandaWajib(en)}<input name="custom" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan data-batas-angka="10000000" placeholder="${T('Contoh 7.500','Example 7.500')}" value="${angkaRibuan(terpilih)}"><small class="field-warning" id="nominal-warning-${tab.id}" data-nominal-warning hidden></small></label>
    ${catalogHtml(tab)}${sliderHtml(tab)}
    <div class="gift-summary" data-gift-summary aria-live="polite"></div>
    <label>${T('Nama','Name')} ${tandaWajib(en)}<input name="name" maxlength="30" data-batas-huruf="30" placeholder="${T('Nama kamu','Your name')}" autocomplete="name" required></label>
    ${toggleHtml('anonymous',T('Kirim sebagai anonim','Send as anonymous'),false)}
    <label>Email ${tandaWajib(en)}<input name="email" type="email" maxlength="254" data-batas-huruf="254" placeholder="nama@email.com" autocomplete="email" required></label>
    ${toggleHtml('hideEmail',T('Sembunyikan email','Hide email'),false)}
    ${messageFieldHtml('',T('Pesan','Message')+' '+tandaWajib(en),tab.language)}
    ${tab.id!=='teks'||tab.manualLinkOn!==false?`<label>${linkLabel}<input name="link" type="url" maxlength="2000" data-batas-huruf="2000" placeholder="https://" ${tab.id==='lagu'||tab.id==='video'?'required':''}><small class="field-warning" id="link-warning-${tab.id}" data-link-warning hidden></small>${linkHint}${sumber}</label>`:''}
    ${(tab.id==='video'||tab.id==='lagu')&&tab.manualLinkOn!==false?`<label>${T('Link khusus untuk putar manual','Special link for manual playback')} ${tandaOpsional(en)}<input name="manualLink" type="url" maxlength="2000" data-batas-huruf="2000" placeholder="https://"><span class="field-hint">${T('Tampil di overlay untuk putar manual.','Shown on the overlay for manual playback.')}</span></label>`:''}
    <label class="check"><input type="checkbox" name="consent" required><span>${T('Saya 17+ dan setuju gift sukarela, tidak dapat dikembalikan, bukan komersial/ilegal.','I am 17+ and agree this gift is voluntary, non-refundable, and not commercial/illegal.')}</span></label>
    <p><button class="btn" type="submit" ${tab.disabledReason?`disabled title="${esc(tab.disabledReason)}"`:''}>${T('Ambil link gift','Get gift link')}</button></p>
    </fieldset>
    <div class="form-result"></div>
  </form>`;
}
const REGISTRATION_OPEN=false; // Pendaftaran streamer ditutup dulu selama perbaikan.
function validateRegistration({name,slug='',password='',confirmPassword=''}={}){
  if(name!==undefined){
    const cekNama=validateNamaWajib('Nama streamer',name,'streamerName',30);
    if(!cekNama.ok) return cekNama;
  }
  const namaHalaman=String(slug).trim();
  if(!/^[a-z0-9][a-z0-9-]{1,18}[a-z0-9]$/.test(namaHalaman))
    return {ok:false,field:'slug',reason:'Nama halaman 3-20 karakter: huruf kecil, angka, tanda hubung (tidak di awal/akhir).'};
  const kataSandi=String(password);
  if(kataSandi.length<8 || !/[A-Za-z]/.test(kataSandi) || !/[0-9]/.test(kataSandi))
    return {ok:false,field:'password',reason:'Kata sandi harus minimal 8 karakter dan mengandung huruf dan angka.'};
  if(kataSandi!==String(confirmPassword))
    return {ok:false,field:'confirmPassword',reason:'Konfirmasi kata sandi tidak sama.'};
  return {ok:true};
}
// Aturan centang Daftar: hidup saat mengetik, satu sumber dengan validateRegistration.
// slugAvailable hanya true sesudah checkSlugAvailable membuktikan nama halaman
// belum dipakai di Supabase. Cek ini tetap jalan walau pendaftaran ditutup
// (hanya membaca ketersediaan, tidak membuat akun; tombol Daftar tetap mati).
function registrationRules({slug='',password='',confirmPassword='',slugAvailable=false}={}){
  const nama=String(slug), sandi=String(password), konfirmasi=String(confirmPassword);
  const slugFormat=nama.length>=3 && nama.length<=20 && /^[a-z0-9-]+$/.test(nama)
    && !nama.startsWith('-') && !nama.endsWith('-');
  return {
    slugLength:nama.length>=3 && nama.length<=20,
    slugChars:/^[a-z0-9-]+$/.test(nama),
    slugEnds:nama.length>0 && !nama.startsWith('-') && !nama.endsWith('-'),
    slugAvailable:slugFormat && slugAvailable===true,
    passwordLength:sandi.length>=8,
    passwordLetter:/[A-Za-z]/.test(sandi),
    passwordNumber:/[0-9]/.test(sandi),
    confirmSame:konfirmasi.length>0 && konfirmasi===sandi
  };
}
// Nama halaman yang tidak boleh dipakai streamer karena bentrok rute web.
const RESERVED_SLUGS=new Set(['admin','masuk','daftar','lupa-kata-sandi','streamer','kontrol','profil','overlay','pengaturan-overlay','pendukung','gift','cekringan']);
// Cek ketersediaan nama halaman ke Supabase (tabel streamers, kolom slug unik,
// policy streamers_public_read mengizinkan baca slug). Tetap dicek walau
// pendaftaran ditutup supaya centang "Nama halaman tersedia" jujur hijau
// bila memang belum dipakai; ini hanya membaca, akun tidak dibuat dan
// tombol Daftar tetap mati selama REGISTRATION_OPEN=false.
async function checkSlugAvailable(slug,client){
  const nama=String(slug||'').trim();
  const clientDiberikan=client!==undefined;
  if(!/^[a-z0-9][a-z0-9-]{1,18}[a-z0-9]$/.test(nama)) return {available:false,checked:false,reason:'format'};
  if(RESERVED_SLUGS.has(nama)) return {available:false,checked:true,reason:'terlarang'};
  if(client===undefined) client=typeof getSupabase==='function'?getSupabase():null;
  try{
    if(client&&typeof client.from==='function'){
      const {data,error}=await client.from('streamers').select('slug').eq('slug',nama).maybeSingle();
      if(!error) return data?{available:false,checked:true,reason:'sudah-dipakai'}:{available:true,checked:true,reason:'tersedia'};
      if(clientDiberikan) return {available:false,checked:false,reason:'gagal-cek'};
      // Client live gagal (mis. grant anon belum ada): coba REST langsung
      // di bawah sebelum menyerah, supaya satu jalur gagal tidak mematikan cek.
    }
    // Cadangan bila library Supabase (CDN) belum/gagal termuat: baca slug
    // langsung lewat REST dengan anon key publik yang sama, policy
    // streamers_public_read. Hanya membaca, tidak membuat akun.
    if(!clientDiberikan && typeof fetch==='function' && typeof SUPABASE_URL!=='undefined'){
      const res=await fetch(SUPABASE_URL+'/rest/v1/streamers?select=slug&slug=eq.'+encodeURIComponent(nama),
        {headers:{apikey:SUPABASE_ANON_KEY,Authorization:'Bearer '+SUPABASE_ANON_KEY,Accept:'application/json'}});
      if(!res.ok) return {available:false,checked:false,reason:'gagal-cek'};
      const rows=await res.json();
      return Array.isArray(rows)&&rows.length?{available:false,checked:true,reason:'sudah-dipakai'}:{available:true,checked:true,reason:'tersedia'};
    }
    return {available:false,checked:false,reason:'belum-terhubung'};
  }catch(e){
    return {available:false,checked:false,reason:'gagal-cek'};
  }
}
function ruleListHtml(items){
  return `<ul class="auth-rules">${items.map(([key,text])=>`<li data-rule="${key}"><span class="auth-rule-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 12.5 5 5 10-11"/></svg></span><span class="auth-rule-text">${text}</span></li>`).join('')}</ul>`;
}
function passwordFieldHtml(name,label,placeholder,extra='',autocomplete='new-password'){
  return `<label>${label}<span class="auth-pw"><input name="${name}" type="password" placeholder="${placeholder}" ${extra} autocomplete="${autocomplete}" required><button class="auth-eye" type="button" data-eye="${name}" aria-pressed="false" aria-label="Tampilkan ${label.toLowerCase()}" title="Tampilkan ${label.toLowerCase()}">${EYE_SVG}</button></span></label>`;
}
function hashLocal(text){ let h=5381; for(const c of String(text)) h=((h*33)^c.charCodeAt(0))>>>0; return String(h); }
// Keadaan masuk lokal untuk pengujian; versi live diganti sesi server Supabase.
function loginLocal(store,{mode='masuk',email='',password='',confirmPassword='',name='',slug=''}={}){
  ensureState(store);
  const potretAkun=structuredClone(store);
  const cleanEmail=String(email).trim().toLowerCase();
  if(mode==='daftar' && !validateRegistration({name,slug,password,confirmPassword}).ok) return null;
  if(mode==='daftar' && !REGISTRATION_OPEN) return null;
  if(mode==='daftar'){
    store.profile.name=String(name).trim()||store.profile.name;
    store.profile.slug=String(slug).trim().toLowerCase()||store.profile.slug;
    store.account.isAdmin=false;
    startTrial(store);
  }else if(cleanEmail!==store.account.email){
    // v228 Masuk akun lain di browser sama membersihkan
    // antrean/Milestone/draft akun lama lebih dulu.
    if(store.account.loggedIn) resetDataStreamerLokal(store);
    store.account.isAdmin=cleanEmail.startsWith('admin@');
  }
  store.account.email=cleanEmail;
  store.account.passwordHash=hashLocal(password);
  store.account.loggedIn=true;
  // v241 Ganti akun saat storage penuh tidak mengaku berhasil:
  // keadaan lama dipulihkan persis, pemanggil menerima null.
  if(!saveStore(store)){
    pulihkanStoreDariSnapshot(store,potretAkun); return null;
  }
  return store.account;
}
function logoutLocal(store){
  ensureState(store);
  const potretAkun=structuredClone(store);
  resetDataStreamerLokal(store);
  if(!saveStore(store)){
    pulihkanStoreDariSnapshot(store,potretAkun); return null;
  }
  return store.account;
}

// ===== Supabase: Auth + profil streamer =====
// Anon key memang publik untuk browser; keamanan dijaga RLS. Service role
// tidak pernah ada di web. Pendaftaran tetap ditutup: tidak ada pembuatan akun di sini.
const SUPABASE_URL='https://rwjlxhxcafwuckjwgoyj.supabase.co';
const SUPABASE_ANON_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ3amx4aHhjYWZ3dWNrandnb3lqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgyODQ4MzYsImV4cCI6MjExMzg2MDgzNn0.8Cd4th8jnGFgqazUVcFGdhS_kzz1aZ5QsEzxMD2RyDg';
let supabaseClient=null, supabaseReady=false;
function getSupabase(){
  if(supabaseClient) return supabaseClient;
  if(typeof window==='undefined' || !window.supabase) return null;
  supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
  return supabaseClient;
}
function slugFromUser(user){
  const meta=user.user_metadata||{};
  const base=String(meta.slug||meta.display_name||meta.name||String(user.email||'streamer').split('@')[0])
    .toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,24)||'streamer';
  return base;
}
function applyStreamerRows(store,user,streamer,settings){
  ensureState(store);
  // v146 Akun berganti di browser sama: antrean/control/
  // Milestone/Subathon akun lama dibersihkan sebelum baris
  // akun baru dipasang, tidak terbawa diam-diam.
  if((store.account.id&&user?.id&&store.account.id!==user.id)
      ||(!store.account.id&&store.account.loggedIn
        &&user?.email&&store.account.email
        &&store.account.email.toLowerCase()
          !==String(user.email).toLowerCase()))
    resetDataStreamerLokal(store);
  store.account.id=user.id; store.account.email=user.email||store.account.email;
  store.account.loggedIn=true;
  store.account.isAdmin=!!((user.app_metadata||{}).is_admin||(user.user_metadata||{}).is_admin);
  if(streamer){
    store.profile.slug=streamer.slug||store.profile.slug;
    // v243 Nama server lama ber-emoji tampil utuh di Profil
    // dan ditandai tidak sah; nama hanya simbol kembali ke
    // nama halaman. TTS tetap cadangan aman.
    store.profile.name=(namaBisaDibacakan(streamer.display_name)
        ||adaEmoji(streamer.display_name))
      ?String(streamer.display_name).trim()
      :store.profile.slug;
    store.profile.qrisName=streamer.qris_recipient_name||'';
    store.profile.qrisCity=streamer.qris_city||'';
    store.profile.qrisProvider=streamer.qris_provider||'';
    store.profile.qrisMerchantId=streamer.qris_merchant_id||'';
  }
  if(settings){
    const set=store.settings;
    // v174 Kolom server null tidak menghapus bawaan lokal.
    const isiServer=(kunci,nilai)=>{ if(nilai!==undefined&&nilai!==null) set[kunci]=nilai; };
    isiServer('pricePerSecond',settings.price_per_second);
    isiServer('minText',settings.min_text_amount);
    isiServer('minMedia',settings.min_media_amount);
    isiServer('minTts',settings.min_tts_amount);
    isiServer('textDurationSeconds',settings.text_duration_seconds);
    isiServer('maxDuration',settings.max_duration_seconds);
    isiServer('autoplayLimit',settings.autoplay_limit);
    const modeServer=v=>v==='max_count'?'jumlah':v==='max_wait_seconds'?'waktu':'tanpa-batas';
    set.queueMode=modeServer(settings.queue_mode);
    if(settings.queue_limit>0){ if(set.queueMode==='jumlah') set.queueMaxCount=settings.queue_limit;
      if(set.queueMode==='waktu') set.queueMaxWaitMinutes=Math.max(1,Math.round(settings.queue_limit/60)); }
    for(const prefix of ['main','song']){
      set[prefix+'QueueMode']=set.queueMode;
      set[prefix+'QueueMaxCount']=set.queueMaxCount;
      set[prefix+'QueueMaxWaitMinutes']=set.queueMaxWaitMinutes;
      const mode=settings[prefix+'_queue_mode'];
      const limit=settings[prefix+'_queue_limit'];
      if(mode) set[prefix+'QueueMode']=modeServer(mode);
      if(limit>0){ if(set[prefix+'QueueMode']==='jumlah') set[prefix+'QueueMaxCount']=limit;
        if(set[prefix+'QueueMode']==='waktu') set[prefix+'QueueMaxWaitMinutes']=Math.max(1,Math.round(limit/60)); }
    }
    if(settings.gift_closed!==undefined&&settings.gift_closed!==null)
      set.giftClosed=!!settings.gift_closed;
    isiServer('ttsOn',settings.tts_enabled);
    if(settings.tts_timing) set.ttsBeforeVideo=settings.tts_timing!=='after';
    if(settings.tts_voice_gender!==undefined
        &&settings.tts_voice_gender!==null)
      set.ttsVoiceGender=normalkanJenisSuara(settings.tts_voice_gender);
    else if(['wanita','pria'].includes(settings.tts_voice))
      set.ttsVoiceGender=settings.tts_voice;
    else if(settings.tts_voice&&jenisSuaraDariNama(settings.tts_voice))
      set.ttsVoiceGender=jenisSuaraDariNama(settings.tts_voice);
    if(settings.tts_voice!==undefined&&settings.tts_voice!==null)
      set.ttsVoice=normalkanPilihanSuara(settings.tts_voice);
    if(Number(settings.tts_rate)>=0.7&&Number(settings.tts_rate)<=1.3) set.ttsRate=Number(settings.tts_rate);
    if(Number(settings.tts_volume)>=0&&Number(settings.tts_volume)<=100) set.ttsVolume=Math.round(Number(settings.tts_volume));
    if(settings.tts_nickname!==undefined)
      set.ttsNickname=String(settings.tts_nickname||'');
    if(Array.isArray(settings.catalog_amounts)&&settings.catalog_amounts.length) set.catalog=settings.catalog_amounts;
    if(Array.isArray(settings.text_catalog_amounts)&&settings.text_catalog_amounts.length) set.textCatalog=settings.text_catalog_amounts;
    if(Array.isArray(settings.banned_words)) store.bannedWords=settings.banned_words;
    const volumeAlertLama=set.alertSoundVolume;
    const posisiMendatarLama=set.alertHorizontalPosition;
    if(settings.alert_shape) Object.assign(set,validateAppearanceSettings({
      alertShape:settings.alert_shape,alertAccent:settings.alert_accent,
      alertTextSize:settings.alert_text_size,alertPosition:settings.alert_position,
      alertHorizontalPosition:settings.alert_horizontal_position,
      alertAnimation:settings.alert_animation,alertSound:settings.alert_sound_enabled,
      alertSoundVolume:settings.alert_sound_volume}));
    if(settings.alert_sound_volume===undefined||settings.alert_sound_volume===null)
      set.alertSoundVolume=volumeAlertLama;
    if(settings.alert_horizontal_position===undefined
        ||settings.alert_horizontal_position===null)
      set.alertHorizontalPosition=posisiMendatarLama||DEFAULTS.alertHorizontalPosition;
    if(settings.video_enabled!==undefined&&settings.video_enabled!==null) set.videoOn=settings.video_enabled;
    if(settings.video_youtube_enabled!==undefined&&settings.video_youtube_enabled!==null) set.videoYoutube=settings.video_youtube_enabled;
    if(settings.video_tiktok_enabled!==undefined&&settings.video_tiktok_enabled!==null) set.videoTiktok=settings.video_tiktok_enabled;
    if(settings.video_volume!==undefined&&settings.video_volume!==null) set.videoVolume=settings.video_volume;
    if(settings.song_share_enabled!==undefined&&settings.song_share_enabled!==null) set.songOn=settings.song_share_enabled;
    if(settings.text_manual_link_enabled!==undefined&&settings.text_manual_link_enabled!==null) set.textManualLinkOn=settings.text_manual_link_enabled;
    if(settings.video_manual_link_enabled!==undefined&&settings.video_manual_link_enabled!==null) set.videoManualLinkOn=settings.video_manual_link_enabled;
    if(settings.song_manual_link_enabled!==undefined&&settings.song_manual_link_enabled!==null) set.songManualLinkOn=settings.song_manual_link_enabled;
    if(settings.milestone_enabled!==undefined&&settings.milestone_enabled!==null) set.milestoneOn=settings.milestone_enabled;
    if(settings.song_share_stay_enabled!==undefined&&settings.song_share_stay_enabled!==null)
      set.songStay=settings.song_share_stay_enabled;
    if(settings.song_queue_list_enabled!==undefined&&settings.song_queue_list_enabled!==null)
      set.songListOn=settings.song_queue_list_enabled;
    if(settings.song_queue_list_max!==undefined&&settings.song_queue_list_max!==null)
      set.songListMax=normalkanSongListMax(settings.song_queue_list_max);
    if(settings.subathon_enabled!==undefined
        &&settings.subathon_enabled!==null)
      store.subathon.enabled=!!settings.subathon_enabled;
    // v146 subathon_start_seconds adalah waktu awal, bukan sisa
    // waktu berjalan. Sinkron sesi/reload tidak mengembalikan
    // timer yang sudah berjalan ke waktu awal.
    // v261 Sinkron server sebelum mulai tidak menghapus
    // waktu gift/manual: selisih sisa terhadap awal lama
    // dipertahankan di atas awal baru.
    const awalLamaSub=Number(store.subathon.startSeconds)||3600;
    const selisihSub=(Number(store.subathon.remainingSeconds)||0)
      -awalLamaSub;
    if(Number(settings.subathon_start_seconds)>0)
      store.subathon.startSeconds=Math.round(
        Number(settings.subathon_start_seconds));
    if(!store.subathon.started)
      store.subathon.remainingSeconds=Math.max(0,
        (store.subathon.startSeconds||3600)+selisihSub);
    if(!store.subathon.enabled){
      store.subathon.running=false; store.subathon.lastTickAt=null;
    }
    if(Number.isFinite(Number(settings.subathon_amount))
        &&settings.subathon_amount!==null
        &&settings.subathon_amount!==undefined)
      store.subathon.ruleAmount=Number(settings.subathon_amount);
    if(Number.isFinite(Number(settings.subathon_added_seconds))
        &&settings.subathon_added_seconds!==null
        &&settings.subathon_added_seconds!==undefined)
      store.subathon.ruleMinutes=Math.round(
        Number(settings.subathon_added_seconds)/60);
  }
  ensureState(store);
  saveStore(store); return store;
}
// Baca profil streamer akun yang masuk; buat baris streamers +
// streamer_settings bila belum ada (akun uji dibuat admin, pendaftaran tutup).
async function ensureStreamerProfile(client,user){
  let {data:streamer,error}=await client.from('streamers').select('*').eq('id',user.id).maybeSingle();
  if(error) throw error;
  if(!streamer){
    const meta=user.user_metadata||{};
    let slug=slugFromUser(user);
    const calonNama=String(meta.display_name||meta.name||slug).trim();
    const display=namaBisaDibacakan(calonNama)&&!adaEmoji(calonNama)
      ?calonNama.slice(0,30):slug;
    for(let attempt=0;attempt<3 && !streamer;attempt++){
      const res=await client.from('streamers')
        .insert({id:user.id,slug,display_name:display}).select().single();
      if(!res.error) streamer=res.data;
      else if(attempt<2) slug=slugFromUser(user)+'-'+user.id.replace(/-/g,'').slice(0,6+attempt*2);
      else throw res.error;
    }
  }
  let {data:settings,error:settingsError}=await client.from('streamer_settings')
    .select('*').eq('streamer_id',user.id).maybeSingle();
  if(settingsError) throw settingsError;
  if(!settings){
    const res=await client.from('streamer_settings')
      .insert({streamer_id:user.id}).select().single();
    if(res.error) throw res.error;
    settings=res.data;
  }
  return {streamer,settings};
}
let tokenSinkronSesi=0;
async function syncSupabaseSession(session){
  const token=++tokenSinkronSesi;
  const store=loadStore();
  if(!session||!session.user){
    if(store.account.id||store.account.loggedIn)
      resetDataStreamerLokal(store);
    else { store.account.id=null; store.account.loggedIn=false;
      store.account.isAdmin=false; }
    saveStore(store); return store;
  }
  // v228 Akun berganti dibersihkan SEBELUM profil baru
  // dibaca, termasuk bila bacanya gagal: antrean/Milestone
  // akun lama tidak pernah tampil sebagai akun baru, dan
  // sinkron lama yang selesai belakangan tidak menimpa
  // sinkron akun yang lebih baru.
  const akunLama=store.account;
  if((akunLama.id&&akunLama.id!==session.user.id)
      ||(akunLama.loggedIn&&session.user.email
        &&akunLama.email
        &&akunLama.email.toLowerCase()
          !==String(session.user.email).toLowerCase())){
    resetDataStreamerLokal(store);
    store.account.id=session.user.id;
    store.account.email=session.user.email||'';
    store.account.loggedIn=true;
    saveStore(store);
  }
  const client=getSupabase();
  const awalSinkron=structuredClone({
    profile:loadStoreAsli().profile,
    settings:loadStoreAsli().settings,
    bannedWords:loadStoreAsli().bannedWords,
    subathon:loadStoreAsli().subathon});
  try{
    const {streamer,settings}=await ensureStreamerProfile(client,session.user);
    if(token!==tokenSinkronSesi) return loadStore();
    const kini=loadStoreAsli();
    if(kini.account.loggedIn&&kini.account.id
        &&kini.account.id!==session.user.id) return kini;
    // v229 Gift/Reset/judul/target yang berubah selama
    // profil dibaca tidak tertimpa store awal sinkron.
    // v231 Simpan yang berhasil selama sinkron lambat juga
    // tidak ditimpa nilai server lama: kolom yang berubah
    // lokal sejak sinkron mulai dipertahankan.
    const sebelumTerap=structuredClone({
      profile:kini.profile,settings:kini.settings,
      bannedWords:kini.bannedWords,subathon:kini.subathon});
    const hasil=applyStreamerRows(kini,session.user,streamer,settings);
    for(const bagian of ['profile','settings','subathon'])
      for(const kunci of new Set([
        ...Object.keys(awalSinkron[bagian]||{}),
        ...Object.keys(sebelumTerap[bagian]||{})]))
        if(JSON.stringify(sebelumTerap[bagian]?.[kunci])
            !==JSON.stringify(awalSinkron[bagian]?.[kunci]))
          hasil[bagian][kunci]=structuredClone(
            sebelumTerap[bagian][kunci]);
    if(JSON.stringify(sebelumTerap.bannedWords)
        !==JSON.stringify(awalSinkron.bannedWords))
      hasil.bannedWords=structuredClone(sebelumTerap.bannedWords);
    saveStore(hasil); return hasil;
  }catch(e){
    if(token!==tokenSinkronSesi) return loadStore();
    const kini=loadStoreAsli();
    if(kini.account.loggedIn&&kini.account.id
        &&kini.account.id!==session.user.id) return kini;
    // Sesi tetap sah walau tabel belum siap; profil lokal
    // akun ini dipakai sementara, bukan data akun lama.
    kini.account.id=session.user.id;
    kini.account.email=session.user.email||kini.account.email;
    kini.account.loggedIn=true; saveStore(kini); return kini;
  }
}
async function initSupabaseAuth(){
  const client=getSupabase();
  if(!client||supabaseReady) return;
  supabaseReady=true;
  const {data,error}=await client.auth.getSession();
  // v231 Error membaca sesi bukan bukti sudah keluar:
  // data lokal tidak direset hanya karena koneksi gagal.
  if(!error) await syncSupabaseSession(data.session);
  client.auth.onAuthStateChange(async(_event,session)=>{
    await syncSupabaseSession(session);
    // v123 Sinkron sesi tidak menggambar ulang halaman Overlay
    // yang isianya belum disimpan.
    const route=(location.hash.replace('#/','')||'').split('?')[0];
    // v252 Keluar di tab lain: panel Overlay + draft akun
    // lama tidak tertinggal; render ke Masuk.
    if(route==='pengaturan-overlay'&&overlayDraftForms.size
        &&loadStore().account.loggedIn){
      updateNav(loadStore(),route); return;
    }
    if(!loadStore().account.loggedIn){
      overlayDraftForms.clear(); formSimpanAwal.clear();
      pemilikDraftOverlay=null;
      tutupKonfirmasiMengambang(false);
      tutupPemberitahuanMengambang();
    }
    render();
  });
  const routeAwal=(location.hash.replace('#/','')||'').split('?')[0];
  if(!(routeAwal==='pengaturan-overlay'&&overlayDraftForms.size)) render();
}
async function signInSupabase(email,password){
  const client=getSupabase();
  if(!client) return {ok:false,reason:'Koneksi akun belum siap, coba lagi sebentar.'};
  const {data,error}=await client.auth.signInWithPassword({
    email:String(email).trim().toLowerCase(),password:String(password)});
  if(error) return {ok:false,reason:'Email atau kata sandi salah, atau akun uji belum dibuat admin.'};
  await syncSupabaseSession(data.session);
  return {ok:true};
}
async function resetPasswordSupabase(email,client=getSupabase()){
  const alamat=String(email||'').trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(alamat))
    return {ok:false,reason:'Alamat email belum benar. Periksa lagi email kamu.'};
  if(!client||!client.auth||typeof client.auth.resetPasswordForEmail!=='function')
    return {ok:false,reason:'Tautan reset belum bisa dikirim. Coba lagi sebentar.'};
  const redirectTo=typeof location!=='undefined'
    ? location.origin+location.pathname+'#/masuk' : undefined;
  const {error}=await client.auth.resetPasswordForEmail(alamat,{redirectTo});
  if(error) return {ok:false,reason:'Tautan reset belum bisa dikirim. Periksa email kamu lalu coba lagi.'};
  return {ok:true};
}
async function signOutSupabase(){
  const client=getSupabase();
  if(client){
    try{
      const {error}=await client.auth.signOut();
      if(error) return {ok:false,error};
    }catch(error){ return {ok:false,error}; }
  }
  const store=loadStore();
  const potretAkun=structuredClone(store);
  resetDataStreamerLokal(store);
  // v241 Keluar saat storage penuh dilaporkan gagal jujur,
  // bukan berhasil lalu akun lama hidup lagi sesudah reload.
  if(!saveStore(store)){
    pulihkanStoreDariSnapshot(store,potretAkun);
    return {ok:false,error:new Error('storage-penuh')};
  }
  return {ok:true};
}
// Simpan profil/pengaturan streamer ke Supabase bila sedang masuk.
// v123 Hanya kolom bagian form yang disimpan yang dikirim, jadi
// Simpan antrean tidak ikut gagal karena kolom tampilan/aktivasi
// (sql/03 dan sql/04) belum ada, dan sebaliknya. Pesan gagal
// sesuai sebabnya: kolom belum ada dibedakan dari koneksi.
// v207 Satu sumber teks gagal koneksi simpan dwibahasa,
// dipakai semua jalur pintas yang melewati alasanGagalSimpan.
function alasanKoneksiGagalSimpan(){
  return loadStore().account.language==='en'
    ?'Not saved to the server yet. Check your connection, then press Save again.'
    :'Belum tersimpan ke server. Periksa koneksi lalu tekan Simpan lagi.';
}
function alasanGagalSimpan(error){
  const teks=String((error&&error.message)||(error&&error.details)||error||'').toLowerCase();
  const kode=String((error&&error.code)||'');
  const en=typeof loadStore==='function'&&loadStore().account.language==='en';
  if(kode==='42703'||kode==='PGRST204'||teks.includes('column')||teks.includes('schema cache'))
    return en?'Not saved: server column missing. Contact admin, then save again.'
       :'Belum tersimpan: kolom server belum ada. Hubungi admin, lalu simpan lagi.';
  if(kode==='23514'||teks.includes('check constraint')||teks.includes('violates'))
    return en?'Not saved: value outside allowed range. Check the fields, save again.'
       :'Belum tersimpan: nilai di luar batas. Periksa kolomnya, simpan lagi.';
  if(kode==='42501'||teks.includes('row-level security')||teks.includes('permission denied'))
    return en?'Not saved: account not allowed. Sign in again or contact admin.'
       :'Belum tersimpan: akun tidak diizinkan. Masuk lagi atau hubungi admin.';
  return en?'Not saved to the server. Check your connection, then press Save again.'
    :'Belum tersimpan ke server. Periksa koneksi lalu tekan Simpan lagi.';
}
async function saveStreamerToSupabase(store,bagian='semua',client=getSupabase()){
  // v242 Judul/target Milestone masih lokal, tidak ada
  // kolom server untuknya: Simpan judul/target saja tidak
  // boleh gagal hanya karena client Supabase belum termuat,
  // apalagi mengaku belum tersimpan ke server. Hanya
  // toggle aktif/mati yang benar-benar dikirim ke server.
  if(bagian==='milestone'&&store._milestoneKolomDiubah
      &&(!store._milestoneKolomDiubah.milestoneOn
        ||(store._milestoneKonflikAwal||[])
          .includes('milestoneOn')))
    return {ok:true};
  // v258 Judul/maksimal Subathon masih lokal; simpan itu
  // saja tidak gagal karena client/kolom server belum ada.
  const kolomServerSubathon=bagian==='subathon'
    ?['enabled','ruleAmount','ruleMinutes','startMinutes']
      .filter(k=>!store._subathonKolomDiubah
        ||(store._subathonKolomDiubah[k]
          &&!(store._subathonKonflikAwal||[]).includes(k)))
    :null;
  if(bagian==='subathon'&&store._subathonKolomDiubah
      &&!kolomServerSubathon.length)
    return {ok:true};
  if(!client||!store.account.id)
    return {ok:false,reason:alasanKoneksiGagalSimpan()};
  try{
    const set=store.settings;
    if(bagian==='profil'||bagian==='semua'){
      const cekProfil=validateProfileSettings({
        profileName:store.profile.name,profileSlug:store.profile.slug});
      if(!cekProfil.ok) return {ok:false,reason:cekProfil.reason};
      const a=await client.from('streamers').update({
        slug:store.profile.slug,display_name:store.profile.name})
        .eq('id',store.account.id);
      if(a.error) return {ok:false,reason:alasanGagalSimpan(a.error)};
      if(bagian==='profil') return {ok:true};
    }
    const kolom={
      antrean:{autoplay_limit:set.autoplayLimit,gift_closed:!!set.giftClosed,
        queue_mode:set.mainQueueMode==='jumlah'?'max_count':set.mainQueueMode==='waktu'?'max_wait_seconds':'unlimited',
        queue_limit:set.mainQueueMode==='jumlah'?set.mainQueueMaxCount:set.mainQueueMode==='waktu'?set.mainQueueMaxWaitMinutes*60:null,
        main_queue_mode:set.mainQueueMode==='jumlah'?'max_count':set.mainQueueMode==='waktu'?'max_wait_seconds':'unlimited',
        main_queue_limit:set.mainQueueMode==='jumlah'?set.mainQueueMaxCount:set.mainQueueMode==='waktu'?set.mainQueueMaxWaitMinutes*60:null,
        song_queue_mode:set.songQueueMode==='jumlah'?'max_count':set.songQueueMode==='waktu'?'max_wait_seconds':'unlimited',
        song_queue_limit:set.songQueueMode==='jumlah'?set.songQueueMaxCount:set.songQueueMode==='waktu'?set.songQueueMaxWaitMinutes*60:null},
      tampilan:{alert_shape:set.alertShape,alert_accent:set.alertAccent,
        alert_text_size:set.alertTextSize,alert_position:set.alertPosition,
        alert_horizontal_position:set.alertHorizontalPosition||DEFAULTS.alertHorizontalPosition,
        alert_animation:set.alertAnimation,alert_sound_enabled:set.alertSound,
        alert_sound_volume:set.alertSoundVolume},
      pesan:{tts_enabled:set.ttsOn,
        tts_voice:normalkanPilihanSuara(set.ttsVoice),
        tts_voice_gender:normalkanJenisSuara(set.ttsVoiceGender),
        tts_rate:set.ttsRate||1,tts_volume:set.ttsVolume??100,
        tts_nickname:set.ttsNickname||null,
        min_text_amount:set.minText,
        min_tts_amount:set.minTts,text_duration_seconds:set.textDurationSeconds,text_catalog_amounts:set.textCatalog,
        text_manual_link_enabled:set.textManualLinkOn!==false,
        banned_words:store.bannedWords},
      video:{price_per_second:set.pricePerSecond,min_media_amount:set.minMedia,
        max_duration_seconds:set.maxDuration,catalog_amounts:set.catalog,
        tts_timing:set.ttsBeforeVideo?'before':'after',video_enabled:!!set.videoOn,
        video_youtube_enabled:set.videoYoutube!==false,
        video_tiktok_enabled:set.videoTiktok!==false,
        video_volume:set.videoVolume,
        video_manual_link_enabled:set.videoManualLinkOn!==false},
      lagu:{song_share_stay_enabled:set.songStay,
        song_queue_list_enabled:set.songListOn,song_queue_list_max:set.songListMax,
        song_share_enabled:!!set.songOn,
        song_manual_link_enabled:set.songManualLinkOn!==false},
      // v225 Simpan judul/target saja tidak mengirim toggle
      // basi ke server; toggle yang konflik dengan tab lain
      // juga tidak dikirim. Hanya toggle yang benar-benar
      // diubah tab ini yang dikirim.
      milestone:(store._milestoneKolomDiubah
          &&(!store._milestoneKolomDiubah.milestoneOn
            ||(store._milestoneKonflikAwal||[])
              .includes('milestoneOn')))
        ?{}:{milestone_enabled:!!set.milestoneOn},
      subathon:Object.fromEntries([
        ['enabled',['subathon_enabled',store.subathon.enabled]],
        ['startMinutes',['subathon_start_seconds',
          store.subathon.startSeconds||3600]],
        ['ruleAmount',['subathon_amount',store.subathon.ruleAmount]],
        ['ruleMinutes',['subathon_added_seconds',
          store.subathon.ruleMinutes*60]]]
        .filter(([k])=>!kolomServerSubathon
          ||kolomServerSubathon.includes(k))
        .map(([,pasangan])=>pasangan))
    };
    const isi=bagian==='semua'
      ? Object.assign({},...Object.values(kolom)) : kolom[bagian];
    if(!isi) return {ok:false,reason:alasanKoneksiGagalSimpan()};
    // Judul/target Milestone masih lokal: tidak ada kolom
    // server yang perlu dikirim untuk simpan itu.
    if((bagian==='milestone'||bagian==='subathon')
        &&!Object.keys(isi).length)
      return {ok:true};
    const b=await client.from('streamer_settings')
      .upsert({streamer_id:store.account.id,...isi});
    if(b.error) return {ok:false,reason:alasanGagalSimpan(b.error)};
    return {ok:true};
  }catch(e){ return {ok:false,reason:alasanGagalSimpan(e)}; }
}
function navItems(store,route=''){
  ensureState(store);
  if(route==='masuk' || route==='daftar' || route==='lupa-kata-sandi' || route==='streamer' || route.startsWith('gift/') || route.startsWith('redeem/')) return [];
  // Rute contoh belum masuk: tanpa navigasi sama sekali, jangan
  // tampilkan Masuk/Daftar di sidebar/bawah seolah sudah masuk.
  if(!store.account.loggedIn && route.endsWith('-contoh')) return [];
  if(!store.account.loggedIn) return ['masuk','daftar'];
  return ['kontrol','overlay','pendukung','profil',
    ...(store.account.isAdmin?['admin']:[]),'keluar'];
}
// v228 Nav terpilih ditentukan dari rute ke data-nav,
// bukan membandingkan href persis: href Overlay membawa
// ?tab= aktif, jadi perbandingan href lama tidak pernah
// cocok dan Overlay sendirian tidak oranye. Warna desain
// nav terpilih tidak diubah, hanya penandanya dibetulkan
// untuk semua halaman nav streamer web dan HP.
function navTerpilihDariRute(route=''){
  if(!route||route.endsWith('-contoh')) return null;
  return {kontrol:'kontrol','pengaturan-overlay':'overlay',
    pendukung:'pendukung',profil:'profil',pengaturan:'profil',
    admin:'admin',masuk:'masuk',daftar:'daftar',
    streamer:'streamer'}[route]||null;
}
function updateNav(store,route=''){
  document.body.classList.toggle('auth-mode',route==='masuk' || route==='daftar' || route==='lupa-kata-sandi');
  document.body.classList.toggle('streamer-mode',route==='streamer');
  document.body.classList.toggle('kontrol-mode',route==='kontrol' || route==='kontrol-contoh');
  document.body.classList.toggle('overlay-settings-mode',route==='pengaturan-overlay');
  document.body.classList.toggle('contoh-mode',!store.account.loggedIn && route.endsWith('-contoh'));
  const items=navItems(store,route);
  const navTerpilih=navTerpilihDariRute(route);
  document.querySelectorAll('[data-nav]').forEach(el=>{
    el.hidden=!items.includes(el.dataset.nav);
    if(el.dataset.nav===navTerpilih&&items.includes(el.dataset.nav))
      el.setAttribute('aria-current','page');
    else el.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-nav-group]').forEach(el=>{
    el.hidden=!store.account.loggedIn && el.dataset.navGroup!=='akun';
  });
  const nav=document.querySelector('.sidebar nav');
  if(nav) nav.style.setProperty('--nav-count',items.length);
  // v207 Sidebar/footer ikut bahasa pilihan, termasuk label
  // pendek nav bawah HP (data-short).
  const enNav=store.account.language==='en';
  const labelNav={streamer:['Halaman streamer','Streamer page','Streamer','Streamer'],
    kontrol:['Kontrol Live','Live Control','Kontrol','Live'],
    overlay:['Overlay','Overlay','Overlay','Overlay'],
    pendukung:['Pendukung','Supporters','Dukung','Support'],
    profil:['Profil','Profile','Profil','Profile'],
    admin:['Admin','Admin','Admin','Admin'],
    masuk:['Masuk','Sign in','Masuk','Sign in'],
    daftar:['Daftar','Sign up','Daftar','Sign up'],
    keluar:['Keluar','Sign out','Keluar','Sign out']};
  document.querySelectorAll('[data-nav]').forEach(el=>{
    const L=labelNav[el.dataset.nav]; if(!L) return;
    const span=el.querySelector('span');
    if(span) span.textContent=enNav?L[1]:L[0];
    el.dataset.short=enNav?L[3]:L[2];
  });
  if(nav) nav.setAttribute('aria-label',enNav?'Main menu':'Menu utama');
  const footer=document.querySelector('.footer p');
  if(footer) footer.textContent=enNav
    ?'Streamer account connected to Supabase, registration is not open yet. Gifts and queues are still local testing; proof OCR and server real-time are coming.'
    :'Akun streamer terhubung Supabase, pendaftaran belum dibuka. Gift dan antrean masih pengujian lokal; OCR bukti dan real-time server menyusul.';
  document.title=enNav
    ?'Cekringan — Viewer gifts straight to the streamer'
    :'Cekringan — Gift penonton langsung ke streamer';
  // v212 Tautan Overlay menunjuk tab aktif: klik saat sudah
  // di Overlay tidak membuat entri history dobel.
  const tautanOverlay=document.querySelector('[data-nav="overlay"]');
  if(tautanOverlay){
    tautanOverlay.setAttribute('href',
      '#/pengaturan-overlay?tab='+overlayTab);
    tautanOverlay.onclick=route==='pengaturan-overlay'
      ?event=>{ event.preventDefault();
          document.querySelector(
            `[data-overlay-tab="${overlayTab}"]`)
            ?.focus({preventScroll:true}); }
      :null;
  }
  const keluar=document.querySelector('[data-nav="keluar"]');
  // v213 Keluar bukan tautan, jadi pencegat tautan tidak
  // menangkapnya: draft dicek sebelum sesi dimatikan, bukan
  // sesudahnya. Ya baru sign out; izin keluar dipasang tepat
  // sebelum alamat berubah supaya guard render tidak menahan.
  if(keluar) keluar.onclick=()=>{
    const keluarAkun=async()=>{
      const hasil=await signOutSupabase();
      if(!hasil.ok){
        beriTahuGagal('[data-nav="keluar"]',
          loadStore().account.language==='en'
            ?'Sign out failed; session may still be active. Check connection, retry.'
            :'Keluar gagal dan sesimu mungkin masih aktif. Periksa koneksi, lalu tekan Keluar lagi.',
          keluar);
        return;
      }
      izinkanKeluarDraft=true; location.hash='#/'; render(); };
    if(!konfirmasiKeluarDraft(keluar,keluarAkun)) keluarAkun();
  };
}
function avatarHtml(store,cls='avatar'){
  return store.profile.photo?`<img class="${cls} avatar-photo" src="${store.profile.photo}" alt="Foto profil ${esc(store.profile.name)}">`
    :`<div class="${cls}" aria-hidden="true">${esc((store.profile.name||'R').trim().charAt(0).toUpperCase())}</div>`;
}

// Contoh alert Tampilan overlay: bergantian otomatis pesan,
// video, gift lagu, gift besar ditahan. Tanpa bulat inisial,
// tanpa label jenis gift.
// v121 Gift lagu seperti gift pesan/video: contohnya hanya
// pemberitahuan gift sebentar. Daftar lagu kartu tetap seperti
// Milestone/Subathon, beda fungsi beda tempat, tidak ikut gift;
// contoh kartu daftar lagu ada di submenu Overlay Lagu.
// v136 Gift besar ditahan juga masuk contoh alert (panel
// keempat, nama+nominal saja tanpa pesan) supaya streamer
// melihat semua settingan tampilan berlaku untuknya juga.
// v139 Posisi mendatar alert Kiri/Tengah/Kanan diatur di
// Tampilan overlay, bukan dengan menggeser kotak Browser
// Source selebar kanvas (itu ikut menggeser Milestone,
// Subathon, daftar lagu, dan gift besar keluar layar).
// Bawaan Kanan sama seperti kolom alert sebelumnya. Berlaku
// alert pesan/video, notif lagu, gift besar ditahan, Tes
// overlay, dan contoh alert; kartu tetap Milestone,
// Subathon, dan daftar lagu tetap di zonanya.
function posisiMendatarAlert(set){
  return normalkanEnumTampilan(set).alertHorizontalPosition;
}
function kelasSampingAlert(set){
  return 'alert-samping-'+posisiMendatarAlert(set);
}
// v208 Satu sumber nama jenis contoh alert dwibahasa untuk
// aria titik, label titik terlihat, dan label jenis berjalan.
function labelContohAlert(jenis,en){
  return {teks:en?'Message':'Pesan',video:'Video',
    lagu:en?'Song gift':'Gift lagu',
    'gift-besar':en?'Large gift':'Gift besar'}[jenis]
    ||(en?'Message':'Pesan');
}
function contohAlertHtml(set,language){
  const kelasContoh=kelasTampilan(set);
  // v205 Contoh sama Tes/asli: tidak ada baris "Durasi
  // contoh" yang tidak ada di alert video sungguhan.
  const card=(jenis,inner)=>`<div class="contoh-panel" data-contoh-panel="${jenis}" ${jenis==='teks'?'':'hidden'}>${inner}</div>`;
  // v206 Nominal contoh tidak melewati batas putar otomatis:
  // gift sebesar itu aslinya ditahan, bukan alert biasa.
  const nominalContoh=dasar=>rp(Math.min(dasar,
    set.autoplayLimit||dasar));
  const head=(nama,nominal,pesan,linkOn)=>`<div class="contoh-head"><b><span class="contoh-nama">${nama}</span> mengirim <span class="contoh-nominal">${nominal}</span></b></div>${linkOn?'<span class="manual-link">https://youtube.com/watch?v=contoh</span>':''}<p class="contoh-pesan">“${pesan}”</p>`;
  const enC=language==='en';
  return `<div class="contoh-alert-head"><b>${enC?'Alert example':'Contoh alert'}</b><span class="contoh-jenis" data-contoh-jenis>${enC?'Example: Message':'Contoh: Pesan'}</span><span>${enC?'transparent background in OBS':'latar transparan di OBS'}</span></div>
  <div class="appearance-preview contoh-stage alert-bentuk-${kelasContoh.bentuk} alert-pos-${kelasContoh.posisi} ${kelasContoh.samping} alert-size-${kelasContoh.ukuran}" data-contoh-stage style="--alert-accent:${kelasContoh.aksen}">
    ${card('teks',`<div class="contoh-card">${head('Budi',nominalContoh(10000),'Semangat live-nya bang!',set.textManualLinkOn!==false)}</div>`)}
    ${card('video',`${set.videoOn?'':`<p class="contoh-off-note">${enC?'Video is not active yet':'Video belum aktif'}</p>`}<div class="contoh-card"><div class="media-wrap contoh-video-embed">${mediaEmbedHtml({id:'contoh-alert-video',mediaLink:'https://youtube.com/watch?v=aqz-KE-bpKQ',videoSettings:{videoVolume:0}},true,'main-frame',{role:'contoh',autoplay:false,volume:0,lazy:true,title:language==='en'?'Viewer gift video example':'Contoh video gift penonton'})}</div>${head('Budi',nominalContoh(20000),'Video ini lucu banget bang!',set.videoManualLinkOn!==false)}</div>`)}
    ${card('lagu',`${set.songOn?'':`<p class="contoh-off-note">${enC?'Song is not active yet':'Lagu belum aktif'}</p>`}<div class="contoh-notice"><b><span class="contoh-nama">Budi</span> mengirim <span class="contoh-nominal">${nominalContoh(Math.max(10000,set.minMedia||DEFAULTS.minMedia))}</span></b>${set.songManualLinkOn!==false?'<span class="manual-link">https://youtube.com/watch?v=contoh</span>':''}<span>“Lagunya enak bang!”</span><span class="contoh-judul-lagu">Judul lagu pilihan penonton - Nama penyanyi</span></div>`)}
    ${card('gift-besar',`<div class="contoh-held"><b><span class="contoh-nama">Budi</span> mengirim <span class="contoh-nominal" data-contoh-gift-besar-nominal>${rp((set.autoplayLimit||100000)+50000)}</span></b></div>`)}
  </div>
  <div class="contoh-dots" role="group" aria-label="${enC?'Choose alert example':'Pilih contoh alert'}">${['teks','video','lagu','gift-besar'].map((j,i)=>`<button type="button" data-contoh-dot="${j}" class="${i===0?'active':''}" aria-label="${enC?'Example':'Contoh'} ${labelContohAlert(j,enC)}" title="${enC?'Example':'Contoh'} ${labelContohAlert(j,enC)}" aria-pressed="${i===0}"><span>${labelContohAlert(j,enC)}</span></button>`).join('')}</div>
  <p class="overlay-note contoh-alert-note">${enC?'Example and Test use these choices; the real overlay changes after Save. The example text stays in Indonesian, like the viewer overlay.':'Contoh dan Tes memakai pilihan ini; overlay asli berubah sesudah Simpan.'}</p>`;
}
const pages = {
  auth(mode){
    const daftar = mode==='daftar';
    const lupa = mode==='lupa';
    return `<div class="auth-shell auth-shell-sama">
      <section class="auth-card auth-sama-card${daftar?' auth-daftar':''}">
        <div class="auth-card-head"><span class="brand-dot"></span>Cekringan</div>
        <div class="auth-card-body">
        <h1>${lupa?'Lupa kata sandi?':daftar?'Buat akun streamer':'Selamat datang kembali'}</h1>
        <p class="auth-subtitle">${lupa?'Masukkan email akun streamer kamu. Tautan untuk membuat kata sandi baru akan dikirim ke email itu.':daftar?'Satu akun untuk halaman gift, overlay, dan Kontrol Live kamu.':'Masuk untuk mengatur halaman gift, overlay, dan Kontrol Live kamu.'}</p>
        ${daftar?'<div class="notice auth-status"><b>Pendaftaran belum dibuka.</b><span>Cekringan masih diperbaiki, jadi akun baru belum bisa dibuat.</span></div>':''}
        <form class="auth-form" data-mode="${mode}" novalidate>
          <fieldset>
          ${daftar?`<label>Nama streamer<input name="streamerName" maxlength="30" data-batas-huruf="30" placeholder="Nama streamer kamu" autocomplete="name" required></label>
          <label>Nama halaman<span class="auth-slug"><span>cekringan.id/</span><input name="slug" minlength="3" maxlength="20" data-batas-huruf="20" pattern="[a-z0-9][a-z0-9-]{1,18}[a-z0-9]" title="3-20 karakter, hanya huruf kecil, angka, dan tanda hubung, tidak diawali atau diakhiri tanda hubung" placeholder="rakaplay" autocomplete="off" required></span>${ruleListHtml([['slugLength','3–20 karakter'],['slugChars','Hanya huruf kecil, angka, dan tanda hubung'],['slugEnds','Tidak diawali atau diakhiri tanda hubung'],['slugAvailable','Nama halaman tersedia']])}</label>`:''}
          <label>Email<input name="email" type="email" maxlength="254" data-batas-huruf="254" placeholder="nama@email.com" autocomplete="email" required></label>
          ${lupa?'':daftar?passwordFieldHtml('password','Kata sandi','Kata sandi','minlength="8" pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,}" title="Minimal 8 karakter, mengandung huruf dan angka"')+ruleListHtml([['passwordLength','Minimal 8 karakter'],['passwordLetter','Mengandung huruf'],['passwordNumber','Mengandung angka']]):passwordFieldHtml('password','Kata sandi','Kata sandi','','current-password')}
          ${daftar?passwordFieldHtml('confirmPassword','Konfirmasi kata sandi','Ulangi kata sandi','minlength="8"')+ruleListHtml([['confirmSame','Sama dengan kata sandi']]):''}
          ${daftar?'<label>Wilayah<select name="region" required><option selected>Indonesia</option><option>Malaysia</option><option>Singapura</option><option>Brunei Darussalam</option><option>Thailand</option><option>Filipina</option><option>Vietnam</option><option>Lainnya</option></select></label>':''}
          ${daftar?'<label class="check auth-terms"><input type="checkbox" name="terms" required><span>Saya berumur 17 tahun ke atas dan menyetujui syarat penggunaan Cekringan.</span></label>':''}
          ${mode==='masuk'?'<p class="auth-forgot"><a href="#/lupa-kata-sandi">Lupa kata sandi?</a></p>':''}
          <p class="auth-submit"><button class="btn" type="submit" ${daftar?'disabled':''}>${lupa?'Kirim tautan reset':daftar?'Daftar':'Masuk'}</button></p>
          </fieldset>
          <div class="form-result"></div>
        </form>
        ${lupa?'<p class="auth-back"><a class="btn ghost" href="#/masuk">Kembali ke Masuk</a></p>'
          :`<p class="auth-note">${daftar?'Sudah punya akun uji? <a href="#/masuk">Masuk</a>':'Pendaftaran streamer belum dibuka.<br>Belum punya akun? <a href="#/daftar">Daftar</a>'}</p>`}
        </div>
      </section>
    </div>`;
  },
  streamer(){
    const store=loadStore(), set=store.settings;
    // Hanya Pesan otomatis aktif; Video dan Lagu tampil
    // ke penonton sesudah diaktifkan streamer di Overlay.
    const tabTampil=TABS.filter(t=>t.id==='teks'
      ||(t.id==='video'&&set.videoOn)||(t.id==='lagu'&&set.songOn));
    if(!tabTampil.some(t=>t.id===activeTab)) activeTab='teks';
    const base=TABS.find(t=>t.id===activeTab);
    const langgananAktif=subscriptionStatus(store).aktif;
    const maksMedia=normalkanDurasiMaksMedia(set.maxDuration);
    const tab={...base,pricePerSecond:set.pricePerSecond,maxDuration:maksMedia,minTts:set.minTts,ttsOn:set.ttsOn,
      manualLinkOn:linkKhususAktif(set,base.id),
      autoplayLimit:set.autoplayLimit,
      sources:[set.videoYoutube?'YouTube':null,set.videoTiktok?'TikTok':null].filter(Boolean).join(store.account.language==='en'?' and ':' dan '),
      sliderMax:base.id==='teks'?base.sliderMax:Math.max(set.minMedia,
        Math.ceil(set.pricePerSecond*maksMedia/500)*500,
        ...(set.catalog||[])),
      sliderValue:base.id==='teks'?base.sliderValue:Math.min(
        Math.max(set.minMedia,Math.ceil(set.pricePerSecond*maksMedia/500)*500),
        Math.max(set.minMedia,Math.round(set.pricePerSecond*180/500)*500)),
      min:base.id==='teks'?set.minText:set.minMedia,
      catalog:base.id==='teks'?set.textCatalog:set.catalog,language:store.account.language,
      disabledReason:(()=>{const c=cekBatasAntrean(store,base.id);return c.ok?'':c.reason;})()};
    return `<div class="page-shell"><section class="auth-sama-card page-card streamer-card">
      <div class="auth-card-head streamer-card-head"><span class="streamer-brand"><span class="brand-dot"></span>Cekringan</span><span class="streamer-auth-actions"><button type="button" class="streamer-lang" data-lang-toggle aria-label="${store.account.language==='en'?'Language: English. Change language':'Bahasa: Indonesia. Ganti bahasa'}" title="${store.account.language==='en'?'Change language':'Ganti bahasa'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.9 5.7 3.9 9S14.5 18.4 12 21c-2.5-2.6-3.9-5.7-3.9-9S9.5 5.6 12 3Z"/></svg><span>${store.account.language==='en'?'EN':'ID'}</span></button><a href="#/masuk">${store.account.language==='en'?'Sign in':'Masuk'}</a><a class="streamer-daftar" href="#/daftar">${store.account.language==='en'?'Sign up':'Daftar'}</a></span></div>
      <div class="auth-card-body streamer-card-body">
      <div class="profile-head streamer-head">${avatarHtml(store)}<div><h1 class="page-title">${esc(store.profile.name)}</h1><p class="hint">cekringan.id/${esc(store.profile.slug)} · ${store.account.language==='en'?'example streamer page':'contoh halaman streamer'}</p></div></div>
      ${(()=>{ const info=infoAntrean(store,tab.id);
        const cekAntrean=cekBatasAntrean(store,tab.id);
        const penuh=!cekAntrean.ok;
        const enQ=store.account.language==='en';
        const jedaTeks=info.pausedByVideo?(enQ?'cannot be estimated yet (song paused while a video plays)':'belum bisa diperkirakan (video diputar)'):info.paused?(tab.id==='lagu'?(enQ?'unknown (song paused)':'belum bisa diperkirakan (lagu dijeda)'):(enQ?'unknown (queue paused)' :'belum bisa diperkirakan (antrean dijeda)')):formatPerkiraanTunggu(info.estimatedWaitSeconds,store.account?.language);
        return enQ?`<p class="streamer-queue">${tab.id==='lagu'?'Song queue':'Main queue'} <b>${info.waitingCount} ${tab.id==='lagu'?(info.waitingCount===1?'song':'songs'):(info.waitingCount===1?'gift':'gifts')} waiting</b>${info.playing?' · <b>1 now playing</b>':''}${info.heldCount?` · <b>${info.heldCount} large ${info.heldCount===1?'gift':'gifts'} held</b>`:''}${info.unpaidCount?` · ${info.unpaidCount} unpaid ${info.unpaidCount===1?'link':'links'}`:''}${info.paidReservedCount?` · ${info.paidReservedCount} paid ${info.paidReservedCount===1?'gift':'gifts'} not in yet`:''} · estimated wait <b>${jedaTeks}</b>${cekAntrean.closed?' · <b>gifts temporarily closed</b>':penuh?' · <b>full</b>':''}.</p>`
        :`<p class="streamer-queue">${tab.id==='lagu'?'Antrean lagu':'Antrean utama'} <b>${info.waitingCount} ${tab.id==='lagu'?'lagu':'gift'} menunggu</b>${info.playing?` · <b>1 ${tab.id==='lagu'?'lagu':'gift'} sedang diputar</b>`:''}${info.heldCount?` · <b>${info.heldCount} gift besar ditahan</b>`:''}${info.unpaidCount?` · ${info.unpaidCount} link belum dibayar`:''}${info.paidReservedCount?` · ${info.paidReservedCount} gift terbayar belum masuk`:''} · perkiraan tunggu <b>${jedaTeks}</b>${cekAntrean.closed?' · <b>gift ditutup sementara</b>':penuh?' · <b>penuh</b>':''}.</p>`; })()}
      ${langgananAktif?`<div class="tabs" role="tablist" aria-label="${store.account.language==='en'?'Gift type':'Jenis gift'}" style="grid-template-columns:repeat(${tabTampil.length},1fr)">${tabTampil.map(t=>`<button type="button" class="tab ${t.id===activeTab?'on':''}" data-tab="${t.id}">${store.account.language==='en'?(t.id==='teks'?'Message':t.id==='lagu'?'Song':'Video'):t.label}</button>`).join('')}</div>
      <p class="streamer-rule">Min. ${rp(tab.min)}${tab.id==='teks'?'':` · ${rp(set.pricePerSecond)}/${store.account.language==='en'?'second':'detik'} · ${store.account.language==='en'?'max.':'maks.'} ${formatDurasiMenitDetik(maksMedia,store.account.language==='en'?'en':'id')}`}</p>
      ${giftForm(tab)}`:`<div class="notice">${store.account.language==='en'?'The streamer subscription has expired, gifts are off.':'Langganan streamer sudah habis, gift sedang mati.'}</div>`}
      </div></section></div>`;
  },
  profil(){
    const store=loadStore();
    const w=store.profile.wallet;
    return `<div class="label">Profil streamer · contoh data</div>
      <section class="card"><h1 class="page-title">Profil</h1>
      <p>Identitas halaman, foto profil, wallet/bank, QRIS, tampilan, bahasa, akun, dan langganan. Nominal, gift besar, dan antrean diatur di menu Overlay.</p>
      <div class="profile-head">${avatarHtml(store)}
      <div><h2>${esc(store.profile.name)}</h2><p class="hint">cekringan.id/${esc(store.profile.slug)} · contoh nama halaman</p></div></div>
      <form class="profile-form" novalidate>
        <label>Foto profil<input type="file" name="photoFile" accept="image/*"></label>
        <p class="hint">Pratinjau foto tampil di sini dan halaman streamer. Di versi live foto disimpan di server.</p>
        <p><button class="btn ghost btn-small" type="button" data-photo-delete>Hapus foto profil</button></p>
        <label>Nama streamer<input name="profileName" maxlength="30" data-batas-huruf="30" value="${esc(store.profile.name)}" required></label>
        <label>Nama halaman<input name="profileSlug" maxlength="20" data-batas-huruf="20" pattern="[a-z0-9-]+" value="${esc(store.profile.slug)}" required></label>
        <p><button class="btn" type="submit" disabled>Simpan profil</button></p><div class="form-result"></div>
      </form></section>
      <div class="settings-stack">
      <section class="card"><h2>Wallet / bank</h2>
      <p><b>QRIS streamer tetap tujuan gift utama.</b> Wallet/bank ini data tujuan pendukung streamer, misalnya untuk catatan penarikan atau tujuan cadangan.</p>
      <form class="wallet-form" novalidate>
        <label>Bank / e-wallet<select name="walletProvider">
          ${['DANA','OVO','GoPay','ShopeePay','BRI','BCA','Mandiri','BNI'].map(x=>`<option ${w.provider===x?'selected':''}>${x}</option>`).join('')}
        </select></label>
        <label>Nomor rekening / HP<input name="walletNumber" inputmode="tel" value="${esc(w.number)}" required></label>
        <label>Nama pemilik<input name="walletOwner" maxlength="60" data-batas-huruf="60" value="${esc(w.owner)}" required></label>
        <p><button class="btn" type="submit" disabled>Simpan wallet / bank</button></p><div class="form-result"></div>
      </form></section>
      <section class="card"><h2>QRIS streamer</h2>
      <p>Unggah QRIS menyusul ronde pembayaran. Sesudah diunggah, web menampilkan nama penerima, kota, penyedia, dan ID merchant/NMID dari QRIS supaya streamer yakin itu miliknya. Tidak ada verifikasi pembayaran kecil.</p>
      <div class="row"><span><b>Nama di QRIS${store.profile.qrisName?'':' contoh'}</b></span><b>${esc(!store.profile.qrisName?MERCHANT.name:(namaBisaDibacakan(store.profile.qrisName)||adaEmoji(store.profile.qrisName))?store.profile.qrisName:'Nama QRIS belum terbaca')}${adaEmoji(store.profile.qrisName)?' <span class="error">(emoji tidak boleh)</span>':''}</b></div>
      <div class="row"><span><b>Kota</b></span><b>${esc(store.profile.qrisCity||MERCHANT.city)}</b></div>
      <div class="notice">Gift penonton dibayar ke QRIS ini lewat link gift khusus. Wallet/bank di atas bukan pengganti QRIS tujuan gift.</div></section>
      <section class="card"><h2>Tampilan dan bahasa</h2>
      <form class="display-form" novalidate>
        <label>Tema tampilan<select name="theme">
          <option value="terang" ${store.account.theme==='terang'?'selected':''}>Terang</option>
          <option value="gelap" ${store.account.theme==='gelap'?'selected':''}>Gelap</option>
        </select></label>
        <p class="hint">Tema langsung terlihat. Tekan Simpan tampilan dan bahasa untuk menyimpannya. Warna aksen tetap orange.</p>
        <label>Bahasa tampilan<select name="language">
          <option value="id" ${store.account.language==='id'?'selected':''}>Indonesia</option>
          <option value="en" ${store.account.language==='en'?'selected':''}>English</option>
        </select></label>
        <p class="hint">Pilihan bahasa tersimpan. Terjemahan penuh menyusul; saat ini belum semua teks berubah.</p>
        <p><button class="btn" type="submit" disabled>Simpan tampilan dan bahasa</button></p><div class="form-result"></div>
      </form></section>
      <section class="card"><h2>Akun: email dan kata sandi</h2>
      <p class="hint">Akun terhubung Supabase. Ubah email dan kata sandi diproses server.</p>
      <div class="row"><span><b>Email sekarang</b></span><b>${esc(store.account.email)}</b></div>
      <form class="email-form" novalidate>
        <label>Email baru<input name="newEmail" type="email" maxlength="254" data-batas-huruf="254" required placeholder="email-baru@contoh.id"></label>
        <p><button class="btn ghost" type="submit">Kirim kode verifikasi email baru</button></p><div class="form-result"></div>
      </form>
      ${store.account.pendingEmail?`<form class="email-verify-form" novalidate>
        <div class="notice">Kode verifikasi contoh untuk ${esc(store.account.pendingEmail)}: <b>${esc(store.account.emailCode)}</b>. Di versi live kode dikirim ke email baru.</div>
        <label>Kode verifikasi<input name="emailCode" inputmode="numeric" maxlength="6" data-batas-huruf="6" required></label>
        <p><button class="btn" type="submit">Verifikasi dan ubah email</button></p><div class="form-result"></div>
      </form>`:''}
      <form class="password-form" novalidate>
        <label>Kata sandi lama<input name="oldPassword" type="password" required></label>
        <label>Kata sandi baru<input name="newPassword" type="password" minlength="8" required></label>
        <label>Ulangi kata sandi baru<input name="repeatPassword" type="password" minlength="8" required></label>
        <p><button class="btn" type="submit">Ubah kata sandi</button></p><div class="form-result"></div>
      </form></section>
      ${langgananHtml(store)}
      </div>`;
  },
  overlaySettings(tab){
    const store=loadStore(), set=store.settings;
    if(OVERLAY_TABS.includes(tab)) overlayTab=tab;
    const base=typeof location!=='undefined' ? location.href.split('#')[0] : '';
    const tabBtn=(id,label)=>`<button type="button" id="overlay-tab-${id}" class="${overlayTab===id?'active':''}" data-overlay-tab="${id}" role="tab" aria-selected="${overlayTab===id}" aria-controls="overlay-panel-${id}" tabindex="${overlayTab===id?'0':'-1'}">${label}</button>`;
    const panel=(id,inner)=>`<div class="overlay-panel${overlayTab===id?' show':''}" id="overlay-panel-${id}" role="tabpanel" aria-labelledby="overlay-tab-${id}" ${overlayTab===id?'':'hidden'}>${inner}</div>`;
    const opt=(v,l,cur)=>`<option value="${v}" ${cur===v?'selected':''}>${l}</option>`;
    const terkumpul=store.milestone.collected, target=store.milestone.target;
    overlayTestStep(store);
    const tesAktif=!!store.overlayTest;
    const contohAktif=!!heldExampleAktif(store);
    const peringatanBatas=peringatanBatasRendah(set.autoplayLimit,store.account.language)
      ||peringatanBatasTinggi(set.autoplayLimit,store.account.language);
    const enPesan=store.account.language==='en';
    const TP=(id,en)=>enPesan?en:id;
    // v256 Judul Antrean utama/Antrean lagu dihapus atas
    // perintah user; label Batas antrean utama/lagu tetap
    // membedakan dua kolomnya, isi kartu rapat standar.
    const batasHtml=(prefix,judul,mode,maxCount,maxWait)=>`<div class="queue-limit-group" data-queue-group="${prefix}">
        <label>${TP('Batas '+judul.toLowerCase(),judul+' limit')}<select name="${prefix}QueueMode" data-queue-mode>
          ${opt('tanpa-batas',TP('Tanpa batas','No limit'),mode)}${opt('jumlah',prefix==='song'?TP('Jumlah lagu menunggu','Number of waiting songs'):TP('Jumlah gift menunggu','Number of waiting gifts'),mode)}${opt('waktu',TP('Perkiraan waktu tunggu','Estimated waiting time'),mode)}
        </select></label>
        <label data-queue-field="jumlah" ${mode==='jumlah'?'':'hidden'}>${prefix==='song'?TP('Maksimal lagu menunggu','Maximum waiting songs'):TP('Maksimal gift menunggu','Maximum waiting gifts')}<input name="${prefix}QueueMaxCount" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan value="${angkaRibuan(maxCount)}" data-batas-angka="1000" ${mode==='jumlah'?'':'disabled'} required><small class="field-warning" data-queue-warning="jumlah" ${peringatanAntreanLonggar('jumlah',maxCount,store.account.language,prefix)?'':'hidden'}>${peringatanAntreanLonggar('jumlah',maxCount,store.account.language,prefix)}</small></label>
        <label data-queue-field="waktu" ${mode==='waktu'?'':'hidden'}>${TP('Maksimal perkiraan tunggu (menit)','Maximum estimated wait (minutes)')}<input name="${prefix}QueueMaxWaitMinutes" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan value="${angkaRibuan(maxWait)}" data-batas-angka="1440" ${mode==='waktu'?'':'disabled'} required><small class="field-warning" data-queue-warning="waktu" ${peringatanAntreanLonggar('waktu',maxWait,store.account.language)?'':'hidden'}>${peringatanAntreanLonggar('waktu',maxWait,store.account.language)}</small></label>
      </div>`;
    const aktivasiHtml=(id,label,aktif,selalu=false)=>`<button class="activation-chip ${aktif?'aktif':''}" type="button" data-buka-overlay-tab="${id}" aria-label="${TP('Buka pengaturan','Open')} ${label}${TP('',' settings')}, ${selalu?TP('selalu aktif','always on'):aktif?TP('aktif','on'):TP('belum aktif','off')}"><span>${label}</span><b>${selalu?TP('Selalu aktif','Always on'):aktif?TP('Aktif','On'):TP('Belum aktif','Off')}</b></button>`;
    const aksenPilihan=[['#f97316','Orange'],['#0ea5e9',TP('Biru','Blue')],['#22c55e',TP('Hijau','Green')],['#a855f7',TP('Ungu','Purple')],['#ef4444',TP('Merah','Red')]];
    if(!aksenPilihan.some(([v])=>v===set.alertAccent))
      aksenPilihan.push([set.alertAccent,TP('Sendiri','Custom')]);
    tickSubathon(store);
    const subDraftAwal=normalkanDraftSubathon({
      enabled:store.subathon.enabled,title:store.subathon.title,
      ruleAmount:store.subathon.ruleAmount,
      ruleMinutes:store.subathon.ruleMinutes,
      maxAddedMinutes:store.subathon.maxAddedMinutes,
      clockStyle:store.subathon.clockStyle,
      startMinutes:Math.round((store.subathon.startSeconds||0)/60)
        ||store.subathon.startMinutes,
      language:store.account.language},store.subathon);
    const subCalcAwal=subDraftAwal.sah
      ?subathonAddedSeconds(store,50000,subDraftAwal.valid):0;
    const subCalcTeksAwal=!subDraftAwal.sah
      ?TP('Perbaiki kolom merah dulu.','Fix the red field first.')
      :!store.subathon.enabled
      ?TP('Subathon mati: waktu tidak bertambah.','Subathon is off: time will not be added.')
      :TP('Waktu akan bertambah ','Time will increase by ')
        +formatClock(subCalcAwal)
        +(subDraftAwal.valid.maxAddedMinutes>0
          &&subCalcAwal<Math.round(50000
            /subDraftAwal.valid.ruleAmount
            *subDraftAwal.valid.ruleMinutes*60)
          ?TP(' (kena maksimal tambah waktu).',' (maximum added time reached).'):'.');
    return `<div class="kontrol-mobile-head"><span class="brand-dot"></span>Cekringan</div>
      <section class="overlay-page"><div class="overlay-body">
      <div class="kontrol-head-row"><h1 class="page-title">Overlay</h1></div>
      <div class="overlay-tabs" role="tablist" aria-label="${TP('Sub menu Overlay','Overlay submenu')}">${tabBtn('umum',TP('Umum','General'))}${tabBtn('teks',TP('Pesan','Message'))}${tabBtn('video','Video')}${tabBtn('lagu',TP('Lagu','Song'))}${tabBtn('milestone','Milestone')}${tabBtn('subathon','Subathon')}</div>
      ${panel('umum',`<div class="overlay-grid">
      <section class="card">
      <div class="link-bagian"><h3>${TP('Link overlay OBS','OBS overlay link')}</h3>
      <p>${TP('Browser Source OBS/TikTok Live Studio','OBS/TikTok Live Studio Browser Source')} <b>1920×1080</b> ${TP('mendatar atau','landscape or')} <b>1080×1920</b> ${TP('tegak, sama dengan kanvas live. Jangan bagikan link ini; simbol mata hanya menyembunyikan dari layar.','portrait, same as the live canvas. Do not share this link; the eye symbol only hides it from the screen.')}</p>
      ${linkBoxHtml('overlay','link overlay OBS',base+'#/overlay')}
      ${statusOverlayHtml()}
      <div class="overlay-actions"><button class="btn ghost" type="button" data-copy-link="${esc(base)}#/overlay" aria-label="${TP('Salin link overlay OBS','Copy OBS overlay link')}">${TP('Salin link','Copy link')}</button>
      <a class="btn ghost" href="#/overlay" target="cekringan-overlay">${TP('Buka overlay','Open overlay')}</a>
      <button class="btn ghost" type="button" data-test-overlay ${tesAktif||contohAktif?'disabled':''}${contohAktif&&!tesAktif?` title="${TP('Contoh gift besar sedang berjalan. Batalkan dulu untuk Tes overlay.','The large gift example is running. Cancel it first to test the overlay.')}"`:''}>${tesAktif?TP('Tes berjalan…','Test running…'):TP('Tes overlay','Test overlay')}</button>
      <button class="btn ghost" type="button" data-test-besar ${contohAktif||tesAktif?'disabled':''}${tesAktif&&!contohAktif?` title="${TP('Tes overlay sedang berjalan. Batalkan dulu untuk Contoh gift besar.','The overlay test is running. Cancel it first for the large gift example.')}"`:''}>${contohAktif?TP('Contoh berjalan…','Example running…'):TP('Contoh gift besar','Large gift example')}</button>
      <button class="btn ghost overlay-cancel" type="button" data-cancel-test-overlay ${tesAktif?'':'hidden'}>${TP('Batalkan tes','Cancel test')}</button>
      <button class="btn ghost overlay-cancel" type="button" data-cancel-test-besar ${contohAktif?'':'hidden'}>${TP('Batalkan contoh','Cancel example')}</button></div>
      <p class="overlay-mini-note">${TP('Tes menampilkan contoh satu-satu, termasuk fitur yang belum aktif; tes tidak mengaktifkannya. Overlay asli yang dipakai streamer dan dilihat penonton.','The test shows examples one by one, including features that are not active yet; the test does not activate them. The real overlay is what the streamer uses and viewers see.')}</p>
      <div class="form-result" data-status-link></div>
      <div class="form-result" data-status-tes></div>
      <div class="form-result" data-status-contoh></div></div>
      <div class="link-bagian"><h3>${TP('Link Kontrol Live','Live Control link')}</h3>
      <p>${TP('Custom Browser Dock OBS atau buka di HP. Hanya terlihat streamer.','OBS Custom Browser Dock or open it on your phone. Only the streamer sees it.')}</p>
      ${linkBoxHtml('kontrol','link Kontrol Live',base+'#/kontrol')}
      ${statusKontrolHtml()}
      <div class="overlay-actions overlay-actions-kontrol"><button class="btn ghost" type="button" data-copy-link="${esc(base)}#/kontrol" aria-label="${TP('Salin link Kontrol Live','Copy Live Control link')}">${TP('Salin link','Copy link')}</button>
      <a class="btn ghost" href="#/kontrol" target="cekringan-kontrol">${TP('Buka Kontrol Live','Open Live Control')}</a>
      <button class="btn ghost" type="button" data-toggle-kontrol-qr aria-expanded="false" aria-controls="kontrol-qr">${TP('Tampilkan QR','Show QR')}</button>
      <p class="overlay-mini-note">${TP('Di OBS: View, Docks, Custom Browser Docks, lalu tempel link ini.','In OBS: View, Docks, Custom Browser Docks, then paste this link.')}</p></div>
      <div class="kontrol-qr" id="kontrol-qr" hidden>${qrSvg(base+'#/kontrol','QR link Kontrol Live')}<p>${TP('Pindai dengan HP untuk membuka Kontrol Live. Jangan bagikan QR ini.','Scan with your phone to open Live Control. Do not share this QR.')}</p></div>
      <div class="form-result" data-status-link></div></div></section>
      <section class="card"><h2>${TP('Aktivasi fitur','Feature activation')}</h2>
      <div class="activation-summary">
      ${aktivasiHtml('teks',TP('Pesan','Message'),true,true)}
      ${aktivasiHtml('video','Video',!!set.videoOn)}
      ${aktivasiHtml('lagu',TP('Lagu','Song'),!!set.songOn)}
      ${aktivasiHtml('milestone','Milestone',!!set.milestoneOn)}
      ${aktivasiHtml('subathon','Subathon',!!store.subathon.enabled)}
      </div><p class="overlay-note">${TP('Pencet fitur untuk membuka pengaturannya. Tes overlay tidak mengaktifkan fitur.','Tap a feature to open its settings. Testing the overlay does not activate a feature.')}</p></section>
      <form class="card wide gift-queue-form" novalidate><h2>${TP('Gift besar dan antrean','Large gifts and queues')}</h2>
      ${toggleHtml('giftClosed',TP('Tutup gift sementara','Temporarily close gifts'),!!set.giftClosed,'gift-closed-toggle')}
      <p class="overlay-note gift-closed-note">${TP('Bila ditutup, gift baru ditolak sebelum bayar. Gift yang sudah dibayar dan antrean yang berjalan tidak dibatalkan.','When closed, new gifts are rejected before payment. Paid gifts and the running queue are not cancelled.')}</p>
      <label>${TP('Batas putar otomatis (Rp, kelipatan Rp500)','Autoplay limit (Rp, multiples of Rp500)')}<input name="autoplayLimit" type="text" inputmode="numeric" autocomplete="off" value="${angkaRibuan(set.autoplayLimit)}" data-format-ribuan data-batas-angka="10000000" required><small class="field-warning" data-autoplay-warning ${peringatanBatas?'':'hidden'}>${peringatanBatas}</small></label>
      <div class="overlay-two queue-limit-groups">
      ${batasHtml('main',TP('Antrean utama','Main queue'),set.mainQueueMode,set.mainQueueMaxCount,set.mainQueueMaxWaitMinutes)}
      ${batasHtml('song',TP('Antrean lagu','Song queue'),set.songQueueMode,set.songQueueMaxCount,set.songQueueMaxWaitMinutes)}
      </div>
      <p class="queue-summary" data-queue-summary>${ringkasanAntreanTeks(store)}</p>
      <p class="gift-terakhir" data-gift-terakhir>${esc(giftTerakhirTeks(store))}</p>
      <p class="overlay-note">${TP('Gift di atas batas ditahan sampai disetujui di Kontrol Live. Batas utama dan lagu diatur sendiri-sendiri; penuh, gift baru ditolak sebelum bayar.','Gifts above the limit are held until approved in Live Control. Main and song limits are set separately; when full, new gifts are rejected before payment.')}</p>
      <div class="overlay-save-row"><button class="btn" type="submit" aria-label="${TP('Simpan gift besar dan antrean','Save large gifts and queues')}" disabled>${TP('Simpan','Save')}</button></div><div class="form-result"></div></form>
      <form class="card wide appearance-form" novalidate><h2>${TP('Tampilan overlay','Overlay appearance')}</h2>
      <div class="overlay-five">
        <label>${TP('Bentuk alert','Alert shape')}<select name="alertShape">
          ${[['kartu',TP('Kartu gelap','Dark card')],['tulisan',TP('Tulisan saja','Text only')]].map(([v,l])=>opt(v,l,set.alertShape||'kartu')).join('')}
        </select></label>
        <label>${TP('Warna aksen alert','Alert accent color')}<select name="alertAccent">
          ${aksenPilihan.map(([v,l])=>`<option value="${v}" data-color="${v}" ${set.alertAccent===v?'selected':''}>${l}</option>`).join('')}
        </select></label>
        <label>${TP('Warna sendiri','Custom color')}<input class="accent-color-input" name="alertAccentCustom" type="color" value="${esc(set.alertAccent)}" aria-label="${TP('Pilih warna aksen sendiri','Choose a custom accent color')}"></label>
        <label>${TP('Ukuran teks alert','Alert text size')}<select name="alertTextSize">
          ${[['kecil',TP('Kecil','Small')],['sedang',TP('Sedang','Medium')],['besar',TP('Besar','Large')]].map(([v,l])=>opt(v,l,set.alertTextSize)).join('')}
        </select></label>
        <label>${TP('Posisi tegak alert','Alert vertical position')}<select name="alertPosition">
          ${[['atas',TP('Atas','Top')],['tengah',TP('Tengah','Center')],['bawah',TP('Bawah','Bottom')]].map(([v,l])=>opt(v,l,set.alertPosition)).join('')}
        </select></label>
        <label>${TP('Posisi mendatar alert','Alert horizontal position')}<select name="alertHorizontalPosition">
          ${[['kiri',TP('Kiri','Left')],['tengah',TP('Tengah','Center')],['kanan',TP('Kanan','Right')]].map(([v,l])=>opt(v,l,posisiMendatarAlert(set))).join('')}
        </select></label>
        <label>${TP('Animasi alert','Alert animation')}<select name="alertAnimation">
          ${[['muncul',TP('Muncul','Pop in')],['geser',TP('Geser','Slide')],['pudar',TP('Memudar','Fade')]].map(([v,l])=>opt(v,l,set.alertAnimation)).join('')}
        </select></label>
      </div>
      <p class="overlay-note">${TP('Berlaku untuk gift, gift besar ditahan, Milestone, dan Subathon. Kotak video dan kartu lagu tetap tampil.','Applies to gifts, held large gifts, Milestone, and Subathon. The video box and song card still show.')}</p>
      ${toggleHtml('alertSound',TP('Suara alert','Alert sound'),set.alertSound)}
      <div class="alert-sound-controls">
        <div class="alert-sound-head"><label for="alert-sound-volume">${TP('Volume suara alert','Alert sound volume')} <span data-alert-volume-count>${set.alertSoundVolume}%</span></label>
        <button class="btn ghost btn-small" type="button" data-check-alert-sound ${set.alertSound&&Number(set.alertSoundVolume)>0?'':'disabled'}>${TP('Cek suara','Check sound')}</button></div>
        <input class="overlay-volume" id="alert-sound-volume" name="alertSoundVolume" type="range" min="0" max="100" step="5" value="${set.alertSoundVolume}" ${set.alertSound?'':'disabled'}>
        <small class="field-warning" data-alert-volume-warning ${set.alertSound&&Number(set.alertSoundVolume)===0?'':'hidden'}>${TP('Volume 0%, suara alert tidak akan terdengar.','Volume 0%, the alert sound will not be heard.')}</small>
        <small class="alert-sound-note">${TP('Suara alert juga bunyi sekali saat gift besar ditahan.','The alert sound also plays once when a large gift is held.')}</small>
      </div>
      ${contohAlertHtml(set,store.account.language)}
      <div class="overlay-save-row appearance-save-row"><button class="btn ghost" type="button" data-reset-appearance>Reset</button><button class="btn" type="submit" aria-label="${TP('Simpan tampilan overlay','Save overlay appearance')}" disabled>${TP('Simpan','Save')}</button></div><div class="form-result"></div></form>
      </div>`)}
      ${panel('teks',`<form class="card text-settings-form" novalidate>
        ${toggleHtml('textManualLinkOn',TP('Link khusus','Special link'),set.textManualLinkOn!==false,'manual-link-toggle')}
        <p class="overlay-mini-note manual-link-note">${TP('Penonton bisa tempel link video/lagu untuk putar manual. Mati: kolomnya disembunyikan.','Viewers can paste a video/song link for manual playback. Off: the field is hidden.')}</p>
        ${toggleHtml('ttsOn','Suara pesan (Text to speech)',set.ttsOn)}
        <div class="tts-controls" data-tts-controls>
          <div class="tts-head">
          <button class="btn ghost btn-small" type="button" data-check-tts ${set.ttsOn&&Number(set.ttsVolume)>0?'':'disabled'}>${TP('Cek suara pesan','Test message voice')}</button>
          <p class="overlay-mini-note tts-status" data-tts-status role="status"></p></div>
          <div class="overlay-two tts-fields">
          <label class="tts-nickname-field">${TP('Nama panggilan TTS','TTS nickname')}<input name="ttsNickname" type="text" maxlength="30" data-batas-huruf="30" autocomplete="off" placeholder="${TP('Contoh: Budi','Example: Budi')}" value="${esc(set.ttsNickname||'')}" ${set.ttsOn?'':'disabled'}>
            <small class="field-hint">${TP('Kosongkan untuk memakai nama profil.','Leave empty to use the profile name.')}</small></label>
          <label class="tts-gender-field">${TP('Pilihan suara','Voice choice')}<select name="ttsVoiceGender" ${set.ttsOn?'':'disabled'}>
            <option value="wanita" ${normalkanJenisSuara(set.ttsVoiceGender)==='wanita'?'selected':''}>${TP('Wanita','Female')}</option>
            <option value="pria" ${normalkanJenisSuara(set.ttsVoiceGender)==='pria'?'selected':''}>${TP('Pria','Male')}</option>
          </select></label>
          <label class="tts-language-field">${TP('Pilihan bahasa suara','Voice language choice')}<select name="ttsVoice" data-dropdown-search="1" data-dropdown-search-placeholder="${TP('Cari suara, bahasa, atau wanita/pria','Search voice, language, or female/male')}" data-dropdown-empty="${TP('Tidak ada suara yang cocok.','No matching voice.')}" ${set.ttsOn?'':'disabled'}>
            ${normalkanPilihanSuara(set.ttsVoice)?`<option value="${esc(normalkanPilihanSuara(set.ttsVoice))}" selected>${esc(namaPilihanSuara(set.ttsVoice))}</option>`:`<option value="" selected>${TP('Belum ada suara','No voice yet')}</option>`}
          </select>
            <small class="field-hint" data-tts-voice-note>${TP('Browser ini belum melaporkan suara.','No voices reported by this browser yet.')}</small></label>
          <label class="tts-rate-field">${TP('Kecepatan','Speed')} <span data-tts-rate-count>${store.account.language==='en'?Number(set.ttsRate||1).toFixed(1):Number(set.ttsRate||1).toFixed(1).replace('.',',')}×</span>
            <input class="overlay-volume" name="ttsRate" type="range" min="0.7" max="1.3" step="0.1" value="${set.ttsRate||1}" ${set.ttsOn?'':'disabled'}></label>
          <label class="tts-volume-field">${TP('Volume suara pesan','Message voice volume')} <span data-tts-volume-count>${set.ttsVolume??100}%</span>
            <input class="overlay-volume" name="ttsVolume" type="range" min="0" max="100" step="5" value="${set.ttsVolume??100}" ${set.ttsOn?'':'disabled'}>
            <small class="field-warning" data-tts-volume-warning ${set.ttsOn&&Number(set.ttsVolume)===0?'':'hidden'}>${TP('Volume 0%, suara pesan tidak akan terdengar.','Volume is 0%, message voice will not be heard.')}</small></label>
          </div>
          <p class="tts-caption${set.ttsOn?'':' tts-caption-mati'}" data-tts-caption-box><span data-tts-caption-label>${set.ttsOn?TP('Yang dibacakan','Read aloud'):TP('Suara pesan mati, tidak dibacakan','Message voice is off, not read aloud')}:</span> <b data-tts-caption>${esc(namaStreamerUntukSuara(set.ttsNickname,store.profile.name))}${namaStreamerUntukSuara(set.ttsNickname,store.profile.name)?', ada cekring':'Ada cekring'} dari sari sepuluh ribu rupiah, pesan: semangat livenya bg!</b></p>
        </div>
        <div class="overlay-three pesan-amount-duration">
        <label>${TP('Nominal minimal pesan','Minimum message amount')}<input name="minText" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan value="${angkaRibuan(set.minText)}" data-batas-angka="10000000" required></label>
        <label>${TP('Nominal minimal TTS','Minimum TTS amount')}<input name="minTts" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan value="${angkaRibuan(set.minTts)}" data-batas-angka="10000000" required ${set.ttsOn?'':'disabled'}>
        <small class="field-hint" data-min-tts-note ${set.ttsOn?'hidden':''}>${TP('Suara pesan mati, kolom ini sedang tidak dipakai.','Message voice is off, so this field is not used right now.')}</small></label>
        <label>${TP('Durasi tampil pesan (detik)','Message display duration (seconds)')}<input name="textDurationSeconds" type="number" min="10" max="60" data-batas-angka="60" step="1" value="${normalkanDurasiPesan(set.textDurationSeconds)}" required aria-describedby="text-duration-hint"><small class="field-hint" id="text-duration-hint">${TP('10–60 detik','10–60 seconds')}</small></label>
        </div>
        <p class="pesan-duration-note" data-pesan-duration-note>${TP(`Nominal kelipatan Rp500, maksimal Rp10.000.000. Pesan tampil ${normalkanDurasiPesan(set.textDurationSeconds)} detik; bila TTS lebih lama, tampil sampai TTS selesai + 2 detik. Durasi dan hak suara dikunci saat link gift dibuat.`,`Amounts are multiples of Rp500, up to Rp10.000.000. Messages show for ${normalkanDurasiPesan(set.textDurationSeconds)} seconds; if TTS takes longer, until TTS finishes + 2 seconds. Duration and voice eligibility are locked when the gift link is created.`)}</p>
        ${itemListHtml('textCatalog',TP('Katalog nominal pesan','Message amount catalog'),set.textCatalog,{type:'number',placeholder:TP('Contoh 5.000','Example 5.000'),addText:TP('+ Tambah nominal','+ Add amount'),countText:set.textCatalog.length+'/8',language:store.account.language,max:8})}
        <small class="field-warning" data-text-catalog-warning hidden></small>
        <div class="text-catalog-preview"><b>${TP('Pratinjau katalog penonton','Viewer catalog preview')}</b>
          <div data-text-catalog-preview>${catalogHtml({id:'teks',catalog:[...set.textCatalog].sort((a,b)=>a-b),minTts:set.minTts,ttsOn:set.ttsOn,language:store.account.language,preview:true})}</div>
        </div>
        <p class="banned-note">${TP('Nama, pesan, dan link diperiksa sebelum bayar dan saat isi diedit sesudah bayar.','Name, message, and link are checked before payment and if edited after payment.')}</p>
        <label class="banned-search">${TP('Cari kata tambahan','Search extra words')}<input type="search" data-banned-search placeholder="${TP('Ketik untuk menyaring daftar','Type to filter the list')}"></label>
        <p class="overlay-mini-note" data-banned-search-empty role="status" hidden></p>
        ${itemListHtml('words',TP('Kata terlarang tambahan','Extra banned words'),store.bannedWords,{placeholder:TP('Contoh: spam','Example: spam'),addText:TP('+ Tambah kata','+ Add word'),countText:store.bannedWords.length+'/100',language:store.account.language,max:100})}
        <div class="banned-tools">
          <label>${TP('Coba kata terlarang','Test a banned word')}<input type="text" data-banned-test-input maxlength="150" data-batas-huruf="150" placeholder="${TP('Ketik contoh nama atau pesan','Type an example name or message')}"></label>
          <button class="btn ghost btn-small" type="button" data-banned-test>${TP('Coba','Test')}</button>
          <button class="btn ghost btn-small" type="button" data-banned-export>${TP('Ekspor kata','Export words')}</button>
          <button class="btn ghost btn-small" type="button" data-banned-import-btn>${TP('Impor kata','Import words')}</button>
          <input type="file" data-banned-import accept=".txt,text/plain" hidden>
          <p class="overlay-mini-note" data-banned-test-result role="status"></p>
        </div>
        <div class="overlay-save-row appearance-save-row text-save-row"><button class="btn ghost" type="button" data-reset-text-settings>Reset</button><button class="btn" type="submit" aria-label="${TP('Simpan pengaturan Pesan','Save Message settings')}" disabled>${TP('Simpan','Save')}</button></div><div class="form-result"></div>
      </form>`)}
      ${panel('video',`<form class="card video-settings-form" novalidate>
        ${toggleHtml('videoOn',TP('Video penonton','Viewer video'),set.videoOn)}
        ${toggleHtml('videoYoutube',TP('Sumber YouTube','YouTube source'),set.videoYoutube)}
        ${toggleHtml('videoTiktok',TP('Sumber TikTok','TikTok source'),set.videoTiktok)}
        <p class="field-warning" role="status" data-video-source-warning ${set.videoOn&&(!set.videoYoutube||!set.videoTiktok)?'':'hidden'}>${!set.videoYoutube&&!set.videoTiktok?TP('Kedua sumber mati. Nyalakan satu atau matikan Video.','Both sources are off. Turn one on or turn Video off.'):TP(`Sumber ${!set.videoYoutube?'YouTube':'TikTok'} mati: gift ditolak sebelum bayar.`,`${!set.videoYoutube?'YouTube':'TikTok'} is off: gifts are rejected before payment.`)}</p>
        ${toggleHtml('videoManualLinkOn',TP('Link khusus','Special link'),set.videoManualLinkOn!==false,'manual-link-toggle')}
        <p class="overlay-mini-note manual-link-note">${TP('Penonton bisa tempel link manual tambahan. Mati: kolomnya disembunyikan.','Viewers can paste an extra manual link. Off: the field is hidden.')}</p>
        <div class="overlay-three">
        <label>${TP('Harga/detik video & lagu','Video & song price/second')}<input name="pricePerSecond" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan value="${angkaRibuan(set.pricePerSecond)}" data-batas-angka="10000" required aria-describedby="video-price-hint"><small class="field-hint" id="video-price-hint">${TP('Rp100–Rp10.000 · kelipatan Rp50','Rp100–Rp10.000 · multiples of Rp50')}</small></label>
        <label>${TP('Minimal video & lagu','Video & song minimum')}<input name="minMedia" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan value="${angkaRibuan(set.minMedia)}" data-batas-angka="10000000" required aria-describedby="video-min-hint"><small class="field-hint" id="video-min-hint">${TP('Kelipatan Rp500','Multiples of Rp500')}</small></label>
        <label>${TP('Durasi maks. video & lagu (detik)','Max. video & song duration (seconds)')}<input name="maxDurationSeconds" type="number" inputmode="numeric" min="1" max="900" data-batas-angka="900" step="1" value="${normalkanDurasiMaksMedia(set.maxDuration)}" required aria-describedby="video-duration-hint"><small class="field-hint" id="video-duration-hint" data-video-duration-hint>${esc(teksDurasiMaksMediaDetik(set.maxDuration,store.account.language))}</small></label>
        </div>
        ${itemListHtml('catalog',TP('Katalog video & lagu','Video & song catalog'),set.catalog,{type:'number',placeholder:TP('Contoh 10.000','Example 10.000'),addText:TP('+ Tambah','+ Add'),countText:set.catalog.length+'/8',language:store.account.language,max:8})}
        <div class="text-catalog-preview video-catalog-preview"><b>${TP('Pratinjau penonton','Viewer preview')}</b>
          <div data-video-catalog-preview>${catalogHtml({id:'video',catalog:set.catalog,pricePerSecond:set.pricePerSecond,maxDuration:set.maxDuration,minTts:set.minTts,ttsOn:set.ttsOn,language:store.account.language,preview:true})}</div>
          <p class="field-warning" role="status" data-video-catalog-warning hidden></p>
        </div>
        <div class="overlay-two">
        <div><label>${TP('Volume video & lagu','Video & song volume')} <span data-volume-count>${set.videoVolume}%</span><input class="overlay-volume" name="videoVolume" type="range" min="0" max="100" step="5" value="${set.videoVolume}" aria-describedby="video-volume-hint" aria-valuetext="${set.videoVolume}%"><small class="field-hint" id="video-volume-hint">${TP('TikTok hanya senyap/bunyi.','TikTok is muted/audible only.')}</small><small class="field-warning" role="status" data-video-volume-warning ${set.videoVolume===0?'':'hidden'}>${TP('Volume 0%: video dan lagu bisu.','Volume 0%: videos and songs are silent.')}</small></label></div>
        <label>${TP('Waktu suara pesan','Message voice timing')}<select name="ttsTiming" aria-describedby="video-tts-hint">
          <option value="sebelum" ${set.ttsBeforeVideo?'selected':''}>${TP('Sebelum video','Before video')}</option>
          <option value="sesudah" ${set.ttsBeforeVideo?'':'selected'}>${TP('Sesudah video','After video')}</option>
        </select><small class="field-hint" id="video-tts-hint">${set.ttsOn?TP('Untuk gift berikutnya.','For the next gift.'):TP('Suara pesan mati.','Message voice is off.')}</small></label>
        </div>
        <div class="overlay-save-row appearance-save-row video-save-row"><button class="btn ghost" type="button" data-reset-video-settings>Reset</button><button class="btn" type="submit" aria-label="${TP('Simpan pengaturan Video','Save Video settings')}" disabled>${TP('Simpan','Save')}</button></div><div class="form-result"></div>
      </form>`)}
      ${panel('lagu',`<form class="card song-settings-form" novalidate>
        ${toggleHtml('songOn',TP('Aktifkan Lagu','Enable Song'),set.songOn,'song-activate-toggle')}
        <p class="overlay-mini-note song-price-note">${TP('Harga, minimal, durasi, katalog, dan volume lagu mengikuti pengaturan Video.','Song price, minimum, duration, catalog, and volume follow the Video settings.')}</p>
        ${toggleHtml('songManualLinkOn',TP('Link khusus','Special link'),set.songManualLinkOn!==false,'manual-link-toggle')}
        <p class="overlay-mini-note manual-link-note">${TP('Penonton bisa tempel link manual tambahan, tampil di overlay. Mati: kolomnya disembunyikan.','Viewers can paste an extra manual link, shown on the overlay. Off: the field is hidden.')}</p>
        ${toggleHtml('songStay',TP('Kartu lagu tetap tampil walaupun antrean kosong','Keep the song card shown when the queue is empty'),set.songStay,'song-stay-toggle')}
        ${toggleHtml('songListOn',TP('Tampilkan daftar lagu berikutnya di overlay','Show the up-next song list on the overlay'),set.songListOn,'song-list-toggle')}
        <label class="song-list-max-field">${TP('Maksimal lagu berikutnya','Maximum up-next songs')}<input name="songListMax" type="text" inputmode="numeric" autocomplete="off" value="${set.songListMax}" data-batas-angka="10" required aria-label="${TP('Maksimal lagu berikutnya','Maximum up-next songs')}" aria-describedby="song-list-max-hint" ${set.songListOn?'':'disabled'}><small class="field-hint" id="song-list-max-hint">${esc(hintMaksimalLagu(set.songListOn,set.songListMax,set.songListMax,store.account.language))}</small><small class="error field-error" id="song-list-max-error" data-static-error data-song-list-max-error hidden></small></label>
        <span class="sr-only" role="status" data-song-preview-live></span><div data-song-preview style="--alert-accent:${aksenTampilan(set)}">${songPreviewHtml(set,store.account.language)}</div>
        <div class="overlay-save-row appearance-save-row song-save-row"><button class="btn ghost" type="button" data-reset-song-settings aria-label="${TP('Reset pengaturan Lagu','Reset Song settings')}" ${!set.songOn&&set.songManualLinkOn!==false&&set.songStay===DEFAULTS.songStay&&set.songListOn===DEFAULTS.songListOn&&set.songListMax===DEFAULTS.songListMax?'disabled':''}>Reset</button><button class="btn" type="submit" aria-label="${TP('Simpan pengaturan Lagu','Save Song settings')}" disabled>${TP('Simpan','Save')}</button></div><div class="form-result"></div>
      </form>`)}
      ${panel('milestone',`<form class="card milestone-form ${kelasAksenEkstrem(set)}" novalidate style="--alert-accent:${aksenTampilan(set)}">
        ${toggleHtml('milestoneOn',TP('Aktifkan Milestone','Enable Milestone'),set.milestoneOn,'milestone-activate-toggle')}
        <p class="overlay-mini-note milestone-activate-note">${TP('Tanpa target, kartu hanya menampilkan jumlah gift masuk. Persenan bisa melewati 100%; mengubah target tidak mengulang terkumpul.','Without a target, the card only shows the amount of gifts received. The percentage can pass 100%; changing the target does not restart collected.')}</p>
        <p class="overlay-mini-note milestone-state-note" data-milestone-state-note>${esc(teksKeadaanMilestonePanel(store,store.account.language,null,true))}</p>
        <div class="overlay-two">
        <label>${TP('Judul Milestone','Milestone title')} ${tandaWajib(enPesan)}<input name="title" data-batas-huruf="40" data-batas-hitung="judul-milestone" aria-label="${TP('Judul Milestone','Milestone title')}" value="${esc(store.milestone.title)}" required aria-describedby="milestone-title-hint milestone-title-error"><small class="field-hint" id="milestone-title-hint"><span data-milestone-title-count>${panjangJudulMilestone(store.milestone.title)}/${MAKS_JUDUL_MILESTONE}</span> ${TP('huruf','characters')}</small><small class="error field-error" id="milestone-title-error" data-static-error data-milestone-title-error hidden></small></label>
        <label>${TP('Target nominal (Rp) ○','Target amount (Rp) ○')}<input name="target" aria-label="${TP('Target nominal (Rp)','Target amount (Rp)')}" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan value="${target?angkaRibuan(target):''}" data-batas-angka="100000000" placeholder="${TP('Tanpa target','No target')}" aria-describedby="milestone-target-hint milestone-target-error"><small class="field-hint" id="milestone-target-hint">${TP('Kosong = hanya jumlah gift masuk · Rp1.000–Rp100.000.000 · kelipatan Rp500','Empty = gift amount only · Rp1.000–Rp100.000.000 · multiples of Rp500')}</small><small class="error field-error" id="milestone-target-error" data-static-error data-milestone-target-error hidden></small></label>
        </div>
        <span class="sr-only" role="status" data-milestone-preview-live></span><div data-milestone-preview>${milestonePreviewHtml(normalkanDraftMilestone({milestoneOn:set.milestoneOn,title:store.milestone.title,target},store.milestone,set.milestoneOn),store.account.language,set,terkumpul,teksKeadaanGiftDitahan(store,store.account.language).join(' '))}</div>
        <div class="kontrol-goal-progress" role="progressbar" aria-label="${TP('Kemajuan Milestone','Milestone progress')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100,milestoneProgress(store))}" aria-valuetext="${persenMilestone(milestoneProgress(store))}, ${rp(terkumpul)} ${TP('dari','of')} ${rp(target||0)}" data-milestone-progress ${target?'':'hidden'}><span style="width:${Math.min(100,milestoneProgress(store))}%"></span></div>
        <div class="overlay-stats milestone-stats">
          <div class="kontrol-detail"><span>${TP('Terkumpul','Collected')}</span><b data-milestone-collected>${rp(terkumpul)}</b></div>
          <div class="kontrol-detail" data-milestone-percent-box ${target?'':'hidden'}><span>${TP('Kemajuan','Progress')}</span><b data-milestone-percent>${persenMilestone(milestoneProgress(store))}</b></div>
          <div class="kontrol-detail" data-milestone-remaining-box ${target?'':'hidden'}><span>${TP('Kekurangan','Remaining')}</span><b data-milestone-remaining>${rp(Math.max(0,(target||0)-terkumpul))}</b></div>
        </div>
        <div class="overlay-save-row appearance-save-row milestone-save-row"><button class="btn ghost milestone-reset-btn" type="button" data-milestone-reset>${TP('Reset terkumpul','Reset collected')}</button><button class="btn" type="submit" aria-label="${TP('Simpan pengaturan Milestone','Save Milestone settings')}" disabled>${TP('Simpan','Save')}</button></div>
        <div class="form-result"></div>
      </form>`)}
      ${panel('subathon',`<form class="card subathon-form ${kelasAksenEkstrem(set)}" novalidate style="--alert-accent:${aksenTampilan(set)}">
        ${toggleHtml('enabled',TP('Aktifkan Subathon','Enable Subathon'),store.subathon.enabled,'subathon-activate-toggle')}
        <p class="overlay-mini-note subathon-activate-note">${TP('Aturan bisa diubah tengah jalan; sisa waktu tetap.','The rule can change mid-run; remaining time stays.')}</p>
        <p class="field-warning subathon-conflict-note" role="status" data-subathon-conflict hidden></p>
        <div class="overlay-two">
        <label><span class="field-label-text">${TP('Judul Subathon','Subathon title')} ${tandaOpsional(enPesan)}</span><input name="title" data-batas-huruf="40" data-batas-hitung="judul-milestone" aria-label="${TP('Judul Subathon','Subathon title')}" value="${esc(store.subathon.title||'')}" placeholder="${TP('Kosong = hanya jam','Empty = clock only')}" aria-describedby="subathon-title-hint subathon-title-error"><small class="field-hint" id="subathon-title-hint"><span data-subathon-title-count>${panjangJudulSubathon(store.subathon.title)}/${MAKS_JUDUL_SUBATHON}</span> ${TP('huruf · kosong hanya jam tampil','characters · empty shows clock only')}</small><small class="error field-error" id="subathon-title-error" data-static-error data-subathon-title-error hidden></small></label>
        <label><span class="field-label-text">${TP('Waktu awal','Starting time')} <span class="label-nobr">${TP('(menit)','(minutes)')} ${tandaWajib(enPesan)}</span></span><input name="startMinutes" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan data-batas-angka="1440" value="${esc(nilaiSubathonTampil(Math.round((store.subathon.startSeconds||0)/60)||store.subathon.startMinutes))}" required aria-describedby="subathon-start-hint subathon-start-error"><small class="field-hint" id="subathon-start-hint">${TP('1–1.440 · dipakai saat Reset timer dan sebelum dimulai','1–1.440 · used on timer Reset and before starting')}</small><small class="error field-error" id="subathon-start-error" data-static-error data-subathon-start-error hidden></small></label>
        </div>
        <div class="overlay-three">
        <label><span class="field-label-text">${TP('Setiap gift sebesar','Every gift of')} <span class="label-nobr">(Rp) ${tandaWajib(enPesan)}</span></span><input name="ruleAmount" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan data-batas-angka="10000000" value="${esc(nilaiSubathonTampil(store.subathon.ruleAmount))}" required aria-describedby="subathon-amount-hint subathon-amount-error"><small class="field-hint" id="subathon-amount-hint">${TP('Rp500–Rp10.000.000 · kelipatan Rp500','Rp500–Rp10.000.000 · multiples of Rp500')}</small><small class="error field-error" id="subathon-amount-error" data-static-error data-subathon-amount-error hidden></small></label>
        <label><span class="field-label-text">${TP('Waktu bertambah','Time added')} <span class="label-nobr">${TP('(menit)','(minutes)')} ${tandaWajib(enPesan)}</span></span><input name="ruleMinutes" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan data-batas-angka="1440" value="${esc(nilaiSubathonTampil(store.subathon.ruleMinutes))}" required aria-describedby="subathon-minutes-hint subathon-minutes-error"><small class="field-hint" id="subathon-minutes-hint">${TP('1–1.440','1–1.440')}</small><small class="error field-error" id="subathon-minutes-error" data-static-error data-subathon-minutes-error hidden></small></label>
        <label><span class="field-label-text">${TP('Maksimal tambah dari gift','Maximum added from gifts')} <span class="label-nobr">${TP('(menit)','(minutes)')} ${tandaWajib(enPesan)}</span></span><input name="maxAddedMinutes" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan data-batas-angka="10080" value="${esc(nilaiSubathonTampil(store.subathon.maxAddedMinutes))}" required aria-describedby="subathon-max-hint subathon-max-error"><small class="field-hint" id="subathon-max-hint">${TP('0 = tanpa batas · maks 10.080','0 = no limit · max 10.080')}</small><small class="error field-error" id="subathon-max-error" data-static-error data-subathon-max-error hidden></small></label>
        <label><span class="field-label-text">${TP('Gaya jam','Clock style')}</span><select name="clockStyle" aria-label="${TP('Gaya jam','Clock style')}" aria-describedby="subathon-clock-style-hint">${GAYA_JAM_SUBATHON.map(v=>`<option value="${v}"${normalkanGayaJamSubathon(store.subathon.clockStyle)===v?' selected':''}>${labelGayaJamSubathon(v,store.account.language)}</option>`).join('')}</select><small class="field-hint" id="subathon-clock-style-hint">${TP('Biasa ikut Bentuk alert; gaya lain bentuknya sendiri · Bar: sisa dari waktu awal + tambahan periode ini · tersimpan lokal dulu','Normal follows Alert shape; other styles keep their own shape · Bar: remaining of starting + added this period · saved locally for now')}</small></label>
        </div>
        <span class="sr-only" role="status" data-subathon-preview-live></span><div data-subathon-preview>${subathonPreviewHtml(subDraftAwal,store.account.language,set,store.subathon)}</div>
        <div class="overlay-stats subathon-stats">
          <div class="kontrol-detail"><span>${TP('Sisa waktu','Time remaining')}</span><b data-subathon-remaining>${formatClock(store.subathon.remainingSeconds)}</b></div>
          <div class="kontrol-detail"><span>${TP('Bertambah dari gift','Added from gifts')}</span><b data-subathon-added>${formatClock(store.subathon.addedSeconds)}</b></div>
          <div class="kontrol-detail"><span>${TP('Keadaan','State')}</span><b data-subathon-state>${esc(teksKeadaanSubathon(store.subathon,store.account.language))}</b></div>
        </div>
        <h3>${TP('Kalkulator dukungan','Support calculator')}</h3>
        <p class="overlay-mini-note subathon-calc-note">${TP('Coba hitungan sebelum disimpan. Maksimal hanya gift; manual di luar maksimal.','Try before saving. Maximum applies to gifts only; manual is outside it.')}</p>
        <div class="overlay-two"><label><span class="field-label-text">${TP('Contoh dukungan','Example support')} <span class="label-nobr">(Rp)</span></span><input name="subathonCalc" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan data-batas-angka="10000000" value="50.000" data-subathon-calc aria-describedby="subathon-calc-result subathon-calc-error"><small class="error field-error" id="subathon-calc-error" data-static-error data-subathon-calc-error hidden></small></label></div>
        <p class="overlay-calc-result" id="subathon-calc-result" role="status" aria-live="polite" data-subathon-calc-result>${esc(subCalcTeksAwal)}</p>
        <div class="overlay-save-row appearance-save-row subathon-save-row"><button class="btn ghost" type="button" data-reset-subathon-settings aria-label="${TP('Reset aturan Subathon','Reset Subathon rule')}" ${!store.subathon.enabled&&!judulSubathonBersih(store.subathon.title)&&store.subathon.ruleAmount===DEFAULTS.subathonRuleAmount&&store.subathon.ruleMinutes===DEFAULTS.subathonRuleMinutes&&store.subathon.maxAddedMinutes===DEFAULTS.subathonMaxAddedMinutes&&normalkanGayaJamSubathon(store.subathon.clockStyle)===DEFAULTS.subathonClockStyle&&Math.round((store.subathon.startSeconds||0)/60)===DEFAULTS.subathonStartMinutes?'disabled':''}>Reset</button><button class="btn" type="submit" aria-label="${TP('Simpan pengaturan Subathon','Save Subathon settings')}" disabled>${TP('Simpan','Save')}</button></div><div class="form-result"></div>
      </form>`)}
      </div></section>`;
  }
};
function tanggal(ms){ return ms?new Date(ms).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'selamanya'; }
function langgananHtml(store){
  const st=subscriptionStatus(store); const inv=store.subscription.invoice;
  return `<section class="card"><h2>Langganan</h2>
    <div class="row"><span><b>${st.label}</b><br><span class="hint">Gratis 14 hari pertama, lalu Rp29.000/bulan. Tanpa potongan gift dan tanpa fee penarikan.</span></span>
    <b>${st.aktif?(st.endsAt?'Sampai '+tanggal(st.endsAt):'Selamanya'):'Mati'}</b></div>
    ${st.peringatan?'<div class="notice"><b>Pengingat:</b> langganan habis dalam seminggu. Perpanjang supaya fitur mediashare tidak mati.</div>':''}
    ${!st.aktif?'<div class="notice"><b>Langganan habis dan langsung mati</b> tanpa tenggang. Bayar untuk menyalakan lagi.</div>':''}
    ${inv&&inv.status==='menunggu-bayar'?`
      <p>Bayar ke QRIS Cekringan contoh di bawah. QRIS contoh sintetis pengujian lokal, bukan QRIS asli.</p>
      <div class="row"><span>Langganan 1 bulan</span><b>${rp(inv.amount)}</b></div>
      <div class="row"><span>Angka unik</span><b>${rp(inv.suffix)}</b></div>
      <div class="row"><span>Total bayar</span><b>${rp(inv.total)}</b></div>
      <div class="qr-box">${qrSvg(inv.qrisPayload)}</div>
      <form class="sub-proof-form" novalidate>
        <label>Unggah bukti pembayaran<input type="file" name="proofFile" accept="image/*"></label>
        <div class="proof-preview"></div>
        <label>Teks hasil OCR bukti (pengujian lokal)<textarea name="proofText" rows="6" required placeholder="Tempel teks hasil OCR bukti di sini"></textarea></label>
        <p class="hint">Di versi live OCR dan anti-editan berjalan di server. Gambar bukti cocok langsung dihapus; bukti ditolak disimpan 30 hari untuk admin lalu dihapus.</p>
        <p><button class="btn ghost" type="button" data-sub-proof-example>Isi contoh hasil OCR yang cocok</button>
        <button class="btn" type="submit">Periksa bukti dan perpanjang</button></p>
        <div class="form-result"></div>
      </form>`
    :`<p><button class="btn" type="button" data-sub-pay>Bayar langganan Rp29.000</button></p><div class="form-result"></div>`}
  </section>`;
}
// v213 Email panjang Pendukung: titik pecah sesudah @,
// bukan tengah kata sebelum @.
function pendukungEmailHtml(email){
  return `<span class="pendukung-email">${esc(email).replace('@','@<wbr>')}</span>`;
}
pages.pendukung=function(contoh=false){
  const store=storeUntukHalaman(contoh);
  const rows=supporterHistory(store);
  const en=store.account.language==='en';
  const T=(id,enText)=>en?enText:id;
  const statusEn={'menunggu antrean':'waiting in queue',
    'berhenti sementara, video diputar':'paused while a video plays',
    'dijeda streamer':'paused by streamer','sedang diputar':'now playing',
    'selesai diputar':'finished playing','dilewati streamer':'skipped by streamer',
    'dihentikan streamer':'stopped by streamer','lagu gagal diputar':'song failed to play',
    'video gagal diputar':'video failed to play','gagal ditampilkan':'failed to show',
    'ditahan, menunggu persetujuan':'held, awaiting approval',
    'dilaporkan tidak masuk':'reported, money not received'};
  return `${contoh?`<div class="label">${T('data contoh','example data')}</div>`:''}
  <section class="card"><h1 class="page-title">${T('Pendukung','Supporters')}</h1>
    <p>${T('Gift, pengirim, nominal, pesan, dan status video/pesan/lagu. Email yang disembunyikan penonton tidak ditampilkan.','Gifts, senders, amounts, messages, and video/message/song status. Viewer-hidden emails are not shown.')}</p>
    ${rows.length?rows.map(r=>`<div class="row pendukung-row"><span><b>${r.tab==='lagu'?T('Lagu','Song'):r.tab==='video'?'Video':T('Pesan','Message')} ${T('dari','from')} ${esc(r.name)}</b>${r.nameNote?` <span class="hint">(${esc(en?(r.nameNote.includes('emoji')?'old name contains emoji, not valid':'name not readable'):r.nameNote)})</span>`:r.anonymous&&r.name!=='Anonim'?` <span class="hint">(${T('tampil Anonim','shown as Anonymous')})</span>`:''} · ${pendukungEmailHtml(en&&r.email==='disembunyikan'?'hidden':r.email)}<br>
      ${r.title&&r.title.trim().toLowerCase()!==String(r.message||'').trim().toLowerCase()?`<span class="hint">${esc(r.title)}</span><br>`:''}<span class="hint">${r.message?`“${esc(r.message)}” · `:''}${esc(en?(statusEn[r.status]||r.status):r.status)}</span>${r.messageNote||r.titleNote?`<br><span class="error">${esc(en?'Old data contains emoji, not valid':[r.messageNote,r.titleNote].filter(Boolean).join(' · '))}</span>`:''}</span><b class="pendukung-nominal">${rp(r.amount)}</b></div>`).join('')
    :`<p>${T('Belum ada gift tercatat.','No gifts recorded yet.')}</p>`}
  </section>
  <section class="card"><h2>${T('Laporan bukti palsu','Fake proof reports')}</h2>
    <p>${T('Gift besar yang uangnya tidak masuk dilaporkan dari Kontrol Live. Pemalsu terbukti diblokir permanen berdasarkan email dan tidak bisa mengambil link gift lagi.','Large gifts whose money did not arrive are reported from Live Control. Proven fakers are permanently blocked by email and cannot take a gift link again.')}</p>
    <p>${T('Email diblokir','Blocked emails')}: <b>${store.blockedEmails.length?store.blockedEmails.map(e=>store.blockedEmailsHidden.includes(e)?T('disembunyikan','hidden'):pendukungEmailHtml(e)).join(', '):T('belum ada','none yet')}</b></p>
    <p class="hint">${T('Gambar bukti cocok langsung dihapus, web menyimpan nomor referensi dan hasil pemeriksaan. Bukti ditolak atau dilaporkan palsu disimpan 30 hari untuk admin, lalu dihapus.','Matching proof images are deleted immediately; the web stores the reference number and check result. Rejected or reported fake proof is kept 30 days for admin, then deleted.')}</p>
  </section>`;
};
pages.admin=function(contoh=false){
  const store=loadStore(); seedAdminStreamers(store); syncAdminCurrent(store);
  const label={ 'gratis-14-hari':'Gratis 14 hari',berbayar:'Berbayar Rp29.000/bulan',
    promo:'Promo gratis', 'promo-selamanya':'Promo gratis selamanya'};
  return `<div class="label">Admin Cekringan · contoh data</div>
  <section class="card admin-card"><h1 class="page-title">Admin</h1>
    <p>Daftar streamer contoh. Admin memberi promo gratis berbulan-bulan atau selamanya untuk promosi, dan dapat mencabutnya kembali menjadi berbayar.</p>
    ${store.adminStreamers.map(r=>`<div class="row"><span><b>${esc(r.name)}</b> · ${esc(r.email)}<br>
      <span class="hint">${label[r.plan]||r.plan}${r.endsAt?' · sampai '+tanggal(r.endsAt):''}</span></span>
      <span class="approve-actions">
        <button class="btn ghost btn-small" type="button" data-promo="${r.slug}" data-bulan="1">Promo 1 bulan</button>
        <button class="btn ghost btn-small" type="button" data-promo="${r.slug}" data-bulan="3">Promo 3 bulan</button>
        <button class="btn ghost btn-small" type="button" data-promo="${r.slug}" data-bulan="selamanya">Gratis selamanya</button>
        ${r.plan.startsWith('promo')?`<button class="btn btn-small" type="button" data-revoke="${r.slug}">Cabut promo</button>`:''}
      </span></div>`).join('')}
    <div class="form-result"></div>
  </section>`;
};

let countdownTimer=null;
function qrSvg(payload,label='QRIS dinamis contoh'){
  try{
    const qr=qrcode(0,'M'); qr.addData(payload); qr.make();
    return qr.createSvgTag(5,16,label,label);
  }catch(e){ return '<p class="error">Gambar QR gagal dibuat.</p>'; }
}
// v253 Satu form redeem untuk halaman bayar dan link
// redeem langsung dari email: kode sudah terisi, tahap
// bayar dan pembuktian sudah dilewati, tidak bayar lagi.
function formRedeemHtml(store,link){
  return `<form class="media-form" novalidate>
        <label>Kode unik media ${tandaWajib()}<input name="code" maxlength="8" data-batas-huruf="8" value="${esc(link.code)}" required></label>
        <label>Nama ${tandaWajib()}<input name="name" maxlength="30" data-batas-huruf="30" value="${esc(link.anonymous?'Anonim':link.name)}" required></label>
        <label>Email ${tandaWajib()}<input name="email" type="email" maxlength="254" data-batas-huruf="254" value="${esc(link.email)}" required readonly aria-describedby="redeem-email-hint"><small class="field-hint" id="redeem-email-hint">Sama dengan email saat bayar, tidak bisa diganti.</small></label>
        ${messageFieldHtml(link.message,'Pesan '+tandaWajib())}
        ${link.tab!=='teks'||link.manualLinkOnSnapshot!==false||linkKhususAktif(store.settings,'teks')?`<label>Link media ${link.tab==='teks'?tandaOpsional():tandaWajib()}<input name="mediaLink" type="url" maxlength="2000" data-batas-huruf="2000" value="${esc(link.mediaLink)}"></label>`:''}
        ${(link.tab==='video'||link.tab==='lagu')&&(link.manualLinkOnSnapshot!==false||linkKhususAktif(store.settings,link.tab))?`<label>Link khusus untuk putar manual ${tandaOpsional()}<input name="manualLink" type="url" maxlength="2000" data-batas-huruf="2000" value="${esc(link.manualLink||'')}"><span class="field-hint">Tampil di overlay untuk putar manual.</span></label>`:''}
        <p><button class="btn" type="submit">Kirim gift ke antrean</button></p>
        <div class="form-result"></div>
      </form>`;
}
pages.giftLink=function(id){
  const store=loadStore();
  let link=store.links[id];
  if(!link && (id==='contoh' || id==='contoh-kode')){
    const batasContoh=cekBatasAntrean(store,'video');
    if(!batasContoh.ok) return `<section class="card"><h1 class="page-title">Antrean penuh</h1><p>${esc(batasContoh.reason)}</p><p><a class="btn" href="#/streamer">Kembali ke halaman streamer</a></p></section>`;
    store.settings.videoOn=true;
    link=createGiftLink(store,{streamer:'rakaplay',tab:'video',amount:10000,name:'Budi',
      email:'budi@contoh.id',message:'Bang putar video ini ya',mediaLink:'https://youtube.com/watch?v=aqz-KE-bpKQ',consent:true});
    store.links[link.id]=link; delete store.links[id];
    // Pindahkan ke id contoh supaya alamat preview tetap.
    link.id=id; store.links[id]=link; saveStore(store);
    if(id==='contoh-kode') verifyProof(store,link,proofExample(link));
  }
  if(!link) return `<section class="card"><h1 class="page-title">Link gift tidak ditemukan</h1><p>Link khusus hanya berlaku untuk satu gift dan 5 menit.</p><p><a class="btn" href="#/streamer">Kembali ke halaman streamer</a></p></section>`;
  const expired=Date.now()>link.expiresAt+UPLOAD_GRACE && link.status==='menunggu-bayar';
  const masaUnggahBukti=link.status==='menunggu-bayar'
    &&Date.now()>link.expiresAt&&!expired;
  const batasEfektif=Math.min(link.autoplayLimitSnapshot??store.settings.autoplayLimit,
    store.settings.autoplayLimit);
  const codeEntry=link.code?store.codes[link.code]:null;
  const codeExpired=link.status==='terbayar'
    &&(!codeEntry||codeEntry.used||Date.now()>codeEntry.expiresAt);
  const mediaLink=parseMediaLink(link.mediaLink);
  const giftSendiri=link.status==='masuk-antrean'
    ?[...store.queue].reverse().find(q=>q.total===link.total&&q.amount===link.amount&&q.tab===link.tab):null;
  const infoSendiri=giftSendiri?infoAntrean(store,link.tab):null;
  const posisiSendiri=giftSendiri?store.queue.filter(q=>q.queue===giftSendiri.queue&&['menunggu','ditahan','diputar'].includes(q.status)).sort((a,b)=>urutanAntrean(a)-urutanAntrean(b)).findIndex(q=>q.id===giftSendiri.id)+1:0;
  const ringkasanGift=`<div class="gift-link-summary">
    <div class="row"><span>Jenis gift</span><b>${link.tab==='lagu'?'Lagu':link.tab==='video'?'Video':'Pesan'}</b></div>
    ${link.tab!=='teks'?`<div class="row"><span>${mediaLink?.kind==='tiktok-pendek'?'Durasi gift':'Durasi diputar'}</span><b>${link.durationSeconds??durasiMedia(link.amount,store.settings)} detik${mediaLink?.kind==='tiktok-pendek'?' · link pendek belum bisa diputar otomatis, streamer membuka link aslinya dari Kontrol Live':''}</b></div>
    <div class="row"><span>Sumber</span><b>${mediaLink?esc(namaSumberMedia(mediaLink)):'-'}</b></div>
    <div class="row"><span>Link</span><b class="gift-link-url">${esc(link.mediaLink||'-')}</b></div>
    ${(link.tab==='video'||link.tab==='lagu')&&link.manualLink?`<div class="row"><span>Link khusus</span><b class="gift-link-url">${esc(link.manualLink)}</b></div>`:''}`:''}
    ${link.tab==='teks'&&link.mediaLink?`<div class="row"><span>Link khusus</span><b class="gift-link-url">${esc(link.mediaLink)}</b></div>`:''}
    <div class="row"><span>Nama tampil</span><b>${esc(link.anonymous?'Anonim':link.name)}</b></div>
    <div class="row"><span>Pesan</span><b>“${esc(link.message)}”</b></div>
    ${link.amount>batasEfektif?`<div class="notice">Gift ini di atas batas putar otomatis ${rp(batasEfektif)}. Sesudah bayar, streamer memeriksa uang masuk dulu sebelum pesan dan media diputar.</div>`:''}
  </div>`;
  return `<div class="label">Link gift khusus · pengujian lokal ronde 2</div>
  <section class="card gift-link" data-link-id="${esc(link.id)}">
    <h1 class="page-title">Bayar gift ${rp(link.amount)}</h1>
    <p>QRIS hanya tampil di link ini. QRIS contoh sintetis untuk pengujian lokal, bukan QRIS asli.</p>
    <div class="row"><span>Gift</span><b>${rp(link.amount)}</b></div>
    <div class="row"><span>Angka unik</span><b>${rp(link.suffix)}</b></div>
    <div class="row"><span>Total bayar</span><b>${rp(link.total)}</b></div>
    ${ringkasanGift}
    ${link.status==='menunggu-bayar' && !expired ? `
      ${masaUnggahBukti?`<div class="notice">Batas bayar 5 menit sudah lewat. Jangan bayar sekarang. Bila kamu sudah membayar sebelum batasnya, unggah buktinya di bawah ini. Sisa waktu unggah bukti <b class="countdown" data-expires="${link.expiresAt+UPLOAD_GRACE}">02:00</b>.</div>`
      :`<p>Link berlaku <b class="countdown" data-expires="${link.expiresAt}">05:00</b> lagi. Pindai QRIS, bayar tepat ${rp(link.total)}, lalu unggah bukti di link ini.</p>
      <div class="qr-box">${qrSvg(link.qrisPayload)}</div>
      <p class="hint">Nominal tertanam di QRIS dinamis: ${rp(qrisAmount(link.qrisPayload))}. Payload contoh: <code class="payload">${esc(link.qrisPayload)}</code></p>`}
      <form class="proof-form" novalidate>
        <label>Unggah bukti pembayaran<input type="file" name="proofFile" accept="image/*"></label>
        <div class="proof-preview"></div>
        <label>Teks hasil OCR bukti (pengujian lokal)<textarea name="proofText" rows="6" required placeholder="Tempel teks hasil OCR bukti di sini"></textarea></label>
        <p class="hint">Di versi live OCR dan anti-editan berjalan di server. Di ronde ini teks OCR dimasukkan manual untuk pengujian alur.</p>
        <p><button class="btn ghost" type="button" data-proof-example>Isi contoh hasil OCR yang cocok</button>
        <button class="btn" type="submit">Periksa bukti</button></p>
        <div class="form-result"></div>
      </form>`
    : expired ? `<div class="notice">Link gift sudah kedaluwarsa. Ambil link gift baru dari halaman streamer.</div>
      <p><a class="btn" href="#/streamer">Ambil link gift baru</a></p>`
    : codeExpired ? `<div class="notice">Kode unik sudah kedaluwarsa atau sudah dipakai. Gift tidak bisa dikirim dari link ini.</div>
      <p><a class="btn" href="#/streamer">Kembali ke halaman streamer</a></p>`
    : link.status==='terbayar' ? `
      <div class="notice"><b>Bukti cocok.</b> Kode unik media kamu:</div>
      <div class="unique-code">${esc(link.code)}</div>
      <p>Kode berlaku 1 jam, sekali pakai. Di versi live email berisi kode ini plus link redeem langsung; email sungguhan ronde server.</p><p><a class="btn ghost" href="#/redeem/${esc(link.code)}">Buka link redeem</a></p>
${formRedeemHtml(store,link)}`
    : `<div class="notice"><b>${giftSendiri?.status==='ditahan'?'Gift besar ditahan, menunggu streamer memeriksa uang masuk dan menyetujui.':giftSendiri?.status==='diputar'?'Gift kamu sedang diputar.':'Gift sudah masuk antrean.'}</b> Kode unik sudah hangus dan tidak bisa dipakai lagi.${giftSendiri?` Posisi antrean ${posisiSendiri||'-'}, perkiraan tunggu ${infoSendiri?.pausedByVideo?'belum bisa diperkirakan (video diputar)':infoSendiri?.paused?'belum bisa diperkirakan (antrean dijeda)':formatPerkiraanTunggu(infoSendiri?.estimatedWaitSeconds||0)}. ${giftSendiri.tab==='lagu'?'':`Suara pesan: ${giftSendiri.ttsEligible?'dibacakan':'tidak dibacakan'}.`} Volume: ${volumeMediaGift(giftSendiri)}%.${mediaLink?.startSeconds?' Mulai detik '+mediaLink.startSeconds+'.':''}`:''}</div>`}
  </section>`;
};

// v253 Link redeem langsung dari email: melewati tahap
// bayar dan pembuktian, kode terisi. Link mati sesudah
// kode dipakai atau lewat 1 jam. Email sungguhan dan
// penegakan server dicatat ronde server; alur lokal ini
// jujur pengujian browser.
pages.redeem=function(codeMentah){
  const store=loadStore();
  const code=String(codeMentah||'').trim().toUpperCase();
  const entry=store.codes?.[code];
  const link=entry?store.links?.[entry.linkId]:null;
  if(!entry||!link||entry.used||Date.now()>entry.expiresAt
      ||link.status!=='terbayar')
    return `<section class="card gift-link"><h1 class="page-title">Link redeem tidak berlaku</h1><div class="notice">Kode sudah dipakai, lewat 1 jam, atau tidak dikenal. Gift tidak bisa dikirim dari link ini.</div><p><a class="btn" href="#/streamer">Kembali ke halaman streamer</a></p></section>`;
  return `<div class="label">Redeem gift · sudah bayar dan bukti cocok</div>
  <section class="card gift-link" data-link-id="${esc(link.id)}">
    <h1 class="page-title">Kirim gift ${rp(link.amount)}</h1>
    <div class="notice"><b>Sudah bayar.</b> Tidak perlu bayar atau unggah bukti lagi.</div>
    <div class="unique-code">${esc(code)}</div>
    <p>Kode berlaku 1 jam sejak bukti cocok, sekali pakai. Sisa waktu <b class="countdown" data-expires="${entry.expiresAt}">60:00</b>.</p>
    ${formRedeemHtml(store,link)}
  </section>`;
};

// ===== Ronde 3: overlay, antrean utama, TTS, Kontrol Live lokal =====
// Sinkron antar tab lokal memakai localStorage + peristiwa storage sebagai
// pengganti sementara Supabase Realtime. Versi live memakai Supabase Realtime.
function enqueueGift(store, data, now=Date.now()){
  ensureState(store);
  // v227 Id masuk dirapikan sama seperti data tersimpan:
  // spasi tepi dibuang, tipe asing dianggap tidak ada id
  // lalu dibuatkan id baru, bukan kunci duplikat palsu.
  let itemId=typeof data.id==='string'?data.id.trim()
    :typeof data.id==='number'&&Number.isFinite(data.id)
      ?String(data.id):'';
  const tabGift=['teks','video','lagu'].includes(data.tab)
    ?data.tab:'teks';
  // v226 Enqueue id yang sama dua kali (pengiriman duplikat
  // dari server nanti) mengembalikan gift yang sudah ada,
  // tidak menaikkan terkumpul/giftCount dobel.
  // v228 Id contoh lama yang dicadangkan tidak dipakai
  // gift asli: gift itu akan dibersihkan muat berikutnya
  // dan meninggalkan terkumpul hantu. Dibuatkan id baru.
  if(itemId==='contoh-besar-tes') itemId='';
  if(itemId){
    const sudahAda=store.queue.find(
      q=>String(q.id)===String(itemId));
    if(sudahAda) return sudahAda;
  }
  if(!itemId){ do{ itemId=randomCode(6); }
    while(store.queue.some(q=>q.id===itemId)); }
  const item={id:itemId, tab:tabGift, amount:data.amount,
    total:data.total??data.amount, name:data.name, realName:data.realName||data.name,
    email:typeof data.email==='string'
      ?data.email.trim().toLowerCase():'',
    hideEmail:!!data.hideEmail, anonymous:!!data.anonymous,
    payerEmail:typeof data.payerEmail==='string'
      ?data.payerEmail.trim().toLowerCase():'',
    ttsEligible:typeof data.ttsEligible==='boolean'?data.ttsEligible:!!(store.settings.ttsOn&&data.amount>=store.settings.minTts),
    ttsSettings:data.ttsSettings||snapshotSuaraGift(store),
    textDurationSeconds:normalkanDurasiPesan(
      data.textDurationSeconds,
      normalkanDurasiPesan(store.settings.textDurationSeconds)),
    message:data.message||'',
    title:data.title||'', artist:data.artist||'', mediaLink:data.mediaLink||'', manualLink:(tabGift==='video'||tabGift==='lagu')?linkManualAman(data.manualLink)||'':'',
    manualLinkOnSnapshot:typeof data.manualLinkOnSnapshot==='boolean'
      ?data.manualLinkOnSnapshot:linkKhususAktif(store.settings,tabGift),
    queue:antreanTujuan(tabGift),
    ...((data.videoSettings||data.durationSeconds!==undefined
        ||data.autoplayLimitSnapshot!==undefined)
      ?normalkanSnapshotVideoGift(data,tabGift,data.amount)
      :snapshotVideoGift(store,tabGift,data.amount)),
    milestoneSnapshotEligible:
      typeof data.milestoneSnapshotEligible==='boolean'
        ?data.milestoneSnapshotEligible:undefined,
    milestoneEntryPeriodId:
      data.milestoneEntryPeriodId??undefined,
    milestoneLewat:typeof data.milestoneSnapshotEligible==='boolean'
      ?!data.milestoneSnapshotEligible:undefined,
    subathonSnapshot:normalkanSnapshotSubathon(
      data.subathonSnapshot)||undefined,
    // v267 Snapshot rusak / tanda lewat dari redeem tidak
    // hilang di enqueue: gift tidak hidup lagi menambah.
    subathonLewat:normalkanSnapshotSubathon(
      data.subathonSnapshot)
      ?!normalkanSnapshotSubathon(data.subathonSnapshot).eligible
      :(data.subathonLewat===true
        ||(data.subathonSnapshot!==undefined
          &&data.subathonSnapshot!==null)?true:undefined),
    status:'menunggu',heldLimit:null,heldAt:null,
    createdAt:now,queueOrderAt:now};
  if(giftBelumDisetujui(store,item)){
    item.status='ditahan';
    item.heldLimit=Math.min(store.settings.autoplayLimit,
      item.autoplayLimitSnapshot);
    item.heldAt=now;
    // v224 Tanda lewat dipasang saat gift besar masuk,
    // sebelum normalisasi mengubah kosong menjadi false.
    if(item.milestoneLewat===undefined)
      item.milestoneLewat=!store.settings.milestoneOn;
    if(item.milestoneEntryPeriodId===undefined
        ||item.milestoneEntryPeriodId===null)
      item.milestoneEntryPeriodId=store.milestone.periodId||1;
  }
  if(typeof data.linkId==='string'&&data.linkId)
    item.linkId=data.linkId;
  const sebelumEnqueue=structuredClone(store);
  store.queue.push(item); applyGiftEffects(store,item,now);
  item.simpanLokal=saveStore(store);
  if(item.simpanLokal===false){
    const salinanItem=structuredClone(item);
    pulihkanStoreDariSnapshot(store,sebelumEnqueue);
    salinanItem.simpanLokal=false;
    return salinanItem;
  }
  return item;
}
// Gift menambah Milestone dan Subathon (bila nyala) hanya sesudah
// benar-benar masuk antrean. Gift besar yang ditahan belum menambah
// apa pun sampai streamer memeriksa uang masuk dan menyetujui.
function applyGiftEffects(store,item,now=Date.now()){
  ensureState(store);
  if(item.status==='ditahan'){
    if(item.milestoneCounted===undefined) item.milestoneCounted=false;
    // v224 Kelayakan Milestone ditentukan saat gift masuk:
    // gift besar masuk saat mati tidak terhitung belakangan
    // walau disetujui saat aktif; yang masuk saat aktif
    // tetap terhitung sesudah disetujui walau saat itu mati.
    if(typeof item.milestoneSnapshotEligible==='boolean')
      item.milestoneLewat=!item.milestoneSnapshotEligible;
    else if(item.milestoneLewat===undefined)
      item.milestoneLewat=!store.settings.milestoneOn;
    if(item.milestoneEntryPeriodId===undefined
        ||item.milestoneEntryPeriodId===null)
      item.milestoneEntryPeriodId=store.milestone.periodId||1;
    if(item.subathonAddedSeconds===undefined) item.subathonAddedSeconds=0;
    const snapDitahan=normalkanSnapshotSubathon(
      item.subathonSnapshot);
    if(item.subathonSnapshot!==undefined
        &&item.subathonSnapshot!==null&&!snapDitahan){
      // v266 Snapshot rusak: tidak menambah, tidak diganti
      // snapshot segar dari keadaan kini.
      delete item.subathonSnapshot;
      item.subathonLewat=true;
    }else if(snapDitahan){
      item.subathonSnapshot=snapDitahan;
      item.subathonLewat=!snapDitahan.eligible;
      item.subathonPeriodId=snapDitahan.periodId;
    }else if(item.subathonLewat===undefined){
      item.subathonSnapshot=snapshotSubathonGift(store);
      item.subathonLewat=!item.subathonSnapshot.eligible;
      item.subathonPeriodId=item.subathonSnapshot.periodId;
    }
    return;
  }
  // v146/v224 Gift masuk saat Milestone mati ditandai lewat,
  // jadi tidak tiba-tiba terhitung saat fitur dinyalakan
  // belakangan. Gift besar yang masuk saat aktif baru
  // menambah terkumpul pada saat persetujuan itu.
  const nominalGift=parseNominalKetat(item.amount);
  item.amount=nominalGift!==null&&nominalGift>=0
    ?Math.min(100000000,nominalGift):0;
  // v225 Gift besar yang masuk sebelum Reset tidak
  // terhitung ke periode baru sesudah disetujui, sama
  // seperti gift masuk saat mati tidak ditambahkan
  // belakangan: kelayakan + periode ditentukan saat masuk.
  if(typeof item.milestoneSnapshotEligible==='boolean')
    item.milestoneLewat=!item.milestoneSnapshotEligible;
  const periodeMasuk=item.milestoneEntryPeriodId;
  const masukPeriodeLama=periodeMasuk!==undefined
    &&periodeMasuk!==null
    &&periodeMasuk!==(store.milestone.periodId||1);
  if(!item.milestoneCounted&&!item.milestoneLewat
      &&!masukPeriodeLama){
    // Gift biasa dinilai dari keadaan saat masuk; gift besar
    // yang sudah disetujui dinilai dari tanda lewat saat ia
    // pertama ditahan, bukan keadaan saat persetujuan.
    if(item.amount>0&&(item.approved
        ||item.milestoneSnapshotEligible===true
        ||(item.milestoneSnapshotEligible===undefined
          &&store.settings.milestoneOn))){
      store.milestone.collected=Math.min(999999999999,
        store.milestone.collected+item.amount);
      store.milestone.giftCount=Math.min(10000000,(store.milestone.giftCount||0)+1);
      store.milestone.lastGiftAmount=item.amount;
      store.milestone.lastGiftName=item.name;
      store.milestone.lastGiftId=String(item.id);
      item.milestoneCounted=true;
      item.milestonePeriodId=store.milestone.periodId||1;
      item.milestoneCountedPeriodId=item.milestonePeriodId;
      if(item.milestoneEntryPeriodId===undefined
          ||item.milestoneEntryPeriodId===null)
        item.milestoneEntryPeriodId=item.milestonePeriodId;
    }else if(!masukPeriodeLama) item.milestoneLewat=true;
  }
  if(!item.subathonAddedSeconds&&!item.subathonLewat){
    const snap=normalkanSnapshotSubathon(item.subathonSnapshot);
    if(item.subathonSnapshot!==undefined
        &&item.subathonSnapshot!==null&&!snap){
      delete item.subathonSnapshot;
      item.subathonLewat=true;
    }else if(snap){
      item.subathonSnapshot=snap;
      item.subathonPeriodId=snap.periodId;
      if(snap.eligible
          &&snap.periodId===(store.subathon.periodId||1))
        item.subathonAddedSeconds=addSubathonGift(
          store,item.amount,now,snap);
      else item.subathonLewat=true;
    }else if(store.subathon.enabled){
      item.subathonSnapshot=snapshotSubathonGift(store);
      item.subathonAddedSeconds=addSubathonGift(
        store,item.amount,now,item.subathonSnapshot);
      item.subathonPeriodId=store.subathon.periodId||1;
    }else item.subathonLewat=true;
  }
  if(item.tab==='lagu' && item.status==='menunggu')
    queueSongNotice(store,item,now);
}
function resetMilestone(store,now=Date.now()){
  ensureState(store);
  const sebelumReset=structuredClone(store);
  store.milestone.collected=0;
  store.milestone.giftCount=0;
  store.milestone.lastGiftAmount=null;
  store.milestone.lastGiftName=null;
  store.milestone.lastGiftId=null;
  // v227 Periode ekstrem tetap maju sesudah reload. Di batas
  // angka aman terakhir, periode yang sama dipakai lagi
  // sesudah gift lama ditandai periode lama, jadi terkumpul
  // tidak hidup lagi dari gift sebelum Reset.
  if((store.milestone.periodId||1)>=Number.MAX_SAFE_INTEGER){
    for(const q of store.queue){
      if(q.milestonePeriodId===store.milestone.periodId){
        q.milestoneCounted=false; q.milestonePeriodId=0;
        q.milestoneCountedPeriodId=null;
      }
      if(q.milestoneEntryPeriodId===store.milestone.periodId)
        q.milestoneEntryPeriodId=0;
    }
  }else store.milestone.periodId=(store.milestone.periodId||1)+1;
  store.milestone.periodStartedAt=now;
  // v235 Storage penuh: Reset di-rollback persis seperti
  // verify/redeem, terkumpul/periode lama utuh di memori
  // dan tidak ikut tersimpan diam-diam pada simpan berikut.
  if(!saveStore(store)){
    pulihkanStoreDariSnapshot(store,sebelumReset);
    store._simpanLokalTerakhir=false;
    return store.milestone;
  }
  store._simpanLokalTerakhir=true;
  return store.milestone;
}
// v120 Notif lagu mengantre satu per satu: gift lagu kedua tidak
// menimpa notif pertama yang belum tampil, notif yang menunggu di
// belakang alert pesan/video tidak kedaluwarsa diam-diam, dan
// notif hilang sendiri sesudah tampil 10 detik (timer di overlay).
const SONG_NOTICE_MS=10000, SONG_NOTICE_WAIT_MS=60000;
function queueSongNotice(store,item,now=Date.now()){
  ensureState(store);
  const notice={itemId:item.id,requestedAt:now,shownAt:null,
    expiresAt:null,remainingMs:SONG_NOTICE_MS};
  if(!store.songNotice) store.songNotice=notice;
  else if(store.songNotice.itemId!==item.id
      && !store.songNoticeQueue.some(n=>n.itemId===item.id))
    store.songNoticeQueue.push(notice);
  return notice;
}
function songNoticeItem(store,notice){
  if(!notice||!store.settings.songOn) return null;
  const item=songQueue(store).find(q=>q.id===notice.itemId);
  if(!item||giftBelumDisetujui(store,item)
      ||['ditahan','dilaporkan'].includes(item.status)) return null;
  return item;
}
// tampil=true: mulai/lanjutkan hitungan 10 detik notif terdepan.
// tampil=false (alert pesan/video sedang tampil): bekukan sisa
// waktunya, jangan biarkan kedaluwarsa di belakang alert.
// Notif tidak valid atau menunggu lebih dari 60 detik dibuang,
// lalu antrean berikutnya maju.
function majukanSongNotice(store,now=Date.now(),tampil=true){
  ensureState(store);
  while(store.songNotice){
    const n=store.songNotice, item=songNoticeItem(store,n);
    const menungguLama=!n.shownAt && now-(n.requestedAt||now)>SONG_NOTICE_WAIT_MS;
    const habis=!!(n.shownAt && n.expiresAt && n.expiresAt<=now);
    if(item && !menungguLama && !habis) break;
    store.songNotice=store.songNoticeQueue.shift()||null;
  }
  const n=store.songNotice;
  if(n && tampil && !n.shownAt){
    n.shownAt=now;
    n.expiresAt=now+(n.remainingMs||SONG_NOTICE_MS);
  }else if(n && !tampil && n.shownAt){
    n.remainingMs=Math.max(0,(n.expiresAt||now)-now);
    n.shownAt=null; n.expiresAt=null; n.requestedAt=now;
  }else if(n && !tampil && !n.shownAt){
    // Menunggu di belakang alert/Tes tidak menghabiskan
    // batas tunggu notif.
    n.requestedAt=now;
  }
  return n?songNoticeItem(store,n):null;
}
function hapusSongNotice(store,itemId){
  ensureState(store);
  if(store.songNotice&&store.songNotice.itemId===itemId)
    store.songNotice=store.songNoticeQueue.shift()||null;
  store.songNoticeQueue=store.songNoticeQueue.filter(n=>n.itemId!==itemId);
}
// v214 Keputusan user: persen ikut bertambah melewati
// 100% (target 1.000.000, terkumpul 1.050.000 = 105%);
// barnya saja yang penuh. Di bawah target dibulatkan ke
// bawah supaya tidak tampil 100% sebelum tercapai.
// v221 Persen sangat besar memakai pemisah ribuan sama
// nominal: 1.000.000%, bukan 1000000%.
function persenMilestone(pct){ return angkaRibuan(pct)+'%'; }
function milestoneProgress(store){
  ensureState(store);
  if(!store.milestone.target) return 0;
  // v242 Rasio tepat dibersihkan dari galat floating
  // point dulu: 550.000/500.000*100 terbaca
  // 110,00000000000001 (ceil jadi 111%) dan
  // 145.000/500.000*100 terbaca 28,999... (floor jadi
  // 28%). Persen tepat tampil tepat, 110% dan 29%.
  // v247 Hitung persen dengan bilangan bulat persis:
  // pembersihan floating v242 masih meleset +1% pada
  // persen tepat raksasa (3.276.830% tampil 3.276.831%).
  const pembilang=BigInt(Math.max(0,
    Math.trunc(store.milestone.collected)))*100n;
  const penyebut=BigInt(Math.trunc(store.milestone.target));
  // v229 Di bawah target tidak tampil 100% dini; lewat
  // target sedikit pun persenan melewati 100% (100,9% jadi
  // 101%), sesuai keputusan persen ikut bertambah.
  return Number(pembilang<penyebut*100n
    ?pembilang/penyebut
    :(pembilang+penyebut-1n)/penyebut);
}
function formatClock(totalSeconds){
  const angka=Number(totalSeconds);
  const s=Number.isFinite(angka)?Math.max(0,Math.round(angka)):0;
  const pad=n=>String(n).padStart(2,'0');
  return `${pad(Math.floor(s/3600))}:${pad(Math.floor(s%3600/60))}:${pad(s%60)}`;
}
function subathonAddedSeconds(store,amount,aturan=null){
  ensureState(store);
  const valid=validateSubathonSettings({title:'',
    ruleAmount:aturan?.ruleAmount??store.subathon.ruleAmount,
    ruleMinutes:aturan?.ruleMinutes??store.subathon.ruleMinutes,
    maxAddedMinutes:aturan?.maxAddedMinutes
      ??store.subathon.maxAddedMinutes,startMinutes:60});
  if(!valid.ok) return 0;
  const nominal=parseNominalKetat(amount);
  if(nominal===null||nominal<0) return 0;
  let added=Math.round(nominal/valid.ruleAmount
    *valid.ruleMinutes*60);
  // v259 Maksimal hanya gift; manual di luar maksimal.
  if(valid.maxAddedMinutes>0)
    added=Math.min(added,Math.max(0,
      valid.maxAddedMinutes*60-store.subathon.addedSeconds));
  return Math.max(0,Math.min(1000000000,added));
}
function addSubathonGift(store,amount,now=Date.now(),snapshot=null){
  ensureState(store);
  const snap=normalkanSnapshotSubathon(snapshot);
  if(snap?!snap.eligible:!store.subathon.enabled) return 0;
  if(snap&&snap.periodId!==(store.subathon.periodId||1))
    return 0;
  // Waktu berjalan yang lewat saat tab tertutup dihitung
  // dulu; gift sesudah habis menghidupkan lagi, gift saat
  // Pause tetap dijeda (pilihan aman cek2).
  tickSubathon(store,now);
  const sebelum=store.subathon.remainingSeconds;
  const added=subathonAddedSeconds(store,amount,snap);
  store.subathon.addedSeconds+=added;
  store.subathon.remainingSeconds+=added;
  if(added>0&&store.subathon.enabled&&store.subathon.started
      &&!store.subathon.running&&sebelum<=0
      &&store.subathon.remainingSeconds>0){
    store.subathon.running=true; store.subathon.lastTickAt=now;
  }
  return added;
}
function tickSubathon(store,now=Date.now()){
  ensureState(store); const sub=store.subathon;
  if(!sub.enabled||sub.remainingSeconds<=0){
    sub.running=false; sub.lastTickAt=null; return sub;
  }
  if(sub.running && sub.lastTickAt){
    // v270 lastTickAt masa depan (jam perangkat/data
    // rusak) dijepit ke kini, timer tidak beku Berjalan.
    if(sub.lastTickAt>now) sub.lastTickAt=now;
    const lewat=Math.floor((now-sub.lastTickAt)/1000);
    if(lewat>0){
      sub.remainingSeconds=Math.max(0,sub.remainingSeconds-lewat);
      // Maju per detik utuh saja: sisa pecahan detik tidak
      // hilang dan tick yang tidak mengubah apa pun tidak
      // perlu disimpan/render ulang tiap detik.
      sub.lastTickAt+=lewat*1000;
      if(sub.remainingSeconds<=0){ sub.running=false; sub.lastTickAt=null; }
    }
  }else if(sub.running&&!sub.lastTickAt) sub.lastTickAt=now;
  else sub.lastTickAt=null;
  return sub;
}
// Tambah/kurang manual Subathon: angka bulat 1 sampai 1.440 menit.
// Pecahan, kosong, negatif, dan angka sangat besar ditolak jelas,
// tidak diubah diam-diam jadi 0.
function validateSubathonManual(value,language='id'){
  const en=language==='en';
  const minutes=parseNominalKetat(value);
  if(minutes===null)
    return {ok:false,field:'subathonMinutes',reason:en
      ?'Minutes must be a whole number, at least 1.'
      :'Menit harus angka bulat, minimal 1.'};
  if(minutes<1||minutes>1440)
    return {ok:false,field:'subathonMinutes',reason:en
      ?'Minutes must be 1 to 1.440.'
      :'Menit harus 1 sampai 1.440 menit.'};
  return {ok:true,minutes};
}
function applySubathonControl(store,action,minutes=0,now=Date.now()){
  ensureState(store);
  const sebelum=structuredClone(store);
  tickSubathon(store,now); const sub=store.subathon;
  sub._manualActualSeconds=0; sub._manualState='';
  if(action==='mulai'){
    if(sub.enabled && !sub.running && sub.remainingSeconds>0){
      sub.running=true; sub.started=true; sub.lastTickAt=now;
    }
  }
  else if(action==='pause'){ if(sub.running){ sub.running=false; sub.lastTickAt=null; } }
  else if(action==='reset'){
    sub.running=false; sub.started=false;
    sub.remainingSeconds=sub.startSeconds||3600;
    sub.addedSeconds=0; sub.manualAddedSeconds=0;
    sub.manualGrossAddedSeconds=0;
    // v268 Periode maksimum tidak overflow lalu dibatasi
    // kembali ke angka lama: nomor dipakai ulang, tetapi
    // semua snapshot periode itu dilewatkan permanen,
    // gift ditahan/link terbayar tidak hidup lagi.
    if((sub.periodId||1)>=Number.MAX_SAFE_INTEGER){
      sub.periodId=Number.MAX_SAFE_INTEGER;
      for(const q of store.queue)
        if(parseNominalKetat(q.subathonPeriodId)
              ===sub.periodId
            ||normalkanSnapshotSubathon(q.subathonSnapshot)
              ?.periodId===sub.periodId)
          lewatkanSnapshotSubathon(q,true);
      for(const link of Object.values(store.links||{}))
        if(link&&typeof link==='object'
            &&normalkanSnapshotSubathon(link.subathonSnapshot)
              ?.periodId===sub.periodId)
          lewatkanSnapshotSubathon(link);
    }else sub.periodId=(sub.periodId||1)+1;
    sub.periodStartedAt=now; sub.lastTickAt=null;
    sub.periodStartSeconds=sub.startSeconds||3600;
  }
  else if(action==='tambah'||action==='kurang'){
    const valid=validateSubathonManual(minutes);
    if(!sub.enabled) sub._manualState='mati';
    if(sub.enabled && valid.ok){
      if(action==='tambah'){
        const sebelumTambah=sub.remainingSeconds;
        sub._manualActualSeconds=valid.minutes*60;
        sub.manualAddedSeconds=(sub.manualAddedSeconds||0)
          +valid.minutes*60;
        sub.manualGrossAddedSeconds=
          (sub.manualGrossAddedSeconds||0)+valid.minutes*60;
        sub.remainingSeconds+=valid.minutes*60;
        if(sub.started&&!sub.running&&sebelumTambah<=0
            &&sub.remainingSeconds>0){
          sub.running=true; sub.lastTickAt=now;
          sub._manualState='berjalan-lagi';
        }else if(!sub.started) sub._manualState='belum-mulai';
        else if(!sub.running) sub._manualState='dijeda';
      }else{
        const aktual=Math.min(valid.minutes*60,
          Math.max(0,sub.remainingSeconds));
        sub._manualActualSeconds=aktual;
        sub.manualAddedSeconds=(sub.manualAddedSeconds||0)-aktual;
        sub.remainingSeconds=Math.max(0,
          sub.remainingSeconds-valid.minutes*60);
        if(sub.remainingSeconds<=0){
          sub.running=false; sub.lastTickAt=null;
          sub._manualState='habis';
        }
      }
    }
  }
  const simpan=saveStore(store);
  sub.simpanLokal=simpan;
  if(!simpan){
    const hasil={...sebelum.subathon,simpanLokal:false,
      _manualActualSeconds:0,_manualState:''};
    pulihkanStoreDariSnapshot(store,sebelum);
    store.subathon=hasil;
    return hasil;
  }
  return sub;
}
function urutanAntrean(q){ return q.queueOrderAt||q.approvedAt||q.createdAt||0; }
function mainQueue(store){ ensureState(store); return store.queue.filter(q=>q.queue==='utama').sort((a,b)=>urutanAntrean(a)-urutanAntrean(b)||a.createdAt-b.createdAt); }
function songQueue(store){ ensureState(store); return store.queue.filter(q=>q.queue==='lagu').sort((a,b)=>urutanAntrean(a)-urutanAntrean(b)||a.createdAt-b.createdAt); }
// v225 Keadaan Milestone gift ditahan satu sumber untuk
// kartu persetujuan dan catatan panel Kontrol: terhitung
// sesudah disetujui, masuk saat mati, atau masuk sebelum
// Reset terakhir. Dua yang terakhir tidak akan terhitung.
function keadaanMilestoneGiftDitahan(store,q){
  if(q.milestoneCounted) return 'terhitung';
  if(q.milestoneLewat) return 'masuk-saat-mati';
  const masuk=q.milestoneEntryPeriodId;
  if(masuk!==undefined&&masuk!==null
      &&masuk!==(store.milestone.periodId||1))
    return 'sebelum-reset';
  return 'sesudah-disetujui';
}
// v226 Gift besar ditahan yang masih akan terhitung sesudah
// disetujui kehilangan kelayakan itu sesudah Reset, karena
// kelayakan+periode ditentukan saat gift masuk. Panel dan
// konfirmasi Reset menyebutnya sebelum streamer memutuskan.
function giftDitahanAkanTerhitung(store){
  return store.queue.filter(q=>q.status==='ditahan'
    &&keadaanMilestoneGiftDitahan(store,q)
      ==='sesudah-disetujui');
}
function giftTerbayarBelumRedeem(store){
  return Object.values(store.links||{})
    .filter(l=>l.status==='terbayar'&&l.code
      &&store.codes?.[l.code]&&!store.codes[l.code].used
      &&store.codes[l.code].expiresAt>Date.now()
      &&l.milestoneSnapshotEligible!==false
      &&(l.milestoneEntryPeriodId??(store.milestone.periodId||1))
        ===(store.milestone.periodId||1));
}
function teksGiftDitahanReset(store,language='id'){
  const daftar=giftDitahanAkanTerhitung(store);
  // v253 Kode terbayar belum redeem periode ini juga
  // disebut: redeem sesudah Reset tetap memutar gift,
  // tidak menambah periode baru.
  const kodeTerbayar=giftTerbayarBelumRedeem(store);
  if(!daftar.length&&!kodeTerbayar.length) return '';
  const bagian=[];
  if(daftar.length){
    const total=daftar.reduce((sum,q)=>sum+(q.amount||0),0);
    bagian.push(language==='en'
      ?`${daftar.length} held large gift${daftar.length===1?'':'s'} (${rp(total)}) will not add to Milestone after Reset.`
      :`${daftar.length} gift besar ditahan (${rp(total)}) tidak menambah Milestone sesudah Reset.`);
  }
  if(kodeTerbayar.length){
    const total=kodeTerbayar.reduce((sum,l)=>sum+(l.amount||0),0);
    bagian.push(language==='en'
      ?`${kodeTerbayar.length} paid gift${kodeTerbayar.length===1?'':'s'} not redeemed yet (${rp(total)}) will still play after Reset, without adding to the new period.`
      :`${kodeTerbayar.length} gift terbayar belum redeem (${rp(total)}) tetap diputar sesudah Reset, tanpa menambah periode baru.`);
  }
  return bagian.join(' ');
}
// v227 Catatan gift ditahan per keadaan satu sumber untuk
// panel Milestone dan Kontrol Live: yang masuk periode ini
// belum menambah sebelum disetujui, yang masuk saat mati
// atau sebelum Reset terakhir tidak akan menambah. Panel
// tidak lagi menjanjikan gift lama terhitung sesudah Reset.
function teksSubathonReset(store,language='id'){
  const en=language==='en';
  const periode=store.subathon.periodId||1;
  const ditahan=store.queue.filter(q=>q.status==='ditahan'
    &&normalkanSnapshotSubathon(q.subathonSnapshot)?.eligible
    &&q.subathonSnapshot.periodId===periode);
  const terbayar=Object.values(store.links||{}).filter(l=>
    l.status==='terbayar'&&l.code&&store.codes?.[l.code]
    &&!store.codes[l.code].used
    &&store.codes[l.code].expiresAt>Date.now()
    &&normalkanSnapshotSubathon(l.subathonSnapshot)?.eligible
    &&l.subathonSnapshot.periodId===periode);
  const bagian=[];
  if(ditahan.length) bagian.push(en
    ?`${ditahan.length} held large gift(s) will not add time after Reset.`
    :`${ditahan.length} gift besar ditahan tidak menambah waktu sesudah Reset.`);
  if(terbayar.length) bagian.push(en
    ?`${terbayar.length} paid gift(s) not redeemed yet will still play, without adding to the new period.`
    :`${terbayar.length} gift terbayar belum redeem tetap diputar, tanpa menambah periode baru.`);
  return bagian.join(' ');
}
function teksKeadaanGiftDitahan(store,language='id'){
  const en=language==='en', hitung={};
  for(const q of store.queue.filter(x=>x.status==='ditahan')){
    const k=keadaanMilestoneGiftDitahan(store,q);
    hitung[k]=(hitung[k]||0)+1;
  }
  const bagian=[], n=k=>hitung[k]||0;
  if(n('sesudah-disetujui')) bagian.push(en
    ?`${n('sesudah-disetujui')} held large gift${n('sesudah-disetujui')===1?'':'s'} not counted before approval.`
    :`${n('sesudah-disetujui')} gift besar ditahan belum terhitung sebelum disetujui.`);
  if(n('masuk-saat-mati')) bagian.push(en
    ?`${n('masuk-saat-mati')} held large gift${n('masuk-saat-mati')===1?'':'s'} arrived while off; will not count.`
    :`${n('masuk-saat-mati')} gift besar ditahan masuk saat mati; tidak terhitung.`);
  if(n('sebelum-reset')) bagian.push(en
    ?`${n('sebelum-reset')} held large gift${n('sebelum-reset')===1?'':'s'} arrived before Reset; will not count.`
    :`${n('sebelum-reset')} gift besar ditahan masuk sebelum Reset; tidak terhitung.`);
  return bagian;
}
function teksKeadaanMilestonePanel(store,language='id',
    draftOn=null,tanpaDitahan=false){
  const en=language==='en';
  const onTersimpan=!!store.settings.milestoneOn;
  const onDraft=draftOn===null?onTersimpan:!!draftOn;
  const dasar=!onDraft&&onTersimpan
    ?(en?'Draft off, not saved: viewers still see the saved card. Gifts while off do not count.'
       :'Draft mati, belum disimpan: penonton masih melihat kartu tersimpan. Gift saat mati tidak terhitung.')
    :onDraft&&!onTersimpan
    ?(en?'Draft on, not saved yet: viewers do not see the card yet.'
      :'Draft aktif, belum disimpan: penonton belum melihat kartu ini.')
    :onDraft
    ?(en?'Milestone is on.':'Milestone aktif.')
    :(en?'Milestone off: card not shown; gifts while off do not count.'
       :'Milestone mati: kartu tidak tampil; gift saat mati tidak terhitung.');
  const ditahan=tanpaDitahan?[]
    :teksKeadaanGiftDitahan(store,language);
  return [dasar,...ditahan].join(' ');
}
function heldGifts(store){ ensureState(store); return [...store.queue].filter(q=>q.status==='ditahan').sort((a,b)=>a.createdAt-b.createdAt); }
function currentSong(store){
  ensureState(store);
  return songQueue(store).find(q=>q.id===store.control.song.currentId && q.status==='diputar' && !giftBelumDisetujui(store,q))
    || songQueue(store).find(q=>q.status==='menunggu' && !giftBelumDisetujui(store,q)) || null;
}
function claimSong(store,now=Date.now()){
  const item=currentSong(store);
  if(item && item.status!=='diputar'){
    item.status='diputar'; item.startedAt=now; item.pausedAt=null;
    item.playerWaitUntil=parseMediaLink(item.mediaLink)?.kind==='tiktok-pendek'?null:now+10000; item.playerPlayingAt=null; item.elapsedBeforeWaitSeconds=0;
    store.control.song.currentId=item.id; saveStore(store);
  }
  return item;
}
// Sisa detik gift/lagu yang sedang diputar, untuk Kontrol Live.
function sisaDetik(item,paused=false,now=Date.now()){
  if(!item) return null;
  const total=item.tab==='teks'
    ?Math.max(durasiPesanGift(item),item.ttsEligible
      ?Math.ceil(perkiraanTtsMs(potonganBacaanPesan(item,
        item.ttsSettings||{},
        item.ttsSettings?.profileName||''),
        item.ttsSettings?.ttsRate)/1000)+2:0)
    :durasiMediaGift(item);
  if(item.status!=='diputar' || !item.startedAt) return total;
  // v174 Fase TTS sebelum video belum mengurangi durasi
  // video. Timer video baru jalan dari videoStartedAt.
  const mulai=item.tab==='video'
    ?(item.videoStartedAt===undefined
      ?item.startedAt:item.videoStartedAt)
    :item.startedAt;
  if(!mulai) return total;
  const berhenti=item.pausedAt||now;
  // v193 Timer tidak memakan durasi saat embed belum benar
  // bermain, maksimal tunggu 10 detik lalu timer jalan.
  if(item.playerWaitUntil&&!item.playerPlayingAt
      &&berhenti<item.playerWaitUntil)
    return Math.min(total,Math.max(0,total-Math.max(0,
      Number(item.elapsedBeforeWaitSeconds)||0)));
  const lewat=Math.max(0,Math.floor((berhenti-mulai)/1000));
  return Math.min(total,Math.max(0,total-lewat));
}
function posisiMediaDetik(item,now=Date.now()){
  if(!item||item.tab==='teks') return 0;
  const total=durasiMediaGift(item);
  return Math.min(total,Math.max(0,total-sisaDetik(item,false,now)));
}
function formatSisa(totalSeconds){
  const s=Math.max(0,Math.round(totalSeconds||0));
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
// v110 Kemajuan lagu yang sedang diputar (persen) untuk bar timer
// Kontrol Live: yang sudah jalan dari total durasi lagu.
function kemajuanLagu(item,paused=false,now=Date.now()){
  const total=item?durasiMediaGift(item):0;
  if(!total) return 0;
  const sisa=sisaDetik(item,paused,now);
  return Math.min(100,Math.max(0,Math.round((total-sisa)/total*100)));
}
function laguMenungguBerikutnya(store){
  ensureState(store);
  const current=currentSong(store);
  return songQueue(store).filter(q=>q.status==='menunggu'
    &&(!current||q.id!==current.id));
}
function nextSongs(store){
  ensureState(store);
  if(!store.settings.songListOn) return [];
  return laguMenungguBerikutnya(store)
    .slice(0,normalkanSongListMax(store.settings.songListMax));
}
function finishSong(store,status='selesai',now=Date.now()){
  ensureState(store);
  const item=songQueue(store).find(q=>q.id===store.control.song.currentId);
  // v120 Hanya lagu yang benar-benar diputar yang diselesaikan:
  // timer lama tidak boleh menyelesaikan lagu ditahan/dilaporkan
  // atau lagu berikutnya yang baru saja diklaim.
  if(item && item.status==='diputar'){ item.status=status; item.finishedAt=now;
    item.pausedAt=null;
    if(store.control.song.history.at(-1)!==item.id) store.control.song.history.push(item.id); }
  if(!item || item.status!=='diputar' || store.control.song.currentId===item.id)
    store.control.song.currentId=null;
  store.control.song.paused=false; store.control.song.muted=false; store.control.song.preparedForId=null;
  saveStore(store); return item&&item.status===status?item:null;
}
// v116 Lagu terakhir yang selesai/dilewati/dihentikan, untuk
// riwayat singkat di Kontrol Live Lagu tanpa membuka Pendukung.
// Sumber utama tumpukan history (tombol Kembali); data lama yang
// belum punya history diambil dari lagu selesai paling akhir.
function laguTerakhir(store){
  ensureState(store);
  const currentId=store.control.song.currentId;
  for(let i=store.control.song.history.length-1;i>=0;i--){
    const item=songQueue(store).find(q=>q.id===store.control.song.history[i]);
    if(item && item.id!==currentId
        && ['selesai','dilewati','dihentikan'].includes(item.status)
        && !giftBelumDisetujui(store,item)) return item;
  }
  return songQueue(store)
    .filter(q=>q.id!==currentId&&!giftBelumDisetujui(store,q) && ['selesai','dilewati','dihentikan'].includes(q.status))
    .sort((a,b)=>(b.finishedAt||b.createdAt||0)-(a.finishedAt||a.createdAt||0))[0]||null;
}
function laguDiputar(store){
  ensureState(store);
  return songQueue(store).find(q=>q.id===store.control.song.currentId && q.status==='diputar' && !giftBelumDisetujui(store,q))||null;
}
function skipWaitingSong(store,id,now=Date.now()){
  ensureState(store);
  const item=songQueue(store).find(q=>q.id===id&&q.status==='menunggu'
    &&!giftBelumDisetujui(store,q));
  if(!item) return {ok:false,reason:'Lagu menunggu tidak ditemukan.'};
  item.status='dilewati'; item.finishedAt=now; item.pausedAt=null;
  if(String(store.control.song.preparedForId)===String(id)){
    store.control.song.muted=false;
    store.control.song.preparedForId=null;
  }
  store.control.song.history=store.control.song.history.filter(id=>id!==item.id);
  store.control.song.history.push(item.id);
  hapusSongNotice(store,item.id);
  saveStore(store); return {ok:true,item};
}
function applySongControl(store,action,now=Date.now()){
  ensureState(store); const c=store.control.song;
  const item=laguDiputar(store);
  // Tombol kosong tidak punya efek samping: tanpa lagu diputar,
  // pause/play/skip/mute/refresh tidak mengubah apa pun dan tidak
  // mengklaim lagu menunggu jadi diputar.
  if(action==='kembali'){
    if(!laguTerakhir(store)){ saveStore(store); return c; }
  }else if(action==='mute'){
    // Mute bisa disiapkan pada lagu menunggu dan hanya berlaku
    // lagu itu; selesai/dilewati mute kembali mati.
    if(!item&&!currentSong(store)){ saveStore(store); return c; }
  }else if(!item){ saveStore(store); return c; }
  if(action==='pause'){ if(!c.paused){ c.paused=true; if(item&&!item.pausedAt) item.pausedAt=now; } }
  else if(action==='play'){
    if(c.paused){ c.paused=false;
      if(item&&item.pausedAt&&item.startedAt) item.startedAt+=now-item.pausedAt;
      if(item&&item.pausedAt&&item.playerWaitUntil&&!item.playerPlayingAt) item.playerWaitUntil+=now-item.pausedAt;
      if(item) item.pausedAt=null; }
  }
  else if(action==='skip') return finishSong(store,'dilewati');
  else if(action==='kembali'){
    // v120 Kembali hanya ke lagu terakhir yang sah selesai/
    // dilewati/dihentikan; riwayat lagu dilaporkan/ditahan/hilang
    // dilewati, bukan dihidupkan lagi.
    let prev=null;
    while(c.history.length){
      const prevId=c.history.pop();
      const cand=songQueue(store).find(q=>q.id===prevId);
      if(cand && cand.id!==c.currentId
          && ['selesai','dilewati','dihentikan'].includes(cand.status)
          && !giftBelumDisetujui(store,cand)){ prev=cand; break; }
    }
    if(!prev) prev=laguTerakhir(store);
    if(prev){
      c.history=c.history.filter(id=>id!==prev.id);
      const current=songQueue(store).find(q=>q.id===c.currentId);
      if(current && current.id!==prev.id && current.status==='diputar'){
        const menunggu=songQueue(store).filter(q=>q.status==='menunggu'&&q.id!==current.id);
        current.status='menunggu'; current.startedAt=null; current.pausedAt=null;
        current.createdAt=menunggu.length
          ? Math.min(...menunggu.map(q=>q.createdAt))-1 : now;
      }
      prev.status='diputar'; prev.startedAt=now; prev.pausedAt=null; prev.finishedAt=null; prev.playerWaitUntil=parseMediaLink(prev.mediaLink)?.kind==='tiktok-pendek'?null:now+10000; prev.playerPlayingAt=null; prev.elapsedBeforeWaitSeconds=0; c.currentId=prev.id; c.paused=false; c.muted=false; c.preparedForId=null;
    }
  }
  else if(action==='mute'){
    const target=item||currentSong(store);
    if(target&&c.preparedForId!==target.id){
      c.preparedForId=target.id; c.muted=false;
    }
    c.muted=!c.muted;
  }
  else if(action==='refresh'){ c.refreshNonce++;
    // Audio mulai dari awal, timer ikut dari awal.
    if(item){ item.startedAt=now; item.playerWaitUntil=parseMediaLink(item.mediaLink)?.kind==='tiktok-pendek'?null:now+10000; item.elapsedBeforeWaitSeconds=0;
      item.playerPlayingAt=null;
      item.pausedAt=(c.paused||songPausedByVideo(store))?now:null; } }
  perbaruiJedaLagu(store,now);
  saveStore(store); return c;
}
// Lagu berhenti sementara saat video diputar, lalu lanjut dari sisa durasinya.
function songPausedByVideo(store){
  ensureState(store);
  return mainQueue(store).some(q=>q.id===store.control.currentId && q.tab==='video' && q.status==='diputar');
}
// v120 Lagu berhenti sementara karena video: pausedAt dicatat
// supaya timer sisa/bar ikut berhenti (dulu timer tetap jalan
// sampai 0:00 walau lagu berhenti), lalu startedAt digeser saat
// lanjut supaya sisa waktu persis sama seperti sebelum berhenti.
function perbaruiJedaLagu(store,now=Date.now()){
  ensureState(store);
  const item=laguDiputar(store);
  if(!item||!item.startedAt) return false;
  const jeda=store.control.song.paused||songPausedByVideo(store);
  let berubah=false;
  if(jeda&&!item.pausedAt){ item.pausedAt=now; berubah=true; }
  else if(!jeda&&item.pausedAt){
    item.startedAt+=now-item.pausedAt; if(item.playerWaitUntil&&!item.playerPlayingAt) item.playerWaitUntil+=now-item.pausedAt; item.pausedAt=null; berubah=true;
  }
  if(berubah) saveStore(store);
  return berubah;
}
function songTitle(item,language){
  if(namaBisaDibacakan(item.title)||adaEmoji(item.title))
    return String(item.title).trim();
  const en=language==='en';
  const media=parseMediaLink(item.mediaLink);
  if(media) return media.kind==='youtube'?(en?'Song from a YouTube link':'Lagu dari link YouTube'):media.kind==='tiktok-pendek'?(en?'Song from a TikTok short link':'Lagu dari link TikTok pendek'):(en?'Song from a TikTok link':'Lagu dari link TikTok');
  return en?'Song from a viewer link':'Lagu dari link penonton';
}
// Alert lagu menampilkan judul bersama nama penyanyi bila datanya ada;
// tanpa data penyanyi, judul saja supaya tidak mengarang nama.
function songArtist(item,language){
  const title=songTitle(item,language).trim();
  const artist=String(item.artist||'').trim();
  return (namaBisaDibacakan(artist)||adaEmoji(artist))
    && !title.toLowerCase().includes(artist.toLowerCase()) ? artist : '';
}
function songTitleArtist(item,language){
  const title=songTitle(item,language).trim();
  const artist=songArtist(item,language);
  return artist ? `${title} - ${artist}` : title;
}
function currentGift(store){
  const byId=mainQueue(store).find(q=>q.id===store.control.currentId && q.status==='diputar' && !giftBelumDisetujui(store,q));
  if(byId) return byId;
  if(store.control.queuePaused) return null;
  return mainQueue(store).find(q=>q.status==='menunggu' && !giftBelumDisetujui(store,q))||null;
}
function claimCurrent(store,now=Date.now()){
  const item=currentGift(store);
  if(item && item.status!=='diputar'){
    const resume=Math.max(0,Number(item.resumeSeconds)||0);
    item.status='diputar'; item.startedAt=now-resume*1000; item.pausedAt=null;
    // v161 TTS Sebelum video menahan video; Sesudah video
    // video mulai dulu, pesan dibacakan sesudah durasinya.
    item.videoStartedAt=item.tab==='video'
      &&!(ttsSebelumVideoGift(store,item)
        &&ttsEligible(store,item)&&item.message)
      ?now-resume*1000:null;
    item.playerWaitUntil=item.videoStartedAt&&parseMediaLink(item.mediaLink)?.kind!=='tiktok-pendek'?now+10000:null;
    item.elapsedBeforeWaitSeconds=resume;
    item.playerPlayingAt=null; item.videoEndedEarlyAt=null;
    store.control.currentId=item.id; saveStore(store);
  }
  return item;
}
function giftDiputar(store){
  ensureState(store);
  return mainQueue(store).find(q=>q.id===store.control.currentId && q.status==='diputar' && !giftBelumDisetujui(store,q))||null;
}
// v124 Video terakhir yang selesai/dilewati/dihentikan, untuk
// baris Video terakhir + tombol Putar ulang di Kontrol Live,
// sama polanya dengan Lagu terakhir v116. Sumber utama tumpukan
// videoHistory; data lama yang belum punya riwayat diambil dari
// video selesai paling akhir. Video ditahan/belum disetujui,
// dilaporkan, atau yang sedang diputar tidak pernah jadi video
// terakhir, jadi tombolnya tidak menghidupkan gift yang belum
// diperiksa uangnya.
function videoTerakhir(store){
  ensureState(store);
  const sah=q=>q && q.tab==='video' && q.id!==store.control.currentId
    && ['selesai','dilewati','dihentikan'].includes(q.status)
    && !giftBelumDisetujui(store,q);
  for(let i=store.control.videoHistory.length-1;i>=0;i--){
    const item=mainQueue(store).find(q=>q.id===store.control.videoHistory[i]);
    if(sah(item)) return item;
  }
  return mainQueue(store).filter(sah)
    .sort((a,b)=>(b.finishedAt||b.createdAt||0)-(a.finishedAt||a.createdAt||0))[0]||null;
}
// v126 Pesan terakhir dan Video terakhir tidak tampil dua-duanya
// barengan (user 2026-12-28): satu baris saja, yaitu yang paling
// baru selesai. Video yang baru selesai juga mengisi pesan
// terakhir, jadi untuk gift yang sama baris Video terakhir yang
// tampil, bukan dua baris untuk satu gift.
function terakhirKontrol(store,currentId=null){
  ensureState(store);
  const pesan=store.queue.find(q=>q.id===store.control.lastMessageId
    && q.message && q.id!==currentId && q.id!==store.control.currentId
    && ['selesai','dilewati','dihentikan'].includes(q.status)
    && !giftBelumDisetujui(store,q))||null;
  const video=videoTerakhir(store);
  if(pesan && (!video || (pesan.id!==video.id
      && (pesan.finishedAt||pesan.createdAt||0)>(video.finishedAt||video.createdAt||0))))
    return {jenis:'pesan',item:pesan};
  if(video) return {jenis:'video',item:video};
  return pesan?{jenis:'pesan',item:pesan}:null;
}
function finishCurrent(store, status='selesai', now=Date.now()){
  ensureState(store);
  const item=mainQueue(store).find(q=>q.id===store.control.currentId);
  // Hanya gift yang benar-benar diputar yang diselesaikan, sama
  // seperti lagu v120: timer lama tidak menyelesaikan gift
  // menunggu/ditahan yang belum tampil di overlay.
  if(item && item.status==='diputar'){ item.status=status; item.finishedAt=now;
    item.pausedAt=null;
    // Pesan terakhir disimpan supaya bisa dibaca ulang (suara TTS)
    // sesudah lewat, bila streamer kelewat mendengarnya.
    if(item.message) store.control.lastMessageId=item.id;
    // v124 Video terakhir dicatat supaya bisa diputar ulang.
    if(item.tab==='video' && store.control.videoHistory.at(-1)!==item.id)
      store.control.videoHistory.push(item.id); }
  store.control.currentId=null; store.control.paused=false; store.control.blur=false; store.control.muted=false;
  store.control.preparedForId=null;
  saveStore(store); return item&&item.status===status?item:null;
}
function approveHeld(store,id,now=Date.now()){
  ensureState(store);
  const sebelumSetujui=structuredClone(store);
  const item=store.queue.find(q=>String(q.id)===String(id) && q.status==='ditahan');
  if(!item) return {ok:false,reason:'Gift besar tidak ditemukan atau sudah diproses.'};
  item.status='menunggu'; item.approved=true; item.approvedAt=now;
  // v174 Urutan antrean mulai dari persetujuan, bukan waktu
  // gift besar pertama masuk dan ditahan.
  item.queueOrderAt=now;
  if(String(store.control.preparedForId)===String(id)){store.control.muted=false;store.control.blur=false;store.control.preparedForId=null;}
  if(String(store.control.song.preparedForId)===String(id)){store.control.song.muted=false;store.control.song.preparedForId=null;}
  // Baru sekarang Milestone/Subathon bertambah, sesudah streamer
  // memeriksa uang masuk dan menyetujui.
  applyGiftEffects(store,item,now);
  if(!saveStore(store)){
    pulihkanStoreDariSnapshot(store,sebelumSetujui);
    return {ok:false,simpanLokal:false,
      reason:teksGagalSimpanLokal(
        store.account?.language==='en')};
  }
  return {ok:true,item,simpanLokal:true};
}
function reportHeld(store,id){
  ensureState(store);
  const sebelumLapor=structuredClone(store);
  const item=store.queue.find(q=>String(q.id)===String(id) && q.status==='ditahan');
  if(!item) return {ok:false,reason:'Gift besar tidak ditemukan atau sudah diproses.'};
  item.status='dilaporkan';
  if(String(store.control.preparedForId)===String(id)){store.control.muted=false;store.control.blur=false;store.control.preparedForId=null;}
  if(String(store.control.song.preparedForId)===String(id)){store.control.song.muted=false;store.control.song.preparedForId=null;}
  hapusSongNotice(store,item.id);
  // v254 Yang diblokir email pembayar dari link bayar,
  // bukan email yang mungkin diganti saat redeem.
  const emailLapor=typeof item.payerEmail==='string'
      &&item.payerEmail.trim()
    ?item.payerEmail.trim().toLowerCase()
    :typeof item.email==='string'
      ?item.email.trim().toLowerCase():'';
  if(emailLapor && !store.blockedEmails.includes(emailLapor))
    store.blockedEmails.push(emailLapor);
  if(emailLapor&&item.hideEmail
      &&!store.blockedEmailsHidden.includes(emailLapor))
    store.blockedEmailsHidden.push(emailLapor);
  recordProof(store,null,'dilaporkan');
  // v146 Laporan sesudah Reset tidak mengurangi periode baru:
  // hanya tambahan periode yang sama yang ditarik kembali.
  if(item.milestoneCounted
      &&item.milestonePeriodId===store.milestone.periodId){
    store.milestone.collected=Math.max(0,store.milestone.collected-item.amount);
    store.milestone.giftCount=Math.max(0,(store.milestone.giftCount||0)-1);
    if(String(store.milestone.lastGiftId)===String(item.id)){
      store.milestone.lastGiftAmount=null;
      store.milestone.lastGiftName=null;
      store.milestone.lastGiftId=null;
    }
  }
  item.milestoneCounted=false; item.milestonePeriodId=null;
  item.milestoneCountedPeriodId=null;
  if(item.subathonAddedSeconds
      &&(item.subathonPeriodId===undefined
        ||item.subathonPeriodId===store.subathon.periodId)){
    store.subathon.addedSeconds=Math.max(0,store.subathon.addedSeconds-item.subathonAddedSeconds);
    store.subathon.remainingSeconds=Math.max(0,store.subathon.remainingSeconds-item.subathonAddedSeconds);
    if(store.subathon.remainingSeconds<=0){
      store.subathon.running=false; store.subathon.lastTickAt=null;
    }
  }
  item.subathonAddedSeconds=0; item.subathonPeriodId=null;
  if(!saveStore(store)){
    pulihkanStoreDariSnapshot(store,sebelumLapor);
    return {ok:false,simpanLokal:false,emailDiblokir:false,
      reason:teksGagalSimpanLokal(
        store.account?.language==='en')};
  }
  return {ok:true,item,emailDiblokir:!!emailLapor,
    simpanLokal:true};
}
function applyControl(store, action, now=Date.now()){
  ensureState(store); const c=store.control;
  const item=giftDiputar(store);
  // Tombol kosong tidak punya efek samping: Pause/Stop/Skip/Mute/
  // Blur/Refresh tanpa gift diputar tidak mengubah apa pun, jadi
  // gift berikutnya tidak ikut tertahan tanpa streamer sadar.
  if(action==='pause'){
    if(item && !c.paused){ c.paused=true; if(!item.pausedAt) item.pausedAt=now; }
  }
  else if(action==='play'){
    // v146 Play hanya melanjutkan gift yang dijeda. Menyalakan
    // antrean yang dijeda tetap lewat toggle Antrean berjalan,
    // supaya satu tombol tidak punya tiga arti.
    if(item&&c.paused){
      c.paused=false;
      if(item.pausedAt&&item.startedAt) item.startedAt+=now-item.pausedAt;
      if(item.pausedAt&&item.videoStartedAt)
        item.videoStartedAt+=now-item.pausedAt;
      if(item.pausedAt&&item.playerWaitUntil&&!item.playerPlayingAt)
        item.playerWaitUntil+=now-item.pausedAt;
      item.pausedAt=null;
    }
  }
  else if(action==='skip'){ c.ttsReplayId=null; if(item) return finishCurrent(store,'dilewati'); }
  else if(action==='stop'){ c.ttsReplayId=null; if(item){ finishCurrent(store,'dihentikan'); c.queuePaused=true; c.queuePauseReason='stop'; } }
  else if(action==='mute'||action==='blur'){
    // v174 Mute dan Blur bisa disiapkan pada gift video
    // berikutnya sebelum frame pertama tampil, termasuk
    // saat antrean dijeda. Persiapan terikat ID gift itu.
    const target=item&&item.tab==='video'?item
      :mainQueue(store).find(q=>q.tab==='video'
        &&q.status==='menunggu'&&!giftBelumDisetujui(store,q));
    if(target){
      if(c.preparedForId!==target.id){
        c.preparedForId=target.id; c.muted=false; c.blur=false;
      }
      if(action==='mute') c.muted=!c.muted;
      else c.blur=!c.blur;
    }
  }
  else if(action==='refresh'){ if(item&&item.tab==='video'){ c.refreshNonce++;
    // v193 Refresh di fase TTS sebelum/sesudah video mulai
    // lagi dari fase yang benar, tidak membunuh gift dan
    // tidak memotong bacaan. Suara alert tidak diulang.
    const sebelum=ttsEligible(store,item)&&ttsSebelumVideoGift(store,item)
      &&item.message;
    const sesudah=ttsEligible(store,item)&&!ttsSebelumVideoGift(store,item)
      &&item.message;
    if(sebelum||sesudah){
      item.ttsStartedAt=null; item.ttsFinishedAt=null;
    }
    c.ttsReplayId=null; c.ttsReplayNonce=(c.ttsReplayNonce||0)+1;
    item.startedAt=now; item.videoEndedEarlyAt=null;
    item.videoStartedAt=sebelum&&!item.ttsFinishedAt?null:now;
    item.playerWaitUntil=item.videoStartedAt&&parseMediaLink(item.mediaLink)?.kind!=='tiktok-pendek'?now+10000:null;
    item.elapsedBeforeWaitSeconds=0;
    item.playerPlayingAt=null;
    item.pausedAt=c.paused?now:null; } }
  else if(action==='jeda-antrean'){ c.queuePaused=!c.queuePaused; c.queuePauseReason=c.queuePaused?'manual':null; }
  // v100 Tombol pesan dibedakan dari tombol video (user
  // 2026-12-28): pesan tampil memakai Pause/Lanjut pesan
  // + Ulangi + Skip, tanpa Stop (v101: Stop pesan dobel
  // dengan Skip) dan tanpa Mute/Blur/Refresh video. Stop
  // tetap hanya untuk video (v102: labelnya Pause saja). Pause
  // menahan pesan di overlay (timer + TTS berhenti) supaya
  // streamer bisa membaca dengan santai sampai dilanjutkan.
  else if(action==='pause-pesan'){
    if(item && item.tab==='teks' && !c.paused){ c.paused=true; if(!item.pausedAt) item.pausedAt=now; }
  }
  else if(action==='lanjut-pesan'){
    if(item && item.tab==='teks' && c.paused){ c.paused=false;
      if(item.pausedAt!=null&&item.startedAt!=null){
        item.startedAt+=now-item.pausedAt;
        // v231 Jeda di tengah TTS dibekukan: waktu Pause
        // tidak memakan durasi tampil pesan.
        if(item.ttsStartedAt!=null&&!item.ttsFinishedAt)
          item.ttsPausedMs=(Number(item.ttsPausedMs)||0)
            +Math.max(0,now-item.pausedAt);
      }
      item.pausedAt=null; }
  }
  // Ulangi: overlay membacakan lagi pesan yang sedang
  // tampil (pesan maupun pesan pada video). Hanya bila TTS
  // memang berhak untuk gift itu, jadi batas minimal TTS dan
  // toggle Suara pesan tetap dihormati.
  else if(action==='baca-ulang'){
    const faseTts=item&&item.ttsStartedAt&&!item.ttsFinishedAt;
    if(item && item.message && ttsEligible(store,item)&&!faseTts){
      c.ttsReplayId=item.id; c.ttsReplayNonce=(c.ttsReplayNonce||0)+1; }
  }
  else if(action==='baca-ulang-terakhir'){
    const terakhir=store.queue.find(q=>q.id===c.lastMessageId && (!item||q.id!==item.id));
    if(!item&&!store.overlayTest&&terakhir && terakhir.message && ttsEligible(store,terakhir)){
      c.ttsReplayId=terakhir.id; c.ttsReplayNonce=(c.ttsReplayNonce||0)+1; }
  }
  // v124 Putar ulang: video terakhir diputar lagi sekarang dari
  // awal, sama seperti Kembali pada lagu. Gift yang sedang
  // diputar tidak hilang: ia kembali menunggu di depan antrean
  // berikutnya dan diputar sesudah video ulangan selesai.
  // Riwayat yang tidak sah (ditahan/dilaporkan/hilang) dilewati,
  // bukan dihidupkan lagi. Sesudah diputar ulang, Video terakhir
  // mundur ke video sebelumnya. Tanpa video terakhir, tombol
  // ini tidak punya efek samping.
  else if(action==='putar-ulang-video-terakhir'){
    let prev=null;
    while(c.videoHistory.length){
      const prevId=c.videoHistory.pop();
      const cand=mainQueue(store).find(q=>q.id===prevId);
      if(cand && cand.tab==='video' && cand.id!==c.currentId
          && ['selesai','dilewati','dihentikan'].includes(cand.status)
          && !giftBelumDisetujui(store,cand)){ prev=cand; break; }
    }
    if(!prev) prev=videoTerakhir(store);
    if(prev){
      if(item && item.id!==prev.id){
        const menunggu=mainQueue(store).filter(q=>q.status==='menunggu'&&q.id!==item.id);
        const posisi=item.tab==='video'?(item.ttsStartedAt&&!ttsSebelumVideoGift(store,item)?(item.durationSeconds||0):posisiMediaDetik(item,now)):0;
        item.status='menunggu'; item.startedAt=null; item.pausedAt=null; item.finishedAt=null;
        item.resumeSeconds=posisi;
        // Gift yang tergeser di fase TTS belum selesai
        // dibacakan; baca dari awal saat gilirannya kembali.
        if(item.ttsStartedAt!=null&&!item.ttsFinishedAt){
          item.ttsStartedAt=null; item.ttsFinishedAt=null;
        }
        item.videoStartedAt=null;
        item.queueOrderAt=menunggu.length
          ? Math.min(...menunggu.map(q=>urutanAntrean(q)))-1 : now;
      }
      prev.ttsStartedAt=null; prev.ttsFinishedAt=null;
      prev.videoEndedEarlyAt=null; prev.playerPlayingAt=null;
      prev.playerWaitUntil=prev.videoStartedAt&&parseMediaLink(prev.mediaLink)?.kind!=='tiktok-pendek'?now+10000:null; prev.elapsedBeforeWaitSeconds=0;
      prev.resumeSeconds=0;
      prev.queueOrderAt=now;
      if(c.queuePaused){
        // Antrean dijeda tetap dijeda. Video ulangan
        // menunggu paling depan sampai streamer menjalankan.
        const menunggu=mainQueue(store).filter(q=>q.status==='menunggu'&&q.id!==prev.id);
        prev.status='menunggu'; prev.startedAt=null;
        prev.videoStartedAt=null; prev.pausedAt=null; prev.finishedAt=null;
        prev.queueOrderAt=menunggu.length
          ?Math.min(...menunggu.map(q=>urutanAntrean(q)))-1:now;
        c.currentId=null;
      }else{
        prev.status='diputar'; prev.startedAt=now;
        prev.videoStartedAt=ttsEligible(store,prev)
          &&ttsSebelumVideoGift(store,prev)&&prev.message?null:now;
        prev.pausedAt=null; prev.finishedAt=null;
        c.currentId=prev.id;
      }
      prev.playerWaitUntil=prev.videoStartedAt&&parseMediaLink(prev.mediaLink)?.kind!=='tiktok-pendek'?now+10000:null; prev.elapsedBeforeWaitSeconds=0;
      c.paused=false; c.blur=false; c.muted=false;
      c.preparedForId=prev.id;
      c.refreshNonce++;
    }
  }
  saveStore(store); return c;
}
// v230 Teks: tanpa TTS tampil selama durasi pilihan
// streamer (10-60 detik); dengan TTS minimal durasi itu,
// dan bila TTS lebih lama tetap sampai TTS selesai +2 detik.
function textDisplayMs(ttsMs,textDurationSeconds){
  const dasar=normalkanDurasiPesan(textDurationSeconds)*1000;
  return ttsMs==null?dasar:Math.max(dasar,ttsMs+2000);
}
// v234 Sisa tampil pesan satu sumber: reload overlay di
// detik ke-59 dari 60 hanya menampilkan sisa 1 detik,
// overlay ditutup lama lalu dibuka lagi selesai segera,
// Pause membekukan sisa, TTS pendek tetap ikut durasi
// settingan dan TTS panjang sampai selesai +2 detik.
// Bacaan tidak diulang saat reload.
function sisaTampilPesanMs(item,store,now=Date.now(),
    bacaan=null,setSuara=null){
  const durasi=durasiPesanGift(item,store?.settings);
  let total;
  if(item?.ttsStartedAt&&item?.ttsFinishedAt){
    const aktif=Math.max(0,item.ttsFinishedAt-item.ttsStartedAt
      -(Number(item.ttsPausedMs)||0));
    total=textDisplayMs(aktif,durasi);
  }else if(item?.ttsStartedAt&&bacaan){
    total=textDisplayMs(perkiraanTtsMs(bacaan,
      setSuara?.ttsRate),durasi);
  }else total=textDisplayMs(null,durasi);
  if(!item?.startedAt) return total;
  const berlalu=Math.max(0,(item.pausedAt||now)-item.startedAt);
  return Math.max(0,total-berlalu);
}
function ttsEligible(store,item){ return typeof item?.ttsEligible==='boolean'?item.ttsEligible:!!(store.settings.ttsOn && item.amount>=store.settings.minTts); }
function parseWaktuMulaiMedia(value){
  const raw=String(value||'').trim().toLowerCase();
  if(!raw) return 0;
  if(/^\d+$/.test(raw)) return Math.min(86400,Number(raw));
  const kolon=raw.match(/^(\d+):([0-5]\d)(?::([0-5]\d))?$/);
  if(kolon) return Math.min(86400,kolon[3]!==undefined
    ?Number(kolon[1])*3600+Number(kolon[2])*60+Number(kolon[3])
    :Number(kolon[1])*60+Number(kolon[2]));
  const cocok=raw.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if(!cocok||(!cocok[1]&&!cocok[2]&&!cocok[3])) return 0;
  return Math.min(86400,Number(cocok[1]||0)*3600+Number(cocok[2]||0)*60
    +Number(cocok[3]||0));
}
function parseMediaLink(link){
  // v146 Link diperiksa dari host aslinya, bukan teks "youtube"
  // di mana saja. v174 ID YouTube tepat 11 karakter, titik
  // mulai t/start dihormati, bentuk TikTok m/v dan t/... sah,
  // foto TikTok ditolak. Link pendek TikTok tetap menunggu
  // redirect server untuk embed otomatis.
  let url;
  try{ url=new URL(String(link||'').trim()); }catch(e){ return null; }
  if(!['http:','https:'].includes(url.protocol)) return null;
  const host=url.hostname.toLowerCase().replace(/^www\./,'');
  const path=url.pathname;
  const startSeconds=parseWaktuMulaiMedia(
    url.searchParams.get('t')||url.searchParams.get('start')
    ||url.searchParams.get('time_continue')
    ||(url.hash.match(/[#&]t=([^&]+)/)||[])[1]);
  if(host==='youtu.be'){
    const id=path.split('/').filter(Boolean)[0]||'';
    return /^[A-Za-z0-9_-]{11}$/.test(id)
      ?{kind:'youtube',id,startSeconds}:null;
  }
  if(['youtube.com','m.youtube.com','music.youtube.com',
      'youtube-nocookie.com','www.youtube-nocookie.com'].includes(host)){
    const id=path==='/watch'?url.searchParams.get('v')||''
      :(path.match(/^\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]+)/)||[])[1]||'';
    return /^[A-Za-z0-9_-]{11}$/.test(id)
      ?{kind:'youtube',id,startSeconds}:null;
  }
  if(['tiktok.com','m.tiktok.com'].includes(host)){
    if(/\/photo\//.test(path)) return null;
    const pendek=(path.match(/^\/t\/([A-Za-z0-9_-]+)/)||[])[1];
    if(pendek) return {kind:'tiktok-pendek',id:null,startSeconds};
    const id=(path.match(/^\/(?:@[^/]+\/video|video|embed\/v2|player\/v1|v)\/([1-9]\d{0,24})(?:\.html)?\/?$/)||[])[1];
    return id?{kind:'tiktok',id,startSeconds}:null;
  }
  if(['vt.tiktok.com','vm.tiktok.com'].includes(host)
      &&path.split('/').filter(Boolean).length)
    return {kind:'tiktok-pendek',id:null,startSeconds};
  return null;
}
function mediaPlatformLabel(link){
  const media=parseMediaLink(link);
  if(!media) return 'Link media';
  return media.kind==='youtube'?'YouTube'
    :media.kind==='tiktok-pendek'?'TikTok (link pendek)':'TikTok';
}
function volumeMediaGift(item,opts={}){
  const mentah=opts.volume??item?.videoSettings?.videoVolume
    ??DEFAULTS.videoVolume;
  const volume=Number(mentah);
  return Number.isFinite(volume)
    ?Math.min(100,Math.max(0,Math.round(volume)))
    :DEFAULTS.videoVolume;
}
function mediaEmbedHtml(item, muted, frameClass='main-frame', opts={}){
  const media=parseMediaLink(item.mediaLink);
  if(!media||!media.id) return `<div class="video media-fallback" aria-label="Video TikTok">▶</div>`;
  const volume=volumeMediaGift(item,opts);
  const senyap=!!muted||volume===0;
  const mulai=Math.max(0,Math.floor((media.startSeconds||0)
    +(opts.startSeconds||0)));
  const autoplay=opts.autoplay===false?0:1;
  const origin=typeof location!=='undefined'
    ?`&origin=${encodeURIComponent(location.origin)}`:'';
  const src=media.kind==='youtube'
    ? `https://www.youtube.com/embed/${media.id}?autoplay=${autoplay}&mute=${senyap?1:0}&enablejsapi=1&controls=0&playsinline=1&rel=0${origin}${mulai?'&start='+mulai:''}`
    : `https://www.tiktok.com/player/v1/${media.id}?autoplay=${autoplay}&force_muted=${senyap?1:0}&controls=0&progress_bar=0&play_button=0&volume_control=0&fullscreen_button=0&timestamp=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=0`;
  const role=opts.role||(frameClass==='song-frame'?'overlay-song':'overlay-main');
  // v206 Contoh video tersembunyi tidak memuat iframe
  // YouTube sampai panel contohnya benar-benar tampil.
  const sumber=opts.lazy?`data-src="${src}" loading="lazy"`:`src="${src}"`;
  const iframe=`<iframe class="${frameClass}" title="${esc(opts.title||'Media gift penonton')}" ${sumber} data-media-kind="${media.kind}" data-media-id="${esc(media.id)}" data-player-role="${esc(role)}" data-item-id="${esc(item.id||'')}" data-refresh-nonce="${esc(opts.refreshNonce??'')}" data-volume="${volume}" data-start-seconds="${mulai}" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
  return opts.bare?iframe:`<div class="media-frame">${iframe}</div>`;
}
// Lagu link saja: suara diputar, gambar disembunyikan, kartu
// lagu yang tampil. YouTube dan TikTok sama-sama ada suaranya dan
// sama-sama menerima perintah pause/mute dari Kontrol Live.
function songAudioHtml(store,item,now=Date.now()){
  const media=parseMediaLink(item.mediaLink);
  if(!media||!media.id) return '';
  const paused=store.control.song.paused || songPausedByVideo(store);
  const lewat=Math.max(0,durasiMediaGift(item)-sisaDetik(item,true,now));
  return mediaEmbedHtml(item,store.control.song.muted,'song-frame',
    {bare:true,autoplay:!paused,startSeconds:lewat,role:'overlay-song',refreshNonce:store.control.song.refreshNonce,
      title:'Suara lagu'});
}
function seedContoh(store){
  ensureState(store);
  // v146 Contoh hanya diisi sekali pada store contoh terpisah.
  // Render ulang tidak mengembalikan tombol lagu/Subathon yang
  // baru dipencet streamer ke keadaan awal.
  if(store.queue.some(q=>q.id==='contoh-teks')
      &&store.control.currentId) return store;
  const contoh=[
    {id:'contoh-video-terakhir',tab:'video',amount:15000,name:'Sari',message:'Bang, video kucing lucu ini wajib ditonton sampai selesai',mediaLink:'https://youtube.com/watch?v=aqz-KE-bpKQ'},
    {id:'contoh-teks',tab:'teks',amount:5000,name:'Budi',message:'Semangat live-nya bang!'},
    {id:'contoh-video',tab:'video',amount:7500,name:'Ani',message:'Bang putar video ini ya, link manualnya juga tolong dibuka',mediaLink:'https://youtube.com/watch?v=aqz-KE-bpKQ',manualLink:'https://youtube.com/watch?v=dQw4w9WgXcQ'},
    {id:'contoh-besar',tab:'video',amount:150000,name:'Budi',email:'budi@contoh.id',message:'Gift besar contoh, periksa uang masuk dulu',title:'Video contoh gift besar',mediaLink:'https://youtube.com/watch?v=aqz-KE-bpKQ'},
    {id:'contoh-lagu-0',tab:'lagu',amount:8000,name:'Rian',message:'Lagu pembuka bang',title:'Lagu terakhir contoh',artist:'Nama penyanyi',mediaLink:'https://youtube.com/watch?v=aqz-KE-bpKQ'},
    {id:'contoh-lagu-1',tab:'lagu',amount:12000,name:'Ani',message:'Lagu favoritku bang',title:'Lagu contoh dari Ani',artist:'Nama penyanyi',mediaLink:'https://youtube.com/watch?v=aqz-KE-bpKQ'},
    {id:'contoh-lagu-2',tab:'lagu',amount:10000,name:'Rudi',message:'Putar sesudah ini',title:'Lagu berikutnya dari Rudi',artist:'Nama penyanyi',mediaLink:'https://youtube.com/watch?v=aqz-KE-bpKQ'},
    {id:'contoh-lagu-3',tab:'lagu',amount:5000,name:'Sari',message:'Semangat',title:'Lagu dari Sari',artist:'Nama penyanyi',mediaLink:'https://youtube.com/watch?v=aqz-KE-bpKQ'},
    {id:'contoh-lagu-4',tab:'lagu',amount:20000,name:'Dedi',message:'Request lagu',title:'Lagu dari Dedi',artist:'Nama penyanyi',mediaLink:'https://youtube.com/watch?v=aqz-KE-bpKQ'},
    {id:'contoh-lagu-5',tab:'lagu',amount:30000,name:'Maya',message:'Lagu penutup',title:'Lagu dari Maya',artist:'Nama penyanyi',mediaLink:'https://youtube.com/watch?v=aqz-KE-bpKQ'}
  ];
  const pesanContohLama=store.queue.find(q=>q.id==='contoh-teks');
  const pesanContohJalan=store.control.currentId==='contoh-teks'
    && pesanContohLama?.status==='diputar';
  contoh.forEach((data,i)=>{
    const old=store.queue.find(q=>q.id===data.id);
    const fields={...data,queue:data.tab==='lagu'?'lagu':'utama',total:data.amount,email:data.email||(data.name.toLowerCase()+'@contoh.id'),createdAt:Date.now()-600000+i*30000,heldLimit:data.amount>DEFAULTS.autoplayLimit?DEFAULTS.autoplayLimit:null,heldAt:data.amount>DEFAULTS.autoplayLimit?Date.now()-180000:null,
      startedAt:data.id==='contoh-lagu-1'?Date.now()-36000
        :data.id==='contoh-teks'?(pesanContohJalan?old.startedAt:Date.now()-3000):null,
      pausedAt:data.id==='contoh-teks'&&pesanContohJalan?old.pausedAt:null,
      durationSeconds:data.tab==='teks'?null:durasiMedia(data.amount,DEFAULTS),
      finishedAt:(data.id==='contoh-lagu-0'||data.id==='contoh-video-terakhir')?Date.now()-60000:null,
      status:(data.id==='contoh-lagu-0'||data.id==='contoh-video-terakhir')?'selesai'
        :(data.id==='contoh-lagu-1'||data.id==='contoh-teks')?'diputar'
        :data.amount>DEFAULTS.autoplayLimit?'ditahan':'menunggu',
      // v251 Gift contoh terhitung periode contoh ini
      // (kecuali gift besar ditahan): Gift terbaru contoh
      // Kontrol konsisten dengan terkumpul contohnya,
      // tidak dikosongkan rekonsiliasi.
      milestoneCounted:data.amount<=DEFAULTS.autoplayLimit,
      milestonePeriodId:data.amount<=DEFAULTS.autoplayLimit?1:null,
      milestoneEntryPeriodId:1,milestoneLewat:false,
      approved:data.amount<=DEFAULTS.autoplayLimit,
      approvedAt:data.id==='contoh-lagu-5'
        ?Date.now()-30000:null};
    if(old) Object.assign(old,fields); else store.queue.push(fields);
  });
  store.settings={...store.settings,autoplayLimit:DEFAULTS.autoplayLimit,ttsOn:true,minTts:DEFAULTS.minTts,videoOn:true,songOn:true,milestoneOn:true,songStay:true,songListOn:true,songListMax:4,textManualLinkOn:true,videoManualLinkOn:true,songManualLinkOn:true};
  store.milestone={title:'Target live malam ini',target:500000,collected:325000,giftCount:18,lastGiftAmount:30000,lastGiftName:'Maya',lastGiftId:'contoh-lagu-5',periodId:1,periodStartedAt:Date.now()-86400000};
  store.subathon={enabled:true,running:true,started:true,startSeconds:3600,remainingSeconds:5050,addedSeconds:1450,
    ruleAmount:DEFAULTS.subathonRuleAmount,ruleMinutes:DEFAULTS.subathonRuleMinutes,
    maxAddedMinutes:0,periodId:1,periodStartedAt:Date.now()-3600000,lastTickAt:Date.now()};
  store.songNotice={itemId:'contoh-lagu-1',requestedAt:Date.now(),shownAt:null,expiresAt:null,remainingMs:SONG_NOTICE_MS};
  store.songNoticeQueue=[];
  store.control={currentId:'contoh-teks',
    paused:pesanContohJalan?!!store.control.paused:false,muted:false,blur:false,queuePaused:false,
    refreshNonce:store.control.refreshNonce||0,
    ttsReplayNonce:store.control.ttsReplayNonce||0,ttsReplayId:null,lastMessageId:null,
    videoHistory:['contoh-video-terakhir'],
    song:{currentId:'contoh-lagu-1',paused:false,muted:false,refreshNonce:store.control.song.refreshNonce||0,history:['contoh-lagu-0']}};
  return store;
}
// Kepala alert: nama pengirim dulu, baru nominal
// ("Budi mengirim Rp10.000"), sama di contoh dan asli.
function alertHeadHtml(name,amount,language='id'){
  return `<div class="alert-head"><span><span class="alert-nama">${esc(name)}</span> ${language==='en'?'sent':'mengirim'}</span><span class="alert-amount">${rp(amount)}</span></div>`;
}
// v189 Link khusus tampil di overlay gift Video dan Lagu
// seperti Pesan: di bawah nama+nominal, di atas pesan.
// Pesan memakai kolom link video/lagu (mediaLink), Video
// dan Lagu memakai kolom Link manual (manualLink). Hanya
// link http/https aman yang tampil, sebagai teks saja.
function overlayManualLinkHtml(item){
  // v190 Gift yang link khususnya dimatikan saat dibuat
  // tidak menampilkan link di overlay. Gift lama tanpa
  // snapshot tetap tampil seperti sebelumnya.
  if(item?.manualLinkOnSnapshot===false) return '';
  const link=item?.tab==='teks' ? linkManualAman(item.mediaLink)
    : (item?.tab==='video'||item?.tab==='lagu')
      ? linkManualAman(item.manualLink) : '';
  return link?`<p class="manual-link">${esc(link)}</p>`:'';
}
// Contoh gift besar v79: sementara di overlay saja, nominal di atas
// batas streamer, tidak masuk antrean/Milestone/Subathon asli.
// v81 Hitungan tampil dimulai saat overlay benar-benar
// menampilkannya, bukan saat tombol dipencet.
// v138 Contoh gift besar langsung membuka overlay seperti Tes
// overlay, jadi tidak ada lagi lomba pencet-lalu-buka-sendiri
// dalam 30 detik. Contoh yang sudah terlihat halaman overlay
// (overlaySeenAt) tidak batal saat menunggu gift besar asli
// selesai diperiksa; batas 30 detik hanya untuk contoh yang
// overlaynya tidak pernah dibuka.
const HELD_EXAMPLE_MS=10000;
const HELD_EXAMPLE_WAIT_MS=30000;
function startHeldExample(store,now=Date.now(),amount=null,appearanceDraft=null){
  ensureState(store);
  if(store.overlayTest) return null;
  store.heldExample={amount:Number(amount)>0?Number(amount)
      :store.settings.autoplayLimit+50000,
    name:'Budi',message:'Gift besar contoh',
    requestedAt:now,overlaySeenAt:null,startedAt:null,expiresAt:null,
    appearanceDraft:normalkanDraftTampilan(appearanceDraft,store.settings)};
  store.heldExampleStatus={state:'menunggu',at:now,amount:store.heldExample.amount};
  if(!saveStore(store)){ store.heldExample=null;
    store.heldExampleStatus={state:'gagal-simpan',at:now}; }
  return store.heldExample;
}
// v139 Contoh gift besar bisa dibatalkan streamer saat
// menunggu atau tampil; contoh tidak tiba-tiba tampil
// sesudahnya. Status dibedakan dari batal karena overlay
// tidak pernah dibuka.
function cancelHeldExample(store,now=Date.now()){
  ensureState(store);
  if(!store.heldExample) return false;
  const amount=store.heldExample.amount;
  store.heldExample=null;
  store.heldExampleStatus={state:'batal-manual',at:now,amount};
  return saveStore(store);
}
function heldExampleAktif(store,now=Date.now()){
  ensureState(store);
  const contoh=store.heldExample;
  if(contoh){
    // v228 Contoh yang tertutup gift besar asli/Tes dibekukan
    // sisa tampilnya dan statusnya dijeda, bukan mengaku
    // tampil lalu langsung selesai begitu tertutup dibuka.
    if(contoh.startedAt){
      const tertutup=heldGiftsAsli(store).length
        ||(store.overlayTest&&store.overlayTest.startedAt);
      if(tertutup&&!contoh.pausedAt){
        contoh.pausedAt=now;
        contoh.remainingMs=Math.max(0,(contoh.expiresAt||now)-now);
        store.heldExampleStatus={state:'dijeda',at:now,
          amount:contoh.amount};
        saveStore(store);
      }else if(!tertutup&&contoh.pausedAt){
        const sisa=Math.max(0,Number(contoh.remainingMs)||0);
        contoh.expiresAt=now+sisa;
        contoh.startedAt=contoh.expiresAt-HELD_EXAMPLE_MS;
        delete contoh.pausedAt; delete contoh.remainingMs;
        store.heldExampleStatus={state:'tampil',at:now,
          amount:contoh.amount};
        saveStore(store);
      }
    }
    // Contoh yang belum tampil dalam batas tunggu dibatalkan,
    // jangan tiba-tiba tampil jauh sesudahnya.
    if(!contoh.startedAt && !contoh.overlaySeenAt
        && contoh.requestedAt!==undefined
        && now-contoh.requestedAt>HELD_EXAMPLE_WAIT_MS){
      store.heldExample=null;
      store.heldExampleStatus={state:'batal',at:now,amount:contoh.amount};
      saveStore(store);
    }else if(contoh.expiresAt && contoh.expiresAt<=now
        && !heldGiftsAsli(store).length
        && !(store.overlayTest&&store.overlayTest.startedAt)){
      store.heldExample=null;
      store.heldExampleStatus={state:'selesai',at:now,amount:contoh.amount};
      saveStore(store);
    }
  }
  return store.heldExample;
}
// Overlay memanggil ini saat kartu contoh pertama kali tampil.
function mulaiHeldExample(store,now=Date.now()){
  const contoh=heldExampleAktif(store,now);
  if(contoh && !contoh.overlaySeenAt){
    contoh.overlaySeenAt=now; saveStore(store);
  }
  if(contoh && !contoh.startedAt && contoh.requestedAt!==undefined){
    contoh.startedAt=now; contoh.expiresAt=now+HELD_EXAMPLE_MS;
    store.heldExampleStatus={state:'tampil',at:now,amount:contoh.amount};
    saveStore(store);
  }
  return contoh;
}
// v133 Data contoh rute *-contoh (id contoh-*) bukan gift asli:
// tidak boleh menghalangi Tes overlay/Contoh gift besar tampil
// di overlay asli. Sebelumnya sesudah membuka halaman contoh,
// Tes menunggu gift contoh yang tidak pernah selesai lalu batal,
// dan kartu Contoh gift besar tertutup gift besar contoh lama.
function giftContohSeed(q){ return String(q?.id||'').startsWith('contoh-'); }
function heldGiftsAsli(store){ return heldGifts(store).filter(q=>!giftContohSeed(q)); }
// v134 Suara alert gift besar ditahan: streamer langsung tahu ada
// gift besar menunggu diperiksa uangnya, tidak hanya kartu oranye
// diam di overlay. Suara koin yang sama, ikut toggle + volume
// Suara alert, bunyi SEKALI per gift besar (kunci per gift), tidak
// berulang tiap render ulang/sinkron tab. Gift besar berikutnya
// yang baru ditahan bunyi lagi. Contoh gift besar bunyi saat
// kartunya benar-benar tampil (bukan saat tombol dipencet dan
// bukan saat tertutup gift besar asli); data contoh rute
// *-contoh tidak bunyi. Langkah gift besar Tes overlay bunyi di
// startOverlayTestPlayback seperti langkah pesan/video/lagu.
function kunciSuaraGiftBesar(store,now=Date.now()){
  const asli=heldGiftsAsli(store);
  const kunci=asli.map(q=>'asli:'+q.id);
  const contoh=asli.length?null:heldExampleAktif(store,now);
  if(contoh&&contoh.startedAt)
    kunci.push('contoh:'+(contoh.requestedAt||contoh.startedAt)+':'+contoh.amount);
  return kunci;
}
// v135 Gift besar ditahan ikut gaya tampilan overlay: kartu
// oranye masuk dengan Animasi alert yang sama seperti gift
// pesan/video/lagu (Muncul/Geser/Memudar). Animasi hanya
// sekali per gift besar/contoh, tidak berulang tiap overlay
// digambar ulang saat kartu masih menunggu persetujuan.
// Ganti pilihan animasi memutarnya sekali lagi dengan gaya
// baru, sama seperti contoh alert di Overlay Umum.
// v136 Gift besar ditahan ikut SEMUA settingan tampilan
// overlay seperti gift pesan/video/lagu: Bentuk alert
// (kartu tegas warna aksen / tulisan saja transparan),
// Warna aksen (nama, nominal, garis dan latar kartu),
// Ukuran teks alert, Posisi alert, Animasi alert (v135),
// dan Suara alert + volume (v134). Posisi diikuti di kolom
// kanan; bila gift lain sedang tampil di posisi tengah/
// bawah yang sama, kartu tetap di zona atasnya (CSS) supaya
// tidak menutup gift yang diputar. Berlaku gift besar asli,
// Contoh gift besar, dan langkah gift besar Tes overlay,
// karena semuanya memakai heldHtml yang sama.
const heldAnimKeys=new Set();
function kelasAnimasiGiftBesar(store,kunci){
  const animasi=kelasTampilan(store.settings).animasi;
  const kunciAnim=kunci+':'+animasi;
  if(heldAnimKeys.has(kunciAnim)) return '';
  heldAnimKeys.add(kunciAnim);
  return ' alert-anim-'+animasi;
}
function heldHtml(store,now=Date.now(),contohTes=false){
  const held=heldGifts(store);
  // v247 Langkah gift-besar Tes menggambar dari clone:
  // jangan jalankan heldExampleAktif pada clone, karena
  // ia menyimpan clone (antrean kosong) menimpa store
  // asli dan Tes menjeda dirinya sendiri selamanya.
  const contoh=contohTes?store.heldExample
    :heldGiftsAsli(store).length?null:heldExampleAktif(store,now);
  if(!held.length && !contoh) return '';
  const set=contoh?.appearanceDraft
    ? {...(store.settings||{}),...contoh.appearanceDraft}
    : (store.settings||{});
  const {bentuk,ukuran,posisi,samping}=kelasTampilan(set);
  const kelasSetting=` alert-bentuk-${bentuk} alert-size-${ukuran}`;
  // v107 Pesan gift besar TIDAK tampil di overlay penonton
  // sebelum disetujui: pesan palsu tidak boleh terlihat penonton
  // sebelum streamer memeriksa uang masuk. Overlay hanya
  // menampilkan pengirim dan nominal; pesan tetap terlihat
  // streamer di Kontrol Live dan baru tampil sesudah disetujui.
  if(contoh) return `<div class="held-stack alert-pos-${posisi} ${samping}"><div class="held-card${kelasAnimasiGiftBesar(store,'contoh:'+(contoh.requestedAt||contoh.startedAt)+':'+contoh.amount)}${kelasSetting}" data-held-contoh="1">
    <b><span class="alert-nama">${esc(contoh.name)}</span> ${store.account?.language==='en'?'sent':'mengirim'} <span class="alert-amount">${rp(contoh.amount)}</span></b></div></div>`;
  // v67 Overlay hanya menampilkan satu kartu gift besar (yang
  // paling lama ditahan) supaya tidak dobel bertumpuk dan
  // terpotong; gift besar lain tetap terlihat di Kontrol Live.
  const q=heldGiftsAsli(store)[0]||held[0];
  return `<div class="held-stack alert-pos-${posisi} ${samping}"><div class="held-card${kelasAnimasiGiftBesar(store,'asli:'+q.id)}${kelasSetting}" data-held-id="${esc(q.id)}">
    <b><span class="alert-nama">${esc(q.name)}</span> ${store.account?.language==='en'?'sent':'mengirim'} <span class="alert-amount">${rp(q.amount)}</span></b></div></div>`;
}
// v123 Pemberitahuan Contoh gift besar jujur: menunggu, tampil,
// selesai, atau batal, bukan janji tampil yang diam-diam gagal.
// v235 Overlay pernah terlihat lalu ditutup >30 detik:
// status jujur menunggu overlay dibuka lagi, bukan
// menggantung "akan tampil". Tes/Contoh tidak dibatalkan
// hanya karena menunggu gift/lagu asli (pola v137/v138).
function overlayPernahTerlihatTertutup(seenAt,now){
  if(!seenAt||now-seenAt<=30000) return false;
  // Hanya bila detak overlay browser ini pernah ada lalu
  // basi: overlay OBS browser terpisah tidak diklaim tertutup.
  const terakhir=Math.max(0,...detakOverlayTersimpan(now));
  return terakhir>0&&now-terakhir>OVERLAY_CONNECTED_MS;
}
function teksStatusContohBesar(store,now=Date.now()){
  ensureState(store);
  const status=store.heldExampleStatus;
  if(!status) return '';
  const enS=store.account?.language==='en';
  const nominal=rp(status.amount||store.settings.autoplayLimit+50000);
  const adaGiftAsli=heldGiftsAsli(store).length>0;
  const tesJalan=!!(store.overlayTest&&store.overlayTest.startedAt);
  if(status.state==='gagal-simpan')
    return enS?'Example not started: browser storage full. Free up space, retry.'
       :'Contoh tidak dimulai: penyimpanan browser penuh. Kosongkan ruang, coba lagi.';
  if(['menunggu','dijeda','tampil'].includes(status.state)
      &&overlayPernahTerlihatTertutup(
        store.heldExample?.overlaySeenAt,now))
    return enS?`Example ${nominal} waits for overlay to reopen.`
      :`Contoh ${nominal} menunggu overlay dibuka lagi.`;
  if(status.state==='menunggu'){
    if(adaGiftAsli)
      return enS?`Example ${nominal} waits for the real held gift, then shows 10 seconds.`
        :`Contoh ${nominal} menunggu gift besar asli diperiksa, lalu tampil 10 detik.`;
    if(tesJalan)
      return enS?`Example ${nominal} waits for the test, then shows 10 seconds.`
        :`Contoh gift besar ${nominal} menunggu Tes overlay selesai, lalu tampil 10 detik di overlay.`;
    if(!store.heldExample?.overlaySeenAt)
      return enS?`Example ${nominal} waits for overlay; cancelled after 30 seconds.`
        :`Contoh ${nominal} menunggu overlay; batal sesudah 30 detik.`;
    return enS?`Large gift example ${nominal} will show on the overlay.`
      :`Contoh gift besar ${nominal} akan tampil di overlay.`;
  }
  if(status.state==='dijeda'){
    if(adaGiftAsli)
      return enS?`Example ${nominal} paused behind real held gift. Check it first.`
        :`Contoh ${nominal} dijeda di belakang gift besar asli. Periksa itu dulu.`;
    if(tesJalan)
      return enS?`Example ${nominal} paused during test.`
        :`Contoh ${nominal} dijeda selama Tes.`;
    return enS?`Example ${nominal} paused.`
      :`Contoh ${nominal} dijeda.`;
  }
  if(status.state==='tampil')
    return enS?`Example ${nominal} showing for 10 seconds.`
      :`Contoh ${nominal} tampil 10 detik.`;
  if(status.state==='selesai') return enS?'Example finished.' :'Contoh selesai tampil.';
  if(status.state==='batal-manual') return enS?'Example cancelled.' :'Contoh dibatalkan.';
  if(status.state==='batal')
    return enS?'Example cancelled: overlay not opened in 30 seconds. Press again.'
       :'Contoh dibatalkan: overlay tidak dibuka dalam 30 detik. Tekan lagi.';
  return '';
}
// v138 Status overlay terhubung: halaman overlay asli mengirim
// detak tiap 2 detik ke penyimpanan browser yang sama; Overlay
// Umum membaca detak terakhir. Ini membuktikan overlay yang
// dibuka di browser ini (Buka overlay/Tes/Contoh) benar-benar
// hidup. Overlay di OBS adalah browser terpisah dan belum bisa
// dibaca dari sini sampai link overlay membawa identitas
// streamer di ronde server, jadi teksnya jujur menyebut
// "di browser ini", bukan mengklaim OBS terhubung.
const OVERLAY_HEARTBEAT_PREFIX='cekringan-overlay-detuk:';
const KONTROL_HEARTBEAT_PREFIX='cekringan-kontrol-detuk:';
const OVERLAY_HEARTBEAT_MS=2000;
const OVERLAY_CONNECTED_MS=5000;
function overlayTerhubungDariDetak(detaks,now=Date.now()){
  return (detaks||[]).some(at=>Number(at)>0
    && now-Number(at)<=OVERLAY_CONNECTED_MS);
}
function detakTersimpan(prefix,now=Date.now()){
  try{
    const entri=[];
    for(let i=localStorage.length-1;i>=0;i--){
      const kunci=localStorage.key(i);
      if(!kunci||!kunci.startsWith(prefix)) continue;
      const at=Number(localStorage.getItem(kunci))||0;
      if(!at||at>now+OVERLAY_CONNECTED_MS){
        localStorage.removeItem(kunci); continue;
      }
      entri.push({kunci,at});
    }
    entri.sort((a,b)=>b.at-a.at);
    entri.slice(1).forEach(({kunci,at})=>{
      if(now-at>OVERLAY_CONNECTED_MS) localStorage.removeItem(kunci);
    });
    return entri.filter(({at},i)=>i===0
      ||now-at<=OVERLAY_CONNECTED_MS).map(({at})=>at);
  }catch(e){ return []; }
}
function detakOverlayTersimpan(now=Date.now()){
  return detakTersimpan(OVERLAY_HEARTBEAT_PREFIX,now);
}
function statusOverlayTerhubung(now=Date.now()){
  return overlayTerhubungDariDetak(detakOverlayTersimpan(now),now);
}
function teksStatusDetak(nama,prefix,now=Date.now(),language){
  const enD=(language||loadStore().account?.language)==='en';
  const namaTampil=enD&&nama==='Kontrol Live'?'Live Control':nama;
  const detaks=typeof localStorage!=='undefined'
    ? detakTersimpan(prefix,now) : [];
  if(overlayTerhubungDariDetak(detaks,now))
    return {terhubung:true,teks:enD
      ?`${namaTampil} connected in this browser.`
      :`${nama} terhubung di browser ini.`};
  const terakhir=Math.max(0,...detaks);
  if(!terakhir) return {terhubung:false,teks:enD
    ?`${namaTampil} not connected in this browser yet.`
    :`${nama} belum terhubung di browser ini.`};
  const detik=Math.max(1,Math.round((now-terakhir)/1000));
  const lalu=waktuLaluTeks(detik,enD);
  return {terhubung:false,teks:enD
    ?`${namaTampil} not connected in this browser. Last connected ${lalu}.`
    :`${nama} belum terhubung di browser ini. Terakhir terhubung ${lalu}.`};
}
function teksStatusOverlay(now=Date.now()){
  return teksStatusDetak('Overlay',OVERLAY_HEARTBEAT_PREFIX,now);
}
function teksStatusKontrol(now=Date.now()){
  return teksStatusDetak('Kontrol Live',KONTROL_HEARTBEAT_PREFIX,now);
}
function statusDetakHtml(jenis,status){
  return `<p class="overlay-status ${status.terhubung?'terhubung':'belum'}"
    data-${jenis}-status role="status"><span class="overlay-status-dot"
    aria-hidden="true"></span>${status.teks}</p>`;
}
function statusOverlayHtml(){ return statusDetakHtml('overlay',teksStatusOverlay()); }
function statusKontrolHtml(){ return statusDetakHtml('kontrol',teksStatusKontrol()); }
const detakHalaman={};
function startHeartbeat(jenis,prefix,ruteSah){
  if(typeof document==='undefined') return;
  const route=(location.hash.replace('#/','')||'').split('?')[0];
  if(!ruteSah(route)){ stopHeartbeat(jenis,prefix); return; }
  const keadaan=detakHalaman[jenis]||(detakHalaman[jenis]={});
  if(!keadaan.id) keadaan.id=Date.now().toString(36)
    +Math.random().toString(36).slice(2,8);
  const kirim=()=>{
    const rute=(location.hash.replace('#/','')||'').split('?')[0];
    if(!ruteSah(rute)){ stopHeartbeat(jenis,prefix); return; }
    try{ localStorage.setItem(prefix+keadaan.id,String(Date.now())); }catch(e){}
  };
  kirim();
  if(!keadaan.timer) keadaan.timer=setInterval(kirim,OVERLAY_HEARTBEAT_MS);
}
function stopHeartbeat(jenis,prefix){
  const keadaan=detakHalaman[jenis]; if(!keadaan) return;
  clearInterval(keadaan.timer); keadaan.timer=null;
  if(keadaan.id){
    try{ localStorage.removeItem(prefix+keadaan.id); }catch(e){}
    keadaan.id=null;
  }
}
function startOverlayHeartbeat(){
  const stage=typeof document!=='undefined'
    ? document.querySelector('.overlay-stage') : null;
  if(!stage||stage.classList.contains('contoh-latar')){
    stopOverlayHeartbeat(); return;
  }
  startHeartbeat('overlay',OVERLAY_HEARTBEAT_PREFIX,r=>r==='overlay');
}
function stopOverlayHeartbeat(){ stopHeartbeat('overlay',OVERLAY_HEARTBEAT_PREFIX); }
function startKontrolHeartbeat(){
  startHeartbeat('kontrol',KONTROL_HEARTBEAT_PREFIX,r=>r==='kontrol');
}
function stopKontrolHeartbeat(){ stopHeartbeat('kontrol',KONTROL_HEARTBEAT_PREFIX); }
let timerStatusOverlayPengaturan=null;
function perbaruiStatusOverlayDiPengaturan(){
  if(typeof document==='undefined') return;
  let ada=false;
  for(const [jenis,status] of [['overlay',teksStatusOverlay()],
      ['kontrol',teksStatusKontrol()]]){
    const el=document.querySelector(`[data-${jenis}-status]`);
    if(!el) continue;
    ada=true;
    const kelas='overlay-status '+(status.terhubung?'terhubung':'belum');
    if(el.className!==kelas) el.className=kelas;
    if(el.dataset.teksStatus!==status.teks){
      el.dataset.teksStatus=status.teks;
      el.innerHTML='<span class="overlay-status-dot" aria-hidden="true"></span>'
        +status.teks;
    }
  }
  if(!ada){ clearInterval(timerStatusOverlayPengaturan);
    timerStatusOverlayPengaturan=null; return; }
  const store=loadStore();
  perbaruiTombolTesPengaturan(store);
  perbaruiRingkasanAntreanDiPengaturan(store);
}
function jadwalkanStatusOverlayPengaturan(){
  if(typeof document==='undefined'
      ||!document.querySelector('[data-overlay-status],[data-kontrol-status]')) return;
  perbaruiStatusOverlayDiPengaturan();
  if(!timerStatusOverlayPengaturan)
    timerStatusOverlayPengaturan=setInterval(
      perbaruiStatusOverlayDiPengaturan,1000);
}
// Overlay sibuk untuk Tes: gift utama, lagu, gift besar asli,
// atau contoh gift besar sedang tampil/menunggu.
function overlaySibuk(store){
  ensureState(store);
  const gift=currentGift(store), lagu=store.settings.songOn?currentSong(store):null;
  const notif=store.songNotice?.shownAt
    &&store.songNotice.expiresAt>Date.now()
    ?songNoticeItem(store,store.songNotice):null;
  return !!((gift&&!giftContohSeed(gift))||(lagu&&!giftContohSeed(lagu))
    ||(notif&&!giftContohSeed(notif))
    ||heldGiftsAsli(store).length||heldExampleAktif(store));
}
// v111 Bentuk alert berlaku juga Milestone dan Subathon:
// Kartu gelap seperti biasa, Tulisan saja transparan tanpa kartu.
function milestoneHtml(store,judulApaAdanya,catatan=''){
  ensureState(store);
  if(!store.settings.milestoneOn) return '';
  const bahasaMilestone=store.account?.language;
  const pct=milestoneProgress(store);
  const kelasMilestone=kelasTampilan(store.settings);
  const kelas=`milestone-card alert-bentuk-${kelasMilestone.bentuk} alert-size-${kelasMilestone.ukuran} ${kelasAksenEkstrem(store.settings)}`;
  // v217 Tanpa target: hanya jumlah gift yang masuk,
  // tanpa persenan, bar, dan kekurangan. v219 Judul tetap
  // di atas, jumlah gift masuk di bawah judul (bukan di
  // samping judul seperti persenan kartu bertarget).
  if(!store.milestone.target)
    return `<div class="${kelas} milestone-tanpa-target"><div class="overlay-card-head"><b>${esc(judulApaAdanya??store.milestone.title)}</b></div><div class="overlay-card-meta milestone-jumlah">${rp(store.milestone.collected,bahasaMilestone)}</div>${catatan?`<div class="milestone-catatan">${esc(catatan)}</div>`:''}</div>`;
  // v220 Jumlah terkumpul kartu bertarget warna aksen
  // terbaca sama seperti jumlah kartu tanpa target;
  // bagian dari target tetap warna meta terbaca.
  // v214 Ukuran teks alert berlaku Milestone seperti catatan
  // Overlay Umum; persen boleh >100%, lebar bar penuh 100%.
  return `<div class="${kelas}"><div class="overlay-card-head"><b>${esc(judulApaAdanya??store.milestone.title)}</b><span>${persenMilestone(pct)}</span></div>
    <div class="progress" role="progressbar" aria-label="Milestone" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100,pct)}" aria-valuetext="${persenMilestone(pct)}, ${rp(store.milestone.collected,bahasaMilestone)} ${bahasaMilestone==='en'?'of':'dari'} ${rp(store.milestone.target,bahasaMilestone)}"><span style="width:${Math.min(100,pct)}%"></span></div>
    <div class="overlay-card-meta"><span class="milestone-terkumpul">${rp(store.milestone.collected,bahasaMilestone)}</span> ${bahasaMilestone==='en'?'of':'dari'} ${rp(store.milestone.target,bahasaMilestone)}</div>${catatan?`<div class="milestone-catatan">${esc(catatan)}</div>`:''}</div>`;
}
function subathonHtml(store,opsi={}){
  ensureState(store);
  if(!store.subathon.enabled) return '';
  const kelas=kelasTampilan(store.settings);
  const judul=judulSubathonBersih(store.subathon.title);
  // v258 Judul kosong: hanya jam, tanpa teks pengganti
  // dan tanpa label keadaan di overlay penonton.
  // Terisi: judul putih di atas jam aksen semua gaya.
  // Catatan hanya Tes. v269 Gaya tampilan streamer yang
  // pilih; Biasa mengikuti Bentuk alert, gaya lain
  // membawa bentuknya sendiri.
  const jam=formatClock(store.subathon.remainingSeconds);
  const kelasJam=jam.length>12?' subathon-jam-sangat-panjang'
    :jam.length>9?' subathon-jam-panjang':'';
  const gayaJam=normalkanGayaJamSubathon(store.subathon.clockStyle);
  return `<div class="subathon-card alert-bentuk-${kelas.bentuk} alert-size-${kelas.ukuran} ${kelasAksenEkstrem(store.settings)}${kelasJam} ${kelasGayaJamSubathon(gayaJam)}">${judul?`<span class="subathon-title">${esc(judul)}</span>`:''}${jamSubathonHtml(store.subathon,{timerAttr:opsi.timerAttr,totalDetik:opsi.totalDetik})}${opsi.catatan?`<p class="milestone-catatan">${esc(opsi.catatan)}</p>`:''}</div>`;
}
// v117 user 2026-12-28: nama penyanyi lagu diputar di samping
// judul (Judul - Penyanyi), dari + nama pengirim di bawahnya,
// sama daftar berikutnya/Kontrol Live. Contoh alert ikut.
// v112 Timer lagu di overlay penonton: sisa waktu + bar
// kemajuan, sama seperti Kontrol Live (v110), bergerak tiap
// detik lewat data-sisa-song/data-song-progress.
// v118 user 2026-12-28: daftar lagu kartu tetap terpisah,
// tidak ikut notif lagu dan tidak hilang saat notif tampil.
// Kartu daftar lagu tetap di tempatnya (kiri bawah) seperti
// Milestone/Subathon di tempatnya; notif lagu pemberitahuan
// gift sebentar di zona alert (kanan, ikut posisi alert)
// seperti gift pesan. Keduanya elemen terpisah: notif tampil/
// hilang tidak menggeser, menutup, atau merender ulang kartu
// daftar lagu (audio lagu tidak mulai ulang).
// v119 user 2026-12-28: teks pemberitahuan masuk daftar
// putar dihapus dari notif lagu dan contoh alert Overlay Umum.
function songNoticeHtml(store){
  ensureState(store);
  if(!store.settings.songOn) return '';
  const notice=store.songNotice;
  const belumTampil=notice && !notice.shownAt && !notice.expiresAt;
  const kedaluwarsa=notice && notice.expiresAt && notice.expiresAt<=Date.now();
  const noticeItem=notice && !belumTampil && !kedaluwarsa
    ? songNoticeItem(store,notice) : null;
  if(!noticeItem) return '';
  const set=store.settings;
  const kelasNotif=kelasTampilan(set);
  return `<div class="song-notice alert-bentuk-${kelasNotif.bentuk} alert-pos-${kelasNotif.posisi} ${kelasNotif.samping} alert-size-${kelasNotif.ukuran} alert-anim-${kelasNotif.animasi}">
      <b><span class="alert-nama">${esc(noticeItem.name)}</span> ${store.account?.language==='en'?'sent':'mengirim'} <span class="alert-amount">${rp(noticeItem.amount)}</span></b>
      ${overlayManualLinkHtml(noticeItem)}
      ${noticeItem.message?`<span class="song-pesan">“${esc(noticeItem.message)}”</span>`:''}
      <span class="song-judul">${esc(songTitleArtist(noticeItem))}</span></div>`;
}
function songCardHtml(store){
  ensureState(store);
  if(!store.settings.songOn) return '';
  const song=currentSong(store);
  if(!store.settings.songStay && !song) return '';
  const next=nextSongs(store);
  const totalBerikutnya=laguMenungguBerikutnya(store).length;
  return `<div class="song-stack">
    <div class="song-card" data-total-berikutnya="${totalBerikutnya}">
      <div class="song-now"><div class="cover">♪</div><div class="song-text">
        <b>${song?esc(songTitleArtist(song,store.account?.language)):(store.account?.language==='en'?'Song open':'Lagu terbuka')}</b>
        <span${song?'':' class="song-empty-sub"'}>${song?`${store.account?.language==='en'?'from':'dari'} ${esc(song.name)}`:(store.account?.language==='en'?'No song yet, send a song gift to play':'Belum ada lagu, kirim gift lagu untuk memutar')}</span>
      </div></div>
      ${song?`<div class="song-timer"><span>${store.account?.language==='en'?'Remaining':'Sisa'} <b data-sisa-song>${formatSisa(sisaDetik(song,store.control.song.paused||songPausedByVideo(store)))}</b></span><span>${store.account?.language==='en'?'of':'dari'} ${formatSisa(song.durationSeconds)}</span></div>
      <div class="song-progress" role="progressbar" aria-label="${store.account?.language==='en'?'Song progress':'Kemajuan lagu'}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${kemajuanLagu(song,store.control.song.paused||songPausedByVideo(store))}" aria-valuetext="${kemajuanLagu(song,store.control.song.paused||songPausedByVideo(store))}%"><span data-song-progress style="width:${kemajuanLagu(song,store.control.song.paused||songPausedByVideo(store))}%"></span></div>`:''}
      ${song?songAudioHtml(store,song):''}
      ${store.settings.songListOn&&next.length?`<div class="song-next"><b>${store.account?.language==='en'?'Up next':'Lagu berikutnya'}</b>
        ${next.map((q,i)=>`<div class="song-next-row"><span class="song-next-num">${i+1}.</span><span class="song-next-main"><span class="song-next-title">${esc(songTitleArtist(q,store.account?.language))}</span><span class="song-next-from">${store.account?.language==='en'?'from':'dari'} ${esc(q.name)}</span></span></div>`).join('')}
      </div>
        ${totalBerikutnya?`<span class="song-next-more" data-song-next-more>${teksLaguLagiAntrean(Math.max(0,totalBerikutnya-next.length),store.account?.language==='en')}</span>`:''}
      `:''}
    </div></div>`;
}
// Tes overlay v62: satu tombol memberi contoh pesan, video,
// gift lagu, daftar lagu, Milestone, Subathon, dan gift besar
// bergantian di
// overlay. v121 Gift lagu dites seperti gift pesan/video
// (pemberitahuan saja), daftar lagu dites sendiri seperti
// Milestone/Subathon (kartu tetap saja), tidak digabung.
// Contoh sementara
// ini tidak masuk antrean, tidak menambah Milestone/Subathon asli,
// dan tidak menutup gift/lagu asli yang sedang tampil.
// v137 Sekali pencet semua contoh keluar bergantian: tombol
// Tes overlay langsung membuka overlay, jadi tidak ada lagi
// lomba pencet-lalu-buka-sendiri dalam 30 detik yang membuat
// tes batal dan overlay hanya menampilkan tampilan awal.
// Tes yang sudah terlihat halaman overlay (overlaySeenAt)
// tidak dibatalkan saat menunggu gift/lagu asli selesai;
// batas 30 detik hanya untuk tes yang overlaynya tidak
// pernah dibuka. Langkah maju lewat detak halaman overlay
// sendiri (startOverlayTestPlayback), bukan hanya timer
// sekali jalan yang bisa terhapus gambar ulang antar tab.
const OVERLAY_TEST_STEPS=['teks','video','lagu','daftar-lagu','milestone','subathon','gift-besar'];
const OVERLAY_TEST_STEP_MS=3500;
const OVERLAY_TEST_WAIT_MS=30000;
function durasiLangkahTes(test){
  return OVERLAY_TEST_STEPS.map((_,i)=>
    Number(test?.stepDurations?.[i])>0
      ? Number(test.stepDurations[i])
      : (test?.stepMs||OVERLAY_TEST_STEP_MS));
}
function totalDurasiTes(test){
  return durasiLangkahTes(test).reduce((a,b)=>a+b,0);
}
// v235 Tes overlay membawa draft semua form yang relevan
// (batas gift besar, Link khusus Pesan, Video, Lagu,
// Subathon), konsisten dengan Contoh gift besar. Draft
// yang belum sah tidak dipakai diam-diam: nilai tersimpan
// dipakai dan disebut di catatan Tes.
function normalkanDraftTesLain(draft,store){
  const set=store.settings;
  const hasil={settings:{},subathon:null,catatan:[]};
  if(!draft||typeof draft!=='object') return hasil;
  const ada=k=>draft[k]!==undefined;
  if(ada('autoplayLimit')){
    const limit=parseAngkaRibuan(draft.autoplayLimit);
    if(limit>=500&&limit<=10000000&&limit%500===0)
      hasil.settings.autoplayLimit=limit;
    else hasil.catatan.push('batas gift besar');
  }
  if(ada('textManualLinkOn'))
    hasil.settings.textManualLinkOn=
      nilaiBool(draft.textManualLinkOn);
  const kunciVideo=['videoOn','videoYoutube','videoTiktok',
    'videoManualLinkOn','pricePerSecond','minMedia',
    'maxDurationSeconds','maxDuration','catalog',
    'videoVolume','ttsTiming','ttsBeforeVideo'];
  if(kunciVideo.some(ada)){
    const valid=validateVideoSettings({
      videoOn:ada('videoOn')?nilaiBool(draft.videoOn):set.videoOn,
      videoYoutube:ada('videoYoutube')
        ?nilaiBool(draft.videoYoutube):set.videoYoutube,
      videoTiktok:ada('videoTiktok')
        ?nilaiBool(draft.videoTiktok):set.videoTiktok,
      videoManualLinkOn:ada('videoManualLinkOn')
        ?nilaiBool(draft.videoManualLinkOn)
        :set.videoManualLinkOn!==false,
      pricePerSecond:ada('pricePerSecond')
        ?draft.pricePerSecond:set.pricePerSecond,
      minMedia:ada('minMedia')?draft.minMedia:set.minMedia,
      maxDurationSeconds:ada('maxDurationSeconds')
        ?draft.maxDurationSeconds
        :ada('maxDuration')?draft.maxDuration:set.maxDuration,
      catalog:ada('catalog')?draft.catalog:set.catalog,
      videoVolume:ada('videoVolume')
        ?draft.videoVolume:set.videoVolume,
      ttsTiming:ada('ttsTiming')?draft.ttsTiming
        :ada('ttsBeforeVideo')
          ?(nilaiBool(draft.ttsBeforeVideo)
            ?'sebelum':'sesudah')
          :(set.ttsBeforeVideo?'sebelum':'sesudah'),
      songOn:ada('songOn')?nilaiBool(draft.songOn):set.songOn,
      language:store.account?.language});
    if(valid.ok) Object.assign(hasil.settings,{
      videoOn:valid.videoOn,videoYoutube:valid.videoYoutube,
      videoTiktok:valid.videoTiktok,
      videoManualLinkOn:valid.videoManualLinkOn,
      pricePerSecond:valid.pricePerSecond,
      minMedia:valid.minMedia,maxDuration:valid.maxDuration,
      catalog:valid.catalog,videoVolume:valid.videoVolume,
      ttsBeforeVideo:valid.ttsBeforeVideo});
    else hasil.catatan.push('Video');
  }
  const kunciLagu=['songOn','songManualLinkOn','songStay',
    'songListOn','songListMax'];
  if(kunciLagu.some(ada)){
    const valid=validateSongSettings({
      songListMax:ada('songListMax')?draft.songListMax
        :set.songListMax,
      songManualLinkOn:ada('songManualLinkOn')
        ?nilaiBool(draft.songManualLinkOn)
        :set.songManualLinkOn!==false,
      songListOn:ada('songListOn')?nilaiBool(draft.songListOn)
        :set.songListOn,
      songListMaxTersimpan:set.songListMax,
      language:store.account?.language});
    if(valid.ok) Object.assign(hasil.settings,{
      songOn:ada('songOn')?nilaiBool(draft.songOn):set.songOn,
      songManualLinkOn:valid.songManualLinkOn,
      songStay:ada('songStay')?nilaiBool(draft.songStay)
        :set.songStay,
      songListOn:valid.songListOn,
      songListMax:valid.songListMax});
    else hasil.catatan.push('Lagu');
  }
  const kunciSubathon=['subathonOn','enabled','subathonTitle',
    'ruleAmount','ruleMinutes','maxAddedMinutes','clockStyle',
    'startMinutes'];
  if(kunciSubathon.some(ada)){
    tickSubathon(store);
    const sub=store.subathon;
    const draftSub={
      enabled:ada('enabled')?nilaiBool(draft.enabled)
        :ada('subathonOn')?nilaiBool(draft.subathonOn)
        :sub.enabled,
      title:ada('subathonTitle')?draft.subathonTitle:sub.title,
      ruleAmount:ada('ruleAmount')?draft.ruleAmount:sub.ruleAmount,
      ruleMinutes:ada('ruleMinutes')?draft.ruleMinutes
        :sub.ruleMinutes,
      maxAddedMinutes:ada('maxAddedMinutes')
        ?draft.maxAddedMinutes:sub.maxAddedMinutes,
      clockStyle:ada('clockStyle')?draft.clockStyle
        :sub.clockStyle,
      startMinutes:ada('startMinutes')?draft.startMinutes
        :Math.round((sub.startSeconds||3600)/60)};
    const valid=validateSubathonSettings({...draftSub,
      language:store.account?.language});
    if(valid.ok) hasil.subathon={enabled:draftSub.enabled,
      title:valid.title,ruleAmount:valid.ruleAmount,
      ruleMinutes:valid.ruleMinutes,
      maxAddedMinutes:valid.maxAddedMinutes,
      clockStyle:valid.clockStyle,
      startSeconds:valid.startSeconds,
      konflik:Array.isArray(draft.subathonKonflik)
        ?draft.subathonKonflik:[],
      tersimpan:{enabled:!!sub.enabled,
        title:judulSubathonBersih(sub.title),
        ruleAmount:sub.ruleAmount,ruleMinutes:sub.ruleMinutes,
        maxAddedMinutes:sub.maxAddedMinutes,
        clockStyle:normalkanGayaJamSubathon(sub.clockStyle),
        startSeconds:sub.startSeconds||3600,
        remainingSeconds:sub.remainingSeconds,
        started:!!sub.started,running:!!sub.running}};
    else{
      hasil.catatan.push('Subathon');
      hasil.subathonInvalid={...draftSub,
        konflik:Array.isArray(draft.subathonKonflik)
          ?draft.subathonKonflik:[],
        tersimpan:{enabled:!!sub.enabled,
          title:judulSubathonBersih(sub.title),
          clockStyle:normalkanGayaJamSubathon(sub.clockStyle),
          startSeconds:sub.startSeconds||3600,
          remainingSeconds:sub.remainingSeconds,
          started:!!sub.started,running:!!sub.running}};
    }
  }
  return hasil;
}
function draftTesLainDariForm(){
  if(typeof document==='undefined') return null;
  // v269 Tes memakai nilai efektif panel: kolom konflik
  // tab lain yang dipertahankan, bukan draft yang kalah.
  const formSub=document.querySelector('.subathon-form');
  const nilaiSub=formSub
    ?nilaiSubathonUntukSimpan(formSub,loadStore()):null;
  const nilai=(kelas,nama)=>{
    const el=document.querySelector(
      `.${kelas} [name="${nama}"]`);
    if(!el) return undefined;
    return el.type==='checkbox'||el.type==='radio'
      ?el.checked:el.value;
  };
  const daftar=(kelas,nama)=>[...document.querySelectorAll(
    `.${kelas} [name="${nama}"]`)].map(el=>el.value);
  return {
    autoplayLimit:nilai('gift-queue-form','autoplayLimit'),
    textManualLinkOn:nilai('text-settings-form',
      'textManualLinkOn'),
    videoOn:nilai('video-settings-form','videoOn'),
    videoYoutube:nilai('video-settings-form','videoYoutube'),
    videoTiktok:nilai('video-settings-form','videoTiktok'),
    videoManualLinkOn:nilai('video-settings-form',
      'videoManualLinkOn'),
    pricePerSecond:nilai('video-settings-form',
      'pricePerSecond'),
    minMedia:nilai('video-settings-form','minMedia'),
    maxDurationSeconds:nilai('video-settings-form',
      'maxDurationSeconds'),
    catalog:daftar('video-settings-form','catalog'),
    videoVolume:nilai('video-settings-form','videoVolume'),
    ttsTiming:nilai('video-settings-form','ttsTiming'),
    songOn:nilai('song-settings-form','songOn'),
    songManualLinkOn:nilai('song-settings-form',
      'songManualLinkOn'),
    songStay:nilai('song-settings-form','songStay'),
    songListOn:nilai('song-settings-form','songListOn'),
    songListMax:nilai('song-settings-form','songListMax'),
    enabled:nilaiSub?nilaiSub.efektif.enabled
      :nilai('subathon-form','enabled'),
    subathonTitle:nilaiSub?nilaiSub.efektif.title
      :nilai('subathon-form','title'),
    ruleAmount:nilaiSub?nilaiSub.efektif.ruleAmount
      :nilai('subathon-form','ruleAmount'),
    ruleMinutes:nilaiSub?nilaiSub.efektif.ruleMinutes
      :nilai('subathon-form','ruleMinutes'),
    maxAddedMinutes:nilaiSub
      ?nilaiSub.efektif.maxAddedMinutes
      :nilai('subathon-form','maxAddedMinutes'),
    clockStyle:nilaiSub?nilaiSub.efektif.clockStyle
      :nilai('subathon-form','clockStyle'),
    startMinutes:nilaiSub?nilaiSub.efektif.startMinutes
      :nilai('subathon-form','startMinutes'),
    subathonKonflik:nilaiSub?nilaiSub.konflikAwal:[]};
}
function startOverlayTest(store,now=Date.now(),appearanceDraft=null,textDraft=null,milestoneDraft=null,draftLain=null){
  ensureState(store);
  if(heldExampleAktif(store)) return null;
  const draftPesan=normalkanDraftPesan(textDraft,store.settings,
    store.profile.name);
  const contoh={name:'Sari',amount:Math.max(10000,draftPesan.minTts),
    message:'semangat livenya bg!'};
  const durasiPesan=draftPesan.ttsOn
    ? textDisplayMs(perkiraanTtsMs(
        potonganBacaanPesan(contoh,draftPesan,
          draftPesan.profileName),draftPesan.ttsRate),
        draftPesan.textDurationSeconds)
    : draftPesan.textDurationSeconds*1000;
  const contohVideo={name:'Budi',amount:Math.max(20000,draftPesan.minTts),
    message:'Video ini lucu banget bang!'};
  const draftTesLain=normalkanDraftTesLain(draftLain,store);
  const setTes={...store.settings,...draftTesLain.settings};
  const videoTtsMs=setTes.videoOn&&setTes.videoYoutube
      &&draftPesan.ttsOn
    ?perkiraanTtsMs(potonganBacaanPesan(contohVideo,draftPesan,
      draftPesan.profileName),draftPesan.ttsRate)+600:0;
  store.overlayTest={startedAt:null,requestedAt:now,overlaySeenAt:null,
    stepMs:OVERLAY_TEST_STEP_MS,videoTtsMs,videoAmount:contohVideo.amount,
    stepDurations:OVERLAY_TEST_STEPS.map(step=>
      step==='teks'?durasiPesan
      :step==='video'?OVERLAY_TEST_STEP_MS+videoTtsMs
      :OVERLAY_TEST_STEP_MS),
    appearanceDraft:normalkanDraftTampilan(appearanceDraft,store.settings),
    textDraft:draftPesan,
    milestoneDraft:normalkanDraftMilestone(milestoneDraft,
      store.milestone,store.settings.milestoneOn),
    draftLain:draftTesLain};
  store.overlayTestStatus={state:'menunggu',at:now};
  if(!saveStore(store)){ store.overlayTest=null;
    store.overlayTestStatus={state:'gagal-simpan',at:now}; }
  return store.overlayTest;
}
// v139 Tes overlay bisa dibatalkan streamer saat menunggu
// gift/lagu asli selesai atau saat contoh tampil; contoh
// yang menunggu tidak tiba-tiba tampil sesudahnya.
function cancelOverlayTest(store,now=Date.now()){
  ensureState(store);
  if(!store.overlayTest) return false;
  store.overlayTest=null;
  store.overlayTestStatus={state:'batal-manual',at:now};
  return saveStore(store);
}
function overlayTestStep(store,now=Date.now()){
  ensureState(store);
  const test=store.overlayTest;
  if(!test) return null;
  // Tes yang overlaynya tidak pernah dibuka dalam batas tunggu
  // dibatalkan, jangan tiba-tiba tampil jauh sesudahnya. Tes
  // yang sudah terlihat overlay tetap menunggu gift/lagu asli
  // selesai, berapa pun lamanya, lalu tampil bergantian.
  if(!test.startedAt){
    if(!test.overlaySeenAt
        && now-(test.requestedAt||now)>OVERLAY_TEST_WAIT_MS){
      store.overlayTest=null;
      store.overlayTestStatus={state:'batal',at:now};
      saveStore(store);
    }
    return null;
  }
  // v228 Tes yang dijeda gift/lagu asli tidak hangus dari
  // halaman mana pun: jeda disimpan di tesnya sendiri dan
  // startedAt digeser saat lanjut, bukan hanya di detak
  // halaman overlay. Gift besar ditahan disebut khusus.
  if(overlaySibuk(store)){
    if(!test.pausedAt){ test.pausedAt=now; saveStore(store); }
    return null;
  }
  if(test.pausedAt){
    test.startedAt+=Math.max(0,now-test.pausedAt);
    delete test.pausedAt; saveStore(store);
  }
  const durations=durasiLangkahTes(test);
  let elapsed=now-test.startedAt, index=0;
  while(index<durations.length&&elapsed>=durations[index]){
    elapsed-=durations[index]; index++;
  }
  if(index>=OVERLAY_TEST_STEPS.length){
    store.overlayTest=null;
    store.overlayTestStatus={state:'selesai',at:now};
    saveStore(store);
    return null;
  }
  return index>=0?OVERLAY_TEST_STEPS[index]:null;
}
// v123 Pemberitahuan Tes overlay jujur: menunggu, tampil,
// selesai, atau batal, termasuk keterangan contoh fitur yang
// belum diaktifkan tidak mengaktifkan fiturnya.
// v131 Status Tes/Contoh juga diperbarui dari halaman Overlay
// Umum sendiri. Bila overlay tidak pernah dibuka, pemberitahuan
// batal tetap tampil sesudah 30 detik, tidak menggantung
// menunggu lalu hilang tanpa kabar.
function perbaruiStatusTesKedaluwarsa(store,now=Date.now()){
  ensureState(store);
  const sebelum=JSON.stringify([store.overlayTestStatus,store.heldExampleStatus]);
  overlayTestStep(store,now);
  heldExampleAktif(store,now);
  return JSON.stringify([store.overlayTestStatus,store.heldExampleStatus])!==sebelum;
}
function teksStatusTesOverlay(store,now=Date.now()){
  ensureState(store);
  const status=store.overlayTestStatus;
  if(!status) return '';
  const enS=store.account?.language==='en';
  if(status.state==='gagal-simpan')
    return enS?'Test not started: browser storage full. Free up space, retry.'
       :'Tes tidak dimulai: penyimpanan browser penuh. Kosongkan ruang, coba lagi.';
  if(['menunggu','tampil'].includes(status.state)
      &&overlayPernahTerlihatTertutup(
        store.overlayTest?.overlaySeenAt,now))
    return enS?'Test waiting: reopen overlay.'
       :'Tes menunggu: buka overlay lagi.';
  if(status.state==='menunggu'){
    if(heldGiftsAsli(store).length)
      return enS?'Test waiting: check held gift first.'
         :'Tes menunggu: periksa gift ditahan dulu.';
    if(store.overlayTest?.overlaySeenAt&&overlaySibuk(store))
      return enS?'Test waiting: real gift/song playing.'
         :'Tes menunggu: gift/lagu asli diputar.';
    if(!store.overlayTest?.overlaySeenAt)
      return enS?'Test waiting for overlay; cancels after 30 seconds.'
         :'Tes menunggu overlay; batal sesudah 30 detik.';
    return enS?'Test will show on overlay.'
       :'Tes akan tampil di overlay.';
  }
  // v227 Gift/lagu asli yang masuk di tengah Tes mendahulukan
  // tampilnya; status menyebut dijeda, bukan tetap tampil.
  if(status.state==='tampil'&&store.overlayTest
      &&overlaySibuk(store))
    return heldGiftsAsli(store).length
      ?(enS?'Test paused: check held gift first.'
         :'Tes dijeda: periksa gift ditahan dulu.')
       :(enS?'Test paused: real gift/song first.'
         :'Tes dijeda: gift/lagu asli dulu.');
  if(status.state==='tampil') return enS?'Test showing on overlay.' :'Tes sedang tampil di overlay.';
  if(status.state==='selesai') return enS?'Test finished.' :'Tes selesai tampil.';
  if(status.state==='batal-manual') return enS?'Overlay test cancelled.':'Tes overlay dibatalkan.';
  if(status.state==='batal')
    return enS?'Test cancelled: overlay not opened in 30 seconds. Press again.'
       :'Tes dibatalkan: overlay tidak dibuka dalam 30 detik. Tekan lagi.';
  return '';
}
function nominalTesLagu(set={}){
  const harga=Math.max(1,Number(set.pricePerSecond)||DEFAULTS.pricePerSecond);
  const maks=normalkanDurasiMaksMedia(set.maxDuration);
  // Harga ekstrem tidak membuat timer Tes habis seketika:
  // nominal diskalakan supaya durasi contoh sekitar 41 detik,
  // atau durasi maksimal streamer bila itu lebih pendek.
  return Math.max(10000,set.minMedia||DEFAULTS.minMedia,
    Math.ceil(harga*Math.min(41,maks)));
}
// v258 Sisa Tes Subathon dari potret saat Tes dimulai,
// bukan timer asli yang terus berjalan/ditimpa tick asli.
function sisaTesSubathon(store,now=Date.now()){
  // v268 Jam Tes dari keadaan asli kini (tick dulu),
  // bukan potret saat Tes ditekan: keadaan berubah
  // selama menunggu ikut asli, draft mati + tersimpan
  // aktif jamnya sisa asli sama catatan, sudah mulai
  // sisa asli apa adanya. Belum mulai + draft aktif:
  // awal draft + selisih gift/manual di atas awal
  // tersimpan, diam tidak berkurang.
  tickSubathon(store,now);
  const sub=store.overlayTest?.draftLain?.subathon;
  const asli=store.subathon;
  if(!sub||store.overlayTest?.draftLain?.subathonInvalid)
    return Math.max(0,asli.remainingSeconds);
  if(!sub.enabled&&asli.enabled)
    return Math.max(0,asli.remainingSeconds);
  if(asli.started)
    return Math.max(0,asli.remainingSeconds);
  const selisihTes=(Number(asli.remainingSeconds)||0)
    -(Number(asli.startSeconds)||3600);
  const awalEfektif=sub.tersimpan
      &&sub.startSeconds===sub.tersimpan.startSeconds
    ?(Number(asli.startSeconds)||3600):sub.startSeconds;
  return Math.max(0,awalEfektif+selisihTes);
}
function totalTesSubathon(store){
  const sub=store.overlayTest?.draftLain?.subathon;
  const asli=store.subathon;
  const sisa=sisaTesSubathon(store);
  if(!sub||store.overlayTest?.draftLain?.subathonInvalid
      ||(!sub.enabled&&asli.enabled)||asli.started)
    return totalWaktuSubathon(asli);
  const awalEfektif=sub.tersimpan
      &&sub.startSeconds===sub.tersimpan.startSeconds
    ?asli.startSeconds:sub.startSeconds;
  return totalWaktuSubathon({...asli,
    startSeconds:awalEfektif,periodStartSeconds:awalEfektif,
    remainingSeconds:sisa});
}
function teksKeadaanTimerTesSubathon(store,language='id'){
  // v269 Satu sumber keadaan panel/Kontrol/Tes:
  // mati tetap Mati walau started/sisa habis.
  tickSubathon(store);
  const en=language==='en';
  const keadaan=keadaanSubathon(store.subathon);
  return {mati:en?'Subathon is off.':'Subathon mati.',
    selesai:en?'Subathon finished.':'Subathon selesai.',
    berjalan:en?'Running.':'Berjalan.',
    dijeda:en?'Paused.':'Dijeda.',
    'belum-mulai':en?'Not started yet.':'Belum mulai.'}
    [keadaan];
}
function overlayTestHtml(store,step){
  const draftLain=store.overlayTest?.draftLain;
  const set={...store.settings,
    ...(draftLain?.settings||{}),
    ...(store.overlayTest?.appearanceDraft||{})};
  const labelCatatanEn={'batas gift besar':'large-gift limit',
    'Lagu':'Song'};
  const catatanDraftLain=draftLain?.catatan?.length
    ?`<p class="milestone-catatan">${store.account?.language==='en'
      ?`Unsaved ${draftLain.catatan.map(c=>labelCatatanEn[c]||c).join(', ')} draft${draftLain.catatan.length===1?' is':'s are'} not valid yet; the test uses the saved values.`
      :`Draft ${draftLain.catatan.join(', ')} belum sah, Tes memakai nilai tersimpan.`}</p>`:'';
  const denganCatatan=html=>catatanDraftLain
    ?html.replace(/<\/(div)>\s*$/,catatanDraftLain+'</$1>')
    :html;
  // v268 Langkah Subathon catatan invalid spesifik saja,
  // generik tidak dobel menyebut Subathon.
  const catatanLainTanpaSubathon=(draftLain?.catatan||[])
    .filter(c=>c!=='Subathon');
  const catatanDraftTanpaSubathon=
    catatanLainTanpaSubathon.length
    ?`<p class="milestone-catatan">${store.account?.language==='en'
      ?`Unsaved ${catatanLainTanpaSubathon.map(c=>labelCatatanEn[c]||c).join(', ')} draft${catatanLainTanpaSubathon.length===1?' is':'s are'} not valid yet; the test uses the saved values.`
      :`Draft ${catatanLainTanpaSubathon.join(', ')} belum sah, Tes memakai nilai tersimpan.`}</p>`:'';
  const denganCatatanSubathon=html=>
    catatanDraftTanpaSubathon
    ?html.replace(/<\/(div)>\s*$/,
      catatanDraftTanpaSubathon+'</$1>'):html;
  const kelasTes=kelasTampilan(set);
  const alertCls=`alert-card ${step} alert-bentuk-${kelasTes.bentuk} alert-pos-${kelasTes.posisi} ${kelasTes.samping} alert-size-${kelasTes.ukuran} alert-anim-${kelasTes.animasi}`;
  // v210 Keputusan user: Tes overlay hanya untuk melihat
  // tampilan, contoh keluar satu-satu, bukan gabungan paksa.
  // Overlay asli yang dipakai streamer dan dilihat penonton;
  // tabrakan karena posisi pilihan streamer bukan cacat yang
  // harus dipaksa geser.
  const linkTes=on=>on?'<p class="manual-link">https://youtube.com/watch?v=contoh</p>':'';
  if(step==='teks'){
    const contoh=contohPesanTes(store);
    const enTes=store.account?.language==='en';
    const catatanDurasi=contoh.draft.textDurationSah===false
      ?`<p class="milestone-catatan">${enTes
        ?`Message duration invalid; test uses saved ${contoh.draft.textDurationTersimpan} seconds.`
        :`Durasi pesan belum sah; Tes memakai tersimpan ${contoh.draft.textDurationTersimpan} detik.`}</p>`:'';
    return `<div class="${alertCls}">
      ${alertHeadHtml(contoh.item.name,contoh.item.amount,store.account?.language)}
      ${linkTes(set.textManualLinkOn!==false)}
      <p class="alert-message">“${esc(contoh.item.message)}”</p>${catatanDurasi}</div>`;
  }
  // v109 Nama+nominal di bawah video, sama seperti contoh
  // alert di Overlay Umum dan alert video asli.
  if(step==='video'){
    // v174 Tes video benar-benar memutar embed contoh
    // dengan volume streamer, bukan gambar diam. Nominal
    // dan durasi mengikuti harga/durasi maksimal streamer.
    const itemTes={id:'tes-video',mediaLink:'https://youtube.com/watch?v=aqz-KE-bpKQ',
      videoSettings:{videoVolume:set.videoVolume}};
    const contohTes=contohPesanTes(store);
    const ttsTes=set.ttsOn&&contohTes.draft.ttsOn;
    const ttsMs=store.overlayTest?.videoTtsMs||0;
    const mulaiLangkah=store.overlayTest?.startedAt
      ?store.overlayTest.startedAt+durasiLangkahTes(store.overlayTest)
        .slice(0,OVERLAY_TEST_STEPS.indexOf('video'))
        .reduce((a,b)=>a+b,0):Date.now();
    const lewat=Date.now()-mulaiLangkah;
    const faseTts=ttsTes&&((set.ttsBeforeVideo&&lewat<ttsMs)
      ||(!set.ttsBeforeVideo&&lewat>=OVERLAY_TEST_STEP_MS));
    const enVideo=store.account?.language==='en';
    const isiVideo=!set.videoOn
      ?`<div class="video media-fallback">▶<span>${enVideo?'Viewer video is off. Turn on Video in Overlay Video for video gifts.':'Video penonton mati. Aktifkan Video di Overlay Video untuk gift video.'}</span></div>`
      :!set.videoYoutube
      ?`<div class="video media-fallback">▶<span>${enVideo?'YouTube source is off. The video example is not played; TikTok gifts still follow the TikTok source.':'Sumber YouTube mati. Contoh video tidak diputar; gift TikTok tetap mengikuti sumber TikTok yang menyala.'}</span></div>`
      :faseTts?'<div class="video media-fallback" aria-hidden="true">♪</div>'
      :mediaEmbedHtml(itemTes,false,'main-frame',{role:'tes'});
    return denganCatatan(`<div class="${alertCls}">
      <div class="media-wrap">${isiVideo}</div>
      ${alertHeadHtml('Budi',store.overlayTest?.videoAmount||20000,store.account?.language)}
      ${linkTes(set.videoManualLinkOn!==false)}
      <p class="alert-message">“Video ini lucu banget bang!”</p></div>`);
  }
  if(step==='lagu'||step==='daftar-lagu'){
    const contoh=structuredClone(store);
    // v198 Tes mengikuti pengaturan streamer: daftar mati tetap
    // mati, maksimal 1-2 tidak dipaksa jadi 3. SongOn dipaksa
    // hanya supaya contoh fitur belum aktif tetap bisa dilihat.
    const maksTes=normalkanSongListMax(set.songListMax);
    contoh.settings={...set,songOn:true,songStay:true,
      songListOn:set.songListOn!==false,songListMax:maksTes};
    const mulaiTes=store.overlayTest?.startedAt
      ?store.overlayTest.startedAt+durasiLangkahTes(store.overlayTest)
        .slice(0,OVERLAY_TEST_STEPS.indexOf(step))
        .reduce((a,b)=>a+b,0):Date.now();
    const namaTes=['Budi','Rian','Dina','Sari','Dedi','Maya','Putra','Ani','Rudi','Tania','Bima','Citra','Eko','Fajar'];
    const nominalTes=nominalTesLagu(set);
    const durasiTes=durasiMedia(nominalTes,set);
    contoh.queue=Array.from({length:maksTes+4},(_,i)=>({
      id:'tes-lagu-'+(i+1),tab:'lagu',queue:'lagu',amount:nominalTes,
      name:namaTes[i]||('Penonton '+(i+1)),message:i===0?'Lagunya enak bang!':'Putar sesudah ini',
      title:i===0?'Judul lagu pilihan penonton':'Judul lagu berikutnya '+(i),
      artist:'Nama penyanyi',mediaLink:'',
      manualLink:i===0&&set.songManualLinkOn!==false
        ?'https://youtube.com/watch?v=contoh':'',
      manualLinkOnSnapshot:set.songManualLinkOn!==false,
      durationSeconds:durasiTes,approved:true,status:i===0?'diputar':'menunggu',
      createdAt:i+1,startedAt:i===0?mulaiTes-Math.min(41000,durasiTes*400):null}));
    contoh.control={...store.control,song:{...store.control.song,currentId:'tes-lagu-1',paused:false,muted:false}};
    if(step==='daftar-lagu') return denganCatatan(songCardHtml(contoh));
    contoh.songNotice={itemId:'tes-lagu-1',requestedAt:Date.now(),shownAt:Date.now(),expiresAt:Date.now()+OVERLAY_TEST_STEP_MS,remainingMs:OVERLAY_TEST_STEP_MS};
    return denganCatatan(songNoticeHtml(contoh));
  }
  if(step==='milestone'){
    const contoh=structuredClone(store);
    const draft=normalkanDraftMilestone(
      {...(store.overlayTest?.milestoneDraft||{}),
        titleTersimpan:store.milestone.title,
        targetTersimpan:store.milestone.target,
        milestoneOnTersimpan:store.settings.milestoneOn},
      store.milestone,store.settings.milestoneOn);
    contoh.settings={...set,milestoneOn:true};
    // v221 Tes sama pratinjau: judul apa adanya (kosong
    // disebut kosong), target tidak sah dan angka contoh
    // disebut di kartu, tidak diganti diam-diam.
    // v243 Draft judul ber-emoji ditolak: Tes jujur memakai
    // judul tersimpan, sama pratinjau. Judul lama tersimpan
    // ber-emoji tampil utuh dan disebut tidak sah.
    const judulTes=draft.titleEmoji&&draft.titleBerubah
      ?(draft.titleTersimpan||DEFAULTS.milestoneTitle)
      :draft.titleMentah!==undefined
      ?(draft.titleMentah||(store.account?.language==='en'?'(Empty title)':'(Judul kosong)')):draft.title;
    contoh.milestone.title=judulTes;
    contoh.milestone.target=draft.target;
    const catatanTes=[];
    // v222/v225/v234 Catatan Tes disusun dari satu keadaan:
    // yang penonton lihat sekarang (tersimpan) disebut
    // sekali, draft yang belum disimpan tidak diklaim
    // sudah dilihat penonton, dan tidak ada pasangan
    // "belum melihat kartu" + "masih melihat judul/target
    // tersimpan".
    const enTes=store.account?.language==='en';
    if(!draft.milestoneOn&&draft.milestoneOnTersimpan)
      catatanTes.push(enTes
        ?'Milestone off draft not saved; viewers still see saved card.'
         :'Draft Milestone mati belum disimpan; penonton masih melihat kartu tersimpan.');
    else if(!draft.milestoneOn)
      catatanTes.push(enTes
        ?'Milestone is off; viewers do not see this card yet.'
        :'Milestone mati, penonton belum melihat kartu ini.');
    else if(!draft.milestoneOnTersimpan)
      catatanTes.push(enTes
        ?'Milestone on draft not saved; card not shown, gifts now do not count.'
         :'Draft Milestone aktif belum disimpan; kartu belum tampil, gift sekarang tidak terhitung.');
    if(draft.titlePanjang){
      if(draft.titleBerubah&&draft.milestoneOnTersimpan)
        catatanTes.push(enTes
          ?`Title over ${MAKS_JUDUL_MILESTONE} characters. Shorten it before saving.`
           :`Judul lebih dari ${MAKS_JUDUL_MILESTONE} huruf. Pendekkan sebelum menyimpan.`);
      else if(draft.titleBerubah)
        catatanTes.push(enTes
          ?`Title over ${MAKS_JUDUL_MILESTONE} characters. Shorten it before saving.`
           :`Judul lebih dari ${MAKS_JUDUL_MILESTONE} huruf. Pendekkan sebelum menyimpan.`);
      else if(draft.milestoneOnTersimpan)
        catatanTes.push(enTes
          ?`Saved title over ${MAKS_JUDUL_MILESTONE} characters. Shorten it, then save.`
           :`Judul tersimpan lebih dari ${MAKS_JUDUL_MILESTONE} huruf. Pendekkan, lalu simpan.`);
      else catatanTes.push(enTes
        ?`This title is over ${MAKS_JUDUL_MILESTONE} characters. Shorten it before saving.`
        :`Judul ini lebih dari ${MAKS_JUDUL_MILESTONE} huruf. Pendekkan sebelum menyimpan.`);
    }else if(draft.titleEmoji)
      catatanTes.push(draft.titleBerubah?(enTes
        ?'Title must not contain emoji. Remove it.'
         :'Judul tidak boleh berisi emoji. Hapus emojinya.')
        :(enTes
        ?'Saved title contains emoji. Remove it in Overlay Milestone, then save.'
         :'Judul tersimpan berisi emoji. Hapus di Overlay Milestone, lalu simpan.'));
    else if(!draft.titleSah)
      catatanTes.push(enTes
        ?'Title invalid; Save will reject it.'
         :'Judul belum sah; Simpan akan menolaknya.');
    else if(draft.titleBerubah&&draft.milestoneOnTersimpan
        &&draft.milestoneOn)
      catatanTes.push(enTes
        ?'Title draft not saved; viewers see saved title.'
         :'Draft judul belum disimpan; penonton melihat judul tersimpan.');
    if(!draft.targetSah) catatanTes.push(draft.targetTersimpan
      ?(enTes
        ?`Target invalid; test uses saved ${rp(draft.targetTersimpan)}.`
         :`Target belum sah; Tes memakai tersimpan ${rp(draft.targetTersimpan)}.`)
      :(enTes
        ?'Target invalid; test uses saved no-target.'
         :'Target belum sah; Tes memakai tersimpan tanpa target.'));
    else if(draft.targetBerubah&&draft.milestoneOnTersimpan
        &&draft.milestoneOn)
      catatanTes.push(enTes
        ?'Target draft not saved; viewers see saved target.'
         :'Draft target belum disimpan; penonton melihat target tersimpan.');
    if(!contoh.milestone.collected){
      contoh.milestone.collected=contoh.milestone.target
        ?Math.round(contoh.milestone.target*0.65):150000;
      catatanTes.push(enTes
        ?'Collected is a test example.'
         :'Terkumpul contoh Tes.');
    }
    return milestoneHtml(contoh,judulTes,catatanTes.join(' '));
  }
  // v133 Langkah gift besar di Tes overlay: kartu oranye
  // nama+nominal saja, pesan tidak tampil sebelum disetujui,
  // sama seperti gift besar asli dan Contoh gift besar.
  if(step==='gift-besar'){
    const contoh=structuredClone(store);
    contoh.settings={...set};
    contoh.queue=[];
    const stepMs=store.overlayTest?.stepMs||OVERLAY_TEST_STEP_MS;
    const mulaiLangkah=store.overlayTest?.startedAt
      ? store.overlayTest.startedAt+durasiLangkahTes(store.overlayTest)
          .slice(0,OVERLAY_TEST_STEPS.indexOf('gift-besar'))
          .reduce((a,b)=>a+b,0)
      : Date.now();
    contoh.heldExample={amount:set.autoplayLimit+50000,name:'Budi',
      message:'Gift besar contoh',requestedAt:mulaiLangkah,
      startedAt:mulaiLangkah,expiresAt:mulaiLangkah+stepMs};
    return denganCatatan(`${heldHtml(contoh,Date.now(),true)}`);
  }
  const contoh=structuredClone(store);
  contoh.settings={...set};
  const subDraft=draftLain?.subathon;
  const enTes=store.account?.language==='en';
  const catatanTes=[];
  // v268 Sisi tersimpan/penonton dari keadaan asli kini,
  // bukan potret saat Tes ditekan: Pause/Mulai/matikan/
  // nyalakan/Reset selama Tes menunggu ikut disebut
  // jujur. Keadaan selalu disebut sekali, termasuk
  // berjalan/selesai/draft tidak sah.
  tickSubathon(store);
  const tersimpan={enabled:!!store.subathon.enabled,
    title:judulSubathonBersih(store.subathon.title),
    ruleAmount:store.subathon.ruleAmount,
    ruleMinutes:store.subathon.ruleMinutes,
    maxAddedMinutes:store.subathon.maxAddedMinutes,
    clockStyle:normalkanGayaJamSubathon(
      store.subathon.clockStyle),
    startSeconds:store.subathon.startSeconds||3600,
    remainingSeconds:store.subathon.remainingSeconds,
    started:!!store.subathon.started,
    running:!!store.subathon.running};
  const invalidTes=draftLain?.subathonInvalid;
  // v269 Kolom yang tidak diubah saat Tes ditekan
  // mengikuti tersimpan kini; draft sungguhan tetap
  // draft. Langkah tampil tidak basi judul/gaya/aturan.
  let subDraftEfektif=subDraft;
  if(subDraft&&subDraft.tersimpan){
    subDraftEfektif={...subDraft};
    const awalTes=subDraft.tersimpan;
    const ikut=(kolom,nilaiAwal,nilaiKini)=>{
      if(subDraft[kolom]===nilaiAwal)
        subDraftEfektif[kolom]=nilaiKini;};
    ikut('enabled',awalTes.enabled,tersimpan.enabled);
    ikut('title',awalTes.title,tersimpan.title);
    ikut('ruleAmount',awalTes.ruleAmount,tersimpan.ruleAmount);
    ikut('ruleMinutes',awalTes.ruleMinutes,tersimpan.ruleMinutes);
    ikut('maxAddedMinutes',awalTes.maxAddedMinutes,
      tersimpan.maxAddedMinutes);
    ikut('clockStyle',awalTes.clockStyle,tersimpan.clockStyle);
    ikut('startSeconds',awalTes.startSeconds,
      tersimpan.startSeconds);
  }
  if((subDraft?.konflik||invalidTes?.konflik)?.length) catatanTes.push(enTes
    ?'Another tab changed the same field; their value is kept in this test.'
    :'Tab lain mengubah kolom yang sama; nilai mereka dipertahankan di Tes ini.');
  if(invalidTes)
    catatanTes.push(tersimpan.enabled?(enTes
      ?'Invalid draft; test uses saved card.'
      :'Draft belum sah; Tes memakai kartu tersimpan.')
      :(enTes
      ?'Invalid draft; viewers do not see this card yet.'
      :'Draft belum sah; penonton belum melihat kartu ini.'));
  if(subDraftEfektif){
    if(!subDraftEfektif.enabled&&tersimpan.enabled)
      catatanTes.push(enTes
        ?'Off draft not saved; viewers still see saved card.'
        :'Draft mati belum disimpan; penonton masih melihat kartu tersimpan.');
    else if(!subDraftEfektif.enabled)
      catatanTes.push(enTes
        ?'Subathon is off; viewers do not see this card yet.'
        :'Subathon mati, penonton belum melihat kartu ini.');
    else if(!tersimpan.enabled)
      catatanTes.push(enTes
        ?'On draft not saved; viewers do not see this card yet.'
        :'Draft aktif belum disimpan; penonton belum melihat kartu ini.');
    const penontonLihatTersimpan=tersimpan.enabled
      &&subDraftEfektif.enabled;
    if(penontonLihatTersimpan
        &&subDraftEfektif.title!==tersimpan.title)
      catatanTes.push(enTes
        ?'Title draft not saved; viewers see saved title.'
        :'Draft judul belum disimpan; penonton melihat judul tersimpan.');
    if(penontonLihatTersimpan
        &&subDraftEfektif.clockStyle!==tersimpan.clockStyle)
      catatanTes.push(enTes
        ?'Clock-style draft not saved; viewers see saved style.'
        :'Draft gaya jam belum disimpan; penonton melihat gaya tersimpan.');
    if(subDraftEfektif.startSeconds!==tersimpan.startSeconds){
      if(tersimpan.started)
        catatanTes.push(enTes
          ?'Starting-time draft does not change remaining time.'
          :'Draft waktu awal tidak mengubah sisa waktu.');
      else if(tersimpan.enabled)
        catatanTes.push(enTes
          ?`Starting-time draft not saved; viewers see ${formatClock(tersimpan.remainingSeconds)}.`
          :`Draft waktu awal belum disimpan; penonton melihat ${formatClock(tersimpan.remainingSeconds)}.`);
      else if(subDraftEfektif.enabled)
        catatanTes.push(enTes
          ?`After saving, viewers see ${formatClock(sisaTesSubathon(store))}.`
          :`Sesudah disimpan, penonton melihat ${formatClock(sisaTesSubathon(store))}.`);
    }
    if(penontonLihatTersimpan
        &&(subDraftEfektif.ruleAmount!==tersimpan.ruleAmount
        ||subDraftEfektif.ruleMinutes!==tersimpan.ruleMinutes
        ||subDraftEfektif.maxAddedMinutes!==tersimpan.maxAddedMinutes))
      catatanTes.push(enTes
        ?'Rule draft not saved; viewers still use saved rule.'
        :'Draft aturan belum disimpan; penonton masih memakai aturan tersimpan.');
  }
  catatanTes.push(teksKeadaanTimerTesSubathon(store,
    store.account?.language));
  const kartuTersimpanTes=subDraftEfektif
    &&!subDraftEfektif.enabled&&tersimpan.enabled;
  contoh.subathon={...store.subathon,...(subDraftEfektif||{}),
    enabled:true,
    title:kartuTersimpanTes||invalidTes?tersimpan.title
      :subDraftEfektif?subDraftEfektif.title:store.subathon.title,
    clockStyle:kartuTersimpanTes||invalidTes
      ?tersimpan.clockStyle
      :subDraftEfektif?subDraftEfektif.clockStyle:store.subathon.clockStyle,
    remainingSeconds:sisaTesSubathon(store)};
  return denganCatatanSubathon(subathonHtml(contoh,{
    timerAttr:'data-subathon-test-timer',
    totalDetik:totalTesSubathon(store),
    catatan:catatanTes.join(' ')}));
}
pages.overlay=function(contoh=false){
  const store=storeUntukHalaman(contoh);
  tickSubathon(store);
  if(!contoh && store.overlayTest){
    const sibuk=overlaySibuk(store);
    overlayTestStep(store); // batalkan tes yang overlaynya tidak pernah dibuka
    // v137 Overlay sudah dibuka dan melihat tes ini: tandai
    // supaya tes tidak batal hanya karena gift/lagu asli
    // masih tampil lebih dari 30 detik.
    if(store.overlayTest && !store.overlayTest.overlaySeenAt){
      store.overlayTest.overlaySeenAt=Date.now();
      saveStore(store);
    }
    if(store.overlayTest && !sibuk && !store.overlayTest.startedAt){
      store.overlayTest.startedAt=Date.now();
      store.overlayTestStatus={state:'tampil',at:store.overlayTest.startedAt};
      saveStore(store);
    }
    const testStep=sibuk||!store.overlayTest?null:overlayTestStep(store);
    if(testStep){
      const noticeSebelumTes=JSON.stringify(
        [store.songNotice,store.songNoticeQueue]);
      majukanSongNotice(store,Date.now(),false);
      if(JSON.stringify([store.songNotice,store.songNoticeQueue])
          !==noticeSebelumTes) saveStore(store);
      return `<div class="overlay-stage overlay-test"  style="--alert-accent:${aksenTampilan({alertAccent:store.overlayTest.appearanceDraft?.alertAccent||store.settings.alertAccent})}" data-overlay-test="${testStep}">${overlayTestHtml(store,testStep)}</div>`; }
    if(store.overlayTest && store.overlayTest.startedAt && !sibuk && !overlayTestStep(store)){
      store.overlayTest=null;
      store.overlayTestStatus={state:'selesai',at:Date.now()};
      saveStore(store);
    }
  }
  const item=claimCurrent(store);
  if(store.settings.songOn) claimSong(store);
  perbaruiJedaLagu(store);
  const noticeSebelum=JSON.stringify([store.songNotice,store.songNoticeQueue]);
  majukanSongNotice(store,Date.now(),!item);
  if(JSON.stringify([store.songNotice,store.songNoticeQueue])!==noticeSebelum)
    saveStore(store);
  // Kartu contoh gift besar mulai dihitung tampilnya di sini,
  // saat overlay asli menampilkannya (bukan halaman contoh,
  // bukan saat tertutup gift besar asli). v138 Overlay yang
  // sudah terbuka tetap menandai contoh terlihat walau masih
  // tertutup gift besar asli, supaya contoh tidak batal hanya
  // karena menunggu persetujuan lebih dari 30 detik.
  if(!contoh && store.heldExample && !store.heldExample.overlaySeenAt){
    store.heldExample.overlaySeenAt=Date.now(); saveStore(store);
  }
  if(!contoh && !heldGiftsAsli(store).length) mulaiHeldExample(store);
  const top=`${milestoneHtml(store)}${subathonHtml(store)}${heldHtml(store)}${songCardHtml(store)}${item?'':songNoticeHtml(store)}`;
  const aksenContohBesar=!contoh&&!heldGiftsAsli(store).length
    ? heldExampleAktif(store)?.appearanceDraft?.alertAccent : null;
  if(!item) return `<div class="overlay-stage ${contoh?'contoh-latar':''}" style="--alert-accent:${aksenTampilan({alertAccent:aksenContohBesar||store.settings.alertAccent})}">${top}</div>`;
  const tts=ttsEligible(store,item);
  const faseTtsSebelum=tts&&ttsSebelumVideoGift(store,item)
    &&!item.videoStartedAt;
  const faseTtsSesudah=tts&&!ttsSebelumVideoGift(store,item)
    &&item.videoStartedAt&&sisaDetik(item,store.control.paused)<=0
    &&!item.ttsFinishedAt;
  const body=item.tab==='video'
    ? `<div class="media-wrap ${store.control.blur?'blurred':''}" data-refresh="${store.control.refreshNonce}">${faseTtsSebelum||faseTtsSesudah?'<div class="video media-fallback" aria-hidden="true">♪</div>':mediaEmbedHtml(item,contoh?true:store.control.muted,'main-frame',{role:contoh?'contoh':'overlay-main',refreshNonce:store.control.refreshNonce,startSeconds:posisiMediaDetik(item),autoplay:contoh?false:!store.control.paused})}</div>`
    : '';
  // v109 Alert video: video dulu, nama+nominal di bawah video,
  // lalu pesan penonton. Alert pesan tetap nama+nominal dulu.
  // v189 Link khusus di bawah nama+nominal, di atas pesan,
  // sama untuk Pesan, Video, dan Lagu (notif lagu).
  const isi=item.tab==='video'
    ? `${body}${alertHeadHtml(item.name,item.amount,store.account?.language)}${overlayManualLinkHtml(item)}<p class="alert-message">“${esc(item.message)}”</p>`
    : `${alertHeadHtml(item.name,item.amount,store.account?.language)}${overlayManualLinkHtml(item)}<p class="alert-message">“${esc(item.message)}”</p>`;
  return `<div class="overlay-stage ${contoh?'contoh-latar':''}" style="--alert-accent:${aksenTampilan({alertAccent:aksenContohBesar||store.settings.alertAccent})}" data-current-id="${esc(item.id)}">${top}
    <div class="alert-card ${item.tab} ${(item.tab==='teks'||item.tab==='video')?'alert-bentuk-'+kelasTampilan(store.settings).bentuk:''} alert-pos-${kelasTampilan(store.settings).posisi} ${kelasTampilan(store.settings).samping} alert-size-${kelasTampilan(store.settings).ukuran} alert-anim-${kelasTampilan(store.settings).animasi}">
      ${isi}
    </div></div>`;
};
function aturTabrakanOverlay(stage=document.querySelector('.overlay-stage')){
  if(!stage||typeof window==='undefined') return;
  // v204 Ukur kotak layout akhir (offset + transform posisi
  // tengah yang benar-benar berlaku), bukan rect saat animasi
  // Muncul/Geser berjalan, dan jangan menyentuh animation
  // supaya animasi tidak mulai ulang. Di HP transform tengah
  // mendatar dimatikan CSS, jadi jangan kurangi setengah lebar
  // hanya dari nama class: notif tengah HP tidak menyempit
  // dan tidak rata kiri lagi.
  const relatif=el=>{
    let left=el.offsetLeft,top=el.offsetTop;
    const width=el.offsetWidth,height=el.offsetHeight;
    const transform=getComputedStyle(el).transform;
    const angka=transform&&transform!=='none'
      ?transform.match(/matrix\(([^)]+)\)/)?.[1].split(',').map(Number)
      :null;
    if(angka&&angka.length>=6){ left+=angka[4]||0; top+=angka[5]||0; }
    return {left,top,width,height};
  };
  const rectStage=stage.getBoundingClientRect();
  const contoh=stage.classList.contains('contoh-latar');
  // v208 Alert/notif isi maksimal di layar sempit-pendek:
  // tipografi menyusut bertingkat, pesan tetap utuh, bukan
  // terpotong. Ditentukan sebelum ruang penggerak diukur.
  stage.querySelectorAll('.alert-card,.song-notice').forEach(el=>{
    el.classList.remove('alert-pendek','alert-pendek-2','alert-pendek-3');
  });
  // v209 Penyusutan alert dari ruang bebas sesudah kartu
  // tetap + gift besar + lantai inti lagu dihitung, bukan
  // dari tinggi layar saja. Ukur-susutkan-ukur ulang.
  // v210 Keputusan user: streamer sendiri memindahkan posisi
  // alert/notif; tabrakan karena posisi pilihannya bukan
  // cacat yang dipaksa geser. Penyusutan hanya supaya alert
  // isi maksimal muat di layar dan pesan tampil utuh.
  const susutkanAlert=(target)=>{
    stage.querySelectorAll('.alert-card,.song-notice').forEach(el=>{
      const media=el.querySelector('.media-wrap');
      if(media) media.style.removeProperty('width');
      if(el.scrollHeight>target) el.classList.add('alert-pendek');
      if(el.scrollHeight>target) el.classList.add('alert-pendek-2');
      if(el.scrollHeight>target) el.classList.add('alert-pendek-3');
      if(media&&el.scrollHeight>target){
        const tinggiMedia=media.offsetHeight;
        const baru=Math.max(72,tinggiMedia-(el.scrollHeight-target));
        media.style.width=Math.round(baru*16/9)+'px';
      }
    });
  };
  stage.classList.toggle('overlay-pendek',rectStage.height<430);
  // v245 Layar sangat pendek (dock/split-screen): kartu
  // tetap Milestone+Subathon+lagu disusutkan satu tingkat
  // lagi supaya timer dan penanda "+N lagu lagi" tetap
  // muat, bukan terpotong diam-diam di bawah tumpukan.
  stage.classList.toggle('overlay-sangat-pendek',
    rectStage.height<360);
  stage.classList.toggle('overlay-sangat-pendek-2',
    rectStage.height<280);
  const tetap=[...stage.querySelectorAll(
    '.milestone-card,.subathon-card,.song-stack')];
  // Kartu tetap HP disusun dari tinggi aslinya: Milestone
  // judul panjang mendorong Subathon ke bawahnya, kartu lagu
  // menempel bawah dengan ruang tersisa yang benar. Zona
  // kosong tidak direservasi bila kartu lain mati, dan kartu
  // lagu tidak bergeser-geser tergantung notif/alert.
  tetap.forEach(el=>{
    el.style.removeProperty('left'); el.style.removeProperty('right');
    el.style.removeProperty('top'); el.style.removeProperty('bottom');
    el.style.removeProperty('width'); el.style.removeProperty('max-height');
    el.style.removeProperty('transform');
  });
  if(rectStage.width<=700){
    const tepi=rectStage.height<280?8:12;
    const milestone=stage.querySelector('.milestone-card');
    const subathon=stage.querySelector('.subathon-card');
    const lagu=stage.querySelector('.song-stack');
    let bawahTetap=contoh?34:tepi;
    if(milestone){
      milestone.style.left=tepi+'px'; milestone.style.right='auto';
      milestone.style.top=bawahTetap+'px';
      milestone.style.width=Math.min(480,rectStage.width-tepi*2)+'px';
      bawahTetap+=milestone.offsetHeight+tepi;
    }
    if(subathon){
      subathon.style.left='50%'; subathon.style.right='auto';
      subathon.style.top=bawahTetap+'px';
      subathon.style.transform='translateX(-50%)';
      bawahTetap+=subathon.offsetHeight+tepi;
    }
    if(lagu){
      // v234 Kartu lagu sama Milestone maks 480px juga di
      // 700px, tidak melompat 676px ke 480px beda 1px layar.
      lagu.style.left=tepi+'px'; lagu.style.right='auto';
      lagu.style.bottom=tepi+'px'; lagu.style.top='auto';
      lagu.style.width=Math.min(480,rectStage.width-tepi*2)+'px';
      // v210 Kartu lagu memakai ruang tersisa sesudah kartu
      // tetap atas; alert/notif tetap di posisi pilihan
      // streamer walau menutup kartu ini.
      lagu.style.maxHeight=Math.max(0,
        rectStage.height-bawahTetap-tepi)+'px';
    }
    susutkanAlert(Math.max(120,rectStage.height-24));
  }
  // v205 Kartu daftar lagu: baris berikutnya yang tampil
  // dihitung dari tinggi asli kartu/ruang yang tersedia,
  // bukan breakpoint tetap. Baris disembunyikan dari bawah
  // sampai penanda "+N lagu lagi" benar-benar muat, jadi
  // kartu tidak terpotong diam-diam dan penanda tidak hilang
  // (Maksimal 10 judul panjang, layar pendek, HP pendek).
  // v227 Kartu tetap 701-959px disusun dari tinggi asli
  // Milestone: judul panjang/ukuran besar mendorong
  // Subathon ke bawahnya di kolom kiri, tidak menutup bar
  // dan nominal. Di 936-959px tepinya tidak lagi hanya
  // bersentuhan. Posisi alert pilihan streamer tidak diubah.
  if(rectStage.width>700){
    const milestone=stage.querySelector('.milestone-card');
    const subathon=stage.querySelector('.subathon-card');
    // v234 Kartu Milestone panjang 480px: Subathon turun ke
    // bawah Milestone hanya bila benar-benar tabrakan x.
    // Kiri Subathon diukur termasuk translateX(-50%)-nya
    // (relatif), bukan offsetLeft titik tengahnya yang
    // meleset setengah lebar kartu di lebar 1019-1255px.
    const rM=milestone?relatif(milestone):null;
    const rS=subathon?relatif(subathon):null;
    if(milestone&&subathon
        &&rM.left+rM.width+12>rS.left
        &&rM.top<rS.top+rS.height&&rS.top<rM.top+rM.height){
      // Layar pendek lebar menengah: Subathon di kanan
      // Milestone bila muat, ruang lagu di bawah utuh;
      // selain itu turun ke bawah Milestone seperti lama.
      if(rectStage.height<360
          &&rM.left+rM.width+12+rS.width<=rectStage.width-18){
        subathon.style.left=(rM.left+rM.width+12)+'px';
        subathon.style.right='auto';
        subathon.style.transform='none';
        subathon.style.top=rM.top+'px';
      }else{
        subathon.style.left='18px'; subathon.style.right='auto';
        subathon.style.transform='none';
        subathon.style.top=(milestone.offsetTop
          +milestone.offsetHeight+12)+'px';
      }
    }
    // v228 Layar pendek 701-959: Milestone tinggi +
    // Subathon di kolom kiri menyisakan ruang terlalu
    // pendek untuk inti kartu lagu (timer/bar/penanda
    // terpotong). Kartu lagu pindah kolom kanan bawah,
    // kartu tetap tidak saling menutup. Posisi alert
    // pilihan streamer tidak diubah.
    const lagu=stage.querySelector('.song-stack');
    if(lagu&&(milestone||subathon)){
      let bawahKiri=18;
      for(const el of [milestone,subathon]) if(el)
        bawahKiri=Math.max(bawahKiri,
          el.offsetTop+el.offsetHeight+12);
      // v235 Pindah kolom kanan hanya bila ruang kiri
      // sesudah Subathon naik tetap kurang DAN kolom kanan
      // cukup lebar; selain itu lagu tetap 480px di kiri.
      if(rectStage.height-bawahKiri-18<190
          &&rectStage.width-534>=320){
        lagu.style.left='auto'; lagu.style.right='18px';
        lagu.style.top='auto'; lagu.style.bottom='18px';
        lagu.style.width=Math.min(480,
          rectStage.width-534)+'px';
        lagu.style.maxHeight=(rectStage.height-36)+'px';
      }
    }
  }
  if(rectStage.width>700){
    susutkanAlert(Math.max(160,rectStage.height-36));
    const laguWeb=stage.querySelector('.song-stack');
    if(laguWeb){
      // v211 Kartu lagu web tidak menutup Milestone/Subathon:
      // ruangnya dikurangi kartu tetap atas yang tumpang-x
      // dengannya (diukur posisi asli). Posisi alert pilihan
      // streamer tetap tidak dipaksa geser.
      const rLagu=relatif(laguWeb);
      let bawahTetap=18;
      stage.querySelectorAll('.milestone-card,.subathon-card')
        .forEach(el=>{
          const r=relatif(el);
          if(r.left<rLagu.left+rLagu.width
              &&r.left+r.width>rLagu.left)
            bawahTetap=Math.max(bawahTetap,r.top+r.height+12);
        });
      laguWeb.style.maxHeight=Math.max(0,
        rectStage.height-bawahTetap-18)+'px';
    }
  }
  const stackLagu=stage.querySelector('.song-stack');
  const kartuLagu=stackLagu?.querySelector('.song-card');
  const daftarLagu=kartuLagu?.querySelector('.song-next');
  if(stackLagu&&kartuLagu){
    const maksAwal=parseFloat(getComputedStyle(stackLagu).maxHeight);
    const ruangAwal=Number.isFinite(maksAwal)&&maksAwal>0
      ?maksAwal:stackLagu.clientHeight;
    kartuLagu.classList.remove('lagu-pendek','lagu-pendek-2','lagu-pendek-3');
    // v261 Ruang sangat pendek 701-800x240: tingkat
    // terakhir langsung, penanda lagu tidak terpotong.
    if(ruangAwal<120) kartuLagu.classList.add(
      'lagu-pendek','lagu-pendek-2','lagu-pendek-3');
    if(kartuLagu.scrollHeight>ruangAwal+1)
      kartuLagu.classList.add('lagu-pendek');
    if(kartuLagu.scrollHeight>ruangAwal+1)
      kartuLagu.classList.add('lagu-pendek-2');
  }
  if(stackLagu&&kartuLagu&&daftarLagu){
    const baris=[...daftarLagu.querySelectorAll('.song-next-row')];
    const penanda=kartuLagu.querySelector('[data-song-next-more]');
    const total=Number(kartuLagu.dataset.totalBerikutnya||baris.length);
    const daftarSembunyi=getComputedStyle(daftarLagu).display==='none';
    baris.forEach(r=>{ r.style.display='grid'; });
    if(penanda) penanda.style.display='none';
    // v206 Ruang adalah tinggi maksimum yang tersedia untuk
    // stack, bukan tinggi kartu saat ini: mengukur dari
    // clientHeight membuat penanda selalu memakan satu baris
    // daftar (Maksimal 1 tampil 0 baris) padahal kartu masih
    // punya ruang kosong besar di bawahnya.
    const maksStack=parseFloat(getComputedStyle(stackLagu).maxHeight);
    const ruang=Number.isFinite(maksStack)&&maksStack>0
      ? maksStack : stackLagu.clientHeight;
    const meluber=()=>kartuLagu.scrollHeight>ruang+1||daftarLagu.scrollHeight>daftarLagu.clientHeight+1;
    const susunBaris=()=>{
      baris.forEach(r=>{ r.style.display='grid'; });
      if(penanda) penanda.style.display='none';
      let tampil=daftarSembunyi
        ||kartuLagu.classList.contains('lagu-pendek-3')
        ?0:baris.length;
      // Penanda yang memang wajib tampil diresevasi ruangnya
      // sejak pengukuran pertama supaya tidak terpotong.
      if(penanda&&total>tampil){
        penanda.textContent=teksLaguLagiAntrean(total-tampil,document.documentElement.lang==='en');
        penanda.style.display='block';
      }
      while(tampil>0&&meluber()){
        tampil--; baris[tampil].style.display='none';
        if(penanda&&total>tampil){
          penanda.textContent=teksLaguLagiAntrean(total-tampil,document.documentElement.lang==='en');
          penanda.style.display='block';
        }
      }
      if(penanda&&total<=tampil) penanda.style.display='none';
      daftarLagu.style.display=tampil?'':'none';
      return tampil;
    };
    susunBaris();
    // v208 Masih meluber sesudah 0 baris (HP pendek): satu
    // tingkat penyusutan lagi, penanda tetap terlihat.
    if(meluber()&&!kartuLagu.classList.contains('lagu-pendek')){
      kartuLagu.classList.add('lagu-pendek');
      susunBaris();
    }
    // v209 Tingkat kedua sebelum penanda dikorbankan.
    if(meluber()){
      kartuLagu.classList.add('lagu-pendek-2');
      susunBaris();
    }
    // v245 Tingkat ketiga layar sangat pendek: cover dan
    // daftar berikutnya dikorbankan dulu, timer dan
    // penanda sisa lagu tetap tampil utuh.
    if(meluber()){
      kartuLagu.classList.add('lagu-pendek-3');
      susunBaris();
    }
  }
  const rintangan=tetap.map(relatif);
  // Prioritas tetap: gift besar lama diam, lalu notif lagu,
  // lalu alert; yang relative di HP susunan flex jadi
  // rintangan saja, bukan penggerak.
  const calon=[...stage.querySelectorAll('.held-stack'),
    ...stage.querySelectorAll('.song-notice'),
    ...stage.querySelectorAll('.alert-card')];
  const penggerak=[];
  calon.forEach(el=>{
    el.style.removeProperty('left'); el.style.removeProperty('right');
    el.style.removeProperty('top'); el.style.removeProperty('bottom');
    el.style.removeProperty('width');
    el.style.removeProperty('transform');
    if(getComputedStyle(el).position==='absolute') penggerak.push(el);
    else rintangan.push(relatif(el));
  });
  if(!penggerak.length) return;
  penggerak.forEach(el=>{
    const base=relatif(el);
    // v210 Posisi pilihan streamer dipertahankan; hanya
    // dijepit supaya tidak keluar layar.
    const posisi={
      left:Math.min(Math.max(12,base.left),
        Math.max(12,rectStage.width-base.width-12)),
      top:Math.min(Math.max(12,base.top),
        Math.max(12,rectStage.height-base.height-12))};
    if(Math.abs(posisi.left-base.left)>0.5
        ||Math.abs(posisi.top-base.top)>0.5){
      el.style.width=base.width+'px';
      el.style.left=posisi.left+'px'; el.style.right='auto';
      el.style.top=posisi.top+'px'; el.style.bottom='auto';
      el.style.transform='none';
    }
  });
}

// Ikon tombol kontrol: satu sumber simbol, semua tombol bersimbol.
const KONTROL_ICONS={
  pause:'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  play:'<path d="M7 4.5v15l13-7.5Z"/>',
  skip:'<path d="M5 4.5v15l11-7.5Z"/><path d="M19 5v14"/>',
  kembali:'<path d="M19 4.5v15L8 12Z"/><path d="M5 5v14"/>',
  stop:'<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
  mute:'<path d="M11 5 6 9H3v6h3l5 4Z"/><path d="m16 9 5 6M21 9l-5 6"/>',
  blur:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  refresh:'<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
  reset:'<path d="M3 12a9 9 0 1 0 2.64-6.36"/><path d="M3 3v6h6"/>',
  setujui:'<path d="M20 6 9 17l-5-5"/>',
  laporkan:'<path d="M4 21V4"/><path d="M4 4h13l-2.5 4L17 12H4"/>',
  baca:'<path d="M11 5 6 9H3v6h3l5 4Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  lagu:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'
};
function kontrolIcon(name){
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KONTROL_ICONS[name]||''}</svg>`;
}
// Pesan penonton di Kontrol Live tampil penuh terbaca, hitungan huruf tampil.
function kontrolMessageHtml(message,orange=false,language='id'){
  const text=String(message||''); const en=language==='en';
  return `<div class="kontrol-msg-head${orange?' orange':''}"><span>${en?'Viewer message':'Pesan penonton'}</span><b>${text.length}/150 ${en?'characters':'huruf'}</b></div>
    <div class="${orange?'kontrol-gift-msg':'kontrol-msg-box'}">“${esc(text)}”</div>`;
}
// v127 Video terakhir cukup simbol saja, tanpa gambar/thumbnail
// video (user 2026-12-28). v128 dibuat simpel seperti antrean
// berikutnya: lingkaran kecil berisi simbol putar menggantikan
// nomor antrean, bukan kotak simbol besar terpisah. v129 Pesan
// terakhir disamakan simpel seperti antrean berikutnya juga,
// lengkap dengan nominal gift di kanan. v130 dari + nama
// pengirim diletakkan di bawah teks Pesan terakhir/Video
// terakhir dan di bawah teks Pesan/Video antrean berikutnya,
// bukan sejajar di samping pilnya. v146 Lagu terakhir diberi
// simbol not musik dalam lingkaran yang sama supaya seragam
// dengan Pesan terakhir dan Video terakhir.
function kontrolLastSymbolHtml(icon,jenis){
  return `<span class="kontrol-qnum kontrol-last-symbol kontrol-last-${jenis}-symbol" aria-hidden="true">${kontrolIcon(icon)}</span>`;
}
function kontrolManualLinkHtml(q,language){
  const en=language==='en';
  const sumber=q?.tab==='teks'?q.mediaLink:q?.manualLink;
  const aman=q&&q.manualLinkOnSnapshot!==false?linkManualAman(sumber):'';
  return aman?`<div class="kontrol-qmedia kontrol-manual-link">${en?'Special link':'Link khusus'}: <a href="${esc(aman)}" target="_blank" rel="noopener noreferrer" aria-label="${en?'Open special link from':'Buka link khusus dari'} ${esc(q.name)}">${en?'Open':'Buka'}</a></div>`:'';
}
// v243 Gift lama ber-emoji tampil utuh di Kontrol Live
// dan ditandai tidak sah; overlay penonton tetap hanya
// isi gift tanpa teks teknis.
function catatanEmojiLamaHtml(q,language='id'){
  const en=language==='en'; const bagian=[];
  if(adaEmoji(q?.name)||adaEmoji(q?.realName))
    bagian.push(en?'old name contains emoji':'nama lama berisi emoji');
  if(adaEmoji(q?.message))
    bagian.push(en?'old message contains emoji':'pesan lama berisi emoji');
  if(adaEmoji(q?.title)||adaEmoji(q?.artist))
    bagian.push(en?'old title contains emoji':'judul lama berisi emoji');
  return bagian.length
    ?`<div class="error field-error">${bagian.join(' · ')} — ${en?'not valid, emoji are not allowed':'tidak sah, emoji tidak boleh'}</div>`:'';
}
function kontrolQueueItemHtml(q,i,opts={}){
  const en=opts.language==='en';
  const type=q.tab==='video'?'Video':en?'Message':'Pesan';
  const dur=q.tab==='teks'?(en?`shown min. ${durasiPesanGift(q)} seconds`:`tampil min. ${durasiPesanGift(q)} detik`):`${en?'duration':'durasi'} ${formatDurasiMenitDetik(q.durationSeconds||0,en?'en':'id')}`;
  const who=q.tab==='lagu'
    ? `<span class="kontrol-qtitle">${esc(songTitleArtist(q,opts.language))}</span><span class="kontrol-qfrom">${en?'from':'dari'} <b>${esc(q.name)}</b></span>`
    : `<span class="kontrol-qtype">${type}</span><span class="kontrol-qfrom">${en?'from':'dari'} <b>${esc(q.name)}</b></span>`;
  // v208 Pesan: mediaLink adalah Link khusus itu sendiri,
  // tampil sekali lewat kontrolManualLinkHtml saja.
  const media=q.tab!=='teks'&&linkManualAman(q.mediaLink)
    ? `<div class="kontrol-qmedia">${esc(mediaPlatformLabel(q.mediaLink))} · <a href="${esc(linkManualAman(q.mediaLink)||'#')}" target="_blank" rel="noopener noreferrer" aria-label="${en?'Open':'Buka'} ${q.tab==='lagu'?(en?'song link':'link lagu'):(en?'video link':'link video')} ${en?'from':'dari'} ${esc(q.name)}">${q.tab==='lagu'?(en?'Open song link':'Buka link lagu'):(en?'Open video link':'Buka link video')}</a></div>`:'';
  const lewati=opts.lewatiLagu&&q.tab==='lagu'
    ? `<button class="btn ghost btn-small kontrol-skip-waiting" type="button" data-song-skip-waiting="${esc(q.id)}" aria-label="${en?'Skip song':'Lewati lagu'} ${esc(songTitleArtist(q,opts.language))} ${en?'from':'dari'} ${esc(q.name)}">${en?'Skip':'Lewati'}</button>`:'';
  return `<div class="kontrol-qitem"><span class="kontrol-qnum">${i+1}</span><div class="kontrol-qmain">
    <div class="kontrol-qtop"><span class="kontrol-qwho">${who}</span>
    <span class="kontrol-qamount">${rp(q.amount)}<span>${dur}</span></span></div>
    ${q.message?`<div class="kontrol-qmsg">“${esc(q.message)}”</div>`:''}${catatanEmojiLamaHtml(q,opts.language)}${media}${kontrolManualLinkHtml(q,opts.language)}${lewati}</div></div>`;
}
pages.kontrol=function(contoh=false){
  const store=storeUntukHalaman(contoh);
  perbaruiJedaLagu(store);
  const queue=mainQueue(store);
  const playing=giftDiputar(store);
  const current=playing||queue.find(q=>q.status==='menunggu');
  const waiting=queue.filter(q=>q.status==='menunggu' && (!current||q.id!==current.id));
  const held=heldGifts(store);
  tickSubathon(store);
  const songPlaying=laguDiputar(store);
  const song=songPlaying||songQueue(store).find(q=>q.status==='menunggu');
  const songWaiting=songQueue(store).filter(q=>q.status==='menunggu' && (!song||q.id!==song.id));
  const en=store.account.language==='en';
  const T=(id,enText)=>en?enText:id;
  const overlayTerhubung=typeof localStorage!=='undefined'
    &&overlayTerhubungDariDetak(detakOverlayTersimpan());
  const tabTampil=['video',
    ...(store.settings.songOn?['lagu']:[]),
    ...(store.settings.milestoneOn?['milestone']:[]),
    ...(store.subathon.enabled?['subathon']:[])];
  if(!tabTampil.includes(kontrolTab)) kontrolTab='video';
  // v146 aria-pressed hanya tombol toggle. Tombol sesaat
  // (Skip/Stop/Refresh/Kembali/Reset) bukan toggle. Tombol
  // nonaktif tidak tampil oranye aktif sekaligus pucat, dan
  // alasannya ada di title untuk yang memeriksanya.
  const btn=(action,label,icon,active=false,disabled=false,opts={})=>`<button type="button" class="kontrol-cbtn${active&&!disabled?' active':active&&disabled&&opts.toggle?' active-state':''}" data-control="${action}"${opts.toggle?` aria-pressed="${!!active}"`:''}${opts.ariaLabel?` aria-label="${esc(opts.ariaLabel)}"`:''}${disabled&&opts.reason?` title="${esc(opts.reason)}"`:''} ${disabled?'disabled':''}>${kontrolIcon(icon)}${label}</button>`;
  const songBtn=(action,label,active=false,disabled=false,opts={})=>`<button type="button" class="kontrol-cbtn${active&&!disabled?' active':active&&disabled&&opts.toggle?' active-state':''}" data-song-control="${action}"${opts.toggle?` aria-pressed="${!!active}"`:''}${opts.ariaLabel?` aria-label="${esc(opts.ariaLabel)}"`:''}${disabled&&opts.reason?` title="${esc(opts.reason)}"`:''} ${disabled?'disabled':''}>${kontrolIcon(action)}${label}</button>`;
  const subBtn=(action,label,icon,active=false,disabled=false,opts={})=>`<button type="button" class="kontrol-cbtn${active&&!disabled?' active':active&&disabled&&opts.toggle?' active-state':''}" data-subathon-control="${action}"${opts.toggle?` aria-pressed="${!!active}"`:''}${disabled&&opts.reason?` title="${esc(opts.reason)}"`:''} ${disabled?'disabled':''}>${kontrolIcon(icon)}${label}</button>`;
  const tabBtn=(id,label)=>`<button type="button" id="tab-kontrol-${id}" class="${kontrolTab===id?'active':''}" data-kontrol-tab="${id}" role="tab" aria-selected="${kontrolTab===id}" aria-controls="panel-${id}" tabindex="${kontrolTab===id?'0':'-1'}">${label}</button>`;
  const panel=(id,inner)=>tabTampil.includes(id)
    ? `<div class="kontrol-panel${kontrolTab===id?' show':''}" id="panel-${id}" role="tabpanel" aria-labelledby="tab-kontrol-${id}" ${kontrolTab===id?'':'hidden'}>${inner}</div>` : '';
  const counted=store.queue.filter(q=>q.milestoneCounted
    &&q.milestonePeriodId===store.milestone.periodId
    &&!['ditahan','dilaporkan'].includes(q.status));
  const giftCount=store.milestone.giftCount??counted.length;
  const lastGift=store.milestone.lastGiftId
    ? store.queue.find(q=>q.id===store.milestone.lastGiftId)
    : [...counted].sort((a,b)=>b.createdAt-a.createdAt)[0];
  const kurang=Math.max(0,(store.milestone.target||0)-store.milestone.collected);
  // v225 Catatan panel Milestone menyebut keadaan gift
  // ditahan apa adanya, sama kartu persetujuannya: yang
  // masuk saat mati/sebelum Reset tidak akan terhitung,
  // bukan hanya belum terhitung sebelum disetujui.
  const catatanHeldMilestone=
    teksKeadaanGiftDitahan(store,store.account.language);
  const sisaMain=playing?sisaDetik(playing,store.control.paused):null;
  const lewatMain=playing&&playing.durationSeconds?playing.durationSeconds-sisaMain:0;
  const sisaSong=songPlaying?sisaDetik(songPlaying,store.control.song.paused||songPausedByVideo(store)):null;
  const sub=store.subathon;
  const subState=teksKeadaanSubathon(sub,store.account.language);
  const alasanMenungguLagu=!overlayTerhubung
    ? T('Overlay belum terhubung di browser ini. Buka overlay supaya lagu tampil.',
        'Overlay is not connected in this browser yet. Open the overlay so the song can show.')
    : songPausedByVideo(store)
      ? T('Lagu berhenti sementara karena video diputar.','Song is paused while a video plays.')
      : T('Menunggu giliran tampil di overlay.','Waiting for its turn on the overlay.');
  const jedaManualLagu=!!store.control.song.paused;
  const jedaVideoLagu=songPausedByVideo(store);
  const alasanJedaVideo=T('Lagu sudah berhenti sementara karena video diputar.','Song is already paused while a video plays.');
  const alasanMenunggu=store.control.queuePaused
    ? T('Antrean dijeda. Nyalakan Antrean berjalan untuk memutarnya.',
        'Queue is paused. Turn Queue running on to play it.')
    : !overlayTerhubung
      ? T('Overlay belum terhubung di browser ini. Buka overlay supaya gift tampil.',
          'Overlay is not connected in this browser yet. Open the overlay so the gift can show.')
      : T('Menunggu giliran tampil di overlay.',
          'Waiting for its turn on the overlay.');
  const umurGift=q=>{
    const sejak=q.heldAt||q.createdAt||Date.now();
    const menit=Math.max(0,Math.floor((Date.now()-sejak)/60000));
    if(menit<1) return T('baru masuk','just arrived');
    if(menit<60) return T(`menunggu ${menit} menit`,
      `waiting ${menit} minute${menit===1?'':'s'}`);
    const jam=Math.floor(menit/60);
    if(!(menit%60)) return T(`menunggu ${jam} jam`,
      `waiting ${jam} hour${jam===1?'':'s'}`);
    return T(`menunggu ${jam} jam ${menit%60} menit`,
      `waiting ${jam} hour${jam===1?'':'s'} ${menit%60} minute${menit%60===1?'':'s'}`);
  };
  const jamMasuk=q=>q.createdAt
    ? new Date(q.createdAt).toLocaleTimeString(en?'en-GB':'id-ID',
        {hour:'2-digit',minute:'2-digit'}) : '—';
  const efekSetujui=q=>{
    const efek=[];
    // v222/v224 Kelayakan ditentukan saat gift masuk:
    // masuk saat mati tidak ditambahkan belakangan, masuk
    // saat aktif tetap terhitung sesudah disetujui walau
    // Milestone sedang mati saat persetujuan.
    const keadaanMilestone=keadaanMilestoneGiftDitahan(store,q);
    if(keadaanMilestone==='sesudah-disetujui')
      efek.push(`+${rp(q.amount)} Milestone`);
    else if(keadaanMilestone==='masuk-saat-mati')
      efek.push(T('tidak menambah Milestone (masuk saat mati)',
        'does not add to Milestone (arrived while off)'));
    else if(keadaanMilestone==='sebelum-reset')
      efek.push(T('tidak menambah Milestone (masuk sebelum Reset)',
        'does not add to Milestone (arrived before Reset)'));
    // v266 Janji Kontrol jujur apa pun urutan setujui:
    // snapshot bukti cocok yang berlaku; tanpa snapshot
    // dan lewat/rusak tidak dijanjikan menambah; jatah
    // maksimal yang diperebutkan gift ditahan lain disebut
    // "sampai", urutan setujui menentukan dapatnya.
    const snapSub=normalkanSnapshotSubathon(q.subathonSnapshot);
    const snapRusak=q.subathonSnapshot!==undefined
      &&q.subathonSnapshot!==null&&!snapSub;
    const aturanGift=(gift)=>{
      const snap=normalkanSnapshotSubathon(
        gift.subathonSnapshot);
      if(snap)return snap.eligible
        &&snap.periodId===(sub.periodId||1)?snap:null;
      if(gift.subathonSnapshot!==undefined
          &&gift.subathonSnapshot!==null)return null;
      if(gift.subathonLewat)return null;
      return sub.enabled?{ruleAmount:sub.ruleAmount,
        ruleMinutes:sub.ruleMinutes,
        maxAddedMinutes:sub.maxAddedMinutes}:null;
    };
    const detikDengan=(terpakai,aturan,amount)=>
      subathonAddedSeconds({...store,subathon:{
        ...store.subathon,addedSeconds:terpakai}},
        amount,aturan);
    const janjiSubathon=(aturan)=>{
      const sendiri=detikDengan(
        store.subathon.addedSeconds||0,aturan,q.amount);
      // Total permintaan semua gift ditahan yang layak:
      // bila melebihi jatah maksimal tersisa, janji per
      // kartu hanya "sampai", bukan angka pasti.
      // v267 Permintaan dihitung tanpa batas maksimal:
      // dua gift sama-sama minta jatah terakhir disebut
      // berebut, bukan sama-sama dijanjikan pasti.
      // Gift terbayar belum redeem ikut memperebutkan.
      let totalMinta=0,adaPesaing=false;
      const penuntut=[...held,
        ...Object.values(store.links||{})
          .filter(l=>l.status==='terbayar'&&l.code
            &&store.codes?.[l.code]
            &&!store.codes[l.code].used
            &&store.codes[l.code].expiresAt>Date.now())
          .map(l=>({id:'link:'+l.id,amount:l.amount,
            subathonSnapshot:l.subathonSnapshot,
            subathonLewat:l.subathonLewat}))];
      for(const lain of penuntut){
        const aturanLain=aturanGift(lain);
        if(!aturanLain)continue;
        const minta=detikDengan(0,
          {...aturanLain,maxAddedMinutes:0},lain.amount);
        totalMinta+=minta;
        if(lain.id!==q.id&&minta>0)adaPesaing=true;
      }
      const maks=aturan?.maxAddedMinutes||0;
      const jatah=maks>0?Math.max(0,maks*60
        -(store.subathon.addedSeconds||0)):Infinity;
      const berebut=adaPesaing&&totalMinta>jatah;
      if(sendiri>0)return berebut
        ?T(`menambah sampai +${formatDurasiPanjang(sendiri,en?'en':'id')} Subathon (urutan setujui menentukan jatah maksimal)`,
          `adds up to +${formatDurasiPanjang(sendiri,'en')} Subathon (approval order decides the maximum allowance)`)
        :`+${formatDurasiPanjang(sendiri,en?'en':'id')} Subathon`;
      if(detikDengan(store.subathon.addedSeconds||0,
          {...aturan,maxAddedMinutes:0},q.amount)<=0)
        return T('tidak menambah Subathon (pembulatan 0)',
          'does not add Subathon time (rounds to 0)');
      return T('tidak menambah Subathon (maksimal gift penuh)',
        'does not add Subathon time (gift maximum full)');
    };
    if(snapRusak||q.subathonLewat&&!snapSub)
      efek.push(T('tidak menambah Subathon (masuk saat mati)',
        'does not add Subathon time (arrived while off)'));
    else if(snapSub){
      if(!snapSub.eligible)
        efek.push(T('tidak menambah Subathon (masuk saat mati)',
          'does not add Subathon time (arrived while off)'));
      else if(snapSub.periodId!==(sub.periodId||1))
        efek.push(T('tidak menambah Subathon (masuk sebelum Reset)',
          'does not add Subathon time (arrived before Reset)'));
      else efek.push(janjiSubathon(snapSub));
    }else if(sub.enabled){
      efek.push(janjiSubathon({ruleAmount:sub.ruleAmount,
        ruleMinutes:sub.ruleMinutes,
        maxAddedMinutes:sub.maxAddedMinutes}));
    }
    return efek.length
      ? T('Sesudah disetujui: ','After approval: ')+efek.join(' · ')
      : T('Sesudah disetujui masuk antrean.',
          'After approval it enters the queue.');
  };
  const heldHtmlKontrol=`<section class="kontrol-section kontrol-held-column" aria-label="${T('Gift besar menunggu persetujuan','Large gifts awaiting approval')}">
        <div class="kontrol-held-head"><h2>${T('Gift besar menunggu persetujuan','Large gifts awaiting approval')}</h2></div>
        ${held.length?`<div class="kontrol-held-scroll" role="region" tabindex="0" aria-label="${T('Daftar gift besar menunggu persetujuan, bisa digeser','Large gifts awaiting approval, scrollable')}">${held.map(q=>{
          const jenis=q.tab==='lagu'?T('Lagu','Song'):q.tab==='video'?'Video':T('Pesan','Message');
          const judul=q.tab==='lagu'?songTitleArtist(q,store.account.language)
            :q.tab==='video'?(namaBisaDibacakan(q.title)?q.title:T('Video dari link ','Video from ')+mediaPlatformLabel(q.mediaLink)):'';
          const batas=q.amount>store.settings.autoplayLimit
            ? `${T('Di atas batas','Above the limit')} ${rp(store.settings.autoplayLimit)}`
            : q.heldLimit
              ? `${T('Ditahan sejak batas','Held since the limit was')} ${rp(q.heldLimit)} · ${T('tetap perlu persetujuan','approval still required')}`
              : T('Menunggu persetujuan','Awaiting approval');
          const namaAsli=q.anonymous&&q.realName&&q.realName!==q.name
            ? `<div class="kontrol-gift-detail">${T('Nama asli','Real name')}: <b>${esc(q.realName)}</b> (${T('tampil Anonim di overlay','shown as Anonymous on the overlay')})</div>`:'';
          const email=q.hideEmail
            ? T('Email disembunyikan penonton','Email hidden by viewer')
            : q.email?esc(q.email):T('Email tidak tercatat','Email not recorded');
          return `<div class="kontrol-gift-card">
          <div class="kontrol-gift-top"><div class="kontrol-gift-amount">${rp(q.amount)} <span class="kontrol-gift-from">${T('dari','from')} <b>${esc(q.name)}</b></span></div>
          <span class="kontrol-gift-limit">${batas}</span></div>
          ${judul?`<div class="kontrol-gift-detail"><b>${esc(judul)}</b></div>`:''}
          ${namaAsli}
          <div class="kontrol-gift-detail">${jenis}${q.tab!=='teks'?` · ${T('durasi','duration')} ${formatDurasiMenitDetik(q.durationSeconds||0,en?'en':'id')}`:''} · ${T('masuk','received')} ${jamMasuk(q)} · ${umurGift(q)} · ${email}</div>
          ${q.tab!=='teks'&&linkManualAman(q.mediaLink)?`<div class="kontrol-gift-detail">${esc(mediaPlatformLabel(q.mediaLink))} · <a href="${esc(linkManualAman(q.mediaLink)||'#')}" target="_blank" rel="noopener noreferrer" aria-label="${T('Buka','Open')} ${q.tab==='lagu'?T('link lagu','song link'):T('link video','video link')} ${T('dari','from')} ${esc(q.name)}">${q.tab==='lagu'?T('Buka link lagu','Open song link'):T('Buka link video','Open video link')}</a></div>`:''}
          ${kontrolManualLinkHtml(q,store.account.language)}
          ${kontrolMessageHtml(q.message,true,store.account.language)}
          ${catatanEmojiLamaHtml(q,store.account.language)}
          <p class="kontrol-gift-note">${jenis} ${q.tab==='teks'?T('belum tampil','not shown yet'):T('belum diputar','not played yet')}. ${T('Periksa uang masuk dulu.','Check the money arrived first.')} ${efekSetujui(q)}</p>
          <label class="kontrol-gift-check check"><input type="checkbox" data-approve-check="${esc(q.id)}"><span>${T('Sudah kuperiksa, uangnya masuk','I checked, the money arrived')}</span></label>
          <div class="kontrol-gift-btns">
            <button class="btn" type="button" data-approve="${esc(q.id)}" disabled title="${T('Centang dulu sesudah memeriksa uang masuk.','Tick the box after checking the money arrived.')}" aria-label="${T('Setujui gift besar','Approve large gift')} ${rp(q.amount)} ${T('dari','from')} ${esc(q.name)}">${kontrolIcon('setujui')}${T('Setujui','Approve')}</button>
            <button class="btn ghost kontrol-report" type="button" data-report="${esc(q.id)}" aria-label="${T('Laporkan gift besar','Report large gift')} ${rp(q.amount)} ${T('dari','from')} ${esc(q.name)}">${kontrolIcon('laporkan')}${T('Laporkan','Report')}</button>
          </div></div>`;}).join('')}</div><p class="kontrol-scroll-hint" data-scroll-hint hidden>${T('Geser ke bawah untuk melihat berikutnya','Scroll down to see more')}</p>`:`<p class="kontrol-held-empty">${T('Tidak ada gift besar ditahan.','No large gifts held.')}</p>`}
      </section>`;
  const statusBaris=[
    overlayTerhubung
      ? T('Overlay terhubung di browser ini','Overlay connected in this browser')
      : T('Overlay belum terhubung di browser ini','Overlay not connected in this browser'),
    store.control.queuePaused
      ? T('Antrean dijeda manual','Queue paused manually')
      : T('Antrean berjalan','Queue running')
  ].join(' · ');
  const terakhir=terakhirKontrol(store,current?current.id:null);
  const ttsFase=playing&&playing.tab==='video'
    &&ttsSebelumVideoGift(store,playing)
    &&ttsEligible(store,playing)&&playing.message&&!playing.videoStartedAt;
  const ttsSesudahFase=playing&&playing.tab==='video'
    &&!ttsSebelumVideoGift(store,playing)
    &&ttsEligible(store,playing)&&playing.message;
  const pesanTts=playing&&playing.tab==='teks'
    &&ttsEligible(store,playing)&&playing.message;
  return `<div class="kontrol-mobile-head"><span class="brand-dot"></span>Cekringan</div>
  <section class="card kontrol-card ${kelasAksenEkstrem(store.settings)}" style="--alert-accent:${aksenTampilan(store.settings)}"><div class="kontrol-body">
    <div class="kontrol-head-row"><h1 class="page-title">${T('Kontrol Live','Live Control')}</h1>${contoh?`<span class="kontrol-contoh">${T('data contoh','example data')}</span>`:''}</div>
    <div class="kontrol-summary">
      <div class="kontrol-stat"><span class="kontrol-stat-label">${T('Antrean utama','Main queue')}</span>${(()=>{const info=infoAntrean(store,'teks',Date.now(),contoh);const bagian=[];if(playing)bagian.push(T('1 gift sedang diputar','1 gift now playing'));else if(current)bagian.push(T('termasuk 1 menunggu tampil','including 1 waiting to show'));if(info.heldCount)bagian.push(`${info.heldCount} ${en?(info.heldCount===1?'large gift held':'large gifts held'):'gift besar ditahan'}`);if(info.unpaidCount)bagian.push(`${info.unpaidCount} ${en?(info.unpaidCount===1?'unpaid link':'unpaid links'):'link belum dibayar'}`);if(info.paidReservedCount)bagian.push(`${info.paidReservedCount} ${en?(info.paidReservedCount===1?'paid gift not queued yet':'paid gifts not queued yet'):'gift terbayar belum masuk'}`);return `<b>${info.waitingCount} ${en?(info.waitingCount===1?'gift waiting':'gifts waiting'):'gift menunggu'}</b><span class="kontrol-stat-note">${bagian.length?bagian.join(' · '):T('kosong','empty')}</span>`;})()}</div>
      <div class="kontrol-stat"><span class="kontrol-stat-label">${T('Antrean lagu','Song queue')}</span>${store.settings.songOn?(()=>{const info=infoAntrean(store,'lagu',Date.now(),contoh);const bagian=[];if(songPlaying)bagian.push(songPausedByVideo(store)&&store.control.song.paused?T('1 lagu dijeda streamer, video juga diputar','1 song paused by streamer, a video is also playing'):songPausedByVideo(store)?T('1 lagu berhenti sementara, video diputar','1 song paused while a video plays'):store.control.song.paused?T('1 lagu dijeda (sedang diputar)','1 song paused (now playing)'):T('1 lagu sedang diputar','1 song now playing'));else if(song)bagian.push(T('termasuk 1 menunggu tampil','including 1 waiting to show'));if(info.heldCount)bagian.push(`${info.heldCount} ${en?(info.heldCount===1?'large gift held':'large gifts held'):'gift besar ditahan'}`);if(info.unpaidCount)bagian.push(`${info.unpaidCount} ${en?(info.unpaidCount===1?'unpaid link':'unpaid links'):'link belum dibayar'}`);if(info.paidReservedCount)bagian.push(`${info.paidReservedCount} ${en?(info.paidReservedCount===1?'paid gift not queued yet':'paid gifts not queued yet'):'gift terbayar belum masuk'}`);return `<b>${info.waitingCount} ${en?(info.waitingCount===1?'song waiting':'songs waiting'):'lagu menunggu'}</b><span class="kontrol-stat-note">${bagian.length?bagian.join(' · '):T('kosong','empty')}</span>`;})():(()=>{const info=infoAntrean(store,'lagu',Date.now(),contoh);const bagian=[];if(info.waitingCount)bagian.push(`${info.waitingCount} ${en?(info.waitingCount===1?'song waiting':'songs waiting'):'lagu menunggu'}`);if(songPlaying)bagian.push(T('1 lagu sedang diputar','1 song now playing'));if(info.heldCount)bagian.push(`${info.heldCount} ${en?(info.heldCount===1?'large gift held':'large gifts held'):'gift besar ditahan'}`);if(info.unpaidCount)bagian.push(`${info.unpaidCount} ${en?(info.unpaidCount===1?'unpaid link':'unpaid links'):'link belum dibayar'}`);if(info.paidReservedCount)bagian.push(`${info.paidReservedCount} ${en?(info.paidReservedCount===1?'paid gift not queued yet':'paid gifts not queued yet'):'gift terbayar belum masuk'}`);return `<b>${T('Belum aktif','Off')}</b><span class="kontrol-stat-note">${bagian.length?bagian.join(' · ')+' · ':''}${T('aktifkan di Overlay Lagu','turn on in Song overlay')}</span>`;})()}</div>
      ${held.length?`<button type="button" class="kontrol-stat warn kontrol-stat-lompat" data-buka-kontrol-tab="video" aria-label="${held.length} ${en?(held.length===1?'large gift held, open the Messages & Video tab to approve':'large gifts held, open the Messages & Video tab to approve'):T('gift besar ditahan, buka tab Pesan & Video untuk menyetujui','')}"><span class="kontrol-stat-label">${T('Gift besar ditahan (utama + lagu)','Large gifts held (main + song)')}</span><b>${held.length} ${en?(held.length===1?'gift':'gifts'):'gift'} ›</b><span class="kontrol-stat-note">${T('menunggu persetujuan','awaiting approval')}</span></button>`
        :`<div class="kontrol-stat"><span class="kontrol-stat-label">${T('Gift besar ditahan (utama + lagu)','Large gifts held (main + song)')}</span><b>0 ${en?'gifts':'gift'}</b><span class="kontrol-stat-note">${T('tidak ada','none')}</span></div>`}
      <div class="kontrol-stat"><span class="kontrol-stat-label">TTS</span><b>${store.settings.ttsOn?T('Nyala','On'):T('Mati','Off')}</b><span class="kontrol-stat-note">${T('minimal','minimum')} ${rp(store.settings.minTts)}</span></div>
    </div>
    <p class="kontrol-status-line" role="status" aria-live="polite">${statusBaris}</p>
    <div class="kontrol-tabs" role="tablist" aria-label="${T('Kontrol Live','Live Control')}">${tabBtn('video',T('Pesan & Video','Messages & Video'))}${tabTampil.includes('lagu')?tabBtn('lagu',T('Lagu','Song')):''}${tabTampil.includes('milestone')?tabBtn('milestone','Milestone'):''}${tabTampil.includes('subathon')?tabBtn('subathon','Subathon'):''}</div>
    ${panel('video',`
      <label class="toggle-row kontrol-queue-toggle"><span>${T('Antrean berjalan','Queue running')}</span>${switchHtml('queueRunning',!store.control.queuePaused,'data-queue-toggle')}</label>
      ${store.control.queuePaused?`<p class="kontrol-pause-note">${store.control.queuePauseReason==='stop'
        ?T('Antrean dijeda sesudah Stop. Nyalakan Antrean berjalan untuk memutar gift berikutnya.','Queue paused after Stop. Turn Queue running on to play the next gift.')
        :T('Antrean dijeda manual. Gift yang masuk menunggu sampai Antrean berjalan dinyalakan.','Queue paused manually. Incoming gifts wait until Queue running is turned on.')}</p>`:''}
      <section class="kontrol-section kontrol-playing-section">
        ${playing?`<h2>${playing.tab==='video'?T('Video sedang diputar','Video playing'):T('Pesan sedang tampil','Message showing')}</h2>`
          :current?`<h2>${current.tab==='video'?T('Video menunggu tampil','Video waiting to show'):T('Pesan menunggu tampil','Message waiting to show')}</h2>`
          :`<h2>${T('Tidak ada gift diputar','No gift playing')}</h2>`}
        ${current?`<p><b>${esc(current.name)} ${T('mengirim','sent')} ${rp(current.amount)}</b>${playing
            ?ttsFase?` · ${T('pesan dibacakan dulu, video belum mulai','message is being read first, video not started yet')}`
            :ttsSesudahFase?` · ${T('pesan dibacakan sesudah video','message will be read after the video')} · ${T('sisa','remaining')} <span data-sisa-main>${formatSisa(sisaMain)}</span>${current.durationSeconds?` ${T('dari','of')} ${formatSisa(current.durationSeconds)}`:''}`
            :pesanTts?` · ${T(`tampil ${durasiPesanGift(current,store.settings)} detik; bila TTS lebih lama, sampai TTS selesai + 2 detik`,`shown for ${durasiPesanGift(current,store.settings)} seconds; if TTS takes longer, until TTS finishes + 2 seconds`)}`
            :` · ${T('sisa','remaining')} <span data-sisa-main>${formatSisa(sisaMain)}</span>${current.durationSeconds?` ${T('dari','of')} ${formatSisa(current.durationSeconds)}`:''}`
            :current.durationSeconds?` · ${formatSisa(current.durationSeconds)}`:''}</p>
        ${!playing?`<p class="kontrol-pause-note">${alasanMenunggu}</p>`:''}
        ${kontrolMessageHtml(current.message,false,store.account.language)}
        ${current.tab==='video'
          ?`<div class="media-wrap kontrol-media" data-current-id="${esc(current.id)}" data-refresh="${store.control.refreshNonce}">${playing&&ttsFase
              ?`<div class="video media-fallback">♪<span>${T('Pesan dibacakan dulu, video belum mulai','Message is being read first, video not started yet')}</span></div>`
              :playing&&ttsSesudahFase&&sisaMain<=0
              ?`<div class="video media-fallback">♪<span>${T('Pesan sedang dibacakan sesudah video','Message is being read after the video')}</span></div>`
              :playing
              ?mediaEmbedHtml(current,true,'main-frame',{role:'kontrol-preview',refreshNonce:store.control.refreshNonce,startSeconds:lewatMain,autoplay:!store.control.paused})
              :`<div class="video media-fallback">▶<span>${store.control.queuePaused?T('Video menunggu antrean dinyalakan','Video waiting for the queue to be turned on'):T('Video menunggu overlay dibuka','Video waiting for the overlay to open')}</span></div>`}</div>
            <p class="hint">${esc(mediaPlatformLabel(current.mediaLink))} · <a href="${esc(linkManualAman(current.mediaLink)||'#')}" target="_blank" rel="noopener noreferrer">${T('Buka link video','Open video link')}</a>${parseMediaLink(current.mediaLink)?.kind==='tiktok-pendek'?` · ${T('link pendek belum bisa diputar otomatis, perlu server untuk membuka redirect-nya','short links cannot autoplay yet; a server is needed to resolve the redirect')}`:''}</p>${kontrolManualLinkHtml(current,store.account.language)}`
           :kontrolManualLinkHtml(current,store.account.language)}`
        :`<p>${(()=>{const info=infoAntrean(store,'teks',Date.now(),contoh);const bagian=[];if(info.heldCount)bagian.push(`${info.heldCount} ${en?(info.heldCount===1?'large gift held':'large gifts held'):'gift besar ditahan'}`);if(info.unpaidCount)bagian.push(`${info.unpaidCount} ${en?(info.unpaidCount===1?'unpaid link':'unpaid links'):'link belum dibayar'}`);if(info.paidReservedCount)bagian.push(`${info.paidReservedCount} ${en?(info.paidReservedCount===1?'paid gift not queued yet':'paid gifts not queued yet'):'gift terbayar belum masuk'}`);return bagian.length?T('Belum ada gift yang bisa tampil. Slot sudah terambil: ','No gift can show yet. Slots already taken: ')+bagian.join(' · ')+'.':T('Antrean kosong. Gift yang masuk akan tampil di sini.','Queue is empty. Incoming gifts will appear here.');})()}</p>`}
        ${current&&current.tab==='teks'?`<div class="kontrol-vgrid kontrol-msg-grid">
          ${store.control.paused&&playing
            ?btn('lanjut-pesan',T('Lanjut pesan','Resume message'),'play',true,false,{toggle:true})
            :btn('pause-pesan','Pause','pause',false,!playing,{toggle:true,reason:T('Pesan belum tampil di overlay.','Message is not showing on the overlay yet.')})}
          ${btn('baca-ulang',T('Ulangi','Repeat'),'baca',false,!playing||!ttsEligible(store,current)||(current.ttsStartedAt&&!current.ttsFinishedAt),{reason:!playing?T('Pesan belum tampil di overlay.','Message is not showing yet.'):(current.ttsStartedAt&&!current.ttsFinishedAt)?T('Suara pesan sedang dibacakan.','Message voice is already reading.'):T('Gift ini tidak berhak suara pesan.','This gift is not eligible for message voice.')})}
          ${btn('skip','Skip','skip',false,!playing,{reason:T('Pesan belum tampil di overlay.','Message is not showing yet.')})}
        </div>
        ${playing&&store.control.paused?`<p class="kontrol-pause-note">${T('Pesan dijeda di overlay. Baca dengan santai, pencet Lanjut pesan untuk meneruskan.','Message paused on the overlay. Read it calmly, then press Resume message.')}</p>`:''}`
        :current?`<div class="kontrol-vgrid">
          ${btn('pause','Pause','pause',!!playing&&store.control.paused,!playing||store.control.paused,{toggle:true,reason:!playing?alasanMenunggu:T('Video sudah dijeda.','Video is already paused.')})}${btn('play','Play','play',!!playing&&!store.control.paused,!playing||!store.control.paused,{toggle:true,reason:!playing?alasanMenunggu:T('Video sedang berjalan.','Video is already playing.')})}${btn('skip','Skip','skip',false,!playing,{reason:alasanMenunggu})}${btn('stop','Stop','stop',false,!playing,{reason:alasanMenunggu})}
          ${btn('mute','Mute','mute',store.control.muted,false,{toggle:true,ariaLabel:T('Mute video','Mute video')})}${btn('blur','Blur','blur',store.control.blur,false,{toggle:true})}${btn('refresh','Refresh','refresh',false,!playing,{reason:alasanMenunggu})}${btn('baca-ulang',T('Ulangi','Repeat'),'baca',false,!playing||!ttsEligible(store,current)||(current.ttsStartedAt&&!current.ttsFinishedAt),{reason:!playing?alasanMenunggu:(current.ttsStartedAt&&!current.ttsFinishedAt)?T('Suara pesan sedang dibacakan.','Message voice is already reading.'):T('Gift ini tidak berhak suara pesan.','This gift is not eligible for message voice.')})}
        </div>`:''}
        ${terakhir?(()=>{ const item=terakhir.item;
          return terakhir.jenis==='pesan'
            ? `<div class="kontrol-last-msg kontrol-qitem">${kontrolLastSymbolHtml('baca','msg')}<div class="kontrol-qmain"><div class="kontrol-qtop"><span class="kontrol-qwho"><span class="kontrol-qtype">${T('Pesan terakhir','Last message')}</span><span class="kontrol-qfrom">${T('dari','from')} <b>${esc(item.name)}</b></span></span><span class="kontrol-qamount">${rp(item.amount)}<span>${T(`tampil min. ${durasiPesanGift(item,store.settings)} detik`,`shown min. ${durasiPesanGift(item,store.settings)} seconds`)}</span></span></div>${item.message?`<div class="kontrol-qmsg">“${esc(item.message)}”</div>`:''}${kontrolManualLinkHtml(item,store.account.language)}${btn('baca-ulang-terakhir',T('Ulangi','Repeat'),'baca',false,!ttsEligible(store,item)||!!playing||!!store.overlayTest,{reason:playing?T('Gift lain sedang tampil. Tunggu selesai dulu.','Another gift is showing. Wait for it to finish.'):store.overlayTest?T('Tes overlay sedang berjalan.','Overlay test is running.'):T('Gift ini tidak berhak suara pesan.','This gift is not eligible for message voice.')})}</div></div>`
            : `<div class="kontrol-last-video kontrol-qitem">${kontrolLastSymbolHtml('play','video')}<div class="kontrol-qmain"><div class="kontrol-qtop"><span class="kontrol-qwho"><span class="kontrol-qtype">${T('Video terakhir','Last video')}</span><span class="kontrol-qfrom">${T('dari','from')} <b>${esc(item.name)}</b></span></span><span class="kontrol-qamount">${rp(item.amount)}<span>${T('durasi','duration')} ${formatDurasiMenitDetik(item.durationSeconds||0,en?'en':'id')}</span></span></div>${item.message?`<div class="kontrol-qmsg">“${esc(item.message)}”</div>`:''}${linkManualAman(item.mediaLink)?`<div class="kontrol-qmedia">${esc(mediaPlatformLabel(item.mediaLink))} · <a href="${esc(linkManualAman(item.mediaLink)||'#')}" target="_blank" rel="noopener noreferrer">${T('Buka link video','Open video link')}</a></div>`:''}${kontrolManualLinkHtml(item,store.account.language)}${btn('putar-ulang-video-terakhir',T('Putar ulang','Replay'),'kembali')}</div></div>`; })():''}
      </section>
      ${heldHtmlKontrol}
      <section class="kontrol-section kontrol-next-section">
        <h2>${T('Antrean berikutnya','Up next')}</h2>
        ${waiting.length?`<div class="kontrol-queue kontrol-queue-scroll" role="region" tabindex="0" aria-label="${T('Antrean berikutnya, bisa digeser','Up next, scrollable')}">${waiting.map((q,i)=>kontrolQueueItemHtml(q,i,{language:store.account.language})).join('')}</div><p class="kontrol-scroll-hint" data-scroll-hint hidden>${T('Geser ke bawah untuk melihat berikutnya','Scroll down to see more')}</p>`
        :`<p>${T('Antrean berikutnya kosong.','Nothing up next.')}</p>`}
      </section>`)}
    ${panel('lagu',`
      <section class="kontrol-section kontrol-first">
        <div class="kontrol-song-card">
        <h2>${songPlaying?(songPausedByVideo(store)&&store.control.song.paused?T('Lagu dijeda streamer, video juga diputar','Song paused by streamer, a video is also playing'):songPausedByVideo(store)?T('Lagu berhenti sementara, video diputar','Song paused while a video plays'):store.control.song.paused?T('Lagu dijeda','Song paused'):T('Lagu sedang diputar','Song playing')):song?T('Lagu menunggu tampil','Song waiting to show'):T('Tidak ada lagu diputar','No song playing')}</h2>
        ${held.some(q=>q.tab==='lagu')?`<p class="kontrol-pause-note"><button type="button" class="kontrol-lompat-held" data-buka-kontrol-tab="video">${held.filter(q=>q.tab==='lagu').length} ${en?(held.filter(q=>q.tab==='lagu').length===1?'large song gift is':'large song gifts are')+' awaiting approval in the Messages & Video tab, not in the song queue yet. ›':T('gift besar lagu menunggu persetujuan di tab Pesan & Video, belum masuk antrean lagu. ›','')}</button></p>`:''}
        ${song?`<div class="kontrol-song-now"><div class="kontrol-song-row"><div class="cover">♪</div>
          <div class="kontrol-song-main"><div class="kontrol-song-title">${esc(songTitleArtist(song,store.account.language))}</div>
          <div class="kontrol-song-from">${T('dari','from')} <b>${esc(song.name)}</b>${songPausedByVideo(store)?` · ${T('berhenti sementara, video diputar','paused while a video plays')}`:store.control.song.paused?` · ${T('dijeda','paused')}`:''}${store.control.song.muted?' · '+(songPlaying?T('bisu','muted'):T('mute disiapkan, berlaku saat lagu mulai','mute prepared, applies when the song starts')):''}</div></div>
          <span class="kontrol-qamount">${rp(song.amount)}<span>${T('durasi','duration')} ${formatDurasiMenitDetik(song.durationSeconds||0,en?'en':'id')}</span></span></div>
          <div class="kontrol-song-timer">${songPlaying?`<span>${T('Sisa','Remaining')} <b data-sisa-song>${formatSisa(sisaSong)}</b></span><span>${T('dari','of')} ${formatSisa(song.durationSeconds)}</span>`:`<span>${T('Durasi','Duration')} <b>${formatSisa(song.durationSeconds)}</b></span><span>${T('belum mulai','not started yet')}</span>`}</div>
          <div class="kontrol-song-progress" role="progressbar" aria-label="${T('Kemajuan lagu','Song progress')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${kemajuanLagu(song,store.control.song.paused||songPausedByVideo(store))}" aria-valuetext="${kemajuanLagu(song,store.control.song.paused||songPausedByVideo(store))}%"><span data-song-progress style="width:${kemajuanLagu(song,store.control.song.paused||songPausedByVideo(store))}%"></span></div>
          ${song.message?`<div class="kontrol-qmsg">“${esc(song.message)}”</div>`:''}
          ${linkManualAman(song.mediaLink)?`<p class="hint">${esc(mediaPlatformLabel(song.mediaLink))} · <a href="${esc(linkManualAman(song.mediaLink)||'#')}" target="_blank" rel="noopener noreferrer">${T('Buka link lagu','Open song link')}</a>${parseMediaLink(song.mediaLink)?.kind==='tiktok-pendek'?` · ${T('link pendek belum bisa diputar otomatis, perlu server untuk membuka redirect-nya','short links cannot autoplay yet; a server is needed to resolve the redirect')}`:''}</p>`:''}
          ${kontrolManualLinkHtml(song,store.account.language)}
          ${!songPlaying?`<button class="btn ghost btn-small kontrol-skip-waiting" type="button" data-song-skip-waiting="${esc(song.id)}" aria-label="${T('Lewati lagu','Skip song')} ${esc(songTitleArtist(song,store.account.language))} ${T('dari','from')} ${esc(song.name)}">${T('Lewati','Skip')}</button>`:''}
          ${!songPlaying?`<p class="kontrol-pause-note">${alasanMenungguLagu}</p>`:''}
          ${songPlaying&&sisaSong<=0&&!overlayTerhubung?`<p class="kontrol-pause-note">${T('Overlay tidak terhubung di browser ini, jadi lagu bisa berhenti di 0:00. Buka overlay lagi.','Overlay is not connected in this browser, so the song can stick at 0:00. Open the overlay again.')}</p>`:''}
          </div>`
        :`<p>${(()=>{const info=infoAntrean(store,'lagu',Date.now(),contoh);const bagian=[];if(info.heldCount)bagian.push(`${info.heldCount} ${en?(info.heldCount===1?'large gift held':'large gifts held'):'gift besar ditahan'}`);if(info.unpaidCount)bagian.push(`${info.unpaidCount} ${en?(info.unpaidCount===1?'unpaid link':'unpaid links'):'link belum dibayar'}`);if(info.paidReservedCount)bagian.push(`${info.paidReservedCount} ${en?(info.paidReservedCount===1?'paid gift not queued yet':'paid gifts not queued yet'):'gift terbayar belum masuk'}`);return bagian.length?T('Belum ada lagu yang bisa diputar. Slot sudah terambil: ','No song can play yet. Slots already taken: ')+bagian.join(' · ')+'.':T('Belum ada lagu.','No songs yet.');})()}</p>`}
        <div class="kontrol-song-grid kontrol-song-grid-5">
          ${songBtn('pause','Pause',!!songPlaying&&jedaManualLagu,!songPlaying||jedaManualLagu||jedaVideoLagu,{toggle:true,reason:!songPlaying?(song?alasanMenungguLagu:T('Belum ada lagu.','No songs yet.')):jedaVideoLagu?alasanJedaVideo:T('Lagu sudah dijeda.','Song is already paused.')})}${songBtn('play','Play',!!songPlaying&&!jedaManualLagu&&!jedaVideoLagu,!songPlaying||!jedaManualLagu,{toggle:true,reason:!songPlaying?(song?alasanMenungguLagu:T('Belum ada lagu.','No songs yet.')):jedaVideoLagu&&!jedaManualLagu?alasanJedaVideo:T('Lagu sedang berjalan.','Song is already playing.')})}${songBtn('skip','Skip',false,!songPlaying,{reason:song?alasanMenungguLagu:T('Belum ada lagu.','No songs yet.')})}
          ${songBtn('mute','Mute',store.control.song.muted,!song,{toggle:true,reason:T('Belum ada lagu.','No songs yet.')})}${songBtn('refresh','Refresh',false,!songPlaying,{reason:song?alasanMenungguLagu:T('Belum ada lagu.','No songs yet.')})}
        </div>${songPlaying?`<p class="hint">${T('Refresh memutar lagu ini lagi dari awal dan timernya ikut dari awal.','Refresh restarts this song and its timer from the beginning.')}</p>`:''}
        ${(()=>{ const terakhirLagu=laguTerakhir(store);
          return terakhirLagu?`<div class="kontrol-last-song kontrol-qitem">${kontrolLastSymbolHtml('lagu','song')}<div class="kontrol-qmain"><div class="kontrol-qtop"><span class="kontrol-qwho"><span class="kontrol-qtype">${T('Lagu terakhir','Last song')}</span><span class="kontrol-qtitle">${esc(songTitleArtist(terakhirLagu,store.account.language))}</span><span class="kontrol-qfrom">${T('dari','from')} <b>${esc(terakhirLagu.name)}</b></span></span><span class="kontrol-qamount">${rp(terakhirLagu.amount)}<span>${T('durasi','duration')} ${formatDurasiMenitDetik(terakhirLagu.durationSeconds||0,en?'en':'id')}</span></span></div>${terakhirLagu.message?`<div class="kontrol-qmsg">“${esc(terakhirLagu.message)}”</div>`:''}${linkManualAman(terakhirLagu.mediaLink)?`<div class="kontrol-qmedia">${esc(mediaPlatformLabel(terakhirLagu.mediaLink))} · <a href="${esc(linkManualAman(terakhirLagu.mediaLink)||'#')}" target="_blank" rel="noopener noreferrer">${T('Buka link lagu','Open song link')}</a></div>`:''}${kontrolManualLinkHtml(terakhirLagu,store.account.language)}${songBtn('kembali',T('Kembali','Previous'),false,false,{ariaLabel:T('Kembali, putar lagu terakhir ','Previous, play the last song ')+songTitleArtist(terakhirLagu,store.account.language)})}<p class="hint">${songPlaying?T('Kembali memutar lagu terakhir sekarang; lagu yang sedang diputar kembali mengantre di depan.','Previous plays the last song now; the song playing goes back to the front of the queue.'):song?T('Kembali memutar lagu terakhir sekarang, melompati lagu yang menunggu.','Previous plays the last song now, skipping the waiting song.'):T('Kembali memutar lagu terakhir sekarang.','Previous plays the last song now.')}</p></div></div>`
          :`<div class="kontrol-last-song kontrol-qitem">${kontrolLastSymbolHtml('lagu','song')}<div class="kontrol-qmain"><span class="kontrol-qtype">${T('Lagu terakhir','Last song')}</span><p class="kontrol-last-song-empty">${T('Belum ada lagu terakhir.','No last song yet.')}</p>${songBtn('kembali',T('Kembali','Previous'),false,true,{reason:T('Belum ada lagu selesai yang bisa diputar kembali.','No finished song to play again yet.')})}</div></div>`; })()}
        <h3>${T('Antrean lagu berikutnya','Songs up next')}</h3>
        ${songWaiting.length?`<div class="kontrol-queue kontrol-queue-scroll" role="region" tabindex="0" aria-label="${T('Antrean lagu berikutnya, bisa digeser','Songs up next, scrollable')}">${songWaiting.map((q,i)=>kontrolQueueItemHtml(q,i,{lewatiLagu:true,language:store.account.language})).join('')}</div><p class="kontrol-scroll-hint" data-scroll-hint hidden>${T('Geser ke bawah untuk melihat berikutnya','Scroll down to see more')}</p>`
        :`<p>${T('Antrean lagu berikutnya kosong.','No songs up next.')}</p>`}
        </div>
      </section>`)}
    ${panel('milestone',`
      <section class="kontrol-section kontrol-first">
        <div class="kontrol-goal-card">
          <div class="kontrol-goal-title">${esc(store.milestone.title)}</div>
          ${adaEmoji(store.milestone.title)?`<p class="error field-error">${T('Judul lama berisi emoji, tidak sah. Hapus emoji di Overlay Milestone, lalu simpan.','Old title contains emoji, not valid. Remove the emoji in Overlay Milestone, then save.')}</p>`:''}
          <div class="kontrol-goal-amount"><span class="milestone-terkumpul">${rp(store.milestone.collected)}</span>${store.milestone.target?` <span>${T('dari','of')} ${rp(store.milestone.target)}</span>`:''}</div>
          ${store.milestone.target?`<div class="kontrol-goal-progress" role="progressbar" aria-label="Milestone" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100,milestoneProgress(store))}" aria-valuetext="${persenMilestone(milestoneProgress(store))}, ${rp(store.milestone.collected)} ${T('dari','of')} ${rp(store.milestone.target||0)}"><span style="width:${Math.min(100,milestoneProgress(store))}%"></span></div>
          <div class="kontrol-goal-scale"><span>${persenMilestone(milestoneProgress(store))} ${T('terkumpul','collected')}</span><span>${kurang?T('kurang','remaining')+' '+rp(kurang):T('target tercapai','target reached')}</span></div>`:''}
          ${giftCount?`<div class="kontrol-detail-grid">
            <div class="kontrol-detail"><span>${T('Gift masuk','Gifts received')}</span><b>${giftCount} ${en?(giftCount===1?'gift':'gifts'):'gift'}</b></div>
            <div class="kontrol-detail"><span>${T('Gift terbaru','Latest gift')}</span><b>${store.milestone.lastGiftAmount!=null?rp(store.milestone.lastGiftAmount):lastGift?rp(lastGift.amount):'—'}</b></div>
            <div class="kontrol-detail"><span>${T('Dari','From')}</span><b>${esc(store.milestone.lastGiftName||lastGift?.name||'—')}</b></div>
          </div>`:`<p class="kontrol-panel-note">${T('Belum ada gift masuk pada periode ini.','No gifts received in this period yet.')}</p>`}
          ${catatanHeldMilestone.map(teks=>`<p class="kontrol-panel-note">${teks}</p>`).join('')}
          <p class="kontrol-panel-note">${T('Judul dan target diatur di Overlay. Target boleh kosong.','Title and target are set in Overlay. The target can be empty.')} <a href="#/pengaturan-overlay?tab=milestone">${T('Atur di Overlay','Set in Overlay')}</a></p>
        </div>
      </section>`)}
    ${panel('subathon',`
      <section class="kontrol-section kontrol-first">
        <div class="kontrol-timer-card">
          <div class="kontrol-goal-top"><div class="kontrol-goal-title">${esc(judulSubathonBersih(sub.title)||T('Sisa waktu live','Live time remaining'))}</div>
          <span class="kontrol-state" data-subathon-state-kontrol>${subState}</span></div>
          ${jamSubathonHtml(sub,{kelas:'kontrol-timer-big subathon-clock'})}
          <p class="kontrol-timer-rule">${T('Aturan','Rule')} <b>${rp(sub.ruleAmount)} = ${T('tambah','add')} ${sub.ruleMinutes} ${T('menit','minutes')}</b> ${T('sebanding','proportionally')} · ${T('bertambah dari gift','added from gifts')} <b>${formatClock(sub.addedSeconds)}</b>${sub.maxAddedMinutes>0?` · ${T('maksimal dari gift','maximum from gifts')} ${sub.maxAddedMinutes} ${T('menit','minutes')} (${T('sisa jatah gift','remaining gift allowance')} ${formatClock(Math.max(0,sub.maxAddedMinutes*60-sub.addedSeconds))})`:''} · ${T('waktu awal','starting time')} ${formatClock(sub.startSeconds||3600)}.</p>
          <div class="kontrol-sub-grid">
            ${subBtn('mulai',sub.started&&!sub.running&&sub.remainingSeconds>0?T('Lanjut','Resume'):T('Mulai','Start'),'play',sub.running,sub.running||sub.remainingSeconds<=0,{toggle:true,reason:sub.remainingSeconds<=0?T('Waktu habis. Tambah manual atau Reset dulu.','Time is up. Add time manually or Reset first.'):T('Subathon sedang berjalan.','Subathon is already running.')})}${subBtn('pause','Pause','pause',sub.started&&!sub.running&&sub.remainingSeconds>0,!sub.running,{toggle:true,reason:T('Subathon tidak sedang berjalan.','Subathon is not running.')})}<button type="button" class="kontrol-cbtn" data-subathon-reset ${!sub.running&&!sub.started&&sub.remainingSeconds===(sub.startSeconds||3600)&&!sub.addedSeconds?'disabled title="'+T('Sudah di waktu awal.','Already at the starting time.')+'"':''}>${kontrolIcon('reset')}Reset</button>
          </div>
          <div class="kontrol-manual">
            <label>${T('Tambah/kurang manual (menit, 1 sampai 1.440)','Manual add/subtract (minutes, 1 to 1.440)')}<input name="subathonMinutes" type="text" inputmode="numeric" autocomplete="off" data-format-ribuan data-batas-angka="1440" value="5" aria-describedby="subathon-manual-error"><small class="error field-error" id="subathon-manual-error" data-static-error data-subathon-manual-error hidden></small></label>
            <div class="kontrol-manual-btns">
              <button class="btn" type="button" data-subathon-control="tambah">+ ${T('Tambah','Add')}</button>
              <button class="btn ghost" type="button" data-subathon-control="kurang" ${sub.remainingSeconds<=0?'disabled title="'+T('Sisa waktu sudah habis.','No time remaining.')+'"':''}>− ${T('Kurang','Subtract')}</button>
            </div>
          </div>
          ${(()=>{const akan=held.filter(q=>{const sn=normalkanSnapshotSubathon(q.subathonSnapshot);return sn?sn.eligible&&sn.periodId===(sub.periodId||1):!q.subathonLewat&&!(q.subathonSnapshot!==undefined&&q.subathonSnapshot!==null)&&sub.enabled;}).length;const tidak=held.length-akan;const bagian=[];if(akan)bagian.push(en?`${akan} large held gift${akan===1?' does':'s do'} not add time before approval.`:`${akan} gift besar ditahan belum menambah waktu sebelum disetujui.`);if(tidak)bagian.push(en?`${tidak} large held gift${tidak===1?'':'s'} will not add time even after approval (arrived while off, before Reset, or invalid snapshot).`:`${tidak} gift besar ditahan tidak menambah waktu walau disetujui (masuk saat mati, sebelum Reset, atau snapshot rusak).`);return bagian.length?`<p class="kontrol-panel-note">${bagian.join(' ')}${en?' Manual add is outside the gift maximum.':' Tambah manual di luar maksimal gift.'}</p>`:'';})()}
          <p class="kontrol-panel-note">${T('Manual di luar maksimal gift. Belum mulai/dijeda tetap begitu; sesudah habis, Tambah menjalankan lagi.','Manual is outside the gift maximum. Not started/paused stays so; after finishing, Add runs it again.')} <a href="#/pengaturan-overlay?tab=subathon">${T('Atur di Overlay','Set in Overlay')}</a></p>
        </div>
      </section>`)}
  </div></section>`;
};

// Mesin putar overlay lokal. Timer teks/video, TTS browser, pause/skip/blur
// disinkronkan antar tab lewat localStorage + peristiwa storage.
const overlayState={id:null,refreshNonce:null,timer:null,finishAt:0,remainingMs:0,paused:false,spoken:new Set(),ttsReplayNonce:null,ttsReplayToken:0,
  songId:null,songRefreshNonce:null,songTimer:null,songFinishAt:0,songRemainingMs:0,songPaused:false,songNoticeId:null,songNoticeSoundKey:null,songSettingsKey:null,heldSoundKeys:new Set(),finishAction:null,speakingKey:null};
// v147 Suara pesan: teks dibersihkan sebelum dibacakan (link
// jadi kata tautan, emoji/simbol dibuang, huruf berulang
// dirapikan), suara Indonesia dipilih bila ada, kecepatan dan
// volume mengikuti pengaturan streamer. Batas tunggu mengikuti
// panjang teks dan kecepatan, tidak memotong pesan 150 huruf
// diam-diam seperti batas perkiraan lama.
// v148 Nominal TTS dibacakan sebagai kata plus mata uangnya,
// bukan "Rp10.000" yang bisa terdengar "Repukul sepuluh ribu".
// Berlaku nominal gift dan nominal Rp di isi pesan.
// v149 Bila suara pesan aktif, nama streamer selalu dibacakan
// lebih dulu (user 2026-12-28): "Budi ada cekring dari Sari
// sepuluh ribu rupiah." lalu pesan penonton dibacakan. Budi
// nama streamer, Sari nama pengirim. Tidak
// ada toggle nama terpisah lagi supaya tidak ada dua aturan
// yang mirip; mematikan Suara pesan mematikan semuanya.
// v150 Nama panggilan TTS di Overlay Pesan: streamer bisa isi
// nama pendek khusus bacaan; kosong memakai nama streamer
// profil, jadi nama profil panjang tidak wajib dibacakan utuh.
// v151 Isi pesan penonton diberi label supaya jelas batasnya
// (user 2026-12-28): "Budi, ada cekring dari Sari sepuluh ribu
// rupiah, pesan: semangat live-nya bang!" Pesan kosong tanpa
// label dan pembuka tetap diakhiri titik.
// v163 Jeda nyata sesudah nama streamer dan sebelum label
// pesan dihapus atas permintaan user (2026-12-28).
// v169 Koma sesudah nama streamer dikembalikan tanpa jeda
// buatan. Contoh persis user: "Fuzi, ada cekring dari sari
// sepuluh ribu rupiah, pesan: semangat livenya bg!"
function nominalKata(nilai){
  let n=Math.trunc(Number(nilai)||0);
  if(n<0) return 'minus '+nominalKata(-n);
  const satuan=['nol','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas'];
  const kata=x=>{
    if(x<12) return satuan[x];
    if(x<20) return kata(x-10)+' belas';
    if(x<100) return kata(Math.floor(x/10))+' puluh'+(x%10?' '+kata(x%10):'');
    if(x<200) return 'seratus'+(x%100?' '+kata(x%100):'');
    if(x<1000) return kata(Math.floor(x/100))+' ratus'+(x%100?' '+kata(x%100):'');
    const skala=[[1e12,'triliun'],[1e9,'miliar'],[1e6,'juta'],[1000,'ribu']];
    for(const [batas,nama] of skala){
      if(x>=batas){
        const depan=Math.floor(x/batas), sisa=x%batas;
        const awal=(batas===1000&&depan===1)?'seribu':kata(depan)+' '+nama;
        return awal+(sisa?' '+kata(sisa):'');
      }
    }
    return String(x);
  };
  return kata(n);
}
function teksUntukSuara(text){
  // v153 Angka tidak ikut dirapikan seperti huruf berulang.
  // v168 Jam hanya jadi pukul bila konteksnya memang jam.
  // v171 Dolar desimal, jam dengan detik, durasi/skor,
  // IP/versi, nomor HP, link telanjang, mention/hashtag,
  // deret digit panjang, sisa emoji, dan huruf berulang
  // dibaca rapi tanpa mengembang jadi bacaan dua menit.
  const digitKata=digit=>String(digit).split('')
    .map(d=>nominalKata(d)).join(' ');
  const desimalKata=desimal=>digitKata(desimal);
  const senKata=sen=>{
    const nilai=Number(String(sen).padEnd(2,'0').slice(0,2));
    return nilai?' '+nominalKata(nilai)+' sen':'';
  };
  const angkaKata=(utuh,sen,nama='')=>
    nominalKata(String(utuh).replace(/\./g,''))
    +(nama?' '+nama:'')+senKata(sen||'');
  const angkaDesimalKata=(utuh,desimal)=>
    nominalKata(String(utuh).replace(/\./g,''))
    +(desimal?' koma '+desimalKata(desimal):'');
  const jamKata=(jam,menit,detik)=>'pukul '+nominalKata(jam)
    +(Number(menit)===0&&detik===undefined?' tepat'
      :' '+(Number(menit)<10?'nol ':'')+nominalKata(menit))
    +(detik!==undefined?' '+(Number(detik)<10?'nol ':'')
      +nominalKata(detik)+' detik':'');
  let hasil=bersihkanTakTerlihat(text)
    .replace(/[0-9#*]\uFE0F?\u20E3/gu,' ')
    // Sisa emoji: ZWJ, modifier kulit, keycap, bendera, tag.
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u20E3\u{1F3FB}-\u{1F3FF}\u{1F1E6}-\u{1F1FF}\u{E0020}-\u{E007F}]/gu,' ')
    .replace(/https?:\/\/\S+|www\.\S+/gi,'tautan')
    // v173 Email dibaca "email", bukan menyatu jadi tautan.
    .replace(/\b[^\s@]+@[^\s@]+\.[^\s@]+\b/g,'email')
    // Link telanjang: bit.ly/abc, google.com, youtube.com/...
    .replace(/\b(?:[a-z0-9-]+\.)+(?:com|net|org|id|co|io|ly|me|tv|gg|xyz|site|online|link)(?:\/\S*)?/gi,
      'tautan')
    .replace(/#([0-9]+)\b/g,'nomor $1')
    .replace(/#([\p{L}\p{N}_]+)/gu,'tagar $1')
    .replace(/@([\p{L}\p{N}_]+)/gu,'$1')
    // Akhiran ,- pada nominal tidak dibacakan.
    .replace(/,-(?=[\s.!?]|$)/g,'')
    .replace(/\b((?:19|20)[0-9]{2})-(0?[1-9]|1[0-2])-(0?[1-9]|[12][0-9]|3[01])\b/g,
      (_,thn,bln,tgl)=>'tanggal '+nominalKata(tgl)+' bulan '
        +nominalKata(bln)+' tahun '+nominalKata(thn))
    .replace(/\b(0?[1-9]|[12][0-9]|3[01])[\/-](0?[1-9]|1[0-2])[\/-]((?:19|20)[0-9]{2})\b/g,
      (_,tgl,bln,thn)=>'tanggal '+nominalKata(tgl)+' bulan '
        +nominalKata(bln)+' tahun '+nominalKata(thn))
    // Tanggal tanpa tahun dan pecahan: 28/12 tanggal,
    // 1/2 jam setengah jam, 3/4 tiga perempat.
    .replace(/\b([0-9]{1,2})\/([0-9]{1,2})\b/g,(_,a,b)=>{
      const x=Number(a),y=Number(b);
      if(x>y&&x<=31&&y>=1&&y<=12)
        return 'tanggal '+nominalKata(x)+' bulan '+nominalKata(y);
      if(x===1&&y===2) return 'setengah';
      if(x===1&&y===4) return 'seperempat';
      return nominalKata(x)+' per'+(y===4?'empat':' '+nominalKata(y));
    })
    .replace(/(^|\s)-(?=[0-9])/g,'$1minus ')
    // Konteks durasi/skor bukan jam dinding.
    .replace(/\b(detik|durasi|sisa|timer)\s+([0-9]{1,3}):([0-5][0-9])(?::([0-5][0-9]))?\b/gi,
      (_,label,a,b,c)=>c!==undefined
        ? `${label} ${nominalKata(a)} jam ${nominalKata(b)} menit ${nominalKata(c)} detik`
        : `${label} ${nominalKata(a)} menit ${nominalKata(b)} detik`)
    .replace(/\b(skor|nilai|hasil)\s+([0-9]{1,3}):([0-9]{1,3})\b/gi,
      (_,label,a,b)=>`${label} ${nominalKata(a)} ${nominalKata(b)}`)
    .replace(/\b(?:pukul|jam)\s+([01]?[0-9]|2[0-3])[.:]([0-5][0-9])(?:[.:]([0-5][0-9]))?\b/gi,
      (_,jam,menit,detik)=>jamKata(jam,menit,detik))
    .replace(/\b([01]?[0-9]|2[0-3])[.:]([0-5][0-9])\s*(WIB|WITA|WIT)\b/gi,
      (_,jam,menit,zona)=>jamKata(jam,menit)+' '+zona.toUpperCase())
    .replace(/\b24:00\b/g,'pukul dua puluh empat tepat')
    .replace(/\b([01]?[0-9]|2[0-3]):([0-5][0-9])(?::([0-5][0-9]))?\b/g,
      (_,jam,menit,detik)=>jamKata(jam,menit,detik))
    // Jam titik dua digit: 19.30 pukul, kecuali konteks
    // nilai/skor/harga/versi yang memang desimal.
    .replace(/\b(1[0-9]|2[0-3])\.([0-5][0-9])\b/g,
      (cocok,jam,menit,geser,utuh)=>{
        const sebelum=utuh.slice(Math.max(0,geser-12),geser);
        const sesudah=utuh.slice(geser+cocok.length,geser+cocok.length+8);
        return /(nilai|skor|harga|versi)\s+$/i.test(sebelum)
          ||/(\$|Rp\.?|IDR)\s*$/i.test(sebelum)
          ||/^\s*(USD|rupiah|%)/i.test(sesudah)
          ? cocok : jamKata(jam,menit);
      })
    // Titik dua bukan jam sah tidak dibiarkan mentah:
    // 12:60 dua belas enam puluh, skor akhir 3:2 tiga dua.
    .replace(/\b([0-9]{1,3}):([0-9]{1,3})\b/g,
      (_,a,b)=>nominalKata(a)+' '+nominalKata(b))
    // IP dan versi: 192.168.1.1, 1.2.3 dibaca per angka titik.
    // v173 Format ribuan yang benar seperti 1.000.000 dan
    // 1.500.000 bukan IP/versi; biarkan dibaca sebagai
    // bilangan oleh aturan ribuan di bawah, bukan per digit.
    .replace(/\b[0-9]+(?:\.[0-9]+){2,}\b/g,
      nilai=>/^[0-9]{1,3}(?:\.[0-9]{3})+$/.test(nilai)
        ? nilai
        : nilai.split('.').map(digitKata).join(' titik '))
    // Nomor HP Indonesia dibaca per digit, termasuk
    // +62 812 ... yang dipisah spasi sesudah kode negara.
    .replace(/(?:\+62|62|0)[ -]?8(?:[ -]?[0-9]){7,13}\b/g,
      nilai=>digitKata(nilai.replace(/[^0-9]/g,'')))
    .replace(/\b(?:Rp\.?|IDR)\s*([0-9]{1,3}(?:\.[0-9]{3})+|[0-9]+)(?:,([0-9]{1,2}))?\b/gi,
      (_,utuh,sen)=>angkaKata(utuh,sen,'rupiah'))
    .replace(/\b([0-9]{1,3}(?:\.[0-9]{3})+|[0-9]+)(?:,([0-9]{1,2}))?\s+rupiah\b/gi,
      (_,utuh,sen)=>angkaKata(utuh,sen,'rupiah'))
    // Dolar: $10.50, $10,50, 10USD, 10 USD, 10.50 USD.
    .replace(/(?:US\$|\$|USD)\s*([0-9]{1,3}(?:[.,][0-9]{3})*|[0-9]+)(?:[.,]([0-9]{1,2}))?\b/gi,
      (_,utuh,sen)=>angkaKata(String(utuh).replace(/[.,]/g,'.'),sen,'dolar'))
    .replace(/\b([0-9]{1,3}(?:[.,][0-9]{3})*|[0-9]+)(?:[.,]([0-9]{1,2}))?\s*USD\b/gi,
      (_,utuh,sen)=>angkaKata(String(utuh).replace(/[.,]/g,'.'),sen,'dolar'))
    .replace(/(^|[^\d.,])([0-9]{1,3}(?:\.[0-9]{3})+|[0-9]+)(?:[.,]([0-9]+))?\s*%([A-Za-zÀ-ÖØ-öø-ÿ])?/g,
      (_,depan,utuh,desimal,belakang)=>
        depan+(/[\p{L}]/u.test(depan)?' ':'')
        +angkaDesimalKata(utuh,desimal)+' persen'
        +(belakang?' '+belakang:''))
    .replace(/\b([0-9]{1,3}(?:\.[0-9]{3})+|[0-9]+)\s+persen\b/gi,
      (_,utuh)=>angkaDesimalKata(utuh)+' persen')
    .replace(/\b([0-9]{1,3}(?:\.[0-9]{3})+)(?:,([0-9]+))?\b/g,
      (_,utuh,desimal)=>angkaDesimalKata(utuh,desimal))
    .replace(/\b([0-9]+)[.,]([0-9]+)\b/g,
      (_,utuh,desimal)=>angkaDesimalKata(utuh,desimal));
  // Deret digit sangat panjang dibaca per digit secukupnya,
  // tidak mengembang jadi bacaan dua menit. v173 Batasnya
  // 16 digit, bukan 7: bilangan biasa seperti 1000000 dan
  // 10000000 dibaca satu juta / sepuluh juta, bukan per digit.
  hasil=hasil.replace(/\b[0-9]{16,}\b/g,nilai=>{
    const tampil=nilai.slice(0,20);
    return digitKata(tampil)
      +(nilai.length>20?' dan seterusnya':'');
  });
  return hasil
    .replace(/\b([0-9]+)\b/g,(_,utuh)=>nominalKata(utuh))
    .replace(/\s*&\s*/g,' dan ')
    .replace(/\s*\+\s*/g,' tambah ')
    .replace(/\s*=\s*/g,' sama dengan ')
    .replace(/([A-Za-zÀ-ÖØ-öø-ÿ])\1{2,}/g,'$1')
    .replace(/\bemail email\b/gi,'email')
    .replace(/([.!?,])\1+/g,'$1')
    .replace(/\s+/g,' ').trim();
}
// v153 Bacaan dibuat terstruktur sejak awal, bukan dipotong
// dari kalimat jadi. Nama pengirim/panggilan yang mengandung
// ", pesan:" atau ", ada cekring" tidak bisa menggeser label
// pesan. v163 Satu kalimat utuh tanpa jeda buatan.
// v164 Nama panggilan lama yang hanya emoji/simbol bersih
// jadi kosong; bacaan dan caption kembali ke nama profil,
// bukan menghilangkan nama streamer sama sekali.
function namaStreamerUntukSuara(namaPanggilan,namaProfil){
  // v173 Tanda baca label di nama dibuang supaya nama tidak
  // memalsukan ", ada cekring" / ", pesan:" di bacaan.
  return (teksUntukSuara(namaPanggilan)||teksUntukSuara(namaProfil)||'')
    .replace(/[.!?,;:]+/g,' ').replace(/\s+/g,' ').trim();
}
function potonganBacaanPesan(item,settings={},namaStreamer=''){
  const pesan=teksUntukSuara(item?.message||'');
  const streamer=namaStreamerUntukSuara(settings?.ttsNickname,namaStreamer);
  // v165 Gift lama yang nama pengirimnya hanya emoji/simbol
  // tetap disebut pengirimnya sebagai Anonim, bukan hilang
  // dari bacaan menjadi "ada cekring sepuluh ribu rupiah".
  const pengirimMentah=teksUntukSuara(item?.name||'')
    .replace(/[.!?,;:]+/g,' ').replace(/\s+/g,' ').trim();
  const pengirim=/[\p{L}\p{N}]/u.test(pengirimMentah)
    ? pengirimMentah
    : (String(item?.name||'').trim()?'Anonim':'');
  // Nama pengirim angka diberi koma supaya tidak menyatu
  // dengan nominal: dari seratus dua puluh tiga, sepuluh...
  const pengirimBacaan=pengirim
    +(/^[0-9]+$/.test(String(item?.name||'').trim())?',':'');
  const pembuka=(streamer?streamer+', ada cekring':'Ada cekring')
    +(pengirim?' dari '+pengirimBacaan:'')
    +' '+nominalKata(item?.amount||0)+' rupiah';
  return [pesan?pembuka+', pesan: '+pesan:pembuka+'.'];
}
function teksBacaanPesan(item,settings={},namaStreamer=''){
  return potonganBacaanPesan(item,settings,namaStreamer).join(' ');
}
function potongBacaanTts(text){
  // Teks bebas lama tetap satu potongan; bacaan gift memakai
  // potonganBacaanPesan yang terstruktur.
  if(Array.isArray(text))
    return text.map(t=>teksUntukSuara(t)).filter(Boolean);
  const bersih=teksUntukSuara(text);
  return bersih?[bersih]:[];
}
function perkiraanTtsMs(text,rate=1){
  const potongan=potongBacaanTts(text);
  const bersih=potongan.join(' ');
  const kecepatan=Math.min(1.3,Math.max(0.7,Number(rate)||1));
  return Math.ceil((900+bersih.length*82)/kecepatan);
}
// v157 Pilihan bahasa suara seperti sebelumnya: suara
// asli browser/OBS dipilih streamer dari dropdown sendiri.
// Kosong berarti suara bahasa Indonesia bawaan, lalu jenis
// Wanita/Pria dari kolom terpisah menentukan suara bawaan
// yang terpilih di daftar. Suara spesifik pilihan streamer tetap
// dipakai. Bila suara itu tidak ada di perangkat ini,
// catatan panel menyebut suara yang akhirnya dipakai.
function infoSuaraPesan(voices,pilihan='',jenis='wanita'){
  const daftar=[...(voices||[])];
  if(!daftar.length) return null;
  const mau=normalkanPilihanSuara(pilihan);
  const jenisMau=normalkanJenisSuara(jenis);
  const indo=v=>/^id([-_]|$)/i.test(v.lang||'')
    ||/indonesia/i.test(v.name||'');
  const melayu=v=>/^ms([-_]|$)/i.test(v.lang||'')
    ||/melayu|malay/i.test(v.name||'');
  const wanita=v=>jenisSuaraDariNama((v.name||'')+' '+(v.voiceURI||''))==='wanita';
  const pria=v=>jenisSuaraDariNama((v.name||'')+' '+(v.voiceURI||''))==='pria';
  const cocok=v=>jenisMau==='pria'?pria(v):wanita(v);
  const lawan=v=>jenisMau==='pria'?wanita(v):pria(v);
  const terpilih=mau?daftar.find(v=>cocokPilihanSuara(v,mau)):null;
  // v171 Suara bawaan benar-benar bahasa Indonesia dulu:
  // suara Indonesia jenis lawan tetap mengalahkan
  // suara asing sejenis, dan panel memberi peringatan jujur.
  const voice=terpilih
    ||daftar.find(v=>indo(v)&&cocok(v)&&v.localService)
    ||daftar.find(v=>indo(v)&&cocok(v))
    ||daftar.find(v=>indo(v)&&!lawan(v)&&v.localService)
    ||daftar.find(v=>indo(v)&&!lawan(v))
    ||daftar.find(v=>indo(v)&&v.localService)
    ||daftar.find(v=>indo(v))
    ||daftar.find(v=>melayu(v)&&cocok(v)&&v.localService)
    ||daftar.find(v=>melayu(v)&&cocok(v))
    ||daftar.find(v=>melayu(v)&&!lawan(v))
    ||daftar.find(v=>melayu(v))
    ||daftar.find(v=>cocok(v)&&v.localService)
    ||daftar.find(v=>cocok(v))
    ||daftar.find(v=>v.default)||daftar[0]||null;
  return voice?{voice,name:namaSuaraBersih(voice.name),lang:voice.lang||'',
    indonesia:indo(voice),wanita:wanita(voice),pria:pria(voice),
    jenis:jenisMau,jenisCocok:cocok(voice),
    otomatis:!mau,terpilih:!!terpilih,
    pilihanHilang:!!mau&&!terpilih}:null;
}
function pilihSuaraPesan(pilihan='',jenis='wanita'){
  if(typeof speechSynthesis==='undefined') return null;
  return infoSuaraPesan(speechSynthesis.getVoices?.()||[],
    pilihan,jenis)?.voice||null;
}
// v173 Pilihan suara Pria harus benar-benar terdengar pria
// (user 2026-12-28: "Suara pria belum bisa"). Banyak
// browser/OBS hanya punya satu suara Indonesia yang tidak
// ditandai jenisnya, misalnya Google Bahasa Indonesia, atau
// hanya suara wanita seperti Microsoft Gadis; mengganti
// Pilihan suara ke Pria dulu tidak mengubah bunyi apa pun
// karena nada selalu 1. Sekarang bila suara yang dipakai
// bukan suara pria yang dikenal, nadanya diturunkan supaya
// terdengar pria; sebaliknya suara pria yang dikenal
// dinaikkan nadanya bila Pilihan suara Wanita. Suara yang
// jenisnya sudah cocok memakai nada asli 1.
function nadaSuaraPesan(info,jenis='wanita'){
  if(!info) return 1;
  const jenisMau=normalkanJenisSuara(jenis);
  if(jenisMau==='pria') return info.pria?1:0.6;
  return info.pria?1.4:1;
}
let ttsSpeakToken=0;
let ttsUtteranceAktif=null;
let sesiSuaraAktif=null;
const tungguSuaraMs=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// v171 Satu penghenti suara untuk semua jalur: Skip, Stop,
// Refresh, Tes batal/berganti langkah, gift berganti, dan
// meninggalkan overlay benar-benar menghentikan bacaan,
// bukan membiarkannya menimpa gift berikutnya.
function hentikanSuaraPesan(){
  ttsSpeakToken++;
  if(sesiSuaraAktif){
    sesiSuaraAktif.dibatalkan=true;
    sesiSuaraAktif.selesai?.();
    sesiSuaraAktif=null;
  }
  ttsUtteranceAktif=null;
  if(typeof speechSynthesis!=='undefined'){
    try{ speechSynthesis.cancel(); }catch(e){}
    try{ speechSynthesis.resume?.(); }catch(e){}
  }
}
function jedaSuaraPesan(){
  if(sesiSuaraAktif) sesiSuaraAktif.dijeda=true;
  if(typeof speechSynthesis!=='undefined')
    try{ speechSynthesis.pause(); }catch(e){}
}
function lanjutSuaraPesan(){
  if(sesiSuaraAktif) sesiSuaraAktif.dijeda=false;
  if(typeof speechSynthesis!=='undefined')
    try{ speechSynthesis.resume?.(); }catch(e){}
}
async function tungguSesiSuara(sesi,ms){
  let sisa=ms;
  while(sisa>0){
    if(sesi.dibatalkan||sesi.token!==ttsSpeakToken) return false;
    if(sesi.dijeda){ await tungguSuaraMs(100); continue; }
    const langkah=Math.min(100,sisa);
    await tungguSuaraMs(langkah);
    sisa-=langkah;
  }
  return !sesi.dibatalkan&&sesi.token===ttsSpeakToken;
}
async function tungguTidakDijeda(sesi){
  while(sesi.dijeda&&!sesi.dibatalkan
      &&sesi.token===ttsSpeakToken)
    await tungguSuaraMs(100);
  return !sesi.dibatalkan&&sesi.token===ttsSpeakToken;
}
// v169 Daftar suara browser/OBS sering datang terlambat.
async function tungguDaftarSuaraPesan(){
  let daftar=speechSynthesis.getVoices?.()||[];
  if(daftar.length) return daftar;
  await new Promise(resolve=>{
    let selesai=false, timer=null;
    const akhiri=()=>{
      if(selesai) return;
      selesai=true;
      speechSynthesis.removeEventListener?.('voiceschanged',akhiri);
      clearTimeout(timer);
      resolve();
    };
    speechSynthesis.addEventListener?.('voiceschanged',akhiri);
    const mulai=Date.now();
    const cek=()=>{
      daftar=speechSynthesis.getVoices?.()||[];
      if(daftar.length||Date.now()-mulai>=1200) akhiri();
      else timer=setTimeout(cek,100);
    };
    cek();
  });
  return speechSynthesis.getVoices?.()||[];
}
function pecahTeksSuara(text,maks=140){
  const bersih=String(text||'').replace(/\s+/g,' ').trim();
  if(bersih.length<=maks) return bersih?[bersih]:[];
  const potongan=[]; let sisa=bersih;
  while(sisa.length>maks){
    let batas=sisa.lastIndexOf(', ',maks);
    if(batas<Math.floor(maks*.45)) batas=sisa.lastIndexOf(' ',maks);
    if(batas<1) batas=maks;
    potongan.push(sisa.slice(0,batas+1).trim());
    sisa=sisa.slice(batas+1).trim();
  }
  if(sisa) potongan.push(sisa);
  return potongan.filter(Boolean);
}
async function cobaBicaraPesan(potongan,settings,pilihan,sesi,opsi={}){
  const daftar=await tungguDaftarSuaraPesan();
  if(sesi.dibatalkan||sesi.token!==ttsSpeakToken)
    return {ok:false,started:false,reason:'digantikan'};
  const info=infoSuaraPesan(daftar,pilihan,settings.ttsVoiceGender);
  const voice=info?.voice||null;
  if(speechSynthesis.speaking||speechSynthesis.pending
      ||speechSynthesis.paused){
    speechSynthesis.cancel();
    if(!await tungguSesiSuara(sesi,80))
      return {ok:false,started:false,info,reason:'digantikan'};
  }
  let started=false;
  for(const bagian of potongan){
    if(!await tungguTidakDijeda(sesi))
      return {ok:false,started,info,reason:'digantikan'};
    speechSynthesis.resume?.();
    const hasil=await new Promise(resolve=>{
      let done=false, mulai=false, jalanMs=0;
      const finish=nilai=>{
        if(done) return;
        done=true; clearInterval(pemeriksa); resolve(nilai);
      };
      sesi.selesai=()=>finish({ok:false,started:mulai,
        reason:'digantikan'});
      const utter=new SpeechSynthesisUtterance(bagian);
      ttsUtteranceAktif=utter;
      if(voice) utter.voice=voice;
      if(!opsi.tanpaLang)
        utter.lang=String(voice?.lang||'id-ID').replace(/_/g,'-');
      utter.rate=Math.min(1.3,Math.max(.7,Number(settings.ttsRate)||1));
      utter.pitch=nadaSuaraPesan(info,settings.ttsVoiceGender);
      utter.volume=Math.min(100,Math.max(0,
        Number(settings.ttsVolume??100)))/100;
      utter.onstart=()=>{ mulai=true; started=true; };
      utter.onend=()=>finish({ok:true,started:true});
      utter.onerror=event=>finish({ok:false,started:mulai,
        reason:sesi.dibatalkan||sesi.token!==ttsSpeakToken
          ?'digantikan'
          :(event?.error||'Suara pembaca pesan gagal diputar di browser ini.')});
      try{ speechSynthesis.speak(utter); }
      catch(e){
        finish({ok:false,started:false,reason:String(e?.message||e)});
        return;
      }
      if(sesi.dijeda) speechSynthesis.pause();
      else speechSynthesis.resume?.();
      // Timer hanya berjalan saat tidak dijeda: Pause lama
      // tidak menghabiskan batas tunggu bacaan.
      const batasMulai=5000;
      const batasSelesai=Math.max(30000,
        perkiraanTtsMs(bagian,settings.ttsRate)*2+15000);
      const pemeriksa=setInterval(()=>{
        if(sesi.dibatalkan||sesi.token!==ttsSpeakToken){
          finish({ok:false,started:mulai,reason:'digantikan'});
          return;
        }
        if(sesi.dijeda) return;
        jalanMs+=250;
        if(!mulai&&jalanMs>=batasMulai){
          try{ speechSynthesis.cancel(); }catch(e){}
          finish({ok:false,started:false,reason:'suara-tidak-mulai'});
        }else if(jalanMs>=batasSelesai){
          try{ speechSynthesis.cancel(); }catch(e){}
          finish({ok:true,started:mulai,timeout:true});
        }
      },250);
    });
    if(ttsUtteranceAktif&&sesi.token===ttsSpeakToken)
      ttsUtteranceAktif=null;
    if(!hasil.ok) return {...hasil,info};
  }
  return {ok:true,started,info};
}
async function speakText(text,settings={},opsi={}){
  const potonganAwal=potongBacaanTts(text)
    .flatMap(t=>pecahTeksSuara(t,220));
  const bersih=potonganAwal.join(' ');
  const estimate=perkiraanTtsMs(potonganAwal,settings.ttsRate);
  if(!bersih) return {ok:true,spoken:false,reason:'kosong'};
  if(typeof speechSynthesis==='undefined'
      ||typeof SpeechSynthesisUtterance==='undefined'){
    await tungguSuaraMs(Math.min(estimate,3000));
    return {ok:false,spoken:false,
      reason:'Browser ini tidak menyediakan suara pembaca pesan.'};
  }
  // Bacaan baru menggantikan bacaan lama sepenuhnya.
  hentikanSuaraPesan();
  const sesi={token:++ttsSpeakToken,dijeda:!!opsi.dijeda,
    dibatalkan:false,key:opsi.key||'',itemId:opsi.itemId||null,
    selesai:null};
  sesiSuaraAktif=sesi;
  const pilihan=normalkanPilihanSuara(settings.ttsVoice);
  try{
    let hasil=await cobaBicaraPesan(potonganAwal,settings,pilihan,sesi);
    let percobaan=1, fallback=false;
    if(!hasil.ok&&hasil.reason!=='digantikan'&&!hasil.started){
      if(!await tungguSesiSuara(sesi,250))
        return {ok:false,spoken:false,reason:'digantikan'};
      hasil=await cobaBicaraPesan(pecahTeksSuara(bersih),settings,
        pilihan,sesi,{tanpaLang:true});
      percobaan=2;
    }
    if(!hasil.ok&&hasil.reason!=='digantikan'&&pilihan){
      if(!await tungguSesiSuara(sesi,250))
        return {ok:false,spoken:false,reason:'digantikan'};
      const cadangan=await cobaBicaraPesan(pecahTeksSuara(bersih),
        settings,'',sesi);
      if(cadangan.ok){ hasil=cadangan; fallback=true; percobaan++; }
    }
    if(sesi.dibatalkan||sesi.token!==ttsSpeakToken
        ||hasil.reason==='digantikan')
      return {ok:false,spoken:false,reason:'digantikan'};
    if(!hasil.ok)
      return {ok:false,spoken:false,reason:hasil.reason,percobaan};
    const info=hasil.info;
    return {ok:true,spoken:true,voice:info?.voice?.name||'',
      voiceIndonesia:!!info?.indonesia,
      voiceWanita:!!info?.wanita,voicePria:!!info?.pria,
      voiceJenis:info?.jenis||'wanita',
      voiceOtomatis:!!info?.otomatis,
      voiceTerpilih:!!info?.terpilih,
      voicePilihanHilang:!!info?.pilihanHilang,
      voiceFallback:fallback,
      voicePitch:nadaSuaraPesan(info,settings.ttsVoiceGender),
      percobaan,
      potongan:potonganAwal,jedaMs:0};
  }catch(e){
    await tungguSuaraMs(Math.min(estimate,3000));
    return {ok:false,spoken:false,
      reason:'Suara pembaca pesan gagal diputar di browser ini.'};
  }finally{
    if(sesiSuaraAktif===sesi) sesiSuaraAktif=null;
  }
}
// Perintah putar/jeda/mute untuk iframe YouTube dan TikTok.
// YouTube memakai {event:'command',func}, TikTok player memakai
// {type:'play'|'pause'|'mute'|'unMute'}.
const playerCommandQueue=new WeakMap();
function kirimHandshakePlayer(frame){
  if(!frame?.contentWindow) return;
  const kind=frame.dataset?.mediaKind;
  if(kind==='youtube')
    frame.contentWindow.postMessage(JSON.stringify({event:'listening',id:frame.dataset.itemId||'cekringan'}),'https://www.youtube.com');
  else if(kind==='tiktok')
    frame.contentWindow.postMessage({type:'listening','x-tiktok-player':true},'https://www.tiktok.com');
}
function pasangHandshakePlayer(){
  document.querySelectorAll('iframe[data-media-kind]').forEach(frame=>{
    if(frame.dataset.handshakePasang) return;
    frame.dataset.handshakePasang='1';
    frame.addEventListener('load',()=>kirimHandshakePlayer(frame));
    kirimHandshakePlayer(frame);
  });
}
function ytCommand(command,selector='.overlay-stage iframe.main-frame',args=[]){
  const frame=typeof selector==='string'
    ?document.querySelector(selector):selector;
  if(!frame||!frame.contentWindow) return;
  if(!frame.dataset.playerReady){
    const antre=playerCommandQueue.get(frame)||[];
    antre.push([command,args]); playerCommandQueue.set(frame,antre.slice(-20));
    kirimHandshakePlayer(frame);
    // Tetap kirim juga: sebagian player menerima perintah
    // sebelum event ready, antrean memastikan tidak hilang.
  }
  const kind=frame.dataset?.mediaKind
    ||((frame.src||'').includes('tiktok.com')?'tiktok':'youtube');
  if(kind==='tiktok'){
    const type={playVideo:'play',pauseVideo:'pause',
      mute:'mute',unMute:'unMute',seekTo:'seekTo'}[command];
    if(type) frame.contentWindow.postMessage(
      {type,value:args[0]??null,'x-tiktok-player':true},
      'https://www.tiktok.com');
    return;
  }
  frame.contentWindow.postMessage(JSON.stringify(
    {event:'command',func:command,args}),'https://www.youtube.com');
}
function aturPlayerFrame(frame,{paused=false,muted=false,volume=70,
    seekSeconds=null}={}){
  if(!frame) return;
  const vol=Math.min(100,Math.max(0,Number(volume)||0));
  if(frame.dataset.mediaKind==='youtube'){
    ytCommand('setVolume',frame,[vol]);
    ytCommand(muted||vol===0?'mute':'unMute',frame);
    if(seekSeconds!==null)
      ytCommand('seekTo',frame,[Math.max(0,seekSeconds),true]);
  }else if(frame.dataset.mediaKind==='tiktok'){
    ytCommand(muted||vol===0?'mute':'unMute',frame);
    if(seekSeconds!==null)
      ytCommand('seekTo',frame,[Math.max(0,seekSeconds)]);
  }
  ytCommand(paused?'pauseVideo':'playVideo',frame);
}
let playerMessageListenerReady=false;
function pasangListenerPlayer(){
  if(playerMessageListenerReady||typeof window==='undefined') return;
  playerMessageListenerReady=true;
  window.addEventListener('message',event=>{
    const dariYoutube=['https://www.youtube.com',
      'https://www.youtube-nocookie.com'].includes(event.origin);
    const dariTiktok=event.origin==='https://www.tiktok.com';
    if(!dariYoutube&&!dariTiktok) return;
    let data=event.data;
    if(typeof data==='string'){
      try{ data=JSON.parse(data); }catch(e){ return; }
    }
    const frame=[...document.querySelectorAll('iframe[data-media-kind]')]
      .find(f=>f.contentWindow===event.source);
    if(!frame) return;
    const store=loadStore();
    const role=frame.dataset.playerRole||'overlay-main';
    const isSong=role==='overlay-song';
    const item=isSong?laguDiputar(store)
      :role==='overlay-main'?giftDiputar(store):null;
    const jenis=data?.event||data?.type||'';
    if(['onReady','ready','onPlayerReady'].includes(jenis)){
      frame.dataset.playerReady='1';
      const antrePerintah=playerCommandQueue.get(frame)||[];
      playerCommandQueue.delete(frame);
      antrePerintah.forEach(([cmd,args])=>ytCommand(cmd,frame,args));
      const seek=Number(frame.dataset.startSeconds||0);
      if(role==='kontrol-preview'){
        aturPlayerFrame(frame,{paused:store.control.paused
          ||store.control.ttsReplayActiveId===frame.dataset.itemId,
          muted:true,volume:0,
          seekSeconds:frame.dataset.mediaKind==='tiktok'&&seek?seek:null});
      }else if(role==='contoh'){
        aturPlayerFrame(frame,{paused:true,muted:true,volume:0});
      }else if(role==='tes'){
        aturPlayerFrame(frame,{paused:false,muted:false,
          volume:store.settings.videoVolume});
      }else if(item&&frame.dataset.itemId===item.id){
        const paused=isSong
          ?store.control.song.paused||songPausedByVideo(store)
          :store.control.paused;
        const muted=isSong?store.control.song.muted:store.control.muted;
        aturPlayerFrame(frame,{paused,muted,
          volume:volumeMediaGift(item),
          seekSeconds:frame.dataset.mediaKind==='tiktok'&&seek?seek:null});
      }
      return;
    }
    // Pratinjau Kontrol, Tes, dan contoh tidak pernah
    // menyelesaikan gift asli.
    if(!item||frame.dataset.itemId!==item.id) return;
    const paused=isSong
      ?store.control.song.paused||songPausedByVideo(store)
      :store.control.paused;
    const stateRaw=data?.info?.playerState??data?.info??data?.value;
    const state=Number(stateRaw);
    if(jenis==='onStateChange'&&state===1&&!item.playerPlayingAt){
      const now=Date.now();
      const mulai=isSong?item.startedAt:(item.videoStartedAt||item.startedAt);
      const geser=mulai?Math.min(10000,Math.max(0,now-mulai)):0;
      if(item.startedAt) item.startedAt+=geser;
      if(item.videoStartedAt) item.videoStartedAt+=geser;
      item.playerPlayingAt=now;
      saveStore(store);
      if(isSong) scheduleSongFinish(sisaDetik(item,true)*1000,item.id);
      else scheduleOverlayFinish(sisaDetik(item)*1000,item.id);
      return;
    }
    if(jenis==='onStateChange'&&state===3&&item.playerPlayingAt&&!item.bufferingAt){
      item.bufferingAt=Date.now(); saveStore(store); return;
    }
    if(jenis==='onStateChange'&&state===1&&item.bufferingAt){
      const geser=Date.now()-item.bufferingAt;
      if(item.startedAt) item.startedAt+=geser;
      if(item.videoStartedAt) item.videoStartedAt+=geser;
      item.bufferingAt=null; saveStore(store);
      if(isSong) scheduleSongFinish(sisaDetik(item,true)*1000,item.id);
      else scheduleOverlayFinish(sisaDetik(item)*1000,item.id);
      return;
    }
    const selesai=jenis==='onStateChange'&&state===0
      ||['ended','onEnded','finish'].includes(jenis);
    const error=['onError','error','onPlayerError'].includes(jenis);
    if((selesai||error)&&paused){
      item.playerEndedPending=error?'gagal':'selesai'; saveStore(store); return;
    }
    if(selesai||error){
      if(isSong){
        finishSong(store,error?'gagal':'selesai');
        overlayState.songId=null; render(); return;
      }
      // Video selesai/error lebih awal: TTS sesudah video
      // tetap dibacakan, tidak ikut hilang.
      if(ttsEligible(store,item)&&item.message
          &&!ttsSebelumVideoGift(store,item)
          &&!item.ttsStartedAt){
        item.videoEndedEarlyAt=Date.now();
        item.videoStartedAt=Date.now()-(item.durationSeconds||0)*1000;
        saveStore(store);
        overlayState.id=null;
        render(); return;
      }
      finishCurrent(store,error?'gagal':'selesai');
      overlayState.id=null; render();
    }
  });
}
function msTungguPlayer(item,now=Date.now()){
  if(!item?.playerWaitUntil||item.playerPlayingAt) return 0;
  return Math.max(0,item.playerWaitUntil-now);
}
function scheduleSongFinish(ms,songId=overlayState.songId){
  clearTimeout(overlayState.songTimer);
  overlayState.songRemainingMs=ms; overlayState.songFinishAt=Date.now()+ms;
  if(overlayState.songPaused) return;
  overlayState.songTimer=setTimeout(()=>{
    const store=loadStore();
    // Timer lagu lama tidak menyelesaikan lagu berikutnya.
    if(songId && store.control.song.currentId!==songId) return;
    finishSong(store); overlayState.songId=null; render();
  },ms);
}
// v120 Notif lagu hilang sendiri sesudah 10 detik tampil dan
// antrean notif berikutnya maju; suara alert berbunyi sekali
// saat notif pertama tampil, sama seperti gift pesan/video.
let songNoticeTimer=null;
function startSongNoticePlayback(){
  clearTimeout(songNoticeTimer);
  const stage=document.querySelector('.overlay-stage');
  if(!stage||stage.dataset.overlayTest) return;
  const store=loadStore();
  const item=currentGift(store);
  const sebelum=JSON.stringify([store.songNotice,store.songNoticeQueue]);
  const noticeItem=majukanSongNotice(store,Date.now(),!item);
  if(JSON.stringify([store.songNotice,store.songNoticeQueue])!==sebelum)
    saveStore(store);
  if(!noticeItem||item||!store.songNotice?.shownAt) return;
  const key=noticeItem.id;
  if(store.settings.alertSound&&overlayState.songNoticeSoundKey!==key
      &&tandaiSuaraAlertSekali('lagu:'+key)){
    overlayState.songNoticeSoundKey=key;
    mainkanSuaraAlert(store.settings.alertSoundVolume);
  }
  songNoticeTimer=setTimeout(render,
    Math.max(50,(store.songNotice.expiresAt||Date.now())-Date.now()+30));
}
function startSongPlayback(){
  const stage=document.querySelector('.overlay-stage');
  if(!stage) return;
  if(!loadStore().settings.songOn){
    const mati=loadStore(); const jalan=laguDiputar(mati);
    if(jalan&&!jalan.pausedAt){ jalan.pausedAt=Date.now();
      mati.control.song.paused=true; saveStore(mati); }
    overlayState.songId=null; clearTimeout(overlayState.songTimer); return;
  }
  const store=loadStore(); const song=claimSong(store);
  perbaruiJedaLagu(store);
  if(!song){ overlayState.songId=null; clearTimeout(overlayState.songTimer); return; }
  const paused=store.control.song.paused || songPausedByVideo(store);
  if(overlayState.songId!==song.id || overlayState.songRefreshNonce!==store.control.song.refreshNonce){
    overlayState.songId=song.id; overlayState.songRefreshNonce=store.control.song.refreshNonce;
    overlayState.songPaused=paused;
    scheduleSongFinish(sisaDetik(song,true)*1000+msTungguPlayer(song),song.id);
  }else if(paused && !overlayState.songPaused){
    overlayState.songPaused=true;
    overlayState.songRemainingMs=Math.max(0,overlayState.songFinishAt-Date.now());
    clearTimeout(overlayState.songTimer); ytCommand('pauseVideo','.overlay-stage iframe.song-frame');
  }else if(!paused && overlayState.songPaused){
    overlayState.songPaused=false; ytCommand('playVideo','.overlay-stage iframe.song-frame');
    scheduleSongFinish(overlayState.songRemainingMs||sisaDetik(song,true)*1000,song.id);
  }
  const frameLagu=document.querySelector('.overlay-stage iframe.song-frame');
  aturPlayerFrame(frameLagu,{paused,
    muted:store.control.song.muted,volume:volumeMediaGift(song),
    seekSeconds:frameLagu?.dataset.mediaKind==='tiktok'
      &&frameLagu.dataset.seekApplied!==song.id+':'+store.control.song.refreshNonce
      ?(parseMediaLink(song.mediaLink)?.startSeconds||0)+posisiMediaDetik(song):null});
  if(frameLagu?.dataset.mediaKind==='tiktok')
    frameLagu.dataset.seekApplied=song.id+':'+store.control.song.refreshNonce;
}
function scheduleOverlayFinish(ms,itemId=overlayState.id,action=null){
  clearTimeout(overlayState.timer);
  overlayState.remainingMs=ms; overlayState.finishAt=Date.now()+ms;
  // v161 Aksi sesudah timer (TTS sesudah video) disimpan,
  // jadi Pause lalu Play tidak menghilangkannya.
  if(action!==null){overlayState.finishAction=action;overlayState.finishActionItemId=itemId;}
  if(overlayState.paused) return;
  overlayState.timer=setTimeout(()=>{
    const store=loadStore();
    // v137 Timer gift lama (mis. tab overlay sebelumnya) tidak
    // menyelesaikan gift lain yang sedang tampil sekarang,
    // sama penjaga timer lagu v120.
    if(itemId && store.control.currentId!==itemId) return;
    const lanjut=overlayState.finishActionItemId===itemId?overlayState.finishAction:null;
    overlayState.finishAction=null; overlayState.finishActionItemId=null;
    if(lanjut){ lanjut(); return; }
    finishCurrent(store); overlayState.id=null; render();
  },ms);
}
async function startOverlayPlayback(){
  const stage=document.querySelector('.overlay-stage[data-current-id]');
  if(!stage) return;
  const store=loadStore(); const item=claimCurrent(store);
  if(!item||item.id!==stage.dataset.currentId) return;
  if(overlayState.id===item.id && overlayState.refreshNonce===store.control.refreshNonce) return;
  // Gift berganti: bacaan gift lama berhenti di sini juga.
  if(overlayState.id&&overlayState.id!==item.id)
    hentikanSuaraPesan();
  overlayState.id=item.id; overlayState.refreshNonce=store.control.refreshNonce;
  overlayState.ttsReplayNonce=store.control.ttsReplayNonce||0;
  const kunciSuara=item.id;
  if(store.settings.alertSound
      &&overlayState.alertSoundKey!==kunciSuara
      &&tandaiSuaraAlertSekali('gift:'+kunciSuara)){
    overlayState.alertSoundKey=kunciSuara;
    mainkanSuaraAlert(store.settings.alertSoundVolume);
  }
  overlayState.paused=store.control.paused;
  const setSuara=pengaturanSuaraGift(store,item);
  const namaStreamer=namaStreamerGift(store,item);
  const sebelum=ttsSebelumVideoGift(store,item);
  const sudahMulai=overlayState.spoken.has(item.id)
    ||!!item.ttsStartedAt;
  const tts=ttsEligible(store,item)&&!sudahMulai;
  const tandaiMulai=()=>{
    overlayState.spoken.add(item.id);
    const segar=loadStore();
    const q=segar.queue.find(x=>x.id===item.id);
    if(q&&!q.ttsStartedAt){ q.ttsStartedAt=Date.now(); saveStore(segar); }
  };
  const tandaiSelesai=()=>{
    const segar=loadStore();
    const q=segar.queue.find(x=>x.id===item.id);
    if(q&&!q.ttsFinishedAt){ q.ttsFinishedAt=Date.now(); saveStore(segar); }
  };
  const masihSama=()=>{
    const segar=loadStore();
    return overlayState.id===item.id
      &&segar.control.currentId===item.id;
  };
  if(item.tab==='video'){
    overlayState.finishAction=null;
    if(tts&&sebelum){
      tandaiMulai();
      overlayState.speakingKey='gift:'+item.id;
      await speakText(potonganBacaanPesan(item,setSuara,namaStreamer),
        setSuara,{key:'gift:'+item.id,itemId:item.id,
          dijeda:overlayState.paused});
      overlayState.speakingKey=null;
      if(!masihSama()) return;
      tandaiSelesai();
      const segar=loadStore();
      const itemSegar=segar.queue.find(q=>q.id===item.id);
      if(itemSegar){ itemSegar.videoStartedAt=Date.now()-(Number(itemSegar.resumeSeconds)||0)*1000; itemSegar.playerWaitUntil=parseMediaLink(itemSegar.mediaLink)?.kind==='tiktok-pendek'?null:Date.now()+10000; itemSegar.elapsedBeforeWaitSeconds=Number(itemSegar.resumeSeconds)||0; itemSegar.playerPlayingAt=null; saveStore(segar); }
      const wrap=document.querySelector('.overlay-stage .media-wrap');
      if(wrap) wrap.innerHTML=mediaEmbedHtml(item,segar.control.muted,
        'main-frame',{role:'overlay-main',refreshNonce:segar.control.refreshNonce,startSeconds:posisiMediaDetik(itemSegar||item),
          autoplay:!segar.control.paused});
      scheduleOverlayFinish(sisaDetik(itemSegar||item)*1000+msTungguPlayer(itemSegar||item));
    }else if(tts){
      scheduleOverlayFinish(sisaDetik(item)*1000+msTungguPlayer(item),item.id,async()=>{
        if(!masihSama()) return;
        // v174 Video berhenti dan disembunyikan sebelum
        // suara pesan sesudah video mulai, tidak menimpa.
        ytCommand('pauseVideo'); ytCommand('mute');
        const wrap=document.querySelector('.overlay-stage .media-wrap');
        if(wrap) wrap.innerHTML='<div class="video media-fallback" aria-hidden="true">♪</div>';
        tandaiMulai();
        overlayState.speakingKey='gift:'+item.id;
        await speakText(potonganBacaanPesan(item,setSuara,namaStreamer),
          setSuara,{key:'gift:'+item.id,itemId:item.id,
            dijeda:overlayState.paused});
        overlayState.speakingKey=null;
        if(!masihSama()) return;
        tandaiSelesai();
        const akhir=loadStore();
        if(akhir.control.currentId!==item.id) return;
        finishCurrent(akhir); overlayState.id=null; render();
      });
    }else if(sudahMulai&&sebelum&&!item.videoStartedAt){
      // Reload overlay di tengah bacaan sebelum video:
      // jangan baca ulang dari awal, langsung putar video.
      const segar=loadStore();
      const q=segar.queue.find(x=>x.id===item.id);
      if(q){ q.videoStartedAt=Date.now()-(Number(q.resumeSeconds)||0)*1000; saveStore(segar); }
      const wrap=document.querySelector('.overlay-stage .media-wrap');
      if(wrap) wrap.innerHTML=mediaEmbedHtml(item,segar.control.muted,
        'main-frame',{role:'overlay-main',refreshNonce:segar.control.refreshNonce,startSeconds:posisiMediaDetik(q||item),
          autoplay:!segar.control.paused});
      scheduleOverlayFinish(sisaDetik(q||item)*1000+msTungguPlayer(q||item));
    }else if(sudahMulai&&!sebelum&&item.ttsStartedAt
        &&!item.ttsFinishedAt){
      scheduleOverlayFinish(2000);
    }else scheduleOverlayFinish(sisaDetik(item)*1000+msTungguPlayer(item));
  }else if(tts){
    overlayState.finishAction=null;
    tandaiMulai();
    const started=Date.now();
    const jedaTtsAwal=Number(item.ttsPausedMs)||0;
    const bacaan=potonganBacaanPesan(item,setSuara,namaStreamer);
    overlayState.speakingKey='gift:'+item.id;
    // Tampilan menunggu bacaan benar-benar selesai, bukan
    // perkiraan awal: pesan panjang/suara lambat tidak
    // diganti gift berikutnya di tengah bacaan.
    await speakText(bacaan,setSuara,
      {key:'gift:'+item.id,itemId:item.id,dijeda:overlayState.paused});
    overlayState.speakingKey=null;
    if(!masihSama()) return;
    tandaiSelesai();
    const segarJeda=loadStore().queue.find(q=>q.id===item.id);
    const aktifMs=Math.max(0,Date.now()-started
      -Math.max(0,(Number(segarJeda?.ttsPausedMs)||0)-jedaTtsAwal));
    const total=textDisplayMs(aktifMs,durasiPesanGift(item,store.settings));
    scheduleOverlayFinish(Math.max(2000,total-aktifMs));
  }else if(sudahMulai&&item.ttsStartedAt&&!item.ttsFinishedAt){
    // Reload di tengah bacaan pesan: tidak dibaca ulang,
    // sisa dihitung dari mulai tampil gift ini.
    const bacaan=potonganBacaanPesan(item,setSuara,namaStreamer);
    scheduleOverlayFinish(sisaTampilPesanMs(item,store,
      Date.now(),bacaan,setSuara));
  }else{ overlayState.finishAction=null;
    scheduleOverlayFinish(sisaTampilPesanMs(item,store)); }
}
function tandaiSuaraAlertSekali(key){
  const store=loadStore();
  if(!Array.isArray(store.alertSoundPlayedKeys))
    store.alertSoundPlayedKeys=[];
  if(store.alertSoundPlayedKeys.includes(key)) return false;
  store.alertSoundPlayedKeys=[...store.alertSoundPlayedKeys,key].slice(-500);
  saveStore(store); return true;
}
function startHeldSoundPlayback(){
  const stage=document.querySelector('.overlay-stage');
  // Halaman overlay-contoh hanya contoh tampilan, tidak bunyi.
  if(!stage||stage.classList.contains('contoh-latar')) return;
  const store=loadStore();
  for(const kunci of kunciSuaraGiftBesar(store)){
    if(overlayState.heldSoundKeys.has(kunci)) continue;
    const set=kunci.startsWith('contoh:')&&store.heldExample?.appearanceDraft
      ? {...store.settings,...store.heldExample.appearanceDraft}
      : store.settings;
    if(!set.alertSound) continue;
    if(!tandaiSuaraAlertSekali('besar:'+kunci)){
      overlayState.heldSoundKeys.add(kunci); continue;
    }
    overlayState.heldSoundKeys.add(kunci);
    mainkanSuaraAlert(set.alertSoundVolume);
  }
}
let overlayTestTimer=null, overlayTestSoundKey=null, overlayTestTtsKey=null, heldExampleTimer=null;
let overlayTestHeartbeat=null, overlayTestPausedAt=null;
// v137 Detak Tes overlay di halaman overlay sendiri: tiap
// setengah detik periksa apakah tes yang menunggu sudah bisa
// mulai (gift/lagu asli selesai) atau langkahnya sudah
// berganti/selesai, lalu gambar ulang hanya saat berganti.
// Sebelumnya langkah hanya maju lewat satu timer sekali
// jalan; gambar ulang antar tab menghapus timer itu dan
// langkah bisa berhenti di tampilan awal.
function tambalLangkahTesSubathon(stage,store){
  const kartu=stage.querySelector('.subathon-card');
  if(!kartu) return;
  const wadah=document.createElement('div');
  wadah.innerHTML=overlayTestHtml(store,'subathon');
  const baru=wadah.querySelector('.subathon-card');
  if(!baru) return;
  if(kartu.className!==baru.className)
    kartu.className=baru.className;
  const judulLama=kartu.querySelector('.subathon-title');
  const judulBaru=baru.querySelector('.subathon-title');
  if(judulLama&&!judulBaru) judulLama.remove();
  else if(!judulLama&&judulBaru)
    kartu.insertBefore(judulBaru,
      kartu.querySelector('[data-subathon-test-timer]'));
  else if(judulLama&&judulBaru
      &&judulLama.textContent!==judulBaru.textContent)
    judulLama.textContent=judulBaru.textContent;
  const jamLama=kartu.querySelector(
    '[data-subathon-test-timer]');
  const jamBaru=baru.querySelector(
    '[data-subathon-test-timer]');
  if(jamLama&&jamBaru) perbaruiJamSubathon(jamLama,
    Number(jamBaru.dataset.seconds)||0,
    {gaya:jamBaru.dataset.clockStyle,
     totalDetik:Number(jamBaru.dataset.totalSeconds)
       ||undefined});
  const catatanLama=[...kartu.querySelectorAll(
    '.milestone-catatan')];
  const catatanBaru=[...baru.querySelectorAll(
    '.milestone-catatan')];
  if(catatanLama.map(el=>el.textContent).join('|')
      !==catatanBaru.map(el=>el.textContent).join('|')){
    catatanLama.forEach(el=>el.remove());
    catatanBaru.forEach(el=>kartu.appendChild(el));
  }
}
function detakTesOverlay(){
  const stage=document.querySelector('.overlay-stage');
  if(!stage || stage.classList.contains('contoh-latar')){
    clearInterval(overlayTestHeartbeat); overlayTestHeartbeat=null;
    return;
  }
  const store=loadStore();
  if(!store.overlayTest){
    overlayTestPausedAt=null;
    if(sesiSuaraAktif?.key==='tes-overlay') hentikanSuaraPesan();
    // Tes dibatalkan dari Overlay Umum saat langkah tampil:
    // overlay langsung kembali, tidak berhenti di contoh.
    if(stage.dataset.overlayTest) render();
    return;
  }
  if(!store.overlayTest.startedAt){
    overlayTestPausedAt=null;
    if(!store.overlayTest.overlaySeenAt){
      store.overlayTest.overlaySeenAt=Date.now();
      saveStore(store);
    }
    if(!overlaySibuk(store)) render();
    return;
  }
  // Gift/lagu asli yang masuk di tengah tes didahulukan:
  // langkah tes dijeda (startedAt digeser saat lanjut) supaya
  // contoh tidak hangus tampil di belakang gift asli dan
  // tidak menutup gift asli.
  if(overlaySibuk(store)){
    if(sesiSuaraAktif?.key==='tes-overlay') hentikanSuaraPesan();
    overlayTestStep(store);
    if(stage.dataset.overlayTest) render();
    return;
  }
  // v261 Jam Tes Subathon bergerak di detak Tes juga,
  // tidak hanya interval hitung mundur render.
  if(stage.dataset.overlayTest==='subathon')
    tambalLangkahTesSubathon(stage,store);
  else stage.querySelectorAll('[data-subathon-test-timer]')
    .forEach(el=>perbaruiJamSubathon(el,
      sisaTesSubathon(store),
      {totalDetik:totalTesSubathon(store)}));
  const step=overlayTestStep(store);
  if(step!==stage.dataset.overlayTest){
    if(sesiSuaraAktif?.key==='tes-overlay') hentikanSuaraPesan();
    render();
  }
}
function startOverlayTestPlayback(){
  clearTimeout(overlayTestTimer);
  clearTimeout(heldExampleTimer);
  if(!overlayTestHeartbeat)
    overlayTestHeartbeat=setInterval(detakTesOverlay,500);
  const contohBesar=heldExampleAktif(loadStore());
  if(contohBesar){
    // v229 Contoh dijeda tidak memasang timer render tiap
    // detik; lanjut dipicu sinkron saat gift asli selesai.
    const batas=contohBesar.pausedAt?null
      :contohBesar.expiresAt
      || (!contohBesar.overlaySeenAt
        ? (contohBesar.requestedAt||Date.now())+HELD_EXAMPLE_WAIT_MS
        : null);
    if(batas) heldExampleTimer=setTimeout(render,
      Math.max(50,batas-Date.now()+30));
  }
  const stage=document.querySelector('.overlay-stage[data-overlay-test]');
  if(!stage) return;
  const store=loadStore(), step=stage.dataset.overlayTest;
  const soundKey=(store.overlayTest?.requestedAt||store.overlayTest?.startedAt||'')+':'+step;
  const setTes=store.overlayTest?.appearanceDraft
    ? {...store.settings,...store.overlayTest.appearanceDraft}
    : store.settings;
  if(['teks','video','lagu','gift-besar'].includes(step) && setTes.alertSound
      && overlayTestSoundKey!==soundKey
      && tandaiSuaraAlertSekali('tes:'+soundKey)){
    overlayTestSoundKey=soundKey;
    mainkanSuaraAlert(setTes.alertSoundVolume);
  }
  // v147 Langkah Pesan Tes overlay benar-benar membacakan
  // contohnya bila suara pesan menyala, bukan hanya suara alert.
  const contohTes=contohPesanTes(store);
  if(step==='teks'&&contohTes.draft.ttsOn
      &&overlayTestTtsKey!==soundKey){
    overlayTestTtsKey=soundKey;
    speakText(potonganBacaanPesan(contohTes.item,contohTes.draft,
      contohTes.draft.profileName),contohTes.draft,
      {key:'tes-overlay'});
  }else if(step==='video'&&store.settings.videoOn
      &&store.settings.videoYoutube&&contohTes.draft.ttsOn
      &&overlayTestTtsKey!==soundKey+':video'){
    overlayTestTtsKey=soundKey+':video';
    const itemVideo={name:'Budi',amount:store.overlayTest?.videoAmount||20000,
      message:'Video ini lucu banget bang!'};
    const bicara=()=>speakText(potonganBacaanPesan(itemVideo,
      contohTes.draft,contohTes.draft.profileName),contohTes.draft,
      {key:'tes-overlay'});
    if(setTes.ttsBeforeVideo) bicara();
    else { clearTimeout(overlayState.tesTtsTimer);
      overlayState.tesTtsTimer=setTimeout(()=>{ const segar=loadStore();
        if(segar.overlayTest?.requestedAt===store.overlayTest.requestedAt
          &&!overlaySibuk(segar)
          &&overlayTestStep(segar)==='video') bicara(); },OVERLAY_TEST_STEP_MS); }
  }else if(!['teks','video'].includes(step)
      &&sesiSuaraAktif?.key==='tes-overlay'){
    hentikanSuaraPesan();
  }
  const durations=durasiLangkahTes(store.overlayTest);
  const indeks=OVERLAY_TEST_STEPS.indexOf(step);
  const mulaiLangkah=(store.overlayTest?.startedAt||Date.now())
    +durations.slice(0,indeks).reduce((a,b)=>a+b,0);
  const sisa=(durations[indeks]||OVERLAY_TEST_STEP_MS)
    -(Date.now()-mulaiLangkah)+30;
  let batasFase=sisa;
  if(step==='video'&&store.overlayTest?.videoTtsMs){
    const lewat=Date.now()-mulaiLangkah;
    const batas=setTes.ttsBeforeVideo?store.overlayTest.videoTtsMs
      :OVERLAY_TEST_STEP_MS;
    if(lewat<batas) batasFase=Math.min(sisa,batas-lewat+30);
  }
  overlayTestTimer=setTimeout(render,Math.max(50,batasFase));
}
// Ulangi dari Kontrol Live: TTS pesan dibacakan lagi di
// overlay. Pesan yang dijeda tetap dijeda (timer tidak jalan),
// video berhenti sementara selama pesan dibacakan lalu lanjut.
async function putarUlangPesan(item){
  const storeAwal=loadStore();
  const sedang=currentGift(storeAwal);
  // Ulangi Pesan terakhir hanya saat tidak ada gift lain
  // dan tidak ada Tes tampil; tidak menimpa bacaan lain.
  if(sedang&&sedang.id!==item.id) return;
  if(!sedang&&storeAwal.overlayTest) return;
  if(overlayState.speakingKey) return;
  if(sedang?.ttsStartedAt&&!sedang.ttsFinishedAt) return;
  const token=++overlayState.ttsReplayToken;
  const sisaSebelum=overlayState.id===item.id
    ?Math.max(0,overlayState.paused?overlayState.remainingMs:overlayState.finishAt-Date.now()):0;
  if(overlayState.id===item.id) clearTimeout(overlayState.timer);
  if(item.tab==='video' && overlayState.id===item.id) ytCommand('pauseVideo');
  const started=Date.now();
  const storeTandai=loadStore();
  storeTandai.control.ttsReplayActiveId=item.id;
  saveStore(storeTandai);
  const storeUlang=loadStore();
  const setSuara=pengaturanSuaraGift(storeUlang,item);
  overlayState.speakingKey='ulang:'+item.id;
  await speakText(potonganBacaanPesan(item,setSuara,
    namaStreamerGift(storeUlang,item)),setSuara,
    {key:'ulang:'+item.id,itemId:item.id,
      dijeda:overlayState.id===item.id&&overlayState.paused
        &&item.tab!=='video'&&storeUlang.control.paused});
  overlayState.speakingKey=null;
  const storeBersih=loadStore();
  if(storeBersih.control.ttsReplayActiveId===item.id){
    storeBersih.control.ttsReplayActiveId=null;
    // Geser jam gift selama bacaan ulang supaya durasi
    // video tidak terhitung dua kali dan TTS sesudah
    // video tidak datang lebih awal.
    const q=storeBersih.queue.find(x=>x.id===item.id);
    if(q&&item.tab==='video'){
      const geser=Date.now()-started;
      if(q.startedAt) q.startedAt+=geser;
      if(q.videoStartedAt) q.videoStartedAt+=geser;
      if(q.playerWaitUntil) q.playerWaitUntil+=geser;
    }
    saveStore(storeBersih);
  }
  if(token!==overlayState.ttsReplayToken) return;
  if(overlayState.id!==item.id) return;
  if(loadStore().control.paused){
    overlayState.remainingMs=item.tab==='video'
      ?Math.max(sisaSebelum,2000):2000;
    return;
  }
  if(item.tab==='video'){
    ytCommand('playVideo');
    scheduleOverlayFinish(sisaSebelum);
  }else{
    scheduleOverlayFinish(Math.max(2000,sisaSebelum));
  }
}
function syncOverlay(){
  const store=loadStore(); const item=currentGift(store);
  const stage=document.querySelector('.overlay-stage');
  if(!stage) return;
  startHeldSoundPlayback();
  const sibuk=(item&&!giftContohSeed(item))||overlaySibuk(store);
  const testStep=sibuk?null:overlayTestStep(store);
  // v234 Contoh yang dijeda tertutup gift besar asli memang
  // tidak tampil: sinkron tab tidak merender ulang overlay
  // (animasi/video mulai ulang) hanya karena kartu contoh
  // tidak ada di panggung. Render hanya bila contoh yang
  // seharusnya tampil belum ada, atau contoh sudah selesai
  // tapi kartunya masih tertinggal.
  const contohSeharusnyaTampil=!!store.heldExample
    &&!heldGiftsAsli(store).length
    &&!(store.overlayTest&&store.overlayTest.startedAt);
  if((contohSeharusnyaTampil && !stage.querySelector('[data-held-contoh]')) || (!store.heldExample && stage.querySelector('[data-held-contoh]'))) { render(); return; }
  if((store.overlayTest && !sibuk && !stage.dataset.overlayTest)
      || (!store.overlayTest && stage.dataset.overlayTest)
      || (testStep && stage.dataset.overlayTest!==testStep)){
    if(sesiSuaraAktif?.key==='tes-overlay'
        &&(!store.overlayTest||testStep!=='teks'))
      hentikanSuaraPesan();
    render(); return;
  }
  // v137 Langkah Tes yang sedang tampil tidak digambar ulang
  // oleh sinkron antar tab (detik Kontrol Live dsb.): gambar
  // ulang mengulang animasi masuk dan menghapus timer langkah,
  // contoh terlihat berhenti di tampilan awal. Pergantian
  // langkah diurus detakTesOverlay.
  if(stage.dataset.overlayTest) return;
  const replayNonce=store.control.ttsReplayNonce||0;
  if(overlayState.ttsReplayNonce===null) overlayState.ttsReplayNonce=replayNonce;
  const replayBaru=replayNonce!==overlayState.ttsReplayNonce;
  if(replayBaru) overlayState.ttsReplayNonce=replayNonce;
  if(replayBaru && !item && !store.overlayTest){
    const terakhir=store.queue.find(q=>q.id===store.control.ttsReplayId);
    if(terakhir&&terakhir.message) putarUlangPesan(terakhir);
  }
  // v234 Tidak ada gift berjalan dan memang tidak ada yang
  // sedang tampil (mis. contoh dijeda tertutup gift besar
  // asli): tambal kartu tetap/ditahan di tempat di bawah,
  // jangan render ulang penuh tiap sinkron tab lain.
  if(item ? item.id!==overlayState.id : !!overlayState.id){
    // Skip/Stop/gift selesai: suara gift lama berhenti,
    // tidak menimpa gift berikutnya atau antrean kosong.
    if(sesiSuaraAktif?.itemId
        &&sesiSuaraAktif.itemId!==item?.id)
      hentikanSuaraPesan();
    overlayState.id=null; overlayState.speakingKey=null; overlayState.ttsReplayToken=(overlayState.ttsReplayToken||0)+1; if(store.control.ttsReplayActiveId){store.control.ttsReplayActiveId=null;saveStore(store);} clearTimeout(overlayState.timer); render(); return;
  }
  const wrap=stage.querySelector('.media-wrap');
  if(wrap) wrap.classList.toggle('blurred',store.control.blur);
  if(item&&store.control.refreshNonce!==overlayState.refreshNonce){
    // Refresh video tidak mengulang suara alert/TTS yang
    // sudah selesai. Bila TTS awal masih berjalan, hentikan
    // dan mulai lagi dari fase yang benar.
    hentikanSuaraPesan();
    overlayState.spoken.delete(item.id);
    overlayState.ttsReplayToken=(overlayState.ttsReplayToken||0)+1;
    if(store.control.ttsReplayActiveId){store.control.ttsReplayActiveId=null;saveStore(store);}
    overlayState.id=null; overlayState.speakingKey=null;
    render(); return;
  }
  if(item&&store.control.paused && !overlayState.paused){
    overlayState.paused=true; overlayState.remainingMs=Math.max(0,overlayState.finishAt-Date.now());
    clearTimeout(overlayState.timer); ytCommand('pauseVideo');
    jedaSuaraPesan();
  }else if(item&&!store.control.paused && overlayState.paused){
    overlayState.paused=false; ytCommand('playVideo');
    lanjutSuaraPesan();
    // Sedang membacakan: penyelesaian bacaan yang
    // menjadwalkan selesai, bukan timer lama.
    if(!overlayState.speakingKey)
      scheduleOverlayFinish(overlayState.remainingMs
        ??sisaTampilPesanMs(item,store));
  }
  if(item) aturPlayerFrame(stage.querySelector('iframe.main-frame'),
    {paused:store.control.paused,muted:store.control.muted,
      volume:volumeMediaGift(item)});
  if(replayBaru && store.control.ttsReplayId===item.id && item.message)
    putarUlangPesan(item);
  perbaruiJedaLagu(store);
  const song=store.settings.songOn?currentSong(store):null;
  if((song&&song.id)!==overlayState.songId || store.control.song.refreshNonce!==overlayState.songRefreshNonce){
    const stack=stage.querySelector('.song-stack');
    const html=songCardHtml(store);
    if(stack && html) stack.outerHTML=html;
    else if(stack) stack.remove();
    else if(html) stage.insertAdjacentHTML('afterbegin',html);
  }
  // v120 Pengaturan lagu/tampilan yang diubah streamer langsung
  // berlaku di overlay yang sedang terbuka, tanpa merender ulang
  // kartu lagu (audio tidak mulai ulang): hanya daftar berikutnya
  // dan kelas notif yang ditambal.
  const settingsKey=[store.settings.songOn,store.settings.songStay,
    store.settings.songListOn,store.settings.songListMax,
    song?[song.id,song.name,songTitleArtist(song),song.durationSeconds].join(':'):'',
    nextSongs(store).map(q=>[q.id,q.name,songTitleArtist(q)].join(':')).join(','),
    store.settings.songManualLinkOn,
    laguMenungguBerikutnya(store).length,
    store.settings.milestoneOn,store.milestone?.title,
    store.milestone?.target,store.milestone?.collected,
    store.subathon?.enabled,store.subathon?.running,
    store.subathon?.title,store.subathon?.clockStyle,
    store.settings.alertShape,store.settings.alertPosition,
    posisiMendatarAlert(store.settings),
    store.settings.alertTextSize,store.settings.alertAnimation,
    store.settings.alertAccent].join('|');
  stage.style.setProperty('--alert-accent',aksenTampilan(store.settings));
  if(settingsKey!==overlayState.songSettingsKey){
    overlayState.songSettingsKey=settingsKey;
    // v139 Alert yang sedang tampil ikut bentuk, posisi
    // tegak/mendatar, dan ukuran baru di tempatnya, tanpa
    // merender ulang video yang diputar.
    const kartuAlert=stage.querySelector('.alert-card');
    if(kartuAlert){
      const kelasSinkron=kelasTampilan(store.settings);
      kartuAlert.className=kartuAlert.className
        .replace(/alert-bentuk-\w+/,'alert-bentuk-'+kelasSinkron.bentuk)
        .replace(/alert-pos-\w+/,'alert-pos-'+kelasSinkron.posisi)
        .replace(/alert-samping-\w+/,kelasSinkron.samping)
        .replace(/alert-size-\w+/,'alert-size-'+kelasSinkron.ukuran)
        .replace(/alert-anim-\w+/,'alert-anim-'+kelasSinkron.animasi);
    }
    const stack=stage.querySelector('.song-stack');
    const html=songCardHtml(store);
    if(stack&&!html) stack.remove();
    else if(!stack&&html) stage.insertAdjacentHTML('afterbegin',html);
    else if(stack&&html){
      if(!song) stack.outerHTML=html;
      else{
        const wadah=document.createElement('div'); wadah.innerHTML=html;
        const kartuBaru=wadah.querySelector('.song-card');
        const kartuLama=stack.querySelector('.song-card');
        if(kartuBaru&&kartuLama){
          // Metadata judul yang datang belakangan untuk lagu
          // yang sama ikut diperbarui, audio tidak mulai ulang.
          const teksBaru=kartuBaru.querySelector('.song-text');
          const teksLama=kartuLama.querySelector('.song-text');
          if(teksBaru&&teksLama) teksLama.innerHTML=teksBaru.innerHTML;
          kartuLama.querySelectorAll('.song-next,.song-next-more')
            .forEach(el=>el.remove());
          kartuBaru.querySelectorAll('.song-next,.song-next-more')
            .forEach(el=>kartuLama.appendChild(el));
        }
      }
    }
    const tambalKartu=(sel,html)=>{
      const lama=stage.querySelector(sel);
      if(lama&&!html) lama.remove();
      else if(!lama&&html) stage.insertAdjacentHTML('afterbegin',html);
      else if(lama&&html&&lama.outerHTML!==html) lama.outerHTML=html;
    };
    tambalKartu('.milestone-card',milestoneHtml(store));
  }
  // v266 Kartu Subathon ditambal di tempat tiap sinkron,
  // bukan diganti utuh: animasi Berdenyut/Berkedip tidak
  // mulai ulang saat Milestone/lagu berubah, dan judul/
  // gaya/aktif-mati antar-tab tidak basi tertinggal.
  // Elemen jam yang sama dipertahankan.
  {
    const htmlBaru=subathonHtml(store);
    const lama=stage.querySelector('.subathon-card');
    if(lama&&!htmlBaru) lama.remove();
    else if(!lama&&htmlBaru)
      stage.insertAdjacentHTML('afterbegin',htmlBaru);
    else if(lama&&htmlBaru){
      const wadah=document.createElement('div');
      wadah.innerHTML=htmlBaru;
      const baru=wadah.querySelector('.subathon-card');
      if(baru){
        lama.className=baru.className;
        const judulLama=lama.querySelector('.subathon-title');
        const judulBaru=baru.querySelector('.subathon-title');
        if(judulLama&&!judulBaru) judulLama.remove();
        else if(!judulLama&&judulBaru)
          lama.insertBefore(judulBaru,
            lama.querySelector('[data-subathon-timer]'));
        else if(judulLama&&judulBaru
            &&judulLama.textContent!==judulBaru.textContent)
          judulLama.textContent=judulBaru.textContent;
        const jamLama=lama.querySelector(
          '[data-subathon-timer]');
        const jamBaru=baru.querySelector(
          '[data-subathon-timer]');
        if(jamLama&&jamBaru)
          perbaruiJamSubathon(jamLama,
            store.subathon.remainingSeconds,
            {gaya:jamBaru.dataset.clockStyle,
             totalDetik:Number(
               jamBaru.dataset.totalSeconds)||undefined});
      }
    }
    if(stage.querySelector('[data-subathon-timer]')
        &&!countdownTimer) pasangCountdownTimer();
  }
  // v136 Kartu gift besar ditahan ditambal di tempatnya saat
  // gift lain sedang diputar: gift besar yang baru masuk
  // langsung tampil, yang disetujui/dilaporkan langsung
  // hilang, dan perubahan settingan tampilan langsung
  // berlaku, tanpa merender ulang alert/video yang diputar.
  // Langkah Tes overlay dan halaman contoh tidak ditambal
  // (kartunya contoh, bukan gift besar asli).
  if(!stage.dataset.overlayTest && !stage.classList.contains('contoh-latar')){
    const heldStack=stage.querySelector('.held-stack');
    const heldBaru=heldHtml(store);
    if(heldStack && !heldBaru) heldStack.remove();
    else if(!heldStack && heldBaru) stage.insertAdjacentHTML('afterbegin',heldBaru);
    else if(heldStack && heldBaru){
      const wadah=document.createElement('div'); wadah.innerHTML=heldBaru;
      const stackBaru=wadah.querySelector('.held-stack');
      const tanpaAnimasi=el=>el.className.replace(/\s*alert-anim-\w+/g,'');
      const kartuLama=heldStack.querySelector('.held-card');
      const kartuBaru=stackBaru.querySelector('.held-card');
      if(tanpaAnimasi(heldStack)!==tanpaAnimasi(stackBaru)
          || tanpaAnimasi(kartuLama)!==tanpaAnimasi(kartuBaru)
          || kartuLama.textContent!==kartuBaru.textContent)
        heldStack.outerHTML=heldBaru;
    }
  }
  // v118 Notif lagu terpisah dari kartu daftar lagu: tampil/
  // hilang hanya mengganti elemen notif di zona alert, kartu
  // daftar lagu tidak dirender ulang. Bila alert pesan/video
  // sedang tampil, sisa waktu notif dibekukan (v120) supaya
  // tidak kedaluwarsa di belakang alert.
  const noticeSebelum=JSON.stringify([store.songNotice,store.songNoticeQueue]);
  const noticeItem=majukanSongNotice(store,Date.now(),!item);
  if(JSON.stringify([store.songNotice,store.songNoticeQueue])!==noticeSebelum)
    saveStore(store);
  const noticeId=!item&&noticeItem?noticeItem.id:null;
  const noticeEl=stage.querySelector('.song-notice');
  const noticeHtml=noticeId?songNoticeHtml(store):'';
  const kelasBaru=noticeHtml.match(/class="([^"]+)"/)?.[1]||'';
  const teksBaru=noticeHtml.replace(/<[^>]+>/g,'');
  if(noticeId!==overlayState.songNoticeId
      ||(noticeEl&&kelasBaru&&(noticeEl.className!==kelasBaru
        ||noticeEl.textContent.replace(/\s+/g,' ').trim()
          !==teksBaru.replace(/\s+/g,' ').trim()))){
    overlayState.songNoticeId=noticeId;
    if(noticeEl && noticeHtml) noticeEl.outerHTML=noticeHtml;
    else if(noticeEl) noticeEl.remove();
    else if(noticeHtml) stage.insertAdjacentHTML('beforeend',noticeHtml);
  }
  startSongPlayback();
  startSongNoticePlayback();
  aturTabrakanOverlay(stage);
}


// v38 dropdown custom: daftar pilihan sendiri gaya Cekringan di semua
// halaman, bukan daftar bawaan HP yang besar. Select asli tetap ada
// tersembunyi sebagai sumber nilai form; tombol dan daftar di atasnya
// yang dilihat dan dipencet pengguna.
let dropdownGlobalReady=false;
function closeDropdowns(except){
  document.querySelectorAll('.dropdown.open').forEach(box=>{
    if(box===except) return;
    box.classList.remove('open');
    box.querySelector('.dropdown-button')?.setAttribute('aria-expanded','false');
    const menu=box.querySelector('.dropdown-menu'); if(menu) menu.hidden=true;
  });
}
function positionDropdown(box){
  const button=box.querySelector('.dropdown-button');
  const menu=box.querySelector('.dropdown-menu');
  if(!button || !menu || menu.hidden) return;
  const rect=button.getBoundingClientRect();
  // v268 Menu tidak meluber keluar form/kartu dan tidak
  // masuk area scrollbar: jepit ke clientWidth + wadah.
  const lebarLayar=document.documentElement.clientWidth;
  const width=Math.min(Math.max(rect.width,220),lebarLayar-16);
  menu.style.width=width+'px';
  let left=Math.min(rect.left,lebarLayar-width-8);
  const wadah=box.closest('form,.card');
  if(wadah) left=Math.min(left,
    wadah.getBoundingClientRect().right-width);
  menu.style.left=Math.max(8,left)+'px';
  const below=window.innerHeight-rect.bottom-12;
  const above=rect.top-12;
  const wanted=Math.min(menu.scrollHeight,320);
  if(below<Math.min(wanted,180) && above>below){
    menu.style.maxHeight=Math.max(120,Math.min(320,above))+'px';
    menu.style.top=Math.max(8,rect.top-Math.min(wanted,above)-6)+'px';
  }else{
    menu.style.maxHeight=Math.max(120,Math.min(320,below))+'px';
    menu.style.top=(rect.bottom+6)+'px';
  }
}
function enhanceDropdowns(){
  if(!dropdownGlobalReady){
    dropdownGlobalReady=true;
    document.addEventListener('click',event=>{
      if(!event.target.closest('.dropdown')) closeDropdowns();
    });
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape') closeDropdowns();
    });
    addEventListener('resize',()=>document.querySelectorAll('.dropdown.open').forEach(positionDropdown));
    addEventListener('scroll',event=>{
      if(event.target.closest?.('.dropdown-menu')) return;
      document.querySelectorAll('.dropdown.open').forEach(positionDropdown);
    },true);
  }
  document.querySelectorAll('select:not([data-dropdown-ready])').forEach((select,index)=>{
    select.dataset.dropdownReady='1';
    const box=document.createElement('span');
    box.className='dropdown';
    select.parentNode.insertBefore(box,select);
    box.appendChild(select);
    select.classList.add('dropdown-native');
    select.tabIndex=-1;
    select.setAttribute('aria-hidden','true');

    const labelText=(select.closest('label')?.childNodes[0]?.textContent||'Pilihan').trim();
    const button=document.createElement('button');
    button.type='button';
    button.className='dropdown-button';
    button.setAttribute('aria-haspopup','listbox');
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-label',labelText);
    if(select.getAttribute('aria-describedby'))
      button.setAttribute('aria-describedby',
        select.getAttribute('aria-describedby'));
    button.innerHTML='<span class="dropdown-value"></span><svg class="dropdown-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

    const menu=document.createElement('span');
    menu.className='dropdown-menu'; menu.id='dropdown-menu-'+Math.random().toString(36).slice(2,8); button.setAttribute('aria-controls',menu.id);
    menu.setAttribute('role','listbox');
    menu.setAttribute('aria-label',labelText);
    menu.hidden=true;
    box.append(button,menu);

    const sync=()=>{
      const chosen=select.options[select.selectedIndex];
      const nilai=button.querySelector('.dropdown-value');
      // v139 Warna aksen punya titik warna di tombol dropdown
      // dan daftar pilihannya, bukan hanya nama warnanya.
      const warna=/^#[0-9a-f]{6}$/i.test(chosen?.dataset.color||'')
        ? chosen.dataset.color : '';
      nilai.innerHTML=warna
        ? `<span class="dropdown-color-dot" style="background:${warna}" aria-hidden="true"></span><span></span>`
        : '<span></span>';
      nilai.lastElementChild.textContent=chosen?chosen.textContent:'';
      // v144 Pembaca layar mendengar label dan nilai terpilihnya,
      // bukan hanya nama kolomnya.
      button.setAttribute('aria-label',
        labelText+(chosen?': '+chosen.textContent:''));
      button.disabled=select.disabled;
      menu.querySelectorAll('.dropdown-option').forEach(option=>{
        const active=option.dataset.value===select.value;
        option.classList.toggle('selected',active);
        option.setAttribute('aria-selected',String(active));
      });
    };
    const build=()=>{
      menu.innerHTML='';
      // v171 Dropdown bahasa suara bisa dicari dan punya
      // pemisah kelompok, tanpa mengurangi pilihan apa pun:
      // pencarian hanya menyembunyikan baris yang tidak cocok.
      const bisaCari=select.dataset.dropdownSearch==='1';
      let cariEl=null, kosongEl=null;
      if(bisaCari){
        const wadahCari=document.createElement('span');
        wadahCari.className='dropdown-search';
        cariEl=document.createElement('input');
        cariEl.type='search';
        cariEl.placeholder=select.dataset.dropdownSearchPlaceholder
          ||'Cari suara';
        cariEl.setAttribute('aria-label',cariEl.placeholder);
        wadahCari.appendChild(cariEl);
        menu.appendChild(wadahCari);
        cariEl.addEventListener('click',event=>event.stopPropagation());
        cariEl.addEventListener('input',()=>{
          const kataCari=cariEl.value.trim().toLowerCase()
            .split(/\s+/).filter(Boolean);
          let terlihat=0;
          menu.querySelectorAll('.dropdown-option').forEach(option=>{
            const cocok=!kataCari.length
              ||kataCari.every(k=>option.dataset.search.includes(k));
            option.hidden=!cocok;
            if(cocok) terlihat++;
          });
          menu.querySelectorAll('.dropdown-group').forEach(group=>{
            let el=group.nextElementSibling, ada=false;
            while(el&&!el.classList.contains('dropdown-group')){
              if(el.classList.contains('dropdown-option')&&!el.hidden)
                ada=true;
              el=el.nextElementSibling;
            }
            group.hidden=!ada;
          });
          if(kosongEl) kosongEl.hidden=terlihat>0;
          positionDropdown(box);
        });
        cariEl.addEventListener('keydown',event=>{
          const terlihat=[...menu.querySelectorAll(
            '.dropdown-option:not([hidden])')];
          if(event.key==='ArrowDown'){
            event.preventDefault(); terlihat[0]?.focus();
          }else if(event.key==='Enter'){
            event.preventDefault(); terlihat[0]?.click();
          }else if(event.key==='Escape'){
            event.preventDefault(); closeDropdowns(); button.focus();
          }else if(event.key==='Tab') closeDropdowns();
        });
      }
      let kelompokTerakhir=null;
      [...select.options].forEach(optionData=>{
        const kelompok=optionData.dataset.group||'';
        if(kelompok&&kelompok!==kelompokTerakhir){
          kelompokTerakhir=kelompok;
          const label=document.createElement('span');
          label.className='dropdown-group';
          label.textContent=kelompok;
          label.setAttribute('aria-hidden','true');
          menu.appendChild(label);
        }
        const option=document.createElement('button');
        option.type='button';
        option.className='dropdown-option';
        option.dataset.value=optionData.value;
        option.dataset.search=(optionData.dataset.search
          ||optionData.textContent).toLowerCase();
        option.setAttribute('role','option');
        const warna=/^#[0-9a-f]{6}$/i.test(optionData.dataset.color||'')
          ? optionData.dataset.color : '';
        option.innerHTML=(warna
          ? `<span class="dropdown-option-main"><span class="dropdown-color-dot" style="background:${warna}" aria-hidden="true"></span><span></span></span>`
          : '<span></span>')
          +'<svg class="dropdown-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
        option.querySelector(warna?'.dropdown-option-main span:last-child':'span')
          .textContent=optionData.textContent;
        option.addEventListener('click',event=>{
          event.preventDefault(); event.stopPropagation();
          if(select.value!==optionData.value){
            select.value=optionData.value;
            select.dispatchEvent(new Event('input',{bubbles:true}));
            select.dispatchEvent(new Event('change',{bubbles:true}));
          }
          sync(); closeDropdowns(); button.focus();
        });
        option.addEventListener('keydown',event=>{
          const options=[...menu.querySelectorAll(
            '.dropdown-option:not([hidden])')];
          const at=options.indexOf(option);
          if(event.key==='ArrowDown'){event.preventDefault();options[Math.min(options.length-1,at+1)]?.focus();}
          else if(event.key==='ArrowUp'){
            event.preventDefault();
            if(at<=0&&cariEl) cariEl.focus();
            else options[Math.max(0,at-1)]?.focus();
          }
          else if(event.key==='Home'){event.preventDefault();options[0]?.focus();}
          else if(event.key==='End'){event.preventDefault();options[options.length-1]?.focus();}
          else if(event.key==='Escape'){event.preventDefault();closeDropdowns();button.focus();}
          else if(event.key==='Tab'){closeDropdowns();}
        });
        menu.appendChild(option);
      });
      if(bisaCari){
        kosongEl=document.createElement('span');
        kosongEl.className='dropdown-empty';
        kosongEl.textContent=select.dataset.dropdownEmpty
          ||'Tidak ada suara yang cocok.';
        kosongEl.hidden=true;
        menu.appendChild(kosongEl);
      }
      sync();
    };
    const open=()=>{
      if(select.disabled) return;
      build();
      closeDropdowns(box);
      box.classList.add('open');
      button.setAttribute('aria-expanded','true');
      menu.hidden=false;
      positionDropdown(box);
      const terpilih=menu.querySelector('.dropdown-option.selected');
      // Gulir di dalam daftar saja ke pilihan terpilih, halaman
      // jangan ikut bergerak, juga saat ada kolom cari.
      if(terpilih) menu.scrollTop=Math.max(0,terpilih.offsetTop-menu.clientHeight/2+terpilih.offsetHeight/2);
      const cariEl=menu.querySelector('.dropdown-search input');
      if(cariEl){ cariEl.focus({preventScroll:true}); return; }
      terpilih?.focus({preventScroll:true});
    };
    const toggle=()=>box.classList.contains('open')?closeDropdowns():open();

    // Label yang membungkus select asli jangan meneruskan klik ke
    // daftar bawaan HP; semua klik pilihan lewat tombol custom.
    box.closest('label')?.addEventListener('click',event=>{
      if(event.target.closest('.dropdown')) return;
      event.preventDefault(); event.stopPropagation(); toggle();
    });
    button.addEventListener('click',event=>{
      event.preventDefault(); event.stopPropagation(); toggle();
    });
    button.addEventListener('keydown',event=>{
      if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();open();}
    });
    select.addEventListener('change',sync);
    // v153 Tombol dropdown ikut nonaktif/pucat saat select
    // aslinya dimatikan, bukan hanya saat nilai berubah.
    new MutationObserver(sync).observe(select,
      {attributes:true,attributeFilter:['disabled']});
    build();
  });
}


// v147 Panel Pesan hidup: pratinjau katalog, peringatan katalog
// tanpa TTS, kolom minimal TTS nonaktif saat suara mati, cek
// suara, coba kata, impor/ekspor, dan Reset bawaan tanpa
// menghapus kata tambahan streamer.
// v157 Pilihan suara Wanita/Pria ditambah sebagai kolom
// sendiri; pilihan bahasa suara asli browser tetap seperti
// sebelumnya.
// Caption bacaan hidup mengikuti nama panggilan draft,
// pratinjau katalog sama dengan hasil sesudah Simpan
// (urut, tanpa dobel, tanpa nominal tidak sah) dan tidak
// bisa dipencet.
function draftPengaturanPesan(form){
  const nilai=name=>form.querySelector(`[name="${name}"]`)?.value;
  return {ttsOn:!!form.querySelector('[name=ttsOn]')?.checked,
    ttsVoice:nilaiSuaraFormEl(form.querySelector('[name=ttsVoice]')),
    ttsVoiceGender:normalkanJenisSuara(nilai('ttsVoiceGender')),
    ttsRate:Number(nilai('ttsRate'))||1,
    ttsVolume:Number(nilai('ttsVolume')??100),ttsNickname:nilai('ttsNickname')||'',
    minText:parseNominalKetat(nilai('minText'))||0,
    minTts:parseNominalKetat(nilai('minTts'))||0,
    textDurationSeconds:normalkanDurasiPesan(
      nilai('textDurationSeconds'),null),
    textDurationRaw:nilai('textDurationSeconds'),
    textCatalog:[...form.querySelectorAll('[name=textCatalog]')]
      .map(el=>parseNominalKetat(el.value)||0).filter(n=>n>0),
    textCatalogRaw:[...form.querySelectorAll('[name=textCatalog]')]
      .map(el=>el.value),
    minTextRaw:nilai('minText'),minTtsRaw:nilai('minTts'),
    words:[...form.querySelectorAll('[name=words]')]
      .map(el=>el.value.trim()).filter(Boolean)};
}
function perbaruiPanelPesan(form){
  if(!form) return;
  const draft=draftPengaturanPesan(form);
  const store=loadStore();
  const en=store.account.language==='en';
  const preview=form.querySelector('[data-text-catalog-preview]');
  const katalogSah=[...new Set(draft.textCatalog
    .filter(n=>n>=draft.minText&&n<=MAKS_NOMINAL_PESAN&&n%500===0))]
    .sort((a,b)=>a-b);
  // v171 Nominal katalog tidak sah tidak dibuang diam-diam
  // dari pratinjau: kolomnya ditandai dan jumlahnya disebut.
  const mentahKatalog=draft.textCatalogRaw||[];
  const terlihatKatalog=new Set();
  let katalogTidakSah=0;
  form.querySelectorAll('[name=textCatalog]').forEach((el,i)=>{
    const raw=String(mentahKatalog[i]??el.value).trim();
    const n=parseNominalKetat(raw);
    const sah=n!==null&&n>=draft.minText&&n<=MAKS_NOMINAL_PESAN
      &&n%500===0&&!terlihatKatalog.has(n);
    if(n!==null) terlihatKatalog.add(n);
    if(!sah) katalogTidakSah++;
    el.setAttribute('aria-invalid',String(!sah));
    el.classList.toggle('input-tidak-sah',!sah);
  });
  // v173 Pratinjau tidak menyesatkan saat nominal minimal
  // tidak sah: kelipatan/batas atas/minimal TTS diperiksa
  // sama seperti Simpan, kolomnya ditandai, label TTS
  // tidak dijanjikan bila minimal TTS-nya belum sah.
  const minTidakSah=parseNominalKetat(draft.minTextRaw)===null
    ||draft.minText<1000||draft.minText>MAKS_NOMINAL_PESAN
    ||draft.minText%500!==0;
  const minTtsTidakSah=draft.ttsOn
    &&(parseNominalKetat(draft.minTtsRaw)===null
      ||draft.minTts<2000||draft.minTts>MAKS_NOMINAL_PESAN
      ||draft.minTts%500!==0||draft.minTts<draft.minText);
  const minTextEl=form.querySelector('[name=minText]');
  if(minTextEl){
    minTextEl.setAttribute('aria-invalid',String(minTidakSah));
    minTextEl.classList.toggle('input-tidak-sah',minTidakSah);
  }
  const minTtsEl=form.querySelector('[name=minTts]');
  if(minTtsEl){
    minTtsEl.setAttribute('aria-invalid',String(minTtsTidakSah));
    minTtsEl.classList.toggle('input-tidak-sah',minTtsTidakSah);
  }
  // v230 Durasi tampil ditandai langsung dan catatan di
  // bawahnya mengikuti draft yang sah, bukan angka lama.
  const durasiTidakSah=draft.textDurationSeconds===null;
  const durasiEl=form.querySelector('[name=textDurationSeconds]');
  if(durasiEl){
    durasiEl.setAttribute('aria-invalid',String(durasiTidakSah));
    durasiEl.classList.toggle('input-tidak-sah',durasiTidakSah);
  }
  const catatanDurasi=form.querySelector(
    '[data-pesan-duration-note]');
  if(catatanDurasi) catatanDurasi.textContent=durasiTidakSah
    ?(en?'Message display duration must be 10–60 seconds. Save will reject it as it is.'
      :'Durasi tampil pesan harus 10–60 detik. Simpan akan menolaknya seperti sekarang.')
    :(en?`Amounts are multiples of Rp500, up to Rp10.000.000. Messages show for ${draft.textDurationSeconds} seconds; if TTS takes longer, until TTS finishes + 2 seconds. Duration and voice eligibility are locked when the gift link is created.`
      :`Nominal kelipatan Rp500, maksimal Rp10.000.000. Pesan tampil ${draft.textDurationSeconds} detik; bila TTS lebih lama, tampil sampai TTS selesai + 2 detik. Durasi dan hak suara dikunci saat link gift dibuat.`);
  if(preview) preview.innerHTML=(minTidakSah
    ?`<p class="overlay-mini-note">${en?'Minimum message amount is not valid yet. Fix it above; Save will reject it as it is.':'Nominal minimal pesan belum sah. Perbaiki di atas; Simpan akan menolaknya seperti sekarang.'}</p>`
    :katalogSah.length
      ?catalogHtml({id:'teks',catalog:katalogSah,
        minTts:minTtsTidakSah?Number.MAX_SAFE_INTEGER:draft.minTts,
        ttsOn:draft.ttsOn,language:en?'en':'id',
        preview:true})
      :`<p class="overlay-mini-note">${en?'No valid catalog amount yet. Fix the catalog amounts above; Save will reject them as they are.':'Belum ada nominal katalog yang sah. Perbaiki nominal katalog di atas; Simpan akan menolaknya seperti sekarang.'}</p>`)
    +(minTtsTidakSah&&!minTidakSah&&katalogSah.length
      ?`<p class="field-warning">${en?'Minimum TTS amount is not valid yet, so the preview does not promise message voice. Save will reject it.':'Nominal minimal TTS belum sah, jadi pratinjau tidak menjanjikan suara pesan. Simpan akan menolaknya.'}</p>`:'')
    +(katalogTidakSah&&katalogSah.length&&!minTidakSah
      ?`<p class="field-warning">${en
        ?`${katalogTidakSah} catalog amount(s) are not valid yet and are not shown. Save will reject them.`
        :`${katalogTidakSah} nominal katalog belum sah dan tidak ditampilkan. Simpan akan menolaknya.`}</p>`:'');
  const warning=form.querySelector('[data-text-catalog-warning]');
  if(warning){
    const teks=draft.ttsOn&&katalogSah.length
      &&draft.minTts>Math.max(...katalogSah)
      ?(en?'Minimum TTS is above every catalog amount: no catalog gift gets message voice.'
        :'Minimal TTS di atas semua katalog: tidak ada katalog yang mendapat suara pesan.'):'' ;
    warning.textContent=teks; warning.hidden=!teks;
  }
  // v171 Nama panggilan emoji ditandai langsung; Cek suara
  // tidak diam-diam kembali nama profil seolah sah.
  const nicknameEl=form.querySelector('[name=ttsNickname]');
  const nicknameTidakSah=adaEmoji(draft.ttsNickname)
    ||(!!draft.ttsNickname.trim()
    &&!namaBisaDibacakan(draft.ttsNickname));
  if(nicknameEl){
    nicknameEl.setAttribute('aria-invalid',String(nicknameTidakSah));
    nicknameEl.classList.toggle('input-tidak-sah',nicknameTidakSah);
  }
  const minTts=form.querySelector('[name=minTts]');
  if(minTts) minTts.disabled=!draft.ttsOn;
  const note=form.querySelector('[data-min-tts-note]');
  if(note) note.hidden=draft.ttsOn;
  form.querySelectorAll('[name=ttsVoiceGender],[name=ttsVoice],[name=ttsRate],[name=ttsVolume],[name=ttsNickname]')
    .forEach(el=>{ el.disabled=!draft.ttsOn; });
  const cek=form.querySelector('[data-check-tts]');
  if(cek) cek.disabled=!draft.ttsOn||draft.ttsVolume===0||nicknameTidakSah;
  const caption=form.querySelector('[data-tts-caption]');
  // v168 Caption dipudarkan dan diberi tulisan suara mati
  // saat toggle Suara pesan mati, supaya tidak tampil
  // seolah pesan tetap akan dibacakan.
  const captionBox=form.querySelector('[data-tts-caption-box]');
  if(captionBox) captionBox.classList.toggle('tts-caption-mati',!draft.ttsOn);
  const captionLabel=form.querySelector('[data-tts-caption-label]');
  if(captionLabel) captionLabel.textContent=(draft.ttsOn
    ?(en?'Read aloud':'Yang dibacakan')
    :(en?'Message voice is off, not read aloud':'Suara pesan mati, tidak dibacakan'))+':';
  if(caption){
    // v161 Caption memakai pembersihan yang sama dengan
    // bacaan asli, jadi angka/simbol/emoji di nama panggilan
    // tidak membuat caption beda dari yang dibacakan.
    const nama=namaStreamerUntukSuara(draft.ttsNickname,store.profile.name);
    caption.textContent=(nama?nama+', ada cekring':'Ada cekring')
      +' dari sari sepuluh ribu rupiah, pesan: semangat livenya bg!';
  }
  const rateCount=form.querySelector('[data-tts-rate-count]');
  if(rateCount) rateCount.textContent=(en?draft.ttsRate.toFixed(1):draft.ttsRate.toFixed(1).replace('.',','))+'×';
  const volumeCount=form.querySelector('[data-tts-volume-count]');
  if(volumeCount) volumeCount.textContent=draft.ttsVolume+'%';
  const volumeWarning=form.querySelector('[data-tts-volume-warning]');
  if(volumeWarning) volumeWarning.hidden=!(draft.ttsOn&&draft.ttsVolume===0);
}
function isiPilihanSuaraPesan(form){
  const select=form?.querySelector('[name=ttsVoice]');
  if(!select||typeof speechSynthesis==='undefined') return;
  const en=loadStore().account.language==='en';
  // v172 Nilai kosong (atau tanda bawaan dari pengisian
  // sebelumnya) berarti suara bahasa Indonesia menurut
  // Pilihan suara langsung terpilih sebagai suara aslinya,
  // tanpa baris teks otomatis yang mendobelkan bahasa
  // Indonesia di daftar.
  const bawaan=select.dataset.otomatis==='1'
    ||!normalkanPilihanSuara(select.value);
  const sekarang=bawaan?'':normalkanPilihanSuara(select.value);
  const jenis=normalkanJenisSuara(
    form.querySelector('[name=ttsVoiceGender]')?.value);
  const indo=v=>/^id([-_]|$)/i.test(v.lang||'')
    ||/indonesia/i.test(v.name||'');
  const melayu=v=>/^ms([-_]|$)/i.test(v.lang||'')
    ||/melayu|malay/i.test(v.name||'');
  // v169 Semua suara browser/OBS dikembalikan seperti
  // sebelumnya, tidak disaring jadi Indonesia/Melayu saja.
  // Indonesia dan Melayu hanya ditaruh di atas supaya mudah
  // ditemukan; suara bahasa lain tetap bisa dipilih dan
  // jalur putarnya diperbaiki di speakText.
  // v172 Suara yang tampilannya sama persis (nama+bahasa
  // sama, termasuk duplikat persis dari browser) hanya
  // ditampilkan sekali, jadi bahasa Indonesia tidak dobel;
  // wakilnya suara pilihan tersimpan bila ada, lalu suara
  // lokal perangkat.
  const semua=[...(speechSynthesis.getVoices?.()||[])]
    .filter(v=>v.name||v.voiceURI)
    .sort((a,b)=>(indo(b)-indo(a))||(melayu(b)-melayu(a))
      ||String(a.lang||'').localeCompare(String(b.lang||''))
      ||String(a.name||'').localeCompare(String(b.name||'')));
  const labelSuara=v=>v.lang
    ?`${namaSuaraBersih(v.name)} (${v.lang})`
    :namaSuaraBersih(v.name);
  const wakil=new Map();
  for(const v of semua){
    const kunci=labelSuara(v).toLowerCase();
    const lama=wakil.get(kunci);
    if(!lama||(sekarang&&cocokPilihanSuara(v,sekarang)
        &&!cocokPilihanSuara(lama,sekarang))
      ||(v.localService&&!lama.localService
        &&!(sekarang&&cocokPilihanSuara(lama,sekarang))))
      wakil.set(kunci,v);
  }
  const daftar=[...wakil.values()];
  const suaraBawaan=bawaan
    ?infoSuaraPesan(semua,'',jenis)?.voice||null:null;
  let sekarangTerlihat=!sekarang;
  select.innerHTML='';
  if(!daftar.length&&!sekarang){
    const kosong=document.createElement('option');
    kosong.value='';
    kosong.textContent=en?'No voice yet':'Belum ada suara';
    select.appendChild(kosong);
  }
  for(const v of daftar){
    const identitas=nilaiPilihanSuara(v);
    const cocokSekarang=!!sekarang&&semua.some(s=>
      labelSuara(s).toLowerCase()===labelSuara(v).toLowerCase()
      &&cocokPilihanSuara(s,sekarang));
    if(cocokSekarang) sekarangTerlihat=true;
    const option=document.createElement('option');
    // Nilai lama dipertahankan apa adanya supaya Simpan tidak
    // aktif hanya karena daftar suara baru datang.
    option.value=cocokSekarang?sekarang:identitas;
    option.textContent=labelSuara(v);
    option.dataset.group=(indo(v)||melayu(v))
      ?(en?'Indonesian / Malay':'Indonesia / Melayu')
      :(en?'Other languages':'Bahasa lain');
    const jenisSuara=jenisSuaraDariNama(
      (v.name||'')+' '+(v.voiceURI||''));
    const namaBahasa={id:'indonesia indonesian',ms:'melayu malay',
      en:'inggris english',ja:'jepang japanese',de:'jerman german',
      ko:'korea korean',zh:'cina chinese mandarin',
      ar:'arab arabic',es:'spanyol spanish',fr:'prancis french',
      it:'italia italian',pt:'portugis portuguese',
      nl:'belanda dutch',ru:'rusia russian',hi:'hindi',
      th:'thailand thai',vi:'vietnam vietnamese',
      tr:'turki turkish',pl:'polandia polish',
      sv:'swedia swedish',da:'denmark danish',
      nb:'norwegia norwegian',fi:'finlandia finnish',
      cs:'ceko czech',hu:'hungaria hungarian',
      ro:'rumania romanian',uk:'ukraina ukrainian',
      el:'yunani greek',he:'ibrani hebrew',fa:'persia persian',
      ur:'urdu',bn:'bengali',ta:'tamil',te:'telugu',
      fil:'filipina filipino tagalog',sw:'swahili'};
    option.dataset.search=[v.name,v.lang,v.voiceURI,
      jenisSuara==='wanita'?'wanita female perempuan'
        :jenisSuara==='pria'?'pria male laki':'',
      namaBahasa[String(v.lang||'').toLowerCase().split(/[-_]/)[0]]||''
      ].join(' ');
    select.appendChild(option);
  }
  if(sekarang&&!sekarangTerlihat){
    const option=document.createElement('option');
    option.value=sekarang;
    option.textContent=namaSuaraBersih(namaPilihanSuara(sekarang));
    option.dataset.group=en?'Saved voice':'Suara tersimpan';
    option.dataset.search=option.textContent+' '+sekarang;
    select.appendChild(option);
  }
  if(bawaan&&suaraBawaan){
    select.dataset.otomatis='1';
    const wakilBawaan=daftar.find(v=>
      labelSuara(v).toLowerCase()
        ===labelSuara(suaraBawaan).toLowerCase());
    select.value=nilaiPilihanSuara(wakilBawaan||suaraBawaan);
  }else{
    delete select.dataset.otomatis;
    select.value=sekarang;
  }
  // Samakan tombol dropdown custom tanpa mengubah nilai,
  // jadi Simpan tidak aktif hanya karena daftar suara datang.
  // Tanda ini mencegah listener bahasa memanggil ulang
  // perbaruiInfoSuaraPesan tanpa henti.
  select.dataset.mengisiPilihan='1';
  select.dispatchEvent(new Event('change',{bubbles:true}));
  delete select.dataset.mengisiPilihan;
}
function sesuaikanJenisDanBahasaSuara(form,sumber){
  const jenisEl=form?.querySelector('[name=ttsVoiceGender]');
  const bahasaEl=form?.querySelector('[name=ttsVoice]');
  if(!jenisEl||!bahasaEl) return;
  const pilihan=nilaiSuaraFormEl(bahasaEl);
  const suara=typeof speechSynthesis!=='undefined'
    ?(speechSynthesis.getVoices?.()||[]).find(v=>
      cocokPilihanSuara(v,pilihan)):null;
  const jenisDikenal=jenisSuaraDariNama(
    suara?.name||namaPilihanSuara(pilihan));
  const jenis=normalkanJenisSuara(jenisEl.value);
  // v173 Mengganti Pilihan suara harus benar-benar bekerja
  // (user 2026-12-28: "Suara pria belum bisa"). Bila suara
  // spesifik yang terpilih jenisnya dikenal dan melawan
  // Pilihan suara baru, Pilihan bahasa suara beralih ke
  // suara bahasa Indonesia bawaan jenis itu dan terlihat
  // berubah di dropdownnya, bukan tetap suara lama.
  // Memilih suara spesifik yang jenisnya dikenal tetap
  // menyinkronkan kolom jenisnya.
  if(sumber==='jenis'&&pilihan&&jenisDikenal
      &&jenisDikenal!==jenis){
    bahasaEl.value='';
    delete bahasaEl.dataset.otomatis;
    bahasaEl.dispatchEvent(new Event('input',{bubbles:true}));
    bahasaEl.dispatchEvent(new Event('change',{bubbles:true}));
  }
  if(sumber==='bahasa'&&jenisDikenal&&jenisDikenal!==jenis){
    jenisEl.value=jenisDikenal;
    jenisEl.dispatchEvent(new Event('change',{bubbles:true}));
  }
}
let handlerSuaraPesan=null;
function pasangHandlerSuaraPesan(form){
  if(typeof speechSynthesis==='undefined') return;
  if(handlerSuaraPesan)
    speechSynthesis.removeEventListener?.('voiceschanged',
      handlerSuaraPesan);
  handlerSuaraPesan=()=>{
    if(!form.isConnected){ lepasHandlerSuaraPesan(); return; }
    perbaruiInfoSuaraPesan(form);
  };
  speechSynthesis.addEventListener?.('voiceschanged',
    handlerSuaraPesan);
}
function lepasHandlerSuaraPesan(){
  if(typeof speechSynthesis!=='undefined'&&handlerSuaraPesan)
    speechSynthesis.removeEventListener?.('voiceschanged',
      handlerSuaraPesan);
  handlerSuaraPesan=null;
}
function perbaruiInfoSuaraPesan(form){
  const note=form?.querySelector('[data-tts-voice-note]');
  if(!note) return;
  const en=loadStore().account.language==='en';
  if(typeof speechSynthesis==='undefined'){
    note.textContent=en
      ?'This browser does not provide a message voice. Check OBS/browser speech voices.'
      :'Browser ini tidak menyediakan suara pembaca pesan. Periksa suara pembaca di OBS/browser.';
    return;
  }
  isiPilihanSuaraPesan(form);
  const pilihan=nilaiSuaraFormEl(
    form.querySelector('[name=ttsVoice]'));
  const jenis=normalkanJenisSuara(
    form.querySelector('[name=ttsVoiceGender]')?.value);
  const labelJenis=jenis==='pria'?'pria':'wanita';
  const labelJenisEn=jenis==='pria'?'male':'female';
  const info=infoSuaraPesan(speechSynthesis.getVoices?.()||[],
    pilihan,jenis);
  // v173 Bila jenis suara yang dipakai tidak cocok, nadanya
  // disesuaikan dan catatan menyebutnya jujur, bukan hanya
  // memperingatkan tidak ada suara pria/wanita.
  const nada=nadaSuaraPesan(info,jenis);
  const teksNada=nada<1
    ?(en?' Its pitch is lowered so it sounds male.'
      :' Nadanya diturunkan supaya terdengar pria.')
    :nada>1
      ?(en?' Its pitch is raised so it sounds female.'
        :' Nadanya dinaikkan supaya terdengar wanita.')
      :'';
  note.textContent=!info
    ?(en?'No voices reported by this browser yet.'
      :'Browser ini belum melaporkan suara.')
    :info.pilihanHilang
      ?(en?`Warning: the saved voice is not in this browser. It will use ${info.name}.`
        :`Peringatan: suara pilihan tidak ada di browser ini. Yang dipakai ${info.name}.`)+teksNada
      :info.terpilih||info.jenisCocok
        ?(en?`Selected voice: ${info.name} (${info.lang}).`
          :`Suara pilihan: ${info.name} (${info.lang}).`)+teksNada
        :info.indonesia&&!(jenis==='pria'?info.wanita:info.pria)
          ?(en?`Selected voice: ${info.name} (${info.lang}). This browser does not label its gender.`
            :`Suara pilihan: ${info.name} (${info.lang}). Browser ini tidak menandai jenis suaranya.`)+teksNada
          :(en?`Selected voice: ${info.name} (${info.lang}). No Indonesian ${labelJenisEn} voice in this browser.`
            :`Suara pilihan: ${info.name} (${info.lang}). Tidak ada suara ${labelJenis} bahasa Indonesia di browser ini.`)+teksNada;
}
// v243 Penanda emoji langsung di semua kolom teks yang
// bisa diisi user: merah rapat di bawah kolomnya saat
// mengetik dan untuk data lama berisi emoji. Kata sandi,
// pencarian, dan teks OCR bukti bukan kolom nama/judul/
// pesan, jadi tidak ditandai di sini; validator masing-
// masing tetap berlaku.
function labelKolomEmoji(input,en=false){
  const nama=input.name||'';
  const peta={
    streamerName:['Nama streamer','Streamer name'],
    profileName:['Nama streamer','Streamer name'],
    profileSlug:['Nama halaman','Page name'],
    slug:['Nama halaman','Page name'],
    walletOwner:['Nama pemilik','Owner name'],
    walletNumber:['Nomor wallet / bank','Wallet / bank number'],
    walletProvider:['Penyedia wallet / bank','Wallet / bank provider'],
    ttsNickname:['Nama panggilan TTS','TTS nickname'],
    title:['Judul Milestone','Milestone title'],
    name:['Nama pengirim','Sender name'],
    message:['Pesan','Message'],
    words:['Kata tambahan','Extra word'],
    email:['Email','Email'],newEmail:['Email baru','New email'],
    custom:['Nominal','Amount'],amount:['Nominal','Amount'],
    link:['Link','Link'],mediaLink:['Link media','Media link'],
    manualLink:['Link khusus','Special link'],
    code:['Kode unik media','Unique media code'],
    emailCode:['Kode verifikasi','Verification code']};
  if(input.hasAttribute('data-banned-test-input'))
    return en?'Example name or message':'Contoh nama atau pesan';
  if(peta[nama]) return peta[nama][en?1:0];
  const aria=input.getAttribute('aria-label');
  if(aria) return aria.replace(/\s*[○*]\s*$/,'').trim();
  const label=input.closest('label');
  const teks=label?[...label.childNodes]
    .filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ')
    .replace(/\s+/g,' ').replace(/\s*[○*]\s*$/,'').trim():'';
  return teks||(en?'This field':'Kolom ini');
}
function tandaiEmojiKolom(input){
  if(!input||input.tagName==='SELECT') return;
  const tipe=(input.type||'text').toLowerCase();
  if(['password','file','checkbox','radio','range','color',
      'hidden','search','submit','button'].includes(tipe)) return;
  if(['password','confirmPassword','oldPassword','newPassword',
      'repeatPassword','proofText'].includes(input.name)) return;
  if(input.hasAttribute('data-banned-search')
      ||input.closest('.dropdown-search')) return;
  const wadah=input.closest('.item-col')||input.closest('label')
    ||input.parentElement;
  if(!wadah) return;
  const en=loadStore().account?.language==='en';
  const berEmoji=adaEmoji(input.value);
  const statis=wadah.querySelector('[data-static-error]');
  let errorEl=wadah.querySelector('[data-emoji-error]');
  if(berEmoji){
    const alasanAwal=alasanEmoji(labelKolomEmoji(input,en),en?'en':'id');
    // v245 Slot error statis jangan pernah ditandai sebagai
    // error emoji buatan penanda: dulu slot judul Milestone
    // ikut terhapus permanen begitu emoji diganti isian
    // tidak sah lain (63 huruf/kosong), jadi alasan merah
    // dan hitungan huruf hilang sampai render ulang.
    if(!errorEl) errorEl=[...wadah.querySelectorAll(
      '.field-error:not([data-static-error])')]
      .find(el=>el.textContent===alasanAwal);
    if(errorEl&&!errorEl.hasAttribute('data-static-error'))
      errorEl.dataset.emojiError='1';
    input.setAttribute('aria-invalid','true');
    input.classList.add('input-tidak-sah');
    const alasan=alasanEmoji(labelKolomEmoji(input,en),en?'en':'id');
    if(statis){
      if(statis.textContent!==alasan) statis.textContent=alasan;
      statis.hidden=false;
      const petunjuk=wadah.querySelector('.field-hint');
      if(petunjuk) petunjuk.hidden=true;
      return;
    }
    if(!errorEl){
      errorEl=document.createElement('p');
      errorEl.className='error field-error';
      errorEl.dataset.emojiError='1';
      errorEl.dataset.fieldError=input.name
        ||(input.hasAttribute('data-banned-test-input')
          ?'bannedTest':'');
      errorEl.setAttribute('role','alert');
      errorEl.id='error-emoji-'+Math.random().toString(36).slice(2,8);
      if(wadah.classList.contains('item-col')
          ||wadah.classList.contains('check')
          ||input.parentElement!==wadah)
        wadah.appendChild(errorEl);
      else input.after(errorEl);
      if(input.dataset.describedbyAwal===undefined)
        input.dataset.describedbyAwal=
          input.getAttribute('aria-describedby')||'';
      const awal=input.dataset.describedbyAwal.split(/\s+/)
        .filter(id=>id&&id!==errorEl.id).join(' ');
      input.dataset.describedbyAwal=awal;
      input.setAttribute('aria-describedby',
        (awal?awal+' ':'')+errorEl.id);
    }
    if(errorEl.textContent!==alasan) errorEl.textContent=alasan;
    errorEl.hidden=false;
    return;
  }
  if(errorEl&&errorEl.hasAttribute('data-static-error')){
    // Slot statis hanya dikosongkan, tidak dihapus.
    if(/emoji/i.test(errorEl.textContent)){
      errorEl.textContent=''; errorEl.hidden=true;
    }
    delete errorEl.dataset.emojiError;
  }else if(errorEl){
    errorEl.remove();
    const errorLain=wadah.querySelector(
      '.field-error:not([data-static-error])');
    if(!errorLain&&!(statis&&!statis.hidden
        &&statis.textContent.trim())){
      input.removeAttribute('aria-invalid');
      input.classList.remove('input-tidak-sah');
      if(input.dataset.describedbyAwal!==undefined){
        if(input.dataset.describedbyAwal)
          input.setAttribute('aria-describedby',
            input.dataset.describedbyAwal);
        else input.removeAttribute('aria-describedby');
        delete input.dataset.describedbyAwal;
      }
    }
  }else if(statis){
    // v244 Petunjuk/hitungan huruf yang disembunyikan saat
    // emoji tampil wajib kembali begitu emoji hilang,
    // walau teks error statis sudah ditimpa alasan lain
    // (mis. judul 41 huruf) oleh validator kolomnya.
    // Selama error lain masih tampil petunjuk tetap
    // sembunyi; validator kolom memulihkannya saat sah.
    if(/emoji/i.test(statis.textContent)){
      statis.textContent=''; statis.hidden=true;
    }
    if(statis.hidden||!statis.textContent.trim()){
      const petunjuk=wadah.querySelector('.field-hint');
      if(petunjuk) petunjuk.hidden=false;
    }
  }
}
function pasangPenandaEmoji(){
  document.querySelectorAll('input,textarea').forEach(input=>{
    tandaiEmojiKolom(input);
    if(input.dataset.penandaEmoji==='1') return;
    input.dataset.penandaEmoji='1';
    const tandai=()=>setTimeout(()=>tandaiEmojiKolom(input),0);
    input.addEventListener('input',tandai);
    input.addEventListener('change',tandai);
  });
}
function tandaiLewatBatas(input,paksa=null){
  if(!input?.dataset) return;
  const lewat=paksa||kolomLewatBatas(input);
  const wadah=input.closest('.item-col')||input.closest('label')
    ||input.parentElement;
  let errorEl=wadah?.querySelector('[data-batas-error]');
  if(lewat){
    input.setAttribute('aria-invalid','true');
    input.classList.add('input-tidak-sah');
    input.dataset.lewatBatas='1';
    // v252 Sisipan ditolak utuh karena melewati maks:
    // alasannya tetap tampil di slot statis kolomnya,
    // nilai lama tidak berubah diam-diam jadi nominal lain.
    if(paksa){
      input.dataset.batasPaksa='1';
      const statis=wadah?.querySelector('[data-static-error]');
      if(statis){
        const enP=loadStore().account?.language==='en';
        statis.textContent=enP
          ?`Max ${angkaRibuan(paksa.batas)}.`
          :`Maksimal ${angkaRibuan(paksa.batas)}.`;
        statis.hidden=false;
        const petunjuk=wadah.querySelector('.field-hint');
        if(petunjuk) petunjuk.hidden=true;
      }
    }
    // Slot error statis (judul/target Milestone, maksimal
    // lagu) sudah memberi alasan di tempatnya; jangan dobel.
    if(wadah&&!wadah.querySelector('[data-static-error]')){
      if(!errorEl){
        errorEl=document.createElement('p');
        errorEl.className='error field-error';
        errorEl.dataset.batasError='1';
        errorEl.setAttribute('role','alert');
        if(wadah.classList.contains('item-col')
            ||input.parentElement!==wadah)
          wadah.appendChild(errorEl);
        else input.after(errorEl);
      }
      const en=loadStore().account?.language==='en';
      errorEl.textContent=lewat.jenis==='huruf'
        ?(en?`Max ${lewat.batas} characters.`
          :`Maksimal ${lewat.batas} huruf.`)
        :(en?`Max ${angkaRibuan(lewat.batas)}.`
          :`Maksimal ${angkaRibuan(lewat.batas)}.`);
      errorEl.hidden=false;
    }
    return;
  }
  if(input.dataset.lewatBatas==='1'){
    delete input.dataset.lewatBatas;
    if(input.dataset.batasPaksa==='1'){
      delete input.dataset.batasPaksa;
      const statis=wadah?.querySelector('[data-static-error]');
      if(statis&&/^Maksimal |^Max /.test(statis.textContent)){
        statis.textContent=''; statis.hidden=true;
        const petunjuk=wadah.querySelector('.field-hint');
        if(petunjuk) petunjuk.hidden=false;
      }
    }
    errorEl?.remove();
    if(!adaEmoji(input.value)){
      input.removeAttribute('aria-invalid');
      input.classList.remove('input-tidak-sah');
    }
  }
}
function pasangBatasKerasKolom(){
  document.querySelectorAll(
    '[data-batas-huruf],[data-batas-angka]')
    .forEach(input=>{
      input._nilaiSebelumBatas=input.value;
      tandaiLewatBatas(input);
    });
  if(document.documentElement.dataset.batasKerasReady) return;
  document.documentElement.dataset.batasKerasReady='1';
  document.addEventListener('beforeinput',event=>{
    const input=event.target;
    if(!input?.dataset
        ||(!input.dataset.batasHuruf
          &&!input.dataset.batasAngka)) return;
    const jenis=event.inputType||'';
    if(!jenis.startsWith('insert')) return;
    const sisip=event.data
      ??event.dataTransfer?.getData('text/plain')
      ??(jenis==='insertParagraph'
        ||jenis==='insertLineBreak'?'\n':'');
    if(!sisip) return;
    // Kolom tanpa posisi kursor terbaca (email/angka) dijaga
    // maxlength/max bawaannya sendiri.
    if(input.selectionStart===null
        ||input.selectionStart===undefined) return;
    const hasil=input.dataset.batasHuruf
      ?hasilSisipBatasHuruf(input.value,
          input.selectionStart,input.selectionEnd,sisip,
          Number(input.dataset.batasHuruf),
          input.dataset.batasHitung)
      :hasilSisipBatasAngka(input.value,
          input.selectionStart,input.selectionEnd,sisip,
          Number(input.dataset.batasAngka));
    if(hasil&&!hasil.penuh) return;
    event.preventDefault();
    if(!hasil){
      // v252 Ditolak utuh: beri tahu batasnya di kolomnya.
      if(input.dataset.batasAngka)
        tandaiLewatBatas(input,{jenis:'angka',
          batas:Number(input.dataset.batasAngka)});
      return;
    }
    input.value=hasil.value;
    try{ input.setSelectionRange(hasil.caret,hasil.caret); }
    catch(e){}
    input.dispatchEvent(new Event('input',{bubbles:true}));
  });
  // Jalan cadangan tempel/seret/isi otomatis/IME yang lolos
  // beforeinput: potong hanya kelebihan barunya. Nilai lama
  // yang sudah lewat batas tidak dipotong; menambah lagi
  // dikembalikan ke nilai sebelumnya.
  document.addEventListener('input',event=>{
    const input=event.target;
    if(!input?.dataset
        ||(!input.dataset.batasHuruf
          &&!input.dataset.batasAngka)) return;
    const sebelum=input._nilaiSebelumBatas;
    // Input sintetis sinkron tab lain/draft tidak boleh
    // memotong data lama yang lewat batas.
    if(!event.isTrusted){
      input._nilaiSebelumBatas=input.value;
      tandaiLewatBatas(input);
      return;
    }
    if(kolomLewatBatas(input)){
      if(sebelum!==undefined&&kolomLewatBatas(
          {value:sebelum,dataset:input.dataset})){
        if(String(input.value).length
            >String(sebelum).length)
          input.value=sebelum;
      }else if(input.dataset.batasHuruf){
        const batas=Number(input.dataset.batasHuruf);
        let hasil='';
        for(const potong of potonganHuruf(
            input.value,input.dataset.batasHitung)){
          if(hitungHurufKolom(hasil+potong,
              input.dataset.batasHitung)>batas) break;
          hasil+=potong;
        }
        input.value=hasil;
      }else{
        // v252 Jalan cadangan juga menolak utuh: kembali
        // ke nilai sebelum sisipan, bukan potong ekornya
        // jadi nominal sah lain, dan batasnya diberi tahu.
        const maks=Number(input.dataset.batasAngka);
        input.value=sebelum!==undefined?sebelum:'';
        tandaiLewatBatas(input,{jenis:'angka',batas:maks});
        input._nilaiSebelumBatas=input.value;
        return;
      }
    }
    input._nilaiSebelumBatas=input.value;
    tandaiLewatBatas(input);
  },true);
  document.addEventListener('focusin',event=>{
    const input=event.target;
    if(input?.dataset&&(input.dataset.batasHuruf
        ||input.dataset.batasAngka))
      input._nilaiSebelumBatas=input.value;
  });
}
function bind(){
  pasangListenerPlayer();
  pasangBatasKerasKolom();
  pasangPenandaEmoji();
  enhanceDropdowns();
  // v123 Timer contoh alert dibersihkan tiap halaman digambar
  // ulang supaya tidak menumpuk dan contoh tidak melompat.
  if(!document.querySelector('[data-contoh-stage]'))
    clearInterval(contohAlertTimer);
  document.querySelectorAll('form').forEach(form=>{
    form.addEventListener('input',event=>{
      // v234 Sinkron tab lain mengirim input sintetis;
      // hanya ketikan user sendiri yang membatalkan
      // konfirmasi Simpan yang sedang terbuka.
      if(!event.isTrusted) return;
      const btn=konfirmasiMengambang?.btn;
      if(btn?.type==='submit'&&btn.closest('form')===form)
        tutupKonfirmasiMengambang(false);
    });
  });
  document.querySelectorAll(
    '.overlay-panel form,.profile-form,.wallet-form,.display-form'
  ).forEach(form=>{
    perbaruiTombolSimpan(form,true);
    const tandai=()=>perbaruiTombolSimpan(form);
    form.addEventListener('input',event=>{
      tandai();
      const itemField=event.target.closest?.('[data-item-field]');
      if(itemField) perbaruiItemList(itemField);
    });
    form.addEventListener('change',tandai);
    form.addEventListener('click',event=>{
      if(event.target.closest('[data-add-item],[data-remove-item]')) tandai();
    });
  });
  jadwalkanStatusTesPengaturan();
  const daftarForm=document.querySelector('.auth-form[data-mode="daftar"]');
  if(daftarForm){
    // Ketersediaan nama halaman hanya hijau sesudah cek Supabase membuktikan
    // belum dipakai. Cek tetap jalan walau pendaftaran ditutup.
    let slugAvailable=false, slugCheckTimer=null, slugCheckToken=0;
    const updateRules=()=>{
      const rules=registrationRules({slug:daftarForm.slug.value,password:daftarForm.password.value,confirmPassword:daftarForm.confirmPassword.value,slugAvailable});
      daftarForm.querySelectorAll('[data-rule]').forEach(li=>li.classList.toggle('ok',!!rules[li.dataset.rule]));
    };
    const scheduleSlugCheck=()=>{
      slugAvailable=false; updateRules();
      clearTimeout(slugCheckTimer);
      const nama=daftarForm.slug.value, token=++slugCheckToken;
      slugCheckTimer=setTimeout(async()=>{
        const hasil=await checkSlugAvailable(nama);
        if(token!==slugCheckToken || daftarForm.slug.value!==nama) return;
        slugAvailable=hasil.available===true && hasil.checked===true;
        updateRules();
      },400);
    };
    daftarForm.slug.addEventListener('input',scheduleSlugCheck);
    // v167 Nama streamer emoji diberi tahu langsung di bawah
    // kolomnya walau tombol Daftar mati selama pendaftaran
    // ditutup; fokus tetap di kolom yang sedang diketik.
    daftarForm.streamerName.addEventListener('input',()=>{
      const nilai=daftarForm.streamerName.value;
      if(!nilai.trim()){ bersihkanErrorKolom(daftarForm); return; }
      const cek=validateNamaWajib('Nama streamer',nilai,'streamerName',30);
      if(cek.ok) bersihkanErrorKolom(daftarForm);
      else tampilkanErrorKolom(daftarForm,cek,{fokus:false});
    });
    ['password','confirmPassword'].forEach(name=>daftarForm[name].addEventListener('input',updateRules));
    updateRules();
  }
  document.querySelectorAll('.auth-form [data-eye]').forEach(btn=>btn.addEventListener('click',()=>{
    const form=btn.closest('.auth-form'), input=form[btn.dataset.eye];
    const tampil=input.type==='password';
    input.type=tampil?'text':'password';
    const label=btn.dataset.eye==='password'?'kata sandi':'konfirmasi kata sandi';
    btn.setAttribute('aria-label',(tampil?'Sembunyikan ':'Tampilkan ')+label);
    btn.setAttribute('aria-pressed',String(tampil));
    btn.title=(tampil?'Sembunyikan ':'Tampilkan ')+label;
    btn.innerHTML=tampil?EYE_OFF_SVG:EYE_SVG;
    btn.classList.toggle('on',tampil);
    input.focus();
  }));
  document.querySelectorAll('[data-control]').forEach(btn=>btn.addEventListener('click',()=>{
    const store=loadStore();
    const antreanDijeda=store.control.queuePaused;
    applyControl(store,btn.dataset.control); render();
    if(btn.dataset.control==='putar-ulang-video-terakhir'&&antreanDijeda)
      tampilkanPemberitahuanMengambang(
        'Video ulangan menunggu paling depan. Antrean tetap dijeda.','',5000,btn);
    if(btn.dataset.control==='stop')
      tampilkanPemberitahuanMengambang(
        'Video dihentikan. Antrean dijeda.','',5000,btn);
  }));
  // v144 Sub menu berperan tab: panah kiri/kanan, Home, End
  // memindahkan tab seperti tab sungguhan, fokus ikut pindah.
  const panahTab=(selector)=>{
    const tabs=[...document.querySelectorAll(selector)];
    tabs.forEach((btn,i)=>btn.addEventListener('keydown',event=>{
      let tujuan=null;
      if(event.key==='ArrowRight') tujuan=tabs[(i+1)%tabs.length];
      else if(event.key==='ArrowLeft')
        tujuan=tabs[(i-1+tabs.length)%tabs.length];
      else if(event.key==='Home') tujuan=tabs[0];
      else if(event.key==='End') tujuan=tabs[tabs.length-1];
      if(!tujuan) return;
      event.preventDefault(); tujuan.click(); tujuan.focus({preventScroll:true});
    }));
  };
  panahTab('[data-kontrol-tab]'); panahTab('[data-overlay-tab]');
  document.querySelectorAll('[data-kontrol-tab]').forEach(btn=>btn.addEventListener('click',()=>{
    // v206 Konfirmasi panel lama tidak melayang ke tab lain.
    tutupKonfirmasiMengambang(false);
    tutupPemberitahuanMengambang();
    // Pindah tab tanpa gambar ulang supaya pratinjau video di
    // Kontrol Live tidak dimuat ulang dari awal.
    kontrolTab=btn.dataset.kontrolTab;
    document.querySelectorAll('[data-kontrol-tab]').forEach(b=>{
      const aktif=b.dataset.kontrolTab===kontrolTab;
      b.classList.toggle('active',aktif); b.setAttribute('aria-selected',String(aktif)); b.tabIndex=aktif?0:-1;
    });
    document.querySelectorAll('.kontrol-panel').forEach(panel=>{
      const aktif=panel.id==='panel-'+kontrolTab;
      panel.classList.toggle('show',aktif); panel.hidden=!aktif;
    });
    geserTabAktif('.kontrol-tabs');
    requestAnimationFrame(()=>perbaruiPetunjukGeser());
  }));
  // Tab aktif digeser mendatar di dalam barisnya saja; halaman
  // jangan ikut naik ke atas saat render ulang. Dipakai sub menu
  // Overlay dan Kontrol Live HP yang sama-sama bisa digeser.
  const geserTabAktif=selector=>{
    const baris=document.querySelector(selector);
    const aktif=baris?.querySelector('button.active');
    if(!baris||!aktif) return;
    // v207 Geser seminimal mungkin: tab aktif utuh terlihat,
    // tetangga tidak terpotong dua sisi tanpa tanda; sisi yang
    // masih ada isi diberi fade petunjuk geser.
    const barRect=baris.getBoundingClientRect();
    const aktifRect=aktif.getBoundingClientRect();
    let tujuan=baris.scrollLeft;
    if(aktifRect.left<barRect.left+64)
      tujuan=baris.scrollLeft+(aktifRect.left-barRect.left)-64;
    else if(aktifRect.right>barRect.right-64)
      tujuan=baris.scrollLeft+(aktifRect.right-barRect.right)+64;
    baris.scrollTo({left:Math.max(0,tujuan),behavior:'instant'});
    const tandaiFade=()=>{
      baris.classList.toggle('geser-kiri',baris.scrollLeft>2);
      baris.classList.toggle('geser-kanan',
        baris.scrollLeft<baris.scrollWidth-baris.clientWidth-2);
    };
    if(!baris.dataset.fadeTerpasang){
      baris.dataset.fadeTerpasang='1';
      baris.addEventListener('scroll',tandaiFade,{passive:true});
    }
    tandaiFade();
  };
  document.querySelectorAll('[data-overlay-tab]').forEach(btn=>btn.addEventListener('click',()=>{
    // v206 Konfirmasi sub menu lama tidak melayang ke panel
    // lain dan tombol Ya-nya tidak bisa dipencet dari sana.
    tutupKonfirmasiMengambang(false);
    tutupPemberitahuanMengambang();
    // Pindah sub menu tanpa gambar ulang: perubahan yang belum
    // disimpan di form lain tidak hilang diam-diam.
    // v211 Klik tab masuk history (pushState, bukan hash:
    // tidak gambar ulang, draft utuh); Back/refresh benar.
    if(btn.dataset.overlayTab!==overlayTab)
      history.pushState(null,'','#/pengaturan-overlay?tab='+btn.dataset.overlayTab);
    overlayTab=btn.dataset.overlayTab;
    document.querySelectorAll('[data-overlay-tab]').forEach(b=>{
      const aktif=b.dataset.overlayTab===overlayTab;
      b.classList.toggle('active',aktif); b.setAttribute('aria-selected',String(aktif));
      b.tabIndex=aktif?0:-1;
    });
    document.querySelectorAll('.overlay-panel').forEach(panel=>{
      const aktif=panel.id==='overlay-panel-'+overlayTab;
      panel.classList.toggle('show',aktif); panel.hidden=!aktif;
    });
    geserTabAktif('.overlay-tabs');
    document.querySelector('[data-nav="overlay"]')
      ?.setAttribute('href','#/pengaturan-overlay?tab='+overlayTab);
    tampilkanPemberitahuanSimpanTertunda();
    document.querySelector('.milestone-form')
      ?._perbaruiMilestone?.();
    document.querySelector('.subathon-form')
      ?._perbaruiSubathon?.();
  }));
  document.querySelectorAll('[data-buka-kontrol-tab]').forEach(btn=>
    btn.addEventListener('click',()=>{
      document.querySelector(
        `.kontrol-tabs [data-kontrol-tab="${btn.dataset.bukaKontrolTab}"]`)
        ?.click();
      requestAnimationFrame(()=>{
        const kolom=document.querySelector('.kontrol-held-column');
        kolom?.scrollIntoView({block:'start',behavior:'instant'});
        kolom?.querySelector('h2')?.setAttribute('tabindex','-1');
        kolom?.querySelector('h2')?.focus({preventScroll:true});
      });
    }));
  document.querySelectorAll('[data-buka-overlay-tab]').forEach(btn=>
    btn.addEventListener('click',()=>{
      const tab=document.querySelector(
        `.overlay-tabs [data-overlay-tab="${btn.dataset.bukaOverlayTab}"]`);
      tab?.click();
      // v227 Chip aktivasi ada di panel yang baru disembunyikan:
      // fokus pindah ke tab tujuannya yang tampil, bukan hilang.
      tab?.focus({preventScroll:true});
    }));
  let timerKontrolQr=null;
  document.querySelectorAll('[data-toggle-kontrol-qr]').forEach(btn=>
    btn.addEventListener('click',()=>{
      const panel=document.querySelector('#kontrol-qr');
      if(!panel) return;
      const tampil=panel.hidden;
      panel.hidden=!tampil;
      btn.setAttribute('aria-expanded',String(tampil));
      btn.textContent=tampil?(loadStore().account.language==='en'?'Hide QR':'Sembunyikan QR'):(loadStore().account.language==='en'?'Show QR':'Tampilkan QR');
      clearTimeout(timerKontrolQr);
      if(tampil) timerKontrolQr=setTimeout(()=>{
        panel.hidden=true;
        btn.setAttribute('aria-expanded','false');
        btn.textContent=loadStore().account.language==='en'?'Show QR':'Tampilkan QR';
      },LINK_TAMPIL_MS);
    }));
  geserTabAktif('.overlay-tabs');
  geserTabAktif('.kontrol-tabs');
  if(!document.documentElement.dataset.tabAktifResize){
    document.documentElement.dataset.tabAktifResize='1';
    addEventListener('resize',()=>{
      geserTabAktif('.overlay-tabs'); geserTabAktif('.kontrol-tabs');
    });
  }
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    geserTabAktif('.overlay-tabs'); geserTabAktif('.kontrol-tabs');
  }));
  // Contoh alert bergantian otomatis pesan, video, lagu, gift
  // besar; titik di
  // bawahnya bisa dipencet streamer untuk melihat contoh tertentu.
  document.querySelectorAll('[data-contoh-stage]').forEach(stage=>{
    const form=stage.closest('form');
    const panels=[...stage.querySelectorAll('[data-contoh-panel]')];
    const dots=[...form.querySelectorAll('[data-contoh-dot]')];
    let idx=contohAlertIdx;
    let animasi=normalkanEnumTampilan({alertAnimation:form.querySelector('[name=alertAnimation]')?.value}).alertAnimation;
    const tampil=i=>{ idx=i; contohAlertIdx=i;
      panels.forEach((panel,j)=>{ panel.hidden=j!==i;
        if(j===i) panel.querySelectorAll('iframe[data-src]')
          .forEach(f=>{ f.src=f.dataset.src; f.removeAttribute('data-src'); });
        if(j===i){ panel.classList.remove('alert-anim-muncul','alert-anim-geser','alert-anim-pudar');
          void panel.offsetWidth; panel.classList.add('alert-anim-'+animasi); } });
      dots.forEach((dot,j)=>{ dot.classList.toggle('active',j===i); dot.setAttribute('aria-pressed',String(j===i)); });
      const label=form.querySelector('[data-contoh-jenis]');
      if(label){ const enL=loadStore().account.language==='en';
        label.textContent=(enL?'Example: ':'Contoh: ')
          +labelContohAlert(panels[i]?.dataset.contohPanel,enL); }
    };
    // v141 Contoh tidak berganti sendiri saat panel Umum
    // tidak tampil, tab browser di belakang, kursor/fokus
    // sedang di contoh, atau HP meminta kurangi gerak.
    // Titik tetap bisa dipencet manual.
    let diarahkan=false,fokus=false;
    const kurangiGerak=typeof matchMedia!=='undefined'
      &&matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bolehJalan=()=>!kurangiGerak&&!document.hidden
      &&!diarahkan&&!fokus
      &&!stage.closest('.overlay-panel')?.hidden;
    const jalan=()=>{ clearInterval(contohAlertTimer);
      contohAlertTimer=setInterval(()=>{
        if(bolehJalan()) tampil((idx+1)%panels.length);
      },3500); };
    dots.forEach((dot,j)=>dot.addEventListener('click',()=>{ tampil(j); jalan(); }));
    stage.addEventListener('mouseenter',()=>{ diarahkan=true; });
    stage.addEventListener('mouseleave',()=>{ diarahkan=false; jalan(); });
    stage.addEventListener('focusin',()=>{ fokus=true; });
    stage.addEventListener('focusout',()=>{ fokus=false; jalan(); });
    form.querySelector('.contoh-dots')
      ?.addEventListener('focusin',()=>{ fokus=true; });
    form.querySelector('.contoh-dots')
      ?.addEventListener('focusout',()=>{ fokus=false; jalan(); });
    // v209 Tinggi kotak contoh dikunci setinggi panel
    // tertinggi pada pengaturan saat itu: form di bawah
    // tidak melompat tiap panel berganti otomatis.
    const kunciTinggiContoh=()=>{
      if(!stage.isConnected) return;
      const tersembunyi=panels.map(panel=>panel.hidden);
      // v212 Ukur selalu ukuran teks terbesar: ganti
      // Kecil/Sedang/Besar tidak mengubah tinggi kotak.
      const ukuranAsli=stage.className.match(/alert-size-(\w+)/)?.[1];
      if(ukuranAsli) stage.className=stage.className
        .replace(/alert-size-\w+/,'alert-size-besar');
      let tertinggi=0;
      panels.forEach(panel=>{
        panel.hidden=false;
        panel.style.position='absolute';
        panel.style.visibility='hidden';
        const gayaStage=getComputedStyle(stage); panel.style.left=gayaStage.paddingLeft; panel.style.right=gayaStage.paddingRight;
        panel.style.width='auto';
        tertinggi=Math.max(tertinggi,panel.offsetHeight);
        panel.style.removeProperty('position');
        panel.style.removeProperty('visibility');
        panel.style.removeProperty('left');
        panel.style.removeProperty('right');
        panel.style.removeProperty('width');
      });
      if(ukuranAsli) stage.className=stage.className
        .replace(/alert-size-\w+/,'alert-size-'+ukuranAsli);
      panels.forEach((panel,j)=>{ panel.hidden=tersembunyi[j]; });
      const gayaStage=getComputedStyle(stage);
      const minimal=window.innerWidth<=700?480:580;
      stage.style.height=Math.max(minimal,tertinggi
        +parseFloat(gayaStage.paddingTop)+parseFloat(gayaStage.paddingBottom))+'px';
    };
    tampil(idx); kunciTinggiContoh(); jalan();
    addEventListener('resize',kunciTinggiContoh);
    // Pilihan tampilan langsung mengubah contoh sebelum disimpan.
    // Ganti animasi langsung memutar ulang contoh yang tampil.
    form.querySelector('[name=alertAnimation]')?.addEventListener('change',e=>{
      animasi=kelasTampilan({alertAnimation:e.target.value}).animasi; tampil(idx); jalan(); });
    form.querySelector('[name=alertShape]')?.addEventListener('change',e=>{
      stage.className=stage.className.replace(/alert-bentuk-\w+/,'alert-bentuk-'+kelasTampilan({alertShape:e.target.value}).bentuk); tampil(idx); kunciTinggiContoh(); jalan(); });
    const aksenSelect=form.querySelector('[name=alertAccent]');
    const aksenSendiri=form.querySelector('[name=alertAccentCustom]');
    aksenSelect?.addEventListener('change',e=>{
      stage.style.setProperty('--alert-accent',e.target.value);
      if(aksenSendiri) aksenSendiri.value=e.target.value;
    });
    aksenSendiri?.addEventListener('input',()=>{
      if(!aksenSelect) return;
      let pilihan=[...aksenSelect.options]
        .find(o=>o.textContent==='Sendiri');
      if(!pilihan){
        pilihan=document.createElement('option');
        pilihan.textContent='Sendiri';
        aksenSelect.appendChild(pilihan);
      }
      pilihan.value=aksenSendiri.value;
      pilihan.dataset.color=aksenSendiri.value;
      aksenSelect.value=aksenSendiri.value;
      aksenSelect.dispatchEvent(new Event('input',{bubbles:true}));
      aksenSelect.dispatchEvent(new Event('change',{bubbles:true}));
    });
    form.querySelector('[name=alertTextSize]')?.addEventListener('change',e=>{
      stage.className=stage.className.replace(/alert-size-\w+/,'alert-size-'+kelasTampilan({alertTextSize:e.target.value}).ukuran);
      kunciTinggiContoh(); });
    form.querySelector('[name=alertPosition]')?.addEventListener('change',e=>{
      stage.className=stage.className.replace(/alert-pos-\w+/,'alert-pos-'+kelasTampilan({alertPosition:e.target.value}).posisi); });
    form.querySelector('[name=alertHorizontalPosition]')?.addEventListener('change',e=>{
      stage.className=stage.className.replace(/alert-samping-\w+/,'alert-samping-'+normalkanEnumTampilan({alertHorizontalPosition:e.target.value}).alertHorizontalPosition); });
  });
  document.querySelectorAll('.appearance-form').forEach(form=>{
    const toggle=form.querySelector('[name=alertSound]');
    const volume=form.querySelector('[name=alertSoundVolume]');
    const cek=form.querySelector('[data-check-alert-sound]');
    const hitung=form.querySelector('[data-alert-volume-count]');
    const peringatan=form.querySelector('[data-alert-volume-warning]');
    // v139 Suara alert mati: slider volume ikut nonaktif dan
    // Cek suara terlihat pucat. Volume 0% diperingatkan rapat
    // di bawah slider, Cek suara nonaktif karena tidak bunyi.
    const sinkron=()=>{ if(hitung&&volume) hitung.textContent=volume.value+'%';
      if(volume&&toggle) volume.disabled=!toggle.checked;
      if(cek&&toggle) cek.disabled=!toggle.checked||Number(volume?.value)===0;
      if(peringatan){
        const tampil=!!toggle?.checked&&Number(volume?.value)===0;
        peringatan.hidden=!tampil;
      } };
    toggle?.addEventListener('change',()=>{
      sinkron();
      if(form.dataset.resetting!=='1'
          &&toggle.checked&&Number(volume?.value)>0)
        mainkanSuaraAlert(volume?.value);
    });
    volume?.addEventListener('input',sinkron);
    cek?.addEventListener('click',()=>mainkanSuaraAlert(volume?.value));
    sinkron();
    // v139 Reset Tampilan overlay: semua pilihan
    // kembali bawaan dan contoh langsung berubah, tetapi
    // belum tersimpan sampai streamer menekan Simpan.
    // v141 Reset berpengaman: nonaktif bila sudah bawaan.
    // v142 Konfirmasinya mengambang dekat tombol Reset,
    // bukan tombolnya berubah teks jadi Yakin reset?.
    // Reset yang menyalakan Suara alert tidak membunyikan
    // suara sendiri.
    const resetBtn=form.querySelector('[data-reset-appearance]');
    const sudahBawaan=()=>{
      const nilai=name=>form.querySelector(`[name="${name}"]`)?.value;
      return nilai('alertShape')===DEFAULTS.alertShape
        &&nilai('alertAccent')===DEFAULTS.alertAccent
        &&nilai('alertTextSize')===DEFAULTS.alertTextSize
        &&nilai('alertPosition')===DEFAULTS.alertPosition
        &&nilai('alertHorizontalPosition')===DEFAULTS.alertHorizontalPosition
        &&nilai('alertAnimation')===DEFAULTS.alertAnimation
        &&Number(nilai('alertSoundVolume'))===DEFAULTS.alertSoundVolume
        &&!!toggle?.checked===DEFAULTS.alertSound;
    };
    const batalYakinReset=()=>{
      if(konfirmasiMengambang?.btn===resetBtn)
        tutupKonfirmasiMengambang(false);
    };
    const sinkronReset=()=>{
      if(!resetBtn) return;
      if(sudahBawaan()) batalYakinReset();
      resetBtn.disabled=sudahBawaan();
    };
    form.addEventListener('input',()=>{
      if(form.dataset.resetting!=='1'){ batalYakinReset(); sinkronReset(); }
      // v222 Draft Tampilan langsung menggerakkan pratinjau
      // Milestone juga, bukan hanya contoh alert Umum.
      document.querySelector('.milestone-form')
        ?._perbaruiMilestone?.();
      document.querySelector('.subathon-form')
        ?._perbaruiSubathon?.();
    });
    form.addEventListener('change',()=>{
      if(form.dataset.resetting!=='1'){ batalYakinReset(); sinkronReset(); }
      document.querySelector('.milestone-form')
        ?._perbaruiMilestone?.();
      document.querySelector('.subathon-form')
        ?._perbaruiSubathon?.();
    });
    sinkronReset();
    resetBtn?.addEventListener('click',()=>{
      if(sudahBawaan()){ sinkronReset(); return; }
      const enReset=loadStore().account.language==='en';
      mintaKonfirmasiMengambang(resetBtn,{
        judul:enReset?'Reset appearance?':'Yakin reset?',
        pesan:enReset?'All appearance choices return to defaults. Press Save afterwards to save.'
          :'Semua pilihan tampilan kembali ke bawaan. Tekan Simpan sesudahnya untuk menyimpan.',
        ya:enReset?'Yes, reset':'Ya, reset',
        onYa:()=>{
      form.dataset.resetting='1';
      const pasang=(name,value)=>{
        const el=form.querySelector(`[name="${name}"]`);
        if(!el||el.value===String(value)) return;
        el.value=value;
        el.dispatchEvent(new Event(
          el.tagName==='SELECT'?'change':'input',{bubbles:true}));
      };
      pasang('alertShape',DEFAULTS.alertShape);
      pasang('alertAccent',DEFAULTS.alertAccent);
      pasang('alertTextSize',DEFAULTS.alertTextSize);
      pasang('alertPosition',DEFAULTS.alertPosition);
      pasang('alertHorizontalPosition',DEFAULTS.alertHorizontalPosition);
      pasang('alertAnimation',DEFAULTS.alertAnimation);
      pasang('alertSoundVolume',DEFAULTS.alertSoundVolume);
      if(toggle&&toggle.checked!==DEFAULTS.alertSound){
        toggle.checked=DEFAULTS.alertSound;
        toggle.dispatchEvent(new Event('change',{bubbles:true}));
      }
      delete form.dataset.resetting;
      sinkron(); sinkronReset();
      perbaruiTombolSimpan(form);
      gulirBarisResetSimpan(form);
      tampilkanPemberitahuanMengambang(
        loadStore().account.language==='en'
          ?'Defaults applied. Press Save to save.'
          :'Bawaan dipasang. Tekan Simpan untuk menyimpan.','',8000,resetBtn);
        }});
    });
  });
  document.querySelectorAll('.gift-queue-form [name=autoplayLimit]').forEach(input=>{
    const peringatan=input.closest('label')?.querySelector('[data-autoplay-warning]');
    const sinkron=()=>{
      if(peringatan){
        peringatan.textContent=peringatanBatasRendah(input.value,loadStore().account.language)
          ||peringatanBatasTinggi(input.value,loadStore().account.language);
        peringatan.hidden=!peringatan.textContent;
      }
      // v138 Contoh gift besar di contoh alert ikut draft batas
      // yang belum disimpan, sama seperti pilihan tampilan lain
      // langsung mengubah contoh sebelum Simpan dipencet.
      const draft=parseAngkaRibuan(input.value);
      if(draft>0) document
        .querySelectorAll('[data-contoh-gift-besar-nominal]')
        .forEach(el=>{ el.textContent=rp(draft+50000); });
    };
    input.addEventListener('input',sinkron); sinkron();
  });
  document.querySelectorAll('[data-toggle-link]').forEach(btn=>btn.addEventListener('click',()=>{
    const jenis=btn.dataset.toggleLink;
    aturLinkTersembunyi(jenis,!linkTersembunyi.has(jenis));
    perbaruiTampilanLink(jenis);
    jadwalkanLinkTertutup(jenis);
  }));
  document.querySelectorAll('[data-copy-link]').forEach(btn=>btn.addEventListener('click',async()=>{
    const box=(btn.closest('.link-bagian')||btn.closest('.card'))?.querySelector('[data-status-link]');
    try{ await navigator.clipboard.writeText(btn.dataset.copyLink);
      tampilkanNoticeSementara(box,'Link disalin.');
    }catch(e){
      // v140 Gagal menyalin tidak boleh membocorkan link yang
      // sedang disembunyikan ke pemberitahuan di layar.
      tampilkanNoticeSementara(box,
        'Link tidak bisa disalin otomatis. Tekan simbol mata lalu salin manual.',10000);
    }
  }));
  document.querySelectorAll('.gift-queue-form [data-queue-mode]')
    .forEach(select=>{
    const sinkron=()=>select.closest('[data-queue-group]')
      .querySelectorAll('[data-queue-field]').forEach(field=>{
        const aktif=field.dataset.queueField===select.value;
        field.hidden=!aktif;
        field.querySelectorAll('input,select,textarea')
          .forEach(el=>{ el.disabled=!aktif; });
      });
    select.addEventListener('change',sinkron); sinkron();
  });
  document.querySelectorAll(
    '.gift-queue-form [name$="QueueMaxCount"],'
    +'.gift-queue-form [name$="QueueMaxWaitMinutes"]'
  ).forEach(input=>{
    const mode=input.name.endsWith('QueueMaxCount')?'jumlah':'waktu';
    const peringatan=input.closest('label')
      ?.querySelector(`[data-queue-warning="${mode}"]`);
    const sinkron=()=>{
      if(!peringatan) return;
      peringatan.textContent=peringatanAntreanLonggar(mode,input.value,loadStore().account.language,input.closest('[data-queue-group]')?.dataset.queueGroup||'main');
      peringatan.hidden=!peringatan.textContent;
    };
    input.addEventListener('input',sinkron); sinkron();
  });
  // v171 Format ribuan lewat delegasi: kolom hasil tambah,
  // Reset, dan impor ikut terformat. Huruf/koma tidak
  // diubah diam-diam jadi nominal lain; kolom ditandai.
  if(!document.documentElement.dataset.formatRibuanReady){
    document.documentElement.dataset.formatRibuanReady='1';
    document.addEventListener('input',event=>{
      const input=event.target.closest?.('[data-format-ribuan]');
      if(!input) return;
      const mentah=input.value;
      // v252 Ketik digit-per-digit tanpa titik: sesudah
      // format otomatis 1.000, digit berikutnya membuat
      // mentah 1.0000. Itu bukan format salah, digitnya
      // sama: format ulang dari digitnya jadi 10.000.
      // Huruf/koma tetap ditandai, tidak jadi nominal lain.
      if(!/^[0-9.]*$/.test(mentah)
          ||(mentah.includes('.')
            &&!/^\d[0-9.]*\d$/.test(mentah)
            &&!/^\d\.$/.test(mentah))){
        input.setAttribute('aria-invalid','true');
        input.classList.add('input-tidak-sah');
        return;
      }
      const posisi=input.selectionStart??mentah.length;
      const digitSebelum=mentah.slice(0,posisi)
        .replace(/[^0-9]/g,'').length;
      input.removeAttribute('aria-invalid');
      input.classList.remove('input-tidak-sah');
      const digits=mentah.replace(/[^0-9]/g,'');
      input.value=digits?angkaRibuan(digits):'';
      let terlihat=0, kursor=input.value.length;
      for(let i=0;i<input.value.length;i++){
        if(/[0-9]/.test(input.value[i])) terlihat++;
        if(terlihat===digitSebelum){ kursor=i+1; break; }
      }
      if(digitSebelum===0) kursor=0;
      try{ input.setSelectionRange(kursor,kursor); }catch(e){}
    });
  }
  document.querySelectorAll('.overlay-volume').forEach(input=>input.addEventListener('input',()=>{
    const count=input.closest('form')?.querySelector('[data-volume-count]');
    if(count) count.textContent=input.value+'%';
  }));
  // v174 Panel Video: pratinjau katalog dan peringatan
  // mengikuti draft, bukan data tersimpan lama.
  document.querySelectorAll('.video-settings-form').forEach(form=>{
    const perbarui=()=>{
      const store=loadStore(), en=store.account.language==='en';
      const data=new FormData(form);
      const valid=validateVideoSettings({videoOn:!!data.get('videoOn'),
        videoYoutube:!!data.get('videoYoutube'),
        videoTiktok:!!data.get('videoTiktok'),
        pricePerSecond:data.get('pricePerSecond'),
        minMedia:data.get('minMedia'),
        maxDurationSeconds:data.get('maxDurationSeconds'),
        catalog:data.getAll('catalog'),
        videoVolume:data.get('videoVolume'),
        ttsTiming:data.get('ttsTiming'),songOn:store.settings.songOn,
        language:store.account.language});
      const preview=form.querySelector('[data-video-catalog-preview]');
      const warning=form.querySelector('[data-video-catalog-warning]');
      const hintDurasi=form.querySelector(
        '[data-video-duration-hint]');
      if(hintDurasi) hintDurasi.textContent=
        teksDurasiMaksMediaDetik(
          data.get('maxDurationSeconds'),
          store.account.language);
      if(valid.ok){
        if(preview) preview.innerHTML=catalogHtml({id:'video',
          catalog:valid.catalog,pricePerSecond:valid.pricePerSecond,
          maxDuration:valid.maxDuration,minTts:store.settings.minTts,
          ttsOn:store.settings.ttsOn,language:store.account.language,
          preview:true});
        if(warning){
          const teks=(valid.warnings||[]).filter(t=>
            !/Sumber .* mati|is off:|Video penonton mati|Viewer Video is off|Volume .*0%|volume 0%/i.test(t)).join(' ');
          warning.textContent=teks; warning.hidden=!teks;
        }
      }else{
        const katalogMentah=data.getAll('catalog').map(v=>parseNominalKetat(v)).filter(n=>n&&n%500===0);
        if(preview) preview.innerHTML=(katalogMentah.length?catalogHtml({id:'video',catalog:[...new Set(katalogMentah)].sort((a,b)=>a-b),pricePerSecond:parseNominalKetat(data.get('pricePerSecond'))||store.settings.pricePerSecond,maxDuration:/^\d+$/.test(String(data.get('maxDurationSeconds')??'').trim())&&Number(data.get('maxDurationSeconds'))>=1&&Number(data.get('maxDurationSeconds'))<=900?Number(data.get('maxDurationSeconds')):normalkanDurasiMaksMedia(store.settings.maxDuration),minTts:store.settings.minTts,ttsOn:store.settings.ttsOn,language:store.account.language,preview:true}):'')+`<p class="field-warning">${en?'Preview is not valid yet. Fix the field above.':'Pratinjau belum sah. Perbaiki kolom yang salah di atas.'}</p>`;
        if(warning){ warning.textContent=valid.reason; warning.hidden=false; }
      }
      if(preview&&!data.get('videoOn')){
        const catatan=document.createElement('p'); catatan.className='field-warning';
        catatan.textContent=en?'Video is off: viewers do not see this catalog yet.':'Video mati: penonton belum melihat katalog ini.';
        preview.appendChild(catatan);
      }
      const sumber=form.querySelector('[data-video-source-warning]');
      if(sumber){
        const videoOn=!!data.get('videoOn');
        const yt=!!data.get('videoYoutube'), tt=!!data.get('videoTiktok');
        sumber.hidden=!(videoOn&&(!yt||!tt));
        sumber.textContent=!yt&&!tt
          ?(en?'Both sources are off: turn on at least one source or turn Video off.'
            :'Kedua sumber mati: nyalakan minimal satu sumber atau matikan Video.')
          :(en?`${!yt?'YouTube':'TikTok'} is off: gifts are rejected before payment.`
            :`Sumber ${!yt?'YouTube':'TikTok'} mati: gift ditolak sebelum bayar.`);
      }
      const volumeWarning=form.querySelector('[data-video-volume-warning]');
      if(volumeWarning) volumeWarning.hidden=Number(data.get('videoVolume'))!==0||!(data.get('videoOn')||store.settings.songOn);
    };
    form.addEventListener('input',perbarui);
    form.addEventListener('change',perbarui);
    perbarui();
    form.querySelector('[data-reset-video-settings]')
      ?.addEventListener('click',event=>{
        const btn=event.currentTarget;
        const en=loadStore().account.language==='en';
        const dataAwal=new FormData(form);
        const katalogAwal=dataAwal.getAll('catalog').map(v=>parseNominalKetat(v));
        const sudahBawaan=!dataAwal.get('videoOn')
          &&!!dataAwal.get('videoYoutube')&&!!dataAwal.get('videoTiktok')
          &&!!dataAwal.get('videoManualLinkOn')
          &&parseNominalKetat(dataAwal.get('pricePerSecond'))===DEFAULTS.pricePerSecond
          &&parseNominalKetat(dataAwal.get('minMedia'))===DEFAULTS.minMedia
          &&Number(dataAwal.get('maxDurationSeconds'))===DEFAULTS.maxDuration
          &&Number(dataAwal.get('videoVolume'))===DEFAULTS.videoVolume
          &&dataAwal.get('ttsTiming')==='sebelum'
          &&JSON.stringify(katalogAwal)===JSON.stringify(DEFAULTS.catalog);
        if(sudahBawaan){
          const maks=form.querySelector('[name=songListMax]');
          if(maks&&maks.value!==String(DEFAULTS.songListMax)){
            maks.value=DEFAULTS.songListMax;
            form.dispatchEvent(new Event('input',{bubbles:true}));
          }
          tampilkanPemberitahuanMengambang(
            en?'Already defaults.':'Sudah bawaan.','sukses',5000,btn);
          return;
        }
        mintaKonfirmasiMengambang(btn,{
          judul:en?'Reset Video settings?':'Yakin reset Video?',
          pesan:en?'Video off; Video settings return to defaults. Press Save.'
             :'Video mati; pengaturan Video kembali bawaan. Tekan Simpan.',
          ya:en?'Yes, reset':'Ya, reset',
          onYa:()=>{
            const set=(name,value)=>{
              const el=form.querySelector(`[name="${name}"]`);
              if(!el) return;
              if(el.type==='checkbox') el.checked=!!value;
              else el.value=value;
            };
            set('videoOn',DEFAULTS.videoOn);
            set('videoYoutube',DEFAULTS.videoYoutube);
            set('videoTiktok',DEFAULTS.videoTiktok);
            set('videoManualLinkOn',DEFAULTS.videoManualLinkOn);
            set('pricePerSecond',angkaRibuan(DEFAULTS.pricePerSecond));
            set('minMedia',angkaRibuan(DEFAULTS.minMedia));
            set('maxDurationSeconds',DEFAULTS.maxDuration);
            set('videoVolume',DEFAULTS.videoVolume);
            set('ttsTiming','sebelum');
            const field=form.querySelector('[data-item-field="catalog"]');
            if(field){
              field.querySelector('.item-list').innerHTML=
                DEFAULTS.catalog.map((n,i)=>itemColHtml('catalog',n,
                  {type:'number',placeholder:en?'Example 10.000':'Contoh 10.000',
                    label:en?'Video & song catalog':'Katalog video & lagu',
                    language:en?'en':'id',index:i})).join('');
              perbaruiItemList(field);
            }
            const count=form.querySelector('[data-volume-count]');
            if(count) count.textContent=DEFAULTS.videoVolume+'%';
            bersihkanErrorKolom(form);
            form.querySelectorAll('.input-tidak-sah')
              .forEach(el=>el.classList.remove('input-tidak-sah'));
            form.querySelector('[name=ttsTiming]')
              ?.dispatchEvent(new Event('change',{bubbles:true}));
            form.dispatchEvent(new Event('input',{bubbles:true}));
            const simpanBtn=form.querySelector('button[type="submit"]');
            gulirBarisResetSimpan(form);
            tampilkanPemberitahuanMengambang(
              simpanBtn&&!simpanBtn.disabled
                ?(en?'Reset done. Press Save to apply it.':'Berhasil direset. Tekan Simpan untuk menerapkannya.')
                :(en?'Reset done.':'Berhasil direset.'),
              'sukses',5000,btn);
            btn.focus({preventScroll:true});
          }});
      });
  });
  // v198 Panel Lagu hidup: pratinjau kartu mengikuti draft,
  // kolom Maksimal nonaktif saat daftar mati, error rapat di
  // kolomnya, Reset seperti Pesan/Video.
  document.querySelectorAll('.song-settings-form').forEach(form=>{
    const perbarui=event=>{
      const store=loadStore();
      // v212 "04" dinormalisasi saat blur (change), bukan
      // saat mengetik: tampilan sama nilai tersimpan.
      const maksAwal=form.querySelector('[name=songListMax]');
      if(event?.type==='change'&&event.target===maksAwal
          &&/^\d+$/.test(maksAwal.value.trim())
          &&Number(maksAwal.value)>=1&&Number(maksAwal.value)<=10)
        maksAwal.value=String(Number(maksAwal.value.trim()));
      const data=new FormData(form);
      const listOn=!!data.get('songListOn');
      const maks=form.querySelector('[name=songListMax]');
      const hint=form.querySelector('#song-list-max-hint');
      const error=form.querySelector('[data-song-list-max-error]');
      if(maks) maks.disabled=!listOn;
      if(hint) hint.textContent=hintMaksimalLagu(listOn,maks?.value,
        store.settings.songListMax,store.account.language);
      const valid=validateSongSettings({songListMax:maks?.value,
        songManualLinkOn:!!data.get('songManualLinkOn'),
        songListOn:listOn,language:store.account.language,
        songListMaxTersimpan:store.settings.songListMax});
      if(maks){
        maks.classList.toggle('input-tidak-sah',!valid.ok);
        if(valid.ok) maks.removeAttribute('aria-invalid');
        else maks.setAttribute('aria-invalid','true');
      }
      if(hint) hint.hidden=!valid.ok;
      if(error){ error.textContent=valid.ok?'':valid.reason;
        error.hidden=valid.ok; }
      if(maks) maks.setAttribute('aria-describedby',
        valid.ok?'song-list-max-hint':'song-list-max-error');
      const resetBtn=form.querySelector('[data-reset-song-settings]');
      // v205 "04" adalah nilai bawaan 4: Reset nonaktif,
      // sama seperti Simpan yang sudah benar nonaktif.
      const maksBawaan=/^\d+$/.test(String(maks?.value??'').trim())
        &&Number(maks?.value)===DEFAULTS.songListMax;
      if(resetBtn) resetBtn.disabled=!data.get('songOn')
        &&!!data.get('songManualLinkOn')&&!!data.get('songStay')
        &&!!data.get('songListOn')&&maksBawaan;
      const preview=form.querySelector('[data-song-preview]');
      if(preview) preview.innerHTML=songPreviewHtml({
        songOn:!!data.get('songOn'),songStay:!!data.get('songStay'),
        songListOn:listOn,songListMax:maks?.value},store.account.language);
      // v207 Status pratinjau diumumkan lewat region persisten
      // di luar isi yang diganti, hanya bila berubah.
      const live=form.querySelector('[data-song-preview-live]');
      const statusBaru=preview?.querySelector('.song-preview-head span')
        ?.textContent||'';
      const catatanBaru=preview?.querySelector(
        '.milestone-preview-note')?.textContent||'';
      const liveBaru=[statusBaru,catatanBaru]
        .filter(Boolean).join('. ');
      if(live&&liveBaru&&live.dataset.status!==liveBaru){
        if(live.dataset.status!==undefined)
          live.textContent=liveBaru;
        live.dataset.status=liveBaru;
      }
    };
    form.addEventListener('input',perbarui);
    form.addEventListener('change',perbarui);
    perbarui();
    form.querySelector('[data-reset-song-settings]')
      ?.addEventListener('click',event=>{
        const btn=event.currentTarget;
        const en=loadStore().account.language==='en';
        const data=new FormData(form);
        const maksKini=form.querySelector('[name=songListMax]')?.value;
        const sudahBawaan=!data.get('songOn')
          &&!!data.get('songManualLinkOn')&&!!data.get('songStay')
          &&!!data.get('songListOn')
          &&/^\d+$/.test(String(maksKini??'').trim())
          &&Number(maksKini)===DEFAULTS.songListMax;
        if(sudahBawaan){
          tampilkanPemberitahuanMengambang(
            en?'Already defaults.':'Sudah bawaan.','sukses',5000,btn);
          return;
        }
        mintaKonfirmasiMengambang(btn,{
          judul:en?'Reset Song settings?':'Yakin reset Lagu?',
          pesan:data.get('songOn')
            ?(en?'Song off; Song settings return to defaults. Press Save.'
               :'Lagu mati; pengaturan Lagu kembali bawaan. Tekan Simpan.')
            :(en?'Special link, song card, up-next list, and maximum return to defaults. Press Save afterwards.'
              :'Link khusus, kartu lagu, daftar berikutnya, dan maksimal kembali bawaan. Sesudah itu tekan Simpan.'),
          ya:en?'Yes, reset':'Ya, reset',
          onYa:()=>{
            const set=(name,value)=>{
              const el=form.querySelector(`[name="${name}"]`);
              if(el) el.checked=!!value;
            };
            set('songOn',DEFAULTS.songOn);
            set('songManualLinkOn',DEFAULTS.songManualLinkOn);
            set('songStay',DEFAULTS.songStay);
            set('songListOn',DEFAULTS.songListOn);
            const maks=form.querySelector('[name=songListMax]');
            if(maks) maks.value=DEFAULTS.songListMax;
            bersihkanErrorKolom(form);
            form.dispatchEvent(new Event('input',{bubbles:true}));
            const simpanBtn=form.querySelector('button[type="submit"]');
            gulirBarisResetSimpan(form);
            tampilkanPemberitahuanMengambang(
              simpanBtn&&!simpanBtn.disabled
                ?(en?'Reset done. Press Save to apply it.':'Berhasil direset. Tekan Simpan untuk menerapkannya.')
                :(en?'Reset done.':'Berhasil direset.'),
              'sukses',5000,btn);
            // Reset jadi nonaktif sesudah berhasil; fokus tetap
            // di baris Reset/Simpan, bukan jatuh ke awal halaman.
            const baris=form.querySelector('.song-save-row');
            const tujuan=simpanBtn&&!simpanBtn.disabled?simpanBtn:baris;
            if(tujuan===baris) baris.setAttribute('tabindex','-1');
            tujuan?.focus({preventScroll:true});
          }});
      });
  });
  // v174 Katalog, slider, nominal bebas, dan ringkasan gift
  // penonton selalu menunjuk nominal yang sama.
  document.querySelectorAll('.gift-form').forEach(form=>{
    const custom=form.querySelector('[name=custom]');
    const slider=form.querySelector('.slider');
    const summary=form.querySelector('[data-gift-summary]');
    const bahasaForm=()=>loadStore().account.language;
    const hasilNominal=()=>{
      const raw=String(custom?.value||'').trim();
      // v211 Satu sumber alasan nominal: kosong pun dari
      // parseNominalBebas, wording live = submit.
      if(custom) return parseNominalBebas(raw,bahasaForm());
      const amount=Number(form.querySelector('.catalog.on')?.dataset.amount)
        ||Number(slider?.value)||0;
      return {ok:!!amount,amount};
    };
    const perbarui=(sumber)=>{
      const hasil=hasilNominal();
      const amount=hasil.amount;
      const minForm=Number(form.dataset.min);
      const nominalSah=hasil.ok&&amount>=minForm&&amount<=10000000;
      // v211 Error nominal lama dibuang begitu nominal sah,
      // termasuk diperbaiki lewat katalog/slider (programatik,
      // tanpa event input di kolomnya).
      if(nominalSah) custom?.closest('label')
        ?.querySelector('.field-error')?.remove();
      form.querySelectorAll('.catalog').forEach(btn=>
        btn.classList.toggle('on',nominalSah&&Number(btn.dataset.amount)===amount));
      if(slider&&sumber!=='slider'&&nominalSah
          &&amount>=Number(slider.min)
          &&amount<=Number(slider.max)){
        slider.value=amount;
      }
      const nilaiGeser=form.querySelector('[data-slider-value]');
      if(nilaiGeser&&slider){
        // v207 Label slider jujur: nominal bebas di luar rentang
        // disebut nominal sebenarnya, thumb mentok ujung.
        const enS2=loadStore().account.language==='en';
        // v213 Label slider sudah "Nominal lagu/video", nilai
        // cukup "belum sah" supaya kata Nominal tidak dobel.
        if(!nominalSah){
          nilaiGeser.textContent=enS2?'not valid yet':'belum sah';
        }else if(amount&&amount>Number(slider.max)){
          slider.value=slider.max;
          // v212 Maks sudah di label slider, jangan dobel.
          nilaiGeser.textContent=rp(amount)+' · '
            +(enS2?'outside slider':'di luar slider');
        }else if(amount&&amount<Number(slider.min)){
          slider.value=slider.min;
          nilaiGeser.textContent=rp(amount)+' · '
            +(enS2?`outside slider (min. ${rp(Number(slider.min))})`
              :`di luar slider (min. ${rp(Number(slider.min))})`);
        }else nilaiGeser.textContent=amount?rp(amount)
          :(enS2?'not valid yet':'belum sah');
      }
      const enF=loadStore().account.language==='en';
      const warnN=form.querySelector('[data-nominal-warning]');
      if(warnN){
        const minN=Number(form.dataset.min);
        // v212 Satu kolom satu pesan: error submit yang masih
        // tampil tidak didobel peringatan hidup.
        const adaErrorNominal=!!custom?.closest('label')
          ?.querySelector('.field-error[data-field-error="amount"]');
        warnN.textContent=nominalSah||adaErrorNominal?''
          :!hasil.ok?hasil.reason
          :amount<minN?(enF?`Below the ${rp(minN)} minimum.`:`Di bawah minimal ${rp(minN)}.`)
          :(enF?'Amount is not valid yet.':'Nominal belum sah.');
        warnN.hidden=!warnN.textContent;
        if(custom&&!adaErrorNominal){
          custom.classList.toggle('input-tidak-sah',!nominalSah);
          if(nominalSah){ custom.removeAttribute('aria-invalid');
            custom.removeAttribute('aria-describedby'); }
          else{ custom.setAttribute('aria-invalid','true');
            if(warnN.id) custom.setAttribute('aria-describedby',warnN.id); }
        }
      }
      const warnL=form.querySelector('[data-link-warning]');
      if(warnL){
        const lv=form.querySelector('[name=link]')?.value||'';
        const linkElAwal=form.querySelector('[name=link]');
        const adaErrorLink=!!linkElAwal?.closest('label')
          ?.querySelector('.field-error[data-field-error="mediaLink"]');
        // v213 Link wajib yang dikosongkan sesudah disentuh
        // tetap error, sama seperti nominal kosong; sebelum
        // disentuh kolom kosong tidak langsung merah.
        const linkKosongWajib=!lv.trim()&&linkElAwal?.required
          &&linkElAwal.dataset.disentuh;
        warnL.textContent=adaErrorLink?'':linkKosongWajib
          ?(enF?`${form.dataset.tab==='video'?'Video':'Song'} link is required.`
            :`Link ${form.dataset.tab==='video'?'video':'lagu'} wajib diisi.`)
          :lv.trim()&&!parseMediaLink(lv)
          ?(enF?'This link is not a valid YouTube/TikTok link yet.':'Link ini belum sah sebagai link YouTube/TikTok.'):'';
        warnL.hidden=!warnL.textContent;
        const linkEl=linkElAwal;
        if(linkEl&&warnL.textContent){
          linkEl.setAttribute('aria-invalid','true');
          if(warnL.id) linkEl.setAttribute('aria-describedby',warnL.id);
        }else if(linkEl&&!adaErrorLink){
          linkEl.removeAttribute('aria-invalid');
          linkEl.removeAttribute('aria-describedby');
        }
      }
      const formMati=!!form.querySelector('fieldset')?.disabled;
      if(formMati) form.querySelectorAll('.catalog')
        .forEach(btn=>btn.classList.remove('on'));
      if(summary){
        const tab=form.dataset.tab;
        const durasi=tab==='teks'?normalkanDurasiPesan(loadStore().settings.textDurationSeconds):durasiMedia(amount,
          {pricePerSecond:form.dataset.price,
            maxDuration:form.dataset.maxDuration});
        const link=form.querySelector('[name=link]')?.value||'';
        const media=parseMediaLink(link);
        const storeRingkasan=loadStore();
        summary.innerHTML=formMati||!nominalSah?'':teksRingkasanGift({tab,amount,durasi,textDurationSeconds:durasi,media,mediaLink:link,
          autoplayLimit:form.dataset.autoplayLimit,minNominal:Number(form.dataset.min),
          volume:storeRingkasan.settings.videoVolume,ttsVolume:storeRingkasan.settings.ttsVolume,maxAmount:10000000,
          language:storeRingkasan.account.language,
          ttsDibacakan:form.dataset.ttsOn==='true'
            &&amount>=Number(form.dataset.minTts)});
      }
    };
    form.querySelectorAll('.catalog').forEach(btn=>
      btn.addEventListener('click',()=>setTimeout(()=>perbarui('katalog'),0)));
    slider?.addEventListener('input',()=>setTimeout(()=>perbarui('slider'),0));
    // v211 perbarui pemilik terakhir state nominal/link:
    // jalan sesudah pembersih error + format ribuan, border
    // merah tidak hilang untuk isian yang masih salah.
    custom?.addEventListener('input',()=>setTimeout(()=>perbarui('custom'),0));
    form.querySelector('[name=link]')?.addEventListener('input',e=>{
      e.currentTarget.dataset.disentuh='1';
      setTimeout(()=>perbarui('link'),0);});
    // v211 Error kolom tanpa peringatan hidup disinkronkan
    // dari validator yang sama seperti submit: masih salah
    // error tetap (teks diperbarui), sudah sah error hilang.
    // Hanya sesudah error pernah tampil, bukan sebelum submit.
    const sinkronErrorKolom=()=>{
      const kolomMap={name:'name',email:'email',message:'message',
        manualLink:'manualLink',consent:'consent'};
      const adaNode=Object.keys(kolomMap).some(f=>
        form.querySelector(`.field-error[data-field-error="${f}"]`));
      if(!adaNode&&!form.dataset.consentPernahError) return;
      const d=new FormData(form);
      const cek=validateGiftRequestSemua(loadStore(),{
        tab:form.dataset.tab,
        amount:Math.max(loadStore().settings.minText||1000,
          loadStore().settings.minMedia||2000),
        name:d.get('name'),email:d.get('email'),
        message:d.get('message'),mediaLink:d.get('link'),
        manualLink:d.get('manualLink'),consent:!!d.get('consent'),
        language:loadStore().account.language});
      Object.entries(kolomMap).forEach(([field,nama])=>{
        const node=form.querySelector(
          `.field-error[data-field-error="${field}"]`);
        const kolom=form.querySelector(`[name="${nama}"]`);
        const salah=cek.errors.find(e=>e.field===field);
        if(salah&&node){ node.textContent=salah.reason; }
        else if(salah&&field==='consent'
            &&form.dataset.consentPernahError&&kolom){
          tampilkanErrorKolom(form,salah,{fokus:false,janganBersihkan:true});
        }else if(!salah&&node){
          node.remove();
          if(kolom){ kolom.removeAttribute('aria-invalid');
            kolom.classList.remove('input-tidak-sah');
            if(kolom.dataset.describedbyAwal!==undefined){
              if(kolom.dataset.describedbyAwal)
                kolom.setAttribute('aria-describedby',
                  kolom.dataset.describedbyAwal);
              else kolom.removeAttribute('aria-describedby');
              delete kolom.dataset.describedbyAwal;
            } }
        }
      });
    };
    ['name','email','message','manualLink','consent'].forEach(nama=>{
      const kolom=form.querySelector(`[name="${nama}"]`);
      kolom?.addEventListener('input',()=>setTimeout(sinkronErrorKolom,0));
      kolom?.addEventListener('change',()=>setTimeout(sinkronErrorKolom,0));
    });
    perbarui('awal');
  });
  document.querySelectorAll('[data-queue-toggle]').forEach(input=>input.addEventListener('change',()=>{
    const store=loadStore(); store.control.queuePaused=!input.checked;
    store.control.queuePauseReason=input.checked?null:'manual';
    saveStore(store); render();
  }));
  document.querySelectorAll('[data-approve-check]').forEach(input=>input.addEventListener('change',()=>{
    const btn=input.closest('.kontrol-gift-card')?.querySelector('[data-approve]');
    if(btn) btn.disabled=!input.checked;
  }));
  document.querySelectorAll('[data-approve]').forEach(btn=>btn.addEventListener('click',()=>{
    const jangkar=tangkapJangkarPemberitahuan(btn);
    const store=loadStore();
    const item=store.queue.find(q=>q.id===btn.dataset.approve);
    const hasilSetujui=approveHeld(store,btn.dataset.approve); render();
    // v228 Kartu yang disetujui hilang sesudah render:
    // fokus ke cek gift besar berikutnya atau judul kolom.
    const fokusBerikut=document.querySelector('[data-approve-check]')
      ||document.querySelector('.kontrol-held-column h2');
    // v234 Checkbox berikutnya tetap di urutan Tab alami;
    // tabindex -1 hanya untuk judul kolom.
    if(fokusBerikut){ if(!fokusBerikut.matches('[data-approve-check]'))
        fokusBerikut.setAttribute('tabindex','-1');
      fokusBerikut.focus({preventScroll:true}); }
    const enA=loadStore().account.language==='en';
    tampilkanPemberitahuanMengambang(
      hasilSetujui.ok&&hasilSetujui.simpanLokal===false
        ?teksGagalSimpanLokal(enA)
        :hasilSetujui.ok?(enA?`Approved. Large gift ${item?rp(item.amount):''} entered the queue.`:`Berhasil disetujui. Gift besar ${item?rp(item.amount):''} masuk antrean.`):hasilSetujui.reason,
      hasilSetujui.ok&&hasilSetujui.simpanLokal!==false
        ?'sukses':'gagal',5000,jangkar);
  }));
  document.querySelectorAll('[data-report]').forEach(btn=>btn.addEventListener('click',()=>{
    const storeAwal=loadStore();
    const item=storeAwal.queue.find(q=>q.id===btn.dataset.report);
    const enR2=storeAwal.account.language==='en';
    const identitas=item
      ? `${item.name}${item.email&&!item.hideEmail?' ('+item.email+')':''}`:(enR2?'this sender':'pengirim ini');
    mintaKonfirmasiMengambang(btn,{
      // v227 Gift yang sudah diproses tab lain membatalkan
      // kartu konfirmasi ini, tidak mengunci halaman basi.
      masihSah:()=>loadStore().queue.some(
        q=>String(q.id)===String(btn.dataset.report)
          &&q.status==='ditahan'),
      judul:enR2?'Report this gift?':'Yakin laporkan?',
      pesan:enR2?`Large gift ${item?rp(item.amount):''} from ${identitas} rejected, not played${item?.email?'; sender permanently blocked':'; no email to block'}.`
        :`Gift besar ${item?rp(item.amount):''} dari ${identitas} ditolak, tidak diputar${item?.email?'; pengirim diblokir permanen':'; tidak ada email untuk diblokir'}.`,
      ya:enR2?'Yes, report':'Ya, laporkan',
      onYa:()=>{
        const jangkar=tangkapJangkarPemberitahuan(btn);
        const store=loadStore();
        const hasilLapor=reportHeld(store,btn.dataset.report);
        render();
        const fokusBerikut=document.querySelector('[data-approve-check]')
          ||document.querySelector('.kontrol-held-column h2');
        if(fokusBerikut){ if(!fokusBerikut.matches('[data-approve-check]'))
            fokusBerikut.setAttribute('tabindex','-1');
          fokusBerikut.focus({preventScroll:true}); }
        const enLapor=loadStore().account.language==='en';
        // v223 Balapan tab lain: gift sudah disetujui tab
        // lain, laporan gagal dan tidak mengaku berhasil.
        tampilkanPemberitahuanMengambang(
          hasilLapor.ok&&hasilLapor.simpanLokal===false
            ?teksGagalSimpanLokal(enLapor)
            :hasilLapor.ok
            ?(hasilLapor.emailDiblokir
              ?(enLapor?'Reported. The sender is permanently blocked.':'Berhasil dilaporkan. Pengirim diblokir permanen.')
              :(enLapor?'Reported. No sender email was recorded, so no email was blocked.':'Berhasil dilaporkan. Email pengirim tidak tercatat, jadi tidak ada email yang diblokir.'))
            :hasilLapor.simpanLokal===false?hasilLapor.reason
            :(enLapor?'Already processed in another tab; not reported, sender not blocked.':hasilLapor.reason+' Pengirim tidak diblokir dari laporan ini.'),
          hasilLapor.ok&&hasilLapor.simpanLokal!==false
            ?'sukses':'gagal',5000,jangkar);
      }});
  }));
  document.querySelectorAll('[data-song-skip-waiting]').forEach(btn=>btn.addEventListener('click',()=>{
    const storeAwal=loadStore();
    const item=storeAwal.queue.find(q=>q.id===btn.dataset.songSkipWaiting);
    const enSk=storeAwal.account.language==='en';
    mintaKonfirmasiMengambang(btn,{
      judul:enSk?'Skip this song?':'Yakin lewati lagu ini?',
      pesan:enSk?`Song ${item?songTitleArtist(item,'en'):''} from ${item?item.name:''} skipped; Previous can replay it.`
        :`Lagu ${item?songTitleArtist(item):''} dari ${item?item.name:''} dilewati; Kembali bisa memutarnya lagi.`,
      ya:enSk?'Yes, skip':'Ya, lewati',
      onYa:()=>{
        const jangkar=tangkapJangkarPemberitahuan(btn);
        const hasil=skipWaitingSong(loadStore(),btn.dataset.songSkipWaiting);
        render();
        tampilkanPemberitahuanMengambang(
          hasil.ok?(loadStore().account.language==='en'?'Skipped.':'Berhasil dilewati.'):hasil.reason,
          hasil.ok?'sukses':'gagal',5000,jangkar);
      }});
  }));
  document.querySelectorAll('[data-test-overlay]').forEach(btn=>btn.addEventListener('click',()=>{
    const store=loadStore();
    const sibuk=overlaySibuk(store);
    const draftBelumDisimpan=overlayDraftForms.size>0;
    const tesDimulai=startOverlayTest(store,Date.now(),
      draftTampilanDariForm(),draftPesanDariForm(),
      draftMilestoneDariForm(),draftTesLainDariForm());
    if(!tesDimulai){ tampilkanNoticeSementara(
      btn.closest('.card').querySelector('[data-status-tes]'),
      teksGagalSimpanLokal(store.account.language==='en'),8000);
      return; }
    // v137 Sekali pencet langsung membuka overlay: contoh
    // tampil bergantian di tab yang baru dibuka, tidak perlu
    // pencet Buka overlay sendiri sebelum batas 30 detik.
    // Tab overlay yang sama dipakai lagi tiap pencet, jangan
    // menumpuk tab overlay yang timer/suaranya saling ganggu.
    const tabOverlay=window.open(
      location.href.split('#')[0]+'#/overlay','cekringan-overlay');
    tampilkanNoticeSementara(
      btn.closest('.card').querySelector('[data-status-tes]'),
      (()=>{const enN=store.account.language==='en';return (!tabOverlay
        ? (enN?'Overlay did not open. Press Open overlay; test cancels after 30 seconds.' :'Overlay tidak terbuka. Tekan Buka overlay; tes batal sesudah 30 detik.')
        : sibuk
          ? (enN?'Overlay opened. Test waits for gift/song.' :'Overlay dibuka. Tes menunggu gift/lagu selesai.')
          : (enN?'Overlay opened. Examples showing.' :'Overlay dibuka. Contoh tampil bergantian.'))
        +(draftBelumDisimpan
          ? (enN?' Test uses unsaved choices.' :' Tes memakai pilihan belum disimpan.') : '');})(),
      0);
    perbaruiTombolTesPengaturan(loadStore());
    jadwalkanStatusTesPengaturan(false);
  }));
  document.querySelectorAll('[data-cancel-test-overlay]').forEach(btn=>btn.addEventListener('click',()=>{
    const store=loadStore();
    const batalTes=cancelOverlayTest(store);
    tampilkanNoticeSementara(
      btn.closest('.card')?.querySelector('[data-status-tes]'),
      batalTes?(loadStore().account.language==='en'?'Overlay test cancelled.':'Tes overlay dibatalkan.')
        :teksGagalSimpanLokal(
          loadStore().account.language==='en'),8000);
    perbaruiTombolTesPengaturan(loadStore());
    jadwalkanStatusTesPengaturan(false);
  }));
  document.querySelectorAll('[data-test-besar]').forEach(btn=>btn.addEventListener('click',()=>{
    const store=loadStore();
    const tertahan=heldGiftsAsli(store).length;
    // v138 Nominal contoh ikut draft batas yang belum disimpan.
    const draft=parseAngkaRibuan(document
      .querySelector('.gift-queue-form [name=autoplayLimit]')?.value);
    const draftBelumDisimpan=overlayDraftForms.has('appearance-form');
    const contoh=startHeldExample(store,Date.now(),
      draft>0?draft+50000:null,draftTampilanDariForm());
    if(!contoh){ tampilkanNoticeSementara(
      btn.closest('.card')?.querySelector('[data-status-contoh]'),
      teksGagalSimpanLokal(store.account.language==='en'),8000);
      return; }
    // v138 Sekali pencet langsung membuka overlay seperti Tes
    // overlay; tab overlay yang sama dipakai lagi, tidak
    // menumpuk tab yang timer/suaranya saling mengganggu.
    const tabOverlay=window.open(
      location.href.split('#')[0]+'#/overlay','cekringan-overlay');
    tampilkanNoticeSementara(
      btn.closest('.card')?.querySelector('[data-status-contoh]'),
      (()=>{const enN=store.account.language==='en';return (!tabOverlay
        ? (enN?`Overlay did not open. Press Open overlay for example ${rp(contoh.amount)}; cancels after 30 seconds.`:`Overlay tidak terbuka. Tekan Buka overlay untuk contoh ${rp(contoh.amount)}; batal sesudah 30 detik.`)
        : tertahan
          ? (enN?`Overlay opened. Example ${rp(contoh.amount)} waits for real held gift.`:`Overlay dibuka. Contoh ${rp(contoh.amount)} menunggu gift besar asli diperiksa.`)
          : (enN?`Overlay opened. Example ${rp(contoh.amount)} shows 10 seconds.`:`Overlay dibuka. Contoh ${rp(contoh.amount)} tampil 10 detik.`))
        +(draftBelumDisimpan
          ? (enN?' Example uses unsaved choices.' :' Contoh memakai pilihan belum disimpan.') : '');})(),
      0);
    perbaruiTombolTesPengaturan(loadStore());
    jadwalkanStatusTesPengaturan(false);
  }));
  document.querySelectorAll('[data-cancel-test-besar]').forEach(btn=>btn.addEventListener('click',()=>{
    const store=loadStore();
    const batalContoh=cancelHeldExample(store);
    tampilkanNoticeSementara(
      btn.closest('.card')?.querySelector('[data-status-contoh]'),
      batalContoh?(loadStore().account.language==='en'?'Example cancelled.' :'Contoh dibatalkan.')
        :teksGagalSimpanLokal(
          loadStore().account.language==='en'),8000);
    perbaruiTombolTesPengaturan(loadStore());
    jadwalkanStatusTesPengaturan(false);
  }));
  document.querySelectorAll('[data-tts-toggle]').forEach(input=>input.addEventListener('change',()=>{
    const store=loadStore(); store.settings.ttsOn=input.checked; saveStore(store); render();
  }));
  document.querySelectorAll('.text-settings-form').forEach(form=>{
    perbaruiInfoSuaraPesan(form);
    pasangHandlerSuaraPesan(form);
    perbaruiPanelPesan(form);
    let tokenCekSuara=0;
    const bersihkanStatusCek=()=>{
      tokenCekSuara++;
      const status=form.querySelector('[data-tts-status]');
      if(status) status.textContent='';
    };
    form.addEventListener('input',event=>{
      perbaruiPanelPesan(form);
      if(event.target.closest('[name=ttsOn],[name=ttsNickname],'
          +'[name=ttsVoiceGender],[name=ttsVoice],[name=ttsRate],'
          +'[name=ttsVolume]')) bersihkanStatusCek();
      if(event.target.name==='words'
          ||event.target.matches('[data-banned-test-input]')){
        const hasil=form.querySelector('[data-banned-test-result]');
        if(hasil) hasil.textContent='';
        terapkanCariKata(false);
      }
    });
    form.addEventListener('change',event=>{
      perbaruiPanelPesan(form);
      if(event.target.name==='words') terapkanCariKata(true);
    });
    form.querySelector('[name=ttsVoiceGender]')
      ?.addEventListener('change',()=>{
        sesuaikanJenisDanBahasaSuara(form,'jenis');
        perbaruiInfoSuaraPesan(form);
      });
    form.querySelector('[name=ttsVoice]')
      ?.addEventListener('change',event=>{
        if(event.currentTarget.dataset.mengisiPilihan==='1') return;
        // Pilihan streamer sendiri bukan lagi suara bawaan.
        delete event.currentTarget.dataset.otomatis;
        sesuaikanJenisDanBahasaSuara(form,'bahasa');
        perbaruiInfoSuaraPesan(form);
      });
    form.querySelector('[data-check-tts]')?.addEventListener('click',async event=>{
      const btn=event.currentTarget, draft=draftPengaturanPesan(form);
      const status=form.querySelector('[data-tts-status]');
      const en=loadStore().account.language==='en';
      if(adaEmoji(draft.ttsNickname)
          ||(draft.ttsNickname.trim()&&!namaBisaDibacakan(draft.ttsNickname))){
        if(status) status.textContent=adaEmoji(draft.ttsNickname)
          ?(en?'TTS nickname must not contain emoji. Remove the emoji first; Save will reject it.'
            :'Nama panggilan TTS tidak boleh berisi emoji. Hapus emojinya dulu; Simpan akan menolaknya.')
          :(en?'TTS nickname must contain letters or numbers, not only emoji/symbols. Save will reject it.'
          :'Nama panggilan TTS harus berisi huruf atau angka, bukan emoji/simbol saja. Simpan akan menolaknya.');
        form.querySelector('[name=ttsNickname]')?.focus();
        return;
      }
      const token=++tokenCekSuara;
      btn.disabled=true;
      if(status) status.textContent=en?'Playing test voice…':'Memutar cek suara pesan…';
      const hasil=await speakText(potonganBacaanPesan(
        {name:'sari',amount:10000,message:'semangat livenya bg!'},draft,loadStore().profile.name),draft);
      if(token!==tokenCekSuara||!form.isConnected){
        perbaruiPanelPesan(form); return;
      }
      perbaruiInfoSuaraPesan(form); perbaruiPanelPesan(form);
      const namaSuara=namaSuaraBersih(hasil.voice);
      const teksNadaCek=hasil.voicePitch<1
        ?(en?' Pitch lowered so it sounds male.'
          :' Nada diturunkan supaya terdengar pria.')
        :hasil.voicePitch>1
          ?(en?' Pitch raised so it sounds female.'
            :' Nada dinaikkan supaya terdengar wanita.')
          :'';
      if(status) status.textContent=hasil.ok
        ?(hasil.voiceFallback
          ?(en?`Selected voice failed; test used ${namaSuara}. Choice stays saved.`
            :`Suara pilihan gagal; cek memakai ${namaSuara}. Pilihan tetap tersimpan.`)+teksNadaCek
          :(en?`Voice check done (${namaSuara}). No sound? Check OBS/browser audio and volume.`
            :`Cek suara selesai (${namaSuara}). Tidak terdengar? Periksa audio OBS/browser dan volume.`)+teksNadaCek)
        :(en?'No message voice could be played in this browser. Check OBS/browser speech voices.'
          :'Suara pesan tidak bisa diputar di browser ini. Periksa suara pembaca di OBS/browser.');
    });
    // v168 Impor/Reset tidak meninggalkan keadaan lama:
    // pencarian dikosongkan dan daftar tampil semua lagi,
    // hasil Coba kata lama dihapus. Dipanggil sesudah impor
    // berhasil dan sesudah Reset, sebelum pesan hasil baru.
    const terapkanCariKata=(sembunyikanFokus=true)=>{
      const cariEl=form.querySelector('[data-banned-search]');
      const cari=(cariEl?.value||'').trim().toLowerCase();
      let terlihat=0;
      form.querySelectorAll('[data-item-field="words"] .item-col')
        .forEach(col=>{
          const input=col.querySelector('input');
          const nilai=input?.value||'';
          const kunciCari=varianTokenTerlarang(
          tokenKataTerlarang(cari).join(''));
        const kunciNilai=varianTokenTerlarang(
          tokenKataTerlarang(nilai).join(''));
        const cocok=!cari||nilai.toLowerCase().includes(cari)
          ||kunciNilai.some(v=>kunciCari.some(k=>v.includes(k)));
          col.hidden=!cocok
            &&(sembunyikanFokus||document.activeElement!==input);
          if(cocok&&nilai.trim()) terlihat++;
        });
      const kosong=form.querySelector('[data-banned-search-empty]');
      if(kosong){
        const en=loadStore().account.language==='en';
        kosong.textContent=cari&&!terlihat
          ?(en?`No extra word matches “${cariEl.value.trim()}”.`
            :`Tidak ada kata tambahan yang cocok dengan “${cariEl.value.trim()}”.`):'';
        kosong.hidden=!kosong.textContent;
      }
    };
    const bersihkanKeadaanKata=()=>{
      const cariEl=form.querySelector('[data-banned-search]');
      if(cariEl) cariEl.value='';
      form.querySelectorAll('[data-item-field="words"] .item-col')
        .forEach(col=>{ col.hidden=false; });
      const kosongEl=form.querySelector('[data-banned-search-empty]');
      if(kosongEl){ kosongEl.textContent=''; kosongEl.hidden=true; }
      const hasilEl=form.querySelector('[data-banned-test-result]');
      if(hasilEl) hasilEl.textContent='';
    };
    const cobaKata=()=>{
      const draft=draftPengaturanPesan(form);
      const contoh=form.querySelector('[data-banned-test-input]')?.value||'';
      const hasil=form.querySelector('[data-banned-test-result]');
      const en=loadStore().account.language==='en';
      if(!hasil) return;
      if(!contoh.trim()){
        hasil.textContent=en?'Type an example first.':'Ketik contohnya dulu.';
        return;
      }
      // v168 Coba kata tidak memberi rasa aman palsu: kata
      // tambahan yang tidak sah (mis. terlalu pendek) membuat
      // Simpan menolak, jadi hasil coba belum bisa dipercaya.
      // Kata tambahan yang sudah ditangani daftar bawaan
      // disebut tidak perlu, bukan seolah kata tambahanmu
      // yang bekerja.
      const bersihKata=cleanBannedWords(draft.words,en?'en':'id');
      if(!bersihKata.ok){
        hasil.textContent=en
          ?`Extra words invalid: ${bersihKata.reason}`
           :`Kata tambahan belum sah: ${bersihKata.reason}`;
        return;
      }
      if(adaEmoji(contoh)){
        hasil.textContent=en
          ?'Rejected: emoji not allowed in name/message.'
           :'Ditolak: emoji tidak boleh di nama/pesan.';
        return;
      }
      const kenaTambahan=bersihKata.words.find(w=>
        findBannedInWords([w],contoh));
      const kenaBawaan=findBannedInWords(DEFAULT_BANNED,contoh);
      const dobelBawaan=draft.words.find(w=>
        DEFAULT_BANNED.some(d=>normalizeWord(d)===normalizeWord(w))
        &&findBannedInWords([w],contoh));
      hasil.textContent=kenaBawaan&&dobelBawaan
        ?(en?`Rejected: “${dobelBawaan}” already in built-in list.`
          :`Ditolak: “${dobelBawaan}” sudah ada di daftar bawaan.`)
        :kenaBawaan&&kenaTambahan
          ?(en?`Rejected: matches a built-in banned word and your extra word “${kenaTambahan}”.`
            :`Ditolak: kena kata terlarang bawaan dan kata tambahanmu “${kenaTambahan}”.`)
        :kenaTambahan
          ?(en?`Rejected: matches your extra word “${kenaTambahan}”.`
            :`Ditolak: kena kata tambahanmu “${kenaTambahan}”.`)
          :kenaBawaan
            ?(en?'Rejected: matches a built-in banned word.'
              :'Ditolak: kena kata terlarang bawaan.')
            :(en?'Allowed: no banned word found.':'Lolos: tidak ada kata terlarang.');
    };
    form.querySelector('[data-banned-test]')?.addEventListener('click',cobaKata);
    form.querySelector('[data-banned-test-input]')
      ?.addEventListener('keydown',event=>{
        if(event.key==='Enter'){ event.preventDefault(); cobaKata(); }
      });
    form.querySelector('[data-banned-search]')
      ?.addEventListener('input',()=>terapkanCariKata(true));
    form.querySelector('[data-banned-search]')
      ?.addEventListener('keydown',event=>{
        if(event.key==='Enter') event.preventDefault();
      });
    form.querySelector('[data-banned-export]')?.addEventListener('click',()=>{
      const draft=draftPengaturanPesan(form);
      const hasil=form.querySelector('[data-banned-test-result]');
      const en=loadStore().account.language==='en';
      // v171 Ekspor hanya kata sah unik bukan bawaan, jadi
      // file hasil ekspor bisa diimpor balik tanpa ditolak.
      // v173 Satu kata buruk tidak memblokir ekspor kata sah.
      const bersih=kataTambahanSahSebagian(draft.words,en?'en':'id');
      const kataEkspor=bersih.words;
      const dilewati=bersih.dilewati;
      if(!kataEkspor.length){
        if(hasil) hasil.textContent=en
          ?'No valid extra words to export yet. Fix or add a word first.'
          :'Belum ada kata tambahan sah untuk diekspor. Perbaiki atau tambah kata dulu.';
        return;
      }
      const blob=new Blob([kataEkspor.join('\n')+'\n'],
        {type:'text/plain;charset=utf-8'});
      const a=document.createElement('a');
      a.href=URL.createObjectURL(blob); a.download='kata-tambahan-cekringan.txt';
      a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
      if(hasil) hasil.textContent=en
        ?`Exported ${kataEkspor.length} valid extra words${dilewati?`; ${dilewati} invalid/duplicate/built-in words were skipped`:''}.`
        :`Diekspor ${kataEkspor.length} kata tambahan sah${dilewati?`; ${dilewati} kata tidak sah/dobel/bawaan dilewati`:''}.`;
    });
    form.querySelector('[data-banned-import-btn]')
      ?.addEventListener('click',()=>
        form.querySelector('[data-banned-import]')?.click());
    form.querySelector('[data-banned-import]')?.addEventListener('change',async event=>{
      const file=event.target.files?.[0]; if(!file) return;
      const hasil=form.querySelector('[data-banned-test-result]');
      const en=loadStore().account.language==='en';
      try{
        if(file.size>65536){
          if(hasil) hasil.textContent=en
            ?'Import file is too large. Maximum 64 KB of plain text.'
            :'File impor terlalu besar. Maksimal 64 KB teks biasa.';
          return;
        }
        const teks=await file.text();
        // Frasa berkoma tetap satu frasa; pemisah baris/titik
        // koma/tab.
        const masuk=teks.split(/[\n;\t]+/).map(w=>w.trim()).filter(Boolean);
        const draft=draftPengaturanPesan(form);
        const bersih=imporKataTambahan(draft.words,masuk,
          loadStore().account.language);
        const field=form.querySelector('[data-item-field="words"]');
        const list=field?.querySelector('.item-list');
        if(list){
          list.innerHTML=(bersih.words.length?bersih.words:[''])
            .map((w,i)=>itemColHtml('words',w,{placeholder:field.dataset.itemPlaceholder,
              label:field.dataset.itemLabel,language:field.dataset.itemLanguage,index:i})).join('');
          perbaruiItemList(field);
        }
        bersihkanKeadaanKata();
        if(hasil) hasil.textContent=(en
          ?`Imported: ${bersih.ditambah} added, ${bersih.dilewati} skipped. ${bersih.words.length} words ready; press Save.`
          :`Impor: ${bersih.ditambah} ditambah, ${bersih.dilewati} dilewati. ${bersih.words.length} kata siap; tekan Simpan.`)
          +(bersih.existingDilewati
            ?(en?` ${bersih.existingDilewati} previous invalid/duplicate/built-in words were removed from the list.`
              :` ${bersih.existingDilewati} kata lama yang tidak sah/dobel/bawaan dibuang dari daftar.`)
            :'');
        perbaruiTombolSimpan(form); perbaruiPanelPesan(form);
      }catch(e){
        if(hasil) hasil.textContent=en
          ?'Import file could not be read. Choose a plain text file.'
          :'File impor tidak bisa dibaca. Pilih file teks biasa.';
      }finally{
        // File yang sama bisa dipilih lagi sesudah diperbaiki.
        event.target.value='';
      }
    });
    form.querySelector('[data-reset-text-settings]')?.addEventListener('click',event=>{
      const btn=event.currentTarget;
      const en=loadStore().account.language==='en';
      mintaKonfirmasiMengambang(btn,{
        judul:en?'Reset Message settings?':'Yakin reset Pesan?',
        pesan:en?'Message settings return to defaults; extra banned words kept. Press Save.'
           :'Pengaturan Pesan kembali bawaan; kata tambahan tetap. Tekan Simpan.',
        ya:en?'Yes, reset':'Ya, reset',
        onYa:()=>{
          form.querySelector('[name=textManualLinkOn]').checked=DEFAULTS.textManualLinkOn;
          form.querySelector('[name=ttsOn]').checked=DEFAULTS.ttsOn;
          form.querySelector('[name=ttsVoiceGender]').value=
            DEFAULTS.ttsVoiceGender;
          form.querySelector('[name=ttsVoiceGender]')
            .dispatchEvent(new Event('change',{bubbles:true}));
          form.querySelector('[name=ttsVoice]').value=DEFAULTS.ttsVoice;
          form.querySelector('[name=ttsVoice]')
            .dispatchEvent(new Event('change',{bubbles:true}));
          form.querySelector('[name=ttsRate]').value=DEFAULTS.ttsRate;
          form.querySelector('[name=ttsVolume]').value=DEFAULTS.ttsVolume;
          form.querySelector('[name=ttsNickname]').value=DEFAULTS.ttsNickname;
          form.querySelector('[name=minText]').value=angkaRibuan(DEFAULTS.minText);
          form.querySelector('[name=textDurationSeconds]').value=DEFAULTS.textDurationSeconds;
          form.querySelector('[name=minTts]').value=angkaRibuan(DEFAULTS.minTts);
          const field=form.querySelector('[data-item-field="textCatalog"]');
          const list=field?.querySelector('.item-list');
          if(list){
            list.innerHTML=DEFAULTS.textCatalog.map((n,i)=>itemColHtml(
              'textCatalog',n,{type:'number',placeholder:field.dataset.itemPlaceholder,
                label:field.dataset.itemLabel,language:field.dataset.itemLanguage,index:i})).join('');
            perbaruiItemList(field);
          }
          bersihkanKeadaanKata(); bersihkanStatusCek();
          perbaruiInfoSuaraPesan(form); perbaruiPanelPesan(form);
          perbaruiTombolSimpan(form);
          const simpanMati=form.querySelector('button[type="submit"]')?.disabled;
          gulirBarisResetSimpan(form);
          tampilkanPemberitahuanMengambang(
            simpanMati
              ?(en?'Already at defaults. Nothing to save.':'Sudah bawaan. Tidak ada yang perlu disimpan.')
              :(en?'Defaults applied. Press Save to store them.':'Bawaan dipasang. Tekan Simpan untuk menyimpan.'),
            '',8000,btn);
        }});
    });
  });
  document.querySelectorAll('[data-song-control]').forEach(btn=>btn.addEventListener('click',()=>{
    const store=loadStore(); applySongControl(store,btn.dataset.songControl); render();
  }));
  document.querySelectorAll('[data-subathon-control]').forEach(btn=>btn.addEventListener('click',()=>{
    const store=loadStore();
    const en=store.account.language==='en';
    const action=btn.dataset.subathonControl;
    const fokusKembali=()=>{
      const hidup=document.querySelector(
        `[data-subathon-control="${action}"]`);
      // v265 Fokus lanjut ke tombol berikutnya yang
      // masuk akal, tidak melompat ke Tambah manual.
      const berikutnya={mulai:'pause',pause:'mulai',
        tambah:'tambah',kurang:'tambah'}[action];
      const kandidat=[hidup,
        document.querySelector(
          `[data-subathon-control="${berikutnya}"]`),
        document.querySelector(
          '[data-subathon-control="tambah"]'),
        document.querySelector('[data-subathon-reset]'),
        document.querySelector(
          '[data-kontrol-tab][aria-selected="true"]'),
        document.querySelector('[data-kontrol-tab]')];
      const tujuan=kandidat.find(el=>el&&!el.disabled);
      tujuan?.focus({preventScroll:true});
      return tujuan||btn;
    };
    if(action==='tambah'||action==='kurang'){
      const input=document.querySelector('[name=subathonMinutes]');
      const valid=validateSubathonManual(input?.value,
        store.account.language);
      const errorEl=document.querySelector(
        '[data-subathon-manual-error]');
      if(!valid.ok){
        if(input){
          input.classList.add('input-tidak-sah');
          input.setAttribute('aria-invalid','true');
          input.addEventListener('input',()=>{
            input.classList.remove('input-tidak-sah');
            input.removeAttribute('aria-invalid');
            if(errorEl){ errorEl.textContent=''; errorEl.hidden=true; }
          },{once:true});
          input.focus({preventScroll:true});
        }
        if(errorEl){ errorEl.textContent=valid.reason; errorEl.hidden=false; }
        return;
      }
      applySubathonControl(store,action,valid.minutes);
      const aktualDetik=store.subathon._manualActualSeconds??0;
      const keadaanManual=store.subathon._manualState||'';
      const gagal=store.subathon.simpanLokal===false;
      const mati=keadaanManual==='mati';
      render();
      const btnHidup=fokusKembali();
      const durasi=formatClock(aktualDetik);
      tampilkanPemberitahuanMengambang(
        mati?(en?'Subathon is off; time was not changed.'
          :'Subathon mati; waktu tidak diubah.')
        :gagal?teksGagalSimpanLokal(en)
        :action==='tambah'
          ?(en?`Added ${durasi}${keadaanManual==='berjalan-lagi'?'; running again':keadaanManual==='belum-mulai'?'; not started yet':keadaanManual==='dijeda'?'; still paused':''}.`
            :`Berhasil ditambah ${durasi}${keadaanManual==='berjalan-lagi'?'; berjalan lagi':keadaanManual==='belum-mulai'?'; belum mulai':keadaanManual==='dijeda'?'; tetap dijeda':''}.`)
          :(en?`Subtracted ${durasi}${keadaanManual==='habis'?'; time is up':''}.`
            :`Berhasil dikurang ${durasi}${keadaanManual==='habis'?'; waktu habis':''}.`),
        (gagal||mati)?'gagal':'sukses',5000,btnHidup);
      return;
    }
    // v268 Klik Mulai/Pause basi (tab lain mengubah
    // keadaan) disebut jujur, tidak diam.
    tickSubathon(store);
    const sebelumKlik={enabled:!!store.subathon.enabled,
      running:!!store.subathon.running,
      sisa:store.subathon.remainingSeconds};
    applySubathonControl(store,action,0);
    const gagal=store.subathon.simpanLokal===false;
    const noOp=!gagal&&((action==='mulai'
        &&!store.subathon.running)
      ||(action==='pause'&&store.subathon.running
        ===sebelumKlik.running&&!sebelumKlik.running));
    render(); const btnHidup=fokusKembali();
    if(gagal) tampilkanPemberitahuanMengambang(
      teksGagalSimpanLokal(en),'gagal',5000,btnHidup);
    else if(noOp) tampilkanPemberitahuanMengambang(
      !sebelumKlik.enabled?(en
        ?'Subathon is off; not started.'
        :'Subathon mati; tidak dimulai.')
      :sebelumKlik.sisa<=0?(en
        ?'Subathon finished; Reset to start again.'
        :'Subathon selesai; Reset untuk mulai lagi.')
      :action==='mulai'?(en
        ?'Subathon already running.'
        :'Subathon sudah berjalan.')
      :(en?'Subathon already paused.'
        :'Subathon sudah dijeda.'),
      'gagal',5000,btnHidup);
  }));
  document.querySelectorAll('[data-subathon-reset]').forEach(btn=>btn.addEventListener('click',()=>{
    const mintaReset=(berubah=false)=>{
    const storeAwal=loadStore(); tickSubathon(storeAwal);
    const en=storeAwal.account.language==='en';
    const catatanReset=teksSubathonReset(storeAwal,
      storeAwal.account.language);
    const potret=potretTimerSubathon(storeAwal);
    mintaKonfirmasiMengambang(btn,{
      judul:en?'Reset Subathon?':'Yakin reset Subathon?',
      pesan:(berubah?(en
          ?'The state changed while the confirmation was open. Check again: '
          :'Keadaan berubah saat kartu konfirmasi terbuka. Periksa lagi: '):'')
        +(en
        ?`Subathon time returns to ${formatClock(storeAwal.subathon.startSeconds||3600)} and added time is cleared. Now: ${teksKeadaanSubathon(storeAwal.subathon,'en')}, remaining ${formatClock(storeAwal.subathon.remainingSeconds)}, added ${formatClock(storeAwal.subathon.addedSeconds)}.`
        :`Waktu Subathon kembali ke ${formatClock(storeAwal.subathon.startSeconds||3600)} dan tambahan waktu dihapus. Keadaan kini: ${teksKeadaanSubathon(storeAwal.subathon,'id')}, sisa ${formatClock(storeAwal.subathon.remainingSeconds)}, bertambah ${formatClock(storeAwal.subathon.addedSeconds)}.`)
        +(catatanReset?' '+catatanReset:''),
      ya:en?'Yes, reset':'Ya, reset',
      onYa:()=>{
        const store=loadStore();
        if(potretTimerSubathon(store)!==potret){
          mintaReset(true); return;
        }
        if(!store.subathon.enabled){
          render();
          tampilkanPemberitahuanMengambang(en
            ?'Subathon is off; Reset was not run.'
            :'Subathon mati; Reset tidak dijalankan.',
            'gagal',5000,document.querySelector(
              '[data-subathon-reset]')||btn);
          return;
        }
        applySubathonControl(store,'reset',0);
        const gagal=store.subathon.simpanLokal===false;
        render();
        const btnHidup=document.querySelector(
          '[data-subathon-reset]');
        const tujuan=btnHidup&&!btnHidup.disabled?btnHidup
          :document.querySelector(
            '[data-subathon-control="mulai"]')||btn;
        tujuan.focus({preventScroll:true});
        tampilkanPemberitahuanMengambang(
          gagal?teksGagalSimpanLokal(en)
            :(en?'Reset done.':'Berhasil direset.'),
          gagal?'gagal':'sukses',5000,tujuan);
      }});
    };
    mintaReset();
  }));
  // v214 Panel Milestone hidup: pratinjau kartu, bar, dan
  // statistik mengikuti draft judul/target/toggle; keadaan
  // mati dan target tidak sah dijelaskan di tempatnya.
  document.querySelectorAll('.milestone-form').forEach(form=>{
    const perbarui=()=>{
      const store=loadStore(), en=store.account.language==='en';
      const draft=normalkanDraftMilestone({
        milestoneOn:!!form.querySelector('[name=milestoneOn]')?.checked,
        title:form.querySelector('[name=title]')?.value,
        target:form.querySelector('[name=target]')?.value},
        store.milestone,store.settings.milestoneOn);
      const preview=form.querySelector('[data-milestone-preview]');
      // v222 Pratinjau Milestone mengikuti draft Tampilan
      // yang belum disimpan, sama seperti Tes overlay:
      // bentuk, aksen, dan ukuran teks tidak tertinggal
      // memakai nilai tersimpan lama.
      const tampilanDraft=draftTampilanDariForm();
      const pengaturanPratinjau=tampilanDraft
        ?{...store.settings,...tampilanDraft}:store.settings;
      // v252 Bandingkan draft Tampilan dengan tersimpan
      // (bentuk/aksen/ukuran yang mengubah kartu) supaya
      // label pratinjau jujur, bukan "Tersimpan tampil".
      const tampilanTersimpan=validateAppearanceSettings(
        store.settings);
      draft.tampilanBerubah=!!tampilanDraft
        &&['alertShape','alertAccent','alertTextSize']
          .some(k=>tampilanDraft[k]!==tampilanTersimpan[k]);
      form.style.setProperty('--alert-accent',
        pengaturanPratinjau.alertAccent);
      form.classList.toggle('aksen-ekstrem-gelap',
        kelasAksenEkstrem(pengaturanPratinjau)
          ==='aksen-ekstrem-gelap');
      form.classList.toggle('aksen-ekstrem-terang',
        kelasAksenEkstrem(pengaturanPratinjau)
          ==='aksen-ekstrem-terang');
      if(preview) preview.innerHTML=milestonePreviewHtml(
        draft,store.account.language,pengaturanPratinjau,
        store.milestone.collected,
        teksKeadaanGiftDitahan(store,
          store.account.language).join(' '));
      const live=form.querySelector('[data-milestone-preview-live]');
      const statusBaru=preview?.querySelector(
        '.milestone-preview-head span')?.textContent||'';
      if(live&&statusBaru&&live.dataset.status!==statusBaru){
        if(live.dataset.status!==undefined) live.textContent=statusBaru;
        live.dataset.status=statusBaru;
      }
      const catatan=form.querySelector('[data-milestone-state-note]');
      if(catatan) catatan.textContent=
        teksKeadaanMilestonePanel(store,store.account.language,
          draft.milestoneOn,true);
      const contoh={milestone:{target:draft.target,
        collected:store.milestone.collected}};
      const pct=milestoneProgress(contoh);
      const bar=form.querySelector('[data-milestone-progress]');
      if(bar) bar.hidden=!draft.target;
      const persenBox=form.querySelector('[data-milestone-percent-box]');
      if(persenBox) persenBox.hidden=!draft.target;
      const kurangBox=form.querySelector('[data-milestone-remaining-box]');
      if(kurangBox) kurangBox.hidden=!draft.target;
      if(bar){
        bar.setAttribute('aria-valuemax','100');
        bar.setAttribute('aria-valuenow',
          String(Math.min(100,pct)));
        bar.setAttribute('aria-valuetext',
          persenMilestone(pct)+', '+rp(store.milestone.collected)
          +(en?' of ':' dari ')+rp(draft.target||0));
        const isi=bar.querySelector('span');
        if(isi) isi.style.width=Math.min(100,pct)+'%';
      }
      const terkumpulEl=form.querySelector('[data-milestone-collected]');
      if(terkumpulEl) terkumpulEl.textContent=rp(store.milestone.collected);
      const persenEl=form.querySelector('[data-milestone-percent]');
      if(persenEl) persenEl.textContent=persenMilestone(pct);
      const kurangEl=form.querySelector('[data-milestone-remaining]');
      if(kurangEl) kurangEl.textContent=
        rp(Math.max(0,(draft.target||0)-store.milestone.collected));
      // v216 Judul/target tidak sah ditandai merah rapat di
      // kolomnya saat mengetik, bukan hanya saat Simpan.
      // Alasan dari validator yang sama (judul/target sah
      // sementara supaya kolom lain tetap diperiksa sendiri).
      const judulMentah=form.querySelector('[name=title]')?.value;
      const targetMentah=form.querySelector('[name=target]')?.value;
      const tandai=(nama,sah,alasan,slot)=>{
        const input=form.querySelector(`[name=${nama}]`);
        let errorEl=form.querySelector(slot);
        // v245 Slot error yang hilang dibuat ulang di
        // tempatnya, alasan merah tidak hilang permanen.
        if(!errorEl&&input){
          errorEl=document.createElement('small');
          errorEl.className='error field-error';
          errorEl.id='milestone-'+nama+'-error';
          errorEl.dataset.staticError='';
          if(nama==='title') errorEl.dataset.milestoneTitleError='';
          else errorEl.dataset.milestoneTargetError='';
          errorEl.hidden=true;
          input.closest('label')?.appendChild(errorEl);
        }
        if(input){
          input.classList.toggle('input-tidak-sah',!sah);
          if(sah) input.removeAttribute('aria-invalid');
          else input.setAttribute('aria-invalid','true');
        }
        if(errorEl){
          const teksError=sah?'':alasan;
          if(errorEl.textContent!==teksError)
            errorEl.textContent=teksError;
          if(errorEl.hidden!==sah) errorEl.hidden=sah;
        }
        // v244 Petunjuk kolom (termasuk hitungan huruf
        // judul) mengikuti keadaan error kolomnya sendiri:
        // sembunyi selama error tampil, kembali begitu
        // isian sah, tidak hilang permanen sesudah emoji
        // bercampur error lain.
        const petunjuk=input?.closest('label')
          ?.querySelector('.field-hint');
        // Hitungan huruf judul tetap tampil bersama error
        // (63/40 justru dibutuhkan saat judul kepanjangan).
        if(petunjuk) petunjuk.hidden=nama==='title'?false:!sah;
      };
      const hitungJudul=form.querySelector(
        '[data-milestone-title-count]');
      if(hitungJudul) hitungJudul.textContent=
        panjangJudulMilestone(judulMentah)+'/'
        +MAKS_JUDUL_MILESTONE;
      tandai('title',draft.titleSah,validateMilestoneSettings(
        {title:judulMentah,target:'1.000.000',
          language:store.account.language}).reason||'',
        '[data-milestone-title-error]');
      tandai('target',draft.targetSah,validateMilestoneSettings(
        {title:'Target',target:targetMentah,
          language:store.account.language}).reason||'',
        '[data-milestone-target-error]');
    };
    // v216 Handler format ribuan di document berjalan sesudah
    // handler form dan menghapus aria-invalid; jalankan
    // penandaan sesudahnya (setTimeout 0) supaya tidak tertimpa.
    const perbaruiSesudahFormat=()=>setTimeout(perbarui,0);
    form._perbaruiMilestone=perbarui;
    form.addEventListener('input',perbaruiSesudahFormat);
    form.addEventListener('change',perbaruiSesudahFormat);
    perbarui();
  });
  // v258 Panel Subathon hidup seperti Milestone:
  // contoh/keadaan/statistik/kalkulator mengikuti draft,
  // judul kosong contohnya hanya jam, semua kolom tidak
  // sah merah rapat di kolomnya saat mengetik.
  document.querySelectorAll('.subathon-form').forEach(form=>{
    const perbarui=()=>{
      const store=loadStore(), en=store.account.language==='en';
      tickSubathon(store);
      const mentah=nilaiSubathonForm(form);
      const draft=normalkanDraftSubathon({...mentah,
        language:store.account.language},store.subathon);
      const tampilanDraft=draftTampilanDariForm();
      const pengaturanPratinjau=tampilanDraft
        ?{...store.settings,...tampilanDraft}:store.settings;
      const tampilanTersimpan=validateAppearanceSettings(
        store.settings);
      draft.tampilanBerubah=!!tampilanDraft
        &&['alertShape','alertAccent','alertTextSize']
          .some(k=>tampilanDraft[k]!==tampilanTersimpan[k]);
      form.style.setProperty('--alert-accent',
        pengaturanPratinjau.alertAccent);
      form.classList.toggle('aksen-ekstrem-gelap',
        kelasAksenEkstrem(pengaturanPratinjau)
          ==='aksen-ekstrem-gelap');
      form.classList.toggle('aksen-ekstrem-terang',
        kelasAksenEkstrem(pengaturanPratinjau)
          ==='aksen-ekstrem-terang');
      // v261 Konflik tab: pratinjau/kalkulator memakai
      // nilai efektif yang dipertahankan (tab lain untuk
      // kolom konflik), bukan draft yang kalah.
      const nilaiAwal=nilaiSubathonUntukSimpan(form,store);
      const draftEfektif=nilaiAwal.konflikAwal.length
        ?normalkanDraftSubathon({...mentah,
            ...nilaiAwal.efektif,
            language:store.account.language},store.subathon)
        :draft;
      draftEfektif.tampilanBerubah=draft.tampilanBerubah;
      draftEfektif.konflik=nilaiAwal.konflikAwal;
      const preview=form.querySelector('[data-subathon-preview]');
      if(preview){
        const htmlBaru=subathonPreviewHtml(
          draftEfektif,store.account.language,
          pengaturanPratinjau,store.subathon);
        // v265 Detak tiap detik tidak mengganti kartu
        // pratinjau utuh: animasi Berdenyut/Berkedip
        // tidak mulai ulang, hanya teks jam diperbarui.
        const kunciPratinjau=JSON.stringify([
          draftEfektif.enabled,draftEfektif.title,
          draftEfektif.ruleAmount,draftEfektif.ruleMinutes,
          draftEfektif.maxAddedMinutes,
          draftEfektif.startMinutes,
          draftEfektif.clockStyle,draftEfektif.sah,
          draftEfektif.konflik,
          draftEfektif.adaDraft,draftEfektif.tampilanBerubah,
          pengaturanPratinjau.alertShape,
          pengaturanPratinjau.alertAccent,
          pengaturanPratinjau.alertTextSize,
          store.subathon.enabled,store.subathon.started,
          store.subathon.running,store.subathon.title,
          store.subathon.clockStyle,
          store.account.language]);
        const jamLama=preview.querySelector(
          '[data-subathon-preview-timer]');
        if(jamLama&&preview.dataset.kunciPratinjau
            ===kunciPratinjau){
          const wadah=document.createElement('div');
          wadah.innerHTML=htmlBaru;
          const jamBaru=wadah.querySelector(
            '[data-subathon-preview-timer]');
          if(jamBaru) perbaruiJamSubathon(jamLama,
            Number(jamBaru.dataset.seconds)||0,
            {gaya:jamBaru.dataset.clockStyle,
             totalDetik:Number(
               jamBaru.dataset.totalSeconds)||undefined});
          const kepalaLama=preview.querySelector(
            '.milestone-preview-head span');
          const kepalaBaru=wadah.querySelector(
            '.milestone-preview-head span');
          if(kepalaLama&&kepalaBaru)
            kepalaLama.textContent=kepalaBaru.textContent;
          const catatanLama=preview.querySelector(
            '.subathon-preview-note');
          const catatanBaru=wadah.querySelector(
            '.subathon-preview-note');
          if(catatanLama&&catatanBaru)
            catatanLama.textContent=catatanBaru.textContent;
        }else{
          // v270 Elemen jam lama ditransplant: edit judul
          // tidak membatalkan flip Buka kartu yang jalan.
          const faseJam=tangkapAnimasiJam(jamLama);
          const wadah=document.createElement('div');
          wadah.innerHTML=htmlBaru;
          const jamBaru=wadah.querySelector(
            '[data-subathon-preview-timer]');
          if(jamLama&&jamBaru){
            jamLama.className=jamBaru.className;
            jamBaru.replaceWith(jamLama);
          }
          preview.replaceChildren(...wadah.childNodes);
          if(jamLama&&jamBaru){
            perbaruiJamSubathon(jamLama,
              Number(jamBaru.dataset.seconds)||0,
              {gaya:jamBaru.dataset.clockStyle,
               totalDetik:Number(
                 jamBaru.dataset.totalSeconds)||undefined});
            pulihkanAnimasiJam(jamLama,faseJam);
          }
          preview.dataset.kunciPratinjau=kunciPratinjau;
        }
      }
      const live=form.querySelector(
        '[data-subathon-preview-live]');
      const statusBaru=preview?.querySelector(
        '.milestone-preview-head span')?.textContent||'';
      if(live&&statusBaru&&live.dataset.status!==statusBaru){
        if(live.dataset.status!==undefined)
          live.textContent=statusBaru;
        live.dataset.status=statusBaru;
      }
      const catatan=form.querySelector(
        '[data-subathon-state-note]');
      if(catatan) catatan.textContent=en
        ?`State: ${teksKeadaanSubathon(store.subathon,'en')}. Rule/title changes do not reset remaining time.`
        :`Keadaan: ${teksKeadaanSubathon(store.subathon,'id')}. Mengubah aturan/judul tidak mengulang sisa waktu.`;
      const nilai=nilaiAwal;
      const konflikEl=form.querySelector(
        '[data-subathon-conflict]');
      if(konflikEl){
        konflikEl.hidden=!nilai.konflikAwal.length;
        konflikEl.textContent=nilai.konflikAwal.length?(en
          ?'Another tab changed the same field; their value will be kept. Check your draft, save again.'
          :'Tab lain mengubah kolom yang sama; nilai mereka dipertahankan. Periksa draft, simpan lagi.'):'';
      }
      const sisaEl=form.querySelector('[data-subathon-remaining]');
      if(sisaEl) sisaEl.textContent=
        formatClock(store.subathon.remainingSeconds);
      const tambahEl=form.querySelector('[data-subathon-added]');
      if(tambahEl) tambahEl.textContent=
        formatClock(store.subathon.addedSeconds);
      const keadaanEl=form.querySelector('[data-subathon-state]');
      if(keadaanEl) keadaanEl.textContent=
        teksKeadaanSubathon(store.subathon,store.account.language);
      const hitungJudul=form.querySelector(
        '[data-subathon-title-count]');
      if(hitungJudul) hitungJudul.textContent=
        panjangJudulSubathon(mentah.title)+'/'
        +MAKS_JUDUL_SUBATHON;
      const akhiranError={title:'title',startMinutes:'start',
        ruleAmount:'amount',ruleMinutes:'minutes',
        maxAddedMinutes:'max'};
      for(const kolom of KOLOM_SUBATHON.slice(1)){
        const input=form.querySelector(`[name=${kolom}]`);
        const salah=draft.kesalahan.find(e=>e.field===kolom);
        let errorEl=form.querySelector(
          `[data-subathon-${akhiranError[kolom]}-error]`);
        // Duplikat error lama dibuang, satu slot per kolom.
        input?.closest('label')?.querySelectorAll(
          '.field-error').forEach(el=>{
            if(el!==errorEl) el.remove();});
        if(!errorEl&&input){
          errorEl=document.createElement('small');
          errorEl.className='error field-error';
          errorEl.id='subathon-'+akhiranError[kolom]+'-error';
          errorEl.dataset.staticError='';
          errorEl.setAttribute(
            `data-subathon-${akhiranError[kolom]}-error`,'');
          errorEl.hidden=true;
          input.closest('label')?.appendChild(errorEl);
        }
        if(input){
          input.classList.toggle('input-tidak-sah',!!salah);
          if(salah) input.setAttribute('aria-invalid','true');
          else input.removeAttribute('aria-invalid');
        }
        if(errorEl){
          errorEl.textContent=salah?salah.reason:'';
          errorEl.hidden=!salah;
        }
        const petunjuk=input?.closest('label')
          ?.querySelector('.field-hint');
        // v267 Error Judul sejajar error sebelah: hint
        // hitungan sembunyi saat error tampil.
        if(petunjuk) petunjuk.hidden=!!salah;
      }
      // Kalkulator mengikuti draft; mati/tidak sah disebut
      // jujur, maksimal tambah menjelaskan penyusutan.
      const calcInput=form.querySelector('[data-subathon-calc]');
      const calcHasil=form.querySelector(
        '[data-subathon-calc-result]');
      if(calcInput&&calcHasil){
        const dukungan=parseNominalKetat(calcInput.value);
        const dukunganSah=dukungan!==null&&dukungan>=500
          &&dukungan<=10000000&&dukungan%500===0;
        calcInput.classList.toggle('input-tidak-sah',
          !dukunganSah);
        if(dukunganSah) calcInput.removeAttribute('aria-invalid');
        else calcInput.setAttribute('aria-invalid','true');
        const calcError=form.querySelector(
          '[data-subathon-calc-error]');
        if(calcError){
          calcError.textContent=dukunganSah?'':(en
            ?'Support must be Rp500–Rp10.000.000 in Rp500 steps.'
            :'Dukungan harus Rp500–Rp10.000.000 kelipatan Rp500.');
          calcError.hidden=dukunganSah;
        }
        if(!dukunganSah)
          calcHasil.textContent=en
            ?'Fix the red field to see added time.'
            :'Perbaiki kolom merah untuk melihat tambah waktu.';
        else if(!draftEfektif.sah)
          calcHasil.textContent=en
            ?'Fix the red rule field to see added time.'
            :'Perbaiki kolom aturan merah untuk melihat tambah waktu.';
        else if(!draftEfektif.enabled)
          calcHasil.textContent=en
            ?'Subathon off: no time is added.'
            :'Subathon mati: waktu tidak bertambah.';
        else{
          const detik=subathonAddedSeconds(store,dukungan,{
            ruleAmount:draftEfektif.valid.ruleAmount,
            ruleMinutes:draftEfektif.valid.ruleMinutes,
            maxAddedMinutes:draftEfektif.valid.maxAddedMinutes});
          const tanpaMaks=subathonAddedSeconds(store,dukungan,{
            ruleAmount:draftEfektif.valid.ruleAmount,
            ruleMinutes:draftEfektif.valid.ruleMinutes,
            maxAddedMinutes:0});
          calcHasil.textContent=(en
            ?`Added time: ${formatClock(detik)}`
            :`Waktu bertambah: ${formatClock(detik)}`)
            +(detik<tanpaMaks?(en
              ?` (capped by maximum added time; without cap ${formatClock(tanpaMaks)}).`
              :` (dibatasi maksimal gift; tanpa batas ${formatClock(tanpaMaks)}).`)
              :'.');
        }
      }
      const resetBtn=form.querySelector(
        '[data-reset-subathon-settings]');
      if(resetBtn){
        const bawaan=!mentah.enabled
          &&judulSubathonBersih(mentah.title)===''
          &&bandingSubathon('ruleAmount',mentah.ruleAmount)
            ===DEFAULTS.subathonRuleAmount
          &&bandingSubathon('ruleMinutes',mentah.ruleMinutes)
            ===DEFAULTS.subathonRuleMinutes
          &&bandingSubathon('maxAddedMinutes',
            mentah.maxAddedMinutes)
            ===DEFAULTS.subathonMaxAddedMinutes
          &&normalkanGayaJamSubathon(mentah.clockStyle)
            ===DEFAULTS.subathonClockStyle
          &&bandingSubathon('startMinutes',mentah.startMinutes)
            ===DEFAULTS.subathonStartMinutes;
        resetBtn.disabled=bawaan;
      }
    };
    const perbaruiSesudahFormat=()=>setTimeout(perbarui,0);
    form._perbaruiSubathon=perbarui;
    form.addEventListener('input',perbaruiSesudahFormat);
    form.addEventListener('change',perbaruiSesudahFormat);
    perbarui();
  });
  // v258 Reset panel Subathon hanya aturan/judul/awal ke
  // bawaan; sisa/bertambah/berjalan timer tidak disentuh,
  // Reset timer tetap di Kontrol Live. Simpan tetap perlu.
  document.querySelectorAll('[data-reset-subathon-settings]')
    .forEach(btn=>btn.addEventListener('click',()=>{
    const form=btn.closest('.subathon-form');
    if(!form||btn.disabled) return;
    const store=loadStore(), en=store.account.language==='en';
    const potret=JSON.stringify(nilaiSubathonTersimpan(store));
    const sudahBawaan=subathonTersimpanSudahBawaan(store);
    const nilaiReset=nilaiSubathonUntukSimpan(form,store);
    const bawaanReset={enabled:false,title:'',
      ruleAmount:DEFAULTS.subathonRuleAmount,
      ruleMinutes:DEFAULTS.subathonRuleMinutes,
      maxAddedMinutes:0,
      clockStyle:DEFAULTS.subathonClockStyle,
      startMinutes:DEFAULTS.subathonStartMinutes};
    const konflikReset=KOLOM_SUBATHON.filter(kolom=>
      bandingSubathon(kolom,nilaiReset.tersimpan[kolom])
        !==bandingSubathon(kolom,
          nilaiReset.awalTersimpan[kolom])
      &&bandingSubathon(kolom,nilaiReset.tersimpan[kolom])
        !==bandingSubathon(kolom,bawaanReset[kolom]));
    mintaKonfirmasiMengambang(btn,{
      judul:en?'Reset Subathon rule?':'Yakin reset aturan Subathon?',
      pesan:en
        ?'Title empty, off, Rp10,000 = +5 minutes, no maximum, normal clock, start 60 minutes. Timer remaining stays.'
          +(sudahBawaan?' Draft will match saved values; nothing to save.':' Press Save.')
          +(konflikReset.length?' Another tab changed the same field; their value is kept on Save.':'')
        :'Judul kosong, mati, Rp10.000 = +5 menit, tanpa maksimal, gaya jam Biasa, awal 60 menit. Sisa timer tetap.'
          +(sudahBawaan?' Draft sama tersimpan, tidak ada yang perlu disimpan.':' Tekan Simpan.')
          +(konflikReset.length?' Tab lain mengubah kolom yang sama; nilai mereka dipertahankan saat Simpan.':''),
      ya:en?'Yes, reset':'Ya, reset',
      onYa:()=>{
        if(JSON.stringify(nilaiSubathonTersimpan(loadStore()))
            !==potret){
          btn.click(); return;
        }
        form.querySelector('[name=enabled]').checked=false;
        form.querySelector('[name=title]').value='';
        form.querySelector('[name=ruleAmount]').value=
          angkaRibuan(DEFAULTS.subathonRuleAmount);
        form.querySelector('[name=ruleMinutes]').value=
          angkaRibuan(DEFAULTS.subathonRuleMinutes);
        form.querySelector('[name=maxAddedMinutes]').value='0';
        const gayaReset=form.querySelector('[name=clockStyle]');
        gayaReset.value=DEFAULTS.subathonClockStyle;
        gayaReset.dispatchEvent(
          new Event('change',{bubbles:true}));
        form.querySelector('[name=startMinutes]').value=
          angkaRibuan(DEFAULTS.subathonStartMinutes);
        form.dispatchEvent(new Event('input',{bubbles:true}));
        perbaruiTombolSimpan(form);
        gulirBarisResetSimpan(form);
        // v268 Simpan nonaktif (draft sama tersimpan)
        // tidak disuruh ditekan; fokus ke Simpan hidup
        // atau baris Reset/Simpan, tidak jatuh ke awal.
        const simpanBtn=form.querySelector(
          'button[type="submit"]');
        const simpanMati=!simpanBtn||simpanBtn.disabled;
        const baris=form.querySelector('.subathon-save-row');
        if(simpanMati&&baris){
          baris.setAttribute('tabindex','-1');
          baris.focus({preventScroll:true});
        }else simpanBtn?.focus({preventScroll:true});
        tampilkanPemberitahuanMengambang((simpanMati
          &&!konflikReset.length?(en
          ?'Rule back to defaults, same as saved. Nothing to save.'
          :'Aturan kembali bawaan, sama tersimpan. Tidak ada yang perlu disimpan.')
          :(en
          ?'Rule reset to defaults. Press Save to store it.'
          :'Aturan kembali bawaan. Tekan Simpan untuk menyimpan.'))
          +(konflikReset.length?(en
            ?' Another tab changed the same field; their value is kept on Save.'
            :' Tab lain mengubah kolom yang sama; nilai mereka dipertahankan saat Simpan.'):''),
          'sukses',5000,btn);
      }});
  }));
  document.querySelectorAll('[data-milestone-reset]').forEach(btn=>btn.addEventListener('click',()=>{
    const form=btn.closest('.milestone-form');
    const mintaReset=(keadaanBerubah=false)=>{
      const storeAwal=loadStore(), en=storeAwal.account.language==='en';
      const adaDraft=overlayDraftForms.has('milestone-form');
      const terkumpulAwal=storeAwal.milestone.collected;
      // v224 Potret Reset ikut periode/jumlah/gift terakhir:
      // nominal sama di periode baru bukan keadaan yang sama.
      const potretReset=JSON.stringify([
        storeAwal.milestone.periodId,
        storeAwal.milestone.periodStartedAt,
        storeAwal.milestone.collected,
        storeAwal.milestone.giftCount,
        storeAwal.milestone.lastGiftId,
        storeAwal.milestone.lastGiftAmount,
        storeAwal.milestone.lastGiftName,
        giftDitahanAkanTerhitung(storeAwal)
          .map(q=>[String(q.id),q.amount]),
        giftTerbayarBelumRedeem(storeAwal)
          .map(l=>[String(l.id),l.amount])]);
      const teksDitahanAwal=teksGiftDitahanReset(
        storeAwal,storeAwal.account.language);
      mintaKonfirmasiMengambang(btn,{
        judul:en?'Reset collected?':'Yakin reset terkumpul?',
        pesan:(keadaanBerubah?(en
            ?'The state changed while the confirmation was open. Check again: '
            :'Keadaan berubah saat kartu konfirmasi terbuka. Periksa lagi: '):'')
          +(en
          ?`Collected ${rp(terkumpulAwal)} returns to Rp0; new period starts.`
          :`Terkumpul ${rp(terkumpulAwal)} kembali ke Rp0; periode baru dimulai.`)
          +(teksDitahanAwal?' '+teksDitahanAwal:'')
          +(adaDraft?(en?' Unsaved title/target/on-off changes stay in the form and are not saved by Reset.'
            :' Draft judul/target/aktif-mati tetap di form.'):''),
        ya:en?'Yes, reset':'Ya, reset',
        onYa:()=>{
          const storeKini=loadStore();
          // v222/v224 Gift/periode yang berubah saat kartu
          // konfirmasi terbuka tidak ikut terhapus tanpa
          // disebut, walau nominalnya kebetulan sama:
          // konfirmasi diulang dengan keadaan terbaru.
          if(JSON.stringify([
              storeKini.milestone.periodId,
              storeKini.milestone.periodStartedAt,
              storeKini.milestone.collected,
              storeKini.milestone.giftCount,
              storeKini.milestone.lastGiftId,
              storeKini.milestone.lastGiftAmount,
              storeKini.milestone.lastGiftName,
              giftDitahanAkanTerhitung(storeKini)
                .map(q=>[String(q.id),q.amount]),
              giftTerbayarBelumRedeem(storeKini)
                .map(l=>[String(l.id),l.amount])])!==potretReset){
            mintaReset(true); return;
          }
          resetMilestone(storeKini);
          const simpanResetLokal=storeKini._simpanLokalTerakhir;
          // v214 Reset hanya mengosongkan terkumpul: form tidak
          // digambar ulang, jadi draft judul/target/toggle dan
          // tanda belum disimpan tidak hilang diam-diam.
          form?.dispatchEvent(new Event('input',{bubbles:true}));
          tampilkanPemberitahuanMengambang(
            simpanResetLokal===false
              ?teksGagalSimpanLokal(en)
              :(en?'Reset.':'Berhasil direset.'),
            simpanResetLokal===false?'gagal':'sukses',5000,btn);
          btn.focus({preventScroll:true});
        }});
    };
    mintaReset();
  }));
  document.querySelectorAll('[data-lang-toggle]').forEach(btn=>btn.addEventListener('click',()=>{
    const store=loadStore();
    store.account.language=store.account.language==='en'?'id':'en';
    document.documentElement.lang=store.account.language;
    saveStore(store); render();
  }));
  document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{activeTab=btn.dataset.tab;render();}));
  document.querySelectorAll('.catalog').forEach(btn=>btn.addEventListener('click',()=>{
    btn.parentElement.querySelectorAll('.catalog').forEach(b=>b.classList.remove('on'));btn.classList.add('on');
    const custom=btn.closest('form').querySelector('[name=custom]'); if(custom) custom.value=angkaRibuan(btn.dataset.amount);
  }));
  document.querySelectorAll('[data-message-input]').forEach(input=>input.addEventListener('input',()=>{
    const count=input.closest('.message-field')?.querySelector('[data-message-count]');
    if(count) count.textContent=input.value.length+'/150 '+(count.dataset.countUnit||'huruf');
  }));
  document.querySelectorAll('.slider').forEach(slider=>slider.addEventListener('input',()=>{
    const c=slider.closest('form').querySelector('[name=custom]'); if(c) c.value=angkaRibuan(slider.value);
  }));
  document.querySelectorAll('[data-proof-example]').forEach(btn=>btn.addEventListener('click',()=>{
    const store=loadStore(); const id=btn.closest('.gift-link').dataset.linkId;
    btn.closest('form').querySelector('[name=proofText]').value=proofExample(store.links[id]);
  }));
  document.querySelectorAll('[name=proofFile]').forEach(input=>input.addEventListener('change',()=>{
    const file=input.files[0]; const box=input.closest('form').querySelector('.proof-preview');
    box.innerHTML=file?`<p class="hint">Bukti dipilih: ${esc(file.name)} · gambar hanya pratinjau lokal ronde ini, tidak diunggah ke server.</p>`:'';
  }));
  document.querySelectorAll('[data-sub-pay]').forEach(btn=>btn.addEventListener('click',()=>{
    const store=loadStore(); createSubscriptionInvoice(store); render();
  }));
  document.querySelectorAll('[data-sub-proof-example]').forEach(btn=>btn.addEventListener('click',()=>{
    const store=loadStore(); const inv=store.subscription.invoice; if(!inv) return;
    const pad=n=>String(n).padStart(2,'0'); const d=new Date();
    const stamp=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    btn.closest('form').querySelector('[name=proofText]').value=
      `Pembayaran QRIS Berhasil\n${stamp}\nTotal ${rp(inv.total)}\nPenerima Cekringan Contoh\nNo. Referensi SUB${inv.suffix}`;
  }));
  document.querySelectorAll('[data-promo]').forEach(btn=>btn.addEventListener('click',()=>{
    const store=loadStore();
    setPromo(store,btn.dataset.promo,btn.dataset.bulan==='selamanya'?'selamanya':'bulan',Number(btn.dataset.bulan)||1);
    beriTahuTersimpan('.admin-card','Berhasil disimpan.',true,true,btn);
  }));
  document.querySelectorAll('[data-revoke]').forEach(btn=>btn.addEventListener('click',()=>{
    mintaKonfirmasiMengambang(btn,{
      judul:'Yakin cabut promo?',
      pesan:'Promo streamer ini berhenti dan kembali berbayar.',
      ya:'Ya, cabut',
      onYa:()=>{
        const store=loadStore(); revokePromo(store,btn.dataset.revoke);
        beriTahuTersimpan('.admin-card','Berhasil dicabut.',true,true,btn);
      }});
  }));
  document.querySelectorAll('[data-item-field]').forEach(field=>field.addEventListener('click',event=>{
    const list=field.querySelector('.item-list');
    // v164 Tambah/hapus kolom mengubah isi form, jadi form
    // diberi peristiwa input sesudah kolom berubah. Tanpa
    // ini pratinjau katalog dan peringatan panel Pesan basi
    // sampai streamer mengetik lagi.
    const beriTahuForm=()=>field.dispatchEvent(
      new Event('input',{bubbles:true}));
    if(event.target.closest('[data-remove-item]')){
      const col=event.target.closest('.item-col');
      const indeksHapus=[...list.children].indexOf(col);
      if(list.children.length>1) col.remove(); else col.querySelector('input').value='';
      perbaruiItemList(field); beriTahuForm();
      // Fokus tidak hilang ke body sesudah kolom dihapus.
      const kolomFokus=list.children[Math.min(indeksHapus,
        list.children.length-1)];
      (kolomFokus?.querySelector('[data-remove-item]')
        ||kolomFokus?.querySelector('input')
        ||field.querySelector('[data-add-item]'))
        ?.focus({preventScroll:true});
      if(field.dataset.itemField==='words')
        field.closest('form')?.querySelector('[data-banned-search]')
          ?.dispatchEvent(new Event('input',{bubbles:true}));
      return;
    }
    if(event.target.closest('[data-add-item]')){
      const maks=Number(field.dataset.itemMax||0);
      if(maks&&list.children.length>=maks) return;
      list.insertAdjacentHTML('beforeend',itemColHtml(field.dataset.itemField,'',
        {type:field.dataset.itemType,placeholder:field.dataset.itemPlaceholder,label:field.dataset.itemLabel,language:field.dataset.itemLanguage,index:list.children.length}));
      // Menambah kata saat filter aktif membersihkan filter,
      // jadi kolom baru terlihat dan bisa langsung diisi.
      if(field.dataset.itemField==='words'){
        const cari=field.closest('form')
          ?.querySelector('[data-banned-search]');
        if(cari) cari.value='';
        list.querySelectorAll('.item-col')
          .forEach(col=>{ col.hidden=false; });
        const kosong=field.closest('form')
          ?.querySelector('[data-banned-search-empty]');
        if(kosong){ kosong.textContent=''; kosong.hidden=true; }
      }
      perbaruiItemList(field); beriTahuForm();
      list.lastElementChild.querySelector('input').focus();
    }
  }));
  document.querySelectorAll('[name=theme]').forEach(select=>select.addEventListener('change',()=>{
    // v243 Tema hanya pratinjau sampai tombol Simpan
    // ditekan, sama pola Simpan lain; tidak menyimpan
    // sendiri di luar tombol Simpan.
    applyTheme(select.value);
  }));
  document.querySelectorAll('[data-photo-delete]').forEach(btn=>btn.addEventListener('click',()=>{
    mintaKonfirmasiMengambang(btn,{
      judul:'Yakin hapus foto?',
      pesan:'Foto profil dihapus dari halaman streamer.',
      ya:'Ya, hapus',
      onYa:()=>{
        const store=loadStore(); store.profile.photo=null; saveStore(store);
        beriTahuTersimpan('.profile-form','Berhasil dihapus.',true,true,btn);
      }});
  }));
  document.querySelectorAll('[name=photoFile]').forEach(input=>input.addEventListener('change',()=>{
    const file=input.files[0]; if(!file) return;
    const img=new Image(); const url=URL.createObjectURL(file);
    img.onload=()=>{ const scale=Math.min(1,512/Math.max(img.width,img.height));
      const canvas=document.createElement('canvas'); canvas.width=Math.round(img.width*scale); canvas.height=Math.round(img.height*scale);
      canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height); URL.revokeObjectURL(url);
      const store=loadStore(); store.profile.photo=canvas.toDataURL('image/jpeg',.85); saveStore(store);
      beriTahuTersimpan('.profile-form','Berhasil disimpan.',true,true,
        input.closest('label')||input); };
    img.src=url;
  }));
  document.querySelectorAll('[data-soon]').forEach(btn=>btn.addEventListener('click',()=>{
    btn.closest('.card').querySelector('.form-result').innerHTML=notice(btn.dataset.soon);
  }));
  document.querySelectorAll('form').forEach(form=>form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(form.dataset.menyimpan==='1'||form.dataset.mengirim==='1'){
      // v207 Penjaga kena: jangan sisakan izin simpan tanpa
      // konfirmasi untuk klik berikutnya.
      delete form.dataset.simpanDikonfirmasi;
      return;
    }
    // v203 Klik Ya, simpan yang cepat tidak boleh hilang:
    // penjaga dobel hanya untuk kiriman sungguhan, bukan
    // permintaan konfirmasi pertama.
    const kelasSimpanCek=Object.keys(FORM_SIMPAN)
      .find(kelas=>form.classList.contains(kelas));
    if(!kelasSimpanCek||form.dataset.simpanDikonfirmasi==='1'){
      form.dataset.mengirim='1';
      // v207 Form Simpan: penjaga dilepas saat simpan selesai
      // (di simpanPengaturanServer), bukan timer 1,5 detik yang
      // mengabaikan coba lagi cepat sesudah gagal. Form lain
      // tetap timeout seperti sebelumnya.
      if(!kelasSimpanCek)
        setTimeout(()=>delete form.dataset.mengirim,1500);
    }
    const result=form.querySelector('.form-result');
    const kelasSimpanAwal=Object.keys(FORM_SIMPAN)
      .find(kelas=>form.classList.contains(kelas));
    if(!kelasSimpanAwal&&!form.classList.contains('gift-form')&&!form.classList.contains('media-form')&&!form.checkValidity()){
      const kolom=form.querySelector(':invalid');
      const nama=kolom?.name||'';
      const alasan={name:'Nama wajib diisi.',email:'Email wajib diisi dengan format yang benar.',
        message:'Pesan wajib diisi.',link:'Link media wajib diisi.',
        mediaLink:'Link media wajib diisi.',consent:'Persetujuan 17+ wajib dicentang sebelum mengambil link gift. Kamu belum membayar.',
        code:'Kode unik media wajib diisi.',proofText:'Teks hasil OCR bukti wajib diisi.'}[nama]
        ||'Periksa kolom yang ditandai.';
      if(kolom&&nama) tampilkanErrorKolom(form,{field:nama,reason:alasan});
      else if(result) result.innerHTML=`<p class="error" role="alert">${esc(alasan)}</p>`;
      delete form.dataset.mengirim;
      return;
    }
    const custom=form.querySelector('[name=custom]');
    const enSubmit=loadStore().account.language==='en';
    const nominalBebas=custom
      ?(String(custom.value||'').trim()
        ?parseNominalBebas(custom.value,loadStore().account.language)
        :{ok:false,amount:0,kosong:true,
          reason:enSubmit?'Amount is required.':'Nominal wajib diisi.'})
      :{ok:true,amount:0};
    if(custom && !nominalBebas.ok&&!form.classList.contains('gift-form')){
      tampilkanErrorKolom(form,{field:'amount',reason:nominalBebas.reason});
      return; }
    const kelasSimpan=Object.keys(FORM_SIMPAN)
      .find(kelas=>form.classList.contains(kelas));
    if(kelasSimpan&&form.dataset.simpanDikonfirmasi!=='1'){
      const validSimpan=validasiFormSimpan(form);
      if(!validSimpan) return;
      const tombol=event.submitter
        ||form.querySelector('button[type="submit"]');
      const enSimpan=loadStore().account.language==='en';
      const namaFormSimpan=enSimpan?({
        'gift-queue-form':'large gifts and queue',
        'appearance-form':'overlay appearance',
        'text-settings-form':'Message','video-settings-form':'Video',
        'song-settings-form':'Song','milestone-form':'Milestone',
        'subathon-form':'Subathon','profile-form':'profile',
        'wallet-form':'wallet / bank',
        'display-form':'appearance and language'}[kelasSimpan]
        ||FORM_SIMPAN[kelasSimpan]):FORM_SIMPAN[kelasSimpan];
      // v223 Keadaan tersimpan saat kartu konfirmasi dibuka
      // dicatat; bila tab lain mengubahnya, konfirmasi
      // diulang dengan keadaan terbaru seperti Reset.
      const potretSimpan=kelasSimpan==='milestone-form'
        ?(()=>{const s=loadStore();return JSON.stringify([
          s.settings.milestoneOn,s.milestone.title,
          s.milestone.target,s.milestone.collected]);})()
        :kelasSimpan==='subathon-form'
        ?(()=>{const s=loadStore();return JSON.stringify([
          nilaiSubathonTersimpan(s),
          potretTimerSubathon(s)]);})()
        :null;
      const simpanBerubah=kelasSimpan==='subathon-form'
        &&form.dataset.simpanBerubah==='1';
      if(simpanBerubah) delete form.dataset.simpanBerubah;
      mintaKonfirmasiMengambang(tombol,{
        judul:enSimpan?'Save changes?':'Yakin simpan?',
        pesan:kelasSimpan==='song-settings-form'
          ?(()=>{const d=new FormData(form);
            return enSimpan
              ?`Song ${d.get('songOn')?'on':'off'}, special link ${d.get('songManualLinkOn')?'on':'off'}, card ${d.get('songStay')?'always shown':'hidden when empty'}, up-next ${d.get('songListOn')?'on (max '+validSimpan.songListMax+')':'off'}.`
               :`Lagu ${d.get('songOn')?'aktif':'mati'}, Link khusus ${d.get('songManualLinkOn')?'aktif':'mati'}, kartu ${d.get('songStay')?'tetap tampil':'sembunyi saat kosong'}, daftar berikutnya ${d.get('songListOn')?'tampil (maks '+validSimpan.songListMax+')':'mati'}.`;})()
          :kelasSimpan==='milestone-form'
          ?(()=>{const terkumpulKini=rp(loadStore().milestone.collected);
            // v227 Kolom konflik memakai nilai tab lain yang
            // dipertahankan sejak kalimat pertama, bukan draft
            // yang dijanjikan lalu dibatalkan kalimat berikutnya.
            const konflik=validSimpan.konflikAwal||[];
            const efektif={
              milestoneOn:konflik.includes('milestoneOn')
                ?validSimpan.nilaiTersimpan.milestoneOn
                :validSimpan.milestoneOn,
              title:konflik.includes('title')
                ?validSimpan.nilaiTersimpan.title:validSimpan.title,
              target:konflik.includes('target')
                ?validSimpan.nilaiTersimpan.target:validSimpan.target};
            return (enSimpan
              ?(efektif.target
                ?`Milestone ${efektif.milestoneOn?'on':'off'}, “${efektif.title}”, target ${rp(efektif.target)}. Collected stays ${terkumpulKini}.`
                 :`Milestone ${efektif.milestoneOn?'on':'off'}, “${efektif.title}”, no target. Collected stays ${terkumpulKini}.`)
               :(efektif.target
                ?`Milestone ${efektif.milestoneOn?'aktif':'mati'}, “${efektif.title}”, target ${rp(efektif.target)}. Terkumpul tetap ${terkumpulKini}.`
                 :`Milestone ${efektif.milestoneOn?'aktif':'mati'}, “${efektif.title}”, tanpa target. Terkumpul tetap ${terkumpulKini}.`))
            +(validSimpan.hanyaMematikan
              &&(validSimpan.tidakSahKolom||[]).length?(()=>{const kol=validSimpan.tidakSahKolom||[];
              const nama=enSimpan?kol.map(k=>k==='title'?'title':'target').join(' and ')
                :kol.map(k=>k==='title'?'judul':'target').join(' dan ');
              return enSimpan
                ?` Invalid ${nama} not saved; typing stays in form.`
                 :` ${nama.charAt(0).toUpperCase()+nama.slice(1)} tidak sah tidak disimpan; ketikan tetap di form.`;})():'')
            +(konflik.length?(enSimpan
              ?' Another tab changed this field; their value kept. Check draft, save again.'
               :' Tab lain mengubah kolom ini; nilai mereka dipertahankan. Periksa draft, simpan lagi.'):'');})()
          :kelasSimpan==='subathon-form'
          ?(()=>{const konflik=validSimpan.konflikAwal||[];
            const storeKini=loadStore();
            const subKini=storeKini.subathon;
            // v268 Sisa kini sesudah tick, bukan basi;
            // timer berjalan disebut tetap berjalan.
            const sisa=formatClock(
              sisaSesudahSimpanSubathon(storeKini,validSimpan));
            const sisaLabel=!validSimpan.enabled
                &&subKini.running
              ?(enSimpan
                ?`Remaining after saving ${sisa}; timer stops because Subathon is turned off, remaining is not reset.`
                :`Sisa sesudah simpan ${sisa}; timer berhenti karena Subathon dimatikan, sisa tidak diulang.`)
              :subKini.running
              ?(enSimpan
                ?`Remaining now ${sisa}; timer keeps running, saving does not reset it.`
                :`Sisa kini ${sisa}; timer tetap berjalan, simpan tidak mengulang sisa.`)
              :validSimpan.enabled&&!subKini.enabled
              ?(enSimpan
                ?`Remaining becomes ${sisa}; timer does not run until Start/Resume in Live Control.`
                :`Sisa menjadi ${sisa}; timer belum berjalan sampai Mulai/Lanjut di Kontrol Live.`)
              :(enSimpan?`Remaining becomes ${sisa}.`
                :`Sisa menjadi ${sisa}.`);
            const gayaLabel=labelGayaJamSubathon(
              validSimpan.clockStyle,
              enSimpan?'en':'id');
            const maksLabel=validSimpan.maxAddedMinutes>0
              ?(enSimpan?`maximum from gifts ${validSimpan.maxAddedMinutes} minutes`
                :`maksimal dari gift ${validSimpan.maxAddedMinutes} menit`)
              :(enSimpan?'no gift maximum':'tanpa maksimal gift');
            return (simpanBerubah?(enSimpan
              ?'The state changed while the confirmation was open. Check again: '
              :'Keadaan berubah saat kartu konfirmasi terbuka. Periksa lagi: '):'')
              +(enSimpan
              ?`Subathon ${validSimpan.enabled?'on':'off'}, ${validSimpan.title?'“'+validSimpan.title+'”':'no title, clock only'}, ${rp(validSimpan.ruleAmount)} = +${validSimpan.ruleMinutes} minutes, ${maksLabel}, starting time ${validSimpan.startMinutes} minutes, clock style ${gayaLabel}. ${sisaLabel}`
               :`Subathon ${validSimpan.enabled?'aktif':'mati'}, ${validSimpan.title?'“'+validSimpan.title+'”':'tanpa judul, hanya jam'}, ${rp(validSimpan.ruleAmount)} = +${validSimpan.ruleMinutes} menit, ${maksLabel}, waktu awal ${validSimpan.startMinutes} menit, gaya jam ${gayaLabel}. ${sisaLabel}`)
            +(validSimpan.hanyaMematikan
              &&(validSimpan.tidakSahKolom||[]).length
              ?(enSimpan?' Invalid field not saved; typing stays in form.'
                :' Kolom tidak sah tidak disimpan; ketikan tetap di form.'):'')
            +(konflik.length?(enSimpan
              ?' Another tab changed this field; their value kept. Check draft, save again.'
               :' Tab lain mengubah kolom ini; nilai mereka dipertahankan. Periksa draft, simpan lagi.'):'');})()
          :(enSimpan?`Your ${namaFormSimpan} changes will be saved.`
          :`Perubahan ${namaFormSimpan} akan disimpan.`)
          +(validSimpan.warning?' '+validSimpan.warning:''),
        ya:enSimpan?'Yes, save':'Ya, simpan',
        onYa:()=>{
          if(potretSimpan){
            const s=loadStore();
            const kini=kelasSimpan==='subathon-form'
              ?JSON.stringify([nilaiSubathonTersimpan(s),
                potretTimerSubathon(s)])
              :JSON.stringify([s.settings.milestoneOn,
                s.milestone.title,s.milestone.target,
                s.milestone.collected]);
            if(kini!==potretSimpan){
              if(kelasSimpan==='subathon-form')
                form.dataset.simpanBerubah='1';
              form.requestSubmit(tombol); return;
            }
          }
          form.dataset.simpanDikonfirmasi='1';
          form.requestSubmit(tombol);
        }});
      return;
    }
    delete form.dataset.simpanDikonfirmasi;
    if(form.classList.contains('gift-form')){
      const data=new FormData(form);
      const selected=form.querySelector('.catalog.on');
      const slider=form.querySelector('.slider');
      const customRaw=String(data.get('custom')||'').trim();
      const amount=customRaw?parseNominalBebas(customRaw).amount
        :Number(selected&&selected.dataset.amount) || Number(slider&&slider.value);
      const tab=TABS.find(t=>t.id===form.dataset.tab);
      const store=loadStore();
      const enGift=store.account.language==='en';
      // v209 Semua kolom salah ditandai sekaligus, termasuk
      // nominal format, consent, dan kata terlarang; bahasa
      // error mengikuti bahasa form.
      const cekSemua=validateGiftRequestSemua(store,{tab:tab.id,
        amount:nominalBebas.ok?amount:Math.max(store.settings.minText,store.settings.minMedia),
        name:data.get('name'),email:data.get('email'),
        message:data.get('message'),mediaLink:data.get('link'),
        manualLink:data.get('manualLink'),consent:!!data.get('consent'),
        language:store.account.language});
      const daftarError=[...(nominalBebas.ok?[]:[{field:'amount',reason:nominalBebas.reason}]),
        ...cekSemua.errors.filter(e=>nominalBebas.ok||e.field!=='amount')];
      if(daftarError.length){
        tampilkanErrorKolomSemua(form,daftarError);
        return; }
      const batas=cekBatasAntrean(store,tab.id,Date.now(),store.account.language);
      if(!batas.ok){ result.innerHTML=`<p class="error">${esc(batas.reason)}</p>`; delete form.dataset.mengirim; return; }
      let link;
      try{ link=createGiftLink(store,{streamer:'rakaplay',tab:tab.id,amount,
        name:data.get('name'),email:data.get('email'),hideEmail:data.get('hideEmail'),
        anonymous:data.get('anonymous'),message:data.get('message'),mediaLink:data.get('link'),manualLink:data.get('manualLink'),consent:!!data.get('consent'),language:store.account.language});
      }catch(e){ result.innerHTML=`<p class="error" role="alert">${esc(e.message||'Link gift gagal dibuat. Kamu belum membayar.')}</p>`; delete form.dataset.mengirim; return; }
      location.hash='#/gift/'+link.id; return;
    }
    if(form.classList.contains('proof-form')){
      const store=loadStore(); const id=form.closest('.gift-link').dataset.linkId;
      const res=verifyProof(store,store.links[id],form.querySelector('[name=proofText]').value);
      if(!res.ok){ result.innerHTML=`<p class="error">Bukti ditolak: ${esc(res.reason)}</p>`; delete form.dataset.mengirim; return; }
      render(); return;
    }
    if(form.classList.contains('media-form')){
      const store=loadStore(); const data=new FormData(form);
      const res=redeemCode(store,String(data.get('code')).trim().toUpperCase(),{mediaLink:data.get('mediaLink'),manualLink:data.get('manualLink'),name:data.get('name'),email:data.get('email'),message:data.get('message')});
      if(!res.ok){
        if(res.field) tampilkanErrorKolom(form,res);
        else result.innerHTML=`<p class="error">${esc(res.reason)}</p>`;
        delete form.dataset.mengirim;
        return; }
      render(); return;
    }
    if(form.classList.contains('text-settings-form')){
      const store=loadStore(); const data=new FormData(form);
      const valid=validateTextSettings({minText:form.querySelector('[name=minText]')?.value,
        minTts:form.querySelector('[name=minTts]')?.value,
      textDurationSeconds:form.querySelector('[name=textDurationSeconds]')?.value,textCatalog:data.getAll('textCatalog'),words:data.getAll('words'),
        ttsOn:!!data.get('ttsOn'),
        ttsVoice:nilaiSuaraFormEl(form.querySelector('[name=ttsVoice]')),
        ttsVoiceGender:form.querySelector('[name=ttsVoiceGender]')?.value,
        ttsRate:form.querySelector('[name=ttsRate]')?.value,
        ttsVolume:form.querySelector('[name=ttsVolume]')?.value,
        ttsNickname:form.querySelector('[name=ttsNickname]')?.value,
        textManualLinkOn:!!data.get('textManualLinkOn'),
        language:store.account.language});
      if(!valid.ok){ tampilkanErrorKolom(form,valid); return; }
      store.settings.ttsOn=valid.ttsOn; store.settings.ttsVoice=valid.ttsVoice;
      store.settings.ttsVoiceGender=valid.ttsVoiceGender;
      store.settings.ttsRate=valid.ttsRate; store.settings.ttsVolume=valid.ttsVolume;
      store.settings.ttsNickname=valid.ttsNickname;
      store.settings.textManualLinkOn=valid.textManualLinkOn;
      store.settings.minText=valid.minText; store.settings.minTts=valid.minTts;
      store.settings.textDurationSeconds=valid.textDurationSeconds;
      store.settings.textCatalog=valid.textCatalog; store.bannedWords=valid.words;
      await simpanPengaturanServer(store,'.text-settings-form'); return;
    }
    if(form.classList.contains('video-settings-form')){
      const store=loadStore(); const data=new FormData(form);
      const valid=validateVideoSettings({videoOn:!!data.get('videoOn'),
        videoYoutube:!!data.get('videoYoutube'),
        videoTiktok:!!data.get('videoTiktok'),
        pricePerSecond:data.get('pricePerSecond'),
        minMedia:data.get('minMedia'),
        maxDurationSeconds:data.get('maxDurationSeconds'),
        catalog:data.getAll('catalog'),
        videoVolume:data.get('videoVolume'),
        videoManualLinkOn:!!data.get('videoManualLinkOn'),
        ttsTiming:data.get('ttsTiming'),songOn:store.settings.songOn,
        language:store.account.language});
      if(!valid.ok){ tampilkanErrorKolom(form,valid); return; }
      Object.assign(store.settings,{pricePerSecond:valid.pricePerSecond,
        minMedia:valid.minMedia,maxDuration:valid.maxDuration,
        catalog:valid.catalog,videoOn:valid.videoOn,
        videoYoutube:valid.videoYoutube,videoTiktok:valid.videoTiktok,
        videoManualLinkOn:valid.videoManualLinkOn,
        videoVolume:valid.videoVolume,
        ttsBeforeVideo:valid.ttsBeforeVideo});
      await simpanPengaturanServer(store,'.video-settings-form'); return;
    }
    if(form.classList.contains('song-settings-form')){
      const store=loadStore(); const data=new FormData(form);
      const valid=validateSongSettings({songListMax:form.querySelector('[name=songListMax]')?.value,
      songManualLinkOn:!!data.get('songManualLinkOn'),
      songListOn:!!data.get('songListOn'),language:store.account.language,
      songListMaxTersimpan:store.settings.songListMax});
      if(!valid.ok){ tampilkanErrorKolom(form,valid); return; }
      store.settings.songOn=!!data.get('songOn');
      store.settings.songStay=!!data.get('songStay');
      store.settings.songListOn=!!data.get('songListOn');
      store.settings.songListMax=valid.songListMax;
      store.settings.songManualLinkOn=valid.songManualLinkOn;
      // Mematikan Lagu menjeda lagu yang sedang diputar,
      // bukan membiarkan timernya habis tanpa lagu selesai.
      if(!store.settings.songOn){
        const jalan=laguDiputar(store);
        if(jalan&&!jalan.pausedAt) jalan.pausedAt=Date.now();
        if(jalan) store.control.song.paused=true;
      }
      await simpanPengaturanServer(store,'.song-settings-form'); return;
    }
    if(form.classList.contains('milestone-form')){
      const store=loadStore();
      const nilai=nilaiMilestoneUntukSimpan(form,store);
      const valid=validasiFormSimpan(form);
      if(!valid) return;
      // v225 Potret awal dari draft dimulai, bukan keadaan
      // saat submit: perubahan tab lain di antaranya adalah
      // konflik yang disebut jujur, bukan ditimpa diam-diam.
      store._milestoneNilaiAwal=nilai.awalTersimpan;
      store._milestoneKonflikAwal=nilai.konflikAwal;
      store.settings.milestoneOn=nilai.milestoneOn;
      store.milestone.title=valid.title;
      store.milestone.target=valid.target;
      store._milestoneKolomDiubah=valid.hanyaMematikan
        ?valid.kolomDiubah:nilai.diubah;
      if(valid.hanyaMematikan
          &&(valid.tidakSahKolom||[]).length)
        store._milestoneKetikanTidakSah=valid.ketikanTidakSah;
      await simpanPengaturanServer(store,'.milestone-form'); return;
    }
    if(form.classList.contains('subathon-form')){
      const store=loadStore();
      const nilai=nilaiSubathonUntukSimpan(form,store);
      const valid=validasiFormSimpan(form);
      if(!valid) return;
      store._subathonNilaiAwal=nilai.awalTersimpan;
      store._subathonKonflikAwal=nilai.konflikAwal;
      store._subathonKolomDiubah=valid.hanyaMematikan
        ?valid.kolomDiubah:nilai.diubah;
      if(valid.hanyaMematikan
          &&(valid.tidakSahKolom||[]).length)
        store._subathonKetikanTidakSah=valid.ketikanTidakSah;
      tickSubathon(store);
      const subSebelumSimpan=structuredClone(store.subathon);
      const awalLama=store.subathon.startSeconds||3600;
      store.subathon.enabled=valid.enabled;
      store.subathon.title=valid.title;
      store.subathon.ruleAmount=valid.ruleAmount;
      store.subathon.ruleMinutes=valid.ruleMinutes;
      store.subathon.maxAddedMinutes=valid.maxAddedMinutes;
      store.subathon.clockStyle=valid.clockStyle;
      store.subathon.startSeconds=valid.startSeconds;
      if(!store.subathon.enabled){
        store.subathon.running=false; store.subathon.lastTickAt=null;
      }
      if(!store.subathon.started){
        store.subathon.remainingSeconds=Math.max(0,
          store.subathon.remainingSeconds
          +(store.subathon.startSeconds-awalLama));
        store.subathon.periodStartSeconds=
          store.subathon.startSeconds;
      }
      const hasilSimpanSub=await simpanPengaturanServer(store,'.subathon-form');
      if(!hasilSimpanSub){
        // Simpan gagal tidak menghentikan timer yang
        // tersimpan masih berjalan.
        const kini=loadStoreAsli().subathon;
        store.subathon={...subSebelumSimpan,...kini};
        Object.assign(memoryStore,structuredClone(store));
        form._perbaruiSubathon?.();
      }
      return;
    }
    if(form.classList.contains('gift-queue-form')){
      const store=loadStore(); const data=new FormData(form);
      const valid=validateGiftQueueSettings({autoplayLimit:data.get('autoplayLimit'),
        giftClosed:!!data.get('giftClosed'),
        mainQueueMode:data.get('mainQueueMode'),
        mainQueueMaxCount:data.get('mainQueueMaxCount'),
        mainQueueMaxWaitMinutes:data.get('mainQueueMaxWaitMinutes'),
        songQueueMode:data.get('songQueueMode'),
        songQueueMaxCount:data.get('songQueueMaxCount'),
        songQueueMaxWaitMinutes:data.get('songQueueMaxWaitMinutes')});
      if(!valid.ok){ tampilkanErrorKolom(form,valid); return; }
      store.settings.autoplayLimit=valid.autoplayLimit;
      store.settings.giftClosed=valid.giftClosed;
      store.settings.mainQueueMode=valid.mainQueueMode;
      store.settings.songQueueMode=valid.songQueueMode;
      store.settings.queueMode=valid.mainQueueMode;
      if(valid.mainQueueMaxCount!==null){ store.settings.mainQueueMaxCount=valid.mainQueueMaxCount; store.settings.queueMaxCount=valid.mainQueueMaxCount; }
      if(valid.mainQueueMaxWaitMinutes!==null){ store.settings.mainQueueMaxWaitMinutes=valid.mainQueueMaxWaitMinutes; store.settings.queueMaxWaitMinutes=valid.mainQueueMaxWaitMinutes; }
      if(valid.songQueueMaxCount!==null) store.settings.songQueueMaxCount=valid.songQueueMaxCount;
      if(valid.songQueueMaxWaitMinutes!==null) store.settings.songQueueMaxWaitMinutes=valid.songQueueMaxWaitMinutes;
      await simpanPengaturanServer(store,'.gift-queue-form'); return;
    }
    if(form.classList.contains('profile-form')){
      const store=loadStore(); const data=new FormData(form);
      const valid=validateProfileSettings({profileName:data.get('profileName'),
        profileSlug:data.get('profileSlug')});
      if(!valid.ok){ tampilkanErrorKolom(form,valid); return; }
      store.profile.name=valid.profileName;
      store.profile.slug=valid.profileSlug;
      await simpanPengaturanServer(store,'.profile-form'); return;
    }
    if(form.classList.contains('wallet-form')){
      const store=loadStore(); const data=new FormData(form);
      const valid=validateWalletSettings({walletOwner:data.get('walletOwner'),
        walletNumber:data.get('walletNumber'),
        walletProvider:data.get('walletProvider')});
      if(!valid.ok){ tampilkanErrorKolom(form,valid); return; }
      store.profile.wallet={provider:String(data.get('walletProvider')),number:String(data.get('walletNumber')).trim(),owner:valid.walletOwner};
      saveStore(store);
      beriTahuTersimpan('.wallet-form','Berhasil disimpan.',false); return;
    }
    if(form.classList.contains('display-form')){
      const store=loadStore(); const data=new FormData(form);
      store.account.theme=applyTheme(data.get('theme'));
      store.account.language=data.get('language');
      document.documentElement.lang=store.account.language; saveStore(store);
      beriTahuTersimpan('.display-form','Berhasil disimpan.',false); return;
    }
    if(form.classList.contains('email-form')){
      const store=loadStore(); const email=String(new FormData(form).get('newEmail')).trim().toLowerCase();
      if(email===store.account.email){ result.innerHTML='<p class="error">Email baru sama dengan email sekarang.</p>'; return; }
      const client=getSupabase();
      if(!client){ result.innerHTML='<p class="error">Koneksi akun belum siap.</p>'; return; }
      client.auth.updateUser({email}).then(({error})=>{
        if(error) result.innerHTML='<p class="error">Email belum bisa diubah, periksa lagi.</p>';
        else beriTahuTersimpan('.email-form',
          'Tautan terkirim. Buka tautan untuk mengubah email.',false);
      });
      return;
    }
    if(form.classList.contains('email-verify-form')){
      const store=loadStore();
      if(String(new FormData(form).get('emailCode')).trim()!==store.account.emailCode){
        result.innerHTML='<p class="error">Kode verifikasi salah.</p>'; return; }
      store.account.email=store.account.pendingEmail; store.account.pendingEmail=null; store.account.emailCode=null;
      saveStore(store);
      beriTahuTersimpan('.email-form','Berhasil diubah.'); return;
    }
    if(form.classList.contains('password-form')){
      const store=loadStore(); const data=new FormData(form);
      if(data.get('newPassword')!==data.get('repeatPassword')){
        result.innerHTML='<p class="error">Kata sandi baru dan ulangannya tidak sama.</p>'; return; }
      const client=getSupabase();
      if(!client){ result.innerHTML='<p class="error">Koneksi akun belum siap.</p>'; return; }
      // Kata sandi lama diverifikasi server dengan masuk ulang.
      signInSupabase(store.account.email,data.get('oldPassword')).then(async res=>{
        if(!res.ok){ result.innerHTML='<p class="error">Kata sandi lama salah.</p>'; return; }
        const {error}=await client.auth.updateUser({password:String(data.get('newPassword'))});
        if(error) result.innerHTML='<p class="error">Kata sandi belum bisa diubah.</p>';
        else { form.reset();
          beriTahuTersimpan('.password-form','Berhasil diubah.',false); }
      });
      return;
    }
    if(form.classList.contains('appearance-form')){
      const store=loadStore(); const data=new FormData(form);
      Object.assign(store.settings,validateAppearanceSettings({
        alertShape:data.get('alertShape'),alertAccent:data.get('alertAccent'),
        alertTextSize:data.get('alertTextSize'),alertPosition:data.get('alertPosition'),
        alertHorizontalPosition:data.get('alertHorizontalPosition'),
        alertAnimation:data.get('alertAnimation'),alertSound:!!data.get('alertSound'),
        // Slider nonaktif saat suara mati tidak ikut FormData;
        // volume pilihan streamer tetap dipertahankan.
        alertSoundVolume:data.get('alertSoundVolume')
          ??store.settings.alertSoundVolume}));
      await simpanPengaturanServer(store,'.appearance-form'); return;
    }
    if(form.classList.contains('sub-proof-form')){
      const store=loadStore();
      const res=verifySubscriptionProof(store,form.querySelector('[name=proofText]').value);
      if(!res.ok){ result.innerHTML=`<p class="error">Bukti ditolak: ${esc(res.reason)}</p>`; return; }
      render(); return;
    }
    if(form.classList.contains('auth-form')){
      const data=new FormData(form); const mode=form.dataset.mode;
      if(mode==='lupa'){
        result.innerHTML=notice('Mengirim tautan reset…');
        resetPasswordSupabase(data.get('email')).then(res=>{
          result.innerHTML=res.ok
            ? notice('Tautan reset kata sandi sudah dikirim. Periksa email kamu, termasuk folder spam.')
            : `<p class="error">${esc(res.reason)}</p>`;
          if(res.ok) form.reset();
        });
        return;
      }
      if(mode==='daftar'){
        const valid=validateRegistration({name:data.get('streamerName'),slug:data.get('slug'),password:data.get('password'),confirmPassword:data.get('confirmPassword')});
        if(!valid.ok){
          if(valid.field) tampilkanErrorKolom(form,valid);
          else result.innerHTML=`<p class="error">${esc(valid.reason)}</p>`;
          return;
        }
      }
      if(mode==='daftar'||!REGISTRATION_OPEN && mode!=='masuk'){
        result.innerHTML='<p class="error">Pendaftaran belum dibuka.</p>'; return; }
      result.innerHTML=notice('Memeriksa akun…');
      signInSupabase(data.get('email'),data.get('password')).then(res=>{
        if(!res.ok){ result.innerHTML=`<p class="error">${esc(res.reason)}</p>`; return; }
        location.hash='#/kontrol'; render();
      });
      return;
    }
    result.innerHTML=notice('Formulir valid. Akun dan verifikasi email live menyusul ronde akun dan Supabase.');
  }));
}
let ruteTerakhir=null;
let renderDariHash=false, izinkanKeluarDraft=false;
let indeksRiwayat=0, indeksRuteTerakhir=null;
let abaikanTukarTabSekali=false;
// v123 Draf form Overlay ditangkap sebelum halaman digambar
// ulang dan dipulihkan sesudahnya, termasuk kolom katalog/kata
// yang ditambah streamer, supaya isian belum disimpan tidak
// hilang karena simpan form lain atau perubahan tab lain.
function tangkapDrafOverlay(){
  if(typeof document==='undefined') return null;
  // v203 Hanya form yang benar-benar belum disimpan yang
  // dipulihkan; form yang baru disimpan tampil dari nilai
  // tersimpan, bukan draft lama (Maksimal 11 tetap tampil).
  const forms=[...document.querySelectorAll('.overlay-panel form')]
    .filter(form=>overlayDraftForms.has(kelasFormOverlay(form)));
  const kini=forms.map(form=>{
    const kelas=kelasFormOverlay(form);
    return {
    kelas,pemilik:pemilikDraftOverlay,
    // Tanda tangan nilai tersimpan ikut ditangkap di memori
    // supaya render ulang halaman yang sama tetap tahu
    // draft ini berubah dari nilai tersimpan.
    awal:formSimpanAwal.get(kelas)||null,
    itemLists:[...form.querySelectorAll('[data-item-field]')].map(field=>({
      name:field.dataset.itemField,
      values:[...field.querySelectorAll('.item-list input')]
        .map(input=>input.value)})),
    fields:[...form.querySelectorAll('input[name],select[name],textarea[name]')]
      .filter(el=>el.type!=='file')
      .map(el=>({name:el.name,type:el.type,value:el.value,checked:el.checked}))
    };
  });
  // v240 Hanya draft yang sedang hidup di halaman ini.
  // Sesudah refresh tidak ada draft di memori, jadi form
  // tampil dari nilai tersimpan (sebelum diubah).
  return kini.length?kini:null;
}
function pulihkanDrafOverlay(draf){
  const beriTahu=[];
  if(!draf) return beriTahu;
  // v228 Draft akun lain tidak dipulihkan ke akun kini.
  draf=draf.filter(d=>d.pemilik
    &&String(d.pemilik).trim().toLowerCase()
      ===pemilikAkunKini());
  if(!draf.length){ overlayDraftForms.clear();
    formSimpanAwal.clear(); pemilikDraftOverlay=null;
    return beriTahu; }
  pemilikDraftOverlay=pemilikAkunKini();
  for(const simpan of draf){
    if(!simpan.kelas) continue;
    const form=document.querySelector('.overlay-panel form.'+simpan.kelas);
    if(!form) continue;
    // Draft halaman ini kembali terdaftar sebagai belum
    // disimpan sesudah render ulang, lengkap nilai awalnya.
    overlayDraftForms.add(simpan.kelas);
    // v224 Awal draft rusak/tidak ada tidak membuat Simpan
    // dan sinkron beda tafsir: awalnya nilai tersimpan yang
    // sedang tampil sebelum draft dipasang, satu tafsir
    // untuk keduanya.
    let awalSah=false;
    if(typeof simpan.awal==='string'){
      try{
        const parsed=JSON.parse(simpan.awal);
        awalSah=Array.isArray(parsed)&&parsed.every(
          x=>Array.isArray(x)&&x.length===2
            &&/^[A-Za-z][A-Za-z0-9_-]*$/.test(x[0])
            &&['string','number','boolean'].includes(typeof x[1]));
      }catch(e){}
    }
    if(!formSimpanAwal.has(simpan.kelas))
      formSimpanAwal.set(simpan.kelas,awalSah?simpan.awal
        :tandaTanganForm(form));
    for(const daftar of simpan.itemLists){
      if(!Array.isArray(daftar.values)) continue;
      const field=[...form.querySelectorAll('[data-item-field]')]
        .find(el=>el.dataset.itemField===daftar.name);
      const wadah=field?.querySelector('.item-list');
      if(!field||!wadah) continue;
      const maks=Number(field.dataset.itemMax||0);
      const nilai=daftar.values.slice(0,maks||100);
      wadah.innerHTML=(nilai.length?nilai:['']).map((v,i)=>
        itemColHtml(daftar.name,v,{type:field.dataset.itemType,
          placeholder:field.dataset.itemPlaceholder,
          label:field.dataset.itemLabel,
          language:field.dataset.itemLanguage,index:i})).join('');
      perbaruiItemList(field);
    }
    const hitung={};
    for(const field of simpan.fields){
      const urut=hitung[field.name]=(hitung[field.name]||0)+1;
      const el=[...form.querySelectorAll(
        'input[name],select[name],textarea[name]')]
        .filter(x=>x.name===field.name)[urut-1];
      if(!el||el.type==='file') continue;
      const berubah=el.type==='checkbox'||el.type==='radio'
        ? el.checked!==field.checked : el.value!==field.value;
      if(el.type==='checkbox'||el.type==='radio') el.checked=field.checked;
      else{
        // v235 Draft select yang option-nya belum ada (suara
        // spesifik sebelum daftar suara browser termuat)
        // dipertahankan sebagai option sementara berlabel
        // jujur, tidak ditimpa kosong saat render ulang.
        if(el.tagName==='SELECT'&&field.value
            &&![...el.options].some(o=>o.value===field.value)){
          const pilihan=document.createElement('option');
          pilihan.value=field.value;
          pilihan.textContent=field.name==='ttsVoice'
            ?namaSuaraBersih(namaPilihanSuara(field.value))
            :field.value;
          pilihan.dataset.draft='1';
          el.appendChild(pilihan);
        }
        el.value=field.value;
        if(field.name==='ttsVoice'&&field.value)
          delete el.dataset.otomatis;
      }
      // Toggle/radio juga diberi tahu supaya pratinjau dan
      // kolom bergantungnya ikut draft sesudah render ulang.
      if(berubah) beriTahu.push(el);
    }
  }
  return beriTahu;
}
// v222 Perubahan tab lain diselaraskan di tempat tanpa
// menghapus draft tab ini: form Milestone/Tampilan yang
// tidak sedang diedit mengikuti nilai tersimpan terbaru,
// chip aktivasi ikut, pratinjau Milestone digambar ulang.
// Form yang punya draft sendiri tidak ditimpa.
function sinkronMilestoneAntarTab(store){
  if(typeof document==='undefined') return;
  if(buangDraftOverlayAkunLain()) return;
  ensureState(store);
  const en=store.account.language==='en';
  const chip=document.querySelector(
    '[data-buka-overlay-tab="milestone"]');
  if(chip){
    const aktif=!!store.settings.milestoneOn;
    chip.classList.toggle('aktif',aktif);
    const label=chip.querySelector('b');
    if(label) label.textContent=aktif
      ?(en?'On':'Aktif'):(en?'Off':'Belum aktif');
    chip.setAttribute('aria-label',en
      ?`Open Milestone settings, ${aktif?'on':'off'}`
      :`Buka pengaturan Milestone, ${aktif?'aktif':'belum aktif'}`);
  }
  // v235 Sinkron tab lain per kolom untuk SEMUA form
  // Overlay, bukan hanya Milestone/Tampilan: kolom yang
  // tidak diedit tab ini mengikuti store terbaru, kolom
  // draft yang disentuh tetap. Nilai awal hanya digeser
  // untuk kolom tersinkron.
  const set=store.settings;
  const nilaiForm={
    'gift-queue-form':{
      giftClosed:!!set.giftClosed,
      autoplayLimit:angkaRibuan(set.autoplayLimit),
      mainQueueMode:set.mainQueueMode,
      mainQueueMaxCount:angkaRibuan(set.mainQueueMaxCount),
      mainQueueMaxWaitMinutes:
        angkaRibuan(set.mainQueueMaxWaitMinutes),
      songQueueMode:set.songQueueMode,
      songQueueMaxCount:angkaRibuan(set.songQueueMaxCount),
      songQueueMaxWaitMinutes:
        angkaRibuan(set.songQueueMaxWaitMinutes)},
    'appearance-form':{
      alertShape:set.alertShape,alertAccent:set.alertAccent,
      alertAccentCustom:set.alertAccent,
      alertTextSize:set.alertTextSize,
      alertPosition:set.alertPosition,
      alertHorizontalPosition:posisiMendatarAlert(set),
      alertAnimation:set.alertAnimation,
      alertSound:!!set.alertSound,
      alertSoundVolume:set.alertSoundVolume},
    'text-settings-form':{
      textManualLinkOn:set.textManualLinkOn!==false,
      minText:angkaRibuan(set.minText),
      minTts:angkaRibuan(set.minTts),
      textDurationSeconds:
        normalkanDurasiPesan(set.textDurationSeconds),
      textCatalog:(set.textCatalog||[]).map(angkaRibuan),
      words:[...(store.bannedWords||[])],
      ttsOn:!!set.ttsOn,
      ttsVoiceGender:set.ttsVoiceGender,
      ttsVoice:set.ttsVoice||'',
      ttsRate:set.ttsRate,ttsVolume:set.ttsVolume,
      ttsNickname:set.ttsNickname||''},
    'video-settings-form':{
      videoOn:!!set.videoOn,
      videoYoutube:!!set.videoYoutube,
      videoTiktok:!!set.videoTiktok,
      videoManualLinkOn:set.videoManualLinkOn!==false,
      pricePerSecond:angkaRibuan(set.pricePerSecond),
      minMedia:angkaRibuan(set.minMedia),
      maxDurationSeconds:normalkanDurasiMaksMedia(set.maxDuration),
      catalog:(set.catalog||[]).map(angkaRibuan),
      videoVolume:set.videoVolume,
      ttsTiming:set.ttsBeforeVideo?'sebelum':'sesudah'},
    'song-settings-form':{
      songOn:!!set.songOn,
      songManualLinkOn:set.songManualLinkOn!==false,
      songStay:set.songStay!==false,
      songListOn:!!set.songListOn,
      songListMax:set.songListMax},
    'milestone-form':{
      milestoneOn:!!set.milestoneOn,
      title:store.milestone.title,
      target:store.milestone.target
        ?angkaRibuan(store.milestone.target):''},
    'subathon-form':{
      enabled:!!store.subathon.enabled,
      title:store.subathon.title||'',
      ruleAmount:nilaiSubathonTampil(store.subathon.ruleAmount),
      ruleMinutes:nilaiSubathonTampil(store.subathon.ruleMinutes),
      maxAddedMinutes:nilaiSubathonTampil(
        store.subathon.maxAddedMinutes),
      clockStyle:normalkanGayaJamSubathon(
        store.subathon.clockStyle),
      startMinutes:nilaiSubathonTampil(
        nilaiSubathonTersimpan(store).startMinutes)}
  };
  const judulMilestone=document.querySelector(
    '.milestone-form [name="title"]');
  if(judulMilestone){
    // v241 maxlength bawaan menghitung satuan UTF-16, bukan
    // huruf/grapheme validator: judul sah 40 huruf berisi
    // emoji terpotong sesudah sinkron. Batas dijaga validator
    // dan hitungan huruf, bukan maxlength.
    judulMilestone.removeAttribute('maxlength');
  }
  for(const [kelas,nilaiBaru] of Object.entries(nilaiForm)){
    const form=document.querySelector('.'+kelas);
    if(!form) continue;
    const awal={};
    try{
      // v237 Nilai awal dipertahankan tipenya (checkbox
      // boolean), bukan diubah jadi teks "true": tanda
      // tangan form memakai boolean, jadi menggeser awal
      // sebagai teks membuat form lain (mis. Pesan) tampak
      // berubah dan jadi draft palsu sesudah sinkron.
      for(const [nama,nilai] of JSON.parse(
          formSimpanAwal.get(kelas)||'[]'))
        (awal[nama]??=[]).push(nilai);
    }catch(e){}
    const berubah=[];
    const tersinkron=new Set();
    for(const [nama,isi] of Object.entries(nilaiBaru)){
      const els=[...form.querySelectorAll(
        `[name="${nama}"]`)];
      if(!els.length) continue;
      const kini=els.map(el=>el.type==='checkbox'
        ||el.type==='radio'?String(el.checked)
        :nama==='ttsVoice'?nilaiSuaraFormEl(el)
        // v257 Nilai kini dinilai sama seperti tanda
        // tangan form (judul bersih, target nominal),
        // bukan mentah "1.000.000" melawan awal
        // "1000000" yang selalu terbaca draft.
        :kelas==='milestone-form'&&nama==='title'
          ?judulMilestoneBersih(el.value)
        :kelas==='subathon-form'&&nama==='title'
          ?judulSubathonBersih(el.value)
        :kelas==='subathon-form'&&nama==='clockStyle'
          ?normalkanGayaJamSubathon(el.value)
        :kelas==='subathon-form'
          ?String(parseNominalKetat(el.value)??el.value.trim())
        :kelas==='milestone-form'&&nama==='target'
          ?(el.value.trim()===''?'':
            String(parseNominalKetat(el.value)
              ??el.value.trim()))
        :el.value);
      const draftKolom=awal[nama]!==undefined
        &&JSON.stringify(kini)!==JSON.stringify(
          awal[nama].map(String));
      const isiDaftar=Array.isArray(isi)?isi.map(String)
        :[String(isi)];
      // v257 Pembanding isi baru Milestone juga ternormalisasi
      // (target nominal, judul bersih); nilai yang ditulis
      // ke kolom tetap format tampilnya.
      const isiBanding=kelas==='subathon-form'&&nama==='title'
        ?isiDaftar.map(v=>judulSubathonBersih(v))
        :kelas==='subathon-form'&&nama==='clockStyle'
          ?isiDaftar.map(v=>normalkanGayaJamSubathon(v))
        :kelas==='subathon-form'
          ?isiDaftar.map(v=>String(parseNominalKetat(v)
              ??String(v).trim()))
        :kelas==='milestone-form'&&nama==='title'
        ?isiDaftar.map(v=>judulMilestoneBersih(v))
        :kelas==='milestone-form'&&nama==='target'
          ?isiDaftar.map(v=>String(v).trim()===''?'':
              String(parseNominalKetat(v)??String(v).trim()))
          :isiDaftar;
      if(draftKolom){
        // v251 Draft yang sudah sama persis nilai
        // tersimpan terbaru tab lain bukan draft lagi:
        // Simpan nonaktif dan keluar tidak ditahan.
        // Judul Milestone dinilai bersihnya (spasi dobel
        // yang bersihnya sama ikut konvergen), target
        // dinilai nominalnya, toggle boolean-nya.
        let konvergen=JSON.stringify(kini)
          ===JSON.stringify(isiBanding);
        if(!konvergen&&kelas==='milestone-form'){
          if(nama==='title')
            konvergen=judulMilestoneBersih(kini[0])
              ===judulMilestoneBersih(isiDaftar[0]);
          else if(nama==='target'){
            const a=String(kini[0]).trim()===''?null
              :parseNominalKetat(kini[0]);
            const b=String(isiDaftar[0]).trim()===''?null
              :parseNominalKetat(isiDaftar[0]);
            konvergen=a===b;
          }
        }
        if(!konvergen) continue;
        tersinkron.add(nama);
        const elK=els[0];
        if(elK&&elK.type!=='checkbox'&&elK.type!=='radio'
            &&elK.value!==String(isi)){
          elK.value=String(isi); berubah.push(elK);
        }else if(elK&&(elK.type==='checkbox'
            ||elK.type==='radio')&&elK.checked!==!!isi){
          elK.checked=!!isi; berubah.push(elK);
        }else berubah.push(elK);
        continue;
      }
      if(JSON.stringify(kini)===JSON.stringify(isiBanding)
          &&els.length===isiDaftar.length) continue;
      // v237 Daftar kosong tampil sebagai satu kolom kosong
      // (kata terlarang tambahan): itu keadaan yang sama,
      // bukan perubahan tab lain yang memicu sinkron palsu.
      if(Array.isArray(isi)&&isiDaftar.length===0
          &&kini.length===1&&kini[0]==='') continue;
      tersinkron.add(nama);
      const wadah=els[0].closest('[data-item-field]');
      if(wadah&&(Array.isArray(isi)||els.length>1)){
        const daftar=wadah.querySelector('.item-list');
        if(daftar){
          daftar.innerHTML=(isiDaftar.length?isiDaftar:[''])
            .map((v,i)=>itemColHtml(nama,v,{
              type:wadah.dataset.itemType||'text',
              placeholder:wadah.dataset.itemPlaceholder||'',
              label:wadah.dataset.itemLabel||nama,
              language:wadah.dataset.itemLanguage||'id',
              index:i})).join('');
          perbaruiItemList(wadah);
          const inputBaru=daftar.querySelector('input');
          if(inputBaru) berubah.push(inputBaru);
          continue;
        }
      }
      const el=els[0];
      if(el.tagName==='SELECT'&&isi
          &&![...el.options].some(o=>o.value===String(isi))){
        const pilihan=document.createElement('option');
        pilihan.value=String(isi);
        pilihan.textContent=nama==='ttsVoice'
          ?namaSuaraBersih(namaPilihanSuara(String(isi)))
          :nama==='alertAccent'
            ?(en?'Custom':'Sendiri'):String(isi);
        if(nama==='alertAccent')
          pilihan.dataset.color=String(isi);
        el.appendChild(pilihan);
      }
      if(el.type==='checkbox'||el.type==='radio'){
        if(el.checked!==!!isi){ el.checked=!!isi; berubah.push(el); }
      }else if(el.value!==String(isi)){
        el.value=String(isi);
        if(nama==='ttsVoice'){
          if(isi) delete el.dataset.otomatis;
          else el.dataset.otomatis='1';
        }
        berubah.push(el);
      }
    }
    if(!berubah.length) continue;
    const geserAwal=()=>{
      const tanda=JSON.parse(tandaTanganForm(form))
        .map(([nama,nilai],i,arr)=>{
          if(tersinkron.has(nama)) return [nama,nilai];
          const urutan=arr.slice(0,i)
            .filter(([n])=>n===nama).length;
          return [nama,awal[nama]?.[urutan]??nilai];
        });
      // Kolom draft yang jumlahnya berubah (daftar) tetap
      // memakai awal lama apa adanya.
      for(const [nama,daftar] of Object.entries(awal))
        if(!tersinkron.has(nama)
            &&tanda.filter(([n])=>n===nama).length
              !==daftar.length){
          for(let i=tanda.length-1;i>=0;i--)
            if(tanda[i][0]===nama) tanda.splice(i,1);
          daftar.forEach(nilai=>tanda.push([nama,nilai]));
        }
      formSimpanAwal.set(kelas,JSON.stringify(tanda));
    };
    geserAwal();
    berubah.forEach(el=>el.dispatchEvent(new Event(
      el.tagName==='SELECT'||el.type==='checkbox'
        ?'change':'input',{bubbles:true})));
    geserAwal();
    if(formSimpanAwal.get(kelas)===tandaTanganForm(form))
      overlayDraftForms.delete(kelas);
      bersihkanPemilikDraftBilaKosong();
    perbaruiTombolSimpan(form);
  }
  // Chip aktivasi mengikuti toggle tab lain.
  for(const [id,aktif] of [
      ['video',!!set.videoOn],['lagu',!!set.songOn],
      ['subathon',!!store.subathon.enabled]]){
    const chipLain=document.querySelector(
      `[data-buka-overlay-tab="${id}"]`);
    if(!chipLain) continue;
    chipLain.classList.toggle('aktif',aktif);
    const label=chipLain.querySelector('b');
    if(label) label.textContent=aktif
      ?(en?'On':'Aktif'):(en?'Off':'Belum aktif');
  }
  // v240 Sinkron antar tab hanya mengubah draft di memori;
  // tidak ada draft sesi yang ditulis untuk refresh.
  document.querySelector('.milestone-form')
    ?._perbaruiMilestone?.();
  document.querySelector('.subathon-form')
    ?._perbaruiSubathon?.();
}
// v139 Tombol Tes/Contoh menunjukkan keadaan berjalan dan
// tombol batalnya, diperbarui di tempat tanpa menggambar
// ulang form Overlay yang belum disimpan. Tes/contoh yang
// selesai atau kedaluwarsa mengembalikan tombol seperti semula.
function perbaruiTombolTesPengaturan(store){
  if(typeof document==='undefined') return;
  const fokusAwal=document.activeElement;
  overlayTestStep(store);
  const tesAktif=!!store.overlayTest;
  const contohAktif=!!heldExampleAktif(store);
  const enT=store.account?.language==='en';
  document.querySelectorAll('[data-test-overlay]').forEach(btn=>{
    // v208 Tes dan Contoh tidak jalan bersamaan.
    btn.disabled=tesAktif||contohAktif;
    btn.title=contohAktif&&!tesAktif
      ?(enT?'The large gift example is running. Cancel it first to test the overlay.'
        :'Contoh gift besar sedang berjalan. Batalkan dulu untuk Tes overlay.') : '';
    btn.textContent=tesAktif?(enT?'Test running…':'Tes berjalan…')
      :(enT?'Test overlay':'Tes overlay');
  });
  document.querySelectorAll('[data-cancel-test-overlay]').forEach(btn=>{
    btn.hidden=!tesAktif;
  });
  document.querySelectorAll('[data-test-besar]').forEach(btn=>{
    btn.disabled=contohAktif||tesAktif;
    btn.title=tesAktif&&!contohAktif
      ?(enT?'The overlay test is running. Cancel it first for the large gift example.'
        :'Tes overlay sedang berjalan. Batalkan dulu untuk Contoh gift besar.') : '';
    btn.textContent=contohAktif?(enT?'Example running…':'Contoh berjalan…')
      :(enT?'Large gift example':'Contoh gift besar');
  });
  document.querySelectorAll('[data-cancel-test-besar]').forEach(btn=>{
    btn.hidden=!contohAktif;
  });
  // v228 Fokus keyboard tidak jatuh ke body saat tombol
  // yang sedang fokus nonaktif/sembunyi: pindah ke tombol
  // pasangannya (Tes<->Batal, Contoh<->Batal).
  if(fokusAwal&&fokusAwal.isConnected
      &&(fokusAwal.disabled||fokusAwal.hidden)){
    const pasangan={'data-test-overlay':'[data-cancel-test-overlay]',
      'data-cancel-test-overlay':'[data-test-overlay]',
      'data-test-besar':'[data-cancel-test-besar]',
      'data-cancel-test-besar':'[data-test-besar]'};
    for(const [attr,sel] of Object.entries(pasangan))
      if(fokusAwal.hasAttribute(attr)){
        document.querySelector(sel)?.focus({preventScroll:true});
        break;
      }
  }
}
function perbaruiRingkasanAntreanDiPengaturan(store){
  if(typeof document==='undefined') return;
  document.querySelectorAll('[data-queue-summary]').forEach(el=>{
    el.textContent=ringkasanAntreanTeks(store);
  });
  document.querySelectorAll('[data-gift-terakhir]').forEach(el=>{
    el.textContent=giftTerakhirTeks(store);
  });
}
// Status Tes/Contoh dari tab overlay dipasang ke pemberitahuan
// di Overlay Umum tanpa menggambar ulang halaman pengaturan.
function perbaruiStatusTesDiPengaturan(store){
  const pasang=(selector,teks,state,boxSelector)=>{
    if(!teks) return;
    const box=document.querySelector(selector)?.closest('.card')
      ?.querySelector(boxSelector);
    if(!box) return;
    // v143 Status menunggu/tampil tetap tampil berapa pun
    // lamanya, tidak hilang sesudah 35 detik di tengah jalan.
    if(box.textContent.trim()===teks){
      if(['menunggu','tampil','dijeda'].includes(state))
        clearTimeout(box._noticeTimer);
      return;
    }
    tampilkanNoticeSementara(box,teks,['menunggu','tampil','dijeda'].includes(state)?0:8000);
  };
  pasang('[data-test-overlay]',teksStatusTesOverlay(store),
    store.overlayTestStatus?.state,'[data-status-tes]');
  pasang('[data-test-besar]',teksStatusContohBesar(store),
    store.heldExampleStatus?.state,'[data-status-contoh]');
}
function jadwalkanStatusTesPengaturan(perbaruiStatus=true){
  clearTimeout(timerStatusTesPengaturan);
  if(typeof document==='undefined'
      ||!document.querySelector('[data-test-overlay],[data-test-besar]')) return;
  const store=loadStore();
  perbaruiStatusTesKedaluwarsa(store);
  // v141 Status Tes/Contoh yang sedang berjalan langsung
  // tampil lagi sesudah refresh, tidak menunggu perubahan
  // dari tab overlay. Sesudah klik Tes/Contoh/Batal,
  // pemberitahuan klik yang lebih lengkap tidak ditimpa.
  if(perbaruiStatus) perbaruiStatusTesDiPengaturan(store);
  perbaruiTombolTesPengaturan(store);
  const batas=[];
  // v137 Tes yang sudah terlihat overlay tidak kedaluwarsa
  // saat menunggu antrean selesai; tidak perlu dijadwalkan.
  if(store.overlayTest&&!store.overlayTest.startedAt
      &&!store.overlayTest.overlaySeenAt)
    batas.push((store.overlayTest.requestedAt||Date.now())+OVERLAY_TEST_WAIT_MS);
  if(store.overlayTest?.startedAt&&!store.overlayTest.pausedAt)
    batas.push(store.overlayTest.startedAt
      +totalDurasiTes(store.overlayTest));
  if(store.heldExample&&!store.heldExample.startedAt
      &&!store.heldExample.overlaySeenAt)
    batas.push((store.heldExample.requestedAt||Date.now())+HELD_EXAMPLE_WAIT_MS);
  if(store.heldExample?.expiresAt&&!store.heldExample.pausedAt)
    batas.push(store.heldExample.expiresAt);
  // v235 Status berubah jujur saat overlay yang pernah
  // terlihat sudah tertutup lebih dari 30 detik.
  for(const seenAt of [store.overlayTest?.overlaySeenAt,
      store.heldExample?.overlaySeenAt])
    if(seenAt&&seenAt+OVERLAY_TEST_WAIT_MS>Date.now())
      batas.push(seenAt+OVERLAY_TEST_WAIT_MS);
  if(batas.length)
    timerStatusTesPengaturan=setTimeout(jadwalkanStatusTesPengaturan,
      Math.max(50,Math.min(...batas)-Date.now()+50));
}
let tandaKontrolTerakhir=null;
let keadaanSubathonKontrolTerakhir=null;
function tandaTanganKontrol(store){
  const salin=structuredClone(store);
  if(salin.subathon){
    delete salin.subathon.remainingSeconds;
    delete salin.subathon.lastTickAt;
  }
  for(const q of salin.queue||[]){
    delete q.pausedAt; delete q.videoStartedAt;
  }
  if(salin.songNotice){
    delete salin.songNotice.shownAt;
    delete salin.songNotice.expiresAt;
    delete salin.songNotice.remainingMs;
  }
  return JSON.stringify(salin);
}
function selectorElemen(el){
  if(!el||el===document.body) return null;
  if(el.id) return '#'+CSS.escape(el.id);
  const data=Object.entries(el.dataset||{})
    .filter(([k,v])=>v!==undefined);
  for(const [k,v] of data){
    const attr='data-'+k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
    const sel=v?`[${attr}="${CSS.escape(v)}"]`:`[${attr}]`;
    if(document.querySelectorAll(sel).length===1) return sel;
  }
  // v234 Nama kolom yang sama di beberapa form dibedakan
  // form/panelnya; tombol Simpan/Reset dibedakan form +
  // aria-label/kelasnya, supaya fokus pulih ke elemen yang
  // sama sesudah render ulang tab lain.
  const form=el.closest('form');
  const panel=el.closest('[id]');
  const awalanForm=form?.className
    ?'.'+[...form.classList].join('.')+' '
    :(panel?.id?'#'+CSS.escape(panel.id)+' ':'');
  if(el.name){
    const sel=awalanForm+`[name="${CSS.escape(el.name)}"]`;
    if(document.querySelectorAll(sel).length===1) return sel;
  }
  const label=el.getAttribute?.('aria-label');
  if(label){
    const sel=awalanForm
      +`[aria-label="${CSS.escape(label)}"]`;
    if(document.querySelectorAll(sel).length===1) return sel;
  }
  if(form&&el.type){
    const sel=awalanForm
      +`${el.tagName.toLowerCase()}[type="${CSS.escape(el.type)}"]`
      +(el.className?'.'+[...el.classList].join('.'):'');
    if(document.querySelectorAll(sel).length===1) return sel;
  }
  if(el.className){
    const sel='.'+[...el.classList].join('.');
    if(document.querySelectorAll(sel).length===1) return sel;
  }
  return null;
}
// v234 Fokus + konfirmasi mengambang rute yang sama
// ditangkap sebelum DOM diganti dan dipulihkan sesudah
// bind, sama seperti Kontrol Live. Pindah rute tidak
// memulihkan fokus lama.
function tangkapFokusRuteSama(){
  if(typeof document==='undefined') return null;
  const aktif=document.activeElement;
  const diKonfirmasi=konfirmasiMengambang?.el?.contains(aktif);
  return {
    fokus:diKonfirmasi?null:selectorElemen(aktif),
    fokusAwal:aktif?.selectionStart??null,
    fokusAkhir:aktif?.selectionEnd??null,
    konfirmasi:konfirmasiMengambang?{
      sel:selectorElemen(konfirmasiMengambang.btn),
      opts:konfirmasiMengambang.opts||null,
      fokusYa:!!aktif?.hasAttribute?.('data-konfirmasi-ya')
    }:null
  };
}
// v235 Konfirmasi yang pulih sesudah render diikat ulang
// ke tombol/form/nilai terkini: tombol baru diklik supaya
// handler membuka konfirmasi segar (pesan, nilai, dan onYa
// dari keadaan terbaru), bukan closure form/tombol lama.
// Bila keadaan berubah, pesan segar ditandai; bila tombol
// sudah tidak ada/nonaktif, konfirmasi lama ditutup dengan
// pemberitahuan jujur, tidak hilang diam.
function pulihkanKonfirmasiTerkini(btn,keadaan){
  const lama=konfirmasiMengambang;
  if(!lama) return false;
  if(btn&&btn===lama.btn) return true;
  const judulLama=lama.opts?.judul||'';
  const pesanLama=lama.opts?.pesan||'';
  tutupKonfirmasiMengambang(false);
  if(!btn||btn.disabled||btn.closest('[hidden]')){
    tampilkanPemberitahuanMengambang(
      loadStore().account.language==='en'
        ?'State changed in another tab; confirmation cancelled. Check again.'
        :'Keadaan berubah di tab lain; konfirmasi dibatalkan. Periksa lagi.',
      'gagal',6000,btn&&btn.isConnected?btn:null);
    return false;
  }
  btn.click();
  const baru=konfirmasiMengambang;
  if(baru){
    if((baru.opts?.judul||'')!==judulLama
        ||(baru.opts?.pesan||'')!==pesanLama){
      const teks=baru.el.querySelector('#konfirmasi-pesan');
      if(teks) teks.textContent=
        (loadStore().account.language==='en'
          ?'State changed while the page updated. Check again: '
          :'Keadaan berubah saat halaman diperbarui. Periksa lagi: ')
        +teks.textContent;
    }
    const tujuan=keadaan?.fokusYa
      ?baru.el.querySelector('[data-konfirmasi-ya]')
      :baru.el.querySelector('[data-konfirmasi-batal]');
    tujuan?.focus({preventScroll:true});
    return true;
  }
  if(document.activeElement===document.body)
    tampilkanPemberitahuanMengambang(
      loadStore().account.language==='en'
        ?'State changed in another tab; confirmation cancelled. Check again.'
        :'Keadaan berubah di tab lain; konfirmasi dibatalkan. Periksa lagi.',
      'gagal',6000,btn);
  return false;
}
function pulihkanFokusRuteSama(keadaan){
  if(!keadaan) return false;
  if(keadaan.konfirmasi?.sel&&keadaan.konfirmasi.opts){
    const btn=document.querySelector(keadaan.konfirmasi.sel);
    pulihkanKonfirmasiTerkini(btn,keadaan.konfirmasi);
    return true;
  }
  if(keadaan.fokus){
    const el=document.querySelector(keadaan.fokus);
    if(el&&!el.disabled&&!el.closest('[hidden]')){
      el.focus({preventScroll:true});
      if(keadaan.fokusAwal!==null&&el.setSelectionRange){
        try{ el.setSelectionRange(keadaan.fokusAwal,
          keadaan.fokusAkhir); }catch(e){}
      }
      return true;
    }
  }
  return false;
}
function tangkapKeadaanKontrol(){
  if(typeof document==='undefined'
      ||!document.querySelector('.kontrol-card')) return null;
  const aktif=document.activeElement;
  return {
    fokus:selectorElemen(aktif),
    fokusManual:aktif?.name==='subathonMinutes',
    fokusAwal:aktif?.selectionStart??null,
    fokusAkhir:aktif?.selectionEnd??null,
    cekSetujui:[...document.querySelectorAll('[data-approve]')]
      .filter(btn=>!btn.disabled).map(btn=>btn.dataset.approve),
    menitManual:document.querySelector('[name=subathonMinutes]')?.value,
    gulir:[...document.querySelectorAll(
      '.kontrol-held-scroll,.kontrol-queue-scroll,.kontrol-tabs')]
      .map(el=>({sel:selectorElemen(el)
        ||('.'+[...el.classList].join('.')),top:el.scrollTop,left:el.scrollLeft})),
    konfirmasi:konfirmasiMengambang
      ? {sel:selectorElemen(konfirmasiMengambang.btn),
         opts:konfirmasiMengambang.opts} : null,
    pratinjau:document.querySelector('.kontrol-media iframe.main-frame'),
    pratinjauSrc:document.querySelector(
      '.kontrol-media iframe.main-frame')?.getAttribute('src')||null,
    pratinjauItemId:document.querySelector(
      '.kontrol-media iframe.main-frame')?.dataset.itemId||null,
    pratinjauRefresh:document.querySelector(
      '.kontrol-media iframe.main-frame')?.dataset.refreshNonce||null
  };
}
function pulihkanKeadaanKontrol(keadaan,store){
  if(!keadaan) return false;
  for(const id of keadaan.cekSetujui){
    const btn=document.querySelector(`[data-approve="${CSS.escape(id)}"]`);
    const cek=btn?.closest('.kontrol-gift-card')
      ?.querySelector('[data-approve-check]');
    if(btn&&cek){ cek.checked=true; btn.disabled=false; }
  }
  const menit=document.querySelector('[name=subathonMinutes]');
  if(menit&&keadaan.menitManual!==undefined)
    menit.value=keadaan.menitManual;
  for(const g of keadaan.gulir){
    const el=document.querySelector(g.sel);
    if(el){ el.scrollTop=g.top; el.scrollLeft=g.left; }
  }
  // Pratinjau gift yang sama tidak dimuat ulang: elemen iframe
  // lama dipasang kembali, Pause/Play dikirim sebagai perintah.
  const frameBaru=document.querySelector('.kontrol-media iframe.main-frame');
  const playing=giftDiputar(store);
  if(keadaan.pratinjau&&frameBaru&&playing&&playing.tab==='video'){
    const srcBaru=frameBaru.getAttribute('src')||'';
    const idDariSrc=src=>(src.match(/embed\/([^?&]+)/)
      ||src.match(/player\/v1\/([^?&]+)/)||[])[1];
    if(idDariSrc(srcBaru)&&idDariSrc(srcBaru)===idDariSrc(keadaan.pratinjauSrc||'')
        &&keadaan.pratinjauItemId===playing.id
        &&keadaan.pratinjauRefresh===String(store.control.refreshNonce)){
      frameBaru.replaceWith(keadaan.pratinjau);
      const frameLama=document.querySelector(
        '.kontrol-media iframe.main-frame');
      aturPlayerFrame(frameLama,{paused:store.control.paused
        ||store.control.ttsReplayActiveId===playing.id,
        muted:true,volume:0});
    }
  }
  if(keadaan.konfirmasi?.sel&&keadaan.konfirmasi.opts){
    const btn=document.querySelector(keadaan.konfirmasi.sel);
    const pulih=pulihkanKonfirmasiTerkini(
      btn,keadaan.konfirmasi);
    if(!pulih){
      keadaan.konfirmasi=null; keadaan.fokus='stale-konfirmasi';
      const kolom=document.querySelector('.kontrol-held-column');
      const judul=kolom?.querySelector('h2');
      if(judul){ judul.setAttribute('tabindex','-1');
        judul.focus({preventScroll:true}); }
    }
    return true;
  }
  if(keadaan.fokus){
    const el=document.querySelector(keadaan.fokus);
    if(el&&!el.disabled){
      el.focus({preventScroll:true});
      if(keadaan.fokusAwal!==null&&el.setSelectionRange){
        try{ el.setSelectionRange(keadaan.fokusAwal,keadaan.fokusAkhir); }
        catch(e){}
      }
      return true;
    }
    // v268 Tombol Subathon fokus kini disabled/hilang
    // (tab lain Pause/Mulai/matikan): fokus ke pasangan
    // yang hidup, Tambah, Reset, lalu tab Kontrol aktif,
    // tidak jatuh ke awal halaman.
    const aksiFokus=keadaan.fokus.match(
      /data-subathon-control="([^"]+)"/)?.[1];
    if(aksiFokus||keadaan.fokusManual
        ||keadaan.fokus.includes('subathon')){
      const pasangan={mulai:'pause',pause:'mulai'}[aksiFokus];
      const kandidat=[
        pasangan&&document.querySelector(
          `[data-subathon-control="${pasangan}"]`),
        document.querySelector(
          '[data-subathon-control="tambah"]'),
        document.querySelector('[data-subathon-reset]'),
        document.querySelector(
          '[data-kontrol-tab][aria-selected="true"]'),
        document.querySelector('[data-kontrol-tab]')];
      const tujuan=kandidat.find(x=>x&&!x.disabled);
      if(tujuan){
        tujuan.focus({preventScroll:true});
        return true;
      }
    }
  }
  return false;
}
// v205 Petunjuk geser terlihat hanya bila isi scroll
// Kontrol masih ada di bawah dan belum sampai dasar.
function perbaruiPetunjukGeser(){
  if(typeof document==='undefined') return;
  // v208 Fade petunjuk geser submenu ikut diperbarui saat
  // ukuran layar berubah, bukan hanya saat klik/init.
  document.querySelectorAll('.overlay-tabs,.kontrol-tabs')
    .forEach(baris=>{
      baris.classList.toggle('geser-kiri',baris.scrollLeft>2);
      baris.classList.toggle('geser-kanan',
        baris.scrollLeft<baris.scrollWidth-baris.clientWidth-2);
    });
  // v207 Scroll gift besar diukur dari kartu aslinya: dua
  // kartu penuh + awal kartu berikutnya, berapa pun baris
  // judul/nama asli/efek Milestone-Subathon di kartunya.
  document.querySelectorAll('.kontrol-held-scroll').forEach(wadah=>{
    const kartu=[...wadah.querySelectorAll('.kontrol-gift-card')];
    if(kartu.length<=2){ wadah.style.maxHeight='none'; return; }
    const gaya=getComputedStyle(wadah);
    const gap=parseFloat(gaya.rowGap||gaya.gap)||8;
    const tinggi=kartu[0].offsetHeight+kartu[1].offsetHeight
      +gap*2+56;
    wadah.style.maxHeight=tinggi+'px';
  });
  document.querySelectorAll('[data-scroll-hint]').forEach(hint=>{
    const wadah=hint.previousElementSibling;
    if(!wadah) return;
    const perbarui=()=>{
      // v213 Luber beberapa px (padding/border item terakhir)
      // bukan isi tersembunyi: petunjuk hanya bila yang belum
      // terlihat lebih dari 12px, bukan 6px yang semua terlihat.
      hint.hidden=!(wadah.scrollHeight>wadah.clientHeight+12
        &&wadah.scrollTop+wadah.clientHeight<wadah.scrollHeight-12);
    };
    if(!wadah.dataset.petunjukGeser){
      wadah.dataset.petunjukGeser='1';
      wadah.addEventListener('scroll',perbarui,{passive:true});
    }
    perbarui();
  });
}
// v265 Interval hitung mundur satu sumber: render dan
// sinkron overlay (Subathon dinyalakan sesudah overlay
// dibuka) sama-sama memasangnya, jam tidak beku.
function pasangCountdownTimer(){
  if(document.querySelector('[data-subathon-timer],[data-subathon-test-timer],[data-subathon-preview-timer],[data-subathon-remaining],[data-sisa-main],[data-sisa-song]')){
  const tick=()=>{ const store=loadStore();
    const sisaSebelum=store.subathon.remainingSeconds;
    const jalanSebelum=store.subathon.running;
    tickSubathon(store);
    // v266 Detak tidak menyimpan store utuh tiap detik:
    // sisa dihitung dari lastTickAt saat dimuat, dan
    // simpan utuh bisa menimpa judul/gaya/aktif-mati
    // yang baru disimpan tab lain. Hanya saat habis/
    // berhenti simpan, itu pun digabung ke store segar.
    if(jalanSebelum&&!store.subathon.running){
      const segar=loadStore();
      if(segar.subathon.periodId
          ===store.subathon.periodId){
        segar.subathon.remainingSeconds=
          store.subathon.remainingSeconds;
        segar.subathon.running=false;
        segar.subathon.lastTickAt=null;
        saveStore(segar);
      }
    }
    document.querySelectorAll('[data-subathon-timer]')
      .forEach(el=>perbaruiJamSubathon(el,
        store.subathon.remainingSeconds,
        {totalDetik:totalWaktuSubathon(store.subathon)}));
    document.querySelectorAll('[data-subathon-test-timer]')
      .forEach(el=>perbaruiJamSubathon(el,
        sisaTesSubathon(store),
        {totalDetik:totalTesSubathon(store)}));
    document.querySelector('.subathon-form')?._perbaruiSubathon?.();
    document.querySelectorAll('[data-subathon-remaining]')
      .forEach(el=>el.textContent=
        formatClock(store.subathon.remainingSeconds));
    document.querySelectorAll('[data-subathon-added]')
      .forEach(el=>el.textContent=
        formatClock(store.subathon.addedSeconds));
    document.querySelectorAll(
      '[data-subathon-state],[data-subathon-state-kontrol]')
      .forEach(el=>el.textContent=teksKeadaanSubathon(
        store.subathon,store.account.language));
    // v258 Timer habis sendiri di Kontrol: gambar ulang
    // sekali supaya keadaan Selesai dan tombol benar,
    // bukan tertinggal Berjalan/Pause bisa dipencet.
    if(sisaSebelum>0&&store.subathon.remainingSeconds<=0
        &&document.querySelector('[data-subathon-state-kontrol]')){
      // v265 Fokus keyboard tidak jatuh ke awal halaman
      // saat timer habis sendiri.
      const fokusAksi=document.activeElement
        ?.dataset?.subathonControl;
      render();
      if(fokusAksi){
        const tujuan=document.querySelector(
          `[data-subathon-control="${fokusAksi}"]`);
        (tujuan&&!tujuan.disabled?tujuan
          :document.querySelector(
            '[data-subathon-control="tambah"]')
          ||document.querySelector('[data-subathon-reset]'))
          ?.focus({preventScroll:true});
      }
      return;
    }
    const main=giftDiputar(store), song=laguDiputar(store);
    document.querySelectorAll('[data-sisa-main]').forEach(el=>el.textContent=formatSisa(sisaDetik(main,store.control.paused)));
    if(!song&&store.overlayTest&&overlayTestStep(store)==='daftar-lagu'){
      // v198 Timer Tes daftar lagu bergerak seperti asli:
      // mulai sisa 0:59 pada awal langkah, berkurang tiap detik.
      const mulai=store.overlayTest.startedAt+durasiLangkahTes(store.overlayTest)
        .slice(0,OVERLAY_TEST_STEPS.indexOf('daftar-lagu'))
        .reduce((a,b)=>a+b,0);
      const nominalTes=nominalTesLagu(store.settings);
      const durasiTes=durasiMedia(nominalTes,store.settings);
      const awalTes=Math.min(41,Math.max(1,durasiTes*0.4));
      const sisaTes=Math.max(0,durasiTes-awalTes
        -Math.floor((Date.now()-mulai)/1000));
      document.querySelectorAll('[data-sisa-song]').forEach(el=>el.textContent=formatSisa(sisaTes));
      document.querySelectorAll('[data-song-progress]').forEach(el=>{
        const persen=durasiTes?Math.min(100,Math.max(0,Math.round((durasiTes-sisaTes)/durasiTes*100))):0;
        el.style.width=persen+'%';
        el.parentElement?.setAttribute('aria-valuenow',persen);
      });
    }
    if(song){
      document.querySelectorAll('[data-sisa-song]').forEach(el=>el.textContent=formatSisa(sisaDetik(song,store.control.song.paused||songPausedByVideo(store))));
      document.querySelectorAll('[data-song-progress]').forEach(el=>{
        const persen=kemajuanLagu(song,store.control.song.paused||songPausedByVideo(store));
        el.style.width=persen+'%';
        el.parentElement?.setAttribute('aria-valuenow',persen);
      });
    }
  };
  countdownTimer=setInterval(tick,1000);
}
}
function render(){
  const dariHash=renderDariHash; renderDariHash=false;
  const routeAwal=(location.hash.replace('#/','')||'').split('?')[0];
  // v212 Back/Forward antar tab Overlay: tukar tab di tempat,
  // draft/gulir/fokus utuh, tidak gambar ulang halaman.
  if(dariHash&&abaikanTukarTabSekali
      &&routeAwal==='pengaturan-overlay'){
    // Kembali dari guard Back/Forward: konfirmasi keluar
    // yang baru dibuka jangan ditutup tukar-tab.
    abaikanTukarTabSekali=false; return;
  }
  if(dariHash&&ruteTerakhir==='pengaturan-overlay'
      &&routeAwal==='pengaturan-overlay'){
    const tabTujuan=new URLSearchParams(
      (location.hash.split('?')[1]||'')).get('tab');
    if(OVERLAY_TABS.includes(tabTujuan)
        &&document.querySelector('.overlay-panel')){
      overlayTab=tabTujuan;
      tutupKonfirmasiMengambang(false);
      tutupPemberitahuanMengambang();
      document.querySelectorAll('[data-overlay-tab]').forEach(b=>{
        const aktif=b.dataset.overlayTab===overlayTab;
        b.classList.toggle('active',aktif);
        b.setAttribute('aria-selected',String(aktif));
        b.tabIndex=aktif?0:-1;
      });
      document.querySelectorAll('.overlay-panel').forEach(panel=>{
        const aktif=panel.id==='overlay-panel-'+overlayTab;
        panel.classList.toggle('show',aktif); panel.hidden=!aktif;
      });
      if(location.hash!=='#/pengaturan-overlay?tab='+overlayTab)
        history.replaceState(history.state,'',
          '#/pengaturan-overlay?tab='+overlayTab);
      document.querySelector('[data-nav="overlay"]')
        ?.setAttribute('href','#/pengaturan-overlay?tab='+overlayTab);
      document.querySelector(`[data-overlay-tab="${overlayTab}"]`)
        ?.focus({preventScroll:true});
      // v248 Hasil simpan yang selesai saat panel tersembunyi
      // tampil saat kembali lewat Back/Forward juga, bukan
      // hanya klik tab; kalau tidak, munculnya basi belakangan.
      tampilkanPemberitahuanSimpanTertunda();
      return;
    }
  }
  const keadaanKontrol=ruteTerakhir===routeAwal
    &&routeAwal.startsWith('kontrol')?tangkapKeadaanKontrol():null;
  const keadaanFokus=ruteTerakhir&&ruteTerakhir===routeAwal
    &&!routeAwal.startsWith('kontrol')
    ?tangkapFokusRuteSama():null;
  if(!keadaanKontrol?.konfirmasi&&!keadaanFokus?.konfirmasi)
    tutupKonfirmasiMengambang(false);
  const posisiGulir=window.scrollY;
  const store=loadStore();
  applyTheme(store.account.theme);
  document.documentElement.lang=store.account.language||'id';
  try{ localStorage.setItem('cekringan-bahasa',
    store.account.language||'id'); }catch(e){}
  let route=(location.hash.replace('#/','')||'').split('?')[0];
  const tabQuery=new URLSearchParams((location.hash.split('?')[1]||'')).get('tab');
  if(route==='pengaturan-overlay' && tabQuery)
    overlayTab=OVERLAY_TABS.includes(tabQuery)?tabQuery:'umum';
  const streamerRoutes=['kontrol','profil','pengaturan','pengaturan-overlay','pendukung','admin'];
  // v188 Halaman utama lama dihapus: alamat utama (dan rute yang
  // tidak dikenal) langsung Masuk/Daftar; yang sudah masuk ke
  // Profil, sama seperti membuka Masuk saat sudah masuk.
  const ruteSah=['masuk','daftar','lupa-kata-sandi','streamer','profil',
    'pengaturan','pengaturan-overlay','overlay','overlay-contoh','kontrol',
    'kontrol-contoh','pendukung','pendukung-contoh','admin','admin-contoh'];
  if(!ruteSah.includes(route)&&!route.startsWith('gift/')&&!route.startsWith('redeem/'))
    route=store.account.loggedIn?'profil':'masuk';
  if(store.account.loggedIn && (route==='masuk' || route==='daftar' || route==='lupa-kata-sandi')) route='profil';
  else if(!store.account.loggedIn && streamerRoutes.includes(route)) route='masuk';
  else if(store.account.loggedIn && route==='admin' && !store.account.isAdmin) route='profil';
  // v131 Meninggalkan Overlay dengan isian belum disimpan harus
  // diperingatkan dulu, jangan hilang diam-diam.
  if(ruteTerakhir==='pengaturan-overlay'&&route!=='pengaturan-overlay'
      &&store.account.loggedIn
      &&(overlayDraftForms.size||formSedangMenyimpan.size)
      &&!izinkanKeluarDraft){
    // v212 Keluar dengan draft: konfirmasi mengambang seperti
    // konfirmasi lain, bukan dialog bawaan browser. Alamat
    // dikembalikan dulu; Ya keluar sekali jalan ke tujuan.
    const tujuan=location.hash;
    // v241 Back/Forward: jangan replaceState entri tujuan
    // (itu merusak tumpukan riwayat: Back kedua diam,
    // Forward tidak kembali). Kembali ke entri Overlay
    // dengan arah berlawanan dari tujuan; Batal tetap di
    // Overlay dan Back berikutnya bertanya lagi, Ya
    // berjalan lagi ke entri tujuan yang sama.
    const indeksTujuan=Number.isFinite(history.state?.cekringanIdx)
      ?history.state.cekringanIdx:null;
    const arahKembali=indeksTujuan!==null
      &&indeksRuteTerakhir!==null
      &&indeksTujuan<indeksRuteTerakhir?1:-1;
    const jangkar=document.querySelector(
      `[data-overlay-tab="${overlayTab}"]`);
    konfirmasiKeluarDraft(jangkar,()=>{ izinkanKeluarDraft=true;
      history.go(-arahKembali); });
    abaikanTukarTabSekali=true;
    history.go(arahKembali);
    return;
  }
  izinkanKeluarDraft=false;
  // v241 Tandai entri riwayat supaya arah Back/Forward
  // guard draft di atas bisa dibedakan.
  if(Number.isFinite(history.state?.cekringanIdx))
    indeksRiwayat=history.state.cekringanIdx;
  else{
    indeksRiwayat+=1;
    try{ history.replaceState(
      {...(history.state||{}),cekringanIdx:indeksRiwayat},''); }
    catch(e){}
  }
  indeksRuteTerakhir=indeksRiwayat;
  const halamanBerubah=ruteTerakhir!==route;
  // v143 Meninggalkan Overlay Umum menutup lagi link yang
  // sedang ditampilkan, tidak menunggu refresh penuh.
  if(ruteTerakhir==='pengaturan-overlay'&&route!=='pengaturan-overlay')
    sembunyikanSemuaLink();
  // v211 Alamat tab dinormalisasi tanpa entri baru: refresh
  // dan Back kembali ke tab yang sama.
  if(route==='pengaturan-overlay'
      &&location.hash!=='#/pengaturan-overlay?tab='+overlayTab)
    history.replaceState(history.state,'','#/pengaturan-overlay?tab='+overlayTab);
  ruteTerakhir=route;
  if(route!=='pengaturan-overlay'){
    // v240 Keluar yang sudah disetujui konfirmasi membuang
    // draft di memori; refresh juga membuangnya karena draft
    // tidak pernah ditulis ke penyimpanan sesi.
    overlayDraftForms.clear(); formSimpanAwal.clear();
    pemilikDraftOverlay=null; lepasHandlerSuaraPesan();
    // v248 Hasil simpan tertunda tidak dibawa keluar
    // Overlay: kembali lagi nanti tidak memunculkan
    // pemberitahuan basi.
    pemberitahuanSimpanTertunda.clear();
  }
  const drafOverlay=route==='pengaturan-overlay'?tangkapDrafOverlay():null;
  updateNav(store,route);
  const app=$('#app');
  // v267 Elemen jam Subathon dipertahankan antar-render
  // rute sama (gift masuk overlay / render Kontrol):
  // animasi Berdenyut/Berkedip tidak mulai ulang.
  const jamDipertahankan=!halamanBerubah
    ?[...document.querySelectorAll(
      '[data-subathon-timer],[data-subathon-test-timer],'
      +'[data-subathon-preview-timer]')]:[];
  const faseJamDipertahankan=new Map(
    jamDipertahankan.map(el=>[el,tangkapAnimasiJam(el)]));
  document.body.classList.toggle('overlay-mode', route.startsWith('overlay'));
  app.innerHTML = route==='masuk' ? pages.auth('masuk') : route==='daftar' ? pages.auth('daftar') : route==='lupa-kata-sandi' ? pages.auth('lupa') :
    route==='streamer' ? pages.streamer() : route==='profil' || route==='pengaturan' ? pages.profil() :
    route==='pengaturan-overlay' ? pages.overlaySettings() :
    route==='overlay' ? pages.overlay(false) : route==='overlay-contoh' ? pages.overlay(true) :
    route==='kontrol' ? pages.kontrol(false) : route==='kontrol-contoh' ? pages.kontrol(true) :
    route==='pendukung' ? pages.pendukung(false) : route==='pendukung-contoh' ? pages.pendukung(true) :
    route==='admin' || route==='admin-contoh' ? pages.admin(true) :
    route.startsWith('gift/') ? pages.giftLink(route.slice(5)) : route.startsWith('redeem/') ? pages.redeem(route.slice(7)) : pages.auth('masuk');
  for(const jamLama of jamDipertahankan){
    const attr=['data-subathon-timer',
      'data-subathon-test-timer',
      'data-subathon-preview-timer']
      .find(a=>jamLama.hasAttribute(a));
    const jamBaru=attr&&document.querySelector(`[${attr}]`);
    if(jamBaru&&jamBaru!==jamLama){
      if(jamLama.className!==jamBaru.className)
        jamLama.className=jamBaru.className;
      jamBaru.replaceWith(jamLama);
      perbaruiJamSubathon(jamLama,
        Number(jamBaru.dataset.seconds)||0,
        {gaya:jamBaru.dataset.clockStyle,
         totalDetik:Number(
           jamBaru.dataset.totalSeconds)||undefined});
      pulihkanAnimasiJam(jamLama,
        faseJamDipertahankan.get(jamLama));
    }
  }
  clearInterval(countdownTimer); countdownTimer=null;
  const cd=document.querySelector('.countdown');
  if(cd){ const tick=()=>{ const left=Math.max(0,Number(cd.dataset.expires)-Date.now());
      cd.textContent=String(Math.floor(left/60000)).padStart(2,'0')+':'+String(Math.floor(left%60000/1000)).padStart(2,'0');
      if(left<=0){ clearInterval(countdownTimer); setTimeout(render,50); } };
    tick(); countdownTimer=setInterval(tick,1000); }
  // v228 aria-current nav dipasang updateNav dari rute,
  // bukan href (href Overlay membawa ?tab=).
  const drafBerubah=pulihkanDrafOverlay(drafOverlay);
  bind();
  drafBerubah.forEach(el=>el.dispatchEvent(
    new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true})));
  // Draft halaman ini sesudah render ulang: kolom yang
  // tidak diubah mengikuti nilai tersimpan terbaru tab
  // lain, kolom draft tetap draft.
  if(route==='pengaturan-overlay'&&drafOverlay)
    sinkronMilestoneAntarTab(loadStore());
  if(route.startsWith('kontrol')){
    const storeKontrol=loadStore();
    tandaKontrolTerakhir=tandaTanganKontrol(storeKontrol);
    keadaanSubathonKontrolTerakhir={
      enabled:!!storeKontrol.subathon.enabled,
      running:!!storeKontrol.subathon.running,
      started:!!storeKontrol.subathon.started,
      periodId:storeKontrol.subathon.periodId||1,
      sisa:storeKontrol.subathon.remainingSeconds};
  }
  const kontrolPulih=pulihkanKeadaanKontrol(
    keadaanKontrol,store);
  const fokusPulih=halamanBerubah?false
    :pulihkanFokusRuteSama(keadaanFokus);
  if(!kontrolPulih&&!fokusPulih)
    app.focus({preventScroll:true});
  // Render pertama selesai: tampilkan halaman utuh sekaligus,
  // jangan kerangka setengah jadi saat refresh (lihat index.html).
  document.documentElement.classList.add('siap');
  if(!route.startsWith('overlay')) hentikanSuaraPesan();
  if(route.startsWith('overlay'))
    requestAnimationFrame(()=>aturTabrakanOverlay());
  requestAnimationFrame(()=>perbaruiPetunjukGeser());
  // v248 Kembali ke Overlay lewat render penuh (mis. dari
  // Profil) juga menampilkan hasil simpan tertunda yang
  // panelnya kini tampil; yang masih tersembunyi ditahan.
  if(route==='pengaturan-overlay')
    tampilkanPemberitahuanSimpanTertunda();
  if(route==='overlay'){ startOverlayHeartbeat(); pasangHandshakePlayer(); startOverlayPlayback(); startSongPlayback(); startSongNoticePlayback(); startOverlayTestPlayback(); startHeldSoundPlayback(); } else if(route==='overlay-contoh'){ stopOverlayHeartbeat(); pasangHandshakePlayer(); }
  else stopOverlayHeartbeat();
  if(route==='kontrol') startKontrolHeartbeat(); else stopKontrolHeartbeat();
  if(route==='pengaturan-overlay') jadwalkanStatusOverlayPengaturan();
  // Pindah halaman mulai dari atas; render ulang halaman yang sama
  // (sesi Supabase, simpan form, tab lain) tetap di posisi semula,
  // halaman jangan terkadang membawa ke atas.
  else if(halamanBerubah)
    window.scrollTo({top:0,left:0,behavior:'instant'});
  else if(!halamanBerubah)
    window.scrollTo({top:posisiGulir,left:0,behavior:'instant'});
  pasangCountdownTimer();
}
if(typeof document!=='undefined'){
  // v240 Refresh/tutup tab tanpa dialog bawaan browser.
  // Draft lama v218 dibersihkan; perubahan belum disimpan
  // hilang dan form kembali ke nilai tersimpan.
  hapusDrafOverlaySesiLama();
  addEventListener('beforeunload',()=>{
    hentikanSuaraPesan();
    stopOverlayHeartbeat(); stopKontrolHeartbeat();
  });
  addEventListener('hashchange',()=>{ renderDariHash=true; render(); });
  // v212 Klik tautan keluar Overlay saat draft ada dicegat
  // sebelum alamat berubah: kartu mengambang di tautannya.
  document.addEventListener('click',event=>{
    const tautan=event.target.closest?.('a[href^="#/"]');
    if(!tautan||(!overlayDraftForms.size
        &&!formSedangMenyimpan.size)) return;
    const ruteKini=(location.hash.replace('#/','')||'').split('?')[0];
    const tujuan=tautan.getAttribute('href');
    const ruteTujuan=tujuan.replace('#/','').split('?')[0];
    if(ruteKini!=='pengaturan-overlay'
        ||ruteTujuan==='pengaturan-overlay') return;
    event.preventDefault();
    konfirmasiKeluarDraft(tautan,()=>{ izinkanKeluarDraft=true;
      location.hash=tujuan.replace(/^#/,''); });
  },true);
  addEventListener('resize',()=>{aturTabrakanOverlay();perbaruiPetunjukGeser();});
  addEventListener('storage',e=>{
    if(e.key&&(e.key.startsWith(OVERLAY_HEARTBEAT_PREFIX)||e.key.startsWith(KONTROL_HEARTBEAT_PREFIX))){
      perbaruiStatusOverlayDiPengaturan(); return;
    }
    if(e.key!=='cekringan-ronde2') return;
    tutupKonfirmasiBasi();
    tutupPemberitahuanBasi();
    const route=(location.hash.replace('#/','')||'').split('?')[0];
    applyTheme(loadStore().account.theme);
    if(route.startsWith('overlay')){ updateNav(loadStore(),route); syncOverlay(); }
    else if(route==='pengaturan-overlay'
        &&!loadStore().account.loggedIn){
      // v252 Logout tab lain saat draft: jangan tertinggal
      // di panel dengan nav Masuk/Daftar dan konfirmasi
      // keluar yang Batalnya tetap di panel.
      overlayDraftForms.clear(); formSimpanAwal.clear();
      pemilikDraftOverlay=null;
      tutupKonfirmasiMengambang(false);
      tutupPemberitahuanMengambang();
      render();
    }
    else if(route==='pengaturan-overlay'){
      // v123 Perubahan tab lain tidak menggambar ulang halaman
      // pengaturan yang isianya belum disimpan; status Tes dan
      // Contoh gift besar tetap diperbarui di tempatnya.
      updateNav(loadStore(),route);
      // v241 Bahasa tab lain berubah saat ada draft: gambar
      // ulang penuh (draft dipulihkan render) supaya label
      // tidak campur bahasa; tema sudah diterapkan di atas.
      if(loadStore().account.language
          !==document.documentElement.lang) render();
      else if(draftOverlayAkunLain()) render();
      else if(overlayDraftForms.size){ const s=loadStore(); perbaruiStatusTesDiPengaturan(s); perbaruiTombolTesPengaturan(s); perbaruiRingkasanAntreanDiPengaturan(s); jadwalkanStatusTesPengaturan();
        // v221 Gift tab lain menaikkan terkumpul: panel
        // Milestone diperbarui di tempat, draft tidak disentuh.
        // v222 Judul/target/toggle/aksen tab lain juga ikut
        // untuk form yang tidak punya draft sendiri.
        sinkronMilestoneAntarTab(s); }
      else { render(); perbaruiStatusTesDiPengaturan(loadStore()); }
    }
    else if(route.startsWith('kontrol')){
      const store=loadStore();
      const tanda=tandaTanganKontrol(store);
      if(tanda===tandaKontrolTerakhir){
        // Hanya detik berjalan yang berubah: tambal timer dan
        // status di tempat, jangan gambar ulang Kontrol.
        document.querySelectorAll('[data-subathon-timer]')
          .forEach(el=>perbaruiJamSubathon(el,
            store.subathon.remainingSeconds,
            {gaya:store.subathon.clockStyle,
             totalDetik:totalWaktuSubathon(
               store.subathon)}));
        const main=giftDiputar(store), song=laguDiputar(store);
        document.querySelectorAll('[data-sisa-main]')
          .forEach(el=>{ if(main) el.textContent=
            formatSisa(sisaDetik(main,store.control.paused)); });
        document.querySelectorAll('[data-sisa-song]')
          .forEach(el=>{ if(song) el.textContent=
            formatSisa(sisaDetik(song,store.control.song.paused
              ||songPausedByVideo(store))); });
        return;
      }
      tandaKontrolTerakhir=tanda;
      // v268 Perubahan Subathon tab lain disebut inti,
      // tidak diam: dijeda/berjalan/mati/selesai.
      const sebelumSub=keadaanSubathonKontrolTerakhir;
      tickSubathon(store);
      const kiniSub={enabled:!!store.subathon.enabled,
        running:!!store.subathon.running,
        started:!!store.subathon.started,
        periodId:store.subathon.periodId||1,
        sisa:store.subathon.remainingSeconds};
      render();
      const keadaanSebelumSub=sebelumSub
        ?keadaanSubathon({enabled:sebelumSub.enabled,
          running:sebelumSub.running,
          started:sebelumSub.started,
          remainingSeconds:sebelumSub.sisa}):null;
      const keadaanKiniSub=keadaanSubathon(
        store.subathon);
      if(sebelumSub&&(keadaanSebelumSub!==keadaanKiniSub
          ||sebelumSub.periodId!==kiniSub.periodId)){
        const enSub=store.account.language==='en';
        const teksSub=!kiniSub.enabled?(enSub
            ?'Subathon turned off in another tab.'
            :'Subathon mati di tab lain.')
          :sebelumSub.periodId!==kiniSub.periodId?(enSub
            ?'Subathon reset in another tab.'
            :'Subathon direset di tab lain.')
          :!sebelumSub.enabled&&kiniSub.enabled?(enSub
            ?`Subathon turned on in another tab; ${teksKeadaanSubathon(store.subathon,'en').toLowerCase()}.`
            :`Subathon aktif di tab lain; ${teksKeadaanSubathon(store.subathon,'id').toLowerCase()}.`)
          :keadaanKiniSub==='selesai'?(enSub
            ?'Subathon finished.'
            :'Subathon selesai.')
          :keadaanKiniSub==='berjalan'?(enSub
            ?'Subathon running in another tab.'
            :'Subathon berjalan di tab lain.')
          :keadaanKiniSub==='belum-mulai'?(enSub
            ?'Subathon not started yet in another tab.'
            :'Subathon belum mulai di tab lain.')
          :(enSub?'Subathon paused in another tab.'
            :'Subathon dijeda di tab lain.');
        tampilkanPemberitahuanMengambang(teksSub,'',5000,
          document.querySelector(
            '[data-kontrol-tab][aria-selected="true"]')
          ||document.querySelector('[data-kontrol-tab]'));
      }
    }
    else render();
  });
  render(); initSupabaseAuth();
}
if(typeof module!=='undefined') module.exports={createGiftLink,verifyProof,parseProofText,redeemCode,proofExample,toDynamicQris,staticQrisContoh,qrisAmount,parseTlv,enqueueGift,currentGift,claimCurrent,finishCurrent,approveHeld,reportHeld,applyControl,textDisplayMs,sisaTampilPesanMs,normalkanDurasiPesan,durasiPesanGift,normalkanDurasiMaksMedia,teksDurasiMaksMediaDetik,normalkanDurasiMediaSnapshot,normalkanVideoSettingsSnapshot,normalkanSnapshotVideoGift,durasiMediaGift,durasiAntreanItem,signOutSupabase,ttsEligible,parseMediaLink,heldGifts,mainQueue,songQueue,currentSong,claimSong,nextSongs,finishSong,applySongControl,songPausedByVideo,songTitle,songTitleArtist,songArtist,startOverlayTest,cancelOverlayTest,overlayTestStep,overlayTestHtml,OVERLAY_TEST_STEPS,milestoneProgress,persenMilestone,formatClock,formatDurasiMenitDetik,formatDurasiPanjang,subathonAddedSeconds,addSubathonGift,tickSubathon,applySubathonControl,ensureState,DEFAULTS,startTrial,subscriptionStatus,createSubscriptionInvoice,verifySubscriptionProof,seedAdminStreamers,setPromo,revokePromo,findBannedWord,findBannedInWords,linkManualAman,nominalKata,teksUntukSuara,teksBacaanPesan,potonganBacaanPesan,potongBacaanTts,infoSuaraPesan,nadaSuaraPesan,normalkanPilihanSuara,nilaiPilihanSuara,cocokPilihanSuara,namaPilihanSuara,pecahTeksSuara,speakText,normalkanJenisSuara,jenisSuaraDariNama,isiPilihanSuaraPesan,sesuaikanJenisDanBahasaSuara,perkiraanTtsMs,validateGiftRequest,validateGiftRequestSemua,pesanMengandungLink,alasanLinkDiPesan,namaBisaDibacakan,adaEmoji,validateNamaWajib,validateProfileSettings,validateWalletSettings,validateMilestoneSettings,hitungHurufKolom,hasilSisipBatasHuruf,hasilSisipBatasAngka,kolomLewatBatas,parseNominalBebas,parseNominalKetat,supporterHistory,recordProof,normalizeWord,hashLocal,loginLocal,logoutLocal,navItems,navTerpilihDariRute,saveStore,REGISTRATION_OPEN,validateRegistration,registrationRules,checkSlugAvailable,normalizeTheme,applyTheme,DAY,SUB_PRICE,SUPABASE_URL,slugFromUser,applyStreamerRows,ensureStreamerProfile,resetPasswordSupabase,sliderHtml,messageFieldHtml,catalogHtml,teksRingkasanGift,validateTextSettings,cleanBannedWords,imporKataTambahan,kataTambahanSahSebagian,DEFAULT_BANNED,validateGiftQueueSettings,validateAppearanceSettings,startHeldExample,cancelHeldExample,heldExampleAktif,mulaiHeldExample,heldHtml,giftBelumDisetujui,validateSubathonManual,validateSubathonSettings,normalkanGayaJamSubathon,kelasGayaJamSubathon,labelGayaJamSubathon,totalWaktuSubathon,persenBarSubathon,totalTesSubathon,isiJamSubathonHtml,jamSubathonHtml,perbaruiJamSubathon,snapshotSubathonGift,normalkanSnapshotSubathon,teksSubathonReset,kesalahanSubathon,normalkanDraftSubathon,subathonPreviewHtml,nilaiSubathonUntukSimpan,teksKeadaanSubathon,sisaTesSubathon,teksKeadaanTimerTesSubathon,sisaSesudahSimpanSubathon,potretTimerSubathon,subathonTersimpanSudahBawaan,teksLaguLagiAntrean,tangkapAnimasiJam,pulihkanAnimasiJam,sisaDetik,formatSisa,kemajuanLagu,laguDiputar,laguTerakhir,giftDiputar,videoTerakhir,terakhirKontrol,mediaEmbedHtml,songAudioHtml,milestoneHtml,subathonHtml,songCardHtml,songNoticeHtml,applyGiftEffects,durasiMedia,queueSongNotice,majukanSongNotice,perbaruiJedaLagu,validateSongSettings,hintMaksimalLagu,songPreviewHtml,milestonePreviewHtml,normalkanDraftMilestone,nilaiMilestoneUntukSimpan,normalkanDraftTesLain,draftTesLainDariForm,gabungKolomPesanVideo,kelasTampilan,kelasAksenEkstrem,sinkronMilestoneAntarTab,validateVideoSettings,snapshotVideoGift,posisiMediaDetik,volumeMediaGift,teksLinkUntukKataTerlarang,antreanTujuan,infoAntrean,formatPerkiraanTunggu,cekBatasAntrean,OVERLAY_TEST_WAIT_MS,HELD_EXAMPLE_WAIT_MS,saveStreamerToSupabase,alasanGagalSimpan,teksStatusTesOverlay,teksStatusContohBesar,overlayTerhubungDariDetak,detakOverlayTersimpan,teksStatusOverlay,OVERLAY_CONNECTED_MS,overlaySibuk,heldGiftsAsli,giftContohSeed,kunciSuaraGiftBesar,peringatanBatasRendah,peringatanBatasTinggi,peringatanAntreanLonggar,ringkasanAntreanTeks,posisiMendatarAlert,kelasSampingAlert,labelContohAlert,perbaruiStatusTesKedaluwarsa,linkBoxHtml,aturLinkTersembunyi,LINK_TAMPIL_MS,jadwalkanLinkTertutup,sembunyikanSemuaLink,normalkanDraftTampilan,draftTampilanDariForm,normalkanDraftPesan,draftPesanDariForm,contohPesanTes,durasiLangkahTes,totalDurasiTes,snapshotSuaraGift,pengaturanSuaraGift,ttsSebelumVideoGift,hentikanSuaraPesan,jedaSuaraPesan,lanjutSuaraPesan,namaSuaraBersih,batasAntreanSettings,giftTerakhirTeks,jamakEn,waktuLaluTeks,teksStatusKontrol,resetMilestone,keadaanMilestoneGiftDitahan,giftDitahanAkanTerhitung,teksGiftDitahanReset,teksKeadaanGiftDitahan,teksKeadaanMilestonePanel,skipWaitingSong,mediaPlatformLabel,kontrolManualLinkHtml,overlayManualLinkHtml,linkKhususAktif,tandaWajib,tandaOpsional,normalkanSongListMax,laguMenungguBerikutnya,nominalTesLagu,pages};
