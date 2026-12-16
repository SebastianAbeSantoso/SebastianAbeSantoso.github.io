/**
 * Single-source portfolio data loader.
 * Embeds the current data/*.json snapshot for instant zero-flash / file:// rendering,
 * then asynchronously syncs live JSON files when served over HTTP / GitHub Pages.
 */

export const DEFAULT_PROFILE = {
  "name": "Sebastian Abe Santoso",
  "nameItalic": "Abe",
  "roleLead": "Student of Information Technology · Aspiring Game Developer · AI/ML Enthusiast",
  "quote": "Weaving technical code, game engine architecture, and creative visual spaces into immersive interactive realms.",
  "avatar": "assets/images/pasfoto.png",
  "statusText": "AVAILABLE FOR ROLES",
  "stats": {
    "nim": "2410817210002",
    "discipline": "Teknologi Informasi",
    "location": "Banjarmasin, ID",
    "class": "Learner"
  },
  "credentials": [
    {
      "type": "MICROSOFT CERTIFICATION",
      "year": "July 5, 2025 - July 6, 2027",
      "title": "Microsoft Certified: Azure AI Engineer Associate",
      "image": "assets/images/ai-engineer.png",
      "description": "Microsoft certification earned through the Digital Talent Scholarship elevAIte program.",
      "link": "https://learn.microsoft.com/api/credentials/share/en-us/SebastianAbe-4918/D030BFC60DF7D9AA?sharingId=2B964C5478947C59",
      "linkText": "Lihat & Verifikasi Kredensial"
    },
    {
      "type": "CERTIFICATE OF PARTICIPATION",
      "year": "2026",
      "title": "AMD Developer Hackathon: ACT III",
      "image": "assets/images/amd-act-iii-certificate.png",
      "description": "Starfield Labs issued this participation certificate on 9 December 2026 for the hackathon held on LabLab.ai, 12–18 October 2026.",
      "link": "https://starfieldlabs.ai/certificates/SL-ZM59-VR5J-WFYX",
      "linkText": "Verify with Starfield Labs",
      "evidence": "assets/images/amd-act-iii-certificate.png"
    },
    {
      "type": "CISCO NETWORKING ACADEMY DIGITAL BADGE",
      "year": "",
      "title": "Data Analytics Essentials",
      "image": "",
      "description": "Earned the Cisco Networking Academy credential in data analytics, covering data preparation, analysis, and visualization.",
      "link": "https://www.credly.com/org/cisco/badge/data-analytics-essentials",
      "linkText": "View badge criteria"
    },
    {
      "type": "NATIONAL COMPETITION",
      "year": "2026",
      "title": "PIDI 4.0 x DIGDAYA - National Top 480",
      "image": "",
      "description": "National digital transformation and industrial readiness initiative. Represented via the Daily Grind educational bakery simulation game.",
      "link": "",
      "linkText": ""
    },
    {
      "type": "NATIONAL COMPETITION",
      "year": "2025",
      "title": "GAMESEED 2025 · Top 10",
      "image": "",
      "description": "Top 10 in the Student Category for R*BERT, developed with Wasaka Games.",
      "link": "",
      "linkText": ""
    },
    {
      "type": "NATIONAL COMPETITION",
      "year": "2025",
      "title": "GIMERSIA Inspire 2025 · Top 40",
      "image": "",
      "description": "Top 40 with Wasaka Games for A Match Made in Dungeon.",
      "link": "",
      "linkText": ""
    },
    {
      "type": "COMPETITION PARTICIPATION",
      "year": "2026",
      "title": "COMPFEST AI Innovation Challenge 18",
      "image": "",
      "description": "Entered with Nyatet, an on-device model for extracting bookkeeping transactions.",
      "link": "",
      "linkText": "",
      "group": "Competitions and game jams"
    },
    {
      "type": "TEAM PARTICIPATION",
      "year": "2025",
      "title": "Bytesfest Website Design Competition",
      "image": "assets/images/bytesfest-2025-certificate.png",
      "description": "Participated with Wasaka WebDev in the FKIP Universitas Sebelas Maret website design competition.",
      "link": "assets/images/bytesfest-2025-certificate.png",
      "linkText": "View team certificate",
      "group": "Competitions and game jams"
    },
    {
      "type": "HACKATHON SUBMISSION",
      "year": "2026",
      "title": "Codex × TwitchCon Hackathon",
      "image": "",
      "description": "Submitted an entry through Devpost.",
      "link": "",
      "linkText": "",
      "group": "Competitions and game jams"
    },
    {
      "type": "HACKATHON PARTICIPATION",
      "year": "2026",
      "title": "Kiroween 2026",
      "image": "",
      "description": "Drafted an entry for the jam.",
      "link": "",
      "linkText": "",
      "group": "Competitions and game jams"
    },
    {
      "type": "GAME JAM PARTICIPATION",
      "year": "2026",
      "title": "Epic AI MegaJam 2026",
      "image": "",
      "description": "Participated in the game jam.",
      "link": "",
      "linkText": "",
      "group": "Competitions and game jams"
    },
    {
      "type": "GAME JAM PARTICIPATION",
      "year": "2026",
      "title": "GBJAM 2026",
      "image": "",
      "description": "Participated in the Game Boy–themed jam.",
      "link": "",
      "linkText": "",
      "group": "Competitions and game jams"
    },
    {
      "type": "CISCO NETWORKING ACADEMY",
      "year": "",
      "title": "Introduction to Cybersecurity",
      "image": "",
      "description": "Completed through CSP Academy.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DICODING",
      "year": "",
      "title": "Pengembangan Generative AI berbasis LLM",
      "image": "",
      "description": "Passed · Mahir · 90 hours. LLM architecture, RAG, fine-tuning, alignment, deployment.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DICODING",
      "year": "",
      "title": "Membangun Sistem Machine Learning",
      "image": "",
      "description": "Passed · Mahir · 90 hours. Production ML and MLflow-based MLOps.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DICODING",
      "year": "",
      "title": "Belajar Dasar Manajemen Proyek",
      "image": "",
      "description": "Passed · Dasar · 11 hours. Project lifecycle and methods.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DICODING",
      "year": "",
      "title": "Belajar Machine Learning untuk Pemula",
      "image": "",
      "description": "Passed · Pemula · 90 hours. Supervised and unsupervised learning, model performance.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DICODING",
      "year": "",
      "title": "Prompt Engineering untuk Software Developer",
      "image": "",
      "description": "Passed · Dasar · 16 hours. Prompt patterns in software development.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DICODING",
      "year": "",
      "title": "Belajar Dasar Google Cloud",
      "image": "",
      "description": "Passed · Dasar · 12 hours. Cloud concepts and Google Cloud services.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DICODING",
      "year": "",
      "title": "Belajar Dasar Data Science",
      "image": "",
      "description": "Passed · Dasar · 11 hours. Data science fundamentals and portfolio development.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DICODING",
      "year": "",
      "title": "Belajar Dasar AI",
      "image": "",
      "description": "Passed · Dasar · 10 hours. AI, machine learning, and deep learning fundamentals.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DICODING",
      "year": "",
      "title": "Belajar Dasar UX Design",
      "image": "",
      "description": "Passed · Dasar · 36 hours. UX and design thinking.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DICODING",
      "year": "",
      "title": "AI Praktis untuk Produktivitas",
      "image": "",
      "description": "Passed · Dasar · 20 hours. AI tools, prompting, and responsible use.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "7–15 August 2025",
      "title": "Fundamental Junior Web Developer",
      "image": "",
      "description": "Passed by grade.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "",
      "title": "Konsep Pemrograman",
      "image": "",
      "description": "Passed by attendance.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "10–19 June 2025",
      "title": "AI Advanced: AI Track",
      "image": "",
      "description": "Passed by grade.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "2–6 June 2025",
      "title": "AI Intermediate: AI Track",
      "image": "",
      "description": "Passed by grade.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "23–29 May 2025",
      "title": "AI Beginner",
      "image": "",
      "description": "Passed by grade.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "",
      "title": "Pengenalan Data Science dan Pemanfaatannya di Berbagai Sektor",
      "image": "",
      "description": "Passed by attendance.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "",
      "title": "Menerapkan rekayasa prompt dengan Azure OpenAI Service",
      "image": "",
      "description": "Passed by attendance.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "",
      "title": "Menskalakan AI di Organisasi Anda",
      "image": "",
      "description": "Passed by attendance.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "",
      "title": "Wawasan Karir dalam Bidang Data Analytics",
      "image": "",
      "description": "Passed by attendance.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "",
      "title": "Dasar-dasar Keamanan AI",
      "image": "",
      "description": "Passed by attendance.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "",
      "title": "Pengenalan Kolaborasi Menggunakan Tools Gratis Penyimpanan berbasis Cloud",
      "image": "",
      "description": "Passed by attendance.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "28 April–6 May 2025",
      "title": "Alibaba Cloud Model Studio and Qwen",
      "image": "",
      "description": "Passed by grade.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "",
      "title": "Introduction To Cloud Computing",
      "image": "",
      "description": "Passed by attendance.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "DIGITAL TALENT SCHOLARSHIP",
      "year": "",
      "title": "Memahami Aspek Pengembangan Produk AI",
      "image": "",
      "description": "Passed by attendance.",
      "link": "",
      "linkText": "",
      "group": "External training"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Beyond Music: The Psychology of Game Design",
      "image": "",
      "description": "Attended a session on the psychology of game design.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Latihan Keterampilan Manajemen Mahasiswa Tingkat Dasar (LKMM-TD)",
      "image": "",
      "description": "Completed leadership training at Fakultas Teknik ULM.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Becoming a Great Leader - Leadership Skills",
      "image": "",
      "description": "Took part in leadership training.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Leadership Essentials",
      "image": "",
      "description": "Took part in leadership training.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Greentopia Action “Keep It Clean, Keep It Green”",
      "image": "",
      "description": "Participated in a community cleanup.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Pemilihan Umum Mahasiswa ULM 2024",
      "image": "",
      "description": "Participated in the university student election.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Workshop Desain Grafis",
      "image": "",
      "description": "Participated in a digital graphic design workshop.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Transformasi Digital di Kota Banjarmasin: Langkah Menuju Smart City",
      "image": "",
      "description": "Attended a session on digital transformation in Banjarmasin.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "VEND IT Chess Competition",
      "image": "",
      "description": "Second place.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Workshop Desain Tata Letak Sirkuit Terpadu",
      "image": "",
      "description": "Participated in an integrated circuit layout workshop.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Workshop keagamaan Tilawah",
      "image": "",
      "description": "Participated in a Tilawah workshop.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Data science untuk keberlanjutan lingkungan",
      "image": "",
      "description": "Attended a lecture on data science for environmental sustainability.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Pengenalan Kehidupan Kampus bagi Mahasiswa Baru (PKKMB)",
      "image": "",
      "description": "Participated in university orientation.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    },
    {
      "type": "UNIVERSITY ACTIVITY",
      "year": "",
      "title": "Webinar Web Development",
      "image": "",
      "description": "Attended a web development webinar.",
      "link": "",
      "linkText": "",
      "group": "University activities"
    }
  ],
  "skills": {
    "technical": [
      "Kotlin",
      "Godot Engine",
      "PHP",
      "Git / GitHub",
      "Python",
      "Java",
      "NLP / AI Systems"
    ],
    "creative": [
      "Blender 3D",
      "Pixel Art",
      "2D Illustration",
      "Level Design",
      "UI / UX Design"
    ],
    "offMenu": [
      "Hackathons",
      "Game Jams",
      "Baking Tiramisu",
      "Reading Comics",
      "Continuous Learning"
    ]
  },
  "terminalNote": {
    "id": "LOG_NOTE #847",
    "text": "Ready to collaborate on innovative game projects, software engineering challenges, and interactive digital experiences.",
    "location": "BANJARMASIN, ID",
    "timezone": "UTC+8"
  }
}
;

export const DEFAULT_PROJECTS = [
  {
    "id": "01",
    "category": "creative",
    "stamp": "GAME JAM",
    "year": "2025",
    "typePill": "GODOT ENGINE · ROLE: ARTIST",
    "title": "A MATCH MADE IN DUNGEON",
    "description": "Cozy dungeon-crawler where matchmaking is the core mechanic. Designed all pixel art assets, character animations, UI interfaces, and dungeon environments as Lead Artist & UI/UX Designer.",
    "image": "assets/images/AMMID.png",
    "tags": [
      {
        "name": "TOP 40",
        "isAward": true
      },
      {
        "name": "GIMERSIA 2025",
        "isAward": true
      },
      {
        "name": "GODOT",
        "isAward": false
      },
      {
        "name": "PIXEL ART",
        "isAward": false
      },
      {
        "name": "GROUP PROJECT",
        "isAward": false
      }
    ],
    "link": "https://wasakagames.itch.io/a-match-made-in-dungeon",
    "linkDomain": "wasakagames.itch.io"
  },
  {
    "id": "02",
    "category": "creative",
    "stamp": "GAME JAM",
    "year": "2025",
    "typePill": "GODOT ENGINE",
    "title": "R*BERT",
    "description": "Experimental rhythm-infused narrative game with dynamic dialogue branches, music synchronization, custom state controllers, and reactive event triggers.",
    "image": "assets/images/Rbert.png",
    "tags": [
      {
        "name": "TOP 10 · STUDENT CATEGORY",
        "isAward": true
      },
      {
        "name": "GAMESEED 2025",
        "isAward": true
      },
      {
        "name": "GODOT",
        "isAward": false
      },
      {
        "name": "MUSIC",
        "isAward": false
      },
      {
        "name": "RHYTHM LOGIC",
        "isAward": false
      }
    ],
    "link": "https://wasakagames.itch.io/rhythm-qubert",
    "linkDomain": "wasakagames.itch.io"
  },
  {
    "id": "03",
    "category": "creative",
    "stamp": "GAME JAM",
    "year": "2026",
    "typePill": "GODOT ENGINE",
    "title": "PERSONAL SPACE",
    "description": "Isometric interactive room for GIMJAM ITB focusing on spatial composition, vector aesthetics, moody lighting, and contemplative ambience.",
    "image": "assets/images/personal-space.png",
    "tags": [
      {
        "name": "GODOT",
        "isAward": false
      },
      {
        "name": "VECTOR",
        "isAward": false
      },
      {
        "name": "ISOMETRIC",
        "isAward": false
      },
      {
        "name": "GAME JAM ITB",
        "isAward": false
      }
    ],
    "link": "https://itch.io/jam/gimjam-2026/rate/4238982",
    "linkDomain": "itch.io/jam/gimjam"
  },
  {
    "id": "04",
    "category": "creative",
    "stamp": "HACKATHON",
    "year": "2026",
    "typePill": "GODOT ENGINE · SOLO PROJECT",
    "title": "DAILY GRIND",
    "description": "Educational bakery simulation game teaching cash flow and debt management under high-interest loans (Pinjol). Features a 3-phase daily cycle, bread proofing mechanics, dynamic customer reviews, and a 4-tier loan refinancing system. Also represents PIDI 4.0 × DIGDAYA - National Top 480. (Password: daily bread)",
    "image": "",
    "tags": [
      {
        "name": "PIDI 4.0 TOP 480",
        "isAward": true
      },
      {
        "name": "GODOT",
        "isAward": false
      },
      {
        "name": "SOLO",
        "isAward": false
      },
      {
        "name": "SIMULATION",
        "isAward": false
      },
      {
        "name": "EDUGAME",
        "isAward": false
      }
    ],
    "link": "https://innovation.pidi.id/inovasi/daily-grind-game-edukasi-simulasi-wirausaha-bakery-untuk-literasi-finansial-umkm",
    "linkDomain": "innovation.pidi.id"
  },
  {
    "id": "05",
    "category": "technical",
    "stamp": "COMPETITION",
    "year": "2026",
    "typePill": "PYTHON · NLP · LEAD AI/ML ENGINEER",
    "title": "NYATET",
    "description": "Custom distilled span-tagging NLP model built to run locally on edge hardware, extracting structured transaction data from informal Indonesian text - no cloud LLM API costs required. Built for COMPFEST AIC 18 as Lead AI/ML Engineer & GitHub Manager.",
    "image": "",
    "tags": [
      {
        "name": "COMPFEST AIC 18",
        "isAward": false
      },
      {
        "name": "PYTHON",
        "isAward": false
      },
      {
        "name": "NLP",
        "isAward": false
      },
      {
        "name": "EDGE AI",
        "isAward": false
      },
      {
        "name": "GROUP PROJECT",
        "isAward": false
      }
    ],
    "link": "https://github.com/SebastianAbeSantoso/Nyatet",
    "linkDomain": "github.com/SebastianAbeSantoso"
  },
  {
    "id": "06",
    "category": "technical",
    "stamp": "SOLO PROJECT",
    "year": "2025",
    "typePill": "KOTLIN · ANDROID · SQLITE",
    "title": "LOLA",
    "description": "Offline-first Point-of-Sale (POS) Android application built for Indonesian F&B micro-businesses (UMKM). Uses the local SQLite device database as the single source of truth - fully functional without internet.",
    "image": "",
    "tags": [
      {
        "name": "KOTLIN",
        "isAward": false
      },
      {
        "name": "ANDROID",
        "isAward": false
      },
      {
        "name": "SQLITE",
        "isAward": false
      },
      {
        "name": "SOLO",
        "isAward": false
      },
      {
        "name": "UMKM TOOL",
        "isAward": false
      }
    ],
    "link": "https://github.com/SebastianAbeSantoso/Project-Lola",
    "linkDomain": "github.com/SebastianAbeSantoso"
  },
  {
    "id": "07",
    "category": "technical",
    "stamp": "MOBILE PROJECT",
    "year": "2025",
    "typePill": "KOTLIN · JETPACK COMPOSE",
    "title": "READ-EM",
    "description": "Modern declarative Android application designed to combat doomscrolling and revitalize daily reading habits among Indonesian youth, built with Jetpack Compose.",
    "image": "",
    "tags": [
      {
        "name": "KOTLIN",
        "isAward": false
      },
      {
        "name": "JETPACK COMPOSE",
        "isAward": false
      },
      {
        "name": "ANDROID",
        "isAward": false
      }
    ],
    "link": "https://github.com/SebastianAbeSantoso/Read-em",
    "linkDomain": "github.com/SebastianAbeSantoso"
  },
  {
    "id": "08",
    "category": "technical",
    "stamp": "SOLO PROJECT",
    "year": "2025",
    "typePill": "JAVA · JAVAFX · LLM INTEGRATION",
    "title": "ASTERIA",
    "description": "Modular JavaFX desktop terminal computing quantitative indicators locally from daily OHLC financial data, paired with a rule engine and LLM to generate plain-English market summaries.",
    "image": "",
    "tags": [
      {
        "name": "JAVA",
        "isAward": false
      },
      {
        "name": "JAVAFX",
        "isAward": false
      },
      {
        "name": "RULE ENGINE",
        "isAward": false
      },
      {
        "name": "LLM",
        "isAward": false
      },
      {
        "name": "SOLO",
        "isAward": false
      }
    ],
    "link": "https://github.com/SebastianAbeSantoso/Project-Asteria",
    "linkDomain": "github.com/SebastianAbeSantoso"
  },
  {
    "id": "10",
    "category": "technical",
    "stamp": "COMPETITION",
    "year": "2025",
    "typePill": "COMPETITIVE WEB DEV",
    "title": "BYTESFEST WEB DESIGN",
    "description": "Rapid frontend and responsive website design for the Bytesfest 2025 website design competition. Participated with Wasaka WebDev.",
    "image": "",
    "tags": [
      {
        "name": "WEB",
        "isAward": false
      },
      {
        "name": "UI/UX",
        "isAward": false
      },
      {
        "name": "RAPID PROTOTYPE",
        "isAward": false
      },
      {
        "name": "HACKATHON",
        "isAward": false
      }
    ],
    "link": "https://github.com/SebastianAbeSantoso/BytesFestWebDesign",
    "linkDomain": "github.com/SebastianAbeSantoso"
  },
  {
    "id": "11",
    "category": "creative",
    "stamp": "NATIONAL",
    "year": "2025",
    "typePill": "PIXEL ART · ADVOCACY",
    "title": "LIDM DIGITAL LITERACY POSTER",
    "description": "\"Jemari Lincah Menari, Literasi Mati Suri\" - Pixel art advocacy poster integrating national social media usage data (>21 hrs/week) to raise awareness about digital literacy and doomscrolling. National Group Competition (Puspresnas / Kemendikbudristek / ULM).",
    "image": "",
    "tags": [
      {
        "name": "NATIONAL",
        "isAward": true
      },
      {
        "name": "PIXEL ART",
        "isAward": false
      },
      {
        "name": "ADVOCACY",
        "isAward": false
      },
      {
        "name": "PUSPRESNAS",
        "isAward": false
      }
    ],
    "link": "https://www.instagram.com/p/Da9kAFGTsOO/",
    "linkDomain": "instagram.com/p/Da9kAFGTsOO"
  },
  {
    "id": "12",
    "category": "technical",
    "stamp": "NATIONAL",
    "year": "2024",
    "typePill": "RESEARCH · GROUP PROJECT",
    "title": "PKM 2024",
    "description": "Multidisciplinary group research initiatives under Program Kreativitas Mahasiswa (Kemendikbudristek), developing structured solutions for community and technology challenges.",
    "image": "",
    "tags": [
      {
        "name": "KEMENDIKBUDRISTEK",
        "isAward": true
      },
      {
        "name": "RESEARCH",
        "isAward": false
      },
      {
        "name": "INNOVATION",
        "isAward": false
      },
      {
        "name": "GROUP PROJECT",
        "isAward": false
      }
    ],
    "link": "",
    "linkDomain": ""
  },
  {
    "id": "13",
    "category": "technical",
    "stamp": "NATIONAL",
    "year": "2025",
    "typePill": "RESEARCH · GROUP PROJECT",
    "title": "PKM GFT 2025",
    "description": "Participated in the Gagasan Futuristik Tertulis track of Program Kreativitas Mahasiswa.",
    "image": "",
    "tags": [
      {
        "name": "KEMENDIKBUDRISTEK",
        "isAward": true
      },
      {
        "name": "RESEARCH",
        "isAward": false
      },
      {
        "name": "INNOVATION",
        "isAward": false
      },
      {
        "name": "GROUP PROJECT",
        "isAward": false
      }
    ],
    "link": "",
    "linkDomain": ""
  },
  {
    "id": "14",
    "category": "creative",
    "stamp": "GAME JAM",
    "year": "2026",
    "typePill": "UNREAL ENGINE · GAME PROTOTYPE",
    "title": "CANTING CLOTH",
    "description": "Batik tailoring workshop game made for GIMERSIA Inspire 2026. The prototype connects an inscription mechanic with garment making and expeditions.",
    "image": "",
    "tags": [
      {
        "name": "GIMERSIA INSPIRE 2026",
        "isAward": false
      },
      {
        "name": "BATIK",
        "isAward": false
      },
      {
        "name": "CHECKPOINT SUBMITTED",
        "isAward": false
      }
    ],
    "link": "",
    "linkDomain": ""
  },
  {
    "id": "16",
    "category": "technical",
    "stamp": "STUDENT PROGRAM",
    "year": "2026",
    "typePill": "PROGRAM KREATIVITAS MAHASISWA",
    "title": "PKM VGK 2026",
    "description": "Participated in the Video Gagasan Konstruktif track of Program Kreativitas Mahasiswa.",
    "image": "",
    "tags": [
      {
        "name": "PKM VGK",
        "isAward": false
      },
      {
        "name": "PARTICIPATION",
        "isAward": false
      }
    ],
    "link": "",
    "linkDomain": ""
  }
]
;

export const DEFAULT_GALLERY = [
  {
    "id": "01",
    "title": "Lavender Portrait",
    "medium": "",
    "badge": "PIXEL ART",
    "image": "assets/gallery/pixel-portrait.png",
    "link": ""
  },
  {
    "id": "02",
    "title": "Low-Poly Character",
    "medium": "",
    "badge": "3D MODEL",
    "image": "assets/gallery/lowpoly-model.png",
    "link": ""
  },
  {
    "id": "03",
    "title": "Treasure Chest",
    "medium": "",
    "badge": "VECTOR",
    "image": "assets/gallery/vector-chest.png",
    "link": ""
  },
  {
    "id": "04",
    "title": "Reze",
    "medium": "",
    "badge": "2D ILLUST",
    "image": "assets/gallery/illust-character.png",
    "link": ""
  }
]
;

export function getInitialPortfolioData() {
  return {
    profile: DEFAULT_PROFILE,
    projects: DEFAULT_PROJECTS,
    gallery: DEFAULT_GALLERY,
  };
}

export async function syncPortfolioData(onUpdate) {
  try {
    const [pRes, prRes, gRes] = await Promise.all([
      fetch('data/profile.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('data/projects.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('data/gallery.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]);
    if (pRes || prRes || gRes) {
      onUpdate({
        profile: pRes || DEFAULT_PROFILE,
        projects: Array.isArray(prRes) && prRes.length ? prRes : DEFAULT_PROJECTS,
        gallery: Array.isArray(gRes) ? gRes : DEFAULT_GALLERY,
      });
    }
  } catch {
    // Fallback already hydrated
  }
}