// ============================================
// FastWay - الملف المشترك
// كل البيانات هنا وهمية ومتخزنة في متصفحك (localStorage)
// يعني بتفضل محفوظة حتى لو قفلت الصفحة، لكنها مش على سيرفر حقيقي
// ============================================

// قراءة بيانات من المتصفح
function dbRead(key, fallback){
  var raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch (e) { return fallback; }
}

// كتابة بيانات في المتصفح
function dbWrite(key, value){
  localStorage.setItem(key, JSON.stringify(value));
}

// حالات الشحنة الممكنة
var STATUSES = ['Pending', 'On the way', 'Delivered'];

// أول تشغيل: بنزرع حساب أدمن وعميل وشحنتين تجريبيين عشان الموقع ميبقاش فاضي
function seedData(){
  var users = dbRead('fw_users', null);
  if (!users) {
    users = [
      { id: 1, name: 'Admin', email: 'admin@fastway.com', pass: 'admin123', role: 'admin' },
      { id: 2, name: 'Ahmed Demo', email: 'ahmed@test.com', pass: '123456', role: 'customer' }
    ];
    dbWrite('fw_users', users);
  }
  var shipments = dbRead('fw_shipments', null);
  if (!shipments) {
    shipments = [
      { id: 'FW1001', userId: 2, from: 'Kafr El Dawar', to: 'Cairo', weight: 3, type: 'Parcel', price: 90, status: 'On the way' },
      { id: 'FW1002', userId: 2, from: 'Alexandria', to: 'Tanta', weight: 1, type: 'Documents', price: 40, status: 'Delivered' }
    ];
    dbWrite('fw_shipments', shipments);
  }
}

function getUsers(){ return dbRead('fw_users', []); }
function saveUsers(u){ dbWrite('fw_users', u); }
function getShipments(){ return dbRead('fw_shipments', []); }
function saveShipments(s){ dbWrite('fw_shipments', s); }

// دور على شحنة برقم التتبع
function findShipment(code){
  var all = getShipments();
  for (var i = 0; i < all.length; i++) {
    if (all[i].id.toLowerCase() === String(code).toLowerCase()) return all[i];
  }
  return null;
}

// الجلسة: مين المستخدم الداخل حالياً
function setSession(user){ dbWrite('fw_session', user); }
function getSession(){ return dbRead('fw_session', null); }
function logout(){ localStorage.removeItem('fw_session'); location.href = 'signup.html'; }

// حماية الصفحات
function requireCustomer(){
  var s = getSession();
  if (!s) { location.href = 'signup.html'; return null; }
  return s;
}
function requireAdmin(){
  var s = getSession();
  if (!s || s.role !== 'admin') { location.href = 'signup.html'; return null; }
  return s;
}

// رقم تتبع عشوائي جديد
function newTrackingId(){
  return 'FW' + Math.floor(1000 + Math.random() * 9000);
}

// حساب سعر الشحن: سعر أساسي حسب الوجهة + 10 جنيه لكل كيلو
// ولو الحجم كبير (أكتر من 50 ألف سم مكعب) بنضيف 20 جنيه
function calcPrice(weight, length, width, height, destination){
  var base = (destination === 'local') ? 30 : 60;
  var price = base + weight * 10;
  var volume = length * width * height;
  if (volume > 50000) price += 20;
  return Math.round(price);
}

// حماية بسيطة لما نعرض نص المستخدم جوه HTML
function esc(t){
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ============================================
// كود الصفحة الرئيسية (الحاسبة + التتبع)
// ============================================
seedData();

// حاسبة الشحن
var calcForm = document.getElementById('calculatorForm');
if (calcForm) {
  calcForm.addEventListener('submit', function(e){
    e.preventDefault();
    var w = parseFloat(document.getElementById('weight').value);
    var l = parseFloat(document.getElementById('length').value);
    var wd = parseFloat(document.getElementById('width').value);
    var h = parseFloat(document.getElementById('height').value);
    var dest = document.getElementById('destination').value;
    var price = calcPrice(w, l, wd, h, dest);
    document.getElementById('calculatorResult').innerHTML =
      '<div class="result-box">Estimated Price: ' + price + ' EGP</div>';
  });
}

// تتبع الشحنة
var trackForm = document.getElementById('trackingForm');
if (trackForm) {
  trackForm.addEventListener('submit', function(e){
    e.preventDefault();
    var code = document.getElementById('trackingNumber').value.trim();
    var sh = findShipment(code);
    var box = document.getElementById('trackingResult');
    if (sh) {
      box.innerHTML = '<div class="result-box">Shipment <b>' + esc(sh.id) + '</b>: ' + esc(sh.from) +
        ' to ' + esc(sh.to) + ' — Status: <b>' + esc(sh.status) + '</b></div>';
    } else {
      box.innerHTML = '<div class="msg err">Tracking number not found. Check the number and try again.</div>';
    }
  });
}
