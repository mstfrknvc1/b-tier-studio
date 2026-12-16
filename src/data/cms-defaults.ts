export interface CmsNewsItem {
  date: string;
  title: string;
  description: string;
  cover: string;
  cta: string;
  href: string;
  external?: boolean;
  tone?: 'warm' | 'cool';
}

export interface CmsContent {
  heroTitle: string;
  heroCopy: string;
  newsTitle: string;
  newsIntro: string;
  aboutText: string;
  artText: string;
  teamText: string;
  communityCopy: string;
  instagramUrl: string;
  itchioUrl: string;
  news: CmsNewsItem[];
}

export const defaultCmsContent: CmsContent = {
  heroTitle: 'FİZİĞE\nRAĞMEN\nÇALIŞIYOR.',
  heroCopy:
    'AAA bütçemiz yok ama köydeki nenelerin diktiği uzay yataklarımız ve fizik kurallarını reddeden el fenerlerimiz var.',
  newsTitle: 'STÜDYODAN\nHABERLER.',
  newsIntro:
    "2026 Osmaniye Game Jam duyuruları, 42. Filo geliştirme günlükleri ve B-TIER Studio'dan son haberler.",
  aboutText:
    "B-TIER Studio, yıllarca ekran başında oyuncu olarak vakit geçirmiş 3 arkadaşın kendi oyunlarını yapma tutkusundan doğan bağımsız bir oyun stüdyosudur. El çizimi dokularımızı ve kendimize has mizahımızı bir araya getirdiğimiz 42. Filo ile 2026 Osmaniye Game Jam'de 2.'lik elde ederek ilk adımımızı attık.",
  artText:
    'Dokularımızı önce elimizle çiziyoruz; biraz yamuk oluyor, biraz huysuz duruyor ama ruhu orada. Son dokunuşlarda dijital araçlarla toparlayıp 3D sahneye oturtuyoruz, yine de ilk fırça darbesinin o hafif kaotik izini silmeye kıyamıyoruz.',
  teamText:
    'Ömrümüzün ciddi bir kısmını oyun oynayarak geçirdik, sonra “biz de yapalım bari” dedik. 3 kişilik ekibimizle hangi mekaniğin oyuncuyu çıldırttığını, hangi atmosferin gece uykusunu kaçırdığını bizzat yaşayarak öğrendik; şimdi aynı dertleri kendi oyunlarımıza özenle yerleştiriyoruz.',
  communityCopy:
    "42. Filo'nun geliştirme günlükleri, yeni 3D modeller ve erken erişim duyuruları için B-TIER Studio'yu takip et.",
  instagramUrl: 'https://www.instagram.com/btier.studio/',
  itchioUrl: 'https://itch.io',
  news: [
    {
      date: 'HABER • OSMANİYE GAME JAM 2026',
      title: "42. Filo, 2026 Osmaniye Game Jam'de 2. oldu!",
      description:
        "B-TIER Studio'nun ilk oyunu 42. Filo, 2026'da Osmaniye'de düzenlenen game jam'de 2.'lik elde etti. Oyun itch.io üzerinden oynanabilir.",
      cover: '/images/models/Cizim42.png',
      cta: "ITCH.IO'DA GÖR",
      href: 'https://itch.io',
      external: true,
      tone: 'warm',
    },
    {
      date: '42. FİLO • KARAKTER',
      title: 'Astronot Karakter Tasarımı',
      description: 'Ana karakterin silüeti, vizörü ve uzay kıyafeti Blender + Godot hattında optimize edildi.',
      cover: '/images/models/KarakterOnizleme.png',
      cta: 'İNCELE',
      href: '#izler',
      external: false,
      tone: 'cool',
    },
    {
      date: '42. FİLO • MÜHİMMAT',
      title: 'Dragon Mermileri',
      description: 'Ejderha amblemli, el çizimi dokulu 6’lık özel mühimmat sandığı.',
      cover: '/images/models/DragonMermiOnizleme.png',
      cta: 'İNCELE',
      href: '#izler',
      external: false,
      tone: 'warm',
    },
  ],
};
