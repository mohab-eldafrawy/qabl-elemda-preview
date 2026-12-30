/* «قبل الإمضا» — حاسبة القسط جوه صفحة المشروع
   بتشتغل من بيانات DEVELOPERS نفسها في developer.html (مفيش أرقام مكتوبة هنا غير خطة أليكس ويست المعلنة في صفحته).
   بتتنادي من developer.html بعد ما الصفحة تترسم: qkCalc.mount(index, DEVELOPERS[index]) */
(function(){
var WA='https://wa.me/201035296292?text=';
var EN=false;
try{EN=(localStorage.getItem('qk_lang')==='en');}catch(e){}
function T(ar,en){return EN?en:ar;}
function fmt(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function cur(n){return fmt(n)+' '+T('ج','EGP');}

var CSS=[
'.qkcalc{background:var(--card);border:1.5px solid var(--navy);border-radius:18px;padding:14px;margin:0 0 16px;box-shadow:0 6px 18px rgba(31,59,99,.08)}',
'.qkcalc .qh{font-family:"Lalezar",cursive;font-size:22px;line-height:1.45;color:var(--navy)}',
'.qkcalc .qh b{color:var(--orange);font-weight:400}',
'.qkcalc .qs{font-size:12.5px;color:var(--mut);margin-top:2px;line-height:1.6}',
'.qkcalc .ql{font-size:12.5px;font-weight:800;color:var(--navy);margin:14px 0 6px;display:flex;justify-content:space-between;align-items:baseline}',
'.qkcalc .ql span{font-weight:600;color:var(--mut);font-size:11.5px}',
'.qkcalc .qch{display:flex;gap:7px;flex-wrap:wrap}',
'.qkcalc .qc{border:1.5px solid var(--navy);background:#fff;color:var(--navy);border-radius:20px;padding:7px 13px;font:700 13px Changa,sans-serif;line-height:1.4;cursor:pointer}',
'.qkcalc .qc.on{background:var(--navy);color:#fff}',
'.qkcalc .qbig{margin-top:14px;background:linear-gradient(160deg,#1f3b63,#2c5083);border-radius:14px;padding:14px;color:#fff;text-align:center}',
'.qkcalc .qbig .k{font-size:12.5px;opacity:.9}',
'.qkcalc .qbig .v{font-family:"Lalezar",cursive;font-size:34px;line-height:1.25;color:#ffb27a;margin-top:2px}',
'.qkcalc .qbig .v small{font-family:Changa,sans-serif;font-size:13px;color:#fff;font-weight:700;opacity:.9}',
'.qkcalc .qrows{margin-top:8px}',
'.qkcalc .qrow{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;padding:7px 0;border-bottom:1px dashed var(--line)}',
'.qkcalc .qrow:last-child{border:0}',
'.qkcalc .qrow b{font-weight:800}',
'.qkcalc .qrow span{color:var(--mut);font-weight:600}',
'.qkcalc .qwa{display:block;text-align:center;margin-top:12px;background:#1fae5a;color:#fff;border-radius:12px;padding:13px;font:800 15.5px Changa,sans-serif;text-decoration:none}',
'.qkcalc .qlead{margin-top:12px;border-top:1px solid var(--line);padding-top:10px}',
'.qkcalc .qlead .g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
'.qkcalc .qlead input{width:100%;border:1.5px solid var(--line);border-radius:11px;padding:10px 12px;font:600 14px Changa,sans-serif;color:var(--navy);background:#fff;text-align:right;outline:0}',
'html.en .qkcalc .qlead input{text-align:left}',
'.qkcalc .qnote{font-size:11.5px;color:var(--mut);line-height:1.7;margin-top:10px}',
'.qkcalc .qslider{width:100%;margin:6px 0 0;accent-color:#1f3b63}',
'@media(min-width:900px){.qkcalc{margin:0 0 20px;padding:18px}.qkcalc .qbig .v{font-size:40px}.qkcalc .qlead .g2{grid-template-columns:1fr 1fr 1fr}}'
].join('');

function injectCSS(){
  if(document.getElementById('qkCalcCSS'))return;
  var s=document.createElement('style');s.id='qkCalcCSS';s.textContent=CSS;
  document.head.appendChild(s);
}

/* خطة أليكس ويست المعلنة على صفحتها: 5%+5% / 5 سنين · 10% / 6 سنين · 15% / 7 سنين · 20% / 8 سنين */
function calcCfg(i,d){
  var c=d.calc;if(c)return c;
  var nm=(d.name||'');
  if(nm.indexOf('أليكس ويست')>-1)return {plans:[{y:5,dp:10},{y:6,dp:10},{y:7,dp:15},{y:8,dp:20}],
    units:[{label:'153–155 م²',area:'',price:9000000},{label:'178 م²',area:'',price:10450000}]};
  if(d.perMeter)return {area:{min:83,max:230,step:1,perMeter:d.perMeter,def:100}};
  return {terms:[{}]};
}

function mount(i,d){
  var el=document.getElementById('qkCalc');if(!el)return;
  injectCSS();
  var c=calcCfg(i,d);
  var name=(d.name||'').replace(/\u2066|\u2069/g,'');
  var baseDown=(d.down==null?10:d.down);

  /* ---- الوحدات ---- */
  var units=[];
  if(c.units){units=c.units.slice();}
  else if(d.units&&d.units.length){
    units=d.units.filter(function(u){return u.calc!==false;}).map(function(u){
      var lb=u.type?u.type+(u.area?' · '+u.area:''):u.label;
      return {label:lb,price:u.price};
    });
  }

  /* ---- المدد ---- */
  var terms=[];
  if(c.plans){terms=c.plans.map(function(p){return {y:p.y,dp:p.dp};});}
  else if(c.terms){terms=c.terms.map(function(t){return {y:(t.y||t.years||d.years||10),dp:(t.dp||t.down||baseDown)};});}
  else{terms=[{y:d.years||10,dp:baseDown}];}

  var st={u:0,t:0,area:(c.area?c.area.def:0)};
  var inputs={name:'',phone:''};

  function priceNow(){
    if(c.area){return st.area*c.area.perMeter;}
    return units[st.u]?units[st.u].price:0;
  }
  function labelNow(){
    if(c.area){return st.area+' '+T('م²','m²')+' · '+fmt(c.area.perMeter)+' '+T('ج/م²','EGP/m²');}
    return units[st.u]?units[st.u].label:'';
  }
  function calcNow(){
    var price=priceNow(),t=terms[st.t]||terms[0],dp=t.dp,dn=price*dp/100,rest=price-dn,months=t.y*12;
    return {price:price,dp:dp,dn:dn,months:months,years:t.y,monthly:rest/months};
  }

  function msg(){
    var r=calcNow(),L=[];
    L.push(T('عايز أعرف تفاصيل وحدة في ','Hello, I want details about a unit in ')+name);
    L.push(T('الوحدة: ','Unit: ')+labelNow());
    L.push(T('سعر الوحدة: ','Unit price: ')+cur(r.price));
    L.push(T('المقدم (','Down payment (')+r.dp+'%): '+cur(r.dn));
    L.push(T('القسط الشهري: ','Monthly installment: ')+cur(r.monthly)+' × '+r.months+T(' قسط',' installments'));
    L.push(T('المدة: ','Term: ')+r.years+T(' سنين',' years'));
    if(inputs.name)L.push(T('الاسم: ','Name: ')+inputs.name);
    if(inputs.phone)L.push(T('موبايل: ','Mobile: ')+inputs.phone);
    L.push(T('من صفحة ','From the ')+name+T(' على قبل الإمضا',' page on Qabl El Emda'));
    return L.join('\n');
  }

  function head(){
    return '<div class="qh">'+T('احسب قسطك ','Work out your installment ')+'<b>'+T('بنفسك','yourself')+'</b></div>'+
      '<div class="qs">'+T('بأرقام '+name+' نفسها — اختار الوحدة والمدة، والمقدم والقسط بيتحسبوا على طول.','Using '+name+"'s own figures — pick a unit and a term, and the down payment and the monthly installment update instantly.")+'</div>';
  }
  function unitChips(){
    if(c.area){
      return '<div class="ql">'+T('المساحة','Area')+'<span>'+st.area+' '+T('م²','m²')+'</span></div>'+
        '<input class="qslider" type="range" min="'+c.area.min+'" max="'+c.area.max+'" step="'+(c.area.step||1)+'" value="'+st.area+'" data-act="area">'+
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--mut);font-weight:700"><span>'+c.area.min+' '+T('م²','m²')+'</span><span>'+c.area.max+' '+T('م²','m²')+'</span></div>';
    }
    var h='<div class="ql">'+T('الوحدة','Unit')+'<span>'+T('إجمالي سعر الوحدة','Total unit price')+'</span></div><div class="qch">';
    units.forEach(function(u,k){
      h+='<button type="button" class="qc'+(k===st.u?' on':'')+'" data-act="u" data-k="'+k+'">'+u.label+'</button>';
    });
    return h+'</div>';
  }
  function termChips(){
    var h='<div class="ql">'+T('مدة التقسيط','Installment term')+'<span>'+(terms.length>1?T('كل الأنظمة المتاحة','All available plans'):T('نظام المشروع','Project plan'))+'</span></div><div class="qch">';
    terms.forEach(function(t,k){
      var lb=t.y+' '+T('سنين','yrs')+(t.dp!==baseDown||c.plans?' · '+t.dp+'%':'');
      h+='<button type="button" class="qc'+(k===st.t?' on':'')+'" data-act="t" data-k="'+k+'">'+lb+'</button>';
    });
    return h+'</div>';
  }
  function result(){
    var r=calcNow();
    return '<div class="qbig"><div class="k">'+T('القسط الشهري','Monthly installment')+'</div>'+
      '<div class="v">'+fmt(r.monthly)+' <small>'+T('ج / شهر','EGP / month')+'</small></div></div>'+
      '<div class="qrows">'+
      '<div class="qrow"><span>'+T('سعر الوحدة','Unit price')+'</span><b>'+cur(r.price)+'</b></div>'+
      '<div class="qrow"><span>'+T('المقدم','Down payment')+' ('+r.dp+'%)</span><b>'+cur(r.dn)+'</b></div>'+
      '<div class="qrow"><span>'+T('عدد الأقساط','Installments')+'</span><b>'+r.months+' '+T('قسط','installments')+' · '+r.years+' '+T('سنين','yrs')+'</b></div>'+
      '</div>';
  }
  function lead(){
    return '<div class="qlead"><div class="ql">'+T('اسمك ورقمك (اختياري)','Your name and number (optional)')+'<span>'+T('بيتبعتوا مع نفس الرسالة','sent in the same message')+'</span></div>'+
      '<div class="g2"><input type="text" data-act="name" placeholder="'+T('الاسم','Name')+'" value="'+inputs.name.replace(/"/g,'&quot;')+'">'+
      '<input type="tel" inputmode="tel" data-act="phone" placeholder="'+T('01xxxxxxxxx','01xxxxxxxxx')+'" value="'+inputs.phone.replace(/"/g,'&quot;')+'">'+
      '</div></div>';
  }
  function note(){
    var n=(d.note||'');
    return '<div class="qnote">'+
      (n?'<div>'+T('نظام المشروع: ','Project plan: ')+n+'</div>':'')+
      '<div>'+T('الحسبة على أقساط شهرية متساوية وبدون فوائد، وبتتأكد نهائيًا مع المطوّر.','Calculated as equal monthly installments with no interest; the final figures are confirmed with the developer.')+'</div>'+
      '</div>';
  }

  function render(){
    el.innerHTML='<div class="qkcalc">'+head()+unitChips()+termChips()+result()+
      '<a class="qwa" data-act="wa" href="'+WA+encodeURIComponent(msg())+'">'+T('ابعت الحسبة على واتساب','Send the calculation on WhatsApp')+'</a>'+
      lead()+note()+'</div>';
    var wa=el.querySelector('[data-act="wa"]');
    if(wa)wa.href=WA+encodeURIComponent(msg());
  }
  el.addEventListener('click',function(e){
    var b=e.target.closest('[data-act]');if(!b)return;
    var act=b.getAttribute('data-act');
    if(act==='u'){st.u=+b.getAttribute('data-k');render();}
    else if(act==='t'){st.t=+b.getAttribute('data-k');render();}
  });
  el.addEventListener('input',function(e){
    var t=e.target,act=t.getAttribute&&t.getAttribute('data-act');if(!act)return;
    if(act==='area'){st.area=+t.value;
      var lab=el.querySelector('.ql span');if(lab)lab.textContent=st.area+' '+T('م²','m²');
      var r=calcNow();
      var big=el.querySelector('.qbig .v');if(big)big.innerHTML=fmt(r.monthly)+' <small>'+T('ج / شهر','EGP / month')+'</small>';
      var rows=el.querySelectorAll('.qrow b');
      if(rows.length===3){rows[0].textContent=cur(r.price);rows[1].textContent=cur(r.dn);rows[2].textContent=r.months+' '+T('قسط','installments')+' · '+r.years+' '+T(' سنين','yrs');}
      var wa=el.querySelector('[data-act="wa"]');if(wa)wa.href=WA+encodeURIComponent(msg());
    }else if(act==='name'||act==='phone'){inputs[act]=t.value;
      var wa2=el.querySelector('[data-act="wa"]');if(wa2)wa2.href=WA+encodeURIComponent(msg());
    }
  });
  render();
}
window.qkCalc={mount:mount};
})();
