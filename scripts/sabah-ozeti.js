// Ajanda kayıtlarından sabah e-postasının konusunu ve metnini üretir.
// Kullanım: AJANDA_URL=<bağlantı> node scripts/sabah-ozeti.js <kayıtlar.jsonl> [YYYY-AA-GG]
const fs=require('fs');const txt=fs.readFileSync(process.argv[2],'utf8');let docs=[];
const take=x=>{if(Array.isArray(x))x.forEach(take);else if(x&&Array.isArray(x.docs))x.docs.forEach(take);else if(x&&x.id&&x.data)docs.push({...x.data,id:x.id})};
try{take(JSON.parse(txt))}catch{for(const l of txt.split('\n')){try{take(JSON.parse(l))}catch{}}}
const today=process.argv[3]||new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul'}).format(new Date());
const D=s=>new Date(s+'T12:00:00Z'),add=(s,n)=>new Date(+D(s)+n*864e5).toISOString().slice(0,10),gap=d=>Math.round((D(d)-D(today))/864e5);
const f=(d,o={day:'numeric',month:'long'})=>D(d).toLocaleDateString('tr-TR',{...o,timeZone:'UTC'}),one=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,150);
const K={pay:'Ödeme',col:'Tahsilat',offer:'Teklif',order:'Sipariş',tender:'İhale',site:'Şantiye raporu',job:'İş programı',bday:'Doğum günü',task:'Görev',meeting:'Toplantı',event:'Etkinlik'};
const shut=['onay','red','teslim','iptal','kazan','kayip','yok'],tick=['pay','col','task','site','bday'];
const done=(t,d)=>t.kind==='job'?Number(t.pct)>=100:tick.includes(t.kind)?!!(t.done||{})[t.rep?d:'x']:shut.includes(t.status);
function occ(t,d){if(d<t.date||(t.skip||{})[d])return false;if(t.kind==='job')return d===t.date||d===t.until;
 if(!t.rep)return d===t.date||(t.kind!=='task'&&!!t.until&&d<=t.until);if(t.until&&d>t.until)return false;
 const a=D(t.date),b=D(d),w=b.getUTCDay(),last=new Date(Date.UTC(b.getUTCFullYear(),b.getUTCMonth()+1,0)).getUTCDate(),same=b.getUTCDate()===Math.min(a.getUTCDate(),last);
 return t.rep==='day'||t.rep==='work'&&w%6!==0||t.rep==='six'&&w!==0||t.rep==='week'&&a.getUTCDay()===w||t.rep==='month'&&same||t.rep==='year'&&same&&a.getUTCMonth()===b.getUTCMonth()}
function dues(t){const o=[],warn=Number(t.warn)||0;
 if(t.kind==='job')return done(t)?[]:[!Number(t.pct)&&t.until>=today?t.date:t.until];if(!t.rep)return done(t,t.date)?[]:[t.date];
 if(t.kind==='task'){for(let i=0;i<370;i++){const d=add(today,-i);if(d<t.date)break;if(occ(t,d)){if(!done(t,d))o.push(d);break}}}
 else for(let i=t.kind==='bday'?-3:t.kind==='site'?-30:-370;i<=0;i++){const d=add(today,i);if(occ(t,d)&&!done(t,d))o.push(d)}
 for(let i=1;i<=warn;i++){const d=add(today,i);if(occ(t,d)&&!done(t,d)){o.push(d);break}}return o}
const money=t=>Number(t.amount)?Number(t.amount).toLocaleString('tr-TR',{maximumFractionDigits:2})+' '+(t.cur==='TRY'||!t.cur?'TL':t.cur):'';
const line=(t,d)=>'- '+[d===today?t.start:f(d),K[t.kind]+': '+one(t.title),one(t.firm),money(t),one(t.proj),t.kind==='job'?'%'+(Number(t.pct)||0):'',t.kind==='bday'&&!t.ny&&+d.slice(0,4)>+t.date.slice(0,4)?(+d.slice(0,4)-t.date.slice(0,4))+' yaş':'',one(t.who),gap(d)<0?-gap(d)+' gün geçti':gap(d)>0?gap(d)+' gün kaldı':''].filter(Boolean).join(', ');
const now=[],late=[],soon=[];
for(const t of docs){if(!K[t.kind]||!t.title||!/^\d{4}-\d\d-\d\d$/.test(t.date||''))continue;
 if(occ(t,today)&&!done(t,today))now.push([t,today]);if(t.kind==='meeting'||t.kind==='event')continue;
 for(const d of dues(t))if(d<today)late.push([t,d]);else if(d>today&&d<=add(today,Number(t.warn)||0))soon.push([t,d])}
now.sort((a,b)=>(a[0].start||'').localeCompare(b[0].start||''));late.sort((a,b)=>a[1].localeCompare(b[1]));soon.sort((a,b)=>a[1].localeCompare(b[1]));
const sec=(n,a)=>a.length?`${n} (${a.length})\n${a.slice(0,25).map(x=>line(...x)).join('\n')}${a.length>25?`\n- ve ${a.length-25} kayıt daha`:''}\n\n`:'';
console.log('KONU: Ajanda, '+f(today,{day:'numeric',month:'long',weekday:'long'})+(late.length?` (${late.length} geciken)`:''));
console.log('---');
console.log((sec('BUGÜN',now)+sec('GECİKEN VE TAMAMLANMAYAN',late)+sec('YAKLAŞAN',soon)||'Bugün için kayıt, geciken iş veya yaklaşan gün yok.\n\n')+(process.env.AJANDA_URL?'Ajandayı aç: '+process.env.AJANDA_URL:''));
