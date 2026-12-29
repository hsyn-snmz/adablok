import type { SiteLanguage } from './programs';

const en = {
  nav: { parts: 'Parts', blocks: 'Blocks', lab: 'Try it', download: 'Download', other: 'Türkçe' },
  hero: {
    title: ['Build the circuit.', 'Snap the blocks.', 'Watch it live.', 'Upload it.'],
    text: 'Circuit, code, simulation and upload in one app. Adablok is free, works without internet and is made for everyone who starts with Arduino.',
    download: 'Download for Windows',
    size: 'Free and open source, 189 MB',
    source: 'Source code',
    phone: 'The app is made for Windows computers.',
    hint: 'Move the mouse towards the sensor',
    touch: 'Tap in front of the sensor, near or far',
    live: 'A compiled Arduino program runs here, on a simulated Uno.',
    unit: 'cm',
  },
  flow: {
    title: 'Circuit, code, simulation, upload. All in one app.',
    text: 'No drawing in one program, coding in the next and testing in a third. All four happen in the same window, with the same project. These are pictures of the app.',
    steps: {
      circuit: [
        'Draw the circuit here',
        'Plug in the parts and pull the wires. The app warns you about mistakes such as a short circuit.',
      ],
      code: [
        'Write the code here',
        'Snap the blocks together. They know the parts of your circuit, and the C++ appears beside them.',
      ],
      simulation: [
        'Simulate it here',
        'The circuit you drew runs the code you wrote. Move the sensor and follow the glowing block.',
      ],
      upload: [
        'Upload it from here',
        'Plug in the USB cable and press one button. The same program runs on the real Arduino.',
      ],
    },
  },
  parts: {
    title: '42 parts are asleep here. Wake them up.',
    text: 'All of them in the same scale, drawn for the app. Take the light to a part, or click it to see how it works.',
    all: 'All lights on',
    groups: {
      board: 'Boards and basics',
      input: 'Inputs',
      sensor: 'Sensors',
      output: 'Outputs',
      motion: 'Motors and power',
    },
    blocks: 'Its blocks',
    close: 'Close',
    loading: 'Opening…',
    pause: 'Pause',
    play: 'Play',
    scene: 'Picture {n}',
  },
  lab: {
    title: 'This is the app itself.',
    text: 'Not a video. Turn the knobs, press the keys, slow the program down and follow the glowing block. The C++ line it becomes is shown below.',
    items: {
      piano: 'Piano',
      joystick: 'Joystick arm',
      threeKnobs: 'Colour mixer',
      rainbow: 'Rainbow ring',
      codeLock: 'Code lock',
    },
    tips: {
      piano: 'Press the four buttons. Turn on the sound with the note symbol.',
      joystick: 'Click the joystick and pull its knob.',
      threeKnobs: 'Click a knob and move its slider: red, green, blue.',
      rainbow: 'One block spreads all colours over the ring. Look at it in 3D.',
      codeLock: 'Press four keys. The code is in the program on the right.',
    },
    opening: 'Opening the simulation…',
    line: 'This block in C++',
  },
  blocks: {
    title: 'Every block, explained.',
    text: 'All 154 blocks of the app: what each one does, where you use it, a small example and the same program in C++.',
    open: 'See all blocks',
    count: '{n} blocks',
    groups: 'Groups of blocks',
    search: 'Search for a block',
    found: 'Found: {n}',
    nothing: 'No block found. Try another word.',
    code: 'The example in C++',
  },
  languages: {
    title: 'The blocks speak six languages.',
    text: 'The same program, the same C++. Pick a language.',
  },
  download: {
    title: 'Take it home.',
    text: 'For 64-bit Windows, about 700 MB on the disk. After that no internet, no account and no ads.',
    steps: [
      ['Download', 'Get Adablok-Setup from GitHub and open it.'],
      ['Pass the warning', 'The file is not signed yet. If Windows warns you, choose “More info”, then “Run anyway”.'],
      ['Clone board?', 'Leave the driver ticked. Boards with a CH340 chip need it, and Windows asks for permission.'],
    ],
    state:
      'First version: a real Mega 2560 has been tried. The Uno, the Nano and most parts have only run in the simulation so far.',
    bug: 'Found a bug, or have a wish?',
  },
  foot: {
    by: 'Made by',
    licence: 'Free software under the GPLv3. This page sets no cookies and counts no visitors.',
    licences: 'Licences of the parts used',
  },
};
export type Texts = typeof en;

const tr: Texts = {
  nav: { parts: 'Parçalar', blocks: 'Bloklar', lab: 'Dene', download: 'İndir', other: 'English' },
  hero: {
    title: ['Devreni kur.', 'Blokları tak.', 'Canlı izle.', 'Karta yükle.'],
    text: 'Devre, kod, simülasyon ve karta yükleme tek uygulamada. Adablok ücretsizdir, internetsiz çalışır, Arduino’ya yeni başlayan herkes içindir.',
    download: 'Windows için indir',
    size: 'Ücretsiz ve açık kaynak, 189 MB',
    source: 'Kaynak kodu',
    phone: 'Uygulama Windows bilgisayarlar için.',
    hint: 'Fareni sensöre yaklaştır',
    touch: 'Sensörün önüne dokun, yakına ya da uzağa',
    live: 'Burada derlenmiş bir Arduino programı, simülasyondaki bir Uno’da çalışıyor.',
    unit: 'cm',
  },
  flow: {
    title: 'Devre, kod, simülasyon, yükleme. Hepsi tek uygulamada.',
    text: 'Devreyi bir programda çizip kodu başkasında yazmak, sonra üçüncüsünde denemek yok. Dördü de aynı pencerede, aynı projede. Bu resimler uygulamanın kendisi.',
    steps: {
      circuit: [
        'Devreni burada çiz',
        'Parçaları tak, kabloları çek. Kısa devre gibi yanlışlarda uygulama seni uyarır.',
      ],
      code: [
        'Kodunu burada yaz',
        'Blokları birbirine tak. Bloklar devrendeki parçaları tanır, C++ kodu da yanında görünür.',
      ],
      simulation: [
        'Simülasyonu burada yap',
        'Çizdiğin devre, yazdığın kodla çalışır. Sensörü oynat, parlayan bloğu izle.',
      ],
      upload: ['Karta buradan yükle', 'USB kablosunu tak, tek düğmeye bas. Aynı program gerçek Arduino’da çalışır.'],
    },
  },
  parts: {
    title: 'Burada 42 parça uyuyor. Uyandır.',
    text: 'Hepsi aynı ölçekte, uygulama için çizildi. Işığı bir parçaya götür ya da nasıl çalıştığını görmek için tıkla.',
    all: 'Bütün ışıkları yak',
    groups: {
      board: 'Kartlar ve temel',
      input: 'Girişler',
      sensor: 'Sensörler',
      output: 'Çıkışlar',
      motion: 'Motorlar ve güç',
    },
    blocks: 'Blokları',
    close: 'Kapat',
    loading: 'Açılıyor…',
    pause: 'Duraklat',
    play: 'Oynat',
    scene: '{n}. resim',
  },
  lab: {
    title: 'Bu, uygulamanın kendisi.',
    text: 'Video değil. Düğmeleri çevir, tuşlara bas, programı yavaşlat ve parlayan bloğu izle. O bloğun C++ satırı aşağıda görünür.',
    items: {
      piano: 'Piyano',
      joystick: 'Joystick ile kol',
      threeKnobs: 'Renk karıştırıcı',
      rainbow: 'Gökkuşağı halkası',
      codeLock: 'Şifreli kilit',
    },
    tips: {
      piano: 'Dört butona bas. Sesi nota işaretinden aç.',
      joystick: 'Joysticke tıkla ve topuzunu çek.',
      threeKnobs: 'Bir potansiyometreye tıkla, sürgüsünü oynat: kırmızı, yeşil, mavi.',
      rainbow: 'Tek blok bütün renkleri halkaya dizer. Bir de 3D’de bak.',
      codeLock: 'Dört tuşa bas. Şifre sağdaki programda yazıyor.',
    },
    opening: 'Simülasyon açılıyor…',
    line: 'Bu bloğun C++ karşılığı',
  },
  blocks: {
    title: 'Bütün bloklar, tek tek.',
    text: 'Uygulamadaki 154 bloğun hepsi burada: ne yapar, nerede kullanılır, küçük bir örnek ve aynı programın C++ hâli.',
    open: 'Bütün blokları gör',
    count: '{n} blok',
    groups: 'Blok grupları',
    search: 'Blok ara',
    found: '{n} blok bulundu',
    nothing: 'Böyle bir blok bulunamadı. Başka bir kelime dene.',
    code: 'Örneğin C++ hâli',
  },
  languages: {
    title: 'Bloklar altı dil konuşur.',
    text: 'Program aynı, C++ aynı. Bir dil seç.',
  },
  download: {
    title: 'Bilgisayarına kur.',
    text: '64 bit Windows için, diskte yaklaşık 700 MB. Sonrasında internet, hesap ve reklam yok.',
    steps: [
      ['İndir', 'Adablok-Setup dosyasını GitHub’dan indir ve aç.'],
      ['Uyarıyı geç', 'Dosya henüz imzalı değil. Windows uyarırsa “Ek bilgi”, sonra “Yine de çalıştır” de.'],
      ['Klon kart mı?', 'Sürücüyü işaretli bırak. CH340 çipli kartlar onu ister, Windows izin sorar.'],
    ],
    state:
      'İlk sürüm: gerçek bir Mega 2560 ile denendi. Uno, Nano ve parçaların çoğu şimdilik yalnızca simülasyonda çalıştı.',
    bug: 'Hata mı buldun, bir isteğin mi var?',
  },
  foot: {
    by: 'Geliştiren:',
    licence: 'GPLv3 lisanslı özgür yazılım. Bu sayfa çerez kullanmaz, ziyaretçi saymaz.',
    licences: 'Kullanılan parçaların lisansları',
  },
};
export const TEXTS: Record<SiteLanguage, Texts> = { en, tr };
