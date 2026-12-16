export const studioSeo = {
  name: 'B-TIER Studio',
  title: 'B-TIER Studio — Bağımsız Oyun & 3D Sanat Stüdyosu',
  description:
    'B-TIER Studio: Karakterli, fırça darbeli estetik ve el yapımı 3D dünyalar. İlk projemiz 42. Filo ile uzayda tek başına hayatta kalma deneyimi.',
  url: 'https://btierstudio.com',
};

export const featuredRunways = {
  revolver: {
    id: 'unides',
    word: 'ÇİZİMDEN\nSİLAHA',
    title: 'Revolver',
    description:
      '42. Filo için özel olarak Mars’ın yoğun suyla oksitlenmiş metallerinden deoksidasyon işleminden geçirilerek yapıldığı rivayet edilir. Kimileri ise Mars’ta su olmadığını söylerler... pehhh.',
    photoTitle: 'Dragon Mermileri',
    photoDescription:
      'Bazı kaynaklar Dragon mermilerinin çiziminin, bulunduğu evren için çok karmaşık ve iğrenç bulunduğunu belirtirler; ancak mermileri bir 7.62’liğe göre gerçekten ejder gibi kalıyor.',
    cover: '/images/models/DragonMermiOnizleme.png',
    cta: 'GALERİYİ GÖR',
    href: '#galeri',
  },
  ekipman: {
    id: 'okego',
    word: 'KARANLIKTA\nTEK BAŞINA',
    title: 'Ğ-76 El Feneri',
    description:
      'Farklı bir galaksiden ithal edilen bu el fenerini çözmeye tersine mühendislik tekniklerimiz hâlâ yetersiz kalıyor. Uç kısmına elektriği nasıl ilettiği hâlen bir soru işareti; elektromanyetik indüksiyonla çalışmadığı ise fenerbilimciler tarafından kanıtlandı.',
    photoTitle: 'İstasyon Kabin Yatağı',
    photoDescription:
      '42. Filo mürettebatının yatakları, uzay ortamında rahat uyunması için astronotların köydeki neneleri tarafından özenle hazırlandı.',
    cover: '/images/models/YatakOnizleme.png',
    cta: 'GALERİYİ GÖR',
    href: '#galeri',
  },
};

export const devlogCards = [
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
];

export const filoModels = [
  {
    name: 'Astronot (Karakter)',
    tag: 'Karakter • GLB',
    desc: '42. Filo ana oynanabilir karakter modeli. Hero bölümünde gerçek zamanlı 3D olarak sergileniyor.',
    img: '/images/models/KarakterOnizleme.png',
    file: 'Karakter.glb',
  },
  {
    name: 'Revolver',
    tag: 'Silah • GLB',
    desc: 'Ağır namlulu, retro-sci-fi altıpatlar. Yakın çekim ve FPS tutuş açıları için özel detaylandırıldı.',
    img: '/images/models/RevolverOnizleme.png',
    file: 'Revolver.glb',
  },
  {
    name: 'Taktik El Feneri',
    tag: 'Ekipman • GLB',
    desc: 'Karanlık istasyon koridorlarında oyuncunun ana ışık kaynağı olan yüksek kontrastlı el feneri.',
    img: '/images/models/ElFeneriOnizleme.png',
    file: 'ElFeneri.glb',
  },
  {
    name: 'Dragon Mermi Kutusu',
    tag: 'Prop • 3D GLB',
    desc: 'Ejderha motifli özel low-poly mühimmat sandığı; istasyon içinde toplanabilir cephane kaynağı.',
    img: '',
    scene: 'dragon' as const,
    file: 'dragon_ammo_box_lowpoly.glb',
  },
  {
    name: '90 Derece Masa',
    tag: 'Çevre • GLB',
    desc: 'Mürettebat çalışma odası için köşe tipi metalik uzay istasyonu masası.',
    img: '/images/models/90DereceMasaOnizleme.png',
    file: '90DereceMasa.glb',
  },
  {
    name: 'Kabin Yatağı',
    tag: 'Çevre • GLB',
    desc: 'Mürettebat uyku modülü için kompakt, endüstriyel istasyon yatağı.',
    img: '/images/models/YatakOnizleme.png',
    file: 'Yatak.glb',
  },
  {
    name: 'Buzdolabı',
    tag: 'Çevre • GLB',
    desc: 'Yemekhane ve yaşam alanları için retro-fütüristik soğutucu ünitesi.',
    img: '/images/models/BuzdolabiOnizleme.png',
    file: 'Buzdolabi.glb',
  },
  {
    name: 'Mutfak Dolabı',
    tag: 'Çevre • GLB',
    desc: 'İstasyon mutfağındaki modüler depolama ve tezgah ünitesi.',
    img: '/images/models/MutfakDolabiOnizleme.png',
    file: 'MutfakDolabi.glb',
  },
  {
    name: 'Mermi (Bullet)',
    tag: 'Silah • GLB',
    desc: 'Revolver şarjör doldurma animasyonları ve yakın plan çekimler için tekil mermi modeli.',
    img: '/images/models/BulletOnizleme.png',
    file: 'Bullet.glb',
  },
];
