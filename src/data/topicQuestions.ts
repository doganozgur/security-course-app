import { Question, QuestionCategory } from '../types';
import { CATEGORIES, CategoryMeta } from './categories';
import { MOCK_QUESTIONS } from './mockExams';

/**
 * Konu bazlı çalışma için sıralı 10 resmi ÖGG kategorisi.
 * İlk `PREMIUM_CONFIG.freeTopicCount` adet kategori ücretsiz, geri kalanı VIP olarak açılır.
 */
export const TOPIC_ORDER: QuestionCategory[] = [
  'hukuk',
  'guvenlik_tedbirleri',
  'silah_bilgisi',
  'ilk_yardim',
  'yangin',
  'iletisim',
  'kalabalik',
  'kisi_koruma',
  'cihazlar',
  'uyusturucu',
];

export const TOPIC_LIST: CategoryMeta[] = TOPIC_ORDER.map(
  (key) => CATEGORIES[key]
);

/**
 * Her kategoriye özel ek resmi tarzda ÖGG konu çalışma soruları.
 * MOCK_QUESTIONS içindeki sorularla birleştirilerek kategori bazlı soru havuzu oluşturulur.
 */
const EXTRA_TOPIC_QUESTIONS: Question[] = [
  // ÖZEL GÜVENLİK HUKUKU (hukuk)
  {
    id: 'topic-hukuk-1',
    examId: 'topic-hukuk',
    questionNumber: 1,
    category: 'hukuk',
    text: '5188 sayılı Özel Güvenlik Hizmetlerine Dair Kanun’a göre özel güvenlik görevlisi kimlik kartı kaç yılda bir yenilenir?',
    options: [
      { key: 'A', text: '2 yılda bir' },
      { key: 'B', text: '3 yılda bir' },
      { key: 'C', text: '4 yılda bir' },
      { key: 'D', text: '5 yılda bir' },
      { key: 'E', text: '10 yılda bir' },
    ],
    correctAnswer: 'D',
    explanation:
      '5188 sayılı Kanun uyarınca özel güvenlik görevlilerinin çalışma izinleri ve kimlik kartları 5 yılda bir yenileme eğitimi alınarak yenilenir.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-hukuk-2',
    examId: 'topic-hukuk',
    questionNumber: 2,
    category: 'hukuk',
    text: 'Özel güvenlik görevlilerinin grev yasağı ve görev alanı dışındaki yetkileriyle ilgili aşağıdakilerden hangisi doğrudur?',
    options: [
      { key: 'A', text: 'Özel güvenlik görevlileri greve katılabilir.' },
      { key: 'B', text: 'Özel güvenlik görevlileri lokavt nedeniyle işten uzaklaştırılabilir.' },
      { key: 'C', text: 'Özel güvenlik görevlileri greve katılamaz ve yetkilerini yalnızca görevli oldukları süre ve alanda kullanabilir.' },
      { key: 'D', text: 'Üniforma giydikleri sürece şehir genelinde kimlik sorabilirler.' },
      { key: 'E', text: 'İzin günlerinde de silah taşıma yetkileri devam eder.' },
    ],
    correctAnswer: 'C',
    explanation:
      '5188 sayılı Kanun madde 17 ve 9 gereği özel güvenlik görevlileri greve katılamaz ve yetkilerini sadece görevli oldukları süre içinde ve görev alanlarında kullanabilir.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-hukuk-3',
    examId: 'topic-hukuk',
    questionNumber: 3,
    category: 'hukuk',
    text: 'Silahsız özel güvenlik görevlisi olabilmek için en az hangi eğitim düzeyinden mezun olmak ve kaç yaşını doldurmuş olmak gerekir?',
    options: [
      { key: 'A', text: 'İlkokul — 18 yaş' },
      { key: 'B', text: 'En az sekiz yıllık ilköğretim veya ortaokul — 18 yaş' },
      { key: 'C', text: 'Lise — 18 yaş' },
      { key: 'D', text: 'Lise — 21 yaş' },
      { key: 'E', text: 'Önlisans — 21 yaş' },
    ],
    correctAnswer: 'B',
    explanation:
      'Silahsız ÖGG için en az 8 yıllık ilköğretim/ortaokul mezunu olmak ve 18 yaşını doldurmak; silahlı ÖGG için ise en az lise mezunu olmak ve 21 yaşını doldurmak şarttır.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-hukuk-4',
    examId: 'topic-hukuk',
    questionNumber: 4,
    category: 'hukuk',
    text: 'Özel güvenlik görevlilerine görevleriyle bağlantılı olarak suç işleyen veya onlara karşı suç işleyen kişiler hakkında Türk Ceza Kanunu bakımından hangi statü uygulanır?',
    options: [
      { key: 'A', text: 'Sivil vatandaş statüsü' },
      { key: 'B', text: 'Kamu görevlisi statüsü' },
      { key: 'C', text: 'Genel kolluk amiri statüsü' },
      { key: 'D', text: 'Özel işçi statüsü' },
      { key: 'E', text: 'Sadece idari para cezası uygulanır' },
    ],
    correctAnswer: 'B',
    explanation:
      '5188 sayılı Kanun madde 23’e göre özel güvenlik görevlileri, görevleriyle bağlantılı olarak işledikleri suçlar ile kendilerine karşı işlenen suçlarda kamu görevlisi gibi cezalandırılır ve korunur.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-hukuk-5',
    examId: 'topic-hukuk',
    questionNumber: 5,
    category: 'hukuk',
    text: 'Özel güvenlik görevlisi görev alanında terk edilmiş veya bulunmuş bir eşya tespit ettiğinde ne yapmalıdır?',
    options: [
      { key: 'A', text: 'Eşyayı 24 saat bekletip kendi adına kaydeder.' },
      { key: 'B', text: 'Eşyayı emanete alır, tutanak düzenler ve en kısa sürede genel kolluğa bilgi verir/teslim eder.' },
      { key: 'C', text: 'Sadece kamera kaydına bakıp eşyayı yerinde bırakır.' },
      { key: 'D', text: 'Eşyayı imha eder.' },
      { key: 'E', text: 'Sahibini bulmak için sosyal medyada paylaşır.' },
    ],
    correctAnswer: 'B',
    explanation:
      '5188 sayılı Kanun madde 7/g uyarınca terk edilmiş ve bulunmuş eşyayı emanete alma yetkisi vardır; tutanakla kayıt altına alınıp genel kolluğa bildirilir.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-hukuk-6',
    examId: 'topic-hukuk',
    questionNumber: 6,
    category: 'hukuk',
    text: 'İl Özel Güvenlik Komisyonu’na aşağıdakilerden hangisi başkanlık eder?',
    options: [
      { key: 'A', text: 'İl Emniyet Müdürü' },
      { key: 'B', text: 'İl Jandarma Komutanı' },
      { key: 'C', text: 'Valinin görevlendireceği bir Vali Yardımcısı' },
      { key: 'D', text: 'Belediye Başkanı' },
      { key: 'E', text: 'Cumhuriyet Başsavcısı' },
    ],
    correctAnswer: 'C',
    explanation:
      '5188 sayılı Kanun madde 4 gereği Özel Güvenlik Komisyonu, her ilde valinin görevlendireceği bir vali yardımcısının başkanlığında toplanır.',
    isWeaponQuestion: false,
  },

  // GÜVENLİK TEDBİRLERİ
  {
    id: 'topic-tedbir-1',
    examId: 'topic-tedbir',
    questionNumber: 1,
    category: 'guvenlik_tedbirleri',
    text: 'Devriye görevi sırasında dikkat edilmesi gereken temel kurallardan biri aşağıdakilerden hangisidir?',
    options: [
      { key: 'A', text: 'Her gün aynı saatte ve aynı güzergâhta yürümek' },
      { key: 'B', text: 'Güzergâh ve saatlerde tahmin edilebilirliği önlemek, görünür ve dikkatli olmak' },
      { key: 'C', text: 'Sadece aydınlık alanları kontrol etmek' },
      { key: 'D', text: 'Devriye defterini görev sonunda tahmini doldurmak' },
      { key: 'E', text: 'Kulaklıkla müzik dinleyerek odaklanmak' },
    ],
    correctAnswer: 'B',
    explanation:
      'Etkili bir devriye rutin dışı (öngörülemez) zaman ve güzergâh değişimleriyle caydırıcılık sağlar; tüm gözlemler zamanında devriye defterine işlenir.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-tedbir-2',
    examId: 'topic-tedbir',
    questionNumber: 2,
    category: 'guvenlik_tedbirleri',
    text: 'Olay yerinin korunması sürecinde özel güvenlik görevlisinin yapmaması gereken davranış hangisidir?',
    options: [
      { key: 'A', text: 'Güvenlik şeridi çekerek yetkisiz kişileri uzaklaştırmak' },
      { key: 'B', text: 'Genel kolluğa derhal bilgi vermek' },
      { key: 'C', text: 'Yerdeki mermi kovanını incelemek için çıplak elle yerinden kaldırmak' },
      { key: 'D', text: 'Tanıkların kimlik/iletişim bilgilerini not etmek' },
      { key: 'E', text: 'Olay yerindeki delilleri hava şartlarından korumak' },
    ],
    correctAnswer: 'C',
    explanation:
      'Olay yerindeki delillere asla dokunulmaz ve yerleri değiştirilmez; delillerin bozulmasını önlemek en temel görevdir.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-tedbir-3',
    examId: 'topic-tedbir',
    questionNumber: 3,
    category: 'guvenlik_tedbirleri',
    text: 'Tutanak düzenlenirken aşağıdakilerden hangisi mutlaka tutanakta yer almalıdır?',
    options: [
      { key: 'A', text: 'Sadece görevlinin kişisel yorumları' },
      { key: 'B', text: 'Başlık, olayın tarih-saat-yeri, objektif anlatım ve katılanların imzaları' },
      { key: 'C', text: 'Yalnızca şüphelinin özgeçmişi' },
      { key: 'D', text: 'Kurşun kalemle yazılmış kısa notlar' },
      { key: 'E', text: 'Kısaltmalar ve argo ifadeler' },
    ],
    correctAnswer: 'B',
    explanation:
      'Tutanaklar tükenmez/dolma kalemle veya bilgisayarda; tarih, saat, yer, nesnel gözlemler ve imzaları eksiksiz içerecek şekilde düzenlenir.',
    isWeaponQuestion: false,
  },

  // SİLAH BİLGİSİ
  {
    id: 'topic-silah-1',
    examId: 'topic-silah',
    questionNumber: 1,
    category: 'silah_bilgisi',
    text: 'Fişeğin ateşlenmesini sağlayan ve iğnenin çarptığı hassas parça aşağıdakilerden hangisidir?',
    options: [
      { key: 'A', text: 'Kovan' },
      { key: 'B', text: 'Kapsül' },
      { key: 'C', text: 'Çekirdek' },
      { key: 'D', text: 'Tırnak' },
      { key: 'E', text: 'Çıkarıcı' },
    ],
    correctAnswer: 'B',
    explanation:
      'Ateşleme iğnesi kapsüle vurduğunda kapsüldeki hassas ecza ateşlenir ve barutu yakarak çekirdeğin namludan fırlamasını sağlar.',
    isWeaponQuestion: true,
  },
  {
    id: 'topic-silah-2',
    examId: 'topic-silah',
    questionNumber: 2,
    category: 'silah_bilgisi',
    text: 'Silah temizliği ve bakımına başlamadan önce yapılması gereken İLK ve en önemli güvenlik işlemi nedir?',
    options: [
      { key: 'A', text: 'Namluyu yağlamak' },
      { key: 'B', text: 'Sürgüyü sökmek' },
      { key: 'C', text: 'Şarjörü çıkarıp sürgüyü geri çekerek fişek yatağının boş olduğunu gözle ve elle kontrol etmek' },
      { key: 'D', text: 'Gez ve arpacığı ayarlamak' },
      { key: 'E', text: 'Horozu kurulu bırakmak' },
    ],
    correctAnswer: 'C',
    explanation:
      'Silah her zaman dolu kabul edilir; bakıma başlamadan önce güvenli yöne tutulup şarjör çıkarılır ve fişek yatağının boş olduğu kesinleştirilir.',
    isWeaponQuestion: true,
  },

  // İLK YARDIM
  {
    id: 'topic-ilkyardim-1',
    examId: 'topic-ilkyardim',
    questionNumber: 1,
    category: 'ilk_yardim',
    text: 'Yetişkinlerde Temel Yaşam Desteği (CPR) uygulamasında kalp masajı / suni solunum oranı kaçtır?',
    options: [
      { key: 'A', text: '15 kalp masajı / 2 suni solunum' },
      { key: 'B', text: '30 kalp masajı / 2 suni solunum' },
      { key: 'C', text: '20 kalp masajı / 1 suni solunum' },
      { key: 'D', text: '10 kalp masajı / 2 suni solunum' },
      { key: 'E', text: '5 kalp masajı / 1 suni solunum' },
    ],
    correctAnswer: 'B',
    explanation:
      'Temel Yaşam Desteği standartlarına göre yetişkin, çocuk ve bebeklerde 30 kalp masajına 2 suni solunum (30:2) uygulanır.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-ilkyardim-2',
    examId: 'topic-ilkyardim',
    questionNumber: 2,
    category: 'ilk_yardim',
    text: 'Tam hava yolu tıkanıklığı yaşayan bilinci açık bir yetişkine hangi manevra uygulanır?',
    options: [
      { key: 'A', text: 'Rentek manevrası' },
      { key: 'B', text: 'Koma pozisyonu' },
      { key: 'C', text: 'Heimlich manevrası (karına bası uygulama)' },
      { key: 'D', text: 'Şok pozisyonu' },
      { key: 'E', text: 'Sırt üstü yatırıp su içirmek' },
    ],
    correctAnswer: 'C',
    explanation:
      'Konuşamayan, öksüremeyen ve nefes alamayan (tam tıkanma) kazazedeye 5 sırt vuruşu ardından 5 karına bası (Heimlich manevrası) uygulanır.',
    isWeaponQuestion: false,
  },

  // YANGIN GÜVENLİĞİ
  {
    id: 'topic-yangin-1',
    examId: 'topic-yangin',
    questionNumber: 1,
    category: 'yangin',
    text: 'Akaryakıt, tiner ve boya gibi sıvı yanıcı maddelerin oluşturduğu yangın sınıfı hangisidir?',
    options: [
      { key: 'A', text: 'A Sınıfı' },
      { key: 'B', text: 'B Sınıfı' },
      { key: 'C', text: 'C Sınıfı' },
      { key: 'D', text: 'D Sınıfı' },
      { key: 'E', text: 'F Sınıfı' },
    ],
    correctAnswer: 'B',
    explanation:
      'A: Katı (odun, kâğıt), B: Sıvı (benzin, tiner), C: Gaz (LPG, doğalgaz), D: Metal, F: Pişirme yağları yangın sınıfıdır.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-yangin-2',
    examId: 'topic-yangin',
    questionNumber: 2,
    category: 'yangin',
    text: 'Yangın üçgenini oluşturan üç temel unsur aşağıdakilerden hangisidir?',
    options: [
      { key: 'A', text: 'Su, ısı, duman' },
      { key: 'B', text: 'Yanıcı madde, oksijen ve ısı' },
      { key: 'C', text: 'Karbondioksit, alev ve rüzgâr' },
      { key: 'D', text: 'Köpük, kıvılcım ve nem' },
      { key: 'E', text: 'Basınç, gaz ve karanlık' },
    ],
    correctAnswer: 'B',
    explanation:
      'Yanmanın gerçekleşmesi için yanıcı madde, oksijen ve yeterli ısının bir arada bulunması gerekir; bunlardan biri kesildiğinde yangın söner.',
    isWeaponQuestion: false,
  },

  // ETKİLİ İLETİŞİM
  {
    id: 'topic-iletisim-1',
    examId: 'topic-iletisim',
    questionNumber: 1,
    category: 'iletisim',
    text: 'Karşısındaki kişinin duygu ve düşüncelerini onun bakış açısından anlamaya çalışıp bunu ona hissettirmeye ne ad verilir?',
    options: [
      { key: 'A', text: 'Sempati' },
      { key: 'B', text: 'Empati' },
      { key: 'C', text: 'Önyargı' },
      { key: 'D', text: 'Monolog' },
      { key: 'E', text: 'Manipülasyon' },
    ],
    correctAnswer: 'B',
    explanation:
      'Empati, kişinin kendisini karşısındakinin yerine koyarak onun duygularını doğru anlaması ve bunu uygun biçimde yansıtmasıdır.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-iletisim-2',
    examId: 'topic-iletisim',
    questionNumber: 2,
    category: 'iletisim',
    text: 'Öfkeli bir ziyaretçiyle iletişim kuran özel güvenlik görevlisi hangi yaklaşımı benimsemelidir?',
    options: [
      { key: 'A', text: 'Sesini yükselterek otorite kurmak' },
      { key: 'B', text: 'Sakin kalmak, göz teması kurmak, sözünü kesmeden dinlemek ve "ben dili" kullanmak' },
      { key: 'C', text: 'Tartışmaya girip kimin haklı olduğunu kanıtlamak' },
      { key: 'D', text: 'Arkasını dönüp ortamdan uzaklaşmak' },
      { key: 'E', text: 'Emir kipiyle sert uyarılarda bulunmak' },
    ],
    correctAnswer: 'B',
    explanation:
      'Sakin ses tonu, etkin dinleme ve suçlayıcı olmayan "ben dili" gerilimi hızla düşürür.',
    isWeaponQuestion: false,
  },

  // KALABALIK YÖNETİMİ
  {
    id: 'topic-kalabalik-1',
    examId: 'topic-kalabalik',
    questionNumber: 1,
    category: 'kalabalik',
    text: 'Ortak bir amaç olmadan, tesadüfen bir trafik kazası veya vitrin etrafında toplanan insan topluluğuna ne ad verilir?',
    options: [
      { key: 'A', text: 'Saldırgan kalabalık' },
      { key: 'B', text: 'Seyirci (sıradan/izleyici) kalabalık' },
      { key: 'C', text: 'Örgütlü grup' },
      { key: 'D', text: 'Panik kalabalığı' },
      { key: 'E', text: 'Gösterici topluluk' },
    ],
    correctAnswer: 'B',
    explanation:
      'Aralarında bağ bulunmayan ve yalnızca izlemek amacıyla anlık toplanan topluluklara seyirci/izleyici kalabalık denir.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-kalabalik-2',
    examId: 'topic-kalabalik',
    questionNumber: 2,
    category: 'kalabalik',
    text: 'Toplumsal olaylarda cop kullanılması zorunlu hale geldiğinde vücudun hangi bölgelerine vurulmasından KESİNLİKLE kaçınılmalıdır?',
    options: [
      { key: 'A', text: 'Bacak dış kısımları' },
      { key: 'B', text: 'Kol kasları' },
      { key: 'C', text: 'Baş, boyun, omurga ve hayati organlar' },
      { key: 'D', text: 'Kalça bölgesi' },
      { key: 'E', text: 'Omuz dış kasları' },
    ],
    correctAnswer: 'C',
    explanation:
      'Orantılı güç kullanımı ilkesi gereği baş, boyun, boğaz, omurga ve hayati organlara kesinlikle darbe indirilmez.',
    isWeaponQuestion: false,
  },

  // KİŞİ KORUMA
  {
    id: 'topic-koruma-1',
    examId: 'topic-koruma',
    questionNumber: 1,
    category: 'kisi_koruma',
    text: 'Kişi koruma (VIP) hizmetlerinde silahlı saldırı anında uygulanan temel prensip sırası hangisidir?',
    options: [
      { key: 'A', text: 'Saldırganı kovala – Fotoğraf çek – Rapor yaz' },
      { key: 'B', text: 'Kapat (Perdele) – Koru (Küçült) – Uzaklaştır (Kaçır)' },
      { key: 'C', text: 'Bekle – Polis çağır – Tutanak tut' },
      { key: 'D', text: 'VIP’i araçta bırak – Çevreyi ara' },
      { key: 'E', text: 'Uyar – Kimlik sor – Arama yap' },
    ],
    correctAnswer: 'B',
    explanation:
      'Yakın korumada amaç çatışmaya girmek değil, VIP’i koruma çemberiyle kapatıp hedefi küçültmek ve derhal tehlike bölgesinden uzaklaştırmaktır.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-koruma-2',
    examId: 'topic-koruma',
    questionNumber: 2,
    category: 'kisi_koruma',
    text: 'VIP’in mutlaka geçmek zorunda olduğu, alternatif yolun bulunmadığı dar geçiş, köprü, tünel ve asansör gibi riskli alanlara ne ad verilir?',
    options: [
      { key: 'A', text: 'Güvenli koridor' },
      { key: 'B', text: 'Boğma noktası' },
      { key: 'C', text: 'Dış halka' },
      { key: 'D', text: 'Öncü bölge' },
      { key: 'E', text: 'Toplanma alanı' },
    ],
    correctAnswer: 'B',
    explanation:
      'Saldırı riskinin en yüksek olduğu dar ve tek geçişli kritik noktalara "boğma noktası" denir.',
    isWeaponQuestion: false,
  },

  // GÜVENLİK SİSTEM VE CİHAZLARI
  {
    id: 'topic-cihaz-1',
    examId: 'topic-cihaz',
    questionNumber: 1,
    category: 'cihazlar',
    text: 'X-Ray cihazı ekranında metal olmayan organik maddeler (patlayıcı, uyuşturucu, gıda, plastik) hangi renkte görünür?',
    options: [
      { key: 'A', text: 'Koyu mavi' },
      { key: 'B', text: 'Turuncu / Kahverengi tonları' },
      { key: 'C', text: 'Parlak mor' },
      { key: 'D', text: 'Sadece beyaz' },
      { key: 'E', text: 'Kırmızı' },
    ],
    correctAnswer: 'B',
    explanation:
      'X-Ray ekranında organik maddeler turuncu, karışık maddeler yeşil, inorganik/metal maddeler mavi, ışının geçemediği çok yoğun metaller ise koyu siyah görünür.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-cihaz-2',
    examId: 'topic-cihaz',
    questionNumber: 2,
    category: 'cihazlar',
    text: 'El tipi metal dedektörü ile kontrol yapılırken cihaz kişinin vücudundan yaklaşık ne kadar mesafede tutulmalıdır?',
    options: [
      { key: 'A', text: 'Vücuda tamamen temas ettirilerek' },
      { key: 'B', text: '2,5 – 7,5 cm mesafeden, temas etmeden' },
      { key: 'C', text: '50 cm uzaktan' },
      { key: 'D', text: '1 metre uzaktan' },
      { key: 'E', text: 'Sadece ayakkabı hizasında' },
    ],
    correctAnswer: 'B',
    explanation:
      'El dedektörü vücuda temas ettirilmeden yaklaşık 2,5–7,5 cm mesafeden gezdirilerek tarama yapılır; kalp pili olan kişilerde özel hassasiyet gösterilir.',
    isWeaponQuestion: false,
  },

  // UYUŞTURUCU MADDE BİLGİSİ
  {
    id: 'topic-uyusturucu-1',
    examId: 'topic-uyusturucu',
    questionNumber: 1,
    category: 'uyusturucu',
    text: 'Bağımlı kişinin aynı etkiyi elde edebilmek için kullandığı madde miktarını giderek artırma ihtiyacı duymasına ne ad verilir?',
    options: [
      { key: 'A', text: 'Yoksunluk' },
      { key: 'B', text: 'Tolerans gelişimi' },
      { key: 'C', text: 'Detoksifikasyon' },
      { key: 'D', text: 'Rehabilitasyon' },
      { key: 'E', text: 'Alerjik reaksiyon' },
    ],
    correctAnswer: 'B',
    explanation:
      'Vücudun maddeye alışarak aynı etki için daha yüksek doz istemesine "tolerans", madde alınmadığında ortaya çıkan fiziksel/ruhsal krize ise "yoksunluk" denir.',
    isWeaponQuestion: false,
  },
  {
    id: 'topic-uyusturucu-2',
    examId: 'topic-uyusturucu',
    questionNumber: 2,
    category: 'uyusturucu',
    text: 'Özel güvenlik görevlisi görev alanında uyuşturucu madde bulundurduğundan şüphelenilen bir kişiyle karşılaştığında ne yapmalıdır?',
    options: [
      { key: 'A', text: 'Maddeyi alıp imha etmelidir.' },
      { key: 'B', text: 'Kişinin ifadesini alıp serbest bırakmalıdır.' },
      { key: 'C', text: 'Suçüstü halinde şahsı ve maddeyi muhafaza altına alıp derhal genel kolluğa haber vermelidir.' },
      { key: 'D', text: 'Sadece sözlü uyarı yapmalıdır.' },
      { key: 'E', text: 'Üstünü çıplak aramalıdır.' },
    ],
    correctAnswer: 'C',
    explanation:
      '5188 sayılı Kanun ve CMK gereği suçüstü halinde yakalama ve delili muhafaza ederek derhal genel kolluğa teslim etme yetki ve sorumluluğu vardır.',
    isWeaponQuestion: false,
  },
];

/** Tüm mock sınav soruları + konu sorularından tekilleştirilmiş kategori soru listesi döndürür */
export const getQuestionsByCategory = (
  category: QuestionCategory
): Question[] => {
  const fromExams = Object.values(MOCK_QUESTIONS)
    .flat()
    .filter((q) => q.category === category);
  const fromTopics = EXTRA_TOPIC_QUESTIONS.filter(
    (q) => q.category === category
  );

  const merged = [...fromExams, ...fromTopics];
  return merged.map((q, index) => ({
    ...q,
    questionNumber: index + 1,
  }));
};

export const getCategoryQuestionCount = (
  category: QuestionCategory
): number => {
  return getQuestionsByCategory(category).length;
};
