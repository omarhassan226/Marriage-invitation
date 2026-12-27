/**
 * ============================================================================
 *  ملف الإعدادات المركزي لدعوة زفاف عمر ودنيا
 *  عدّل البيانات هنا فقط لتحديث الدعوة بالكامل بسهولة!
 * ============================================================================
 */

window.WEDDING_CONFIG = {
  // 1. بيانات العروسين
  couple: {
    groomName: "عمر",
    brideName: "دنيا",
    monogramArabic: "ع & د",
    monogramLatin: "O & D",
    bismillah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    quranVerse: "﴿ وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ﴾",
    quranSurah: "سورة الروم — آية ٢١",
    invitationSubtitle: "يتشرف آل العريس وآل العروس بدعوتكم لحضور حفل زفاف نجليهما",
    closingDua: "بارك الله لنا وبارك علينا وجمع بيننا في خير",
    heroQuote: "بكل الحب والسعادة، ننتظركم لتشاركونا أجمل ليالي العمر وتكتمل فرحتنا بوجودكم الغالي."
  },

  // 2. تاريخ وموعد الزفاف (الأربعاء ٣١ مارس ٢٠٢٧)
  event: {
    isoDate: "2027-03-31T19:00:00+02:00",
    isoEndDate: "2027-04-01T00:30:00+02:00",
    displayDay: "الأربعاء",
    displayDate: "٣١ مارس ٢٠٢٧",
    displayHijri: "٢٣ شوال ١٤٤٨ هـ",
    displayTime: "السابعة مساءً (٧:٠٠ م)",
    calendarTitle: "حفل زفاف عمر ودنيا — قاعة La Jole بورسعيد",
    calendarDescription: "يسعدنا حضوركم ومشاركتكم فرحتنا في حفل زفاف عمر ودنيا بقاعة La Jole في بورسعيد."
  },

  // 3. بيانات القاعة والموقع الجغرافي
  venue: {
    name: "قاعة La Jole",
    city: "بورسعيد، مصر",
    address: "شارع ٢٣ يوليو (أمام القوات المسلحة)، بورسعيد",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=La+Jolie+Hall+23+July+Street+Port+Said+Egypt",
    googleMapsEmbedUrl: "https://www.google.com/maps?q=La+Jolie+Hall+Port+Said+Egypt&output=embed"
  },

  // 4. رقم الواتساب
  whatsapp: {
    phone: "201000000000",
    enabled: true
  },

  // 5. إعدادات الموسيقى الهادئة
  // إذا أضفت ملف MP3 خاص بك داخل assets/audio/ باسم wedding-music.mp3
  // غيّر السطر التالي إلى: customAudioPath: "assets/audio/wedding-music.mp3",
  music: {
    customAudioPath: "",
    trackTitle: "لحن الفرح — موسيقى هادئة",
    volume: 0.45,
    autoPlayOnOpen: true
  },

  // 6. صورة الغلاف الرئيسية للعروسين
  heroImage: {
    src: "assets/images/couple-hero.svg",
    alt: "صورة العروسين عمر ودنيا"
  },

  // 7. حكايتنا (محطات قصة الحب)
  story: [
    {
      date: "ربيع ٢٠٢٤",
      title: "اللقاء الأول",
      text: "صدفة جميلة جمعت بين قلبين، وبدأت معها أجمل حكاية كتبها الله بلطفه وكرمه.",
      icon: "auto_awesome"
    },
    {
      date: "شتاء ٢٠٢٥",
      title: "قراءة الفاتحة",
      text: "وسط دفء العائلتين ودعوات الأحبة، خُطت أولى الخطوات المباركة نحو بيت يجمعه المودة والسكينة.",
      icon: "favorite"
    },
    {
      date: "صيف ٢٠٢٦",
      title: "الخطوبة السعيدة",
      text: "لحظة لبس الدبل والوعد الصادق بأن نكون معاً سنداً وفرحاً مدى الحياة.",
      icon: "diamond"
    },
    {
      date: "٣١ مارس ٢٠٢٧",
      title: "حفل الزفاف",
      text: "ننتظركم بكل شوق ومحبة في قاعة La Jole ببورسعيد لنحتفل معاً ببداية أجمل فصل في حياتنا.",
      icon: "celebration"
    }
  ],

  // 8. برنامج ليلة الزفاف (أيقونات Google Material Symbols منتقاة بعناية)
  schedule: [
    {
      title: "استقبال الضيوف",
      icon: "diversity_1"
    },
    {
      title: "عقد القران المبارك",
      icon: "history_edu"
    },
    {
      title: "الزفة",
      icon: "music_note"
    },
    {
      title: "العشاء",
      icon: "restaurant"
    },
    {
      title: "التورتة والصور التذكارية",
      icon: "cake"
    }
  ],

  // 9. ألبوم صور العروسين
  gallery: [
    {
      src: "assets/images/couple-hero.svg",
      caption: "تحت قوس الورد... تبدأ حكايتنا للأبد",
      subtitle: "جلسة التصوير"
    },
    {
      src: "assets/images/gallery-rings.svg",
      caption: "وعدٌ من ذهب وقلبٌ لا يتغير",
      subtitle: "دبل الخطوبة والزفاف"
    },
    {
      src: "assets/images/gallery-walk.svg",
      caption: "يداً بيد نحو غدٍ يملؤه النور والسكينة",
      subtitle: "لحظات الغروب"
    },
    {
      src: "assets/images/gallery-hall.svg",
      caption: "قاعة La Jole تنتظر خطواتكم لتزداد بهاءً وفرحاً",
      subtitle: "قاعة La Jole — بورسعيد"
    }
  ],

  // 10. تهاني افتراضية تُستخدم فقط في حالة فتح الملف بدون سيرفر
  initialWishes: [
    {
      id: "w-1",
      name: "أحمد ومحمود — أصدقاء العريس",
      message: "ألف مبروك يا أجمل عروسين! بارك الله لكما وبارك عليكما وجمع بينكما في خير، في انتظار ليلة لا تُنسى.",
      date: "منذ يومين",
      likes: 12
    },
    {
      id: "w-2",
      name: "سارة — صديقة العروس",
      message: "فرحتي بيكم لا توصف يا دنيا وعمر، ربنا يملأ بيتكم سعادة وهنا ويبعد عنكم كل شر، متحمسة جداً للفرح!",
      date: "منذ يوم",
      likes: 9
    }
  ]
};
