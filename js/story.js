/* ==========================================================
   Kanjeng Kyai Joko Piturun — data cerita
   Petunjuk: tiap pilihan bisa memberi `clue` (id, string atau array),
   `wibawa` (+/-), `hideIf` (sembunyikan setelah punya clue),
   `require` (butuh satu/lebih clue), `minWibawa` (butuh Wibawa minimal),
   `maxWibawa` (butuh Wibawa maksimal), `hint` (teks kecil), `danger`. Node akhiran bisa punya `textByWibawa`
   (kalimat tambahan bila Wibawa mencapai batas `min`) dan `endingHint` (petunjuk samar di koleksi akhiran
   selama akhiran itu belum ditemukan).
   ========================================================== */

const CLUES = {
  dupa: {
    name: "Abu Dupa Melati",
    desc: "Dupa melati dibakar di luar, dekat pintu utara. Wanginya bukan cendana bangsal."
  },
  sutra: {
    name: "Benang Sutra Biru",
    desc: "Tersangkut di kusen jendela. Jendela itu dibuka dari dalam, bukan dari luar."
  },
  bisik: {
    name: "Bisikan Ki Darma",
    desc: "“Jangan percaya pada yang memakai sorjan. Ia masuk dengan doa, bukan dengan kunci.”"
  },
  patih: {
    name: "Pesan Kanjeng Patih",
    desc: "Larangan membicarakan hilangnya keris. Lima hari sebelum penyerahan pusaka."
  },
  bocah: {
    name: "Kesaksian Bocah Pasar",
    desc: "Pria bersorjan biru membeli dupa melati dan bertanya jalan ke rumah Kyai Pametri."
  },
  sabuk: {
    name: "Sabuk Juru Tulis",
    desc: "Sabuk bersulam burung merak milik juru tulis Kanjeng Patih, tertinggal di masjid."
  },
  gerbang: {
    name: "Jejak di Gerbang Utara",
    desc: "Orang bersorjan biru lewat sebelum hujan, membawa pusaka “untuk disucikan”."
  },
  arya: {
    name: "Sorjan Pangeran Arya",
    desc: "Sorjan biru Pangeran Arya hilang dua hari sebelum keris raib."
  },
  pemetri: {
    name: "Kata Kyai Pametri",
    desc: "Bendara menitipkan keris untuk disucikan. Ia menangis saat menyerahkannya."
  },
  surat: {
    name: "Surat Bergambar Kapal",
    desc: "Cap Kompeni Semarang: sepuluh ringgit untuk “pusaka yang dimaksud”, diserahkan di gudang pantai."
  },
  pengakuan: {
    name: "Pengakuan Juru Tulis",
    desc: "Juru tulis mengaku diperintah Kanjeng Patih sendiri untuk mengurus pengiriman."
  },
  pusaka: {
    name: "Kanjeng Kyai Joko Piturun",
    desc: "Keris itu ada di tanganmu, dibungkus kain putih, masih berbau dupa melati."
  },
  palsu: {
    name: "Keris Palsu",
    desc: "Keris tua dari rak altar, dibungkus kain putih. Baunya cendana, bukan dupa melati."
  }
};

const STORY = {
  start: "p0",


  nodes: {
    /* ---------------- BAB I ---------------- */

    p0: {
      chapter: "Bab I · Malam Tanpa Pusaka",
      title: "Bedug Tiga Belas",
      text: [
        "Tahun 1643. Kutha Karta, ibu kota Mataram.",
        "Kamu adalah Ki Anom, abdi dalem termuda di Bangsal Pusaka. Tugasmu sederhana: menjaga lampu minyak tetap menyala, dan mencatat siapa saja yang masuk.",
        "Malam ini hujan turun di atas Karta. Bedug masjid sudah tiga belas kali. Kamu baru saja memutar kunci pintu ketika terdengar suara benda jatuh di dalam."
      ],
      choices: [{ label: "Masuk kembali ke bangsal", to: "p1" }]
    },

    p1: {
      chapter: "Bab I · Malam Tanpa Pusaka",
      title: "Peti yang Terbuka",
      text: [
        "Lampu minyak masih menyala. Tetapi peti kayu jati di tengah ruangan sudah terbuka lebar.",
        "Di dalamnya hanya tersisa kain beludru biru — bekas tempat Kanjeng Kyai Joko Piturun, keris yang hanya boleh disandang putra mahkota. Keris itu hilang.",
        "Ki Darma, juru kunci tua, terbaring di lantai. Matanya tertutup, napasnya masih ada, dan tangannya menggenggam kunci peti yang masih utuh."
      ],
      choices: [
        { label: "Periksa lantai, jendela, dan pintu dulu", to: "s1" },
        { label: "Angkat kepala Ki Darma dan coba bangunkan", to: "s2" },
        { label: "Lari melapor ke Kanjeng Patih Wiragati", to: "s3" }
      ]
    },

    s1: {
      chapter: "Bab I · Malam Tanpa Pusaka",
      title: "Jejak di Lantai",
      text: [
        "Kamu menelusuri lantai batu dengan lampu di tangan. Di dekat jendela, kamu menemukan dua hal yang tidak seharusnya ada.",
        "Pertama, abu dupa berbau melati. Dupa seperti itu dibakar di luar, dekat pintu utara — bukan di dalam bangsal, tempat dupa kayu cendana biasa dipakai.",
        "Kedua, sepotong benang sutra biru tersangkut di kusen. Jendela itu terbuka dari dalam. Artinya, orang itu keluar lewat sini setelah mengambil keris."
      ],
      choices: [
        {
          label: "Kumpulkan abu dupa dan benang sutra sebagai bukti",
          to: "f1",
          clue: ["dupa", "sutra"],
          wibawa: 1,
          hint: "Bukti kecil lebih kuat daripada tuduhan"
        }
      ]
    },

    s2: {
      chapter: "Bab I · Malam Tanpa Pusaka",
      title: "Bisikan Ki Darma",
      text: [
        "Kamu mengangkat kepala Ki Darma. Ia tidak terbangun, tetapi bibirnya bergerak.",
        "“Jangan percaya pada yang memakai sorjan,” katanya. “Ia masuk dengan doa, bukan dengan kunci.”",
        "Kamu menunggu lama. Lalu ia berbisik satu kata lagi, sangat pelan: “Bendara.”"
      ],
      choices: [
        {
          label: "Tulis bisikan itu di buku catatanmu",
          to: "f1",
          clue: "bisik",
          hint: "Bendara adalah sebutan untuk putra mahkota"
        }
      ]
    },

    s3: {
      chapter: "Bab I · Malam Tanpa Pusaka",
      title: "Kanjeng Patih Wiragati",
      text: [
        "Rumah Kanjeng Patih Wiragati masih terang. Ia mendengar laporanmu tanpa mengubah wajah sedikit pun.",
        "“Jangan katakan ini pada siapa pun,” katanya. “Lima hari lagi Sultan menyerahkan keris itu kepada putra mahkota. Bila rakyat tahu kerisnya hilang, kraton ini akan pecah.”",
        "Ia menepuk bahumu. Tangannya dingin. “Cari keris itu. Diam-diam. Dan jangan pernah menyebut namaku di luar.”"
      ],
      choices: [
        {
          label: "Terima perintah itu, lalu periksa bangsal sendiri",
          to: "f1",
          clue: "patih",
          wibawa: 1,
          hint: "Kamu punya izin, tetapi juga beban rahasia"
        },
        {
          label: "Tolak, dan katakan Sultan harus tahu malam ini",
          to: "s3b",
          danger: true
        }
      ]
    },

    s3b: {
      chapter: "Bab I · Malam Tanpa Pusaka",
      title: "Orang yang Tidak Suka Dibantah",
      text: [
        "Wajah Kanjeng Patih berubah. Bukan marah — lebih seperti orang yang sedang menghitung sesuatu di kepalanya.",
        "“Kau masih muda,” katanya. “Aku sudah tiga puluh tahun menjaga kraton ini dari dalam. Pergi sekarang. Cari keris itu, atau besok namamu yang akan disebut sebagai pencurinya.”",
        "Pintu ditutup sebelum kamu sempat menjawab. Di teras, angin membawa bau dupa melati dari arah utara."
      ],
      choices: [
        {
          label: "Telan kekecewaanmu dan mulai memeriksa",
          to: "f1",
          clue: ["patih", "dupa"],
          hint: "Kamu mendapat satu petunjuk, tetapi kehilangan satu kawan"
        }
      ]
    },

    f1: {
      chapter: "Bab II · Jejak Sebelum Subuh",
      title: "Sebelum Subuh",
      text: [
        "Udara masih gelap ketika kamu keluar dari bangsal. Di kandang kuda, seorang abdi menggigil kedinginan.",
        "“Ada yang mengambil kuda jantan hitam,” katanya. “Orangnya memakai sorjan biru. Ia pergi ke utara, ke arah pasar dan masjid.”",
        "Kamu hanya punya waktu sampai subuh. Setelah itu gerbang kraton ditutup untuk pencarian besar-besaran, dan semuanya akan menjadi urusan politik."
      ],
      choices: [
        { label: "Menuju pasar di bawah pohon beringin", to: "m1" },
        { label: "Menuju Masjid Agung", to: "m2" },
        {
          label: "Menuju gerbang utara",
          to: "m3",
          hideIf: "dupa"
        },
        {
          label: "Menuju gerbang utara, dekat tempat dupa melati dibakar",
          to: "m3",
          require: "dupa",
          hint: "Dupa melati dibakar di luar, dekat pintu utara"
        }
      ]
    },

    m1: {
      chapter: "Bab II · Jejak Sebelum Subuh",
      title: "Pasar di Bawah Pohon Beringin",
      text: [
        "Pasar belum ramai. Seorang bocah penjual kemenyan menarik lengan bajumu tanpa takut.",
        "“Aku melihat orang itu,” katanya. “Kerisnya dibungkus kain putih. Ia membeli dupa melati, lalu bertanya jalan ke rumah Kyai Pametri di lereng gunung.”",
        "Di sebelahnya, pedagang kain mengaku menjual sutra biru kepada seorang abdi kraton tiga hari lalu. Uangnya masih baru, masih berbau tinta."
      ],
      choices: [
        {
          label: "Tanyakan ciri-ciri orang itu lebih jauh",
          to: "m4",
          clue: ["bocah", "sutra"],
          wibawa: 1
        }
      ]
    },

    m2: {
      chapter: "Bab II · Jejak Sebelum Subuh",
      title: "Masjid Agung",
      text: [
        "Masjid sudah sepi. Seorang santri menyapu serambi sambil menunduk.",
        "“Tadi ada orang berdoa lama sekali,” katanya. “Setelah ia pergi, aku menemukan ini.”",
        "Ia menyerahkan sehelai sabuk kulit bersulam benang perak, bergambar burung merak. Kamu pernah melihat corak itu — sabuk itu milik juru tulis Kanjeng Patih."
      ],
      choices: [
        {
          label: "Simpan sabuk itu dan ucapkan terima kasih",
          to: "m4",
          clue: "sabuk"
        }
      ]
    },

    m3: {
      chapter: "Bab II · Jejak Sebelum Subuh",
      title: "Gerbang Utara",
      text: [
        "Penjaga gerbang tidak berani menatapmu lama. Uang di sakunya masih berat.",
        "“Orang itu lewat sebelum hujan,” katanya akhirnya. “Keris dibungkus kain putih. Ia berkata ia membawa pusaka untuk disucikan.”",
        "Ketika kamu berbalik, dua bayangan bergerak di balik lumbung. Kamu berlari. Mereka tidak mengejar, tetapi salah satu melempar batu yang mengenai bahumu."
      ],
      choices: [
        {
          label: "Bertahan dan catat semua yang kau dengar",
          to: "m4",
          clue: "gerbang",
          wibawa: -1,
          danger: true
        }
      ]
    },

    m4: {
      chapter: "Bab II · Jejak Sebelum Subuh",
      title: "Tiga Jalan",
      text: [
        "Bedug subuh. Kamu berdiri di halaman bangsal dengan tiga kemungkinan di kepalamu: bangsawan yang iri, dukun di lereng gunung, atau orang kraton yang bekerja untuk Kompeni.",
        "Keris itu tidak akan tinggal lama di Karta. Kamu harus memilih jalan sebelum matahari tinggi.",
        "Setiap tempat yang kau datangi memberi satu keping cerita. Tetapi waktu tidak menunggu, dan Sultan akan segera memanggilmu."
      ],
      choices: [
        {
          label: "Periksa pendopo Pangeran Arya",
          to: "a1",
          hideIf: "arya",
          hint: "Adik Sultan yang tidak suka pada putra mahkota"
        },
        {
          label: "Periksa pendopo Pangeran Arya, tentang pria bersorjan biru itu",
          to: "a1",
          require: ["arya", "bocah"],
          hint: "Bocah pasar melihat pria bersorjan biru"
        },
        {
          label: "Susul Kyai Pametri ke lereng Merapi",
          to: "b1",
          hideIf: "pemetri",
          hint: "Namanya disebut di pasar"
        },
        {
          label: "Susul Kyai Pametri, yang membawa pusaka untuk disucikan",
          to: "b1",
          require: ["pemetri", "gerbang"],
          hint: "Penjaga gerbang mendengar pusaka dibawa untuk disucikan"
        },
        {
          label: "Periksa kamar juru tulis Kanjeng Patih",
          to: "c1",
          hideIf: "surat",
          hint: "Sabuk itu miliknya"
        },
        {
          label: "Ikuti jejak pemilik sabuk ke kamar juru tulis Kanjeng Patih",
          to: "c1",
          require: ["surat", "sabuk"],
          hint: "Sabuk bersulam burung merak itu milik juru tulis"
        },
        {
          label: "Singgah sejenak ke serambi Masjid Agung Karta",
          to: "sela_masjid",
          hint: "Para ulama dan abdi dalem sepuh berkumpul sebelum subuh"
        },
        {
          label: "Telusuri keramaian fajar di Pasar Karta",
          to: "sela_pasar",
          hint: "Pedagang Kotagede dan pesisir utara mulai berdatangan"
        },
        {
          label: "Periksa kandang kuda dan Gerbang Selatan",
          to: "sela_benteng",
          hint: "Prajurit berkuda sedang menyiapkan iring-iringan utusan"
        },
        {
          label: "Kembali ke paseban dan menghadap Sultan",
          to: "k1"
        }
      ]
    },

    /* ---------------- cabang Pangeran Arya ---------------- */

    a1: {
      chapter: "Bab III · Para Bangsawan",
      title: "Pendopo Pangeran Arya",
      text: [
        "Pangeran Arya, adik Sultan, menerimamu dengan wajah mengantuk dan tidak senang.",
        "“Keris putra mahkota?” Ia tertawa pendek. “Aku tidak butuh keris itu. Aku punya tanah, aku punya prajurit, aku punya nama tua.”",
        "Tetapi ketika kamu bertanya tentang sorjan birunya, ia berhenti sebentar. “Sorjanku hilang dua hari lalu,” katanya. “Aku mengira abdi-abdiku yang mencuri.”"
      ],
      choices: [
        {
          label: "Minta izin memeriksa kamarnya dengan hormat",
          to: "a2"
        },
        {
          label: "Desak ia di depan para abdinya",
          to: "a3",
          danger: true
        }
      ]
    },

    a2: {
      chapter: "Bab III · Para Bangsawan",
      title: "Sorjan yang Hilang",
      text: [
        "Ia mengangguk pelan, lalu membuka pintu kamarnya sendiri. Peti pakaian di sana tergesa-gesa ditutup. Sorjan biru itu tidak ada.",
        "Di bawah bantal ada sepotong kain putih dengan abu dupa melati. Pangeran Arya memandangmu, dan untuk pertama kali wajahnya terlihat tua.",
        "“Aku tidak mengambil keris itu,” katanya. “Tetapi aku tahu siapa yang berani memakainya.”"
      ],
      choices: [
        {
          label: "Dengarkan nama yang akan ia sebut",
          to: "m4",
          clue: ["arya", "dupa"],
          wibawa: 1
        }
      ]
    },

    a3: {
      chapter: "Bab III · Para Bangsawan",
      title: "Suara yang Terlalu Keras",
      text: [
        "Suaramu terlalu keras. Para abdi menunduk, dan Pangeran Arya berdiri.",
        "“Ingat siapa yang kau hadapi, juru kunci kecil,” katanya. “Kalau kau menuduhku, tuduh dengan bukti, bukan dengan suara.”",
        "Pengawalnya mengusirmu. Tetapi saat pintu terbuka, kamu sempat melihat sesuatu: sorjan biru tergantung di balik kelambu — bersih, baru dicuci, dan masih basah di ujungnya."
      ],
      choices: [
        {
          label: "Pergi sebelum keributan membesar",
          to: "m4",
          clue: "arya",
          wibawa: -1,
          danger: true
        }
      ]
    },

    /* ---------------- cabang Kyai Pametri ---------------- */

    b1: {
      chapter: "Bab III · Lereng Gunung",
      title: "Rumah Kyai Pametri",
      text: [
        "Rumah Kyai Pametri kecil dan penuh asap. Perempuan tua itu tidak terkejut melihatmu.",
        "“Kamu datang untuk keris,” katanya. “Duduklah. Ia sudah tidak di sini.”",
        "Ia mengaku dibayar oleh seorang bangsawan muda untuk menyucikan keris dengan dupa melati. “Ia menyebut dirinya Bendara. Tangannya halus. Ia menangis ketika menyerahkan keris itu.”"
      ],
      choices: [
        {
          label: "Kembali ke kraton dengan cerita itu",
          to: "m4",
          clue: "pemetri"
        },
        {
          label: "Minta ia membawamu ke tempat keris disimpan",
          to: "bp",
          hint: "Panjat lereng sebelum kabut turun"
        }
      ]
    },

    bp: {
      chapter: "Bab IV · Sebelum Kabut Turun",
      title: "Peti di Balik Dupa",
      text: [
        "Kamu mendaki sampai napasmu habis. Di balik rumah, di bawah altar batu, Kyai Pametri membuka sebuah peti kecil.",
        "Di dalamnya: Kanjeng Kyai Joko Piturun, utuh, dilapisi minyak wangi, dibungkus kain putih yang masih bersih.",
        "“Bendara menitipkannya,” katanya. “Ia berkata keris ini terlalu berbahaya di tangan orang yang memperdagangkannya. Ambillah, kalau kau yakin bisa menjaganya.”"
      ],
      choices: [
        {
          label: "Bawa keris itu kembali ke kraton",
          to: "k1",
          clue: ["pusaka", "pemetri"],
          wibawa: 2
        },
        {
          label: "Biarkan keris itu tinggal di gunung",
          to: "e_gunung",
          danger: true
        },
        {
          label: "Tinggalkan keris asli, bungkus keris lain dari rak altar sebagai pengganti",
          to: "bpalsu",
          danger: true,
          hint: "Sultan menunggu jawaban, dan gunung terlalu jauh untuk didaki dua kali"
        }
      ]
    },

    bpalsu: {
      chapter: "Bab IV · Sebelum Kabut Turun",
      title: "Kain Putih yang Salah",
      text: [
        "Kamu tidak mengambil keris di peti itu. Di rak batu di belakang altar ada keris tua yang sudah berkarat, peninggalan juru kunci sebelum Kyai Pametri.",
        "Kyai Pametri menghela napas panjang, lalu membungkus keris tua itu dengan kain putih yang bersih. “Wanginya cendana,” katanya. “Kalau ada yang menciumnya, jangan bilang aku yang menyuruh.”",
        "Keris asli tetap di bawah altar batu. Kamu turun dari lereng membawa beban yang jauh lebih ringan daripada yang kau tinggalkan."
      ],
      choices: [
        {
          label: "Bawa keris palsu itu ke paseban",
          to: "k1",
          clue: ["palsu", "pemetri"],
          wibawa: -1,
          danger: true
        }
      ]
    },

    /* ---------------- cabang Patih ---------------- */

    c1: {
      chapter: "Bab III · Meja yang Terbuka",
      title: "Kamar Juru Tulis",
      text: [
        "Pintunya tidak terkunci. Di atas meja ada surat dengan cap lilin bergambar kapal — lambang Kompeni di Semarang.",
        "“Sepuluh ringgit untuk pusaka yang dimaksud,” demikian tulisnya. “Serahkan di gudang pantai sebelum bulan mati.”",
        "Di belakangmu, pintu berderit. Juru tulis itu berdiri dengan wajah pucat. Kamu harus cepat."
      ],
      choices: [
        {
          label: "Ambil surat dan lari lewat jendela",
          to: "c2"
        },
        {
          label: "Tahan bahunya dan paksa ia bicara",
          to: "c3",
          danger: true
        }
      ]
    },

    c2: {
      chapter: "Bab III · Meja yang Terbuka",
      title: "Lari Sebelum Fajar",
      text: [
        "Kamu menyelipkan surat ke balik ikat pinggang dan melompat keluar. Kainmu tersangkut paku, tetapi surat itu tetap utuh.",
        "Di balik jendela, juru tulis berteriak memanggil penjaga. Kamu berlari melewati dapur, melewati kandang, sampai suara itu hilang di balik hujan.",
        "Di tanganmu sekarang ada bukti yang bisa menggantung seorang pembesar. Beratnya terasa seperti batu."
      ],
      choices: [
        {
          label: "Kembali ke halaman bangsal",
          to: "m4",
          clue: "surat"
        }
      ]
    },

    c3: {
      chapter: "Bab III · Meja yang Terbuka",
      title: "Pengakuan di Bawah Lampu",
      text: [
        "Kamu menahan bahunya. Ia gemetar, lalu duduk perlahan di kursinya sendiri.",
        "“Aku hanya menulis suratnya,” katanya. “Yang memerintahkan Kanjeng Patih sendiri. Katanya keris itu akan ditukar dengan meriam dan beras untuk kraton.”",
        "Ia menyerahkan surat itu tanpa perlawanan. “Kalau kau membawanya ke paseban, jangan sebut namaku. Aku punya anak.”"
      ],
      choices: [
        {
          label: "Beri ia waktu untuk pergi, lalu kembali ke bangsal",
          to: "m4",
          clue: ["surat", "pengakuan"],
          wibawa: 1
        }
      ]
    },

    /* ---------------- paseban ---------------- */

    k1: {
      chapter: "Bab V · Paseban Agung",
      title: "Menghadap Sultan",
      text: [
        "Sultan Agung duduk di paseban. Di sebelahnya, putra mahkota — yang mereka sebut Bendara — memakai kain kebesaran tanpa keris di pinggang.",
        "Kanjeng Patih Wiragati berdiri di belakang Sultan. Pangeran Arya duduk di sisi timur, tidak tenang. Di ujung ruangan, seorang tamu berkulit putih dari Semarang memegang topinya dengan dua tangan.",
        "“Kanjeng Kyai Joko Piturun hilang,” kata Sultan. “Dan kau, juru kunci muda, akan menjawab di depan semua orang.”"
      ],
      choices: [
        {
          label: "Tunjuk Kanjeng Patih dan serahkan surat Kompeni itu",
          to: "kp",
          require: "surat",
          hideIf: "pengakuan",
          hint: "Butuh surat bergambar kapal"
        },
        {
          label: "Tunjuk Kanjeng Patih dan sebut pengakuan juru tulisnya",
          to: "kp",
          require: ["surat", "pengakuan"],
          hint: "Surat Kompeni dan pengakuan juru tulis"
        },
        {
          label: "Tunjuk Pangeran Arya",
          to: "ka",
          require: "arya",
          hideIf: "sutra",
          hint: "Butuh bukti sorjan biru"
        },
        {
          label: "Tunjuk Pangeran Arya dan tunjukkan benang sutra biru dari jendela",
          to: "ka",
          require: ["arya", "sutra"],
          hint: "Sorjan biru dan benang sutra dari jendela bangsal"
        },
        {
          label: "Bersaksi bahwa Bendara yang mengambil keris",
          to: "kb",
          require: ["bisik", "pemetri"],
          minWibawa: 2,
          hint: "Butuh bisikan Ki Darma, kata Kyai Pametri, dan Wibawa 2"
        },
        {
          label: "Serahkan keris yang kau bawa, dan sebut semua yang kau tahu",
          to: "ks",
          require: "pusaka",
          hint: "Keris itu ada di tanganmu"
        },
        {
          label: "Serahkan keris palsu itu dan sebut semua yang kau tahu",
          to: "kps",
          require: "palsu",
          hint: "Keris di tanganmu bukan Kanjeng Kyai Joko Piturun"
        },
        {
          label: "Serahkan keris kepada tamu Semarang di ujung ruangan",
          to: "kd",
          require: ["pusaka", "surat"],
          hint: "Tamu Semarang menawarkan sepuluh ringgit untuk pusaka itu"
        },
        {
          label: "Tunjuk Kanjeng Patih tanpa membawa bukti",
          to: "kk",
          maxWibawa: 1,
          danger: true,
          hint: "Suaramu kecil di paseban, dan belum semua orang percaya padamu"
        },
        {
          label: "Katakan bahwa kau belum menemukan bukti, dan minta waktu",
          to: "m4",
          hideIf: "patih",
          hint: "Kembali memeriksa, tetapi Sultan mulai tidak sabar"
        },
        {
          label: "Ikuti pesan Kanjeng Patih: minta waktu tanpa menyebut namanya",
          to: "m4",
          require: "patih",
          hint: "Patih melarang cerita ini dibicarakan"
        },
        {
          label: "Diam, lalu menanggung kesalahan itu sendiri",
          to: "e_bad",
          danger: true
        }
      ]
    },

    kp: {
      chapter: "Bab V · Paseban Agung",
      title: "Cap di Atas Lilin",
      text: [
        "Kamu meletakkan surat itu di lantai paseban. Sultan membacanya dua kali. Ruangan menjadi sunyi seperti kuburan.",
        "Kanjeng Patih Wiragati tidak membantah. “Keris itu tidak akan dijual,” katanya pelan. “Ia akan ditukar dengan bantuan Kompeni. Kita kalah melawan mereka, Gusti. Aku hanya ingin kraton ini tetap berdiri.”",
        "Sultan menutup matanya. Di ujung ruangan, tamu dari Semarang itu sudah pucat dan menggenggam topinya terlalu kuat."
      ],
      choices: [
        {
          label: "Minta Patih dihukum dan keris dicari sampai dapat",
          to: "e_baik"
        },
        {
          label: "Minta Sultan memberi Patih kesempatan menebus kesalahannya",
          to: "e_ampun"
        },
        {
          label: "Minta Sultan mengadili Patih, lalu izinkan aku kembali ke bangsal",
          to: "e_juru"
        }
      ]
    },

    ka: {
      chapter: "Bab V · Paseban Agung",
      title: "Tuduhan di Sisi Timur",
      text: [
        "Kamu menyebut nama Pangeran Arya. Ia berdiri, mukanya merah, dan mulai berteriak bahwa kau boneka putra mahkota.",
        "Sultan mengangkat tangan. “Periksa rumah abdi Pangeran Arya,” perintahnya.",
        "Abdi itu tidak melawan ketika ditangkap. Di bawah lantai kamarnya, kamu sendiri yang menemukan warangka keris yang kosong, tiga ringgit uang Kompeni, dan sorjan biru yang masih lembap."
      ],
      choices: [
        {
          label: "Serahkan temuan itu kepada Sultan",
          to: "e_arya"
        }
      ]
    },

    kb: {
      chapter: "Bab V · Paseban Agung",
      title: "Orang yang Berdiri",
      text: [
        "Kamu mengucapkan dua hal: bisikan Ki Darma, dan pengakuan Kyai Pametri bahwa Bendara yang menitipkan keris.",
        "Putra mahkota berdiri. Seluruh paseban menahan napas.",
        "“Aku mengambilnya,” katanya. “Aku mendengar keris ini akan ditukar dengan meriam Kompeni. Aku ingin tahu siapa di kraton ini yang berani menipu Sultan — dan siapa yang akan berani mengatakan yang benar.”"
      ],
      choices: [
        {
          label: "Minta Bendara menyerahkan keris itu di depan Sultan",
          to: "e_bendara"
        },
        {
          label: "Diam dan melindungi rahasia Bendara",
          to: "e_lindung"
        }
      ]
    },

    ks: {
      chapter: "Bab V · Paseban Agung",
      title: "Kain Putih di Lantai",
      text: [
        "Kamu berlutut dan membuka kain putih itu di depan Sultan. Kanjeng Kyai Joko Piturun berkilau di bawah lampu paseban.",
        "Rakyat di luar pendopo bersorak. Kanjeng Patih Wiragati menatapmu tanpa berkedip, seperti orang yang sedang menghitung langkah terakhirnya.",
        "Sultan mengangkat keris itu dengan dua tangan dan berkata satu kalimat: “Sekarang kita bicara tentang siapa yang berani memindahkannya.”"
      ],
      choices: [
        {
          label: "Sebut nama Kanjeng Patih di depan semua orang",
          to: "ks2"
        },
        {
          label: "Minta pemeriksaan dilakukan dengan tenang, tanpa tuduhan",
          to: "e_bendara"
        }
      ]
    },

    ks2: {
      chapter: "Bab V · Paseban Agung",
      title: "Nama yang Disebut",
      text: [
        "“Kanjeng Patih Wiragati,” katamu. “Ia yang memerintahkan keris ini dibawa keluar, dan ia yang menulis surat kepada Kompeni.”",
        "Patih itu tidak menyangkal. Ia hanya menunduk, lalu melepas ikat kepalanya sendiri — tanda bahwa ia menyerahkan jabatannya.",
        "“Aku tidak mengambilnya untuk diriku,” katanya. “Aku mengambilnya untuk kraton ini.”"
      ],
      choices: [
        { label: "Tuntut hukuman yang setimpal", to: "e_baik" },
        { label: "Minta Sultan memberinya kesempatan menebus kesalahan", to: "e_ampun" }
      ]
    },

    kps: {
      chapter: "Bab V · Paseban Agung",
      title: "Kain Putih yang Dipercaya",
      text: [
        "Kamu berlutut dan membuka kain putih itu di depan Sultan. Keris tua itu berkilau tipis di bawah lampu paseban, dan ruangan hening.",
        "Sultan mengangkatnya dengan dua tangan. Rakyat di luar pendopo bersorak. Di sudut ruangan, Kanjeng Patih Wiragati menatapmu lama, seolah tahu bahwa keris di tangan Sultan bukan keris yang dicarinya. Ia memilih diam.",
        "“Sekarang kita bicara tentang siapa yang berani memindahkannya,” kata Sultan. Ia belum mencium bau cendana itu."
      ],
      choices: [
        {
          label: "Terima kepercayaan itu tanpa berkata apa-apa",
          to: "e_palsu"
        }
      ]
    },

    kd: {
      chapter: "Bab V · Paseban Agung",
      title: "Tawaran di Ujung Ruangan",
      text: [
        "Kamu berjalan ke ujung ruangan, melewati pandangan Kanjeng Patih, dan berdiri di depan tamu berkulit putih itu. Ia tidak bertanya. Ia hanya membuka lipatan mantelnya sedikit.",
        "Keris dalam kain putih berpindah tangan tanpa suara. Sebuah kantong kain ringan masuk ke telapakmu. Di dalamnya sepuluh ringgit, semuanya masih baru.",
        "“Kraton akan aman,” katanya pelan, dalam bahasa Melayu yang kaku. “Dan kamu akan hidup tenang.” Di belakangmu, Sultan masih menunggu jawaban."
      ],
      choices: [
        {
          label: "Terima uang itu tanpa menoleh lagi",
          to: "e_duta"
        }
      ]
    },

    kk: {
      chapter: "Bab V · Paseban Agung",
      title: "Tuduhan Tanpa Bukti",
      text: [
        "“Kanjeng Patih Wiragati,” katamu. Tetapi tanganmu kosong: tidak ada surat, tidak ada sabuk, tidak ada saksi yang berdiri di sisimu.",
        "Paseban tidak hening. Beberapa bangsawan menoleh ke Patih, lalu ke Sultan, lalu kembali kepadamu dengan mata sempit. Kanjeng Patih hanya mengangkat alisnya, seperti orang yang tidak perlu membela diri.",
        "Di belakangmu, para pengawal yang setia pada Patih mulai bergerak ke pintu-pintu paseban. Sultan mengangkat tangan untuk meminta tenang, tetapi suaranya tenggelam."
      ],
      choices: [
        {
          label: "Diam ketika para pengawal bergerak",
          to: "e_kudeta"
        }
      ]
    },

    /* ---------------- akhir cerita ---------------- */

    e_baik: {
      chapter: "Akhir",
      title: "Pusaka Kembali, Nama Tercatat",
      ending: { kind: "baik" },
      endingHint: "Bawa bukti tentang Kanjeng Patih ke paseban, lalu tuntut hukuman yang keras.",
      textByWibawa: [
        {
          min: 3,
          text: "Di antara prajurit yang bersorak, ada yang menyebut namamu dengan hormat — bukan karena gelarmu, tetapi karena mereka melihat sendiri bagaimana kau bertindak sejak subuh."
        }
      ],
      text: [
        "Perintah keluar dari paseban sebelum matahari terbenam. Dua puluh prajurit berkuda ke utara, ke gudang di tepi pantai.",
        "Menjelang malam mereka kembali. Kanjeng Kyai Joko Piturun dibungkus kain putih, masih utuh, masih berbau dupa melati. Di gudang itu juga ditemukan surat-surat lain dengan cap yang sama.",
        "Di depan rakyat, Sultan menyerahkan keris itu kepada putra mahkota. Lalu ia menyebut namamu — Ki Anom, juru kunci muda — dan memberimu gelar serta tugas menjaga seluruh pusaka kraton.",
        "Malam itu kamu menutup peti jati dan memutar kuncinya. Untuk pertama kali sejak hujan turun, bangsal terasa aman."
      ]
    },

    e_ampun: {
      chapter: "Akhir",
      title: "Belas Kasih di Paseban",
      ending: { kind: "campuran" },
      endingHint: "Bongkar kesalahan Kanjeng Patih, lalu tawarkan jalan ampun kepadanya.",
      text: [
        "Sultan mendengar permintaanmu. Ia lama diam, lalu berkata bahwa kerajaan yang besar harus bisa memaafkan — tetapi tidak boleh lupa.",
        "Kanjeng Patih Wiragati mengaku di depan rakyat dan menyerahkan semua surat Kompeni. Keris itu kembali tiga hari kemudian, diantar sendiri oleh orang Semarang yang tidak berani menatap siapa pun.",
        "Patih itu tidak dihukum mati. Ia dipindahkan ke tanah timur, jauh dari paseban, dan namanya tetap tercatat sebagai orang yang pernah menyelamatkan kraton.",
        "Di sudut paseban, beberapa bangsawan menatapmu dengan mata sempit. Keris kembali. Kepercayaan orang, tidak semuanya."
      ]
    },

    e_arya: {
      chapter: "Akhir",
      title: "Sorjan yang Basah",
      ending: { kind: "campuran" },
      endingHint: "Cari bukti biru di pendopo Pangeran Arya, lalu sebut namanya di paseban.",
      text: [
        "Abdi Pangeran Arya tidak sempat bicara panjang. Pagi berikutnya ia ditemukan tewas di sel, dengan luka yang tidak dibuat oleh penjaga kraton.",
        "Keris itu tidak pernah ditemukan. Warangka kosong di rumah abdi itu dibawa ke paseban dan diperlihatkan kepada rakyat sebagai bukti, lalu disimpan di bangsal sebagai tanda tanya.",
        "Pangeran Arya pergi ke tanah timur dan tidak kembali. Setiap orang di Karta punya cerita sendiri tentang mengapa ia pergi.",
        "Kanjeng Patih Wiragati tetap di tempatnya. Setiap kali kamu berpapasan dengannya di lorong bangsal, ia tersenyum lebih dulu."
      ]
    },

    e_bendara: {
      chapter: "Akhir",
      title: "Keris untuk Pewaris",
      ending: { kind: "baik" },
      endingHint: "Bawa keris asli ke paseban, atau buka rahasia Bendara dengan Wibawa 2.",
      text: [
        "Putra mahkota menyerahkan keris yang sejak tadi disembunyikan di balik kelambu paseban. Kanjeng Kyai Joko Piturun kembali ke tangan yang berhak.",
        "Sultan Agung tidak marah. Ia justru tersenyum tipis, lalu berkata bahwa kerajaan akan selamat bila pewarisnya berani berbuat salah untuk kebenaran — dan berani mengakuinya di depan orang banyak.",
        "Penyelidikan atas surat Kompeni berjalan pelan, tetapi berjalan. Beberapa abdi diberhentikan. Juru tulis menghilang dari Karta sebelum sidang pertama.",
        "Keris itu akhirnya disandang juga, di pinggang pemuda yang namanya kau selamatkan malam itu."
      ]
    },

    e_lindung: {
      chapter: "Akhir",
      title: "Rahasia Tiga Orang",
      ending: { kind: "campuran" },
      endingHint: "Temukan kebenaran tentang Bendara, lalu pilih diam untuk melindunginya.",
      text: [
        "Kamu tidak berkata apa-apa. Bendara menatapmu lama, lalu menunduk sedikit — tanda terima kasih yang tidak boleh dilihat siapa pun.",
        "Malam itu, Kanjeng Kyai Joko Piturun kembali ke petinya tanpa upacara, tanpa kabar, tanpa nama. Hanya tiga orang yang tahu: Sultan, pewarisnya, dan seorang juru kunci muda.",
        "Kau menyimpan rahasia itu seperti lampu minyak — pelan-pelan, sampai sumbunya habis. Kraton aman, dan tidak ada yang berterima kasih kepadamu secara terbuka.",
        "Tetapi setiap malam, bila angin dari utara bertiup, kamu terbangun dan menghitung napas orang-orang yang tidur di dalam benteng."
      ]
    },

    e_gunung: {
      chapter: "Akhir",
      title: "Keris di Kaki Merapi",
      ending: { kind: "campuran" },
      endingHint: "Sampai ke peti di lereng Merapi, lalu biarkan keris itu tinggal di sana.",
      text: [
        "Kamu turun dari gunung tanpa keris. Kyai Pametri tetap di lereng, membakar dupa melati setiap malam, menjaga sesuatu yang tidak lagi milik siapa pun.",
        "Di kraton, kau melaporkan bahwa keris itu hilang di tangan orang tak dikenal. Sultan memerintahkan pencarian besar. Pencarian itu tidak pernah menemukan apa pun.",
        "Tahun berganti. Putra mahkota naik takhta tanpa keris pusaka, dan rakyat tetap setia karena ia memerintah dengan adil. Kisah keris itu menjadi cerita yang diceritakan orang sambil menunjuk gunung.",
        "Kau tidak pernah tahu apakah keputusanmu benar. Kau hanya tahu keris itu masih ada, di tempat yang tidak bisa dijangkau tangan manusia yang serakah."
      ]
    },

    e_bad: {
      chapter: "Akhir",
      title: "Nama yang Dihapus",
      ending: { kind: "buruk" },
      endingHint: "Di paseban, kamu bisa memilih menanggung kesalahan itu sendiri.",
      text: [
        "“Akulah yang lalai,” katamu. Ruangan menjadi sunyi, lalu Sultan berdiri dan meninggalkan paseban tanpa sepatah kata.",
        "Mereka tidak menghukummu dengan pedang. Mereka mengirimmu ke Ambon, ke pos dagang kecil di tepi laut, untuk mencatat beras dan cengkeh sampai kau tua.",
        "Keris itu tidak pernah ditemukan. Kanjeng Patih Wiragati menjadi orang paling berkuasa di Karta, dan namanya dicatat dalam babad sebagai orang yang setia.",
        "Namamu tidak dicatat sama sekali — kecuali di satu halaman buku catatan bangsal, dengan tinta yang sudah pudar."
      ]
    },

    e_palsu: {
      chapter: "Akhir",
      title: "Pusaka Palsu",
      ending: { kind: "campuran" },
      endingHint: "Di lereng Merapi ada keris lain di rak altar. Bawa keris itu, bukan yang asli.",
      text: [
        "Keris itu diterima Sultan dengan dua tangan, lalu disandang putra mahkota di depan rakyat. Tak seorang pun memeriksa kain putihnya lebih dekat.",
        "Kau menerima gelar dan tugas menjaga bangsal pusaka. Setiap malam kau menghitung langkah di lorong, takut ada yang membuka peti jati dan mencium bau cendana yang salah.",
        "Kanjeng Patih Wiragati tidak pernah menyebut keris itu lagi. Ia hanya tersenyum setiap kali berpapasan denganmu, seperti orang yang menyimpan rahasia yang sama.",
        "Di lereng Merapi, Kyai Pametri tetap membakar dupa melati. Keris yang asli menunggu di bawah altar batu, dan kau tidak pernah tahu sampai kapan sandiwara ini bisa bertahan."
      ]
    },

    e_juru: {
      chapter: "Akhir",
      title: "Sumpah Juru Kunci",
      ending: { kind: "baik" },
      endingHint: "Bongkar Kanjeng Patih dengan surat, lalu minta ia diadili dan kamu kembali ke bangsal.",
      text: [
        "Sultan mendengar permintaanmu. Ia lama menatapmu, lalu berkata dengan suara pelan bahwa gelar bisa diberikan kapan saja, tetapi orang yang mau menjaga bangsal tanpa gelar tidak mudah dicari.",
        "Kanjeng Patih Wiragati diadili di pendopo tertutup, tanpa sorak rakyat. Surat-surat Kompeni dibuka satu per satu. Keris itu ditemukan di gudang pantai tiga hari kemudian dan dibawa pulang tanpa iring-iringan.",
        "Pada malam yang sepi, kamu berdiri lagi di depan peti kayu jati. Ki Darma sudah bisa duduk, dan ia memberimu kunci cadangan tanpa berkata banyak.",
        "Kamu memutar kunci itu, menyalakan lampu minyak, lalu menulis di buku catatan: malam ini tidak ada yang hilang. Tidak ada yang bersorak. Kamu tidur tenang untuk pertama kali sejak hujan turun."
      ]
    },

    e_duta: {
      chapter: "Akhir",
      title: "Duta Semarang",
      ending: { kind: "campuran" },
      endingHint: "Bawa keris asli dan surat Kompeni ke paseban. Tamu Semarang menunggu di ujung ruangan.",
      text: [
        "Kamu tidak menyebut siapa yang menyerahkan keris. Kamu hanya berkata bahwa pusaka itu kini di tangan Kompeni, dan bahwa kraton akan mendapat perlindungan sebagai gantinya. Sultan mendengarkan tanpa mengubah wajah.",
        "Tiga hari kemudian sebuah perahu berlayar dari pantai utara membawa barang yang dibungkus kain putih. Upacara penyerahan pusaka kepada putra mahkota ditunda tanpa penjelasan.",
        "Kau pindah ke rumah batu di dekat alun-alun. Ada lumbung penuh beras, dua kuda, dan seorang juru masak. Orang-orang menunduk saat berpapasan, tetapi tidak ada yang berani menyapa lebih dulu.",
        "Di buku catatan bangsal, namamu ditulis dengan tinta merah: Ki Anom, yang menyerahkan Kanjeng Kyai Joko Piturun kepada orang asing. Kau kaya, dan kau tahu apa arti kata pengkhianat."
      ]
    },

    e_kudeta: {
      chapter: "Akhir",
      title: "Kudeta Paseban",
      ending: { kind: "buruk" },
      endingHint: "Tuduh Kanjeng Patih tanpa bukti saat Wibawa-mu masih rendah, paling tinggi 1.",
      text: [
        "Malam itu pintu-pintu paseban ditutup dari dalam. Kanjeng Patih Wiragati tidak perlu membantah tuduhanmu; ia hanya perlu membiarkan orang melihat bahwa Sultan tidak lagi bisa menenangkan ruangannya sendiri.",
        "Tiga hari kemudian Patih memerintah Karta sebagai wali putra mahkota. Bendara dikirim ke tanah timur dengan alasan kesehatan. Keris itu tetap hilang, dan tidak ada lagi yang berani menanyakannya.",
        "Kau diberi jabatan kecil di bangsal pusaka, dengan gaji yang cukup dan nama yang tidak dipercaya siapa pun. Orang-orang menyebutmu sebagai juru kunci yang membuka pintu bagi Patih.",
        "Di buku catatan bangsal, satu baris ditambahkan dengan tinta baru: malam kudeta dimulai dari tuduhan tanpa bukti. Kau menutup buku itu, dan tidak pernah membukanya lagi."
      ]
    },

    /* ---------------- CERITA SELA ---------------- */

    sela_masjid: {
      chapter: "Sela · Serambi Masjid Agung",
      title: "Bisik-Bisik di Serambi",
      text: [
        "Langkahmu membawamu ke serambi Masjid Agung Karta yang beratap tumpang. Bau tikar mendong yang basah oleh embun subuh bercampur dengan asap kemenyan dari pedupaan di sudut ruang. Beberapa ulama dan abdi dalem sepuh duduk bersila dalam lingkaran kecil, suara mereka merendah setiap kali angin malam menggoyangkan pelita minyak.",
        "Seorang kyai tua berjubah putih menoleh ketika kau mendekat. Ia mengenalimu sebagai juru kunci muda dari Bangsal Pusaka. Tanpa perlu kau ceritakan, ia berbisik bahwa sejak dua pekan terakhir banyak perahu dagang dari Semarang dan Jepara berlabuh diam-diam di muara Sungai Opak, membawa barang berharga yang tidak dicatat oleh syahbandar.",
        "Di serambi yang tenang itu, kau menyadari bahwa kehilangan Kanjeng Kyai Joko Piturun bukan sekadar pencurian biasa, melainkan bagian dari perebutan pengaruh di dalam tembok Karta sendiri. Namun fajar hampir menyingsing, dan setiap keputusan di luar bangsal akan menentukan nasibmu sebelum matahari naik."
      ],
      choices: [
        {
          label: "Tinggalkan urusan politik kraton dan mengabdi sebagai penjaga masjid",
          to: "e_ulama"
        },
        {
          label: "Catat semua kesaksian malam ini ke dalam lontar rahasia",
          to: "e_babad"
        },
        {
          label: "Kembali ke halaman bangsal dengan pikiran lebih jernih",
          to: "m4",
          wibawa: 1
        }
      ]
    },

    sela_pasar: {
      chapter: "Sela · Pasar Karta",
      title: "Kabar dari Kotagede",
      text: [
        "Pasar Karta mulai hidup sebelum matahari terbit. Obor-obor damar menerangi lapak para pedagang beras dari Pajang, penjual kain batik dari Kotagede, serta kuli panggul yang baru tiba dari pelabuhan utara. Di tengah hiruk-pikuk tawar-menawar, telingamu menangkap percakapan tentang seorang empu keris tua yang masih menyalakan api prapennya sepanjang malam.",
        "Seorang pedagang tembakau yang sering mengirim barang ke kraton berbisik bahwa Empu Supa di pinggir selatan pasar pernah diminta memeriksa bilah keris berpamor langka—pamor yang hanya dimiliki pusaka utama Mataram. Namun sang empu menolak membicarakan siapa yang membawanya, hanya berpesan agar orang-orang kraton lebih berhati-hati.",
        "Kau berdiri di persimpangan jalan tanah yang becek oleh hujan semalam. Kau bisa langsung menemui sang empu untuk memastikan ciri-ciri bilah Kanjeng Kyai Joko Piturun, atau kembali ke halaman bangsal sebelum namamu dicari oleh para penjaga."
      ],
      choices: [
        {
          label: "Datangi prapen Empu Supa di pinggir selatan pasar",
          to: "sela_empu"
        },
        {
          label: "Kembali ke halaman bangsal",
          to: "m4"
        }
      ]
    },

    sela_empu: {
      chapter: "Sela · Prapen Empu",
      title: "Api di Prapen Empu Supa",
      text: [
        "Bara arang kayu jati masih menyala merah di tungku prapen ketika kau tiba. Empu Supa, dengan rambut memutih dan tangan penuh bekas luka bakar, sedang mengasah sebilah tombak kecil. Begitu melihat seragam abdi dalem yang kau kenakan, ia meletakkan batu asahnya dan mempersilakanmu duduk di bangku kayu rendah.",
        "Dengan suara pelan, sang empu menjelaskan bahwa Kanjeng Kyai Joko Piturun memiliki luk sembilan dengan pamor beras wutah yang tidak bisa ditiru oleh pandai besi biasa. Ia mengaku sempat melihat kain pembungkus beludru biru yang sama dibawa oleh seorang kurir berkuda menuju arah sungai, bukan ke lereng gunung.",
        "Sang empu menawarkan bantuan: ia mengenal jalur-jalur kecil di tepi Sungai Opak yang biasa dipakai para penyelundup menuju pantai utara. Namun mengikuti jalur itu berarti kau meninggalkan paseban dan menyerahkan nasibmu pada jalan di luar perintah resmi kraton."
      ],
      choices: [
        {
          label: "Ikuti petunjuk Empu Supa menyusuri jalur penyelundup ke Jepara",
          to: "e_empu"
        },
        {
          label: "Simpan keterangan empu dan tuliskan sebagai catatan rahasia",
          to: "e_babad"
        },
        {
          label: "Berterima kasih dan kembali ke halaman bangsal",
          to: "m4",
          wibawa: 1
        }
      ]
    },

    sela_benteng: {
      chapter: "Sela · Gerbang Selatan",
      title: "Derap Kuda di Gerbang Selatan",
      text: [
        "Di dekat kandang kuda Gerbang Selatan, belasan prajurit berkuda Mataram sedang memeriksa pelana dan tombak panjang mereka. Cahaya obor memantul di baju zirah kulit kerbau yang mereka kenakan. Seorang perwira muda berdiri di dekat gerbang kayu jati, membaca gulungan perintah yang baru saja diberi cap lilin merah.",
        "Dari percakapan singkat para prajurit, kau mendengar bahwa mereka diperintahkan mengawal sebuah peti tertutup menuju tepi Sungai Opak sebelum fajar benar-benar terang. Tidak ada yang berani bertanya apa isi peti itu, tetapi ukuran dan penjagaannya membuat dadamu berdegup kencang.",
        "Jika kau bertindak sekarang, kau bisa mencoba mengambil alih komando dengan wibawa yang kau kumpulkan, atau menyelinap keluar gerbang mengikuti rombongan kurir menuju arah Kotagede sebelum semuanya terlambat."
      ],
      choices: [
        {
          label: "Kumpulkan prajurit setia untuk menyergap perahu di Sungai Opak",
          to: "e_opak",
          minWibawa: 2
        },
        {
          label: "Menyelinap keluar gerbang dan melarikan diri ke arah Kotagede",
          to: "e_kurir"
        },
        {
          label: "Kembali ke halaman bangsal",
          to: "m4"
        }
      ]
    },

    /* ---------------- 5 AKHIRAN BARU ---------------- */

    e_ulama: {
      chapter: "Akhir",
      title: "Penjaga Serambi Masjid",
      ending: { kind: "baik" },
      endingHint: "Singgah ke serambi Masjid Agung Karta dan pilih jalan pengabdian.",
      text: [
        "Kau meletakkan kunci cadangan Bangsal Pusaka di atas tikar, tepat di hadapan kyai tua yang menatapmu dengan tenang. Malam ini kau memilih keluar dari pusaran intrik kekuasaan yang tidak pernah memberi kepastian, dan menyerahkan sisa pencarian kepada mereka yang lebih berkuasa di paseban.",
        "Berita tentang hilangnya Kanjeng Kyai Joko Piturun memang mengguncang Karta selama beberapa pekan, tetapi serambi masjid tetap menjadi tempat yang teduh bagi rakyat kecil. Kau belajar menyalakan pelita sebelum subuh, merawat kitab-kitab tua, dan mendengar keluh kesah para petani yang datang dari luar benteng.",
        "Bertahun-tahun kemudian, ketika pusat kerajaan mulai bersiap dipindahkan ke Plered, orang-orang masih mengenalimu sebagai penjaga serambi yang jujur. Pusaka sejati bagimu bukan lagi sebilah keris di dalam peti jati, melainkan ketenangan hati yang tidak bisa dibeli dengan gelar bangsawan."
      ]
    },

    e_empu: {
      chapter: "Akhir",
      title: "Sumpah di Prapen Empu",
      ending: { kind: "baik" },
      endingHint: "Temui Empu Supa di Pasar Karta dan ikuti jalur penyelundup ke pesisir.",
      text: [
        "Bersama dua murid Empu Supa, kau menyusuri jalan setapak di tepi Sungai Opak hingga mencapai muara sebelum matahari terbenam. Di balik rimbunnya pohon bakau, sebuah perahu dagang kecil bersiap berlayar menuju Jepara dengan peti kayu bersegel kraton di bagian haluan.",
        "Dengan bantuan para nelayan yang masih setia pada Mataram, peti itu berhasil direbut tanpa pertumpahan darah besar. Ketika kain beludru biru dibuka di bawah cahaya obor, pamor beras wutah Kanjeng Kyai Joko Piturun berkilau utuh, belum tersentuh tangan asing.",
        "Keris itu dikembalikan ke Karta melalui jalur rahasia yang hanya diketahui Empu Supa dan para penjaga tua. Namamu tidak pernah diumumkan di paseban agung, tetapi setiap kali prapen dinyalakan di selatan pasar, kisah tentang juru kunci muda yang menyelamatkan pusaka di muara tetap diceritakan dari mulut ke mulut."
      ]
    },

    e_opak: {
      chapter: "Akhir",
      title: "Sergapan di Sungai Opak",
      ending: { kind: "baik" },
      endingHint: "Datangi Gerbang Selatan dengan Wibawa minimal 2 dan pimpin sergapan.",
      text: [
        "Dengan suara tegas dan wibawa yang telah kau bangun sejak malam tadi, kau memerintahkan lima prajurit berkuda untuk memotong jalan menuju dermaga kecil di Sungai Opak. Para prajurit yang mengenal ketegasanmu tidak ragu mengikuti perintah, meninggalkan perwira pengawal yang kebingungan di gerbang.",
        "Saat fajar menyingsing di atas permukaan air yang kecokelatan, sergapan berlangsung cepat. Peti berisi Kanjeng Kyai Joko Piturun berhasil diamankan sebelum sempat dipindahkan ke perahu layar menuju pantai utara. Para pengawal yang terlibat langsung menyerah tanpa perlawanan berarti.",
        "Pagi itu kau kembali ke Karta bersama iring-iringan prajurit berkuda. Sultan menerima pusaka itu di pendopo utama, dan sejak hari itu para penjaga gerbang selalu membungkuk hormat setiap kali kau melintas menuju Bangsal Pusaka."
      ]
    },

    e_kurir: {
      chapter: "Akhir",
      title: "Pelarian ke Kotagede",
      ending: { kind: "buruk" },
      endingHint: "Dari Gerbang Selatan, pilih menyelinap keluar menuju Kotagede.",
      text: [
        "Rasa takut mengalahkan kewajibanmu sebagai juru kunci. Di balik bayang-bayang gerobak logistik, kau menyelinap keluar dari Gerbang Selatan dan berjalan cepat ke arah utara menuju Kotagede, meninggalkan Bangsal Pusaka yang masih menyisakan misteri.",
        "Di kota lama itu, kau menyewa bilik kecil di dekat pasar dan bekerja sebagai buruh angkut agar tidak menarik perhatian prajurit Mataram. Namun setiap kali mendengar derap kaki kuda di jalan batu, jantungmu berdetak keras, membayangkan namamu sudah ditulis sebagai abdi dalem yang melarikan diri.",
        "Kabar dari Karta datang sepotong-sepotong: keris pusaka tidak pernah kembali tepat waktu, dan beberapa penjaga bangsal dijatuhi hukuman berat. Kau selamat dari hukuman, tetapi selamanya hidup sebagai orang asing di tanah kelahiranmu sendiri."
      ]
    },

    e_babad: {
      chapter: "Akhir",
      title: "Babad yang Tidak Tertulis",
      ending: { kind: "campuran" },
      endingHint: "Kumpulkan kesaksian di Masjid Agung atau Prapen Empu, lalu tuliskan dalam lontar rahasia.",
      text: [
        "Kau menyadari bahwa kebenaran di dalam tembok kraton sering kali lebih rapuh daripada sebilah keris. Alih-alih mempertaruhkan nyawa di paseban, kau menghabiskan sisa malam dengan menyalin seluruh kesaksian, nama-nama yang terlibat, dan jalur perdagangan rahasia ke atas lembaran lontar.",
        "Lontar itu kau gulung rapat, kau bungkus dengan kain mori, lalu kau simpan di balik celah batu bata sebuah sumur tua di pinggiran Karta. Setelah memastikan tidak ada yang melihatmu, kau meninggalkan ibu kota sebelum bedug subuh berakhir.",
        "Sejarah resmi Mataram mungkin hanya mencatat pergantian kekuasaan dan kepindahan kraton ke Plered tanpa pernah menyebut namamu. Namun di balik dinding batu itu, kebenaran tentang malam hilangnya Kanjeng Kyai Joko Piturun tetap menunggu untuk ditemukan oleh generasi berikutnya."
      ]
    }
  }
};
