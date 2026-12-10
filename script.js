/**
 * SEBASTIAN ABE SANTOSO — PORTFOLIO & DOSSIER SCRIPTS
 * Features:
 * 1. Embedded Base Data + Dynamic JSON Sync (Works 100% offline & on GitHub Pages)
 * 2. Category Filtering (Technical vs. Creative)
 * 3. Paginated Project Showcase (5 per page with 'Load More (+5)' expansion)
 * 4. Museum Gallery Drag-to-Scroll & Horizontal Navigation
 * 5. Entire-card clickable interaction for projects
 * 6. Live camera telemetry & timecode clock
 * 7. Smooth scroll & active navigation spy
 */

(function () {
  'use strict';

  /* ==========================================================================
     PAGINATION & STATE
     ========================================================================== */
  const PAGE_SIZE = 5;
  let visibleLimit = PAGE_SIZE;
  let activeCategory = 'all';
  let allProjectsList = [];

  /* ==========================================================================
     DEFAULT / BASE DATA (Guarantees 100% functionality offline & on file://)
     ========================================================================== */
  const DEFAULT_PROFILE_DATA = {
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
        "group": "Coursework and training"
      },
      {
        "type": "CISCO",
        "year": "",
        "title": "Data Analytics Essentials",
        "image": "",
        "description": "Completed coursework in data analytics.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DICODING",
        "year": "",
        "title": "Pengembangan Generative AI berbasis LLM",
        "image": "",
        "description": "Passed · Mahir · 90 hours. LLM architecture, RAG, fine-tuning, alignment, deployment.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DICODING",
        "year": "",
        "title": "Membangun Sistem Machine Learning",
        "image": "",
        "description": "Passed · Mahir · 90 hours. Production ML and MLflow-based MLOps.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DICODING",
        "year": "",
        "title": "Belajar Dasar Manajemen Proyek",
        "image": "",
        "description": "Passed · Dasar · 11 hours. Project lifecycle and methods.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DICODING",
        "year": "",
        "title": "Belajar Machine Learning untuk Pemula",
        "image": "",
        "description": "Passed · Pemula · 90 hours. Supervised and unsupervised learning, model performance.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DICODING",
        "year": "",
        "title": "Prompt Engineering untuk Software Developer",
        "image": "",
        "description": "Passed · Dasar · 16 hours. Prompt patterns in software development.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DICODING",
        "year": "",
        "title": "Belajar Dasar Google Cloud",
        "image": "",
        "description": "Passed · Dasar · 12 hours. Cloud concepts and Google Cloud services.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DICODING",
        "year": "",
        "title": "Belajar Dasar Data Science",
        "image": "",
        "description": "Passed · Dasar · 11 hours. Data science fundamentals and portfolio development.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DICODING",
        "year": "",
        "title": "Belajar Dasar AI",
        "image": "",
        "description": "Passed · Dasar · 10 hours. AI, machine learning, and deep learning fundamentals.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DICODING",
        "year": "",
        "title": "Belajar Dasar UX Design",
        "image": "",
        "description": "Passed · Dasar · 36 hours. UX and design thinking.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DICODING",
        "year": "",
        "title": "AI Praktis untuk Produktivitas",
        "image": "",
        "description": "Passed · Dasar · 20 hours. AI tools, prompting, and responsible use.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "7–15 August 2025",
        "title": "Fundamental Junior Web Developer",
        "image": "",
        "description": "Passed by grade.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "",
        "title": "Konsep Pemrograman",
        "image": "",
        "description": "Passed by attendance.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "10–19 June 2025",
        "title": "AI Advanced: AI Track",
        "image": "",
        "description": "Passed by grade.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "2–6 June 2025",
        "title": "AI Intermediate: AI Track",
        "image": "",
        "description": "Passed by grade.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "23–29 May 2025",
        "title": "AI Beginner",
        "image": "",
        "description": "Passed by grade.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "",
        "title": "Pengenalan Data Science dan Pemanfaatannya di Berbagai Sektor",
        "image": "",
        "description": "Passed by attendance.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "",
        "title": "Menerapkan rekayasa prompt dengan Azure OpenAI Service",
        "image": "",
        "description": "Passed by attendance.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "",
        "title": "Menskalakan AI di Organisasi Anda",
        "image": "",
        "description": "Passed by attendance.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "",
        "title": "Wawasan Karir dalam Bidang Data Analytics",
        "image": "",
        "description": "Passed by attendance.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "",
        "title": "Dasar-dasar Keamanan AI",
        "image": "",
        "description": "Passed by attendance.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "",
        "title": "Pengenalan Kolaborasi Menggunakan Tools Gratis Penyimpanan berbasis Cloud",
        "image": "",
        "description": "Passed by attendance.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "28 April–6 May 2025",
        "title": "Alibaba Cloud Model Studio and Qwen",
        "image": "",
        "description": "Passed by grade.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "",
        "title": "Introduction To Cloud Computing",
        "image": "",
        "description": "Passed by attendance.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
      },
      {
        "type": "DIGITAL TALENT SCHOLARSHIP",
        "year": "",
        "title": "Memahami Aspek Pengembangan Produk AI",
        "image": "",
        "description": "Passed by attendance.",
        "link": "",
        "linkText": "",
        "group": "Coursework and training"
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
  };

  const DEFAULT_PROJECTS_DATA = [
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
      "id": "09",
      "category": "technical",
      "stamp": "COURSEWORK",
      "year": "2025",
      "typePill": "PHP · WEB",
      "title": "TASKTRACKER",
      "description": "Task and productivity management web application featuring full relational database operations and tracking workflows. Built for UAS Pemrograman Web II.",
      "image": "",
      "tags": [
        {
          "name": "PHP",
          "isAward": false
        },
        {
          "name": "MYSQL",
          "isAward": false
        },
        {
          "name": "WEB",
          "isAward": false
        },
        {
          "name": "UNIVERSITY",
          "isAward": false
        }
      ],
      "link": "https://github.com/Arz-zrs/TaskTracker-App-WebII-Project",
      "linkDomain": "github.com/Arz-zrs"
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
      "id": "15",
      "category": "technical",
      "stamp": "COURSEWORK",
      "year": "2026",
      "typePill": "PYTHON · DATA ENGINEERING",
      "title": "WASAKA INTERACTIVE DATA WAREHOUSE",
      "description": "Built a DuckDB warehouse and Streamlit dashboard for a fictional creative studio. It models revenue with synthetic transactions and historical exchange rates.",
      "image": "",
      "tags": [
        {
          "name": "DUCKDB",
          "isAward": false
        },
        {
          "name": "STREAMLIT",
          "isAward": false
        },
        {
          "name": "BUSINESS INTELLIGENCE",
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
    },
    {
      "id": "17",
      "category": "technical",
      "stamp": "COURSEWORK",
      "year": "2026",
      "typePill": "DATA VISUALIZATION",
      "title": "DATA VISUALIZATION UAS",
      "description": "Created an interactive dashboard and an A3 poster for a data visualization course project.",
      "image": "",
      "tags": [
        {
          "name": "DASHBOARD",
          "isAward": false
        },
        {
          "name": "POSTER",
          "isAward": false
        },
        {
          "name": "COURSEWORK",
          "isAward": false
        }
      ],
      "link": "",
      "linkDomain": ""
    }
  ];

  const DEFAULT_GALLERY_DATA = [
    {
      id: "01",
      title: "Lavender Portrait",
      medium: "",
      badge: "PIXEL ART",
      image: "assets/gallery/pixel-portrait.png",
      link: ""
    },
    {
      id: "02",
      title: "Low-Poly Character",
      medium: "",
      badge: "3D MODEL",
      image: "assets/gallery/lowpoly-model.png",
      link: ""
    },
    {
      id: "03",
      title: "Treasure Chest",
      medium: "",
      badge: "VECTOR",
      image: "assets/gallery/vector-chest.png",
      link: ""
    },
    {
      id: "04",
      title: "Reze",
      medium: "",
      badge: "2D ILLUST",
      image: "assets/gallery/illust-character.png",
      link: ""
    }
  ];

  /* ==========================================================================
     INITIALIZATION
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', function () {
    allProjectsList = DEFAULT_PROJECTS_DATA;

    // 1. Instantly render base data (zero delay / works on file://)
    renderProfile(DEFAULT_PROFILE_DATA);
    renderProjectsView();
    renderGallery(DEFAULT_GALLERY_DATA);
    initCategoryFilter();
    initLoadMore();

    // 2. Attempt dynamic fetch sync (for GitHub Pages / live web servers)
    syncProfileData();
    syncProjectsData();
    syncGalleryData();

    // 3. Telemetry & Navigation
    initLiveTimecode();
    initNavSpy();
  });

  /* --------------------------------------------------------------------------
     1. PROFILE RENDERER & SYNC
     -------------------------------------------------------------------------- */
  function renderProfile(data) {
    if (!data) return;

    // Avatar & Status
    const avatarImg = document.getElementById('dossier-avatar');
    if (avatarImg && data.avatar) avatarImg.src = data.avatar;

    const statusText = document.getElementById('dossier-status-text');
    if (statusText && data.statusText) statusText.textContent = data.statusText;

    // Name, Role & Quote
    const dossierName = document.getElementById('dossier-name');
    if (dossierName && data.name) {
      if (data.nameItalic) {
        const parts = data.name.split(data.nameItalic);
        if (parts.length === 2) {
          dossierName.innerHTML = `${escapeHtml(parts[0])}<span class="serif-italic">${escapeHtml(data.nameItalic)}</span>${escapeHtml(parts[1])}`;
        } else {
          dossierName.textContent = data.name;
        }
      } else {
        dossierName.textContent = data.name;
      }
    }

    const roleLead = document.getElementById('dossier-role-lead');
    if (roleLead && data.roleLead) roleLead.textContent = data.roleLead;

    const quote = document.getElementById('dossier-quote');
    if (quote && data.quote) quote.textContent = `"${data.quote}"`;

    // Stats Table
    if (data.stats) {
      const statNim = document.getElementById('stat-nim');
      if (statNim && data.stats.nim) statNim.textContent = data.stats.nim;

      const statDiscipline = document.getElementById('stat-discipline');
      if (statDiscipline && data.stats.discipline) statDiscipline.textContent = data.stats.discipline;

      const statLocation = document.getElementById('stat-location');
      if (statLocation && data.stats.location) statLocation.textContent = data.stats.location;

      const statClass = document.getElementById('stat-class');
      if (statClass && data.stats.class) statClass.textContent = data.stats.class;
    }

    // Credentials Card
    const credsContainer = document.getElementById('credentials-container');
    if (credsContainer && Array.isArray(data.credentials)) {
      const renderCard = c => `
        <div class="credential-card">
          <div class="cred-banner">
            ${c.image ? `
              <img 
                src="${escapeHtml(c.image)}" 
                alt=""
                class="cred-badge-img"
                draggable="false"
              />
            ` : `
              <div class="cred-badge-placeholder">◈</div>
            `}
            <div class="cred-header-meta">
              <span class="cred-type">${escapeHtml(c.type || 'CERTIFICATION')}</span>
              <span class="cred-year">${escapeHtml(c.year || '')}</span>
            </div>
          </div>

          <h3 class="cred-title">${escapeHtml(c.title || '')}</h3>
          <p class="cred-desc">${escapeHtml(c.description || '')}</p>

          ${c.link ? `
            <a 
              href="${escapeHtml(c.link)}" 
              target="_blank" 
              rel="noopener noreferrer" 
              class="cred-verify-link"
            >
              <span>${escapeHtml(c.linkText || 'Lihat & Verifikasi Kredensial')}</span>
              <span class="btn-arrow">&rarr;</span>
            </a>
          ` : ''}
          ${c.evidence ? `
            <a href="${escapeHtml(c.evidence)}" target="_blank" rel="noopener noreferrer" class="cred-verify-link">
              <span>View certificate image</span><span class="btn-arrow">&rarr;</span>
            </a>
          ` : ''}
        </div>
      `;
      const primaryCards = [];
      const groups = new Map();
      for (const credential of data.credentials) {
        const card = renderCard(credential);
        if (!credential.group) {
          primaryCards.push(card);
          continue;
        }
        if (!groups.has(credential.group)) groups.set(credential.group, []);
        groups.get(credential.group).push(card);
      }

      credsContainer.innerHTML = primaryCards.join('') + [...groups].map(([label, cards]) => `
        <details class="credential-group">
          <summary>${escapeHtml(label)} (${cards.length})</summary>
          <div class="credential-group-list">${cards.join('')}</div>
        </details>
      `).join('');
    }

    // Skills Matrix
    if (data.skills) {
      const techContainer = document.getElementById('skills-technical');
      if (techContainer && Array.isArray(data.skills.technical)) {
        techContainer.innerHTML = data.skills.technical.map(s => `
          <span class="matrix-pill">${escapeHtml(s)}</span>
        `).join('');
      }

      const creativeContainer = document.getElementById('skills-creative');
      if (creativeContainer && Array.isArray(data.skills.creative)) {
        creativeContainer.innerHTML = data.skills.creative.map(s => `
          <span class="matrix-pill">${escapeHtml(s)}</span>
        `).join('');
      }

      const offMenuContainer = document.getElementById('skills-offmenu');
      if (offMenuContainer && Array.isArray(data.skills.offMenu)) {
        offMenuContainer.innerHTML = data.skills.offMenu.map(s => `
          <span class="matrix-pill highlight">${escapeHtml(s)}</span>
        `).join('');
      }
    }

    // Terminal Note
    if (data.terminalNote) {
      const noteId = document.getElementById('terminal-note-id');
      if (noteId && data.terminalNote.id) noteId.textContent = data.terminalNote.id;

      const noteText = document.getElementById('terminal-note-text');
      if (noteText && data.terminalNote.text) noteText.textContent = `"${data.terminalNote.text}"`;

      const noteLoc = document.getElementById('terminal-note-location');
      if (noteLoc && data.terminalNote.location) noteLoc.textContent = data.terminalNote.location;

      const noteTz = document.getElementById('terminal-note-tz');
      if (noteTz && data.terminalNote.timezone) noteTz.textContent = data.terminalNote.timezone;
    }
  }

  function syncProfileData() {
    fetch('data/profile.json')
      .then(response => {
        if (!response.ok) return null;
        return response.json();
      })
      .then(data => {
        if (data) renderProfile(data);
      })
      .catch(() => {
        // Fallback already rendered
      });
  }

  /* --------------------------------------------------------------------------
     2. PROJECTS RENDERER WITH PAGINATION & SYNC
     -------------------------------------------------------------------------- */
  function renderProjectsView() {
    const projectsStack = document.getElementById('projects-stack');
    const loadMoreContainer = document.getElementById('load-more-container');
    const loadMoreBtn = document.getElementById('load-more-btn');
    const loadMoreCount = document.getElementById('load-more-count');
    if (!projectsStack || !Array.isArray(allProjectsList)) return;

    // 1. Update Category Filter Badges
    const allCount = allProjectsList.length;
    const techCount = allProjectsList.filter(p => p.category === 'technical').length;
    const creativeCount = allProjectsList.filter(p => p.category === 'creative').length;

    const countAllElem = document.getElementById('count-all');
    if (countAllElem) countAllElem.textContent = String(allCount).padStart(2, '0');

    const countTechElem = document.getElementById('count-technical');
    if (countTechElem) countTechElem.textContent = String(techCount).padStart(2, '0');

    const countCreativeElem = document.getElementById('count-creative');
    if (countCreativeElem) countCreativeElem.textContent = String(creativeCount).padStart(2, '0');

    // 2. Filter projects by active category
    const filteredProjects = activeCategory === 'all'
      ? allProjectsList
      : allProjectsList.filter(p => p.category === activeCategory);

    const totalFiltered = filteredProjects.length;
    const visibleProjects = filteredProjects.slice(0, visibleLimit);

    // 3. Render visible cards
    projectsStack.innerHTML = visibleProjects.map(p => {
      const hasImage = Boolean(p.image && p.image.trim() !== '');
      return `
      <article class="project-entry-card ${hasImage ? 'has-image' : 'no-image'}" data-category="${escapeHtml(p.category || 'creative')}">
        ${hasImage ? `
          <div class="card-image-wrap">
            <img 
              src="${escapeHtml(p.image)}" 
              alt="${escapeHtml(p.title || 'Project')} Cover Screenshot" 
              class="card-img"
              loading="lazy"
              draggable="false"
            />
            ${p.stamp ? `<div class="card-category-stamp">${escapeHtml(p.stamp)}</div>` : ''}
          </div>
        ` : ''}

        <div class="card-detail-wrap">
          <div class="card-meta-line">
            <span class="entry-index">${escapeHtml(p.id || '01')}</span>
            <span class="entry-year">${escapeHtml(p.year || '')}</span>
            ${!hasImage && p.stamp ? `<span class="entry-type-pill" style="color: var(--gold-accent); border-color: rgba(196, 153, 49, 0.35); font-weight: 600;">${escapeHtml(p.stamp)}</span>` : ''}
            ${p.typePill ? `<span class="entry-type-pill">${escapeHtml(p.typePill)}</span>` : ''}
          </div>

          <h3 class="entry-title">${escapeHtml(p.title || '')}</h3>
          <p class="entry-desc">${escapeHtml(p.description || '')}</p>

          ${Array.isArray(p.tags) && p.tags.length > 0 ? `
            <div class="entry-tags-row">
              ${p.tags.map(t => {
                const name = typeof t === 'string' ? t : t.name;
                const isAward = typeof t === 'object' && t.isAward;
                return `<span class="tech-pill ${isAward ? 'award-pill' : ''}">${escapeHtml(name)}</span>`;
              }).join('')}
            </div>
          ` : ''}

          <div class="entry-action-row">
            ${p.link ? `
              <a 
                href="${escapeHtml(p.link)}" 
                target="_blank" 
                rel="noopener noreferrer" 
                class="project-direct-btn"
                aria-label="Lihat Project ${escapeHtml(p.title || '')}"
              >
                <span>Lihat Project</span>
                <span class="btn-arrow">&rarr;</span>
              </a>
              ${p.linkDomain ? `<span class="external-domain">${escapeHtml(p.linkDomain)}</span>` : ''}
            ` : `
              <span class="project-direct-btn" style="opacity:0.4; cursor:default; pointer-events:none;">
                <span>Link Coming Soon</span>
              </span>
            `}
          </div>
        </div>
      </article>
    `;
    }).join('');

    // 4. Update Load More Button & Counts
    if (loadMoreContainer && loadMoreBtn) {
      if (visibleLimit < totalFiltered) {
        loadMoreContainer.style.display = 'flex';
        const remaining = totalFiltered - visibleLimit;
        const nextBatch = Math.min(PAGE_SIZE, remaining);
        const textSpan = loadMoreBtn.querySelector('.load-more-text');
        if (textSpan) textSpan.textContent = `LOAD MORE RECORDS (+${nextBatch})`;
        if (loadMoreCount) loadMoreCount.textContent = `(${visibleLimit} of ${totalFiltered})`;
      } else {
        loadMoreContainer.style.display = 'none';
      }
    }

    initCardClicks();
  }

  function syncProjectsData() {
    fetch('data/projects.json')
      .then(response => {
        if (!response.ok) return null;
        return response.json();
      })
      .then(projects => {
        if (Array.isArray(projects) && projects.length > 0) {
          allProjectsList = projects;
          renderProjectsView();
        }
      })
      .catch(() => {
        // Fallback already rendered
      });
  }

  /* --------------------------------------------------------------------------
     3. LOAD MORE & CATEGORY FILTER
     -------------------------------------------------------------------------- */
  function initLoadMore() {
    const loadMoreBtn = document.getElementById('load-more-btn');
    if (!loadMoreBtn) return;

    loadMoreBtn.addEventListener('click', function () {
      const prevLimit = visibleLimit;
      visibleLimit += PAGE_SIZE;
      renderProjectsView();

      // Smoothly scroll to the first newly revealed project card
      setTimeout(() => {
        const renderedCards = document.querySelectorAll('#projects-stack .project-entry-card');
        if (renderedCards && renderedCards[prevLimit]) {
          const targetCard = renderedCards[prevLimit];
          const offset = 90; // Comfortable margin below top navigation bar
          const cardPos = targetCard.getBoundingClientRect().top + window.pageYOffset - offset;
          
          window.scrollTo({
            top: cardPos,
            behavior: 'smooth'
          });

          // Apply entrance pulse animation to the newly loaded batch
          for (let i = prevLimit; i < renderedCards.length; i++) {
            renderedCards[i].style.animation = 'card-reveal-pulse 0.6s ease forwards';
          }
        }
      }, 40);
    });
  }

  function initCategoryFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    if (!filterButtons.length) return;

    filterButtons.forEach(button => {
      button.addEventListener('click', function () {
        const filterValue = this.getAttribute('data-filter');

        filterButtons.forEach(btn => {
          btn.classList.remove('active');
          btn.setAttribute('aria-selected', 'false');
        });
        this.classList.add('active');
        this.setAttribute('aria-selected', 'true');

        activeCategory = filterValue;
        visibleLimit = PAGE_SIZE; // Reset to 5 on category change
        renderProjectsView();
      });
    });
  }

  /* --------------------------------------------------------------------------
     4. GALLERY RENDERER & SYNC
     -------------------------------------------------------------------------- */
  function renderGallery(items) {
    const galleryTrack = document.getElementById('gallery-track');
    const scrollHint = document.getElementById('gallery-scroll-hint');
    if (!galleryTrack) return;

    if (!Array.isArray(items) || items.length === 0) {
      renderEmptyGallery();
      return;
    }

    galleryTrack.innerHTML = items.map(item => `
      <a 
        href="${item.link || '#'}" 
        target="${item.link && item.link !== '#' ? '_blank' : '_self'}" 
        rel="noopener noreferrer" 
        class="art-museum-frame"
        title="${escapeHtml(item.title || 'Artwork')}"
        draggable="false"
      >
        <div class="art-museum-image" style="background-image: url('${escapeHtml(item.image)}');">
          ${item.badge ? `<div class="art-frame-badge">${escapeHtml(item.badge)}</div>` : ''}
        </div>
        <div class="art-museum-caption">
          <h3>${escapeHtml(item.title || 'Untitled')}</h3>
          ${item.medium ? `<span>${escapeHtml(item.medium)}</span>` : ''}
          ${item.link && item.link !== '#' ? `<div class="art-view-pill">Lihat Karya ↗</div>` : ''}
        </div>
      </a>
    `).join('');

    if (scrollHint) {
      scrollHint.style.display = items.length > 2 ? 'flex' : 'none';
    }

    initGalleryDragScroll();
  }

  function renderEmptyGallery() {
    const galleryTrack = document.getElementById('gallery-track');
    const scrollHint = document.getElementById('gallery-scroll-hint');
    if (!galleryTrack) return;

    galleryTrack.innerHTML = `
      <div class="gallery-empty-state">
        <span class="empty-icon">✧</span>
        <p class="empty-title">NEW ARTIFACTS IN CURATION</p>
        <span class="empty-sub">Visual art entries will be unveiled in <code>data/gallery.json</code> soon.</span>
      </div>
    `;

    if (scrollHint) {
      scrollHint.style.display = 'none';
    }
  }

  function syncGalleryData() {
    fetch('data/gallery.json')
      .then(response => {
        if (!response.ok) return null;
        return response.json();
      })
      .then(artworks => {
        if (Array.isArray(artworks)) {
          renderGallery(artworks);
        }
      })
      .catch(() => {
        // Fallback already rendered
      });
  }

  /* --------------------------------------------------------------------------
     5. GALLERY DRAG-TO-SCROLL (MUSEUM TRACK)
     -------------------------------------------------------------------------- */
  function initGalleryDragScroll() {
    const slider = document.getElementById('gallery-track');
    if (!slider) return;

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let hasDragged = false;

    slider.addEventListener('dragstart', e => e.preventDefault());

    slider.addEventListener('mousedown', e => {
      isDown = true;
      hasDragged = false;
      slider.style.cursor = 'grabbing';
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
    });

    slider.addEventListener('mouseleave', () => {
      isDown = false;
      slider.style.cursor = 'grab';
    });

    slider.addEventListener('mouseup', () => {
      isDown = false;
      slider.style.cursor = 'grab';
    });

    slider.addEventListener('mousemove', e => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - slider.offsetLeft;
      const walk = (x - startX) * 1.8;
      
      if (Math.abs(x - startX) > 6) {
        hasDragged = true;
      }
      
      slider.scrollLeft = scrollLeft - walk;
    });

    const frames = slider.querySelectorAll('.art-museum-frame');
    frames.forEach(frame => {
      frame.addEventListener('click', e => {
        if (hasDragged) {
          e.preventDefault();
          e.stopPropagation();
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     6. PROJECT CARD WHOLE-AREA CLICKABLE
     -------------------------------------------------------------------------- */
  function initCardClicks() {
    const cards = document.querySelectorAll('.project-entry-card');

    cards.forEach(card => {
      const link = card.querySelector('.project-direct-btn');
      if (!link || !link.getAttribute('href') || link.getAttribute('href') === '#') return;

      card.style.cursor = 'pointer';

      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;

        const targetUrl = link.getAttribute('href');
        if (targetUrl) {
          window.open(targetUrl, '_blank', 'noopener,noreferrer');
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     7. LIVE TIMECODE (CAMERA / DOSSIER TELEMETRY)
     -------------------------------------------------------------------------- */
  function initLiveTimecode() {
    const timecodeElem = document.getElementById('live-timecode');
    if (!timecodeElem) return;

    function updateClock() {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      const ms = String(Math.floor(now.getMilliseconds() / 10)).padStart(2, '0');

      timecodeElem.textContent = `REC • ${hours}:${minutes}:${seconds}:${ms}`;
    }

    updateClock();
    setInterval(updateClock, 50);
  }

  /* --------------------------------------------------------------------------
     8. ACTIVE NAV LINK ON SCROLL (INTERSECTION SPY)
     -------------------------------------------------------------------------- */
  function initNavSpy() {
    const sections = document.querySelectorAll('main, section, footer');
    const navLinks = document.querySelectorAll('.nav-link');

    if (!sections.length || !navLinks.length) return;

    window.addEventListener('scroll', () => {
      let currentSectionId = '';
      const scrollPosition = window.scrollY + 200;

      sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');

        if (id && scrollPosition >= top && scrollPosition < top + height) {
          currentSectionId = id;
        }
      });

      navLinks.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        if (href === `#${currentSectionId}`) {
          link.classList.add('active');
        }
      });
    }, { passive: true });
  }

  /* --------------------------------------------------------------------------
     HELPER: HTML ESCAPER
     -------------------------------------------------------------------------- */
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

})();
