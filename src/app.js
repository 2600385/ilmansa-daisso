(function(){
"use strict";

/* =====================================================================
   연결 설정: Supabase의 Project URL과 Publishable key를 넣으세요.
   비워두면 저장되지 않는 미리보기 모드로 돌아갑니다.
   ===================================================================== */
var SUPABASE_URL = 'https://ahyeaqwdwawnxfssokuv.supabase.co';
var SUPABASE_KEY = 'sb_publishable_OUtfwHh2ROmroJP-YrBh0Q_JZZFfQtg';

var LIVE = !!(SUPABASE_URL && SUPABASE_KEY && window.supabase);
var EMAIL_DOMAIN = '@daisso.internal';

/* ---------- 고정 분류 ---------- */
var PLACES=[{id:'new',label:'신규처 제안',c:'#C77D9B'},{id:'keep',label:'거래처 관리',c:'#4C9F86'},{id:'ref',label:'업무참고',c:'#8D72C9'}];
var KINDS=[{id:'tool',label:'툴',c:'#5C7FC4'},{id:'brochure',label:'브로셔',c:'#E0A15E'},{id:'rp',label:'표준RP',c:'#C77D9B'},{id:'site',label:'참고 사이트',c:'#4FA3B8'},{id:'notice',label:'가이드·서식',c:'#6BA37E'}];
var SRCS=[{id:'official',l:'사내 배포',i:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 21V5l8-3 8 3v16"/><path d="M9 21v-4h6v4M9 9h.01M15 9h.01M9 13h.01M15 13h.01"/></svg>'},{id:'agency',l:'기관 발행',i:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 21h18M4 10h16M12 3l9 5H3z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/></svg>'},{id:'own',l:'개인 제작',i:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>'}];
/* 검색: ① 띄어쓰기·기호 무시 ② 두 글자씩 쪼개 대부분 겹치면 ③ 이름에 글자가 순서대로 다 있으면(줄임말) — 점수 높은 순 */
function nrm(x){return String(x||'').toLowerCase().replace(/[\s·_\-\*\(\)\[\]\.,&+x]/g,'');}
var SCACHE={};
function srchScore(t,q){
  var key=t.id+'|'+q;if(SCACHE[key]!=null)return SCACHE[key];
  var nq=nrm(q),nn=nrm(t.name),all=nrm(t.name+' '+t.desc+' '+t.by+' '+((srcOf(t)||{}).l||'')+' '+(KLBL[t.kind]||'')),sc=0;
  if(!nq)sc=1;
  else if(nn.indexOf(nq)>=0)sc=120;
  else if(all.indexOf(nq)>=0)sc=100;
  else{
    if(nq.length>=3){var bg=[],hit=0;for(var i=0;i<nq.length-1;i++)bg.push(nq.substr(i,2));bg.forEach(function(b){if(all.indexOf(b)>=0)hit++;});var r=hit/bg.length;if(r>=0.6)sc=40+Math.round(r*40);}
    if(!sc&&nq.length>=3){var j=0;for(var k=0;k<nn.length&&j<nq.length;k++)if(nn[k]===nq[j])j++;if(j===nq.length)sc=35;}
  }
  return SCACHE[key]=sc;
}
function srcOf(t){return SRCS.filter(function(x){return x.id===t.src;})[0];}
function srcTag(t,iconOnly){var x=srcOf(t);return x?'<span class="src" title="'+x.l+'">'+x.i+(iconOnly?'':x.l)+'</span>':'';}
var KLBL={};KINDS.forEach(function(k){KLBL[k.id]=k.label;});
var NEEDS=[{id:'all',label:'전체',c:'#8C99B3'}].concat(KINDS).concat([{id:'contact',label:'문의처',c:'#8D72C9',phone:true},{id:'mine',label:'내 자료',c:'#8E7CF0',mine:true}]);
/* MR은 사번만으로 로그인: 내부 비밀번호를 사번에서 만들어 씀. 관리자는 따로 비밀번호를 둠 */
/* 사무소 로그인: 사무소명(예: 경인1)을 내부 계정 코드로 바꿔 로그인. 사무소 계정은 즐겨찾기 저장 안 함 */
var OFFICE_IDS={"남부1":"ofc01","남부2":"ofc02","남부3":"ofc03","동부1":"ofc04","동부2":"ofc05","북부1":"ofc06","북부2":"ofc07","북부3":"ofc08","서부1":"ofc09","서부2":"ofc10","중부":"ofc11","강원":"ofc12","경기1":"ofc13","경기2":"ofc14","경기3":"ofc15","경인1":"ofc16","경인2":"ofc17","경인3":"ofc18","경인4":"ofc19","경남1":"ofc20","경남2":"ofc21","대구1":"ofc22","대구2":"ofc23","대구3":"ofc24","부산1":"ofc25","부산2":"ofc26","부산3":"ofc27","울산":"ofc28","광주1":"ofc29","광주2":"ofc30","대전1":"ofc31","대전2":"ofc32","전주1":"ofc33","전주2":"ofc34","청주1":"ofc35","청주2":"ofc36","폴라리스1":"ofc37","폴라리스2":"ofc38"};
function isOfficeAcct(){return !!(S.me&&/^ofc\d+$/.test(S.me.emp_no||''));}
function mailId(v){return String(v||'').trim().split('@')[0].toLowerCase().replace(/[^a-z0-9]/g,'');} /* 회사 이메일 아이디 → 로그인 아이디 (밑줄·점은 빼고 씀: ny_jo → nyjo) */
function normEmp(v){v=String(v||'').trim();if(/@/.test(v))return mailId(v);var ov=v.replace(/\s|사무소/g,'');if(OFFICE_IDS[ov])return OFFICE_IDS[ov];var d=v.replace(/\D/g,'');return (d.length>7&&d===v.replace(/[\s-]/g,''))?d.slice(-7):v;}
function meTitle(){var m=S.me||{},n=String(m.name||'').trim();if(!n)return '';if(/(팀장|소장|CM)$/.test(n))return n+' ';return n+(m.division==='신사업전략'?' CM ':' ');} /* 신사업전략 → OOO CM님, 팀장·소장은 이름에 붙여 등록 */
function mrPw(emp){return 'daisso-'+String(emp||'').trim().toLowerCase();}
var KIND={tool:'웹툴',site:'URL',brochure:'브로셔',notice:'공문',edu:'교육자료'};
/* 자료 형태는 따로 고르지 않고 정해짐: 파일이면 PDF·이미지, 주소면 웹툴(tool)·URL(그 밖) */
var FMT={web:'웹툴',url:'URL',pdf:'PDF',img:'이미지'};
function isHtml(f){return /\.html?$/i.test(f||'');}
function fmt(t){if(t.file)return /\.pdf$/i.test(t.file)?'pdf':isHtml(t.file)?'web':'img';return t.kind==='tool'||t.kind==='brochure'?'web':'url';}
var STAGES=[{id:'s1',label:'초기 제안',no:'1단계'},{id:'s2',label:'기초 셋팅',no:'2단계'},{id:'s3',label:'일만사 시작·청구',no:'3단계'}];
var REQ_STATUS=['접수','만드는 중','올림'];

/* =====================================================================
   데이터 창구: 운영(Supabase) / 미리보기(메모리) 두 가지가 같은 모양
   ===================================================================== */
/* 교육자료는 DB의 종류 목록을 바꾸지 않으려고 kind='notice' + places에 '_edu'로 저장합니다 */
var EDU_TAG='_edu';
function toTool(r){var pl=r.places||[],edu=pl.indexOf(EDU_TAG)>=0,tg=pl.filter(function(x){return x!==EDU_TAG;});if(edu&&tg.indexOf('ref')<0)tg.push('ref');return {owner:r.owner_id||null,id:r.id,name:r.name,kind:edu?'notice':r.kind,tags:tg,month:!!r.is_month,doctor:!!r.for_doctor,pc:!!r.pc_only,url:r.url||'',file:r.file_path||'',desc:r.description||'',pub:r.doctor_desc||'',src:r.source||'',by:r.made_by||'',sort:r.sort||0,active:r.active!==false};}
function fromTool(t){var o=fromTool0(t);if(S.hasPc)o.pc_only=!!t.pc;if(t.owner)o.owner_id=t.owner;return o;}
function fromTool0(t){var edu=t.kind==='edu';return {name:t.name,kind:edu?'notice':t.kind,places:edu?t.tags.concat([EDU_TAG]):t.tags,is_month:t.month,for_doctor:t.doctor,url:t.url||null,file_path:t.file||null,description:t.desc,doctor_desc:t.pub,source:t.src||null,made_by:t.by,sort:t.sort||0,active:t.active!==false,updated_at:new Date().toISOString()};}
function toScript(r){return {id:r.id,stage:r.stage,type:r.type,title:r.title,text:r.body||'',tool:r.tool_id||null,sort:r.sort||0};}
function toContact(r){return {owner:r.owner_id||null,id:r.id,topic:r.topic,dept:r.dept||'',tel:r.tel||'',tags:r.places||[],sort:r.sort||0};}
function must(res){if(res.error)throw res.error;return res.data;}

var live={
  sb:null,
  init:function(){
    var store={
      getItem:function(k){try{return sessionStorage.getItem(k)||localStorage.getItem(k);}catch(e){return null;}},
      setItem:function(k,v){try{(live.keep?localStorage:sessionStorage).setItem(k,v);}catch(e){}},
      removeItem:function(k){try{localStorage.removeItem(k);sessionStorage.removeItem(k);}catch(e){}}
    };
    try{live.keep=localStorage.getItem('daisso_keep')==='1';}catch(e){live.keep=false;}
    live.sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage:store,persistSession:true,autoRefreshToken:true}});
  },
  session:async function(){var r=await live.sb.auth.getSession();return r.data.session?r.data.session.user.id:null;},
  signIn:async function(emp,pw,keep){
    live.keep=!!keep;try{localStorage.setItem('daisso_keep',keep?'1':'0');}catch(e){}
    var r=await live.sb.auth.signInWithPassword({email:emp.trim().toLowerCase()+EMAIL_DOMAIN,password:pw});
    if(r.error){var bad=r.error.status===400||/invalid/i.test(r.error.message||'');var er=new Error(bad?'bad':'down');er.code=bad?'bad':'down';throw er;}
    return r.data.user.id;
  },
  signOut:async function(){await live.sb.auth.signOut();},
  profile:async function(uid){return must(await live.sb.from('profiles').select('*').eq('id',uid).single());},
  loadAll:async function(){
    var r=await Promise.all([
      live.sb.from('tools').select('*').order('sort').order('created_at'),
      live.sb.from('scripts').select('*').order('stage').order('sort'),
      live.sb.from('contacts').select('*').order('sort'),
      live.sb.from('favorites').select('tool_id')
    ]);
    var tr0=must(r[0]);
    return {hasPc:!!(tr0[0]&&('pc_only' in tr0[0])),myOk:!!(tr0[0]&&('owner_id' in tr0[0])),tools:tr0.map(toTool),scripts:must(r[1]).map(toScript),contacts:must(r[2]).map(toContact),favs:must(r[3]).map(function(x){return x.tool_id;})};
  },
  setFav:async function(id,on){if(on)must(await live.sb.from('favorites').insert({tool_id:id}));else must(await live.sb.from('favorites').delete().eq('tool_id',id));},
  track:function(type,target){live.sb.from('events').insert({type:type,target:target||null}).then(function(){});},
  sendRequest:async function(body,place){must(await live.sb.from('requests').insert({body:body,place:place}));},
  fileUrl:async function(path){var r=must(await live.sb.storage.from('files').createSignedUrl(path,3600));return r.signedUrl;},
  saveTool:async function(id,t,file){
    if(file){var path=(t.owner?'u/'+t.owner+'/':'')+Date.now()+'-'+file.name.replace(/[^\w.\-]+/g,'_');must(await live.sb.storage.from('files').upload(path,file,{upsert:false}));t.file=path;t.url='';}
    var row=fromTool(t);
    if(id)return toTool(must(await live.sb.from('tools').update(row).eq('id',id).select().single()));
    return toTool(must(await live.sb.from('tools').insert(row).select().single()));
  },
  promoteTool:async function(id){must(await live.sb.from('tools').update({owner_id:null,active:true}).eq('id',id));},
  deleteTool:async function(id){must(await live.sb.from('tools').delete().eq('id',id));},
  saveScript:async function(id,m){var row={stage:m.stage,type:m.type,title:m.title,body:m.text,tool_id:m.tool||null,sort:m.sort||0};
    if(id)return toScript(must(await live.sb.from('scripts').update(row).eq('id',id).select().single()));
    return toScript(must(await live.sb.from('scripts').insert(row).select().single()));},
  deleteScript:async function(id){must(await live.sb.from('scripts').delete().eq('id',id));},
  saveContact:async function(id,c){var row={topic:c.topic,dept:c.dept,tel:c.tel,places:c.tags,sort:c.sort||0};if(c.owner)row.owner_id=c.owner;
    if(id)return toContact(must(await live.sb.from('contacts').update(row).eq('id',id).select().single()));
    return toContact(must(await live.sb.from('contacts').insert(row).select().single()));},
  deleteContact:async function(id){must(await live.sb.from('contacts').delete().eq('id',id));},
  daily:async function(from){var r=await live.sb.rpc('admin_daily',{p_from:from||null});if(r.error)return null;return r.data;},
  stats:async function(from){return must(await live.sb.rpc('admin_stats',{p_from:from||null}));},
  requests:async function(){return must(await live.sb.from('requests').select('id,body,place,status,office,division,created_at').order('created_at',{ascending:false}));},
  setReqStatus:async function(id,s){must(await live.sb.from('requests').update({status:s}).eq('id',id));},
  members:async function(){return must(await live.sb.from('profiles').select('id,emp_no,name,division,office,role').order('office').order('name'));},
  upsertMember:async function(m){must(await live.sb.rpc('admin_upsert_member',{p_emp_no:m.emp_no,p_name:m.name,p_division:m.division,p_office:m.office,p_role:m.role,p_password:m.password||null}));},
  deleteMember:async function(emp){must(await live.sb.rpc('admin_delete_member',{p_emp_no:emp}));},
  changePassword:async function(pw){var r=await live.sb.auth.updateUser({password:pw});if(r.error)throw r.error;}
};

/* 미리보기: 저장하지 않고 메모리에서만 동작 */
var demo=(function(){
  var n=0;function nid(){return 'd'+(++n);}
  var tools=[
    {name:'일만사 수익 시뮬레이터',kind:'tool',tags:['new'],month:true,doctor:true,by:'이혜선 CM',desc:'환자 수를 넣으면 일만사 예상 수익과 혈액검사 패키지 금액을 바로 계산합니다.',pub:'우리 병원 환자 수로 일만사 예상 수익을 계산해 봅니다.'},
    {name:'일만사 등록 이지플래너',kind:'tool',tags:['new','keep'],doctor:true,by:'이혜선 CM',desc:'원장님께 일만사 수가 수입을 한눈에 보여주는 상담용 화면입니다.',pub:'일만사 수가와 등록 절차를 한눈에 확인합니다.'},
    {name:'검진센터 제안 브로셔',kind:'brochure',tags:['new'],month:true,doctor:true,by:'이혜선 CM',desc:'병원명과 담당자명을 넣으면 거래처 맞춤 제안 포스터가 만들어집니다.',pub:'병원에 맞춘 일만사 제안서입니다.'},
    {name:'AX004 청구증대 툴',kind:'tool',tags:['keep'],doctor:false,by:'이혜선 CM',desc:'환자는 많은데 교육상담 청구가 낮은 거래처를 찾아냅니다.',pub:''},
    {name:'청구현황 대시보드',kind:'tool',tags:['keep'],doctor:false,by:'이혜선 CM',desc:'사무소별 청구 순위와 월별 추이를 봅니다.',pub:''},
    {name:'예시 · 일만사란? (신규 입사자용)',kind:'site',tags:['ref'],doctor:true,by:'[작성자]',desc:'교육 슬라이드(PPT·PDF)가 들어가는 자리 예시입니다.',pub:'일만사가 무엇인지 한눈에 정리한 자료입니다.'}
  ].map(function(t,i){t.id=nid();t.sort=i;t.url='';t.file='';t.active=true;return t;});
  function tid(name){for(var i=0;i<tools.length;i++)if(tools[i].name===name)return tools[i].id;return null;}
  var scripts=[['s1','base','첫 인사와 일만사 소개','검진센터 제안 브로셔'],['s1','base','예상 수익 보여드리기','일만사 수익 시뮬레이터'],['s1','obj','인력이 없어요',null],['s1','obj','수익이 얼마나 돼요?','일만사 수익 시뮬레이터'],['s1','obj','환자들이 싫어해요',null],
    ['s2','base','등록 절차 안내','일만사 등록 이지플래너'],['s2','base','웰체크 셋팅 안내',null],['s2','obj','절차가 복잡해 보여요','일만사 등록 이지플래너'],
    ['s3','base','첫 청구 안내',null],['s3','base','공복검사 루틴 안내',null],['s3','obj','청구가 잘 안 돼요','AX004 청구증대 툴']]
    .map(function(x,i){return {id:nid(),stage:x[0],type:x[1],title:x[2],text:'[문구 입력]',tool:x[3]?tid(x[3]):null,sort:i};});
  var contacts=[['청구 기준·수가 문의',['keep']],['일만사 사업 운영 문의',['new','keep']],['웰체크 셋팅·시스템 문의',['new']]]
    .map(function(x,i){return {id:nid(),topic:x[0],dept:'[부서명]',tel:'[대표번호]',tags:x[1],sort:i};});
  var favs={},log=[],reqs=[],me=null;
  var members=[];
  function ok(v){return Promise.resolve(v);}
  function upd(list,id,v){for(var i=0;i<list.length;i++)if(list[i].id===id){Object.assign(list[i],v);return list[i];}v.id=nid();list.push(v);return v;}
  return {
    init:function(){},
    session:function(){return ok(null);},
    signIn:function(emp,pw,keep,asAdmin){me={emp_no:emp||'000000',name:'[이름]',division:'[사업부]',office:'경인1사무소',role:asAdmin?'admin':'mr'};members=[me];return ok('demo');},
    signOut:function(){return ok();},
    profile:function(){return ok(me);},
    loadAll:function(){return ok({tools:tools.slice(),scripts:scripts.slice(),contacts:contacts.slice(),favs:Object.keys(favs)});},
    setFav:function(id,on){if(on)favs[id]=1;else delete favs[id];return ok();},
    track:function(type,target){log.push({type:type,target:target});},
    sendRequest:function(body,place){reqs.unshift({id:nid(),body:body,place:place,status:'접수',office:'경인1사무소',division:'[사업부]',created_at:new Date().toISOString()});return ok();},
    fileUrl:function(){return ok('');},
    saveTool:function(id,t){if(!id)t.sort=tools.length;return ok(upd(tools,id,t));},
    deleteTool:function(id){tools=tools.filter(function(t){return t.id!==id;});return ok();},
    saveScript:function(id,m){return ok(upd(scripts,id,m));},
    deleteScript:function(id){scripts=scripts.filter(function(m){return m.id!==id;});return ok();},
    saveContact:function(id,c){return ok(upd(contacts,id,c));},
    deleteContact:function(id){contacts=contacts.filter(function(c){return c.id!==id;});return ok();},
    stats:function(){
      var agg={};
      log.forEach(function(e){var k=e.type+'|'+(e.target||'');agg[k]=agg[k]||{target:e.target||null,type:e.type,division:'[사업부]',office:'경인1사무소',cnt:0,people:1};agg[k].cnt++;});
      var rows=Object.keys(agg).map(function(k){return agg[k];});
      if(log.length)rows.push({target:null,type:'any',division:'[사업부]',office:'경인1사무소',cnt:log.length,people:1});
      Object.keys(favs).forEach(function(id){rows.push({target:id,type:'fav_now',division:'[사업부]',office:'경인1사무소',cnt:1,people:1});});
      return ok(rows);
    },
    requests:function(){return ok(reqs);},
    setReqStatus:function(id,s){reqs.forEach(function(r){if(r.id===id)r.status=s;});return ok();},
    members:function(){return ok(members);},
    upsertMember:function(m){var f=members.filter(function(x){return x.emp_no===m.emp_no;})[0];if(f)Object.assign(f,m);else members.push({emp_no:m.emp_no,name:m.name,division:m.division,office:m.office,role:m.role});return ok();},
    deleteMember:function(emp){members=members.filter(function(x){return x.emp_no!==emp;});return ok();},
    changePassword:function(){return ok();}
  };
})();
var api=LIVE?live:demo;

/* =====================================================================
   상태
   ===================================================================== */
var S={view:(function(){try{return localStorage.getItem('daisso_view')||'card';}catch(e){return 'card';}})(),printSel:{},printUrl:'',simple:false,boot:true,uid:null,me:null,mode:'prep',page:'tools',place:'all',need:'all',q:'',favOnly:false,
  tools:[],scripts:[],contacts:[],favs:{},basket:[],basketOpen:false,hospital:'',present:-1,stage:'s1',
  adminTab:'tools',adminArea:'stats',scope:'all',stats:null,reqs:null,members:null,modal:null,edit:null,toast:'',busy:false,loginErr:''};
var toastTimer=null;
function isAdmin(){return !!(S.me&&S.me.role==='admin');}
function track(type,target){try{api.track(type,target);}catch(e){}}

/* ---------- 도우미 ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function byId(id){for(var i=0;i<S.tools.length;i++){if(S.tools[i].id===id)return S.tools[i];}return null;}
function areaLabel(id){if(id==='month')return '이달의 주요 이슈';if(id==='all')return '전체';for(var i=0;i<PLACES.length;i++){if(PLACES[i].id===id)return PLACES[i].label;}return '';}
function inPlace(t,p){if(p==='month')return !!t.month;return p==='none'||p==='all'||t.tags.indexOf(p)>=0||(t.kind==='edu'&&p==='ref');}
function inNeed(t,n){if(n==='mine')return !!t.owner;if(t.owner)return false;return n==='none'||n==='all'||t.kind===n;}
function canMine(){return !!S.myOk;}
function mineLbl(){return '내 자료';}
function kTag(t){return t.owner?'<span class="tag kk-mine">내 자료</span>':'<span class="tag kk-'+t.kind+'">'+(KLBL[t.kind]||'자료')+'</span>';}
function say(msg){S.toast=msg;clearTimeout(toastTimer);toastTimer=setTimeout(function(){S.toast='';render();},2800);}
function fail(e){console.error(e);say((e&&e.message)||'처리하지 못했어요. 잠시 뒤 다시 시도해 주세요.');render();}
function activeTools(){return S.tools.filter(function(t){return t.active;});}
function cleanName(n){return n.replace(/^예시 · /,'');}
var I={
  search:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5A6480" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/></svg>',
  star:'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  bag:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  lock:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  screen:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  up:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
  down:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  x:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  arrow:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  phone:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  print:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>',
  copy:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg>'
};
/* 시그니처 마크: 주황 네모 + 熊 (현황판과 같은 모양) */
function signMark(){return '<svg width="40" height="40" viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="22" fill="#FFFFFF" stroke="#C9D2E3" stroke-width="6"/><text x="50" y="68" text-anchor="middle" font-family="serif" font-size="54" font-weight="900" fill="#F47920">熊</text></svg>';}
function logo(){return '<span aria-hidden="true">일만사 다<span class="ss"><span class="top">있</span><span class="bot">있</span></span>소</span>';}
/* 원장님께 보여줄 수 있는 자료는 '제안서에 담기' 버튼으로 드러나니, 표시는 내부용만 */
function audTag(t){return t.doctor?'':'<span class="tag a-in">'+I.lock+'내부용</span>';}
function placeOptions(sel){return PLACES.filter(function(p){return p.id!=='all';}).map(function(a){return '<label class="chk"><input type="checkbox" name="tg" value="'+a.id+'"'+(sel.indexOf(a.id)>=0?' checked':'')+'> '+a.label+'</label>';}).join('');}

/* =====================================================================
   화면
   ===================================================================== */
function vLogin(){
  return '<div class="login wrap"><form id="loginForm" novalidate>'+
    '<div class="lg-head">'+
      '<h1 class="logo" aria-label="일만사 다있소">'+logo()+'</h1><div class="rainbow" aria-hidden="true"></div>'+
      '<p class="lg-tag"><span class="hl">툴</span> 찾느라 <span class="hl">툴툴</span>대던 날은 이제 끝!</p></div>'+
    (S.mailLogin?'<div class="fg lg-field"><label class="lb" for="empId">회사 이메일</label><div class="emp-wrap mail"><input id="empId" class="field" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="이메일 아이디"><span class="dom">@daewoong.co.kr</span></div><p class="lg-hint"><button type="button" class="lg-sw" data-act="mailLogin">← 사번으로 로그인</button></p></div>':'<div class="fg lg-field"><label class="lb" for="empId">사번 또는 사무소명</label><div class="emp-wrap"><input id="empId" class="field" autocomplete="username" placeholder="사번 또는 사무소명(예: 경인1)"></div><p class="lg-hint"><b>담당자·CM</b>은 사번, <b>소장님</b>은 사무소명으로 로그인<br><button type="button" class="lg-sw" data-act="mailLogin">사번으로 안 되면 → 회사 이메일로 로그인</button></p></div>')+
    '<label class="chk"><input id="keep" type="checkbox" checked> 자동로그인</label>'+
    (LIVE?'':'<label class="chk"><input id="asAdmin" type="checkbox"> 관리자 화면까지 미리보기 <span class="preview-flag">미리보기 전용</span></label>')+
    (S.loginErr?'<div role="alert" style="color:var(--warn);font-size:14px;font-weight:700;text-align:center">'+esc(S.loginErr)+'</div>':'')+
    '<button class="btn btn-primary" type="submit" style="min-height:54px;font-size:19px"'+(S.busy?' disabled':'')+'>'+(S.busy?'들어가는 중…':'들어가기')+'</button>'+
    '<p class="login-help">로그인 문의 · 경인1사무소 이혜선 CM</p>'+
    (LIVE?'':'<div style="font-size:12px;color:var(--warn);text-align:center">미리보기 모드: 아무 사번이나 넣어도 들어가지고, 저장되지 않습니다.</div>')+
  '</form></div>';
}

function vHeader(){
  var clinic=S.mode==='clinic',onAdmin=S.page==='admin';
  var h='<header class="top"><div class="wrap"><div class="top-in">';
  h+='<button type="button" class="brand" data-act="home" aria-label="처음 화면으로">'+signMark()+'<span><span class="bt">'+'일만사 다있소'+'</span><span class="bs">Daewoong</span></span></button>';
  h+='<div class="top-r">'+(onAdmin?'':clinic?clinicCtrls():modeSwitch());
  if(!clinic){
    h+='<span class="who"><span style="font-size:15px;font-weight:700;margin:0 4px">'+esc(meTitle())+'님</span>'+
       (isAdmin()?'<button type="button" class="adm-btn'+(onAdmin?' on':'')+'" data-act="page" data-v="'+(onAdmin?'tools':'admin')+'"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M16 7l3 3M18.5 4.5l2 2"/></svg>'+(onAdmin?'관리자 페이지 닫기':'관리자 페이지 '+I.arrow)+'</button>':'')+
       '<button type="button" class="btn btn-ghost" data-act="logout">로그아웃</button></span>';
  }
  return h+'</div></div></div></header>';
}
/* 거래처 제안서 모드의 위쪽 버튼 */
function clinicCtrls(){
  return '<div class="cl-ctrls">'+
    '<button type="button" class="btn btn-line'+(S.simple?' sw-on':'')+'" data-act="simple" aria-pressed="'+S.simple+'"><span class="knob" aria-hidden="true"></span>심플 모드</button>'+
    '<button type="button" class="btn btn-line" data-act="bkEdit">제안서 수정</button>'+
    '<button type="button" class="btn btn-primary" data-act="endVisit">제안 마치기</button></div>';
}
function modeSwitch(){
  var clinic=S.mode==='clinic';
  return '<div class="mode" role="group" aria-label="화면 모드">'+
    '<button type="button" data-act="mode" data-v="prep" class="'+(clinic?'':'on')+'" aria-pressed="'+!clinic+'">혼자 자료 찾는 중</button>'+
    '<button type="button" data-act="mode" data-v="clinic" class="'+(clinic?'on':'')+'" aria-pressed="'+clinic+'">거래처 제안서 모드</button></div>';
}
function navBtn(id,label){return '<button type="button" data-act="page" data-v="'+id+'" class="'+(S.page===id?'on':'')+'" aria-current="'+(S.page===id?'page':'false')+'">'+label+'</button>';}

function vTools(){
  var q=S.q.trim().toLowerCase();
  var idle=S.place==='none'&&S.need==='none'&&!q&&!S.favOnly;
  var h='<div class="page wrap">';
  h+='<section class="hero"><h1 class="logo" aria-label="일만사 다있소">'+logo()+'</h1><div class="rainbow" aria-hidden="true"></div>'+
     '<p><strong style="color:var(--ink)"><span class="hl">툴</span> 찾느라 <span class="hl">툴툴</span>대던 날은 이제 끝!</strong><span class="sub"><br>신규처 어프로치부터 기존처 관리까지, 매달 업데이트되는 일만사·웰체크 자료를 한곳에 모았습니다.<br>필요할 때 바로 꺼내 쓰세요.</span></p>'+
     '<div class="search"><label for="q" class="sr">툴 검색</label>'+I.search+'<input id="q" type="search" value="'+esc(S.q)+'" placeholder="'+(window.innerWidth<=640?'예: 기본교육 답지, 인력신고, 차트 연동':'툴이나 키워드 (예: 인력신고, 차트 연동, 검체위수탁, 기본교육 답지)')+'"></div></section>';
  h+='<section class="blk"><div class="filters"><div class="fgroup place" role="group" aria-label="어디 가세요?"><span class="flab">어디 가세요?</span>';
  [{id:'all',label:'전체',c:'#8C99B3'}].concat(PLACES).forEach(function(p){var on=p.id===S.place&&!S.favOnly;
    var n=activeTools().filter(function(t){return !t.owner&&inPlace(t,p.id);}).length;
    h+='<button type="button" class="tab'+(on?' on':'')+'" data-act="place" data-v="'+p.id+'" aria-pressed="'+on+'"><span class="dot" style="background:'+p.c+'" aria-hidden="true"></span>'+p.label+'<span class="n">'+n+'</span></button>';});
  h+='<span class="qk"><button type="button" class="q fav'+(S.favOnly?' on':'')+'" data-act="favOnly" aria-pressed="'+S.favOnly+'">★ 즐겨찾기만</button>'+
     (canMine()?'<button type="button" class="q mine'+(S.need==='mine'&&!S.favOnly?' on':'')+'" data-act="need" data-v="mine">✏️ '+mineLbl()+' <span class="n">'+S.tools.filter(function(t){return t.owner;}).length+'</span></button>':'')+'</span>';
  h+='</div><div class="fgroup" role="group" aria-label="뭐가 필요하세요?"><span class="flab">뭐가 필요하세요?</span>';
  NEEDS.forEach(function(n){if(n.mine)return;var on=n.id===S.need&&!S.favOnly;
    var cnt=n.id==='script'?S.scripts.length:n.id==='contact'?S.contacts.length:activeTools().filter(function(t){return inNeed(t,n.id)&&inPlace(t,S.place);}).length;
    h+='<button type="button" class="tab'+(on?' on':'')+'" data-act="need" data-v="'+n.id+'" aria-pressed="'+on+'">'+(n.phone?I.phone:'<span class="dot" style="background:'+n.c+'" aria-hidden="true"></span>')+(n.sub?'<span class="tw">'+n.label+'<small>'+n.sub+'</small></span>':n.label)+'<span class="n">'+cnt+'</span></button>';});
  h+='</div></div>';
  h+='<div id="results" class="results">'+vResults()+'</div>';
  h+='</section>';
  h+='<section class="req"><div><div style="font-weight:700">찾는 툴이 없나요? <span style="font-size:13px;font-weight:500;color:#9AA5B5;margin-left:6px">· 담당 이혜선 CM</span></div><div class="muted" style="font-size:14px">필요한 자료를 요청하거나, 쓰고 계신 툴을 공유해 주시면 반영하겠습니다. <svg class="hsmile" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.3 2.6c5.2.2 9.3 4.3 9.1 9.6-.2 5.1-4.4 9.4-9.7 9.2-5.2-.3-9.1-4.6-8.9-9.7.3-5.3 4.3-9.3 9.5-9.1z"/><path d="M8.6 9.3v.9M15.2 9.1v1"/><path d="M7.6 14.1c1.3 2.3 3.2 3.2 5.1 3 1.7-.2 3.1-1.2 4-3.1"/></svg></div></div>'+
     '<button type="button" class="btn btn-primary" data-act="openReq">툴 요청하기</button></section>';
  if(false)h+='<button type="button" class="inst-card" data-act="installHelp"><span class="inst-ic" aria-hidden="true">📱</span><span><b>휴대폰에 앱처럼 설치하기</b><small>휴대폰에 앱 설치해두면 필요한 자료를 빠르게 찾을 수 있습니다.</small></span><span class="x">방법 보기 ›</span></button>';
  h+='</div>';
  return h+vBasketBar();
}
function vResults(){
  var q=S.q.trim().toLowerCase(),h='';
  var idle=S.place==='none'&&S.need==='none'&&!q&&!S.favOnly;
  var list=null,label='';
  if(!idle&&!(!S.favOnly&&(S.need==='script'||S.need==='contact'))){
    list=activeTools().filter(function(t){
      var hit=!q||srchScore(t,q)>0;
      if(S.favOnly)return !!S.favs[t.id]&&hit;
      return inPlace(t,S.place)&&inNeed(t,S.need)&&hit;
    }).sort(function(a,b){return (q?srchScore(b,q)-srchScore(a,q)||(b.month?1:0)-(a.month?1:0):0)||a.sort-b.sort;}); /* 평소엔 관리자가 정한 순서, 검색 땐 주요 이슈 먼저 */
    var parts=[];
    if(S.favOnly)parts.push('즐겨찾기한 툴');
    else{if(S.place!=='none')parts.push(areaLabel(S.place));if(S.need!=='none')parts.push(S.need==='all'?'전체':(S.need==='mine'?mineLbl():KLBL[S.need]||'문의처'));if(!parts.length)parts.push('검색 결과');}
    if(parts.length===2&&parts[0]==='전체'&&parts[1]==='전체')parts=['전체'];label=esc(parts.join(' · '))+(q?' · "'+esc(S.q.trim())+'" 검색':'')+' · '+list.length+'개';
  }
  h+='<div class="list-h"><span class="muted" style="font-size:14px">'+label+'</span>'+
     
     '<span class="vsw" role="group" aria-label="보기 방식"><button type="button" data-act="view" data-v="card" class="'+(S.view!=='list'?'on':'')+'" aria-pressed="'+(S.view!=='list')+'" title="카드형">'+IC_GRID+'</button><button type="button" data-act="view" data-v="list" class="'+(S.view==='list'?'on':'')+'" aria-pressed="'+(S.view==='list')+'" title="한 줄형">'+IC_LIST+'</button></span>'+'</div>';
  if(S.need==='mine'&&!S.favOnly)h+=vMineHead();
  if(idle){
    h+='<div class="prompt"><b>가는 곳이나 필요한 걸 골라주세요</b><span class="muted">하나만 골라도 되고, 둘 다 고르면 딱 맞는 것만 꺼내드려요.</span></div>';
  }else if(!S.favOnly&&S.need==='script'){
    h+=vScripts();
  }else if(!S.favOnly&&S.need==='contact'){
    h+=vContacts();
  }else if(list.length){
    var hot=S.favOnly||S.place==='none'||q?[]:list.filter(function(t){return t.month;});
    if(hot.length){
      h+='<div class="issue-strip" role="region" aria-label="이달의 주요 이슈"><span class="is-lab"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"/></svg>이달의 주요 이슈</span><div class="is-items">';
      hot.forEach(function(t){var inB=S.basket.indexOf(t.id)>=0;
        h+='<span class="is-item"><span class="is-nm">'+esc(cleanName(t.name))+'</span><button type="button" class="is-btn go" data-act="open" data-v="'+t.id+'">열기</button>'+
          (t.doctor?'<button type="button" class="is-btn'+(inB?' on':'')+'" data-act="basket" data-v="'+t.id+'" aria-pressed="'+inB+'">'+I.bag+(inB?'담았어요':'담기')+'</button>':'')+'</span>';});
      h+='</div></div>';
    }
    var rest=list; /* 주요 이슈는 위 줄에서 강조 + 아래 카드에도 한 번 더 */
    if(rest.length)h+=S.view==='list'?'<div class="lrows" role="list">'+rest.map(vRow).join('')+'</div>':(S.need==='brochure'&&!S.favOnly)?vGallery(rest):'<div class="grid">'+rest.map(vCard).join('')+'</div>';
  }
  else{h+='<div class="prompt"><span>'+(S.favOnly?'아직 즐겨찾기한 툴이 없어요. 카드의 별을 눌러 담아보세요.':(S.need==='mine'?'아직 올린 자료가 없어요. 위 "+ 내 자료 올리기"로 올려보세요.':'찾는 툴이 아직 없네요. 아래에서 요청해 주세요.'))+'</span></div>';}
  if(q&&!S.favOnly&&S.need!=='contact'){var cm=S.contacts.filter(function(c){return cMatch(c,q);});if(cm.length)h+='<section class="cfound"><h3>'+I.phone+'문의처 '+cm.length+'건</h3><div class="tbl-box"><table class="ctbl" style="min-width:560px"><tbody>'+cRows(cm)+'</tbody></table></div></section>';}
  return h;
}
var IC_GRID='<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>';
var IC_LIST='<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="4" width="18" height="3.5" rx="1.5"/><rect x="3" y="10.25" width="18" height="3.5" rx="1.5"/><rect x="3" y="16.5" width="18" height="3.5" rx="1.5"/></svg>';
function vRow(t){
  var fav=!!S.favs[t.id],inB=S.basket.indexOf(t.id)>=0,th='';
  if(t.kind==='brochure'&&isImg(t)){if(THUMB[t.file]===undefined&&LIVE)setTimeout(function(){loadThumbs([t]);},0);
    th='<button type="button" class="lr-th" data-act="zoom" data-v="'+t.id+'" aria-label="'+esc(t.name)+' 크게 보기">'+(THUMB[t.file]?'<img src="'+esc(THUMB[t.file])+'" alt="">':'')+'</button>';}
  /* 한 줄형 B안: 썸네일 자리는 항상 비워두고, 1줄=이름(+이슈 점), 2줄=종류·출처·설명 */
  /* 맨 앞 칸: 브로셔는 미리보기, 나머지는 색 종류 꼬리표 → 둘째 줄엔 출처·설명만 */
  var meta=[srcOf(t)?srcOf(t).l:'',t.desc?esc(t.desc):''].filter(Boolean).join(' · ');
  var lead=th||kTag(t);
  return '<div class="lr b2" role="listitem"><span class="lr-slot">'+lead+'</span>'+
    '<div class="lr-main" title="'+esc(t.name+(t.desc?' — '+t.desc:''))+'"><div class="lr-nm">'+esc(t.name)+(t.month?'<em class="lr-iss">● 이달의 이슈</em>':'')+'</div><div class="lr-ds">'+meta+'</div></div>'+
    '<button type="button" class="star'+(fav?' on':'')+'" data-act="fav" data-v="'+t.id+'" aria-pressed="'+fav+'" aria-label="'+esc(t.name)+' 즐겨찾기">'+I.star+'</button>'+
    '<button type="button" class="btn btn-primary" data-act="open" data-v="'+t.id+'">꺼내 쓰기</button>'+
    (t.doctor?'<button type="button" class="btn '+(inB?'btn-gold on':'btn-line')+'" data-act="basket" data-v="'+t.id+'" aria-pressed="'+inB+'">'+I.bag+(inB?'담았어요':'담기')+'</button>':'<span class="btn btn-no">'+I.lock+'내부용</span>')+'</div>';
}
/* 내 자료: 올리기 버튼 + 내 연락처 */
function vMineHead(){
  var mc=S.contacts.filter(function(c){return c.owner===S.uid;});
  var h='<div class="mine-head"><button type="button" class="mine-add" data-act="myNew">+ '+mineLbl()+' 올리기<small>PDF·이미지·HTML·링크 · '+(isOfficeAcct()?'사무소 공유':'나만 보여요')+'</small></button>'+
    '<button type="button" class="mine-add" data-act="myCNew">+ 내 연락처 추가<small>자주 거는 번호 · '+(isOfficeAcct()?'사무소 공유':'나만 보여요')+'</small></button></div>';
  if(mc.length)h+='<section class="cfound" style="margin:0 0 16px"><h3>'+I.phone+'내 연락처 '+mc.length+'건</h3><div class="tbl-box"><table class="ctbl" style="min-width:560px"><tbody>'+
    mc.map(function(c){var tel=String(c.tel||'');return '<tr><td style="font-weight:700">'+esc(c.topic)+'</td><td>'+esc(c.dept)+'</td><td class="ctel"><a href="tel:'+esc(tel.replace(/[^0-9+]/g,''))+'">'+esc(tel)+'</a></td><td style="white-space:nowrap;text-align:right"><button type="button" class="lnk-s" data-act="myCEdit" data-v="'+c.id+'">수정</button> <button type="button" class="lnk-s" data-act="delAsk" data-v="contact:'+c.id+'">삭제</button></td></tr>';}).join('')+'</tbody></table></div></section>';
  if(isOfficeAcct())h+='<p class="office-note">사무소명으로 로그인한 상태입니다 · 이 사무소명으로 들어온 사람 모두가 함께 봅니다</p>';
  return h;
}
function vCard(t){
  var fav=!!S.favs[t.id],inB=S.basket.indexOf(t.id)>=0;
  var h='<article class="card"><div class="card-h"><div class="tags">'+kTag(t)+srcTag(t)+(t.month?'<span class="tag a-issue">이달의 주요 이슈</span>':'')+'</div>'+
    '<button type="button" class="star'+(fav?' on':'')+'" data-act="fav" data-v="'+t.id+'" aria-pressed="'+fav+'" aria-label="'+esc(t.name)+' 즐겨찾기">'+I.star+'</button></div>'+
    (t.kind==='brochure'&&isImg(t)?'<h3>'+esc(t.name)+'</h3>'+cThumb(t):
      '<div class="txt"><h3>'+esc(t.name)+'</h3><p>'+esc(t.desc)+'</p>'+(t.name.length>18||t.desc.length>52?'<div class="full" aria-hidden="true"><b>'+esc(t.name)+'</b>'+esc(t.desc)+'</div>':'')+'</div>')+'<div class="acts">'+
    '<button type="button" class="btn btn-primary" data-act="open" data-v="'+t.id+'">꺼내 쓰기</button>';
  if(t.doctor){h+='<button type="button" class="btn '+(inB?'btn-gold on':'btn-line')+'" data-act="basket" data-v="'+t.id+'" aria-pressed="'+inB+'">'+I.bag+(inB?'담았어요':'제안서에 담기')+'</button>';}
  else{h+='<span class="btn btn-no" title="내부용 자료라 제안서에 담을 수 없어요">'+I.lock+(t.owner?'나만 보기':'내부용')+'</span>';}
  h+='</div>';
  if(t.owner&&t.owner===S.uid)h+='<div class="mine-acts"><button type="button" data-act="myEdit" data-v="'+t.id+'">수정</button><button type="button" data-act="delAsk" data-v="tool:'+t.id+'">삭제</button></div>';
  return h+'</article>';
}
/* 브로셔 갤러리: 이미지로 올린 브로셔는 포스터 미리보기 */
var THUMB={};
var COVERS={'1793283123722-_-_1_.pdf':1,'1795228560401-godang_card_news.pdf':1}; /* 표지 이미지(.cover.jpg)를 따로 올려둔 PDF만 — 나머지는 없는 파일을 찾느라 시간 쓰지 않게 */
/* 미리보기 가능한 파일: 이미지 + PDF(첫 장을 그림으로 그려서 보여줌) */
function isImg(t){return !!(t.file&&/\.(png|jpe?g|webp|gif|pdf)$/i.test(t.file));}
var ZOOMS={};
function loadImg(src){return new Promise(function(ok,no){var im=new Image();im.crossOrigin='anonymous';im.onload=function(){ok(im);};im.onerror=no;im.src=src;});}
async function pdfThumb(url,file,cover){
  if(!window.pdfjsLib){await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';}
  var pdf=await pdfjsLib.getDocument(url).promise,n=Math.min(pdf.numPages,2),cs=[];
  for(var i=1;i<=n;i++){var pg=await pdf.getPage(i),v=pg.getViewport({scale:1}),sc=1100/Math.max(v.width,v.height),vp=pg.getViewport({scale:sc}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
    var cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:cx,viewport:vp}).promise;cs.push(c);}
  if(cover&&cs.length>1)cs[1]=await loadImg(cover); /* 인쇄용으로 눕혀둔 뒷면은 세운 표지로 */
  if(cs.length>1){ /* 크게 보기: 두 장을 같은 높이로 나란히 */
    var H=1100,ws=cs.map(function(c){return Math.round(c.width*H/c.height);}),z=document.createElement('canvas');z.width=ws[0]+ws[1]+30;z.height=H;
    var zx=z.getContext('2d');zx.fillStyle='#fff';zx.fillRect(0,0,z.width,H);zx.drawImage(cs[0],0,0,ws[0],H);zx.drawImage(cs[1],ws[0]+30,0,ws[1],H);ZOOMS[file]=z.toDataURL('image/jpeg',.88);}
  if(cover)return cover;
  var pick=cs.filter(function(c){return c.height>c.width;})[0]||cs[0];
  return pick.toDataURL('image/jpeg',.85);
}

function vGallery(list){
  var need=list.filter(function(t){return isImg(t)&&THUMB[t.file]===undefined;});
  if(need.length&&LIVE)setTimeout(function(){loadThumbs(need);},0);
  return '<div class="gal">'+list.map(function(t){
    var inB=S.basket.indexOf(t.id)>=0,fav=!!S.favs[t.id],pv;
    if(isImg(t))pv=THUMB[t.file]?'<img src="'+esc(THUMB[t.file])+'" alt="'+esc(t.name)+' 미리보기" loading="lazy"><button type="button" class="zoom" data-act="zoom" data-v="'+t.id+'">크게 보기</button>':(THUMB[t.file]===''?'<span class="pv-ph"><b>'+FMT[fmt(t)]+'</b>미리보기 없음<br>열어서 보기</span>':'<span class="pv-ph">불러오는 중…</span>');
    else pv='<span class="pv-ph"><b>'+FMT[fmt(t)]+'</b>미리보기 없음<br>열어서 보기</span>';
    return '<div class="gi"><div class="pv'+(isImg(t)?'':' none')+'">'+pv+(t.month?'<span class="tag a-issue st">이달의 주요 이슈</span>':'')+
      '<button type="button" class="star'+(fav?' on':'')+'" data-act="fav" data-v="'+t.id+'" aria-pressed="'+fav+'" aria-label="'+esc(t.name)+' 즐겨찾기">'+I.star+'</button></div>'+
      '<div class="nm">'+srcTag(t,true)+esc(cleanName(t.name))+'</div><div class="row"><button type="button" class="btn btn-primary" data-act="open" data-v="'+t.id+'">꺼내 쓰기</button>'+
      (t.doctor?'<button type="button" class="btn '+(inB?'btn-gold on':'btn-line')+'" data-act="basket" data-v="'+t.id+'" aria-pressed="'+inB+'">'+I.bag+(inB?'담았어요':'담기')+'</button>':'<span class="btn btn-no">'+I.lock+'내부용</span>')+'</div></div>';
  }).join('')+'</div>';
}
function cThumb(t){
  if(THUMB[t.file]===undefined&&LIVE)setTimeout(function(){loadThumbs([t]);},0);
  return '<button type="button" class="cthumb" data-act="zoom" data-v="'+t.id+'" aria-label="'+esc(t.name)+' 크게 보기">'+(THUMB[t.file]?'<img src="'+esc(THUMB[t.file])+'" alt="" loading="lazy"><span class="zoom">크게 보기</span>':'<span class="pv-ph">불러오는 중…</span>')+'</button>';
}
var thumbQ=[],thumbRun=0,thumbTry={};
async function thumbOne(f){
  var cov=null;if(/\.pdf$/i.test(f)&&COVERS[f]){try{var cu=await api.fileUrl(f+'.cover.jpg');var cr=await fetch(cu);if(cr.ok)cov=URL.createObjectURL(await cr.blob());}catch(e){}} /* 따로 올린 표지 이미지가 있으면 그걸 미리보기로 */
  var u=await api.fileUrl(f);return /\.pdf$/i.test(f)?await pdfThumb(u,f,cov):URL.createObjectURL(await (await fetch(u)).blob()); /* 서명 주소는 1시간 뒤 만료 → 내려받아 두고 씀 */
}
function loadThumbs(list){ /* 4개씩 동시에, 실패하면 한 번 더 시도 */
  list.forEach(function(t){var f=t.file;if(THUMB[f]===undefined&&thumbQ.indexOf(f)<0){THUMB[f]=undefined;thumbQ.push(f);}});
  while(thumbRun<4&&thumbQ.length){thumbRun++;(async function(){
    while(thumbQ.length){var f=thumbQ.shift();
      try{THUMB[f]=await thumbOne(f);}catch(e){thumbTry[f]=(thumbTry[f]||0)+1;if(thumbTry[f]<2)thumbQ.push(f);else THUMB[f]='';}
      thumbPaint();}
    thumbRun--;})();}
}
var thumbT=0;function thumbPaint(){clearTimeout(thumbT);thumbT=setTimeout(function(){var r=document.getElementById('results');if(r){var y=window.scrollY;r.innerHTML=vResults();stripFx();window.scrollTo(0,y);}},250);}
/* 제안서: 담았을 때만 아래 막대로 나타남. ① 이름 ② 이름 … */
function vBasketBar(){
  var n=S.basket.length,prev=S.bkLast==null?n:S.bkLast;S.bkLast=n;
  var app=showInstall()?'<button type="button" class="dock-app" data-act="installHelp"><img src="/icons/icon-192.png" alt="" class="dock-ico"><b class="lg">휴대폰 설치</b><b class="sm">📱 앱설치</b><span>모바일로 바로바로 찾아보세요 ›</span></button>':'';
  if(!n)return '<div class="bk-dock">'+app+'<button type="button" class="bk-pill" data-act="mode" data-v="clinic" aria-label="제안서 화면으로"><i class="lg">'+I.bag+'</i><b class="lg">제안 바구니</b><b class="sm">🛍️ 제안</b><span>원장님께 보여드릴 자료를 담아보세요</span></button></div>';
  if(app)app='<div class="bk-dock solo">'+app+'</div>';
  var h=app+'<div class="basket-bar'+(prev===0?' open':'')+'"><div class="wrap"><div class="bk-line">'+
    '<span class="bk-title">'+I.bag+'제안 바구니 <span class="bk-cnt'+(n!==prev?' pop':'')+'">'+n+'</span></span><ol class="bk-items">';
  S.basket.forEach(function(id,i){var t=byId(id);if(!t)return;
    h+='<li class="bk-item"><span class="num">'+(i+1)+'</span><span class="nm">'+esc(cleanName(t.name))+'</span>'+
      (i>0?'<button type="button" class="mini" data-act="bkUp" data-v="'+i+'" aria-label="앞으로">'+I.up+'</button>':'')+
      '<button type="button" class="mini" data-act="basket" data-v="'+id+'" aria-label="빼기">'+I.x+'</button></li>';});
  h+='</ol><div class="bk-acts"><button type="button" class="btn btn-ghost" data-act="basketClear">비우기</button>'+
    '<button type="button" class="btn btn-ghost" data-act="printOpen">'+I.print+'인쇄</button>'+
    '<button type="button" class="go-link" data-act="mode" data-v="clinic">제안하러 가기 '+I.arrow+'</button></div></div></div></div>';
  return h;
}
/* 문의처: 기관 꼬리표·필터·검색, 휴대폰에선 눌러서 전화 */
var CGRP=[{id:'med',l:'의사회',c:'kk-med'},{id:'hira',l:'심평원',c:'kk-site'},{id:'staff',l:'인력신고',c:'kk-staff'},{id:'nhis',l:'공단·복지부',c:'kk-notice'},{id:'chart',l:'차트사',c:'kk-brochure'},{id:'wc',l:'웰체크',c:'kk-tool'},{id:'etc',l:'기타',c:'kk-rp'}];
function cgroup(c){var x=c.topic+' '+c.dept;return /^인력신고/.test(c.topic)?'staff':/의사회/.test(x)?'med':/차트/.test(x)?'chart':/웰체크/.test(x)?'wc':/공단|복지부/.test(x)?'nhis':/심평원/.test(x)?'hira':'etc';}
function cMatch(c,q){return !q||nrm(c.topic+' '+c.dept+' '+c.tel+' '+CGRP.filter(function(g){return g.id===cgroup(c);})[0].l).indexOf(nrm(q))>=0;}
function cRows(list){return list.map(function(c){var g=CGRP.filter(function(x){return x.id===cgroup(c);})[0],tel=String(c.tel||''),pp=tel.split(/\s*[\/(]?\s*팩스\s*/),main=pp[0].trim(),fax=(pp[1]||'').replace(/\)\s*$/,'').trim(),num=(main.match(/\+?\d[\d-]{5,}\d/)||[main])[0];
  return '<tr><td><span class="tag '+g.c+'">'+g.l+'</span></td><td style="font-weight:700">'+esc(c.topic)+'</td><td>'+esc(c.dept)+'</td><td class="ctel"><a href="tel:'+esc(num.replace(/[^0-9+]/g,''))+'">'+esc(main)+'</a>'+(fax?'<span class="fax">팩스 '+esc(fax)+'</span>':'')+'</td></tr>';}).join('');}
function vContacts(){
  var q=S.q.trim().toLowerCase(),cg=S.cgrp||'all';
  var base=S.contacts.filter(function(c){return !c.owner&&inPlace(c,S.place)&&cMatch(c,q);});
  var list=base.filter(function(c){return cg==='all'||cgroup(c)===cg;});
  var used=CGRP.filter(function(g){return S.contacts.some(function(c){return cgroup(c)===g.id;});});
  var h='<div class="inbanner">'+I.lock+'내부용 · 담당자 개인 번호 대신 부서와 대표번호만 넣습니다. 위 검색창에 기관·부서·용도를 쳐도 찾아져요.</div>';
  h+='<div class="chiprow cgrp">'+[{id:'all',l:'전체'}].concat(used).map(function(g){var n=g.id==='all'?base.length:base.filter(function(c){return cgroup(c)===g.id;}).length,on=cg===g.id;
    return '<button type="button" class="chip'+(on?' on':'')+'" data-act="cgrp" data-v="'+g.id+'" aria-pressed="'+on+'">'+g.l+' '+n+'</button>';}).join('')+'</div>';
  if(!list.length)return h+'<div class="prompt muted">'+(q?'"'+esc(S.q.trim())+'"에 맞는 문의처가 없어요.':'등록된 문의처가 없어요.')+'</div>';
  return h+'<div class="tbl-box"><table class="ctbl" style="min-width:560px"><thead><tr><th style="width:110px">기관</th><th>이럴 때</th><th>부서</th><th style="width:150px">연락처</th></tr></thead><tbody>'+cRows(list)+'</tbody></table></div>';
}
function vScripts(){
  var stages=STAGES.filter(function(s){return S.place==='new'?s.id!=='s3':S.place==='keep'?s.id==='s3':true;});
  var st=stages.some(function(s){return s.id===S.stage;})?S.stage:stages[0].id;
  var base=S.scripts.filter(function(m){return m.stage===st&&m.type==='base';});
  var obj=S.scripts.filter(function(m){return m.stage===st&&m.type==='obj';});
  var h='<div class="inbanner">'+I.lock+'내부용 · 거래처 모드에서는 보이지 않아요. 단계를 고르면 그 단계의 멘트와 원장님 반응별 대응 멘트가 나옵니다.</div>'+
    '<div class="stage" role="group" aria-label="단계" style="grid-template-columns:repeat('+stages.length+',minmax(0,1fr))">';
  stages.forEach(function(s){h+='<button type="button" data-act="stage" data-v="'+s.id+'" class="'+(s.id===st?'on':'')+'" aria-pressed="'+(s.id===st)+'"><small>'+s.no+'</small>'+s.label+'</button>';});
  h+='</div>';
  h+='<h3 style="margin:8px 0 0;font-size:18px">이 단계에서 하는 말</h3><div class="sc-list">'+(base.length?base.map(vScript).join(''):'<div class="prompt muted">이 단계의 멘트는 아직 없어요.</div>')+'</div>';
  h+='<h3 style="margin:8px 0 0;font-size:18px">원장님이 이렇게 말하면</h3><div class="sc-list">'+(obj.length?obj.map(vScript).join(''):'<div class="prompt muted">이 단계의 대응 멘트는 아직 없어요.</div>')+'</div>';
  return h;
}
function vScript(m){
  var t=m.tool?byId(m.tool):null;
  return '<article class="sc">'+(m.type==='obj'?'<div class="q">"'+esc(m.title)+'"</div>':'<h3>'+esc(m.title)+'</h3>')+
    '<blockquote id="sc-'+m.id+'">'+esc(m.text)+'</blockquote><div class="acts">'+
    '<button type="button" class="btn btn-line" data-act="copy" data-v="'+m.id+'">'+I.copy+'복사</button>'+
    (t&&t.active?'<button type="button" class="btn btn-primary" data-act="open" data-v="'+t.id+'">'+esc(t.name)+' 열기</button>':'')+
    '</div></article>';
}

/* 거래처 모드 */
function hospW(v){var n=0;String(v||'').split('').forEach(function(c){n+=/[\u3131-\uD79D]/.test(c)?1:.6;});return Math.max(3.2,n*.93+.15)+'em';}
function hospTitle(){var n=S.hospital.trim();return (n?n+' ':'')+'원장님께 드리는 제안';}
function clinicList(){
  return S.basket.map(byId).filter(function(t){return t&&t.doctor&&t.active;});
}
function vClinic(){
  var list=clinicList();
  var h='<div class="clinic'+(S.simple?' is-simple':'')+'"><div class="wrap">';
  if(!S.simple)h+='<div class="clinic-hero">'+
    '<div class="title-row"><h1 id="hosp-title">'+esc(hospTitle())+'</h1><button type="button" class="btn btn-line" data-act="printOpen">'+I.print+'인쇄</button></div>'+
    '<div class="hosp soft"><label for="hosp">병원명</label><input id="hosp" value="'+esc(S.hospital)+'" placeholder="입력하면 제목에 들어가요" autocomplete="off"></div>'+
    '</div>';
  if(!list.length){
    var mon=activeTools().filter(function(t){return t.month&&t.doctor;}).sort(function(a,b){return a.sort-b.sort;});
    if(mon.length){
      h+='<div class="steps empty preview"><span class="pv-tag">빠르게 제안할 수 있는 추천 구성입니다</span>'+mon.map(function(t,i){return '<div class="step"><span class="c">'+(i+1)+'</span><span class="lb">'+esc(cleanName(t.name))+'</span></div>';}).join('')+'</div>'+
        '<div class="cl-empty"><b>제안 바구니가 비어 있어요</b><span>이달의 주요 이슈가 포함된 추천 모드로 진행하거나, 거래처에 맞는 자료를 직접 담아보세요.</span>'+
        '<div class="cl-btns"><button type="button" class="btn btn-line" data-act="useMonth">빠른 제안 모드로 진행</button><button type="button" class="btn btn-orange bounce" data-act="goPick">'+'자료 담으러 가기'.split('').map(function(c,i){return c===' '?'<i style="width:.3em"></i>':'<i style="animation-delay:'+(i*0.07)+'s">'+c+'</i>';}).join('')+'</button></div></div>';
    }else{
    h+='<div class="steps empty">'+[1,2,3].map(function(n){return '<div class="step"><span class="c">'+n+'</span></div>';}).join('')+'</div>'+
      '<div class="cl-empty"><b>제안 바구니가 비어 있어요</b><span>\'제안서에 담기\'를 누르면 담은 순서대로 여기에 나옵니다.</span><button type="button" class="btn btn-orange" data-act="goPick">자료 담으러 가기</button></div>';
    }
    return h+'</div></div>';
  }
  h+='<div class="steps">';
  list.forEach(function(t,i){
    h+='<button type="button" class="step" data-act="present" data-v="'+i+'" title="'+esc(t.pub||t.desc)+'"><span class="c">'+(i+1)+'</span><span class="lb">'+esc(cleanName(t.name))+'</span><span class="go">열기 '+I.arrow+'</span></button>';
  });
  h+='</div>';
  if(list.length)h+='<p class="cl-hint">진료실에 들어가기 전, 1번 자료를 눌러 제안 화면을 열어두세요. 다음 자료는 "다음"으로 넘겨 진행하세요.</p>';
  h+='</div></div>';
  if(S.present>=0&&list[S.present]){
    var t=list[S.present],i=S.present;
    h+='<div class="present" role="dialog" aria-modal="true" aria-label="'+esc(t.name)+'"><div class="wrap"><div class="present-bar">'+
      '<div style="font-weight:700;min-width:0">'+(i+1)+' / '+list.length+' · '+esc(cleanName(t.name))+'</div>'+
      '<div style="display:flex;gap:8px;flex-wrap:wrap">'+
      (S.presentUrl?'<a class="btn btn-line" href="'+esc(S.presentUrl)+'" target="_blank" rel="noopener">새 창으로</a>':'')+
      '<button type="button" class="btn btn-line" data-act="prev"'+(i===0?' disabled':'')+'>이전</button>'+
      '<button type="button" class="btn btn-primary" data-act="next"'+(i===list.length-1?' disabled':'')+'>다음</button>'+
      '<button type="button" class="icon-btn" data-act="closePresent" aria-label="닫기">'+I.x+'</button></div></div></div>';
    h+='<div class="pv"><nav class="rail" aria-label="제안 순서">';
    list.forEach(function(x,j){h+='<button type="button" class="rail-i'+(j===i?' on':'')+'" title="'+esc(cleanName(x.name))+'" data-act="jump" data-v="'+j+'" aria-current="'+(j===i?'step':'false')+'"><span class="rn">'+(j+1)+'</span><span class="rl">'+esc(cleanName(x.name))+'</span></button>';});
    h+='</nav><div class="page-turn '+(S.flip==='prev'?'from-r':'from-l')+(S.flipAnim?' anim':'')+'">';
    if(S.presentUrl&&S.presentBlocked){h+='<div class="present-body"><div class="present-ph blocked"><b style="font-size:22px;color:var(--navy)">'+esc(cleanName(t.name))+'</b>'+
      '<span class="muted">이 사이트는 다른 화면 안에서 열리지 않게 되어 있어요.<br>새 창으로 열어 보여주세요.</span>'+
      '<a class="btn btn-primary" style="min-height:52px;padding:0 28px;font-size:17px" href="'+esc(S.presentUrl)+'" target="_blank" rel="noopener">새 창으로 열기 '+I.arrow+'</a></div></div>';}
    else if(S.presentUrl&&pcGate(t)){h+='<div class="present-body"><div class="present-ph pc-gate"><span class="pc-ic">🖥️</span><b>'+esc(cleanName(t.name))+'</b>'+
      '<span class="muted">PC 화면용 자료예요.<br>휴대폰을 가로로 돌리거나, PC·태블릿으로 보여주세요.</span>'+
      '<div class="cl-btns"><button type="button" class="btn btn-line" data-act="pcScale" data-v="'+t.id+'">축소해서 보기</button><a class="btn btn-primary" href="'+esc(S.presentUrl)+'" target="_blank" rel="noopener">새 창으로 '+I.arrow+'</a></div></div></div>';}
    else if(S.presentUrl){h+='<div class="present-frame present-slot" id="pslot"></div>';}
    else{h+='<div class="present-body"><div class="present-ph"><b style="font-size:20px;color:var(--navy)">'+esc(t.name)+'</b>'+
      '<span class="muted">'+(S.presentLoading?'여는 중…':LIVE?'아직 주소나 파일이 등록되지 않은 자료예요. 관리자 화면에서 등록해 주세요.':'미리보기 모드라 실제 툴은 열리지 않아요. 운영 버전에서는 이 자리에 툴이 화면 가득 열립니다.')+'</span></div></div>';}
    h+='</div></div></div>';
  }
  return h;
}

/* 관리자 */
function vAdmin(){
  var area=S.adminArea||'stats';
  var h='<div class="page wrap"><section class="adm-band"><div><h1>관리자 페이지</h1><div class="sub2">'+(area==='stats'?'어떤 자료가 쓰이는지 보고, 다음에 만들 자료를 정합니다':'자료를 올리고 고치고, MR 요청을 확인합니다')+'</div></div>'+
    '<div class="seg" role="group" aria-label="관리 영역"><button type="button" class="'+(area==='stats'?'on':'')+'" data-act="adminArea" data-v="stats" aria-pressed="'+(area==='stats')+'">통계 관리</button><button type="button" class="'+(area==='manage'?'on':'')+'" data-act="adminArea" data-v="manage" aria-pressed="'+(area==='manage')+'">자료 관리</button></div></section>';
  if(area==='stats')h+=vStats();
  else{
    var rq=(S.reqs||[]).filter(function(r){return r.status!=='올림';}).length;
    h+='<div class="subtabs" role="group" aria-label="자료 관리 메뉴">'+sub('tools','자료 '+S.tools.length)+sub('contacts','문의처 '+S.contacts.length)+sub('users','계정'+(S.members?' '+S.members.length:''))+sub('reqs','자료 요청 확인하기'+(rq?' <span class="bk-cnt" style="background:#C2410C">'+rq+'</span>':''))+'</div>';
    if(S.adminTab==='tools')h+=vToolAdmin();
    if(S.adminTab==='contacts')h+=vContactAdmin();
    if(S.adminTab==='reqs')h+=vReqs();
    if(S.adminTab==='users')h+=vUsers();
  }
  return h+'</div>';
}
function sub(id,l){return '<button type="button" data-act="adminTab" data-v="'+id+'" class="'+(S.adminTab===id?'on':'')+'" aria-pressed="'+(S.adminTab===id)+'">'+l+'</button>';}
function loading(){return '<div class="prompt muted">불러오는 중…</div>';}
function vStats(){
  if(!S.stats)return loading();
  var rows=S.stats,scope=S.scope,mem=S.members||[];
  var divs={};(mem.length?mem:rows).forEach(function(r){if(r.division)divs[r.division]=1;});
  function inScope(r){if(scope==='all')return true;var p=scope.split(':');return p[0]==='d'?r.division===p[1]:r.office===p[1];}
  var R=rows.filter(inScope);
  var PERS={};(S.allTools||[]).forEach(function(t){if(t.owner)PERS[t.id]=t;});
  function sum(type,target){return R.filter(function(r){return r.type===type&&(target===undefined?!PERS[r.target]:r.target===target);}).reduce(function(a,r){return a+Number(r.cnt);},0);}
  var people=R.filter(function(r){return r.type==='any';}).reduce(function(a,r){return a+Number(r.people);},0);
  var total=mem.filter(function(m){return inScope(m)&&!/^ofc\d+$/.test(m.emp_no||'');}).length; /* 사무소 계정은 인원 수에서 제외 */
  if(total&&people>total)people=total; /* 소속이 바뀐 사람은 집계 묶음이 둘로 나뉘어 두 번 셀 수 있어 등록 인원으로 맞춤 */
  var pct=total?Math.round(people/total*100):0;
  var reqs=(S.reqs||[]).filter(inScope);
  function chip(v,l){return '<button type="button" class="chip'+(scope===v?' on':'')+'" data-act="scope" data-v="'+esc(v)+'" aria-pressed="'+(scope===v)+'">'+esc(l)+'</button>';}
  var h=(LIVE?'':'<div class="inbanner">미리보기 모드: 지금 이 화면에서 누른 기록이 바로 숫자로 쌓입니다.</div>');
  var o2d={};mem.forEach(function(m){if(m.office&&m.division)o2d[m.office]=m.division;});
  var curD=scope.indexOf('d:')===0?scope.slice(2):scope.indexOf('o:')===0?o2d[scope.slice(2)]:'';
  var PER=[['all','전체 기간'],['today','오늘'],['week','이번 주'],['month','이번 달']];
  h+='<div class="chiprow per"><span class="lb">기간</span>'+PER.map(function(p){var on=(S.period||'all')===p[0];return '<button type="button" class="chip'+(on?' on':'')+'" data-act="period" data-v="'+p[0]+'" aria-pressed="'+on+'">'+p[1]+'</button>';}).join('')+'</div>';
  h+='<div class="scope"><div class="chiprow"><span class="lb">사업부</span>'+chip('all','전체')+
    Object.keys(divs).sort(function(a,b){var o=['서울3','서울4','지방3','지방4','폴라리스'];var x=o.indexOf(a),y=o.indexOf(b);return (x<0?99:x)-(y<0?99:y)||a.localeCompare(b);}).map(function(d){return chip('d:'+d,d);}).join('')+
    '<span class="sp"></span><button type="button" class="btn btn-ghost" data-act="reloadStats">새로고침</button></div>';
  if(curD){h+='<div class="chiprow sub-scope"><span class="lb">'+esc(curD)+' 사무소</span>'+chip('d:'+curD,'전체')+
    Object.keys(o2d).filter(function(o){return o2d[o]===curD;}).sort().map(function(o){return chip('o:'+o,o);}).join('')+'</div>';}
  h+='</div>';
  h+=vTrend(inScope);
  var tr=S.tools.filter(function(t){return !t.owner;}).map(function(t){return {t:t,f:sum('fav_now',t.id),b:sum('basket',t.id),o:sum('open',t.id)+sum('present',t.id)};});
  tr.sort(function(a,b){return (b.b-a.b)||(b.o-a.o)||(b.f-a.f);});
  var byKind={};tr.forEach(function(r){var fk=r.t.kind;byKind[fk]=(byKind[fk]||0)+r.b*2+r.f;});
  var topKind=Object.keys(byKind).sort(function(a,b){return byKind[b]-byKind[a];})[0];
  if(topKind&&byKind[topKind]>0)h+='<div class="dir"><b>방향</b><span>"'+(KLBL[topKind]||topKind)+'" 자료가 가장 많이 즐겨찾기되고 제안서에 담겼어요. 다음 자료도 이 형태로 만들면 좋습니다.</span></div>';
  h+='<div class="k3"><div class="kc"><div class="lab">사용한 사람</div><div class="big">'+people+'<small>/ '+total+'명'+(total?' · '+pct+'%':'')+'</small></div><div class="prog"><i style="width:'+Math.min(pct,100)+'%"></i></div>'+(total?'':'<div class="muted" style="font-size:13px">계정에 명단을 넣으면 비율이 나옵니다</div>')+'<div class="muted" style="font-size:12px">* 개인별 기록은 보지 않습니다</div></div>'+
    '<button type="button" class="kc kbtn'+(S.statFocus==='o'?' on':'')+'" data-act="statFocus" data-v="o"><div class="lab" style="color:#3B6FD4">'+I.arrow+' 꺼내 쓰기</div><div class="big">'+(sum('open')+sum('present'))+'</div><div class="muted" style="font-size:13px">혼자 '+sum('open')+' · 원장님께 '+sum('present')+' · <u>자료별 보기</u></div></button>'+
    '<button type="button" class="kc kbtn'+(S.statFocus==='f'?' on':'')+'" data-act="statFocus" data-v="f"><div class="lab gold">★ 즐겨찾기</div><div class="big">'+sum('fav_now')+'</div><div class="muted" style="font-size:13px">지금 즐겨찾기 돼 있는 수 · <u>자료별 보기</u></div></button>'+
    '<button type="button" class="kc kbtn'+(S.statFocus==='b'?' on':'')+'" data-act="statFocus" data-v="b"><div class="lab red">'+I.bag+' 제안서에 담기</div><div class="big">'+sum('basket')+'</div><div class="muted" style="font-size:13px">담은 횟수(누적) · <u>자료별 보기</u></div></button></div>';
  if(S.statFocus){var fk=S.statFocus,FN={f:'fav_now',b:'basket'};
    function fv(id){return fk==='o'?sum('open',id)+sum('present',id):sum(FN[fk],id);}
    var tot=fv(undefined);
    var fl=S.tools.map(function(t){return {t:t,v:fv(t.id),a:sum('open',t.id),p:sum('present',t.id)};}).filter(function(r){return r.v>0;}).sort(function(a,b){return b.v-a.v;});
    h+='<section class="sdet"><div class="sdet-h"><b>'+(fk==='f'?'★ 즐겨찾기':fk==='o'?'꺼내 쓰기':'제안서에 담기')+' · 자료별</b><span class="muted">'+fl.length+'개 자료 · 합계 '+tot+'회</span><button type="button" class="btn btn-ghost" data-act="statFocus" data-v="">닫기</button></div>';
    if(!fl.length)h+='<div class="muted" style="padding:14px 4px">아직 기록이 없어요.</div>';
    fl.forEach(function(r,i){var pc=tot?Math.round(r.v/tot*100):0;
      h+='<div class="sdet-r"><span class="no">'+(i+1)+'</span><span class="nm">'+esc(cleanName(r.t.name))+'<small>'+esc(KLBL[r.t.kind]||'')+'</small></span><span class="t"><i style="width:'+pc+'%;background:'+(fk==='f'?'#D9B25F':fk==='o'?'#3B6FD4':'#C2410C')+'"></i></span><span class="v">'+(fk==='o'?'혼자 '+r.a+' · 원장님께 '+r.p:r.v+'회 · '+pc+'%')+'</span></div>';});
    h+='</section>';}
  var mo=Math.max(1,Math.max.apply(null,tr.map(function(r){return r.o;}).concat([0]))),mb=Math.max(1,Math.max.apply(null,tr.map(function(r){return r.b;}).concat([0]))),mf=Math.max(1,Math.max.apply(null,tr.map(function(r){return r.f;}).concat([0])));
  h+='<section class="blk"><h2>자료별 순위 <span class="muted" style="font-size:14px;font-weight:500">· 제안서에 담긴 순</span></h2><div class="rank">';
  tr.forEach(function(r,i){h+='<div class="ri'+(i<3&&(r.b||r.f)?' top':'')+'"><span class="no">'+(i+1)+'</span><div style="min-width:0"><div class="nm">'+esc(r.t.name)+(r.t.active?'':' <span class="muted" style="font-weight:500">(숨김)</span>')+'</div><div class="kd">'+(KLBL[r.t.kind]||'')+' · '+esc(r.t.tags.map(areaLabel).join('·')||'전체')+'</div></div><div class="bars">'+
    '<div class="bar2" title="꺼내 쓰기 (혼자+원장님께)"><span style="color:#3B6FD4">'+I.arrow+'</span><span class="t"><i style="width:'+(r.o/mo*100)+'%;background:#3B6FD4"></i></span><span class="v">'+r.o+'</span></div>'+
    '<div class="bar2" title="제안서에 담기"><span class="red">'+I.bag+'</span><span class="t"><i style="width:'+(r.b/mb*100)+'%;background:#C2410C"></i></span><span class="v">'+r.b+'</span></div>'+
    '<div class="bar2"><span class="gold">★</span><span class="t"><i style="width:'+(r.f/mf*100)+'%;background:#D9B25F"></i></span><span class="v">'+r.f+'</span></div></div></div>';});
  h+='</div></section>';
  /* 개인 업로드: 공식 자료와 따로 집계, 올린 사람은 사무소만 표시 */
  var pl=Object.keys(PERS).map(function(id){var t=PERS[id],own=(mem.filter(function(m){return m.id===t.owner;})[0]||{});return {t:t,office:own.office||'-',o:sum('open',id),p:sum('present',id)};});
  if(pl.length){pl.sort(function(a,b){return (b.p-a.p)||(b.o-a.o);});
    var po=pl.reduce(function(a,r){return a+r.o;},0),pp=pl.reduce(function(a,r){return a+r.p;},0);
    h+='<section class="blk pers"><h2>개인 업로드 <span class="muted" style="font-size:14px;font-weight:500">· 담당자가 직접 올린 자료 (공식 순위와 따로 집계)</span></h2>'+
      '<div class="pk"><div><span>올린 자료</span><b>'+pl.length+'</b></div><div><span>혼자 꺼내 쓰기</span><b>'+po+'</b></div><div><span>원장님께</span><b>'+pp+'</b></div></div><div class="rank">'+
      pl.slice(0,10).map(function(r,i){return '<div class="pr-row"><span class="no">'+(i+1)+'</span><span class="nm">'+esc(r.t.name)+'</span><span class="muted">'+esc(r.office)+' · 혼자 '+r.o+' · 원장님께 '+r.p+'</span><button type="button" class="pr-btn" data-act="promote" data-v="'+r.t.id+'">공식으로 올리기</button></div>';}).join('')+'</div></section>';}
  var spread=tr.filter(function(r){return r.b>=1;}),tidy=tr.filter(function(r){return r.t.active&&!r.f&&!r.b&&rows.length;});
  var ra={};reqs.forEach(function(q){var k=areaLabel(q.place)||'기타';ra[k]=(ra[k]||0)+1;});
  var waiting=reqs.filter(function(q){return q.status==='접수';}).length;
  function names(list){return list.slice(0,3).map(function(r){return esc(cleanName(r.t.name));}).join(' · ')+(list.length>3?' 외 '+(list.length-3)+'개':'');}
  h+='<section class="blk"><h2>다음에 할 일</h2><div class="ins">'+
    '<div class="ic"><h3>확산 <span>'+spread.length+'</span></h3>'+(spread.length?names(spread)+'<small>성공사례로 정리할 후보</small>':'<small>제안서에 담긴 자료가 생기면 여기에 나와요</small>')+'</div>'+
    '<div class="ic"><h3>정리 <span>'+tidy.length+'</span></h3>'+(tidy.length?names(tidy)+'<small>안내가 필요한지, 빼도 되는지 확인</small>':'<small>쓰이지 않는 자료가 없어요</small>')+'</div>'+
    '<div class="ic"><h3>새 자료 <span>'+reqs.length+'</span></h3>'+(reqs.length?Object.keys(ra).map(function(k){return esc(k)+' '+ra[k]+'건';}).join(' · ')+'<small>다음 달 공략 자료 후보</small>':'<small>들어온 자료 요청이 없어요</small>')+'</div>'+
    '<button type="button" class="ic" data-act="goReqs"><h3>요청 대기 <span>'+waiting+'</span></h3>'+(waiting?'접수 상태 요청이 '+waiting+'건 있어요':'기다리는 요청이 없어요')+'<small>자료 관리 → 자료 요청 확인하기</small></button>'+
    '</div></section>';
  return h;
}
/* 사용 추이 그래프: 꺼내 쓰기 · 담기 · 즐겨찾기 (일별, 62일 넘으면 월별) */
var TR=[{k:'o',l:'꺼내 쓰기',c:'#3B6FD4',t:['open','present']},{k:'b',l:'제안서 담기',c:'#D9622B',t:['basket']},{k:'f',l:'즐겨찾기',c:'#2FA37A',t:['fav']}];
function vTrend(inScope){
  if(!LIVE)return '';
  if(S.daily==null)return '<section class="trend"><div class="tr-h"><b>사용 추이</b></div><div class="muted" style="font-size:13px;padding:10px 0">그래프를 보려면 Supabase에서 추이용 SQL(supabase/daily.sql)을 한 번 실행해 주세요.</div></section>';
  var rows=S.daily.filter(inScope),end=new Date();end.setHours(0,0,0,0);
  var f=periodFrom(),start=f?new Date(f):null;
  if(!start){start=rows.reduce(function(m,r){var d=new Date(r.day+'T00:00:00');return !m||d<m?d:m;},null)||new Date(end);}
  if((S.period||'all')==='today'){start=new Date(end);start.setDate(start.getDate()-6);}
  var days=Math.round((end-start)/864e5)+1,byM=days>62,keys=[],idx={};
  function key(d){return byM?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'):d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  for(var d=new Date(start);d<=end;d.setDate(d.getDate()+1)){var k=key(d);if(idx[k]==null){idx[k]=keys.length;keys.push(k);}}
  var val=TR.map(function(){return keys.map(function(){return 0;});});
  rows.forEach(function(r){var i=idx[byM?r.day.slice(0,7):r.day];if(i==null)return;TR.forEach(function(s,si){if(s.t.indexOf(r.type)>=0)val[si][i]+=Number(r.cnt);});});
  var mx=Math.max(1,Math.max.apply(null,val.map(function(v){return Math.max.apply(null,v);})));
  var W=1000,H=200,L=36,Rr=96,T=12,B=26,n=keys.length,xs=function(i){return L+(n<2?(W-L-Rr)/2:i*(W-L-Rr)/(n-1));},ys=function(v){return T+(H-T-B)*(1-v/mx);};
  var g='<svg viewBox="0 0 '+W+' '+H+'" class="tr-svg" role="img" aria-label="사용 추이 그래프">';
  [0,.5,1].forEach(function(p){var y=ys(mx*p);g+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+y+'" y2="'+y+'" class="gl"/><text x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end" class="ax">'+Math.round(mx*p)+'</text>';});
  var step=Math.max(1,Math.ceil(n/8));keys.forEach(function(k,i){if(i%step===0||i===n-1)g+='<text x="'+xs(i)+'" y="'+(H-6)+'" text-anchor="middle" class="ax">'+(byM?k.slice(2).replace('-','.'):k.slice(5).replace('-','/'))+'</text>';});
  TR.forEach(function(s,si){var pts=val[si].map(function(v,i){return xs(i)+','+ys(v);}).join(' ');
    g+='<polyline points="'+pts+'" fill="none" stroke="'+s.c+'" stroke-width="2" stroke-linejoin="round"/>';
    val[si].forEach(function(v,i){if(v)g+='<circle cx="'+xs(i)+'" cy="'+ys(v)+'" r="4" fill="'+s.c+'" stroke="#fff" stroke-width="2"/>';});
});
  var lab=TR.map(function(s,si){return {l:s.l,y:ys(val[si][n-1])+4};}).sort(function(a,b){return a.y-b.y;});
  for(var j=1;j<lab.length;j++)if(lab[j].y-lab[j-1].y<15)lab[j].y=lab[j-1].y+15;
  lab.forEach(function(o){g+='<text x="'+(W-Rr+10)+'" y="'+o.y+'" class="dl">'+o.l+'</text>';});
  keys.forEach(function(k,i){var x=xs(i),w=Math.max(8,(W-L-Rr)/Math.max(1,n));g+='<rect x="'+(x-w/2)+'" y="'+T+'" width="'+w+'" height="'+(H-T-B)+'" fill="transparent"><title>'+k+'\n'+TR.map(function(s,si){return s.l+' '+val[si][i]+'회';}).join('\n')+'</title></rect>';});
  g+='</svg>';
  var tot=TR.map(function(s,si){return val[si].reduce(function(a,b){return a+b;},0);});
  return '<section class="trend"><div class="tr-h"><b>사용 추이</b><span class="muted">'+(byM?'월별':'일별')+' · 점에 마우스를 올리면 숫자가 보여요</span><span class="tr-lg">'+TR.map(function(s,si){return '<span><i style="background:'+s.c+'"></i>'+s.l+' '+tot[si]+'</span>';}).join('')+'</span></div>'+g+'</section>';
}
function periodFrom(){var p=S.period||'all',d=new Date();d.setHours(0,0,0,0);if(p==='all')return null;if(p==='week'){d.setDate(d.getDate()-((d.getDay()+6)%7));}if(p==='month')d.setDate(1);return d.toISOString();}
function kpi(v,l){return '<div class="kpi"><div class="v">'+v+'</div><div class="l">'+l+'</div></div>';}
function vToolAdmin(){
  var k=S.admKind||'all';
  var sf=S.admSrc||'all';
  var h='<div class="adm-search">'+I.search+'<input id="aq" type="search" value="'+esc(S.aq||'')+'" placeholder="자료 이름·설명으로 찾기" autocomplete="off" aria-label="자료 검색"></div>';
  h+='<div class="chiprow" style="margin-bottom:8px"><span class="lb" style="min-width:40px;font-size:13px;color:var(--muted)">출처</span>'+[{id:'all',l:'전체'}].concat(SRCS).concat([{id:'none',l:'미지정'}]).map(function(x){var n=x.id==='all'?S.tools.length:S.tools.filter(function(t){return x.id==='none'?!t.src:t.src===x.id;}).length,on=sf===x.id;return '<button type="button" class="chip'+(on?' on':'')+'" data-act="admSrc" data-v="'+x.id+'" aria-pressed="'+on+'">'+x.l+' '+n+'</button>';}).join('')+'</div><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div class="chiprow">';
  [{id:'all',label:'전체'}].concat(KINDS).forEach(function(n){
    var c=n.id==='all'?S.tools.length:S.tools.filter(function(t){return t.kind===n.id;}).length;
    h+='<button type="button" class="chip'+(k===n.id?' on':'')+'" data-act="admKind" data-v="'+n.id+'" aria-pressed="'+(k===n.id)+'">'+n.label+' '+c+'</button>';});
  h+='</div><div style="display:flex;gap:8px"><button type="button" class="btn btn-line" data-act="newContact" style="min-height:46px;padding:0 18px">+ 문의처(전화번호) 추가</button><button type="button" class="btn btn-primary" data-act="newTool" style="min-height:46px;padding:0 22px">+ 자료 추가</button></div></div>';
  return h+'<div id="adm-list">'+vAdmList()+'</div>';
}
function vAdmList(){
  var k=S.admKind||'all',sf=S.admSrc||'all',aq=(S.aq||'').trim();
  var list=S.tools.filter(function(t){return !t.owner&&(k==='all'||t.kind===k)&&(sf==='all'||(sf==='none'?!t.src:t.src===sf))&&(!aq||srchScore(t,aq)>0);});
  if(aq)list.sort(function(a,b){return srchScore(b,aq)-srchScore(a,aq);});
  if(!list.length)return '<div class="prompt muted">'+(aq?'"'+esc(aq)+'"에 맞는 자료가 없어요.':'이 종류로 등록된 자료가 없어요. "+ 자료 추가"로 올려보세요.')+'</div>';
  var h='<div class="mrows" role="list">';
  list.forEach(function(t){
    var op=t.file?(/\.pdf$/i.test(t.file)?'PDF':'파일'):t.url?'주소':'';
    h+='<div class="mrow'+(t.active?'':' off')+'" role="listitem"><span class="tag k-'+fmt(t)+'">'+(KLBL[t.kind]||'기타')+'</span>'+
      '<div class="mr-main"><div class="mr-nm">'+esc(t.name)+(t.month?' <span class="tag a-issue">이달의 주요 이슈</span>':'')+'</div>'+
      '<div class="mr-meta">'+(srcOf(t)?srcTag(t)+' · ':'<b style="color:#B4471B">출처 미지정</b> · ')+esc(t.tags.map(areaLabel).join('·')||'전체')+' · '+(t.doctor?'원장님용':'🔒 내부용')+' · '+FMT[fmt(t)]+' · 열기: '+(op||'<b style="color:#B4471B">주소 미등록</b>')+'</div></div>'+
      '<button type="button" class="vis-sw'+(t.active?' on':'')+'" data-act="toggleActive" data-v="'+t.id+'" aria-pressed="'+t.active+'"><span class="knob" aria-hidden="true"></span>'+(t.active?'보이기':'숨김')+'</button>'+
      '<button type="button" class="lnk" data-act="editTool" data-v="'+t.id+'">수정</button><button type="button" class="lnk del" data-act="delAsk" data-v="tool:'+t.id+'">삭제</button></div>';});
  return h+'</div>';
}
function vScriptAdmin(){
  var h='<div style="display:flex;justify-content:flex-end"><button type="button" class="btn btn-primary" data-act="newScript">+ 멘트 추가</button></div>';
  h+='<div class="tbl-box"><table><thead><tr><th>단계</th><th>구분</th><th>제목</th><th>문구</th><th>관련 툴</th><th></th></tr></thead><tbody>';
  S.scripts.forEach(function(m){var st=STAGES.filter(function(s){return s.id===m.stage;})[0];var t=m.tool?byId(m.tool):null;
    h+='<tr><td>'+esc(st?st.label:'')+'</td><td>'+(m.type==='obj'?'원장님 반응':'하는 말')+'</td><td>'+esc(m.title)+'</td><td style="max-width:320px;white-space:pre-line">'+esc(m.text.length>60?m.text.slice(0,60)+'…':m.text)+'</td><td>'+esc(t?t.name:'')+'</td>'+
    '<td style="white-space:nowrap"><button type="button" class="btn btn-line" data-act="editScript" data-v="'+m.id+'" style="min-height:36px">수정</button> <button type="button" class="btn btn-ghost" data-act="delAsk" data-v="script:'+m.id+'">삭제</button></td></tr>';});
  return h+'</tbody></table></div>';
}
function vContactAdmin(){
  var h='<div class="inbanner">담당자 개인 이름·휴대폰 대신 부서명과 대표번호만 넣어주세요.</div><div style="display:flex;justify-content:flex-end"><button type="button" class="btn btn-primary" data-act="newContact">+ 문의처 추가</button></div>';
  h+='<div class="tbl-box"><table><thead><tr><th>이럴 때</th><th>부서</th><th>연락처</th><th>분류</th><th></th></tr></thead><tbody>';
  S.contacts.filter(function(c){return !c.owner;}).forEach(function(c){h+='<tr><td>'+esc(c.topic)+'</td><td>'+esc(c.dept)+'</td><td>'+esc(c.tel)+'</td><td>'+esc(c.tags.map(areaLabel).join(', '))+'</td>'+
    '<td style="white-space:nowrap"><button type="button" class="btn btn-line" data-act="editContact" data-v="'+c.id+'" style="min-height:36px">수정</button> <button type="button" class="btn btn-ghost" data-act="delAsk" data-v="contact:'+c.id+'">삭제</button></td></tr>';});
  return h+'</tbody></table></div>';
}
function vReqs(){
  if(!S.reqs)return loading();
  var h='<div class="kan">';
  REQ_STATUS.forEach(function(st,si){
    var list=S.reqs.filter(function(r){return r.status===st;});
    h+='<div class="kcol"><h3>'+st+' <span>'+list.length+'</span></h3>';
    if(!list.length)h+='<div class="muted" style="font-size:13px;padding:8px 4px">없음</div>';
    list.forEach(function(r){
      h+='<div class="rq"><div style="white-space:pre-line">'+esc(r.body)+'</div><div class="m">'+esc(areaLabel(r.place)||'기타')+' · '+esc(r.office||'')+' · '+esc((r.created_at||'').slice(5,10).replace('-','.'))+'</div>'+
        '<div class="rq-acts">'+(si>0?'<button type="button" class="mini-btn" data-act="reqMove" data-v="'+r.id+':'+REQ_STATUS[si-1]+'">← '+REQ_STATUS[si-1]+'</button>':'<span></span>')+
        (si<REQ_STATUS.length-1?'<button type="button" class="mini-btn on" data-act="reqMove" data-v="'+r.id+':'+REQ_STATUS[si+1]+'">'+REQ_STATUS[si+1]+' →</button>':'')+'</div></div>';});
    h+='</div>';});
  return h+'</div>';
}
function vUsers(){
  var h='<div class="inbanner">사번·이름·소속은 개인정보입니다. 경인1사무소 시범 운영 범위로만 등록하고, 전사 확대는 IT·보안 확인 후 진행합니다.</div>'+
  '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end"><button type="button" class="btn btn-line" data-act="bulkUsers">명단 한 번에 넣기</button><button type="button" class="btn btn-primary" data-act="newUser">+ 계정 추가</button></div>';
  if(!S.members)return h+loading();
  h+='<div class="tbl-box"><table><thead><tr><th>사번</th><th>이름</th><th>사업부</th><th>사무소</th><th>권한</th><th></th></tr></thead><tbody>';
  S.members.forEach(function(m){h+='<tr><td>'+esc(m.emp_no)+'</td><td>'+esc(m.name)+'</td><td>'+esc(m.division)+'</td><td>'+esc(m.office)+'</td><td>'+(m.role==='admin'?'관리자':'MR')+'</td>'+
    '<td style="white-space:nowrap"><button type="button" class="btn btn-line" data-act="editUser" data-v="'+esc(m.emp_no)+'" style="min-height:36px">수정·비밀번호</button>'+(S.me&&m.emp_no===S.me.emp_no?'':' <button type="button" class="btn btn-ghost" data-act="delAsk" data-v="user:'+esc(m.emp_no)+'">삭제</button>')+'</td></tr>';});
  return h+'</tbody></table></div>';
}

/* 모달 */
function modalWrap(id,title,body,wide){
  return '<div class="modal-bg" data-act="closeModal"><form class="modal" id="'+id+'" role="dialog" aria-modal="true" aria-labelledby="'+id+'T"'+(wide?' style="max-width:680px"':'')+'><h2 id="'+id+'T">'+title+'</h2>'+body+
    '<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn btn-line" data-act="closeModal">취소</button><button type="submit" class="btn btn-primary"'+(S.busy?' disabled':'')+'>'+(S.busy?'저장 중…':'저장')+'</button></div></form></div>';
}
/* 앱 추가 안내: 휴대폰에서만, 이미 앱(홈 화면)으로 실행 중이면 숨김 */
/* 이달의 주요 이슈 줄이 넘치면: 천천히 오른쪽 끝까지 갔다가 잠깐 쉬고 왼쪽으로 되돌아오는 왕복 흐름.
   마우스를 올리거나 손가락을 대면 멈추고, 그 상태에서 직접 옆으로 밀거나(트랙패드·드래그) 휠로 움직일 수 있음 */
var mq={pos:0,dir:1,wait:0,hold:false,last:0,raf:0};
function stripFx(){
  var st=document.querySelector('.issue-strip'),it=st&&st.querySelector('.is-items');if(!it)return;
  var max=it.scrollWidth-it.clientWidth;st.classList.toggle('ovf',max>4);
  if(max<=4)return;
  it.scrollLeft=Math.min(mq.pos,max);
  if(it._mq)return;it._mq=1;
  mq.hold=it.matches(':hover');
  it.addEventListener('pointerenter',function(){mq.hold=true;});
  it.addEventListener('pointerleave',function(){mq.hold=false;mq.pos=it.scrollLeft;mq.wait=600;});
  it.addEventListener('touchstart',function(){mq.hold=true;},{passive:true});
  it.addEventListener('touchend',function(){setTimeout(function(){mq.hold=false;mq.pos=it.scrollLeft;},2500);},{passive:true});
  it.addEventListener('scroll',function(){if(mq.hold)mq.pos=it.scrollLeft;},{passive:true});
  /* 마우스로 잡고 끌기 */
  var dx=null,sl=0;it.addEventListener('mousedown',function(e){if(e.target.closest('button'))return;dx=e.clientX;sl=it.scrollLeft;it.classList.add('drag');});
  window.addEventListener('mousemove',function(e){if(dx!==null){it.scrollLeft=sl-(e.clientX-dx);}});
  window.addEventListener('mouseup',function(){if(dx!==null){dx=null;it.classList.remove('drag');mq.pos=it.scrollLeft;}});
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(!mq.raf)mq.raf=requestAnimationFrame(tick);
}
function tick(ts){
  mq.raf=requestAnimationFrame(tick);
  var it=document.querySelector('.issue-strip .is-items');var dt=mq.last?Math.min(64,ts-mq.last):16;mq.last=ts;
  if(!it||mq.hold)return;var max=it.scrollWidth-it.clientWidth;if(max<=4)return;
  if(mq.wait>0){mq.wait-=dt;return;}
  mq.pos+=mq.dir*dt*0.035;
  if(mq.pos>=max){mq.pos=max;mq.dir=-1;mq.wait=1800;}else if(mq.pos<=0){mq.pos=0;mq.dir=1;mq.wait=1800;}
  it.scrollLeft=mq.pos;
}
/* 개인 제작 자료를 담을 때 하루 한 번: 수치 확인 메모 */
var ownTimer=0;
function ownTip(t){
  if(!t||t.src!=='own')return;var d=new Date().toISOString().slice(0,10);
  try{if(localStorage.getItem('daisso_own_tip')===d)return;localStorage.setItem('daisso_own_tip',d);}catch(e){}
  S.ownTip=true;clearTimeout(ownTimer);ownTimer=setTimeout(function(){S.ownTip=false;render();},5000);
}
/* 로그인 예시: 입력칸 안 안내 문구 바로 뒤에 연하게. 칸이 좁으면 제목 옆에 표시 */
function placeEx(){
  var inp=document.getElementById('empId');if(!inp)return;var wrap=inp.parentNode,ex=wrap.querySelector('.in-ex');if(!ex)return;
  var cs=getComputedStyle(inp),c=placeEx.c||(placeEx.c=document.createElement('canvas').getContext('2d'));
  c.font=cs.fontWeight+' '+getComputedStyle(inp,'::placeholder').fontSize+' '+cs.fontFamily;
  var left=parseFloat(cs.paddingLeft)+c.measureText(inp.placeholder).width+8;ex.style.left=left+'px';
  var es=getComputedStyle(ex);c.font=es.fontWeight+' '+es.fontSize+' '+cs.fontFamily;var exW=c.measureText(ex.textContent).width;
  var fit=left+exW<=inp.clientWidth-8;wrap.closest('.fg').classList.toggle('ex-in',fit);
}
function dockUp(){var d=document.querySelector('.bk-dock.solo'),b=document.querySelector('.basket-bar');if(d&&b)d.style.bottom=(b.offsetHeight+10)+'px';}
window.addEventListener('resize',function(){placeEx();dockUp();});
function showInstall(){return true;}
function vModal(){
  var m=S.modal;if(!m)return '';
  if(m==='install'){
    return '<div class="modal-bg" data-act="closeModal"><div class="modal inst-m" role="dialog" aria-modal="true" aria-labelledby="inT"><div class="inst-top"><h2 id="inT">📱 앱처럼 설치하기</h2><button type="button" class="inst-x" data-act="closeModal" aria-label="닫기">✕</button></div>'+
      '<div class="inst-hero"><div class="inst-app"><span class="inst-ico"><img src="/icons/icon-192.png" alt=""></span><b>일만사 다있소</b></div><p>설치하면 휴대폰 홈 화면에 <b>이 아이콘</b>이 생겨요.<br>누르면 앱처럼 바로 열립니다.</p></div>'+
      '<div class="inst-cols"><div><h3>🍎 아이폰 (Safari)</h3><ol><li>아래 <b>공유 버튼</b>(네모에서 위로 화살표)을 눌러요</li><li>아래로 내려 <b>"홈 화면에 추가"</b>를 눌러요</li><li><b>추가</b>를 누르면 완료</li></ol></div>'+
      '<div><h3>🤖 안드로이드 (Chrome)</h3><ol><li>오른쪽 위 <b>점 3개(⋮)</b> 메뉴를 눌러요</li><li><b>"앱 설치"</b> 또는 <b>"홈 화면에 추가"</b>를 눌러요</li><li><b>설치</b>를 누르면 완료</li></ol></div></div>'+
      '<div class="inst-foot"><p class="tip">💡 아이콘이 예전 그대로면 지우고 다시 추가해 보세요.</p><button type="button" class="btn btn-primary" data-act="closeModal">확인</button></div></div></div>';
  }
  if(m==='req'){
    return modalWrap('reqForm','툴 요청하기','<div class="fg"><label class="lb" for="reqText">어떤 툴이나 자료가 필요한가요?<span style="display:block;margin-top:4px;font-size:14px;font-weight:500;color:#6B778C">쓰고 계신 툴은 공유해 주시면 반영하겠습니다.</span></label><textarea id="reqText" class="field" maxlength="1000" placeholder="예: 투석 환자가 많은 의원에 보여줄 수익 계산&#10;쓰고 계신 툴은 링크나 파일 위치를 적어주세요"></textarea></div>'+
      '<div class="fg"><label class="lb" for="reqArea">어디 갈 때 쓰나요?</label><select id="reqArea" class="field">'+PLACES.filter(function(p){return p.id!=='all';}).map(function(a){return '<option value="'+a.id+'">'+a.label+'</option>';}).join('')+'</select></div>');
  }
  if(m==='print'){
    var pl=clinicList(),okN=pl.filter(isPrintable).length,selN=pl.filter(function(t){return S.printSel[t.id];}).length;
    var ph='<div class="modal-bg" data-act="closeModal"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="prT"><h2 id="prT">제안자료 인쇄</h2>'+
      '<p class="muted" style="margin:0;font-size:14px">담긴 자료 중 PDF·이미지 자료를 골라 한 번에 인쇄합니다. 웹 툴은 새 창에서 열어 인쇄해 주세요.</p>';
    if(!pl.length)ph+='<div class="prompt muted">제안서에 담긴 자료가 없어요.</div>';
    else{
      ph+='<div class="pr-list">';
      pl.forEach(function(t,i){var ok=isPrintable(t);
        ph+='<label class="pr-row'+(ok?'':' off')+'"><input type="checkbox" data-print="'+t.id+'"'+(ok&&S.printSel[t.id]?' checked':'')+(ok?'':' disabled')+'><span class="num">'+(i+1)+'</span><span class="nm">'+esc(cleanName(t.name))+'</span><span class="muted" style="font-size:13px;margin-left:auto">'+(ok?(/\.pdf$/i.test(t.file)?'PDF':'이미지'):'웹 툴 · 인쇄 불가')+'</span></label>';});
      ph+='</div>';
    }
    if(S.printUrl)ph+='<p class="muted" style="margin:0;font-size:13px">인쇄 창이 뜨지 않으면 <a href="'+S.printUrl+'" target="_blank" rel="noopener">합친 PDF 열기</a>에서 인쇄하세요.</p>';
    ph+='<div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap">'+
      (okN?'<button type="button" class="btn btn-line" data-act="printAll">'+(selN===okN?'전체 해제':'전체 선택')+'</button>':'<span></span>')+
      '<div style="display:flex;gap:8px"><button type="button" class="btn btn-line" data-act="closeModal">닫기</button>'+
      '<button type="button" class="btn btn-primary" data-act="printGo"'+(selN&&!S.busy?'':' disabled')+'>'+I.print+(S.busy?'준비 중…':'선택한 '+selN+'개 인쇄')+'</button></div></div></div></div>';
    return ph;
  }
  if(m==='bkEdit'){
    var bh='<div class="modal-bg" data-act="closeModal"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="bkT"><h2 id="bkT">제안서 수정</h2>';
    if(!S.basket.length){bh+='<p class="muted" style="margin:0">담은 자료가 없어서 지금은 원장님 화면용 자료를 모두 보여주고 있어요. "자료 더 담기"로 보여드릴 자료만 골라보세요.</p>';}
    else{bh+='<p class="muted" style="margin:0;font-size:14px">순서를 바꾸거나 뺄 수 있어요. 위에서부터 차례로 나옵니다.</p><div class="basket-list">';
      S.basket.forEach(function(id,i){var t=byId(id);if(!t)return;
        bh+='<div class="bk-row"><span class="num">'+(i+1)+'</span><span class="nm">'+esc(cleanName(t.name))+'</span>'+
          '<button type="button" class="icon-btn" data-act="bkUp" data-v="'+i+'" aria-label="위로"'+(i===0?' disabled':'')+'>'+I.up+'</button>'+
          '<button type="button" class="icon-btn" data-act="bkDown" data-v="'+i+'" aria-label="아래로"'+(i===S.basket.length-1?' disabled':'')+'>'+I.down+'</button>'+
          '<button type="button" class="icon-btn" data-act="basket" data-v="'+id+'" aria-label="빼기">'+I.x+'</button></div>';});
      bh+='</div>';}
    return bh+'<div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap"><button type="button" class="btn btn-line" data-act="addMore">+ 자료 더 담기</button><button type="button" class="btn btn-primary" data-act="closeModal">완료</button></div></div></div>';
  }
  if(m==='pw'){
    return modalWrap('pwForm','비밀번호 변경','<div class="fg"><label class="lb" for="pw1">새 비밀번호 (6자 이상)</label><input id="pw1" class="field" type="password" autocomplete="new-password"></div>'+
      '<div class="fg"><label class="lb" for="pw2">한 번 더</label><input id="pw2" class="field" type="password" autocomplete="new-password"></div>');
  }
  if(m==='tool'){
    var t=S.edit?byId(S.edit):null;
    var v=t||{name:'',kind:'tool',tags:[],month:false,doctor:true,by:'',desc:'',pub:'',url:'',file:'',active:true};
    return modalWrap('toolForm',t?'툴 수정':'새 툴 등록','<div class="form-grid">'+
      '<div class="fg full"><label class="lb" for="fName">이름</label><input id="fName" class="field" value="'+esc(v.name)+'"></div>'+
      '<div class="fg"><label class="lb" for="fSrc">출처</label><select id="fSrc" class="field"><option value="">선택 안 함</option>'+SRCS.map(function(x){return '<option value="'+x.id+'"'+(v.src===x.id?' selected':'')+'>'+x.l+'</option>';}).join('')+'</select></div>'+
      '<div class="fg"><label class="lb" for="fKind">종류</label><select id="fKind" class="field">'+KINDS.map(function(k){return '<option value="'+k.id+'"'+(v.kind===k.id?' selected':'')+'>'+k.label+(k.sub?' ('+k.sub+')':'')+'</option>';}).join('')+'</select></div>'+
      '<div class="fg full"><label class="lb" for="fUrl">주소</label><input id="fUrl" class="field" value="'+esc(v.url)+'" placeholder="https:// 로 시작하는 주소"></div>'+
      '<div class="fg full"><label class="lb" for="fFile">또는 파일 올리기 (PDF·이미지·HTML)</label><input id="fFile" class="field" type="file" accept=".pdf,.html,.htm,image/*" style="padding:10px"'+(LIVE?'':' disabled')+'>'+
        (v.file?'<span class="muted" style="font-size:13px">지금 등록된 파일: '+esc(v.file.replace(/^\d+-/,''))+' · 새 파일을 고르면 바뀝니다</span>':'')+(LIVE?'':'<span class="muted" style="font-size:13px">미리보기 모드에서는 파일을 올릴 수 없어요</span>')+'</div>'+
      '<div class="fg full"><label class="lb" for="fDesc">MR에게 보이는 설명</label><input id="fDesc" class="field" value="'+esc(v.desc)+'"></div>'+
      '<div class="fg full"><span class="lb">어디 갈 때 쓰나요? (여러 개 선택)</span><div class="checks">'+placeOptions(v.tags)+'</div></div>'+
      '<div class="fg full"><div class="checks"><label class="chk"><input id="fMonth" type="checkbox"'+(v.month?' checked':'')+'> 이달의 주요 이슈에 올리기</label>'+
      '<label class="chk"><input id="fDoc" type="checkbox"'+(v.doctor?' checked':'')+'> 원장님께 보여드려도 돼요 (거래처 모드에 나옴)</label>'+
      (S.hasPc?'<label class="chk"><input id="fPc" type="checkbox"'+(v.pc?' checked':'')+'> PC 화면용 (휴대폰 제안 모드에서는 안내 먼저)</label>':'')+
      '<label class="chk"><input id="fActive" type="checkbox"'+(v.active?' checked':'')+'> MR 화면에 보이기</label></div></div>'+
      '<div class="fg full"><label class="lb" for="fPub">원장님께 보이는 설명</label><input id="fPub" class="field" value="'+esc(v.pub)+'" placeholder="거래처 모드 카드에 나오는 문장. 비우면 위 설명을 씁니다"></div></div>',true);
  }
  if(m==='my'){
    var mt=S.edit?byId(S.edit):null,mv=mt||{name:'',url:'',file:'',desc:'',doctor:true};
    return modalWrap('myForm',mt?'✏️ 내 자료 수정':'✏️ 내 자료 올리기','<div class="form-grid">'+
      '<div class="fg full"><label class="lb" for="myName">이름</label><input id="myName" class="field" value="'+esc(mv.name)+'" placeholder="예: B의원 맞춤 수익 계산표"></div>'+
      '<div class="fg full"><label class="lb" for="myFile">파일 (PDF·이미지·HTML · 10MB, 10개까지)</label><input id="myFile" class="field" type="file" accept=".pdf,.html,.htm,image/*" style="padding:10px">'+
        (mv.file?'<span class="muted" style="font-size:13px">지금 파일: '+esc(mv.file.replace(/^.*\//,'').replace(/^\d+-/,''))+' · 새 파일을 고르면 바뀝니다</span>':'')+'</div>'+
      '<div class="fg full"><label class="lb" for="myUrl">또는 링크</label><input id="myUrl" class="field" value="'+esc(mv.url)+'" placeholder="https://"><small class="my-tip">💡 홈페이지나 큰 파일은 드라이브에 올리고 <b>공유 링크</b>를 넣어주세요. 링크는 용량을 차지하지 않아요.</small></div>'+
      '<div class="fg full"><label class="lb" for="myDesc">한 줄 설명 (선택)</label><input id="myDesc" class="field" value="'+esc(mv.desc)+'" placeholder="언제 쓰는 자료인지"></div>'+
      '<div class="fg full"><label class="chk"><input id="myDoc" type="checkbox"'+(mv.doctor?' checked':'')+'> 원장님께 보여드려도 돼요 (제안서에 담기 가능)</label></div>'+
      '<div class="fg full"><div class="mine-note">'+(isOfficeAcct()?'✏️ 사무소 자료는 이 사무소명으로 로그인한 사람 모두가 보고 고칠 수 있어요. 개인 정보는 넣지 마세요. 관리자는 자료 이름을 볼 수 있습니다.':'✏️ 내 자료는 나만 볼 수 있어요. 다만 관리자는 자료 이름을 볼 수 있습니다.')+'</div></div></div>');
  }
  if(m==='script'){
    var sc=S.edit?S.scripts.filter(function(x){return x.id===S.edit;})[0]:null;
    var w=sc||{stage:'s1',type:'base',title:'',text:'',tool:null};
    return modalWrap('scriptForm',sc?'멘트 수정':'멘트 추가','<div class="form-grid">'+
      '<div class="fg"><label class="lb" for="mStage">단계</label><select id="mStage" class="field">'+STAGES.map(function(s){return '<option value="'+s.id+'"'+(w.stage===s.id?' selected':'')+'>'+s.no+' · '+s.label+'</option>';}).join('')+'</select></div>'+
      '<div class="fg"><label class="lb" for="mType">구분</label><select id="mType" class="field"><option value="base"'+(w.type==='base'?' selected':'')+'>이 단계에서 하는 말</option><option value="obj"'+(w.type==='obj'?' selected':'')+'>원장님이 이렇게 말하면</option></select></div>'+
      '<div class="fg full"><label class="lb" for="mTitle">제목 (원장님 반응이면 원장님 말 그대로)</label><input id="mTitle" class="field" value="'+esc(w.title)+'"></div>'+
      '<div class="fg full"><label class="lb" for="mText">멘트</label><textarea id="mText" class="field" style="min-height:160px">'+esc(w.text)+'</textarea></div>'+
      '<div class="fg full"><label class="lb" for="mTool">같이 열 툴 (선택)</label><select id="mTool" class="field"><option value="">없음</option>'+S.tools.map(function(t){return '<option value="'+t.id+'"'+(w.tool===t.id?' selected':'')+'>'+esc(t.name)+'</option>';}).join('')+'</select></div></div>',true);
  }
  if(m==='contact'){
    var c=S.edit?S.contacts.filter(function(x){return x.id===S.edit;})[0]:null;
    var cv=c||{topic:'',dept:'',tel:'',tags:['new','keep']};
    return modalWrap('contactForm',S.myC?(c?'내 연락처 수정':'내 연락처 추가'):(c?'문의처 수정':'문의처 추가'),
      '<div class="fg"><label class="lb" for="cTopic">이럴 때</label><input id="cTopic" class="field" value="'+esc(cv.topic)+'" placeholder="예: 청구 기준·수가 문의"></div>'+
      '<div class="fg"><label class="lb" for="cDept">부서</label><input id="cDept" class="field" value="'+esc(cv.dept)+'"></div>'+
      '<div class="fg"><label class="lb" for="cTel">대표번호</label><input id="cTel" class="field" value="'+esc(cv.tel)+'"></div>'+
      (S.myC?'<div class="mine-note">나만 보는 연락처예요. 개인 휴대폰 번호는 꼭 필요할 때만 넣어주세요.</div>':'<div class="fg"><span class="lb">어디 갈 때 필요한가요?</span><div class="checks">'+placeOptions(cv.tags)+'</div></div>'));
  }
  if(m==='user'){
    var u=S.edit?(S.members||[]).filter(function(x){return x.emp_no===S.edit;})[0]:null;
    var uv=u||{emp_no:'',name:'',division:'',office:'경인1사무소',role:'mr'};
    return modalWrap('userForm',u?'계정 수정':'계정 추가','<div class="form-grid">'+
      '<div class="fg"><label class="lb" for="uEmp">사번</label><input id="uEmp" class="field" value="'+esc(uv.emp_no)+'"'+(u?' readonly':'')+'></div>'+
      '<div class="fg"><label class="lb" for="uName">이름</label><input id="uName" class="field" value="'+esc(uv.name)+'"></div>'+
      '<div class="fg"><label class="lb" for="uDiv">사업부</label><input id="uDiv" class="field" value="'+esc(uv.division)+'"></div>'+
      '<div class="fg"><label class="lb" for="uOff">사무소</label><input id="uOff" class="field" value="'+esc(uv.office)+'"></div>'+
      '<div class="fg"><label class="lb" for="uRole">권한</label><select id="uRole" class="field"><option value="mr"'+(uv.role==='mr'?' selected':'')+'>MR</option><option value="admin"'+(uv.role==='admin'?' selected':'')+'>관리자</option></select></div>'+
      '<div class="fg"><label class="lb" for="uPw">관리자 비밀번호 (관리자 권한일 때만, 6자 이상)</label><input id="uPw" class="field" type="text" autocomplete="off"></div></div>',true);
  }
  if(m==='bulk'){
    return modalWrap('bulkForm','명단 한 번에 넣기','<p class="muted" style="margin:0;font-size:14px">엑셀에서 <b>사번, 이름, 사업부, 사무소</b> 네 칸을 순서대로 복사해 붙여넣으세요. 한 줄에 한 명입니다.</p>'+
      '<div class="fg"><label class="lb" for="bulkText">명단</label><textarea id="bulkText" class="field" style="min-height:200px;font-family:ui-monospace,monospace" placeholder="1234567	홍길동	[사업부]	경인1사무소"></textarea></div>',true);
  }
  if(m.indexOf('del:')===0){
    var p=m.slice(4).split(':'),kind=p[0],id=p.slice(1).join(':'),name='';
    if(kind==='tool'){var dt=byId(id);name=dt?dt.name:'';}
    if(kind==='script'){var ds=S.scripts.filter(function(x){return x.id===id;})[0];name=ds?ds.title:'';}
    if(kind==='contact'){var dc=S.contacts.filter(function(x){return x.id===id;})[0];name=dc?dc.topic:'';}
    if(kind==='user'){name='사번 '+id;}
    return '<div class="modal-bg" data-act="closeModal"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="delT"><h2 id="delT">"'+esc(name)+'"를 지울까요?</h2>'+
      '<p class="muted" style="margin:0">'+(kind==='tool'?'MR 화면에서 바로 사라지고 되돌릴 수 없습니다. 잠시 숨기기만 하려면 수정에서 "MR 화면에 보이기"를 끄세요.':kind==='user'?'이 계정으로 더 이상 로그인할 수 없습니다.':'바로 사라지고 되돌릴 수 없습니다.')+'</p>'+
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn btn-line" data-act="closeModal">취소</button><button type="button" class="btn btn-primary" data-act="delYes" data-v="'+esc(m.slice(4))+'">지우기</button></div></div></div>';
  }
  return '';
}

/* =====================================================================
   렌더
   ===================================================================== */
var app=document.getElementById('app');
function render(){
  SCACHE={};
  var a=document.activeElement,fid=a&&a.id,sel=null;
  try{sel=fid&&a.selectionStart!=null?[a.selectionStart,a.selectionEnd]:null;}catch(e){}
  var h;
  if(S.boot){h='<div class="login wrap"><div class="muted">불러오는 중…</div></div>';}
  else if(!S.uid){h=vLogin();}
  else{
    h=vHeader();
    if(S.mode==='clinic')h+=vClinic();
    else if(S.page==='admin'&&isAdmin())h+=vAdmin();
    else h+=vTools();
  }
  if(S.uid||!S.boot)h+=vModal();
  if(S.zoom)h+='<div class="zoom-ov" data-act="zoomClose" role="dialog" aria-label="크게 보기"><img src="'+esc(S.zoom)+'" alt=""><span class="zx">닫기 ✕</span></div>';
  if(S.ownTip)h+='<div class="own-tip" role="status"><span aria-hidden="true">✏️</span><span><b>개인 제작 자료예요</b> <span class="sep">·</span> 수치가 최신 기준인지 확인하고 보여주세요</span><button type="button" data-act="ownTipClose">확인</button><span class="tbar"></span></div>';
  if(S.toast)h+='<div class="toast" role="status">'+esc(S.toast)+'</div>';
  if(S.modal){var keep={};[].forEach.call(document.querySelectorAll('.modal input,.modal textarea,.modal select'),function(el){if(el.id&&el.type!=='file'&&el.type!=='checkbox')keep[el.id]=el.value;});}
  app.innerHTML=h;
  var hd=app.querySelector('header.top');document.documentElement.style.setProperty('--hh',(hd?hd.offsetHeight:0)+'px');
  if(S.modal&&keep){Object.keys(keep).forEach(function(id){var el=document.getElementById(id);if(el)el.value=keep[id];});}
  stripFx();
  syncFrames();setTimeout(syncFrames,450);placeEx();dockUp();setTimeout(dockUp,400);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(placeEx);
  if(fid){var el=document.getElementById(fid);if(el){el.focus();if(sel){try{el.setSelectionRange(sel[0],sel[1]);}catch(e){}}}}
}

/* ---------- 데이터 불러오기 ---------- */
async function afterLogin(uid){
  S.uid=uid;S.place='all';S.need='all';S.favOnly=false;S.q='';
  S.me=await api.profile(uid);
  var d=await api.loadAll();
  S.myOk=!!d.myOk;S.hasPc=!!d.hasPc;S.allTools=d.tools;S.tools=d.tools.filter(function(t){return !t.owner||t.owner===uid;});S.scripts=d.scripts;S.contacts=d.contacts.filter(function(c){return !c.owner||c.owner===uid;});
  S.favs={};d.favs.forEach(function(id){S.favs[id]=true;});
  try{var b=JSON.parse(sessionStorage.getItem('daisso_basket')||'[]');S.basket=b.filter(function(id){var t=byId(id);return t&&t.doctor;});}catch(e){}
  S.mode='prep';S.page='tools';
}
function saveBasket(){try{sessionStorage.setItem('daisso_basket',JSON.stringify(S.basket));}catch(e){}}
async function loadAdmin(){
  try{
    if((S.adminArea||'stats')==='stats'){var r=await Promise.all([api.stats(periodFrom()),api.requests(),api.members(),api.daily?api.daily(periodFrom()).catch(function(){return null;}):null]);S.stats=r[0];S.reqs=r[1];S.members=r[2];S.daily=r[3];}
    else{var r2=await Promise.all([api.requests(),api.members()]);S.reqs=r2[0];S.members=r2[1];}
  }catch(e){fail(e);}
  render();
}
async function openTool(t,inPlace){
  track(inPlace?'present':'open',t.id);
  if(!LIVE){if(!inPlace)say('미리보기 모드라 실제 툴은 열리지 않아요. 운영 버전에서는 새 탭에 툴만 열립니다.');return null;}
  if(t.url)return t.url;
  if(t.file&&isHtml(t.file))return await htmlView(t);
  if(t.file)return await api.fileUrl(t.file);
  if(!inPlace)say('아직 주소나 파일이 등록되지 않은 자료예요.');
  return null;
}
/* 올린 HTML 툴은 격리된 틀(sandbox) 안에서만 실행: 다있소 로그인 정보에 접근하지 못하게 */
var htmlCache={};
async function htmlView(t){
  if(htmlCache[t.file])return htmlCache[t.file];
  var src=await (await fetch(await api.fileUrl(t.file))).text();
  var page='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(t.name)+'</title><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style></head><body><iframe sandbox="allow-scripts allow-modals allow-popups allow-forms allow-downloads" srcdoc="'+esc(src)+'"></iframe></body></html>';
  return htmlCache[t.file]=URL.createObjectURL(new Blob([page],{type:'text/html'}));
}
/* 사이트가 다른 화면 안에서 열리는 걸 막았는지 확인 (결과는 기억해 둠) */
var frameOk={};
async function canFrame(url){
  if(!/^https?:/i.test(url)||url.indexOf(SUPABASE_URL)===0)return true;
  if(frameOk[url]!==undefined)return frameOk[url];
  try{var r=await fetch('/api/framecheck?url='+encodeURIComponent(url));var j=await r.json();frameOk[url]=j.embeddable!==false;}catch(e){frameOk[url]=true;}
  return frameOk[url];
}
/* 제안서 모드: 한 번 연 자료는 지우지 않고 뒤에 숨겨둠 → 다시 돌아오면 보던 자리 그대로 */
var FRAMES={};
function framePool(){var p=document.getElementById('fpool');if(!p){p=document.createElement('div');p.id='fpool';document.body.appendChild(p);}return p;}
function isNarrow(){return window.innerWidth<=640&&window.innerWidth<window.innerHeight;}
function pcGate(t){return !!(t&&t.pc&&isNarrow()&&!(S.pcOk&&S.pcOk[t.id]));}
function syncFrames(){
  var pool=framePool(),slot=document.getElementById('pslot'),t=S.present>=0?clinicList()[S.present]:null,cur=null;
  if(slot&&t&&S.presentUrl&&!S.presentBlocked){
    var f=FRAMES[t.id];
    if(!f){f=FRAMES[t.id]={url:S.presentUrl,el:document.createElement('iframe')};f.el.className='pool-frame';f.el.title=t.name;f.el.src=S.presentUrl;pool.appendChild(f.el);}
    var r=slot.getBoundingClientRect();cur=f.el;
    if(t.pc&&window.innerWidth<=640&&S.pcOk&&S.pcOk[t.id]){var W=1280,k=r.width/W;cur.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+W+'px;height:'+(r.height/k)+'px;transform:scale('+k+');transform-origin:0 0;display:block';}
    else cur.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;display:block';
  }
  Object.keys(FRAMES).forEach(function(k){if(FRAMES[k].el!==cur)FRAMES[k].el.style.display='none';});
}
function clearFrames(){Object.keys(FRAMES).forEach(function(k){FRAMES[k].el.remove();});FRAMES={};}
window.addEventListener('resize',function(){var t=S.present>=0?clinicList()[S.present]:null;if(t&&t.pc&&(!!document.querySelector('.pc-gate'))!==pcGate(t))render();syncFrames();});
function rotHint(){if(S.rotShown||!isNarrow())return;S.rotShown=true;var e=document.createElement('div');e.className='rot-hint';e.innerHTML='<span>📱↻</span> 가로로 돌리면 더 크게 보여요';document.body.appendChild(e);
  var off=function(){e.classList.add('out');setTimeout(function(){e.remove();},300);window.removeEventListener('resize',chk);};var chk=function(){if(!isNarrow())off();};
  window.addEventListener('resize',chk);setTimeout(off,3200);}
async function showPresent(i){
  var t=clinicList()[i];if(!t)return;
  rotHint();
  S.present=i;S.presentUrl='';S.presentBlocked=false;S.presentLoading=true;S.flipAnim=true;render();S.flipAnim=false;
  if(FRAMES[t.id]){S.presentSeq=(S.presentSeq||0)+1;S.presentUrl=FRAMES[t.id].url;S.presentLoading=false;render();return;}
  /* 앞 자료를 불러오는 사이 다른 번호를 누르면, 늦게 도착한 앞 자료가 지금 화면에 끼어들지 않게 */
  var my=S.presentSeq=(S.presentSeq||0)+1,u='',bl=false;
  try{u=(await openTool(t,true))||'';if(u&&!t.file&&!(await canFrame(u)))bl=true;}catch(e){if(my===S.presentSeq)fail(e);}
  if(my!==S.presentSeq||S.present!==i)return;
  S.presentUrl=u;S.presentBlocked=bl;S.presentLoading=false;render();
}

/* =====================================================================
   이벤트
   ===================================================================== */
/* 팝업 안에서 드래그하다 바깥에서 손을 떼도 닫히지 않게: 누르기 시작한 곳도 바깥이어야 닫힘 */
var downEl=null;document.addEventListener('pointerdown',function(e){downEl=e.target;},true);
document.addEventListener('click',function(e){
  var el=e.target.closest('[data-act]');if(!el)return;
  var act=el.getAttribute('data-act'),v=el.getAttribute('data-v');
  if(act==='closeModal'&&(e.target!==el||(el.classList.contains('modal-bg')&&downEl!==el)))return;
  switch(act){
    case 'pcScale':S.pcOk=S.pcOk||{};S.pcOk[v]=1;break;
    case 'mode':S.mode=v;S.present=-1;S.basketOpen=false;window.scrollTo(0,0);break;
    case 'goPick':S.mode='prep';S.present=-1;S.basketOpen=false;S.place='new';S.need='all';S.favOnly=false;S.q='';setTimeout(function(){var f=document.querySelector('.fgroup');if(f)window.scrollTo(0,f.getBoundingClientRect().top+window.scrollY-80);},30);break;
    case 'page':S.page=v;window.scrollTo(0,0);if(v==='admin')loadAdmin();break;
    case 'home':S.mode='prep';S.page='tools';S.present=-1;window.scrollTo(0,0);break;
    case 'logout':api.signOut();S.uid=null;S.me=null;S.basket=[];saveBasket();S.mode='prep';S.page='tools';S.stats=S.reqs=S.members=null;break;
    case 'pwModal':S.modal='pw';break;
    case 'place':S.place=v;S.favOnly=false;break;
    case 'need':S.need=v;S.favOnly=false;break;
    case 'favOnly':S.favOnly=!S.favOnly;break;
    case 'fav':if(isOfficeAcct()){say('★ 즐겨찾기는 사번으로 로그인했을 때만 저장돼요.');break;}
      var on=!S.favs[v];if(on)S.favs[v]=true;else delete S.favs[v];track(on?'fav':'unfav',v);
      api.setFav(v,on).catch(function(err){if(on)delete S.favs[v];else S.favs[v]=true;fail(err);});break;
    case 'zoom':var zt=byId(v);if(zt&&THUMB[zt.file]){S.zoom=ZOOMS[zt.file]||THUMB[zt.file];track('open',v);}break;
    case 'zoomClose':S.zoom='';break;
    case 'open':
      var t=byId(v);if(!t)break;
      var win=LIVE&&(t.url||t.file)?window.open('about:blank','_blank'):null;
      openTool(t,false).then(function(url){if(url&&win){win.opener=null;win.location.href=url;}else if(win){win.close();}}).catch(function(err){if(win)win.close();fail(err);});
      break;
    case 'basket':var i=S.basket.indexOf(v);if(i>=0){S.basket.splice(i,1);}else{S.basket.push(v);track('basket',v);ownTip(byId(v));}if(!S.basket.length)S.basketOpen=false;saveBasket();break;
    case 'basketOpen':S.basketOpen=!S.basketOpen;break;
    case 'basketClear':S.basket=[];S.basketOpen=false;saveBasket();say('제안서를 비웠어요.');break;
    case 'bkUp':case 'bkDown':var k=+v,j=act==='bkUp'?k-1:k+1;if(j>=0&&j<S.basket.length){var tmp=S.basket[k];S.basket[k]=S.basket[j];S.basket[j]=tmp;saveBasket();}break;
    case 'present':S.flip='next';showPresent(+v);return;
    case 'prev':if(S.present>0){S.flip='prev';showPresent(S.present-1);}return;
    case 'next':if(S.present<clinicList().length-1){S.flip='next';showPresent(S.present+1);}return;
    case 'jump':var jt=+v;if(jt!==S.present){S.flip=jt<S.present?'prev':'next';showPresent(jt);}return;
    case 'closePresent':S.present=-1;S.presentUrl='';break;
    case 'stage':S.stage=v;break;
    case 'simple':S.simple=!S.simple;break;
    case 'bkEdit':S.modal='bkEdit';break;
    case 'printOpen':S.printSel={};S.printUrl='';clinicList().forEach(function(t){if(isPrintable(t))S.printSel[t.id]=true;});S.modal='print';break;
    case 'printAll':var pa=clinicList().filter(isPrintable),allOn=pa.every(function(t){return S.printSel[t.id];});S.printSel={};if(!allOn)pa.forEach(function(t){S.printSel[t.id]=true;});break;
    case 'printGo':doPrint();return;
    case 'addMore':S.modal=null;S.mode='prep';S.page='tools';S.present=-1;window.scrollTo(0,0);say('자료를 더 담은 뒤 아래 "거래처 제안서 모드로"를 누르세요.');break;
    case 'endVisit':clearFrames();S.rotShown=false;S.basket=[];saveBasket();S.hospital='';S.simple=false;S.present=-1;S.presentUrl='';S.mode='prep';S.basketOpen=false;window.scrollTo(0,0);say('제안서를 비웠어요. 다음 병원 준비하세요.');break;
    case 'copy':
      var m=S.scripts.filter(function(x){return x.id===v;})[0];if(!m)break;track('copy',v);
      var fallback=function(){var node=document.getElementById('sc-'+v);if(node){var r=document.createRange();r.selectNodeContents(node);var s=window.getSelection();s.removeAllRanges();s.addRange(r);}say('자동 복사가 막혀서 멘트를 선택해 뒀어요. 길게 눌러 복사하세요.');render();};
      try{navigator.clipboard.writeText(m.text).then(function(){say('멘트를 복사했어요. 문자나 카톡에 붙여넣으세요.');render();},fallback);}catch(err){fallback();}
      return;
    case 'openReq':S.modal='req';break;
    case 'closeModal':S.modal=null;S.edit=null;break;
    case 'adminTab':S.adminTab=v;loadAdmin();break;
    case 'scope':S.scope=v;break;
    case 'period':S.period=v;S.stats=null;loadAdmin();break;
    case 'isMore':var ii=document.querySelector('.issue-strip .is-items');if(ii)ii.scrollBy({left:ii.clientWidth*.7,behavior:'smooth'});return;
    case 'ownTipClose':S.ownTip=false;clearTimeout(ownTimer);break;
    case 'installHelp':S.modal='install';break;
    case 'useMonth':S.basket=activeTools().filter(function(t){return t.month&&t.doctor;}).sort(function(a,b){return a.sort-b.sort;}).map(function(t){track('basket',t.id);return t.id;});saveBasket();break;
    case 'admSrc':S.admSrc=v;break;
    case 'cgrp':S.cgrp=v;break;
    case 'view':S.view=v;try{localStorage.setItem('daisso_view',v);}catch(e){}break;
    case 'statFocus':S.statFocus=S.statFocus===v?'':v;break;
    case 'admKind':S.admKind=v;break;
    case 'goReqs':S.adminArea='manage';S.adminTab='reqs';loadAdmin();break;
    case 'toggleActive':var ta=byId(v);if(ta){var nd=Object.assign({},ta,{active:!ta.active});api.saveTool(ta.id,nd,null).then(function(sv){S.tools=S.tools.map(function(x){return x.id===sv.id?sv:x;});say(sv.active?'MR 화면에 다시 보여요.':'MR 화면에서 숨겼어요.');render();}).catch(fail);}return;
    case 'reqMove':var rp=v.split(':'),rid=rp[0],rst=rp.slice(1).join(':');api.setReqStatus(rid,rst).then(function(){(S.reqs||[]).forEach(function(r){if(r.id===rid)r.status=rst;});render();}).catch(fail);return;
    case 'adminArea':S.adminArea=v;if(v==='manage'&&['tools','contacts','users','reqs'].indexOf(S.adminTab)<0)S.adminTab='tools';loadAdmin();break;
    case 'reloadStats':S.stats=null;loadAdmin();break;
    case 'newTool':S.modal='tool';S.edit=null;break;
    case 'editTool':S.modal='tool';S.edit=v;break;
    case 'newScript':S.modal='script';S.edit=null;break;
    case 'editScript':S.modal='script';S.edit=v;break;
    case 'newContact':S.modal='contact';S.edit=null;S.myC=false;break;
    case 'editContact':S.modal='contact';S.edit=v;S.myC=false;break;
    case 'myNew':S.modal='my';S.edit=null;break;
    case 'myEdit':S.modal='my';S.edit=v;break;
    case 'myCNew':S.modal='contact';S.edit=null;S.myC=true;break;
    case 'myCEdit':S.modal='contact';S.edit=v;S.myC=true;break;
    case 'promote':api.promoteTool(v).then(function(){(S.allTools||[]).forEach(function(t){if(t.id===v)t.owner=null;});var pt=(S.allTools||[]).filter(function(t){return t.id===v;})[0];if(pt&&!byId(v))S.tools.push(pt);say('공식 자료로 올렸어요. 자료 관리에서 분류를 정해주세요.');render();}).catch(fail);break;
    case 'newUser':S.modal='user';S.edit=null;break;
    case 'editUser':S.modal='user';S.edit=v;break;
    case 'bulkUsers':S.modal='bulk';break;
    case 'mailLogin':S.mailLogin=!S.mailLogin;S.loginErr='';setTimeout(function(){var i=document.getElementById('empId');if(i)i.focus();},30);break;
    case 'delAsk':S.modal='del:'+v;break;
    case 'delYes':doDelete(v);return;
    default:return;
  }
  render();
});
/* 인쇄: PDF·이미지 자료를 한 PDF로 합쳐 인쇄 창을 엽니다 (pdf-lib는 처음 쓸 때만 불러옴) */
function isPrintable(t){return !!(t&&t.file&&/\.(pdf|png|jpe?g|webp|gif)$/i.test(t.file));}
function loadScript(src){return new Promise(function(ok,no){var el=document.createElement('script');el.src=src;el.onload=ok;el.onerror=function(){no(new Error('인쇄 도구를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'));};document.head.appendChild(el);});}
function imageToPng(bytes){return new Promise(function(ok,no){var url=URL.createObjectURL(new Blob([bytes]));var img=new Image();img.onload=function(){var c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);URL.revokeObjectURL(url);c.toBlob(function(b){b.arrayBuffer().then(ok,no);},'image/png');};img.onerror=function(){no(new Error('이미지를 읽지 못했어요.'));};img.src=url;});}
async function doPrint(){
  var items=clinicList().filter(function(t){return isPrintable(t)&&S.printSel[t.id];});
  if(!items.length)return;
  S.busy=true;render();
  try{
    if(!window.PDFLib)await loadScript('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js');
    var out=await PDFLib.PDFDocument.create();
    for(var i=0;i<items.length;i++){
      var t=items[i],url=await api.fileUrl(t.file);
      var bytes=await (await fetch(url)).arrayBuffer();
      if(/\.pdf$/i.test(t.file)){
        var src=await PDFLib.PDFDocument.load(bytes,{ignoreEncryption:true});
        (await out.copyPages(src,src.getPageIndices())).forEach(function(pg){out.addPage(pg);});
      }else{
        var png=await out.embedPng(await imageToPng(bytes));
        var W=595.28,H=841.89,m=28,sc=Math.min((W-2*m)/png.width,(H-2*m)/png.height,1);
        var page=out.addPage([W,H]);page.drawImage(png,{x:(W-png.width*sc)/2,y:(H-png.height*sc)/2,width:png.width*sc,height:png.height*sc});
      }
    }
    var blobUrl=URL.createObjectURL(new Blob([await out.save()],{type:'application/pdf'}));
    S.printUrl=blobUrl;
    var fr=document.getElementById('print-frame');if(fr)fr.remove();
    fr=document.createElement('iframe');fr.id='print-frame';fr.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';fr.src=blobUrl;
    fr.onload=function(){try{fr.contentWindow.focus();fr.contentWindow.print();}catch(e){}};
    document.body.appendChild(fr);
    say('인쇄 창을 여는 중이에요. 안 뜨면 팝업의 "합친 PDF 열기"를 눌러주세요.');
  }catch(e){S.busy=false;fail(e);return;}
  S.busy=false;render();
}
async function doDelete(key){
  var p=key.split(':'),kind=p[0],id=p.slice(1).join(':');
  try{
    if(kind==='tool'){await api.deleteTool(id);S.tools=S.tools.filter(function(t){return t.id!==id;});S.basket=S.basket.filter(function(x){return x!==id;});saveBasket();}
    if(kind==='script'){await api.deleteScript(id);S.scripts=S.scripts.filter(function(x){return x.id!==id;});}
    if(kind==='contact'){await api.deleteContact(id);S.contacts=S.contacts.filter(function(x){return x.id!==id;});}
    if(kind==='user'){await api.deleteMember(id);S.members=await api.members();}
    S.modal=null;say('지웠어요.');render();
  }catch(e){fail(e);}
}
document.addEventListener('input',function(e){
  var t=e.target;
  /* 입력창은 그대로 두고 결과만 바꿔서 한글 조합이 끊기지 않게 함 */
  if(t.id==='aq'){S.aq=t.value;var al=document.getElementById('adm-list');if(al)al.innerHTML=vAdmList();}
  if(t.id==='q'){S.q=t.value;var r=document.getElementById('results');if(r){r.innerHTML=vResults();stripFx();}}
  else if(t.id==='hosp'){S.hospital=t.value;var ht=document.getElementById('hosp-title');if(ht)ht.textContent=hospTitle();}
});
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.hasAttribute('data-print')){var pid=t.getAttribute('data-print');if(t.checked)S.printSel[pid]=true;else delete S.printSel[pid];render();return;}
  if(t.id==='scope'){S.scope=t.value;render();}
  else if(t.hasAttribute('data-req')){var id=t.getAttribute('data-req'),val=t.value;api.setReqStatus(id,val).then(function(){(S.reqs||[]).forEach(function(r){if(r.id===id)r.status=val;});say('상태를 바꿨어요.');render();}).catch(fail);}
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){if(S.modal){S.modal=null;S.edit=null;render();}else if(S.present>=0){S.present=-1;S.presentUrl='';render();}}
});
function val(id){var el=document.getElementById(id);return el?el.value.trim():'';}
function checked(id){var el=document.getElementById(id);return !!(el&&el.checked);}
document.addEventListener('submit',async function(e){
  e.preventDefault();
  var f=e.target;if(S.busy)return;
  try{
    if(f.id==='loginForm'){
      var emp=S.mailLogin?mailId(val('empId')):normEmp(val('empId'));
      if(LIVE&&!emp){S.loginErr=S.mailLogin?'이메일 아이디를 넣어주세요.':'사번이나 사무소명을 넣어주세요.';render();return;}
      var pw=mrPw(emp);
      var keepOn=checked('keep'),asAdmin=checked('asAdmin');
      S.busy=true;S.loginErr='';render();
      try{var uid=await api.signIn(emp,pw,keepOn,asAdmin);await afterLogin(uid);track('login',null);}
      catch(err){S.loginErr=err&&err.code==='bad'?(S.mailLogin?'등록되지 않은 이메일이에요. 이혜선 CM에게 문의해 주세요.':'등록되지 않은 사번이나 사무소명이에요. 이혜선 CM에게 문의해 주세요.'):'지금 서버가 잠시 멈춰 있어요. 이혜선 CM에게 알려주세요.';S.uid=null;}
      S.busy=false;render();return;
    }
    if(f.id==='reqForm'){
      var txt=val('reqText');if(!txt){say('필요한 툴이나 자료를 한 줄이라도 적어주세요.');render();return;}
      var area=val('reqArea');S.busy=true;render();await api.sendRequest(txt,area);track('request',null);
      S.modal=null;say('요청을 보냈어요. 다음 달 공략 툴 정할 때 반영합니다.');
    }
    if(f.id==='pwForm'){
      var p1=document.getElementById('pw1').value,p2=document.getElementById('pw2').value;
      if(p1.length<6){say('비밀번호는 6자 이상이어야 해요.');render();return;}
      if(p1!==p2){say('두 비밀번호가 달라요.');render();return;}
      S.busy=true;render();await api.changePassword(p1);S.modal=null;say('비밀번호를 바꿨어요.');
    }
    if(f.id==='toolForm'){
      var name=val('fName');if(!name){say('이름을 넣어주세요.');render();return;}
      var url=val('fUrl');if(url&&!/^https?:\/\//i.test(url)){say('주소는 https:// 로 시작해야 해요.');render();return;}
      var fileEl=document.getElementById('fFile'),file=fileEl&&fileEl.files&&fileEl.files[0]||null;
      var old=S.edit?byId(S.edit):null;
      var data={name:name,kind:val('fKind'),src:val('fSrc'),by:old?old.by:'',url:url,file:old&&!url?old.file:'',desc:val('fDesc'),pub:val('fPub'),
        tags:[].slice.call(f.querySelectorAll('input[name=tg]:checked')).map(function(x){return x.value;}),
        month:checked('fMonth'),doctor:checked('fDoc'),pc:S.hasPc?checked('fPc'):!!(old&&old.pc),active:checked('fActive'),sort:old?old.sort:S.tools.length+1};
      S.busy=true;render();
      var saved=await api.saveTool(S.edit,data,file);
      if(S.edit){S.tools=S.tools.map(function(t){return t.id===S.edit?saved:t;});}else{S.tools.push(saved);}
      if(!saved.doctor||!saved.active){S.basket=S.basket.filter(function(x){return x!==saved.id;});saveBasket();}
      S.modal=null;S.edit=null;say('저장했어요. MR 화면에 바로 반영됩니다.');
    }
    if(f.id==='myForm'){
      var mn=val('myName');if(!mn){say('이름을 넣어주세요.');render();return;}
      var mu=val('myUrl');if(mu&&!/^https?:\/\//i.test(mu)){say('링크는 https:// 로 시작해야 해요.');render();return;}
      var mfEl=document.getElementById('myFile'),mf=mfEl&&mfEl.files&&mfEl.files[0]||null,mold=S.edit?byId(S.edit):null;
      if(mf&&mf.size>10*1024*1024){say('10MB가 넘는 파일은 구글 드라이브·사내 드라이브에 올린 뒤, 공유 링크를 \'링크\' 칸에 넣어주세요.');render();return;}
      if(mf&&S.tools.filter(function(t){return t.owner===S.uid&&t.file&&(!mold||t.id!==mold.id);}).length>=10){say('파일은 10개까지 올릴 수 있어요. 안 쓰는 파일을 지우거나 링크로 올려주세요. (링크는 용량을 차지하지 않아요)');render();return;}
      if(!mf&&!mu&&!(mold&&mold.file)){say('파일이나 링크 중 하나는 넣어주세요.');render();return;}
      if(!mold&&S.tools.filter(function(t){return t.owner===S.uid;}).length>=30){say('내 자료는 30개까지 올릴 수 있어요. 안 쓰는 자료를 지워주세요.');render();return;}
      var fname=mf?mf.name:(mu?'':(mold&&mold.file)||'');
      var mk=mu&&!mf?'site':(/\.html?$/i.test(fname)?'tool':'notice');
      var md={name:mn,kind:mk,src:'own',by:(S.me&&S.me.name)||'',url:mf?'':mu,file:mf||mu?'':(mold?mold.file:''),desc:val('myDesc'),pub:'',tags:['new','keep','ref'],month:false,doctor:checked('myDoc'),active:true,sort:9000,owner:S.uid};
      S.busy=true;render();
      var ms0=await api.saveTool(S.edit,md,mf);
      if(S.edit){S.tools=S.tools.map(function(t){return t.id===S.edit?ms0:t;});}else{S.tools.push(ms0);}
      if(!ms0.doctor){S.basket=S.basket.filter(function(x){return x!==ms0.id;});saveBasket();}
      S.modal=null;S.edit=null;say(mold?'수정했어요.':'올렸어요. "내 자료"에서 볼 수 있어요.');
    }
    if(f.id==='scriptForm'){
      var title=val('mTitle');if(!title){say('제목을 넣어주세요.');render();return;}
      var old2=S.edit?S.scripts.filter(function(x){return x.id===S.edit;})[0]:null;
      var sd={stage:val('mStage'),type:val('mType'),title:title,text:document.getElementById('mText').value,tool:val('mTool')||null,sort:old2?old2.sort:S.scripts.length+1};
      S.busy=true;render();
      var ms=await api.saveScript(S.edit,sd);
      if(S.edit){S.scripts=S.scripts.map(function(x){return x.id===S.edit?ms:x;});}else{S.scripts.push(ms);}
      S.modal=null;S.edit=null;say('저장했어요.');
    }
    if(f.id==='contactForm'){
      var topic=val('cTopic');if(!topic){say('어떤 문의인지 적어주세요.');render();return;}
      var old3=S.edit?S.contacts.filter(function(x){return x.id===S.edit;})[0]:null;
      var cd={topic:topic,dept:val('cDept'),tel:val('cTel'),tags:S.myC?['new','keep','ref']:[].slice.call(f.querySelectorAll('input[name=tg]:checked')).map(function(x){return x.value;}),sort:old3?old3.sort:S.contacts.length+1};
      if(S.myC)cd.owner=S.uid;
      S.busy=true;render();
      var cs=await api.saveContact(S.edit,cd);
      if(S.edit){S.contacts=S.contacts.map(function(x){return x.id===S.edit?cs:x;});}else{S.contacts.push(cs);}
      S.modal=null;S.edit=null;say('저장했어요.');
    }
    if(f.id==='userForm'){
      var u={emp_no:normEmp(val('uEmp')),name:val('uName'),division:val('uDiv'),office:val('uOff'),role:val('uRole'),password:val('uPw')};
      if(!/^[0-9A-Za-z]{3,20}$/.test(u.emp_no)){say('사번은 영문·숫자 3~20자로 넣어주세요.');render();return;}
      if(u.role==='mr'){u.password=mrPw(u.emp_no);}
      else if(!S.edit&&u.password.length<6){say('관리자는 6자 이상 비밀번호가 필요해요.');render();return;}
      else if(u.password&&u.password.length<6){say('비밀번호는 6자 이상이어야 해요.');render();return;}
      S.busy=true;render();await api.upsertMember(u);S.members=await api.members();
      S.modal=null;S.edit=null;say(u.role==='mr'?'저장했어요. 이제 사번만으로 들어갈 수 있어요.':'저장했어요.');
    }
    if(f.id==='bulkForm'){
      var lines=document.getElementById('bulkText').value.split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean);
      if(!lines.length){say('붙여넣은 명단이 없어요.');render();return;}
      S.busy=true;render();var okN=0,bad=[];
      for(var i=0;i<lines.length;i++){
        var c=lines[i].split(/\t|,/).map(function(x){return x.trim();});c[0]=normEmp(c[0]);
        try{if(!/^[0-9A-Za-z]{3,20}$/.test(c[0]||''))throw new Error('형식');
          await api.upsertMember({emp_no:c[0],name:c[1]||'',division:c[2]||'',office:c[3]||'',role:'mr',password:mrPw(c[0])});okN++;}
        catch(err){bad.push(i+1);}
      }
      S.members=await api.members();S.modal=null;
      say(okN+'명 등록했어요.'+(bad.length?' '+bad.join(', ')+'번째 줄은 형식이 맞지 않아 건너뛰었어요.':''));
    }
  }catch(err){S.busy=false;fail(err);return;}
  S.busy=false;render();
});

/* ---------- 시작 ---------- */
(async function(){
  api.init();
  try{var uid=await api.session();if(uid)await afterLogin(uid);}
  catch(e){console.error(e);S.uid=null;}
  S.boot=false;render();
})();
/* 홈 화면 앱은 다시 열어도 예전 화면이 남아 있어서, 다시 볼 때 새 버전이 있으면 자동으로 새로고침 */
(function(){var last=0,hidAt=0,newB=null,closed=null;
  /* 켜둔 채 새 버전 → 위쪽 안내 / 껐다 켜거나 오래 비웠다 돌아오면 → 조용히 자동 새로고침 */
  function bar(){var el=document.getElementById('updBar'),want=newB&&newB!==closed&&S.uid&&S.mode!=='clinic';
    if(!want){if(el)el.remove();return;}
    if(!el){el=document.createElement('div');el.id='updBar';el.className='upd';el.setAttribute('role','status');
      el.innerHTML='<span>💡 새 버전이 나왔어요</span><button type="button" class="rf">새로고침</button><button type="button" class="x" aria-label="닫기">✕</button>';
      el.querySelector('.rf').onclick=function(){location.reload();};el.querySelector('.x').onclick=function(){closed=newB;bar();};document.body.appendChild(el);}
    var h=document.querySelector('header.top');el.style.top=((h?Math.max(0,h.getBoundingClientRect().bottom):0)+12)+'px';}
  function check(auto){if(document.visibilityState!=='visible')return;var now=Date.now();if(now-last<10000)return;last=now;
    fetch('/?bv='+now,{cache:'no-store'}).then(function(r){return r.text();}).then(function(t){
      var m=t.match(/var BUILD='(\w+)'/);if(!m||typeof BUILD==='undefined'||m[1]===BUILD)return;
      if(auto&&S.mode!=='clinic'){var k='daisso_rl_'+m[1],ok=false;try{if(!sessionStorage.getItem(k)){sessionStorage.setItem(k,'1');ok=true;}}catch(e){}if(ok){location.reload();return;}}
      newB=m[1];bar();
    }).catch(function(){});}
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){hidAt=Date.now();return;}check(hidAt>0&&Date.now()-hidAt>=10*60*1000);hidAt=0;});
  window.addEventListener('pageshow',function(){check(true);});window.addEventListener('focus',function(){check(false);});
  setInterval(function(){check(false);},5*60*1000);setInterval(bar,1500);window.addEventListener('scroll',bar,{passive:true});
})();
})();
