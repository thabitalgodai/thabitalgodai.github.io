import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getDatabase, ref, onValue, get, update, push, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { firebaseConfig } from "./config.js?v=2";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let admin = null;
const state = { users:{}, requests:{}, plans:{}, teams:{}, logs:{}, update:null, devices:{} };
const titles = {dashboard:"لوحة المؤشرات",users:"المستخدمون",requests:"طلبات الاشتراك",plans:"خطط الاشتراك",teams:"الفرق والصلاحيات",logs:"السجلات",update:"تحديث التطبيق",notify:"الإشعارات"};

function toast(msg){ const t=$("toast"); t.textContent=msg; t.hidden=false; clearTimeout(t._h); t._h=setTimeout(()=>t.hidden=true,4200); }
function fmtDate(v){ if(!v) return "—"; const d=new Date(v); return isNaN(d)?esc(v):d.toLocaleString("ar",{dateStyle:"medium",timeStyle:"short"}); }
function subActive(u){ const s=u?.subscription||{}; if(s.status!=="active") return false; if(!s.endDate) return true; const d=new Date(s.endDate); return isNaN(d)||d>=new Date(); }
function audit(action, target, details){
  const key = push(ref(db,"admin_logs")).key;
  return { [`admin_logs/${key}`]: { action, target:String(target||""), details:String(details||""), adminUid:admin.uid, adminEmail:admin.email||"", at:new Date().toISOString() } };
}

/* ---------- تأكيد ---------- */
let modalResolve=null;
function confirmModal(title, bodyHtml, okText="تأكيد"){
  $("modalTitle").textContent=title; $("modalBody").innerHTML=bodyHtml; $("modalOk").textContent=okText; $("modal").hidden=false;
  return new Promise(r=>modalResolve=r);
}
function closeModal(v){$("modal").hidden=true;$("modalTitle").textContent="";$("modalBody").innerHTML="";const r=modalResolve;modalResolve=null;r&&r(v);}
$("modal").hidden=true;
$("modalOk").onclick=()=>closeModal(true);
$("modalCancel").onclick=()=>closeModal(false);
$("modal").addEventListener("click",e=>{if(e.target===$("modal"))closeModal(false);});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("modal").hidden)closeModal(false);});

/* ---------- مصادقة ---------- */
function authErrorMessage(err){
  const code = (err && err.code) ? String(err.code) : "unknown";
  const msgs = {
    "auth/invalid-credential":"البريد أو كلمة المرور غير صحيحة، أو الحساب غير موجود في مشروع book-a2686. تأكد أن الحساب أُنشئ في Authentication داخل نفس المشروع، وأن كلمة المرور بلا مسافات زائدة.",
    "auth/wrong-password":"كلمة المرور غير صحيحة لهذا الحساب في مشروع book-a2686.",
    "auth/user-not-found":"لا يوجد حساب بهذا البريد في مشروع book-a2686. أنشئه من Firebase Console ← Authentication ← Users داخل نفس المشروع.",
    "auth/invalid-email":"صيغة البريد الإلكتروني غير صحيحة.",
    "auth/user-disabled":"هذا الحساب معطّل في Firebase Authentication. فعّله من وحدة التحكم.",
    "auth/operation-not-allowed":"تسجيل الدخول بالبريد وكلمة المرور غير مفعّل. فعّل Email/Password من Firebase Console ← Authentication ← Sign-in method.",
    "auth/unauthorized-domain":"نطاق الموقع غير مصرح به. أضف thabitalgodai.github.io إلى Firebase Console ← Authentication ← Settings ← Authorized domains.",
    "auth/api-key-not-valid":"مفتاح إعداد Firebase غير صالح للويب أو مقيّد بتطبيق أندرويد. سجّل تطبيق Web في إعدادات مشروع book-a2686 واستعمل إعداده العام، أو راجع قيود المفتاح في Google Cloud.",
    "auth/requests-from-referer-are-blocked":"طلبات هذا النطاق محظورة بقيود مفتاح API. راجع قيود المفتاح في Google Cloud أو سجّل تطبيق Web في المشروع واستعمل إعداده.",
    "auth/network-request-failed":"تعذر الاتصال بخادم Firebase. تحقق من الإنترنت وحاول مجدداً.",
    "auth/too-many-requests":"محاولات كثيرة فاشلة، أوقف Firebase الدخول مؤقتاً. انتظر قليلاً ثم حاول.",
    "auth/internal-error":"خطأ داخلي من Firebase. حاول مجدداً، وإن تكرر أرسل رمز الخطأ الظاهر للمطور."
  };
  const base = msgs[code] || "تعذر تسجيل الدخول لسبب غير متوقع. أرسل رمز الخطأ الظاهر للمطور.";
  return base + " (رمز الخطأ: " + code + ")";
}
$("loginForm").addEventListener("submit", async e=>{
  e.preventDefault(); $("loginError").textContent=""; $("loginBtn").disabled=true; $("loginBtn").textContent="جارٍ الدخول…";
  try{ await signInWithEmailAndPassword(auth,$("loginEmail").value.trim(),$("loginPass").value); }
  catch(err){ console.error("login error code:", err && err.code); $("loginError").textContent=authErrorMessage(err); }
  $("loginBtn").disabled=false; $("loginBtn").textContent="تسجيل الدخول";
});
$("logoutBtn").onclick=()=>signOut(auth);

onAuthStateChanged(auth, async user=>{
  if(!user){ admin=null; $("appView").hidden=true; $("loginView").hidden=false; return; }
  try{
    const token = await user.getIdTokenResult();
    let ok = token.claims.admin===true;
    if(!ok){ const snap = await get(ref(db,`admins/${user.uid}`)); ok = snap.val()===true; }
    if(!ok){
      $("loginError").textContent="هذا الحساب ليس أدمن. يلزم تسجيله يدوياً في admins من Firebase Console.";
      await signOut(auth); return;
    }
    admin=user;
    $("adminInfo").innerHTML=`الأدمن<br><span class="ltr">${esc(user.email||"")}</span><br><span class="ltr">${esc(user.uid)}</span>`;
    $("loginView").hidden=true; $("appView").hidden=false;
    startListeners();
  }catch(err){
    console.error("admin check error code:", err && err.code);
    $("loginError").textContent="تم الدخول لكن تعذر التحقق من صلاحية الأدمن في admins. تأكد أن admins/{uid}=true بمعرف نفس الحساب. (رمز الخطأ: "+((err&&err.code)||"unknown")+")";
    await signOut(auth);
  }
});

/* ---------- تنقل وثيم ---------- */
document.querySelectorAll("#nav button").forEach(b=>b.onclick=()=>{
  document.querySelectorAll("#nav button").forEach(x=>x.classList.toggle("active",x===b));
  document.querySelectorAll(".view").forEach(v=>v.hidden=v.id!=="view-"+b.dataset.view);
  $("viewTitle").textContent=titles[b.dataset.view]; $("sidebar").classList.remove("open");
});
$("menuBtn").onclick=()=>$("sidebar").classList.toggle("open");
function applyTheme(){ $("themeBtn").textContent=document.documentElement.dataset.theme==="dark"?"الوضع الفاتح":"الوضع الليلي"; }
$("themeBtn").onclick=()=>{ const d=document.documentElement.dataset.theme==="dark"?"light":"dark"; document.documentElement.dataset.theme=d; try{localStorage.setItem("admen-theme",d);}catch(e){} applyTheme(); };
applyTheme();

/* ---------- بيانات حية ---------- */
let listening=false;
function startListeners(){
  if(listening) return; listening=true;
  const bind=(path,key,render)=>onValue(ref(db,path),s=>{state[key]=s.val()||{};$("connState").textContent="متصل بقاعدة Firebase";render();},()=>{$("connState").textContent="تعذرت قراءة "+path;});
  bind("users","users",()=>{renderStats();renderUsers();renderDash();});
  bind("subscription_requests","requests",()=>{renderStats();renderRequests();renderDash();});
  bind("subscription_plans","plans",()=>{renderStats();renderPlans();});
  bind("teams","teams",()=>{renderStats();renderTeams();});
  bind("subscription_logs","logs",renderLogs);
  bind("user_devices","devices",()=>{$("deviceCount").textContent=`الأجهزة المسجلة لاستقبال الإشعارات: ${Object.keys(state.devices).length}`;renderStats();});
  onValue(ref(db,"thdith/current"),s=>{state.update=s.val();renderUpdate();});
  onValue(ref(db,".info/connected"),s=>{$("connState").textContent=s.val()?"متصل بقاعدة Firebase":"غير متصل";});
}

function renderStats(){
  const users=Object.values(state.users), reqs=Object.values(state.requests);
  const cards=[
    [users.length,"مستخدم"],[users.filter(subActive).length,"اشتراك فعال"],
    [reqs.filter(r=>r?.status==="pending").length,"طلب معلق"],
    [Object.keys(state.teams).length,"فريق"],
    [users.filter(u=>u?.account?.block).length,"محظور"],
    [Object.keys(state.devices).length,"جهاز إشعارات"]];
  $("statCards").innerHTML=cards.map(([n,l])=>`<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");
  const p=reqs.filter(r=>r?.status==="pending").length;
  $("pendingBadge").hidden=!p; $("pendingBadge").textContent=p;
}
function reqRow(id,r,actions=true){
  const st={pending:'<span class="tag amber">معلق</span>',approved:'<span class="tag green">مقبول</span>',rejected:'<span class="tag red">مرفوض</span>'}[r.status]||esc(r.status||"—");
  return `<tr><td>${esc(r.userName||"—")}<br><span class="muted ltr">${esc(r.uid||"")}</span></td>
  <td>${esc(r.planName||r.planId||"—")}<br><span class="muted">${esc(r.durationDays??"")} يوم</span></td>
  <td>${esc(r.price??"—")} ${esc(r.currency||"")}</td><td>${fmtDate(r.createdAt)}</td><td>${st}</td>
  <td>${actions&&r.status==="pending"?`<div class="actions"><button class="btn small primary" data-approve="${esc(id)}">موافقة</button><button class="btn small danger" data-reject="${esc(id)}">رفض</button></div>`:""}</td></tr>`;
}
const reqHead=`<tr><th>المستخدم</th><th>الخطة</th><th>السعر</th><th>تاريخ الطلب</th><th>الحالة</th><th></th></tr>`;
function renderDash(){
  const rows=Object.entries(state.requests).filter(([,r])=>r?.status==="pending").slice(0,8);
  $("dashRequests").innerHTML=rows.length?`<div class="table-wrap"><table>${reqHead}${rows.map(([id,r])=>reqRow(id,r)).join("")}</table></div>`:'<div class="empty">لا طلبات معلقة</div>';
  bindReqButtons($("dashRequests"));
}
function renderRequests(){
  const f=$("reqFilter").value;
  const rows=Object.entries(state.requests).filter(([,r])=>!f||r?.status===f).sort((a,b)=>String(b[1]?.createdAt||"").localeCompare(String(a[1]?.createdAt||"")));
  $("requestsTable").innerHTML=reqHead+(rows.length?rows.map(([id,r])=>reqRow(id,r)).join(""):'<tr><td colspan="6" class="empty">لا طلبات</td></tr>');
  bindReqButtons($("requestsTable"));
}
$("reqFilter").onchange=renderRequests;
function bindReqButtons(root){
  root.querySelectorAll("[data-approve]").forEach(b=>b.onclick=()=>approveRequest(b.dataset.approve));
  root.querySelectorAll("[data-reject]").forEach(b=>b.onclick=()=>rejectRequest(b.dataset.reject));
}
async function approveRequest(id){
  const r=state.requests[id]; if(!r||r.status!=="pending") return toast("الطلب لم يعد معلقاً");
  if(!await confirmModal("موافقة على طلب اشتراك",`<p>تفعيل خطة <b>${esc(r.planName||"")}</b> للمستخدم <b>${esc(r.userName||r.uid)}</b> لمدة ${esc(r.durationDays)} يوماً؟</p>`,"موافقة وتفعيل")) return;
  const now=new Date(), end=new Date(now.getTime()+(Number(r.durationDays)||30)*864e5);
  const subId="sub_"+Date.now();
  const updates={
    [`subscription_requests/${id}/status`]:"approved",
    [`subscription_requests/${id}/reviewedAt`]:now.toISOString(),
    [`subscription_requests/${id}/reviewedBy`]:admin.uid,
    [`users/${r.uid}/subscription`]:{planId:r.planId||"",planName:r.planName||"",subscriptionId:subId,status:"active",startDate:now.toISOString(),endDate:end.toISOString(),updatedAt:now.toISOString()},
    [`users/${r.uid}/account/isActive`]:true,
    ...audit("approve_subscription",r.uid,r.planName||"")};
  try{ await update(ref(db),updates); toast("تم تفعيل الاشتراك"); }
  catch(e){ toast("تعذرت الموافقة: "+e.message); }
}
async function rejectRequest(id){
  const r=state.requests[id]; if(!r||r.status!=="pending") return;
  if(!await confirmModal("رفض طلب اشتراك",`<p>رفض طلب <b>${esc(r.userName||r.uid)}</b> لخطة ${esc(r.planName||"")}؟</p>`,"رفض الطلب")) return;
  try{ await update(ref(db),{[`subscription_requests/${id}/status`]:"rejected",[`subscription_requests/${id}/reviewedAt`]:new Date().toISOString(),[`subscription_requests/${id}/reviewedBy`]:admin.uid,...audit("reject_subscription",r.uid,r.planName||"")}); toast("تم رفض الطلب"); }
  catch(e){ toast("تعذر الرفض: "+e.message); }
}

/* ---------- مستخدمون ---------- */
function renderUsers(){
  const q=($("userSearch").value||"").toLowerCase(), f=$("userFilter").value;
  const rows=Object.entries(state.users).filter(([uid,u])=>{
    const hay=`${u?.profile?.name||""} ${u?.profile?.email||""} ${uid}`.toLowerCase();
    if(q&&!hay.includes(q)) return false;
    if(f==="active"&&!subActive(u)) return false;
    if(f==="inactive"&&subActive(u)) return false;
    if(f==="blocked"&&!u?.account?.block) return false;
    if(f==="team"&&!u?.teams?.inTeam) return false;
    return true;
  });
  $("usersTable").innerHTML=`<tr><th>المستخدم</th><th>الاشتراك</th><th>الحساب</th><th>الفريق</th><th>إجراءات</th></tr>`+
   (rows.length?rows.map(([uid,u])=>{
    const blocked=!!u?.account?.block, active=subActive(u);
    return `<tr><td><b>${esc(u?.profile?.name||"—")}</b><br><span class="muted ltr">${esc(u?.profile?.email||"")}</span><br><span class="muted ltr">${esc(uid)}</span></td>
    <td>${active?'<span class="tag green">فعال</span>':'<span class="tag gray">غير فعال</span>'}<br>${esc(u?.subscription?.planName||"")}<br><span class="muted">حتى ${fmtDate(u?.subscription?.endDate)}</span></td>
    <td>${blocked?'<span class="tag red">محظور</span>':u?.account?.isActive?'<span class="tag green">مفعل</span>':'<span class="tag amber">غير مفعل</span>'}</td>
    <td>${u?.teams?.inTeam?`<span class="tag blue ltr">${esc(u.teams.teamCode||"")}</span>`:'<span class="muted">—</span>'}</td>
    <td><div class="actions"><button class="btn small" data-detail="${esc(uid)}">تفاصيل</button>
    <button class="btn small ${blocked?"primary":"danger"}" data-block="${esc(uid)}">${blocked?"رفع الحظر":"حظر"}</button>
    <button class="btn small" data-activate="${esc(uid)}">${u?.account?.isActive?"إلغاء التفعيل":"تفعيل"}</button></div></td></tr>`;
   }).join(""):'<tr><td colspan="5" class="empty">لا مستخدمين مطابقين</td></tr>');
  $("usersTable").querySelectorAll("[data-detail]").forEach(b=>b.onclick=()=>userDetail(b.dataset.detail));
  $("usersTable").querySelectorAll("[data-block]").forEach(b=>b.onclick=()=>toggleBlock(b.dataset.block));
  $("usersTable").querySelectorAll("[data-activate]").forEach(b=>b.onclick=()=>toggleActivate(b.dataset.activate));
}
$("userSearch").oninput=renderUsers; $("userFilter").onchange=renderUsers;
function userDetail(uid){
  const u=state.users[uid]||{};
  confirmModal("تفاصيل مستخدم",`<dl class="kv">
   <dt>UID</dt><dd class="ltr">${esc(uid)}</dd><dt>الاسم</dt><dd>${esc(u.profile?.name||"—")}</dd>
   <dt>البريد</dt><dd class="ltr">${esc(u.profile?.email||"—")}</dd><dt>إنشاء الحساب</dt><dd>${fmtDate(u.account?.createdAt)}</dd>
   <dt>مفعل</dt><dd>${u.account?.isActive?"نعم":"لا"}</dd><dt>محظور</dt><dd>${u.account?.block?"نعم":"لا"}</dd>
   <dt>الخطة</dt><dd>${esc(u.subscription?.planName||"—")}</dd><dt>حالة الاشتراك</dt><dd>${esc(u.subscription?.status||"—")}</dd>
   <dt>بداية الاشتراك</dt><dd>${fmtDate(u.subscription?.startDate)}</dd><dt>نهاية الاشتراك</dt><dd>${fmtDate(u.subscription?.endDate)}</dd>
   <dt>الفريق</dt><dd class="ltr">${esc(u.teams?.teamCode||"—")}</dd></dl>`,"إغلاق");
}
async function toggleBlock(uid){
  const blocked=!!state.users[uid]?.account?.block;
  if(!await confirmModal(blocked?"رفع الحظر":"حظر مستخدم",`<p>${blocked?"رفع الحظر عن":"حظر"} <b>${esc(state.users[uid]?.profile?.name||uid)}</b>؟</p>`)) return;
  try{ await update(ref(db),{[`users/${uid}/account/block`]:!blocked,...audit(blocked?"unblock_user":"block_user",uid,"")}); toast(blocked?"تم رفع الحظر":"تم الحظر"); }
  catch(e){ toast("تعذر الإجراء: "+e.message); }
}
async function toggleActivate(uid){
  const active=!!state.users[uid]?.account?.isActive;
  if(!await confirmModal(active?"إلغاء تفعيل":"تفعيل حساب",`<p>${active?"إلغاء تفعيل":"تفعيل"} حساب <b>${esc(state.users[uid]?.profile?.name||uid)}</b>؟</p>`)) return;
  try{ await update(ref(db),{[`users/${uid}/account/isActive`]:!active,...audit(active?"deactivate_user":"activate_user",uid,"")}); toast("تم تحديث حالة الحساب"); }
  catch(e){ toast("تعذر الإجراء: "+e.message); }
}

/* ---------- خطط ---------- */
function renderPlans(){
  const rows=Object.entries(state.plans).sort((a,b)=>(a[1]?.order||0)-(b[1]?.order||0));
  $("planCards").innerHTML=rows.length?rows.map(([id,p])=>`<div class="plan">
    <h3>${esc(p.name||id)} ${p.active?'<span class="tag green">نشطة</span>':'<span class="tag gray">متوقفة</span>'}</h3>
    <div class="price">${esc(p.price??"—")} ${esc(p.currency||"")}</div>
    <p class="muted">${esc(p.durationDays??"—")} يوم · ${esc(p.type||"")}<br>${esc(p.description||"")}</p>
    <div class="actions"><button class="btn small" data-plan-edit="${esc(id)}">تعديل</button>
    <button class="btn small" data-plan-toggle="${esc(id)}">${p.active?"إيقاف":"تفعيل"}</button></div></div>`).join("")
    :'<div class="empty">لا خطط اشتراك</div>';
  $("planCards").querySelectorAll("[data-plan-edit]").forEach(b=>b.onclick=()=>planForm(b.dataset.planEdit));
  $("planCards").querySelectorAll("[data-plan-toggle]").forEach(b=>b.onclick=async()=>{
    const id=b.dataset.planToggle;
    try{ await update(ref(db),{[`subscription_plans/${id}/active`]:!state.plans[id]?.active,...audit("toggle_plan",id,"")}); }catch(e){ toast("تعذر الإجراء: "+e.message); }
  });
}
$("addPlanBtn").onclick=()=>planForm(null);
async function planForm(id){
  const p=id?state.plans[id]||{}:{};
  const ok=await confirmModal(id?"تعديل خطة":"إضافة خطة",`<div class="grid-form">
    <label>الاسم<input id="pfName" value="${esc(p.name||"")}"></label>
    <label>النوع<input id="pfType" value="${esc(p.type||"monthly")}"></label>
    <label>المدة بالأيام<input id="pfDays" type="number" value="${esc(p.durationDays??30)}"></label>
    <label>السعر<input id="pfPrice" type="number" step="any" value="${esc(p.price??0)}"></label>
    <label>العملة<input id="pfCur" value="${esc(p.currency||"YER")}"></label>
    <label>الترتيب<input id="pfOrder" type="number" value="${esc(p.order??0)}"></label>
    <label>الوصف<input id="pfDesc" value="${esc(p.description||"")}"></label></div>`,"حفظ الخطة");
  if(!ok) return;
  const key=id||push(ref(db,"subscription_plans")).key;
  const data={name:$("pfName").value.trim(),type:$("pfType").value.trim()||"monthly",durationDays:Number($("pfDays").value)||30,
    price:Number($("pfPrice").value)||0,currency:$("pfCur").value.trim()||"YER",order:Number($("pfOrder").value)||0,
    description:$("pfDesc").value.trim(),active:p.active!==false,createdAt:p.createdAt||new Date().toISOString()};
  if(!data.name) return toast("اسم الخطة مطلوب");
  try{ await update(ref(db),{[`subscription_plans/${key}`]:data,...audit(id?"edit_plan":"add_plan",key,data.name)}); toast("تم حفظ الخطة"); }
  catch(e){ toast("تعذر الحفظ: "+e.message); }
}

/* ---------- فرق ---------- */
function powersTags(pw){ return ["read","write","edit","delete"].map(k=>`<span class="tag ${pw?.[k]?"green":"gray"}">${{read:"قراءة",write:"إضافة",edit:"تعديل",delete:"حذف"}[k]}</span>`).join(""); }
function renderTeams(){
  const q=($("teamSearch").value||"").toLowerCase();
  const rows=Object.entries(state.teams).filter(([code,t])=>!q||code.toLowerCase().includes(q)||String(t?.adminName||"").toLowerCase().includes(q));
  $("teamList").innerHTML=rows.length?rows.map(([code,t])=>{
    const members=Object.entries(t?.members||{});
    return `<div class="panel team"><div class="team-head"><h3>فريق: ${esc(t?.adminName||"—")}</h3>
      <span class="tag blue ltr">${esc(code)}</span><span class="muted">المدير <span class="ltr">${esc(t?.adminUid||"")}</span> · أنشئ ${fmtDate(t?.createdAt)} · ${members.length} عضو</span></div>
      <div class="table-wrap"><table><tr><th>العضو</th><th>الدور</th><th>الصلاحيات</th><th>إجراء</th></tr>
      ${members.map(([uid,m])=>`<tr><td><b>${esc(m.username||"—")}</b><br><span class="muted ltr">${esc(m.email||"")}</span><br><span class="muted ltr">${esc(uid)}</span></td>
        <td>${m.role==="admin"?'<span class="tag amber">مدير</span>':'<span class="tag gray">عضو</span>'}</td>
        <td><div class="powers">${powersTags(m.powers)}</div></td>
        <td>${m.role!=="admin"?`<button class="btn small" data-powers="${esc(code)}|${esc(uid)}">تعديل الصلاحيات</button>`:""}</td></tr>`).join("")}
      </table></div></div>`;
  }).join(""):'<div class="panel empty">لا فرق مطابقة</div>';
  $("teamList").querySelectorAll("[data-powers]").forEach(b=>b.onclick=()=>{const [c,u]=b.dataset.powers.split("|");editPowers(c,u);});
}
$("teamSearch").oninput=renderTeams;
async function editPowers(code,uid){
  const m=state.teams[code]?.members?.[uid]; if(!m) return;
  const labels={read:"قراءة",write:"إضافة",edit:"تعديل",delete:"حذف"};
  const ok=await confirmModal("صلاحيات عضو",`<p>${esc(m.username||uid)} — فريق <span class="ltr">${esc(code)}</span></p>`+
    Object.keys(labels).map(k=>`<label style="display:flex;gap:9px;align-items:center;margin:12px 0"><input type="checkbox" id="pw_${k}" ${m.powers?.[k]?"checked":""} style="width:auto;margin:0"> ${labels[k]}</label>`).join(""),"حفظ الصلاحيات");
  if(!ok) return;
  const powers={}; Object.keys(labels).forEach(k=>powers[k]=$("pw_"+k).checked);
  try{
    await update(ref(db),{
      [`teams/${code}/members/${uid}/powers`]:powers,
      [`users/${uid}/teams`]:{inTeam:true,teamCode:code,powers},
      ...audit("edit_member_powers",uid,code)});
    toast("تم تحديث الصلاحيات في المسارين");
  }catch(e){ toast("تعذر الحفظ: "+e.message); }
}

/* ---------- سجلات وتحديث ---------- */
function renderLogs(){
  const rows=Object.entries(state.logs||{}).sort((a,b)=>String(b[1]?.createdAt||b[1]?.at||"").localeCompare(String(a[1]?.createdAt||a[1]?.at||""))).slice(0,200);
  $("logsTable").innerHTML=`<tr><th>التاريخ</th><th>المستخدم</th><th>الخطة/الإجراء</th><th>الحالة</th></tr>`+
   (rows.length?rows.map(([,l])=>`<tr><td>${fmtDate(l.createdAt||l.at||l.date)}</td><td>${esc(l.userName||l.uid||l.email||"—")}</td><td>${esc(l.planName||l.action||l.type||"—")}</td><td>${esc(l.status||"—")}</td></tr>`).join("")
   :'<tr><td colspan="4" class="empty">لا سجلات اشتراك</td></tr>');
}
function renderUpdate(){
  const u=state.update||{};
  $("updateInfo").innerHTML=`<dl class="kv"><dt>versionCode</dt><dd class="ltr">${esc(u.versionCode??"—")}</dd>
   <dt>versionName</dt><dd class="ltr">${esc(u.versionName??"—")}</dd><dt>الرابط</dt><dd class="ltr">${esc(u.url||u.downloadUrl||"—")}</dd>
   <dt>الرسالة</dt><dd>${esc(u.message||"—")}</dd></dl>`;
  $("updCode").value=u.versionCode??""; $("updName").value=u.versionName??"";
  $("updUrl").value=u.url||u.downloadUrl||""; $("updMsg").value=u.message||"";
}
$("updateForm").addEventListener("submit",async e=>{
  e.preventDefault();
  if(!await confirmModal("حفظ بيانات التحديث","<p>سيظهر هذا التحديث لمستخدمي التطبيق عند فحص الإصدار. متابعة؟</p>")) return;
  const data={...(state.update||{}),versionCode:$("updCode").value.trim(),versionName:$("updName").value.trim(),
    url:$("updUrl").value.trim(),message:$("updMsg").value.trim(),updatedAt:new Date().toISOString()};
  try{ await update(ref(db),{"thdith/current":data,...audit("update_app_version",data.versionCode,data.versionName)}); toast("تم حفظ بيانات التحديث"); }
  catch(err){ toast("تعذر الحفظ: "+err.message); }
});
