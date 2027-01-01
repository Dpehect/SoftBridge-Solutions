/* Katalog. Yeni ürün: buraya satır ekle, model için js/models.js içindeki kurucuyu yaz. */
const C={toprak:['Sarı-yeşil','#ffe01b','#0b8a3e'],mavi:['Mavi','#5aa9f2','#2c74c9'],beyaz:['Beyaz','#ffffff','#d9dde2'],kahve:['Kahve','#6b3216','#35170a'],bakir:['Bakır','#e08a55','#a9552a'],yesil:['Yeşil','#0b8a3e','#075c29']};
const LEN={2:0,3:150}; // en kısa kablo 2 m; price alanı 2 m fiyatıdır
const F={blue:['#5aa9f2','#35170a'],yellow:['#ffe01b','#35170a'],green:['#0b7a37','#ffffff'],brown:['#35170a','#ffffff'],copper:['#e08a55','#35170a'],white:['#ffffff','#35170a']};
const PRODUCTS=[
 {id:'toprak',name:'Toprak örgü kablo',cat:'Kablolar',price:699,field:'blue',big:1,colors:['toprak','beyaz','kahve'],len:1,desc:'USB-C’den USB-C’ye. Telefonu da bilgisayarı da aynı kabloyla şarj et.',spec:{Uçlar:'USB-C, USB-C',Güç:'100 W’a kadar',Kılıf:'Naylon örgü'}},
 {id:'kup65',name:'Küp 65 W adaptör',cat:'Prizler',price:1249,field:'yellow',colors:['beyaz','kahve'],desc:'Üç cihaz, tek priz. GaN sayesinde avuç içi kadar.',spec:{Çıkış:'2 USB-C, 1 USB-A',Güç:'Toplam 65 W',Fiş:'Tip C'}},
 {id:'notr',name:'Lightning kablo',cat:'Kablolar',price:899,field:'brown',colors:['mavi','bakir','beyaz'],len:1,desc:'iPhone 14 ve öncesi için USB-C’den Lightning’e.',spec:{Uçlar:'USB-C, Lightning',Güç:'27 W’a kadar',Kılıf:'Naylon örgü'}},
 {id:'mini30',name:'Mini 30 W adaptör',cat:'Prizler',price:699,field:'white',colors:['yesil','bakir','mavi'],desc:'Telefon için fazlasıyla yeter. Cebe girer.',spec:{Çıkış:'1 USB-C',Güç:'30 W',Fiş:'Tip C'}},
 {id:'pad',name:'Manyetik şarj pedi',cat:'Kablosuz',price:1099,field:'green',colors:['beyaz','mavi'],desc:'Telefon kendi yerini bulur. Masada ya da elde kullanılır.',spec:{Güç:'15 W’a kadar',Kablo:'1,5 m, USB-C',Uyum:'Qi2 destekli telefonlar'}},
 {id:'bank',name:'Powerbank 10.000',cat:'Kablosuz',price:1499,field:'copper',big:1,colors:['kahve','beyaz','yesil'],desc:'Kalan yüzdeyi üstünde yazar. Telefonu yaklaşık iki kez doldurur.',spec:{Kapasite:'10.000 mAh',Çıkış:'1 USB-C, 1 USB-A',Güç:'30 W'}},
 {id:'klips',name:'Kablo klipsi, 6’lı',cat:'Düzen',price:229,field:'white',colors:['toprak'],desc:'Kablo masanın arkasına düşmesin. İz bırakmadan sökülür.',spec:{Adet:'6 renkli klips',Çap:'6 mm’ye kadar kablo',Yapıştırma:'Sökülebilir bant'}},
 {id:'uclu',name:'Üçlü kablo',cat:'Kablolar',price:799,field:'yellow',colors:['beyaz','mavi','bakir'],len:1,desc:'USB-C, Lightning ve micro USB tek gövdede. Misafir kablosu.',spec:{Uçlar:'USB-C, Lightning, micro USB',Güç:'Tek cihazda 60 W',Kılıf:'Naylon örgü'}},
 {id:'arac',name:'Araç şarjı 45 W',cat:'Prizler',price:649,field:'blue',colors:['beyaz','kahve'],desc:'Navigasyon açıkken bile yüzde artar.',spec:{Çıkış:'1 USB-C, 1 USB-A',Güç:'45 W',Giriş:'12–24 V'}},
 {id:'stand',name:'Masa standı',cat:'Düzen',price:649,field:'brown',colors:['bakir','beyaz','yesil'],desc:'Telefonu göz hizasına kaldırır, kablo arkadaki delikten geçer.',spec:{Malzeme:'Bükme alüminyum',Taban:'Kaymaz silikon',Uyum:'Tüm telefonlar'}}
];
const DEVICES=[
 {n:'Kulaklık',w:5,ids:['pad'],t:'Kulaklık kutusu az güç ister. Kablosuz destekliyse pede bırakman yeter.'},
 {n:'Telefon',w:25,ids:['mini30','toprak'],t:'Çoğu telefon 20–30 W arasında hızlı şarj olur. 30 W adaptör rahat karşılar.'},
 {n:'Tablet',w:45,ids:['kup65','toprak'],t:'Büyük pil, büyük adaptör. 65 W küp tableti beslerken telefona da güç kalır.'},
 {n:'Laptop',w:65,ids:['kup65','toprak'],t:'USB-C’den şarj olan ince bilgisayarların çoğu 65 W ile çalışır. Kablonun da 100 W taşıması gerekir.'}
];
