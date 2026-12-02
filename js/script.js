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
      { id: 2, name: 'Ahmed Demo', email: 'ahmed@test.com', pass: '123456', role: 'customer' },
      { id: 3, name: 'Omar Courier', email: 'courier@fastway.com', pass: 'courier123', role: 'courier' }
    ];
    dbWrite('fw_users', users);
  }
  var shipments = dbRead('fw_shipments', null);
  if (!shipments) {
    shipments = [
      { id: 'FW1001', userId: 2, from: 'Kafr El Dawar', to: 'Cairo', weight: 3, type: 'Parcel', price: 90, status: 'On the way', courierId: 3 },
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

// المحافظات: [الاسم بالإنجليزي, بالعربي, عدد أيام التوصيل]
var GOVS = [
  ['Cairo', 'القاهرة', 2],
  ['Giza', 'الجيزة', 2],
  ['Alexandria', 'الإسكندرية', 1],
  ['Beheira', 'البحيرة', 1],
  ['Matrouh', 'مطروح', 3],
  ['Kafr El Sheikh', 'كفر الشيخ', 2],
  ['Gharbia', 'الغربية', 2],
  ['Monufia', 'المنوفية', 2],
  ['Dakahlia', 'الدقهلية', 2],
  ['Damietta', 'دمياط', 3],
  ['Sharqia', 'الشرقية', 2],
  ['Qalyubia', 'القليوبية', 2],
  ['Port Said', 'بورسعيد', 3],
  ['Ismailia', 'الإسماعيلية', 3],
  ['Suez', 'السويس', 3],
  ['Faiyum', 'الفيوم', 3],
  ['Beni Suef', 'بني سويف', 3],
  ['Minya', 'المنيا', 4],
  ['Assiut', 'أسيوط', 4],
  ['Sohag', 'سوهاج', 4],
  ['Qena', 'قنا', 4],
  ['Luxor', 'الأقصر', 5],
  ['Aswan', 'أسوان', 5],
  ['Red Sea', 'البحر الأحمر', 5],
  ['New Valley', 'الوادي الجديد', 5],
  ['North Sinai', 'شمال سيناء', 5],
  ['South Sinai', 'جنوب سيناء', 5]
];

// المندوب التجريبي: لو الموقع متخزن عندك قبل كده، بنضيفه هنا
function ensureCourier(){
  var users = dbRead('fw_users', []);
  for (var i = 0; i < users.length; i++) { if (users[i].role === 'courier') return; }
  users.push({ id: 3, name: 'Omar Courier', email: 'courier@fastway.com', pass: 'courier123', role: 'courier' });
  dbWrite('fw_users', users);
  var ships = dbRead('fw_shipments', []);
  for (var k = 0; k < ships.length; k++) { if (ships[k].id === 'FW1001' && !ships[k].courierId) ships[k].courierId = 3; }
  dbWrite('fw_shipments', ships);
}

// بعد تسجيل الدخول: كل دور يروح لصفحته
function homeFor(role){
  if (role === 'admin') return 'admin.html';
  if (role === 'courier') return 'courier.html';
  return 'customer.html';
}

// صفحة المندوب: مندوب أو أدمن بس
function requireCourier(){
  var s = getSession();
  if (!s || (s.role !== 'courier' && s.role !== 'admin')) { location.href = 'signup.html'; return null; }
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

// خط زمني للشحنة: استلام ← في الطريق ← تم التسليم
function timelineHTML(status){
  var labels = ['Received', 'On the way', 'Delivered'];
  var current = STATUSES.indexOf(status);
  var html = '<ol class="timeline">';
  for (var i = 0; i < labels.length; i++) {
    var cls = (i < current) ? 'done' : (i === current ? 'done current' : '');
    html += '<li class="' + cls + '"><span class="dot"></span><b>' + labels[i] + '</b></li>';
  }
  return html + '</ol>';
}

// قايمة الهامبرجر: فتح وقفل القايمة
function toggleMenu(){
  document.getElementById('navLinks').classList.toggle('open');
  document.getElementById('menuBtn').classList.toggle('open');
}

// لون بادج الحالة: كل حالة ليها لون
function statusClass(status){
  if (status === STATUSES[2]) return 'st-delivered';
  if (status === STATUSES[1]) return 'st-transit';
  return 'st-pending';
}

// ============================================
// كود الصفحة الرئيسية (الحاسبة + التتبع)
// ============================================
seedData();
ensureCourier();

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
        ' <span class="arrow">→</span> ' + esc(sh.to) + '</div>' + timelineHTML(sh.status) + mapsBlock(sh);
    } else {
      box.innerHTML = '<div class="msg err">Tracking number not found. Check the number and try again.</div>';
    }
  });
}


// ============================================
// خرائط جوجل (من غير مفتاح API)
// بنستخدم iframe عادي ورابط "افتح في خرائط جوجل"
// ============================================
function mapsBlock(sh){
  var dest = (sh.address ? sh.address + ', ' : '') + sh.to + ', Egypt';
  var from = sh.from + ', Egypt';
  var embed = 'https://maps.google.com/maps?saddr=' + encodeURIComponent(from) +
              '&daddr=' + encodeURIComponent(dest) + '&output=embed';
  var link = 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(from) +
             '&destination=' + encodeURIComponent(dest);
  return '<div class="map-box"><iframe src="' + embed + '" loading="lazy" title="Map"></iframe>' +
         '<a class="link" target="_blank" href="' + link + '">Open in Google Maps</a></div>';
}

// في صفحة العميل: يفتح العنوان اللي كتبه على خرائط جوجل
function openAddrMap(){
  var parts = [
    document.getElementById('ship-address').value.trim(),
    document.getElementById('ship-to').value.trim(),
    'Egypt'
  ];
  var q = parts.filter(function(x){ return x; }).join(', ');
  window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q), '_blank');
  return false;
}

// ============================================
// عربي / English
// القاموس: النص الإنجليزي ← النص العربي
// أي نص يطلع في الصفحة وبيطابق مفتاح هنا بيتترجم لوحده
// عشان تضيف ترجمة جديدة: ضيف سطر جديد هنا بس
// ============================================
var AR = {
  'Rates': 'الأسعار',
  'Courier': 'المندوب',
  'Shipping across Egypt': 'شحن داخل مصر كلها',
  'Your parcel, tracked from the first minute.': 'طردك متتبَّع من أول دقيقة.',
  'Fixed prices, one tracking number, and a courier who tells you before anything goes wrong.': 'أسعار ثابتة، ورقم تتبع واحد، ومندوب يبلغك قبل أن تسوء الأمور.',
  'Track a parcel': 'تتبّع طردك',
  'governorates covered': 'محافظة نغطيها',
  'See delivery rates': 'شاهد أسعار التوصيل',
  'Door to door, with a courier you can call.': 'من الباب إلى الباب، مع مندوب يمكنك الاتصال به.',
  'Prices that do not change at the door': 'أسعار لا تتغير عند الباب',
  'Inside the governorate starts at 30 EGP plus 10 EGP per kg. Other governorates start at 60 EGP.': 'داخل المحافظة تبدأ من 30 جنيهاً مع 10 جنيهات لكل كيلو. المحافظات الأخرى تبدأ من 60 جنيهاً.',
  'See all rates': 'شاهد كل الأسعار',
  'Open the contact page': 'افتح صفحة التواصل',
  'How we price': 'كيف نحسب السعر',
  'Base price inside governorate': 'السعر الأساسي داخل المحافظة',
  'Base price other governorates': 'السعر الأساسي للمحافظات الأخرى',
  'Every kilogram': 'كل كيلوجرام',
  'Big parcel (over 50,000 cm³)': 'طرد كبير (أكثر من 50,000 سم³)',
  'The price you see here is the price you pay.': 'السعر الذي تراه هنا هو السعر الذي تدفعه.',
  'Shipping Rates': 'أسعار الشحن',
  'Pick a governorate to see the delivery time and the price for a 1 kg parcel.': 'اختر المحافظة لمعرفة مدة التوصيل وسعر طرد وزنه 1 كجم.',
  'Search governorate...': 'ابحث عن محافظة...',
  'Governorate': 'المحافظة',
  'Delivery time': 'مدة التوصيل',
  'Price for 1 kg': 'سعر 1 كجم',
  'Each extra kg': 'كل كيلو إضافي',
  '1 day': 'يوم واحد',
  '2 days': 'يومان',
  '3 days': '3 أيام',
  '4 days': '4 أيام',
  '5 days': '5 أيام',
  'No results.': 'لا توجد نتائج.',
  'Prices here are demo prices for the competition project.': 'الأسعار هنا تجريبية لمشروع المسابقة.',
  'Questions about a parcel, a price, or a delivery? Write to us.': 'أسئلة عن طرد أو سعر أو توصيل؟ اكتب لنا.',
  'Office': 'المكتب',
  'Phone': 'الهاتف',
  'Kafr El Dawar, Beheira, Egypt': 'كفر الدوار، البحيرة، مصر',
  'Working hours': 'مواعيد العمل',
  'Every day, 9 AM to 9 PM': 'كل يوم، من 9 صباحاً إلى 9 مساءً',
  'Send us a message': 'أرسل لنا رسالة',
  'Your Name': 'اسمك',
  'Your Email': 'بريدك الإلكتروني',
  'Message': 'الرسالة',
  'Write your message here': 'اكتب رسالتك هنا',
  'Send Message': 'إرسال الرسالة',
  'Thanks! Your message was sent. We will reply soon.': 'شكراً! تم إرسال رسالتك. سنرد قريباً.',
  'Messages': 'الرسائل',
  'Date': 'التاريخ',
  'No messages yet.': 'لا توجد رسائل بعد.',
  'Courier Dashboard': 'لوحة المندوب',
  'My Deliveries': 'توصيلاتي',
  'Update the status after each step. The customer sees it on the tracking page.': 'حدّث الحالة بعد كل خطوة. يراها العميل في صفحة التتبع.',
  'No shipments assigned to you yet.': 'لا توجد شحنات مسندة إليك بعد.',
  'Unassigned': 'غير معيّن',
  'Map': 'الخريطة',
  'Shipping Rates ': 'أسعار الشحن',
  'Contact Us ': 'اتصل بنا',
  'Cairo': 'القاهرة',
  'Kafr El Dawar': 'كفر الدوار',
  'Alexandria': 'الإسكندرية',
  'Tanta': 'طنطا',
  'Beheira': 'البحيرة',
  'Giza': 'الجيزة',
  'Matrouh': 'مطروح',
  'Kafr El Sheikh': 'كفر الشيخ',
  'Gharbia': 'الغربية',
  'Monufia': 'المنوفية',
  'Dakahlia': 'الدقهلية',
  'Damietta': 'دمياط',
  'Sharqia': 'الشرقية',
  'Qalyubia': 'القليوبية',
  'Port Said': 'بورسعيد',
  'Ismailia': 'الإسماعيلية',
  'Suez': 'السويس',
  'Faiyum': 'الفيوم',
  'Beni Suef': 'بني سويف',
  'Minya': 'المنيا',
  'Assiut': 'أسيوط',
  'Sohag': 'سوهاج',
  'Qena': 'قنا',
  'Luxor': 'الأقصر',
  'Aswan': 'أسوان',
  'Red Sea': 'البحر الأحمر',
  'New Valley': 'الوادي الجديد',
  'North Sinai': 'شمال سيناء',
  'South Sinai': 'جنوب سيناء',
  'Home': 'الرئيسية', 'Calculator': 'الحاسبة', 'Tracking': 'التتبع', 'About Us': 'من نحن',
  'Contact': 'تواصل معنا', 'Sign In': 'تسجيل الدخول', 'Logout': 'تسجيل الخروج',
  'Fast & Safe Delivery': 'توصيل سريع وآمن',
  'We deliver your packages safely and quickly to your destination.': 'نوصّل طرودك بأمان وسرعة إلى وجهتها.',
  'Calculate Shipping': 'احسب تكلفة الشحن',
  'Our Services': 'خدماتنا', 'Home Delivery': 'التوصيل للمنازل',
  'We deliver packages directly to your door.': 'نوصّل الطرود إلى باب منزلك.',
  'Express Shipping': 'الشحن السريع', 'Fast delivery for urgent shipments.': 'توصيل سريع للشحنات العاجلة.',
  'Business Shipping': 'شحن الشركات', 'Shipping solutions for businesses and stores.': 'حلول شحن للشركات والمتاجر.',
  'Contact Us': 'اتصل بنا',
  'Smart Shipping Calculator': 'حاسبة الشحن الذكية', 'Calculate your shipping cost easily.': 'احسب تكلفة شحنتك بسهولة.',
  'Weight (KG)': 'الوزن (كجم)', 'Length (CM)': 'الطول (سم)', 'Width (CM)': 'العرض (سم)', 'Height (CM)': 'الارتفاع (سم)',
  'Destination': 'الوجهة', 'Inside Governorate': 'داخل المحافظة', 'Outside Governorate': 'خارج المحافظة',
  'Calculate Price': 'احسب السعر',
  'Track Your Shipment': 'تتبّع شحنتك', 'Enter your tracking number to check your shipment.': 'اكتب رقم التتبع لمعرفة حالة شحنتك.',
  'Enter Tracking Number': 'اكتب رقم التتبع', 'Track Now': 'تتبّع الآن',
  'Received': 'تم الاستلام', 'On the way': 'في الطريق', 'Delivered': 'تم التسليم', 'Pending': 'قيد الانتظار',
  'Shipment': 'الشحنة', 'Open in Google Maps': 'افتح في خرائط جوجل', 'Map': 'الخريطة',
  'Tracking number not found. Check the number and try again.': 'رقم التتبع غير موجود. تأكد من الرقم وحاول مرة أخرى.',
  'Welcome': 'أهلاً بك', 'Sign in to your account or create a new one.': 'سجّل الدخول إلى حسابك أو أنشئ حساباً جديداً.',
  'Login': 'دخول', 'Create Account': 'إنشاء حساب', 'Email': 'البريد الإلكتروني', 'Password': 'كلمة المرور',
  'Full Name': 'الاسم الكامل', 'Your full name': 'اسمك الكامل', 'At least 6 characters': '6 أحرف على الأقل',
  'Password must be at least 6 characters.': 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.',
  'This email is already registered. Try logging in.': 'هذا البريد مسجل من قبل. جرّب تسجيل الدخول.',
  'Wrong email or password.': 'البريد أو كلمة المرور غير صحيحة.',
  'Request a New Shipment': 'طلب شحنة جديدة', 'From (pickup city)': 'من (مدينة الاستلام)', 'To (delivery city)': 'إلى (مدينة التسليم)',
  'e.g. Kafr El Dawar': 'مثال: كفر الدوار', 'e.g. Cairo': 'مثال: القاهرة', 'e.g. 2': 'مثال: 2',
  'Delivery address (optional)': 'عنوان التسليم (اختياري)', 'Street, building, area': 'الشارع، رقم المبنى، المنطقة',
  'Check address on Google Maps': 'تحقق من العنوان على خرائط جوجل', 'Address': 'العنوان',
  'Shipment Type': 'نوع الشحنة', 'Parcel': 'طرد', 'Documents': 'مستندات', 'Goods': 'بضائع', 'Furniture': 'أثاث',
  'Submit Shipment': 'إرسال الشحنة', 'My Shipments': 'شحناتي',
  'Tracking #': 'رقم التتبع', 'From': 'من', 'To': 'إلى', 'Type': 'النوع', 'Weight': 'الوزن', 'Price': 'السعر', 'Status': 'الحالة',
  'Waybill': 'البوليصة', 'Print': 'طباعة',
  'No shipments yet. Create your first one above.': 'لا توجد شحنات بعد. أنشئ أول شحنة من النموذج أعلاه.',
  'Shipment submitted! Your tracking number:': 'تم تسجيل الشحنة! رقم التتبع الخاص بك:',
  '(save it to track your shipment)': '(احفظه لتتبع شحنتك)',
  'Quick Stats': 'إحصائيات سريعة', 'Registered Users': 'المستخدمون المسجلون', 'Shipments': 'الشحنات',
  'All Shipments': 'كل الشحنات', 'Customer': 'العميل', 'Users': 'المستخدمون', 'Name': 'الاسم', 'Role': 'الصلاحية',
  'Admin': 'أدمن', 'No shipments yet.': 'لا توجد شحنات بعد.',
  'Print Waybill': 'اطبع البوليصة', 'Loading...': 'جاري التحميل...', 'Shipment not found': 'الشحنة غير موجودة',
  'Go back to your shipments and try again.': 'ارجع إلى شحناتك وحاول مرة أخرى.',
  'Keep this paper with the parcel. Track it at any time with the number above.': 'احتفظ بهذه الورقة مع الطرد. يمكنك تتبعه في أي وقت بالرقم أعلاه.',
  'About FastWay': 'عن فاست واي',
  'We started with one question: why does a parcel to the next city take three days?': 'بدأنا بسؤال واحد: لماذا يستغرق وصول طرد إلى المدينة المجاورة ثلاثة أيام؟',
  'FastWay is a small shipping company built around a simple promise. You always know where your package is, and you always know what it costs before you send it.': 'فاست واي شركة شحن صغيرة قامت على وعد بسيط: تعرف دائماً أين طردك، وتعرف تكلفته قبل أن ترسله.',
  'Our story': 'قصتنا',
  'It began in Kafr El Dawar, with a few friends carrying orders for local shops on motorbikes. The shop owners kept asking the same two things: "Where is my order?" and "How much will it cost?" Nobody could answer quickly.': 'بدأت القصة في كفر الدوار، مع أصدقاء قليلين ينقلون طلبات المحلات المحلية على دراجات نارية. وكان أصحاب المحلات يسألون السؤالين نفسيهما: "أين طلبي؟" و"كم ستكون التكلفة؟" ولم يكن أحد يجيب بسرعة.',
  'So we wrote down every price, gave every parcel a number, and told the customer at each step. That habit is still the whole company.': 'لذلك كتبنا كل الأسعار، وأعطينا كل طرد رقماً، وأبلغنا العميل في كل خطوة. ما زالت هذه العادة هي الشركة كلها.',
  '24h': '24 ساعة', '48h': '48 ساعة', '1 number': 'رقم واحد', 'inside the governorate': 'داخل المحافظة',
  'to other governorates': 'إلى المحافظات الأخرى', 'per parcel, from pickup to door': 'لكل طرد، من الاستلام حتى الباب',
  'How a parcel travels with us': 'كيف يسافر طردك معنا',
  'You order online': 'تطلب أونلاين', 'Fill in the shipment form. The price appears straight away, no phone calls.': 'املأ نموذج الشحنة. يظهر السعر فوراً بدون مكالمات.',
  'We pick it up': 'نستلمه منك', 'A courier collects it and the status changes to': 'يستلمه المندوب وتتغير الحالة إلى', 'then': 'ثم',
  'You follow it': 'تتابعه', 'Type your tracking number on the Tracking page whenever you want.': 'اكتب رقم التتبع في صفحة التتبع في أي وقت.',
  'It arrives': 'يصل إليك', 'When it reaches the door, the status becomes': 'عندما يصل إلى الباب تصبح الحالة',
  'What we promise': 'وعدنا لك',
  'A fixed price shown before you confirm. No surprise fees at the door.': 'سعر ثابت يظهر قبل التأكيد. بدون رسوم مفاجئة عند الباب.',
  'One tracking number for every shipment, visible to you and to us.': 'رقم تتبع واحد لكل شحنة، تراه أنت ونراه نحن.',
  'If something is late, we tell you first, not the other way round.': 'إذا تأخر شيء نبلغك نحن أولاً، لا العكس.',
  'Ready to send something?': 'هل أنت جاهز للشحن؟', 'Check the price in ten seconds.': 'اعرف السعر في عشر ثوانٍ.',
  'Open the calculator': 'افتح الحاسبة',
  'Shipping Company': 'شركة الشحن', 'Shipping Calculator': 'حاسبة الشحن', 'Track Shipment': 'تتبع الشحنة',
  'My Shipments ': 'شحناتي', 'Admin Dashboard': 'لوحة الأدمن', 'About Us ': 'من نحن'
};
var AR_PATTERNS = [
  [/^Welcome, (.+)$/, 'أهلاً، $1'],
  [/^Estimated Price: (.+) EGP$/, 'السعر التقديري: $1 جنيه'],
  [/^(\d+(?:\.\d+)?) EGP$/, '$1 جنيه'],
  [/^\+(\d+) EGP$/, '+$1 جنيه'],
  [/^Demo courier account: (.+)$/, 'حساب المندوب التجريبي: $1'],
  [/^(.+) KG$/, '$1 كجم'],
  [/^Email: (.+)$/, 'البريد الإلكتروني: $1'],
  [/^Phone: (.+)$/, 'الهاتف: $1'],
  [/^Demo admin account: (.+)$/, 'حساب الأدمن التجريبي: $1'],
  [/^Copyright © 2026 FastWay Shipping$/, 'جميع الحقوق محفوظة © 2026 فاست واي للشحن']
];

var LANG = (localStorage.getItem('fw_lang') === 'ar') ? 'ar' : 'en';
var ORIG = new WeakMap();
var TITLE_EN = document.title;

function trText(s){
  if (AR.hasOwnProperty(s)) return AR[s];
  for (var i = 0; i < AR_PATTERNS.length; i++) {
    if (AR_PATTERNS[i][0].test(s)) return s.replace(AR_PATTERNS[i][0], AR_PATTERNS[i][1]);
  }
  return s;
}

// ترجمة (أو رجوع) عقدة نص واحدة
function fixNode(n){
  var p = n.parentNode;
  if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.nodeName === 'TEXTAREA') return;
  if (p.closest && p.closest('[data-no-tr]')) return;
  if (LANG === 'ar') {
    var full = ORIG.has(n) ? ORIG.get(n) : n.nodeValue;
    var core = full.replace(/\s+/g, ' ').trim();
    if (!core) return;
    var tr = trText(core);
    if (tr !== core) {
      ORIG.set(n, full);
      n.nodeValue = full.match(/^\s*/)[0] + tr + full.match(/\s*$/)[0];
    }
  } else if (ORIG.has(n)) {
    n.nodeValue = ORIG.get(n);
    ORIG.delete(n);
  }
}

function fixTree(root){
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  var list = [], n;
  while ((n = w.nextNode())) list.push(n);
  for (var i = 0; i < list.length; i++) fixNode(list[i]);
  if (root.querySelectorAll) {
    var els = root.querySelectorAll('[placeholder]');
    for (var k = 0; k < els.length; k++) {
      if (!els[k].dataset.phEn) els[k].dataset.phEn = els[k].getAttribute('placeholder');
      els[k].setAttribute('placeholder', LANG === 'ar' ? trText(els[k].dataset.phEn) : els[k].dataset.phEn);
    }
  }
}

function applyLang(){
  var ar = (LANG === 'ar');
  document.documentElement.setAttribute('dir', ar ? 'rtl' : 'ltr');
  document.documentElement.setAttribute('lang', ar ? 'ar' : 'en');
  fixTree(document.body);
  // عنوان التبويب
  var parts = TITLE_EN.split(' | ');
  document.title = ar ? ('فاست واي | ' + trText(parts[1] || '')) : TITLE_EN;
  var b = document.getElementById('langBtn');
  if (b) b.textContent = ar ? 'English' : 'العربية';
}

function toggleLang(){
  LANG = (LANG === 'ar') ? 'en' : 'ar';
  localStorage.setItem('fw_lang', LANG);
  applyLang();
}

// أي محتوى بيتضاف بعد التحميل (جداول، رسايل) بيتترجم تلقائي
new MutationObserver(function(muts){
  if (LANG !== 'ar') return;
  muts.forEach(function(m){
    for (var i = 0; i < m.addedNodes.length; i++) {
      var nd = m.addedNodes[i];
      if (nd.nodeType === 3) fixNode(nd); else if (nd.nodeType === 1) fixTree(nd);
    }
  });
}).observe(document.body, { childList: true, subtree: true });

applyLang();
