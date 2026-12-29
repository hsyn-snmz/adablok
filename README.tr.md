<p align="center"><img src="src/renderer/assets/logo.svg" width="96" alt=""></p>
<h1 align="center">Adablok</h1>
<p align="center"><b>Devre, kod, simülasyon ve karta yükleme tek uygulamada.</b><br>Arduino’ya yeni başlayan herkes için.</p>
<p align="center"><a href="https://hsyn-snmz.github.io/adablok/tr/"><b>Sitede dene</b></a></p>
<p align="center"><a href="README.md">English</a> · <b>Türkçe</b></p>

## Hepsi tek uygulamada

Devreyi bir programda çizip kodu başkasında yazmak, sonra üçüncüsünde denemek yok. Dördü de aynı pencerede, aynı projede:

| 1. Devreni burada çiz | 2. Kodunu burada yaz |
| --- | --- |
| ![Park sensörünün devresi](pictures/steps/tr/circuit.webp) | ![Aynı projenin blokları ve C++ kodu](pictures/steps/tr/code.webp) |
| Parçaları tak, kabloları çek. Yanlışlarda uygulama seni uyarır. | Blokları birbirine tak. Bloklar devrendeki parçaları tanır, C++ kodu da yanında görünür. |
| **3. Simülasyonu burada yap** | **4. Karta buradan yükle** |
| ![Aynı proje simülasyonda](pictures/steps/tr/simulation.webp) | ![Aynı proje karta yükleniyor](pictures/steps/tr/upload.webp) |
| Çizdiğin devre, yazdığın kodla çalışır. Sensörü oynat, parlayan bloğu izle. | USB kablosunu tak, tek düğmeye bas. Aynı program gerçek Arduino’da çalışır. |

![Simülasyonda gezen ışık: çalışan bloğun çevresi çizilir](pictures/running-light.gif)

## Kartlar

![Arduino Nano, Uno ve Mega 2560 aynı ölçekte](pictures/boards.webp)

Projenin kartını sen seçersin, sonradan da değiştirebilirsin. Bloklar üçünde de aynıdır.

| | Nano | Uno | Mega 2560 |
| --- | --- | --- | --- |
| Neye uygun? | küçük devreler, breadboard’a takılır | ilk adımlar | çok parçalı projeler |
| Dijital pin | 14 | 14 | 54 |
| Analog pin | 8 | 6 | 16 |
| Parlaklık ve hız pini (PWM) | 6 | 6 | 15 |
| Program yeri | 30 KB | 31,5 KB | 248 KB |

## İndir

**Adablok-Setup** dosyasını [sürümler sayfasından](https://github.com/hsyn-snmz/adablok/releases/latest) indir. 64 bit Windows ve yaklaşık 700 MB boş yer gerekir; internet istemez. Yönetici iznini yalnızca klon kart (CH340) sürücüsü için sorar, istemezsen işaretini kaldırırsın.

Kurulum dosyası henüz imzalı değil, bu yüzden Windows “Windows kişisel bilgisayarınızı korudu” diyebilir. **Ek bilgi**’ye, sonra **Yine de çalıştır**’a bas. Projelerin `Belgeler\Adablok` klasöründe durur, uygulamayı kaldırsan da silinmez.

## Diller

Uygulamanın tamamı, blokları, görevleri ve kütüphanesiyle birlikte altı dildedir. Dili ayarlardan seçersin.

| Dil | |
| --- | --- |
| 🇹🇷 Türkçe | Türkçe |
| 🇬🇧 İngilizce | English |
| 🇪🇸 İspanyolca | Español |
| 🇧🇷 Portekizce (Brezilya) | Português (Brasil) |
| 🇩🇪 Almanca | Deutsch |
| 🇫🇷 Fransızca | Français |

Asıl dil Türkçedir. Diğer beş dili henüz anadili olan biri okumadı, düzeltmeler çok işe yarar.

![Aynı program altı dilde](pictures/languages.webp)

Yanlış mı buldun, kendi dilini mi eklemek istiyorsun? Bütün yazılar [`src/locales`](src/locales) klasöründe, her dil için bir dosyada.

## Neler yapabilir?

- **Devre:** Parçaları breadboard’a tak, kabloları çek. Uygulama kısa devre ya da dirençsiz LED gibi yanlışlarda uyarır.
- **Kod:** Bloklar C++ ile bire bir aynıdır. C++ kodu yanında görünür, Arduino projesi olarak dışa aktarılabilir.
- **Simülasyon:** Derlenen program, simüle edilen çipte 2D ve 3D çalışır. Duraklat, blok blok ilerle, seri ekranı oku, voltmetreyle ölç.
- **Yükleme:** Aynı programı USB ile gerçek karta gönder.
- **Öğrenme:** Adım adım 11 görev, 89 örnek proje ve 68 sayfalık resimli kütüphane.
- **İnternetsiz:** Derleyici ve bütün kütüphaneler uygulamayla gelir. Hesap yok, internet gerekmez, hiçbir yere bilgi gönderilmez.

| | |
| --- | --- |
| ![Ana sayfa](pictures/home.webp) | ![Yaya geçidi 3D’de](pictures/three.webp) |

## Parçalar ve bloklar

<!-- lists -->
### Giriş elemanları (6)

Elinle yaptığın hareketi karta bildirirler.

| Parça | Ne yapar? | Blokları |
| --- | --- | --- |
| **Buton** | Basınca sol ve sağ uçları birbirine bağlar, bırakınca ayırır. | Buton basılı mı? |
| **Açma kapama anahtarı** | Kaydırınca ortadaki ucu bir yandaki uca bağlar. Bıraktığın yerde kalır. | Anahtar açık mı? |
| **Potansiyometre** | Düğmesini çevirince orta ucundaki gerilim değişir. Kart bunu 0 ile 1023 arası bir sayı olarak okur. | Potansiyometre değeri |
| **Joystick** | İki yöne hareketi iki ayrı sayı olarak verir. Topuza bastırınca buton gibi çalışır. | Joystick değeri, Joystick basılı mı? |
| **Tuş takımı** | Üstünde rakamlar ve harfler olan tuşlardır. Şifre ya da sayı yazmak için kullanılır. | Tuşa basıldı mı?, Basılan tuş, Seçilen tuş basılı mı?, Tuşlarla yazılanı oku |
| **Bluetooth modülü** | Telefonla kablosuz konuşur. Gelen harfleri karta iletir, kartın yazdıklarını telefona gönderir. | Bluetooth’tan veri geldi mi?, Bluetooth’tan gelen harf, Bluetooth’tan gelen yazı, Bluetooth’a yaz |

### Sensörler (14)

Çevreyi ölçer ve karta haber verirler.

| Parça | Ne yapar? | Blokları |
| --- | --- | --- |
| **Mesafe sensörü** | Duyamadığımız bir ses gönderir ve geri dönmesini bekler. Geçen süreden uzaklığı bulur. | Mesafe |
| **Sıcaklık ve nem sensörü** | Havanın sıcaklığını ve nemini ölçer (DHT11). Saniyede en çok bir kez okunur. | Sıcaklık ya da nem |
| **Işık sensörü (LDR)** | Işık artınca direnci azalan bir parçadır. Ortamın ne kadar aydınlık olduğunu ölçer. | Işık değeri |
| **Ses sensörü** | Mikrofonu vardır. Yüksek bir ses duyunca dijital ucu değişir. | Ses var mı?, Ses değeri |
| **Çizgi sensörü** | Altındaki zemine ışık tutar ve siyah mı beyaz mı olduğunu anlar. | Siyah çizgi var mı? |
| **Sıcaklık sensörü (NTC)** | Isınınca direnci azalan bir parçadır. Sıcaklığı ölçmek için kullanılır. | Sıcaklık (NTC) |
| **Sıcaklık sensörü (LM35)** | Sıcaklığı voltaja çevirir. Her derece için 0,01 volt verir. | LM35 değeri |
| **Engel sensörü** | Önüne bir şey gelince haber verir. Göremediğimiz kızılötesi ışık kullanır. | Engel var mı? |
| **Toprak nem sensörü** | Toprağa batırılır ve ne kadar ıslak olduğunu ölçer. Kuru toprakta sayı büyür. | Toprak nemi |
| **Hareket sensörü (PIR)** | Önünde bir insan ya da hayvan hareket edince haber verir. | Hareket var mı? |
| **Eğim sensörü** | Eğilince haber verir. İçinde yuvarlanan küçük bir bilye vardır. | Eğik mi? |
| **Su seviyesi sensörü** | Üzerindeki çizgiler suya değdikçe daha büyük bir sayı verir. | Su seviyesi |
| **Renk sensörü** | Önündeki şeyin rengini görür. Kendi ışığıyla aydınlatır ve geri dönen ışığı ölçer. | Renk bu mu?, Renk değeri |
| **Yağmur sensörü** | Üstüne su damlayınca haber verir. Plaka ıslandıkça sayı küçülür. | Yağmur |

### Çıkış elemanları (8)

Işık, ses ve yazıyla sonucu gösterirler.

| Parça | Ne yapar? | Blokları |
| --- | --- | --- |
| **LED** | Üzerinden akım geçince yanan küçük bir ışıktır. Uzun bacağı + uçtur, akım yalnızca ondan girer. | Pini YÜKSEK ya da DÜŞÜK yap, Parlaklık veya hız |
| **Pasif buzzer** | Verdiğin frekansta ses çıkarır, bu yüzden nota çalabilir. | Nota çal, Notayı vuruşla çal, Melodi çal, Kısa ses çal |
| **RGB LED** | İçinde kırmızı, yeşil ve mavi üç LED vardır. Güçlerini değiştirince her renk oluşur. | Renk seç, Renk karıştır |
| **LED halkası** | Sekiz renkli LED bir halkada. Tek kabloyla her birine ayrı renk verilir. | Halkada tek LED, Halkada karışık renk, Bütün halka, Gökkuşağı, Halka parlaklığı, Halkayı söndür |
| **Aktif buzzer** | Pin YÜKSEK olunca hep aynı sesi çıkarır. Nota çalamaz. | Pini YÜKSEK ya da DÜŞÜK yap |
| **LCD ekran** | İki satıra 16 harf sığan ekrandır. Yalnızca dört kabloyla bağlanır. | LCD’ye yaz, LCD yazısını kaydır, LCD işareti çiz, LCD’ye işaret koy, LCD’yi temizle, LCD ışığı |
| **7 segment gösterge (1 haneli)** | Yedi ışıklı parçadan bir rakam oluşturur. Her parça ayrı bir LED’dir. | Rakam göster |
| **7 segment gösterge (4 haneli)** | Dört rakamı yalnızca iki pinle gösterir. İçindeki yonga gerisini yapar. | Sayı göster, Göstergeyi temizle |

### Motorlar ve güç (9)

Bir şeyleri hareket ettirir ve gereken gücü sağlarlar.

| Parça | Ne yapar? | Blokları |
| --- | --- | --- |
| **Servo motor** | Kolunu söylediğin açıya çevirir ve orada tutar. 0 ile 180 derece arasında döner. | Servoyu döndür |
| **Step motor** | Adım adım döner. Kaç derece döneceğini sen söylersin. | Step motoru döndür, Adım at, Step motor hızı |
| **Motor sürücü** | Kartın pinleri motoru döndürecek kadar güçlü değildir. Bu parça pilin gücünü motora verir ve yönünü seçer. | Motoru döndür, Motoru durdur |
| **DC motor** | Elektrik verince döner. Uçlarını değiştirirsen ters yöne döner. | Motoru döndür, Motoru durdur |
| **Redüktörlü motor** | Arabaların tekerleğini döndürür. İçindeki dişliler onu yavaş ama güçlü yapar. | Motoru döndür, Motoru durdur |
| **Röle** | Küçük bir işaretle başka bir devreyi açıp kapatan anahtardır. Şebeke elektriğine asla bağlama, yalnızca pille kullan. | Röleyi aç ya da kapat |
| **Su pompası** | Elektrik verince suyu hortumdan akıtır. Kartın pinleri ona yetmez, bu yüzden röleyle açılıp kapanır. | Röleyi aç ya da kapat |
| **Pil (9V)** | Motor gibi çok güç isteyen parçalara elektrik verir. Uçlarını birbirine değdirme. | – |
| **5V güç kaynağı** | Prizden 5 volt verir. Kartın yetmediği parçaları besler. | – |

**Bunlar da var:** Direnç, Breadboard.

### Kod blokları (154)

<details><summary><b>Yapı</b> (6 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **En üstte** | Buradaki satırlar her şeyden önce okunur. Değişkenler ve kütüphaneler buraya yazılır. |
| **Başlayınca** | İçindekiler kart açılınca bir kez çalışır. |
| **Sürekli tekrarla** | İçindekiler kart açık kaldıkça baştan sona tekrar tekrar çalışır. |
| **Not** | Kendine not yazarsın. Kart bu satırı okumaz. |
| **Kütüphane ekle** | Hazır yazılmış kodları programına katar. Parça blokları bunu kendisi yapar. |
| **Sabit tanımla** | Bir ada değer verir. Program derlenmeden önce adın yerine değer yazılır. |

</details>
<details><summary><b>Pinler</b> (8 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Pin ayarı** | Pinin ses, ışık gibi bir şeyi çalıştıracağını mı yoksa okuyacağını mı söyler. |
| **Pini YÜKSEK ya da DÜŞÜK yap** | YÜKSEK pine 5 volt verir, DÜŞÜK 0 volt yapar. LED yakıp söndürmek için kullanılır. |
| **Parlaklık veya hız** | 0 kapalı, 255 tam güçtür. Yalnızca 3, 5, 6, 9, 10 ve 11. pinlerde çalışır. |
| **Buton basılı mı?** | Butona basılıyken cevap evettir. Bir “Eğer” bloğunun içine koyulur. |
| **YÜKSEK mi, DÜŞÜK mü?** | Pinde 5 volt varsa YÜKSEK, yoksa DÜŞÜK verir. |
| **0 ile 1023 arası değer** | Pindeki gerilimi ölçer. 0 volt için 0, 5 volt için 1023 verir. |
| **YÜKSEK, DÜŞÜK** | Bir pinin iki durumundan biridir. YÜKSEK 5 volt, DÜŞÜK 0 volttur. |
| **Analog referans** | Analog ölçümde 1023’ün kaç volt sayılacağını seçer. |

</details>
<details><summary><b>Parçalar</b> (52 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Bluetooth’tan veri geldi mi?** | Telefondan okunmamış bir harf geldiyse cevap evettir. |
| **Bluetooth’tan gelen harf** | Gelen harflerden sıradakini okur. Harfi önce bir değişkene koy, çünkü her okuyuşta sıradaki harfe geçer. |
| **Bluetooth’tan gelen yazı** | Gelen bütün harfleri tek yazı yapar. Yazı bitti mi diye 1 saniye bekler. |
| **Bluetooth’a yaz** | Yazıyı ya da sayıyı telefona gönderir ve satır atlar. |
| **Renk bu mu?** | Sensörün önündeki şey bu renkteyse cevap evettir. |
| **Renk değeri** | Dönen ışıkta bu renkten ne kadar olduğunu 0 ile 255 arası bir sayıyla söyler. |
| **Sıcaklık ya da nem** | Sensörden sıcaklığı ya da nemi okur. Değer iki saniyede bir yenilenir. |
| **Rakam göster** | 0 ile 9 arası bir rakam gösterir. Başka bir sayı ışıkları söndürür. |
| **Mesafe** | Önündeki şeyin kaç santimetre uzakta olduğunu verir. Hiçbir şey yoksa -1 verir. |
| **Joystick değeri** | 0 ile 1023 arası bir sayıdır. Topuz ortadayken yaklaşık 512’dir. |
| **Joystick basılı mı?** | Topuza bastırılıyorsa cevap evettir. |
| **Tuşa basıldı mı?** | Tuş takımında yeni bir tuşa basıldıysa cevap evettir. Hangi tuş olduğunu “basılan tuş” söyler. |
| **Basılan tuş** | Son basılan tuşun işaretidir. Önce “yeni tuşa basıldı” diye sor. |
| **Seçilen tuş basılı mı?** | Seçtiğin tuşa basılı tutulurken cevap evettir. 3 × 4 tuş takımında A, B, C ve D yoktur. |
| **Tuşlarla yazılanı oku** | Bu kadar tuşa basılana kadar bekler, sonra hepsini tek yazı olarak verir. Şifre sormak için uygundur. |
| **Motoru döndür** | Hız 0 ile 255 arasındadır. Çok küçük hızda motor dönemeyebilir. |
| **Motoru durdur** | Motorun gücünü keser. |
| **LCD’ye yaz** | Yazıyı ekranda istediğin yere koyar. Satırda 16 sütun vardır. Eski yazı silinmez. |
| **LCD yazısını kaydır** | İki satırı birlikte bir harf kaydırır. Kayan yazı için “tekrarla” ve “bekle” ile kullan. |
| **LCD işareti çiz** | Kalp gibi küçük bir işaret hazırlar. Resme tıklayıp kendin de çizebilirsin. Ekrana koymak için öbür blok gerekir. |
| **LCD’ye işaret koy** | Önce işareti çizen blok çalışmalıdır. İşaret bir harf yeri kaplar. |
| **LCD’yi temizle** | Ekrandaki her şeyi siler. |
| **LCD ışığı** | Ekranın arkasındaki ışığı açar ya da kapatır. |
| **Işık değeri** | 0 ile 1023 arası bir sayıdır. Nasıl değiştiğini seri ekrana yazdırıp görebilirsin. |
| **Halkada tek LED** | Halkadaki tek bir LED’in rengini değiştirir. İlk LED’in numarası 0, sonuncununki 7’dir. |
| **Halkada karışık renk** | Üç ışığı 0 ile 255 arası karıştırıp kendi rengini yaparsın. |
| **Bütün halka** | Halkadaki bütün LED’leri aynı renk yapar. |
| **Gökkuşağı** | Bütün renkleri halkaya dizer. 0 ile 255 arası sayı değiştikçe gökkuşağı döner. |
| **Halka parlaklığı** | 0 ile 255 arası. Uygulama 50 ile başlar. Yüksek parlaklık gözü alır ve çok akım çeker. |
| **Halkayı söndür** | Halkadaki bütün LED’leri söndürür. |
| **Siyah çizgi var mı?** | Sensörün altı siyahsa cevap evettir. |
| **LM35 değeri** | 0 ile 1023 arası bir sayıdır. Dereceye çevirmek için 500 ile çarp, 1023’e böl. |
| **Sıcaklık (NTC)** | Sensörün değerini dereceye çevirir. Yanındaki direnç 10 kΩ olmalıdır. |
| **Engel var mı?** | Sensörün önünde bir şey varsa cevap evettir. |
| **Hareket var mı?** | Sensörün önünde hareket varsa cevap evettir. Hareket bitince birkaç saniye daha evet kalır. |
| **Potansiyometre değeri** | 0 ile 1023 arası bir sayıdır. Düğme ortadayken yaklaşık 512’dir. |
| **Yağmur** | 0 ile 1023 arası bir sayıdır. Kuruyken büyük, ıslandıkça küçüktür. |
| **Röleyi aç ya da kapat** | Röle açılınca COM ile NO birleşir. Yalnızca pille kullan, şebeke elektriğine bağlama. |
| **Renk seç** | LED’i seçtiğin renkte yakar. Pinler sırayla kırmızı, yeşil ve mavidir. |
| **Renk karıştır** | Üç rengin gücünü 0 ile 255 arasında sen seçersin. |
| **Servoyu döndür** | 0 bir uç, 90 orta, 180 öbür uçtur. Kolun dönmesi için biraz bekle. |
| **Toprak nemi** | 0 ile 1023 arası bir sayıdır. Toprak kurudukça büyür. |
| **Ses var mı?** | Yüksek bir ses varsa cevap evettir. Ses çok kısa sürer, bu yüzden sık sık sor. |
| **Ses değeri** | 0 ile 1023 arası bir sayıdır. Sessizken ortada durur, seste hızla oynar. |
| **Step motoru döndür** | Motoru verdiğin açı kadar döndürür. Dönme bitene kadar program bekler. |
| **Adım at** | 2048 adım bir tam turdur, 512 adım çeyrek tur. Dönme bitene kadar program bekler. |
| **Step motor hızı** | 1 ile 15 arası bir sayı yaz. Uygulama 10 ile başlar. Daha hızlı olursa motor titrer ve dönemez. |
| **Anahtar açık mı?** | Anahtar açıksa cevap evettir. Bir “Eğer” bloğunun içine koyulur. |
| **Eğik mi?** | Sensör eğildiyse cevap evettir. Kaç derece eğildiğini söylemez. |
| **Sayı göster** | 4 haneli göstergeye bir sayı yazar. |
| **Göstergeyi temizle** | 4 haneli göstergenin bütün ışıklarını söndürür. |
| **Su seviyesi** | 0 ile 1023 arası bir sayıdır. Su yükseldikçe büyür. |

</details>
<details><summary><b>Zaman</b> (4 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Bekle** | Program bu süre boyunca durur. 1000 milisaniye 1 saniyedir. |
| **Olana kadar bekle** | Cevap evet olana kadar program burada durur. Örneğin butona basılana kadar. |
| **Çok kısa bekle** | Mikrosaniye, milisaniyenin binde biridir. |
| **Geçen süre** | Kart açıldığından beri geçen süreyi verir. Beklemeden zaman ölçmek için kullanılır. |

</details>
<details><summary><b>Ses</b> (4 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Nota çal** | Buzzer başka bir ses çalana ya da susturulana kadar öter. |
| **Kısa süre çal** | Ses süre dolunca kendisi susar. Program beklemeden devam eder. |
| **Notayı vuruşla çal** | Tam vuruş 1 saniyedir, yarım vuruş onun yarısıdır. Program ses bitene kadar bekler. |
| **Sesi durdur** | Buzzer’ı susturur. |

</details>
<details><summary><b>Melodiler</b> (2 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Melodi çal** | Şarkının bütün notalarını sırayla çalar. Program şarkı bitene kadar bekler. |
| **Kısa ses çal** | Oyun ve alarmlar için birkaç notalık hazır bir ses çalar. Program ses bitene kadar bekler. |

</details>
<details><summary><b>Mantık</b> (7 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Eğer** | Sorunun cevabı evetse içindekiler çalışır. |
| **Duruma göre** | Bir değere bakar ve ona uyan bölümü çalıştırır. |
| **Karşılaştır** | İki değeri karşılaştırır. Cevap evet ya da hayırdır. |
| **İki soru birden** | “ve” için ikisi de, “veya” için biri doğru olmalıdır. |
| **Tersi** | Evet cevabını hayıra, hayırı evete çevirir. |
| **Doğru, yanlış** | Bir sorunun iki cevabından biridir. |
| **İki değerden biri** | Sorunun cevabına göre iki değerden birini verir. |

</details>
<details><summary><b>Döngüler</b> (7 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Defa tekrarla** | İçindekileri yazdığın sayı kadar tekrarlar. |
| **Sayarak tekrarla** | Her turda sayacı değiştirir. Sayacı içerideki bloklarda kullanabilirsin. |
| **Olduğu sürece tekrarla** | Cevap evet olduğu sürece tekrarlar. |
| **Olana kadar tekrarla** | Cevap hayır olduğu sürece tekrarlar, evet olunca durur. |
| **Yap, sonra sor** | Önce bir kez yapar, sonra sorar. |
| **Döngüden çık** | Tekrarı hemen bitirir. |
| **Sonraki tura geç** | Kalan blokları atlar ve yeni tura başlar. |

</details>
<details><summary><b>Değişkenler</b> (6 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Değişken oluştur** | Değişken, içinde değer saklayan adlı bir kutudur. Bir bloğun içinde oluşturulursa yalnızca orada kullanılır. |
| **Değişken** | Kutunun içindeki değeri verir. |
| **Yeni değer ver** | Kutudaki eski değerin yerine yenisini koyar. |
| **Değiştir** | Kutudaki değere ekler, çıkarır, çarpar ya da böler. |
| **Bir artır, bir azalt** | Değeri 1 değiştirir. Saymak için kullanılır. |
| **Türünü değiştir** | Değeri başka bir türe çevirir. Ondalıklı bölme için “float” seçilir. |

</details>
<details><summary><b>Matematik</b> (9 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Sayı** | Bir sayıdır. |
| **Dört işlem** | Toplar, çıkarır, çarpar, böler. % bölmeden kalanı verir. Tam sayılarda bölmenin sonucu da tam sayıdır. |
| **Rastgele sayı** | Her seferinde başka bir sayı seçer. İki uç da çıkabilir. |
| **Rastgeleliği karıştır** | Kart her açılışta aynı sırayla sayı seçmesin diye bir kez kullanılır. Boş bir analog pinin değeri uygundur. |
| **Aralığı çevir** | Örneğin 0-1023 arasındaki değeri 0-255 arasına küçültür. |
| **Sınırla** | Değerin iki sınırın dışına çıkmasını önler. |
| **Küçük ya da büyük olan** | İki sayıdan birini verir. |
| **Mutlak değer** | Tek sayıyla yapılan işlemdir. |
| **Üs** | Sayıyı kendisiyle yazdığın kadar çarpar. |

</details>
<details><summary><b>Diziler</b> (8 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Dizi oluştur** | Bir adın altında birden çok değer saklar. Değerler virgülle ayrılır. |
| **Boş dizi oluştur** | Değerleri sonra doldurulacak bir dizi açar. |
| **Tablo oluştur** | Satırları ve sütunları olan bir dizidir. |
| **Diziden oku** | Sayma 0’dan başlar: ilk eleman 0. elemandır. |
| **Diziye yaz** | Dizideki bir değeri değiştirir. Sayma 0’dan başlar. |
| **Dizinin boyu** | Dizide kaç değer olduğunu verir. |
| **Tablodan oku** | Sayma 0’dan başlar. |
| **Tabloya yaz** | Tablodaki bir değeri değiştirir. Sayma 0’dan başlar. |

</details>
<details><summary><b>Metin</b> (12 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Metin** | Harflerden oluşan bir değerdir. |
| **Harf** | Tek bir harftir. |
| **Birleştir** | İki metni yan yana yazar. Sayılar da olur. |
| **Uzunluk** | Metinde kaç harf olduğunu verir. |
| **Metindeki harf** | Sayma 0’dan başlar. |
| **Metnin parçası** | İlk sayıdan başlar, ikinci sayıdan önce biter. Sayma 0’dan başlar. |
| **Metinde ara** | Bulduğu yeri verir, bulamazsa -1 verir. |
| **Metinde değiştir** | Metin değişkeninin içindeki her eşleşmeyi değiştirir. |
| **Metni düzenle** | Metin değişkeninin kendisini değiştirir. |
| **Metinleri karşılaştır** | Büyük ve küçük harf farklı sayılır. |
| **Sayıya çevir** | Metindeki rakamları sayı yapar. |
| **Harfi sına** | Bir harfin türünü sorar. |

</details>
<details><summary><b>Fonksiyonlar</b> (5 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Fonksiyon** | Bir işi yapan blokları bir ad altında toplar. Sonra tek blokla çalıştırırsın. |
| **Fonksiyonu çalıştır** | Fonksiyonun içindeki blokları çalıştırır. |
| **Fonksiyonun sonucu** | Fonksiyonu çalıştırır ve döndürdüğü değeri verir. |
| **Değer döndür** | Fonksiyonu bitirir ve sonucu verir. |
| **Çık** | Fonksiyonu hemen bitirir. |

</details>
<details><summary><b>Seri ekran</b> (8 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Seri ekranı başlat** | Kart ile bilgisayarın konuşmasını başlatır. İki tarafın hızı aynı olmalıdır. |
| **Seri ekrana yaz** | Yazar ve aynı satırda kalır. |
| **Seri ekrana yaz, alt satıra geç** | Yazar ve yeni satıra geçer. |
| **Grafiğe gönder** | Değeri grafikte çizgi olarak gösterir. Ad, çizgileri birbirinden ayırır. |
| **Veri geldi mi?** | Bilgisayardan bir şey geldiyse cevap evettir. |
| **Seri ekrandan oku** | Bilgisayardan geleni verir. |
| **Harfe kadar oku** | Yazdığın harf gelene kadar gelen her şeyi verir. \n satır sonudur. |
| **Bayt gönder** | Sayıyı yazı olarak değil, tek bayt olarak gönderir. |

</details>
<details><summary><b>İleri</b> (13 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **Kesme** | Pin değiştiği anda program ne yapıyor olursa olsun fonksiyonu çalıştırır. |
| **Kesmeyi kaldır** | Pin artık fonksiyonu çalıştırmaz. |
| **Kesmeleri aç, kapat** | Kesmeleri kısa bir süre durdurmak için kullanılır. |
| **Darbe süresi** | Pinin bu durumda kaç mikrosaniye kaldığını ölçer. |
| **Kaydırarak gönder** | Bir baytı iki pinle bit bit gönderir. |
| **Kaydırarak oku** | Bir baytı iki pinle bit bit okur. |
| **Bit oku** | Sayının ikilik yazılışındaki bir rakamı verir. En sağdaki 0. bittir. |
| **Bit yaz** | Değişkenin bir bitini 0 ya da 1 yapar. |
| **Bit aç, kapat** | Bir biti 1 ya da 0 yapar. |
| **Bit işlemi** | İki sayının bitleriyle işlem yapar. |
| **Bitleri çevir** | 0 olan bitleri 1, 1 olanları 0 yapar. |
| **Durum listesi** | Sayı yerine adlarla çalışmanı sağlar. Adlar virgülle ayrılır. |
| **Yapı** | Birbirine ait değişkenleri tek ad altında toplar. |

</details>
<details><summary><b>C++</b> (3 blok)</summary>

| Blok | Ne yapar? |
| --- | --- |
| **C++ satırı** | Bloğu olmayan bir komutu C++ olarak yazarsın. |
| **C++ değeri** | Bloğu olmayan bir değeri C++ olarak yazarsın. |
| **C++ tanımı** | Sınıf, nesne gibi en üste yazılacak her şey içindir. |

</details>
<!-- /lists -->

## Projenin durumu

Adablok yeni bir projedir, bu ilk deneme sürümüdür. Şimdilik yalnızca Windows’ta çalışır.

Bütün örnekler simülasyonda denendi. Karta yükleme gerçek bir Mega 2560 ile denendi. Uno, Nano ve parçaların çoğu henüz gerçek donanımla denenmedi, deneyenlerin yazması çok işe yarar.

## Kendin derle

64 bit Windows, [Node.js](https://nodejs.org) 24 ve ilk kurulum için internet gerekir.

```
git clone https://github.com/hsyn-snmz/adablok.git
cd adablok
npm ci
npm run fetch-tools
npm run build
npx electron .
```

`fetch-tools`, Arduino derleyicisini, kütüphaneleri ve CH340 sürücüsünü indirir (diskte yaklaşık 400 MB) ve her dosyayı denetler. `npm run dev` uygulamayı geliştirme için açar, `npm run installer` kurulum dosyasını `release` klasörüne yapar.

## Hata ve istekler

[Issue](https://github.com/hsyn-snmz/adablok/issues) aç ya da **hsyn_snmz@windowslive.com** adresine yaz.

Geliştiren: **Hüseyin Sönmez**

## Lisans

Adablok özgür yazılımdır, [GNU Genel Kamu Lisansı 3.0](LICENSE) ile dağıtılır. Electron, React, Blockly, avr8js, three.js ve arduino-cli gibi açık kaynak projeleri kullanır; lisansları kurulan uygulamanın yanındaki `THIRD-PARTY-LICENSES.txt` dosyasındadır.

Arduino, Arduino SA’nın ticari markasıdır. Adablok bağımsız bir projedir, Arduino’ya ait değildir.
