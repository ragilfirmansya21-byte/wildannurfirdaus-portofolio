const photoboothExperience = {
  title: 'Sixandcobox.studio',
  subtitle: 'Freelance Photobooth Operator & Crowd Director',
  period: 'Apr to Sep 2026',
  icon: 'camera',
  image: 'assets/images/sixandcobox-photobooth.jpg',
  imageAlt: 'Printed wedding photobooth strips held up in front of the event backdrop',
  imagePosition: 'center 72%',
  format: 'tall',
};

const dinkesCover = {
  image: 'assets/images/dinkes-tangerang.jpg',
  imageAlt: 'Group photo around a dining table during the Dinas Kesehatan Kota Tangerang internship',
  imagePosition: 'center 60%',
  format: 'tall',
};

const petogoganActivityPhoto = {
  image: 'assets/images/petogogan-penyuluhan-nyamuk.jpg',
  imageAlt: 'A student in a green UHAMKA blazer speaking into a microphone at a community event in Petogogan',
  imagePosition: 'center 67%',
  format: 'tall',
};

const portfolio = {
  profile: {
    name: 'Willdan Nurfirdaus',
    brand: ['Public Health', 'Portfolio'],
    profession: 'Public Health Graduate',
    specialization: 'Health Administration and Policy (AKK)',
    description: 'I’m a Public Health graduate from UHAMKA with a concentration in Health Administration and Policy (AKK). I supported health programs and took part in community education and environmental health activities during my internships at Dinas Kesehatan Kota Tangerang and Puskesmas Kecamatan Petogogan.',
    about: [
      'I’m looking for entry-level roles in public health, occupational health and safety (K3), health administration, or healthcare services.',
    ],
    email: 'willdan.nurfirdaus18@gmail.com',
    phone: '+62 856-9542-2831',
    linkedin: 'https://www.linkedin.com/in/willdan-nurfirdaus-66a73428a',
    location: 'Jakarta, Indonesia',
    image: 'assets/images/profil-portfolio.jpg',
    imageAlt: 'Formal portrait in a green UHAMKA blazer',
  },
  site: { url: '', description: 'Public Health graduate from UHAMKA with internship experience in health administration and community health, plus quantitative research.' },
  cv: { file: '' },
  services: [
    {
      title: 'Occupational Health & Safety',
      icon: 'shield',
      description: 'Workplace safety, risk prevention, and worker health.',
    },
    {
      title: 'Health Administration',
      icon: 'clipboard',
      description: 'Health program documentation, data management, and reporting.',
    },
    {
      title: 'Community Health',
      icon: 'heartPulse',
      description: 'Health education, environmental health, and community outreach.',
    },
    {
      title: 'Research & Data',
      icon: 'microscope',
      description: 'Research methods, data collection, and quantitative analysis.',
    },
  ],
  education: [
    {
      title: 'Universitas Muhammadiyah Prof. Dr. Hamka (UHAMKA)',
      subtitle: 'Bachelor of Public Health',
      period: '2022 to 2026',
      icon: 'education',
      description: 'Concentration: Health Administration and Policy (AKK)',
    },
  ],
  work: [photoboothExperience],
  internships: [
    {
      title: 'Dinas Kesehatan Kota Tangerang',
      subtitle: 'Health Administration Intern',
      period: 'Sep to Oct 2025',
      icon: 'clipboard',
      ...dinkesCover,
    },
    {
      title: 'Puskesmas Kecamatan Petogogan',
      subtitle: 'Public Health Intern',
      period: 'Feb to Apr 2025',
      icon: 'healthCross',
      ...petogoganActivityPhoto,
    },
  ],
  organizations: [
    {
      title: 'Ikatan Senat Mahasiswa Kesehatan Masyarakat Indonesia (ISMKMI) Jakarta Raya',
      subtitle: 'Staf Pengembangan Sumber Daya Manusia (PSDM)',
      period: '2022 to 2024',
      icon: 'users',
      language: 'id',
      image: 'assets/images/ismkmi-jakarta-raya.jpg',
      imageAlt: 'Foto bersama anggota ISMKMI Jakarta Raya di luar ruangan',
    },
    {
      title: 'Pertukaran Mahasiswa Merdeka Batch 4, Universitas Sriwijaya',
      subtitle: 'Symphony Sriwijaya Team Leader (5 months)',
      period: 'Jan to Jun 2024',
      icon: 'compass',
      image: 'assets/images/symphony-sriwijaya.jpg',
      imageAlt: 'Symphony Sriwijaya team group photo during the PMM Batch 4 student exchange',
    },
    {
      title: 'Unit Kegiatan Mahasiswa Futsal UHAMKA',
      period: '2023 to 2026',
      icon: 'ball',
      image: 'assets/images/futsal-uhamka.jpg',
      imageAlt: 'UHAMKA futsal team group photo on a futsal court',
      imagePosition: 'center 70%',
    },
  ],
  projects: [
    {
      title: 'Dinas Kesehatan Kota Tangerang',
      type: 'Health Administration & Program Support',
      category: 'Health Administration',
      icon: 'clipboard',
      summary: 'During my internship at Dinas Kesehatan Kota Tangerang, I supported health program documentation, data management, and reporting.',
      ...dinkesCover,
    },
    {
      title: 'Puskesmas Kecamatan Petogogan',
      type: 'Community Health & Health Promotion',
      category: 'Community Health',
      icon: 'heartPulse',
      theme: 'sky',
      summary: 'During my internship in Petogogan, I helped with hypertension prevention outreach, mosquito larvae inspections, and hygiene checks at a drinking water refill depot.',
      image: '', // Hypertension prevention banner
      imageAlt: 'Hypertension prevention banner in Petogogan',
      detailSections: [
        {
          title: 'Health Promotion',
          icon: 'heartPulse',
          description: 'I joined the Petogogan ward head for a community session on preventing hypertension and building healthy habits.',
          language: 'en',
        },
        {
          title: 'Mosquito Larvae Inspection',
          icon: 'search',
          description: 'I helped inspect residents’ homes for mosquito larvae as part of local efforts to prevent mosquito-borne diseases.',
          language: 'en',
        },
        {
          title: 'Drinking Water Depot Inspection',
          icon: 'droplet',
          description: 'I joined a hygiene and sanitation inspection at a drinking water refill depot in Petogogan and observed where conditions needed improvement to meet health requirements.',
          language: 'en',
        },
      ],
      gallery: [
        {
          image: 'assets/images/petogogan-inspeksi-depot.jpg',
          imageAlt: 'Three people at the entrance to a drinking water refill depot in Petogogan',
          caption: 'Hygiene and sanitation inspection at a drinking water refill depot in Petogogan',
        },
        {
          ...petogoganActivityPhoto,
          fallbackCover: true,
          caption: 'Speaking at a mosquito prevention and control event in Petogogan',
        },
      ],
    },
    {
      title: 'Merdeka Belajar Kampus Merdeka Batch 4',
      type: 'Student Exchange & Leadership',
      category: 'Student Exchange',
      icon: 'education',
      theme: 'sky',
      summary: 'I led the Symphony Sriwijaya team for five months during Pertukaran Mahasiswa Merdeka (PMM) Batch 4 at Universitas Sriwijaya.',
      image: 'assets/images/mbkm-sriwijaya.jpg',
      imageAlt: 'Student in a green UHAMKA blazer beside the Universitas Sriwijaya emblem',
      imagePosition: 'center 63%',
      format: 'tall',
    },
    {
      title: 'Public Health Research',
      type: 'Quantitative Research & Data Analysis',
      category: 'Research',
      icon: 'microscope',
      theme: 'sand',
      summary: 'For my undergraduate thesis, I examined how workload and stress levels relate to burnout among ICU nurses at RSIJ Cempaka Putih.',
      tags: ['Research Methodology', 'Questionnaire', 'Data Collection', 'SPSS', 'Quantitative Analysis'],
      image: 'assets/images/public-health-research.jpg',
      imageAlt: 'Group photo in front of a public health thesis presentation slide',
      imagePosition: 'center 60%',
      format: 'tall',
    },
    {
      ...photoboothExperience,
      type: photoboothExperience.subtitle,
      category: 'Event Operations',
      imagePosition: 'center 67%',
      detailSections: [
        {
          title: 'Guest Direction',
          description: 'I guided guests through poses and helped them feel comfortable in front of the camera.',
        },
        {
          title: 'Camera & On-site Printing',
          description: 'I operated the camera and handled on-site photo printing so guests could collect their photos during the event.',
        },
        {
          title: 'Mobile Event Setups',
          description: 'I set up mobile photobooths at events in Jakarta, Tangerang, and Bekasi.',
        },
      ],
    },
  ],
  contact: {
    intro: 'I’m open to entry-level roles, internships, and collaborations in public health and related fields.',
  },
};
