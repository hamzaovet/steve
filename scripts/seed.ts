import "dotenv/config";
import { PrismaClient } from "../lib/generated/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const rawUrl =
  process.env.DATABASE_URL ||
  "postgresql://neondb_owner:npg_eMqLOnf5UJH3@ep-sweet-cake-bh5mazdw-pooler.c-10.eu-central-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

const pool = new Pool({
  connectionString: rawUrl,
  ssl: { rejectUnauthorized: false },
});

const adapter = new PrismaPg(pool, { schema: "public" });
const prisma = new PrismaClient({ adapter });

async function seed() {
  console.log("✂️ Starting STEVE BARBER STUDIO (Hadayek El Kobba) Clean Production Seed...");

  // 1. Clean slate of any old data (if re-run)
  await prisma.ticket.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.chatMessage.deleteMany();
  await prisma.cashShift.deleteMany();
  await prisma.treasuryExpense.deleteMany();
  await prisma.specialistLedger.deleteMany();
  await prisma.attendanceRecord.deleteMany();
  await prisma.stockPurchase.deleteMany();
  await prisma.stockTransfer.deleteMany();
  await prisma.materialConsumptionLog.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.service.deleteMany();
  await prisma.product.deleteMany();
  await prisma.specialist.deleteMany();
  await prisma.securityCamera.deleteMany();
  await prisma.staffDossier.deleteMany();
  await prisma.user.deleteMany();
  await prisma.branch.deleteMany();

  // 2. System Settings
  await prisma.systemSettings.upsert({
    where: { id: "default-settings" },
    update: {
      salonNameAr: "صالون ستيف للرجال VIP - حدائق القبة",
      salonNameEn: "STEVE GENTLEMEN'S STUDIO",
      logoUrl: "/steve-logo.jpg",
      systemLocked: false,
      lockMessage: "النظام مغلق مؤقتاً لأعمال الصيانة والتحديث.",
      hadayekPhone: "01229922695",
      nasrCityPhone: "01229922695",
      hotline: "01229922695",
      whatsappNumber: "01229922695",
      facebookUrl: "https://share.google/CeYUvky5zfB5kXfpb",
      instagramUrl: "",
      defaultOpenHour: "01:00 PM",
      defaultCloseHour: "01:00 AM",
      weeklyDayOff: "MONDAY",
      isDayOffEnabled: true,
      dayOffMessage:
        "عفواً، صالون ستيف في عطلة أسبوعية يوم الإثنين — نستقبلكم من الثلاثاء إلى الأحد (1 ظهراً - 1 صباحاً) ✂️",
      receiptFooterNotes:
        "شكراً لزيارتكم صالون ستيف للرجال VIP • 2 شارع أحمد عيسى، دير الملاك، حدائق القبة ✂️",
    },
    create: {
      id: "default-settings",
      salonNameAr: "صالون ستيف للرجال VIP - حدائق القبة",
      salonNameEn: "STEVE GENTLEMEN'S STUDIO",
      logoUrl: "/steve-logo.jpg",
      systemLocked: false,
      lockMessage: "النظام مغلق مؤقتاً لأعمال الصيانة والتحديث.",
      hadayekPhone: "01229922695",
      nasrCityPhone: "01229922695",
      hotline: "01229922695",
      whatsappNumber: "01229922695",
      facebookUrl: "https://share.google/CeYUvky5zfB5kXfpb",
      instagramUrl: "",
      defaultOpenHour: "01:00 PM",
      defaultCloseHour: "01:00 AM",
      weeklyDayOff: "MONDAY",
      isDayOffEnabled: true,
      dayOffMessage:
        "عفواً، صالون ستيف في عطلة أسبوعية يوم الإثنين — نستقبلكم من الثلاثاء إلى الأحد (1 ظهراً - 1 صباحاً) ✂️",
      receiptFooterNotes:
        "شكراً لزيارتكم صالون ستيف للرجال VIP • 2 شارع أحمد عيسى، دير الملاك، حدائق القبة ✂️",
    },
  });
  console.log("✅ System Settings seeded for STEVE Hadayek El Kobba");

  // 3. Branch (Steve Barber Studio - Hadayek El Kobba)
  const steveBranch = await prisma.branch.create({
    data: {
      name: "صالون ستيف للرجال VIP (حدائق القبة)",
      code: "BR-STEVE-KOBBA",
      address: "2 شارع أحمد عيسى، منطقة دير الملاك، حدائق القبة، القاهرة",
      phone: "01229922695",
      whatsapp: "01229922695",
      googleMapsUrl: "https://share.google/CeYUvky5zfB5kXfpb",
      isActive: true,
    },
  });
  console.log("✅ Branch seeded:", steveBranch.name);

  // 4. Strict 4 Single-Word Staff Users (Maestro protected + Manager + Coordinator + Cashier)
  await prisma.user.createMany({
    data: [
      {
        name: "المايسترو (المالك الأساسي والمطور)",
        username: "maestro",
        passwordHash: "123456789",
        pin: "157230",
        phone: "01229922695",
        role: "owner",
        branchId: null,
        isActive: true,
      },
      {
        name: "مدير صالون ستيف",
        username: "manager",
        passwordHash: "Steve@8421",
        pin: "482910",
        phone: "01229922695",
        role: "general_manager",
        branchId: null,
        isActive: true,
      },
      {
        name: "منسق الحجوزات والاستقبال",
        username: "coordinator",
        passwordHash: "Steve@5190",
        pin: "739154",
        phone: "01229922695",
        role: "coordinator",
        branchId: steveBranch.id,
        isActive: true,
      },
      {
        name: "كاشير صالون ستيف",
        username: "cashier",
        passwordHash: "Steve@3642",
        pin: "615829",
        phone: "01229922695",
        role: "cashier",
        branchId: steveBranch.id,
        isActive: true,
      },
    ],
  });
  console.log("✅ 4 Single-word User accounts seeded (maestro, manager, coordinator, cashier)");

  // 5. Master Barber Chairs / Specialists (No extra login accounts needed)
  const specialists = [
    {
      name: "كابتن ستيف (كبير المصففين)",
      title: "المؤسس وخبير القص والتدريج العالمي",
      phone: "01229922695",
      chairNumber: 1,
      commissionRate: 30,
      rating: 5.0,
      photo: "/services/steve/حلاقة شعر.jpg",
    },
    {
      name: "كابتن يوسف ستيف",
      title: "أخصائي رسم وتحديد اللحية بالبخار والموس",
      phone: "01229922695",
      chairNumber: 2,
      commissionRate: 25,
      rating: 4.95,
      photo: "/services/steve/حلاقة دقن بالبخار.jpg",
    },
    {
      name: "كابتن عمر عادل",
      title: "خبير الهيدرافيشال والعناية بالبشرة والشعر",
      phone: "01229922695",
      chairNumber: 3,
      commissionRate: 25,
      rating: 4.92,
      photo: "/services/steve/تنظيف بشرة هيدرافيشال ملكي.jpg",
    },
    {
      name: "كابتن مازن شريف",
      title: "أخصائي البروتين العلاجي والحمام المغربي والسبا",
      phone: "01229922695",
      chairNumber: 4,
      commissionRate: 25,
      rating: 4.94,
      photo: "/services/steve/حمام رويال.jpg",
    },
  ];

  for (const s of specialists) {
    await prisma.specialist.create({
      data: {
        name: s.name,
        title: s.title,
        phone: s.phone,
        chairNumber: s.chairNumber,
        commissionRate: s.commissionRate,
        branchId: steveBranch.id,
        rating: s.rating,
        photo: s.photo,
        status: "AVAILABLE",
        statusReason: "جاهز ومتاح لاستقبال العملاء على الكرسي 🟢",
        isActive: true,
      },
    });
  }
  console.log("✅ 4 Master Barber Chairs seeded");

  // 6. Full Men's Services Catalog linked to real photos in /services/steve/
  const services = [
    // HAIR & SHAVING
    {
      nameAr: "حلاقة شعر كلاسيك وتدريج عصري (Classic & Fade)",
      nameEn: "Steve Signature Haircut",
      category: "HAIR",
      price: 180,
      durationMinutes: 30,
      description: "قص وتدريج احترافي على يد أمهر المصففين مع غسيل وتصفيف وسيشوار.",
      image: "/services/steve/حلاقة شعر.jpg",
      sortOrder: 1,
    },
    {
      nameAr: "تحديد وتشذيب الشعر (Hair Lineup)",
      nameEn: "Precision Hair Lineup",
      category: "HAIR",
      price: 100,
      durationMinutes: 15,
      description: "تحديد وضبط السوالف والرقبة وتنسيق أطراف الشعر بدقة عالية.",
      image: "/services/steve/تحديد شعر.jpg",
      sortOrder: 2,
    },
    {
      nameAr: "حلاقة شيفينج (Shaving)",
      nameEn: "Luxury Wet Shave",
      category: "HAIR",
      price: 150,
      durationMinutes: 20,
      description: "حلاقة ناعمة كاملة بالرغوة الدافئة والموس المعقم للاستخدام الواحد.",
      image: "/services/steve/حلاقة شيفينج.jpg",
      sortOrder: 3,
    },
    {
      nameAr: "حلاقة أطفال مريحة (Kids VIP Cut)",
      nameEn: "Kids Stylish Haircut",
      category: "KIDS",
      price: 120,
      durationMinutes: 25,
      description: "تجربة حلاقة ممتعة وهادئة للأبطال الصغار بعناية خاصة.",
      image: "/services/service-kids.jpg",
      sortOrder: 4,
    },
    // BEARD
    {
      nameAr: "حلاقة وتهذيب الذقن الاحترافي",
      nameEn: "Classic Beard Grooming",
      category: "BEARD",
      price: 100,
      durationMinutes: 20,
      description: "تهذيب وتنسيق الذقن وتنعيم الجلد مع كريمات الترطيب بعد الحلاقة.",
      image: "/services/steve/حلاقة ذقن.jpg",
      sortOrder: 5,
    },
    {
      nameAr: "تحديد ورسم الذقن بالخيط والموس",
      nameEn: "Razor & Thread Beard Trim",
      category: "BEARD",
      price: 100,
      durationMinutes: 15,
      description: "رسم هندسي دقيق لخطوط اللحية والخدين باستخدام الموس الإيطالي.",
      image: "/services/steve/تحديد دقن.jpg",
      sortOrder: 6,
    },
    {
      nameAr: "حلاقة ذقن بالبخار والفوطة الساخنة",
      nameEn: "Steam Hot Towel Beard Ritual",
      category: "BEARD",
      price: 150,
      durationMinutes: 25,
      description: "جلسة استرخاء بالبخار الدافئ لتفتيح المسام قبل الحلاقة وترطيب بالزيوت.",
      image: "/services/steve/حلاقة دقن بالبخار.jpg",
      sortOrder: 7,
    },
    // COLOR & KERATIN
    {
      nameAr: "صبغة ذقن طبيعية (أسود أو بني)",
      nameEn: "Natural Beard Color",
      category: "COLOR_KERATIN",
      price: 150,
      durationMinutes: 25,
      description: "صبغة أصلية خالية من الأمونيا لإخفاء الشيب ومنح الذقن كثافة طبيعية.",
      image: "/services/steve/صبغة دقن.jpg",
      sortOrder: 8,
    },
    {
      nameAr: "صبغة ذقن ألوان عصرية",
      nameEn: "Fashion Beard Color",
      category: "COLOR_KERATIN",
      price: 450,
      durationMinutes: 45,
      description: "تلوين وتفتيح احترافي للذقن بأحدث الدرجات العصرية.",
      image: "/services/steve/صبغة دقن الوان.jpg",
      sortOrder: 9,
    },
    {
      nameAr: "صبغة شعر وإخفاء الشيب (أسود / بني)",
      nameEn: "Hair Color & Gray Blending",
      category: "COLOR_KERATIN",
      price: 250,
      durationMinutes: 35,
      description: "صبغات أوروبية تدوم طويلاً بمظهر طبيعي متجانس بدون أثر مزيف.",
      image: "/services/steve/صبغة شعر.jpg",
      sortOrder: 10,
    },
    {
      nameAr: "صبغة شعر ألوان وسحب لون احترافي",
      nameEn: "Full Fashion Hair Dye & Lift",
      category: "COLOR_KERATIN",
      price: 650,
      durationMinutes: 60,
      description: "سحب لون آمن وتلوين بلاتيني أو رمادي أو ألوان جريئة مع حماية للشعر.",
      image: "/services/steve/صبغة شعر الوان.jpg",
      sortOrder: 11,
    },
    {
      nameAr: "فرد ومعالجة الشعر بالبروتين البرازيلي",
      nameEn: "Brazilian Protein Hair Smoothing",
      category: "COLOR_KERATIN",
      price: 1400,
      durationMinutes: 90,
      description: "فرد علاجي طبيعي آمن خالٍ من الفورمالين يعيد النعومة والانسيابية.",
      image: "/services/steve/بروتين وفرد.jpg",
      sortOrder: 12,
    },
    // SKIN CARE
    {
      nameAr: "تنظيف بشرة كلاسيك بالبخار",
      nameEn: "Classic Facial Cleanse",
      category: "SKIN_CARE",
      price: 250,
      durationMinutes: 30,
      description: "تنظيف وتقشير سطحي مع بخار لإزالة الشوائب وإشراقة فورية.",
      image: "/services/steve/تنظيف بشرة عادي.jpg",
      sortOrder: 13,
    },
    {
      nameAr: "تنظيف بشرة عميق + ماسك الفحم والكولاجين",
      nameEn: "Deep Charcoal Facial",
      category: "SKIN_CARE",
      price: 400,
      durationMinutes: 45,
      description: "تنظيف عميق للمسام وإزالة الرؤوس السوداء مع ترطيب وتغذية متكاملة.",
      image: "/services/steve/تنظيف بشرة عميق.jpg",
      sortOrder: 14,
    },
    {
      nameAr: "جلسة هيدرافيشال كلاسيك (HydraFacial)",
      nameEn: "HydraFacial Classic",
      category: "SKIN_CARE",
      price: 750,
      durationMinutes: 55,
      description: "تقشير مائي عميق وسحب الدهون بالأجهزة الحديثة مع سيروم فيتامينات.",
      image: "/services/steve/تنظيف بشرة هيدرافيشال.jpg",
      sortOrder: 15,
    },
    {
      nameAr: "جلسة هيدرافيشال VIP الملكية الكاملة",
      nameEn: "Royal VIP HydraFacial 11-Step",
      category: "SKIN_CARE",
      price: 1400,
      durationMinutes: 75,
      description: "بروتوكول متكامل 11 مرحلة لنضارة الوجه والهالات وتجديد خلايا البشرة.",
      image: "/services/steve/تنظيف بشرة هيدرافيشال ملكي.jpg",
      sortOrder: 16,
    },
    {
      nameAr: "تنظيف بشرة أكسجينيو (OxyGeneo)",
      nameEn: "OxyGeneo Oxygen Facial",
      category: "SKIN_CARE",
      price: 1100,
      durationMinutes: 60,
      description: "تنشيط الأكسجين الطبيعي وتفتيح البشرة وتوحيد اللون فورياً.",
      image: "/services/steve/تنظيف بشرة اكسجينو.jpg",
      sortOrder: 17,
    },
    // BODY CARE & WAXING
    {
      nameAr: "باديكير يدين رجالي أنيق",
      nameEn: "Gentlemen's Hand Manicure",
      category: "BODY_CARE",
      price: 220,
      durationMinutes: 30,
      description: "تهذيب وتلميع الأظافر وإزالة الجلد الميت مع مساج وتنعيم لليدين.",
      image: "/services/steve/باديكير ايد.jpg",
      sortOrder: 18,
    },
    {
      nameAr: "باديكير قدمين رجالي",
      nameEn: "Gentlemen's Foot Pedicure",
      category: "BODY_CARE",
      price: 320,
      durationMinutes: 40,
      description: "عناية متكاملة بالقدمين وتنعيم الكعب وإزالة الجلد الزائد في حوض دافئ.",
      image: "/services/steve/باديكير رجل.jpg",
      sortOrder: 19,
    },
    {
      nameAr: "باديكير يد وقدم متكامل (Combo)",
      nameEn: "Full Hand & Foot Pedicure",
      category: "BODY_CARE",
      price: 480,
      durationMinutes: 60,
      description: "باقة العناية الشاملة لليدين والقدمين والأظافر مع سكراب عطري.",
      image: "/services/steve/باديكير ايد ورجل.jpg",
      sortOrder: 20,
    },
    {
      nameAr: "باديكير علاجي للقدمين",
      nameEn: "Medical Foot Spa",
      category: "BODY_CARE",
      price: 450,
      durationMinutes: 45,
      description: "علاج التشققات والجلد القاسي بمستحضرات طبية مرطبة عميقة.",
      image: "/services/steve/باديكير علاجي.jpg",
      sortOrder: 21,
    },
    {
      nameAr: "باديكير سبا بالبارافين والزيوت",
      nameEn: "Paraffin Spa Pedicure",
      category: "BODY_CARE",
      price: 650,
      durationMinutes: 60,
      description: "تجربة استرخاء فاخرة مع حمام الشمع والبارافين واللافندر.",
      image: "/services/steve/باديكير سبا.jpg",
      sortOrder: 22,
    },
    {
      nameAr: "واكس الوجه بالكامل (Full Face Wax)",
      nameEn: "Full Face Grooming Wax",
      category: "WAXING",
      price: 150,
      durationMinutes: 15,
      description: "إزالة الشعر الزائد بالوجه والوجنتين بشمع لطيف بارد ومهدئ.",
      image: "/services/steve/واكس وجه بالكامل.jpg",
      sortOrder: 23,
    },
    {
      nameAr: "واكس أنف وأذن (Nose & Ear)",
      nameEn: "Nose & Ear Wax",
      category: "WAXING",
      price: 90,
      durationMinutes: 10,
      description: "إزالة سريعة وآمنة للشعر غير المرغوب فيه بالأنف والأذن.",
      image: "/services/steve/واكس انف واذن.jpg",
      sortOrder: 24,
    },
    // HAIR TREATMENTS
    {
      nameAr: "حمام كريم مغذي بالبخار",
      nameEn: "Nourishing Steam Cream Mask",
      category: "TREATMENT_HAIR",
      price: 280,
      durationMinutes: 30,
      description: "ترطيب عميق وتقوية لبصيلات الشعر مع مساج مهدئ لفروة الرأس.",
      image: "/services/steve/حمام كريم مغذي.jpg",
      sortOrder: 25,
    },
    {
      nameAr: "حمام زيت سيلكس العلاجي (Silx)",
      nameEn: "Silx Hair Oil Treatment",
      category: "TREATMENT_HAIR",
      price: 350,
      durationMinutes: 30,
      description: "تغذية وعلاج للهيشان والجفاف بزيوت طبيعية غنية.",
      image: "/services/steve/حمام زيت علاجي.jpg",
      sortOrder: 26,
    },
    {
      nameAr: "حمام زيت الأرجان المغربي الأصلي",
      nameEn: "Moroccan Argan Oil Therapy",
      category: "TREATMENT_HAIR",
      price: 450,
      durationMinutes: 35,
      description: "إعادة الحيوية واللمعان الطبيعي للشعر التالف والمجهد.",
      image: "/services/steve/حمام زيت أرجان.jpg",
      sortOrder: 27,
    },
    {
      nameAr: "حمام زيت بوندكس لترميم الروابط (Bondex)",
      nameEn: "Bondex Bond Repair",
      category: "TREATMENT_HAIR",
      price: 600,
      durationMinutes: 40,
      description: "ترميم روابط الشعر الداخلية وحمايته من التقصف.",
      image: "/services/steve/حمام زيت بوندكس.jpg",
      sortOrder: 28,
    },
    {
      nameAr: "ماسك أعشاب طبيعية منقي للفروة",
      nameEn: "Natural Herbal Scalp Mask",
      category: "TREATMENT_HAIR",
      price: 350,
      durationMinutes: 30,
      description: "تهدئة فروة الرأس وعلاج القشرة بالخلاصات العشبية الطبيعية.",
      image: "/services/steve/ماسك اعشاب طبيعية.jpg",
      sortOrder: 29,
    },
    {
      nameAr: "تريتمنت بارد لتنشيط البصيلات",
      nameEn: "Cold Follicle Treatment",
      category: "TREATMENT_HAIR",
      price: 850,
      durationMinutes: 45,
      description: "جلسة تبريد وعلاج مكثف لتنشيط الفروة ومنع تساقط الشعر.",
      image: "/services/steve/تريد منت بارد.jpg",
      sortOrder: 30,
    },
    {
      nameAr: "جلسة جذور كافيار محفزة للنمو",
      nameEn: "Caviar Root Boost",
      category: "TREATMENT_HAIR",
      price: 1100,
      durationMinutes: 45,
      description: "تحفيز عميق للجذور بخلاصة الكافيار لتعزيز الكثافة.",
      image: "/services/steve/جلسة جذور كافيار.jpg",
      sortOrder: 31,
    },
    {
      nameAr: "جلسة كافيار ملكي للشعر بالكامل",
      nameEn: "Royal Caviar Hair Therapy",
      category: "TREATMENT_HAIR",
      price: 2200,
      durationMinutes: 60,
      description: "تغذية شاملة بالكافيار لاستعادة النعومة الفائقة والانسيابية.",
      image: "/services/steve/جلسة كافيار ملكي.jpg",
      sortOrder: 32,
    },
    {
      nameAr: "جلسة كافيار فيلر لإعادة بناء الشعر",
      nameEn: "Caviar Filler Reconstruction",
      category: "TREATMENT_HAIR",
      price: 2800,
      durationMinutes: 75,
      description: "إعادة بناء كاملة لألياف الشعر التالف مع حماية حرارية طويلة الأمد.",
      image: "/services/steve/جلسة كافيار فيلر.jpg",
      sortOrder: 33,
    },
    // VIP SPA BATHS
    {
      nameAr: "حمام مغربي رجالي متكامل",
      nameEn: "Men Moroccan Bath",
      category: "VIP_PACKAGES",
      price: 650,
      durationMinutes: 60,
      description: "حمام مغربي أصلي بالصابون البلدي والليفة وإزالة الجلد الميت في البخار.",
      image: "/services/steve/حمام مغربي.jpg",
      sortOrder: 34,
    },
    {
      nameAr: "حمام تركي رجالي بالفوم",
      nameEn: "Men Turkish Foam Bath",
      category: "VIP_PACKAGES",
      price: 950,
      durationMinutes: 75,
      description: "تجربة الحمام التركي برغوة الصابون الغنية وتدليك استرخائي.",
      image: "/services/steve/حمام تركي.jpg",
      sortOrder: 35,
    },
    {
      nameAr: "حمام إيراني استجمامي",
      nameEn: "Iranian Relaxation Bath",
      category: "VIP_PACKAGES",
      price: 1200,
      durationMinutes: 90,
      description: "تقشير وتفتيح عميق بالخلطات الإيرانية الطبيعية لتجديد نشاط الجسم.",
      image: "/services/steve/حمام ايراني.jpg",
      sortOrder: 36,
    },
    {
      nameAr: "حمام رويال وأورينتال VIP",
      nameEn: "Royal & Oriental VIP Bath",
      category: "VIP_PACKAGES",
      price: 1500,
      durationMinutes: 100,
      description: "أرقى باقات الاستحمام الملكي بالأعشاب والعود والمسك والزيوت العطرية.",
      image: "/services/steve/حمام اورينتال.jpg",
      sortOrder: 37,
    },
  ];

  for (const s of services) {
    await prisma.service.create({ data: s });
  }
  console.log("✅ 37 Authentic Men's Services seeded with /services/steve/ photos!");

  // 7. Curated Steve VIP Offers
  const offers = [
    {
      titleAr: "باقة ستيف الكلاسيكية VIP (شعر + دقن بخار + بشرة)",
      badge: "الأكثر طلباً 🔥",
      price: 399,
      oldPrice: 650,
      discountPercent: 39,
      image: "/offers/offer-combo-299.jpg",
      description:
        "تجربة متكاملة تشمل: قص شعر وتدريج عصري + تحديد ورسم الذقن بالبخار والموس الإيطالي + تنظيف بشرة كلاسيك بالماسك وحمام كريم مغذي.",
      features: JSON.stringify([
        "قص شعر وتدريج احترافي + سيشوار",
        "حلاقة وتحديد الذقن بالبخار والفوطة الساخنة",
        "جلسة تنظيف بشرة وماسك نضارة",
        "حمام كريم مغذي للشعر وفوطة استخدام واحد",
      ]),
      branchId: steveBranch.id,
      sortOrder: 1,
    },
    {
      titleAr: "باكدج الرجل العصري والعناية الملكية",
      badge: "وفر 40% ⚡",
      price: 999,
      oldPrice: 1650,
      discountPercent: 40,
      image: "/offers/offer-vip-care-1499.jpg",
      description:
        "حلاقة شعر + تحديد دقن + جلسة هيدرافيشال لتنظيف البشرة العميق + باديكير يدين وقدمين + واكس وجه وأنْف وأذن + حمام زيت أرجان.",
      features: JSON.stringify([
        "قص شعر وتحديد ذقن VIP",
        "جلسة هيدرافيشال لتنظيف البشرة العميق",
        "باديكير يدين وقدمين متكامل",
        "حمام زيت أرجان مغربي + واكس وجه كامل",
      ]),
      branchId: steveBranch.id,
      sortOrder: 2,
    },
    {
      titleAr: "باقة العريس الملكية الشاملة (Steve Groom VIP)",
      badge: "تجربة العريس 🤵",
      price: 2500,
      oldPrice: 3800,
      discountPercent: 34,
      image: "/offers/offer-groom-vip-3500-full.jpg",
      description:
        "التجهيز الكامل لليلة العمر: قص شعر ملكي + رسم اللحية بالبخار + حمام رويال ومغربي متكامل + تنظيف بشرة هيدرافيشال ملكي 11 مرحلة + باديكير سبا + تعطير وثبات اللوك.",
      features: JSON.stringify([
        "قص شعر وتدريج ملكي + رسم ذقن بالبخار",
        "حمام رويال ومغربي متكامل + مساج استرخائي",
        "جلسة هيدرافيشال ملكية 11 مرحلة للبشرة",
        "باديكير سبا بالبارافين + تثبيت اللوك النهائي",
      ]),
      branchId: steveBranch.id,
      sortOrder: 3,
    },
  ];

  for (const o of offers) {
    await prisma.offer.create({ data: o });
  }
  console.log("✅ 3 Curated STEVE VIP Offers seeded!");

  // 8. Retail Grooming Products & Salon Consumables
  const products = [
    {
      nameAr: "شمع تصفيف شعر مات إيطالي ثبات 24 ساعة (STEVE Matte Wax)",
      category: "STYLING",
      price: 220,
      costPrice: 110,
      stockQty: 40,
      centralStockQty: 60,
      minStockAlert: 10,
      barcode: "STV-100101",
      usageType: "RETAIL",
      unit: "PIECE",
      branchId: steveBranch.id,
      image: "/services/steve/حلاقة شعر.jpg",
    },
    {
      nameAr: "سيروم وزيت ترطيب اللحية بالعود والأرجان (Beard Elixir)",
      category: "BEARD_CARE",
      price: 260,
      costPrice: 130,
      stockQty: 30,
      centralStockQty: 50,
      minStockAlert: 8,
      barcode: "STV-100102",
      usageType: "RETAIL",
      unit: "BOTTLE",
      branchId: steveBranch.id,
      image: "/services/steve/حلاقة دقن بالبخار.jpg",
    },
    {
      nameAr: "عطر ستيف رجالي أو دي بارفيوم 100 مل (STEVE Noir)",
      category: "PERFUMES",
      price: 450,
      costPrice: 220,
      stockQty: 25,
      centralStockQty: 40,
      minStockAlert: 5,
      barcode: "STV-100103",
      usageType: "RETAIL",
      unit: "BOTTLE",
      branchId: steveBranch.id,
      image: "/steve-logo.jpg",
    },
    {
      nameAr: "أمواس حلاقة إيطالية معقمة للاستخدام الواحد (علبة 100 شفرة)",
      category: "CONSUMABLES",
      price: 15,
      costPrice: 8,
      stockQty: 120,
      centralStockQty: 300,
      minStockAlert: 20,
      barcode: "STV-200101",
      usageType: "CONSUMABLE",
      unit: "PIECE",
      estimatedUsesPerUnit: 1,
      branchId: steveBranch.id,
      image: "/services/steve/حلاقة شيفينج.jpg",
    },
    {
      nameAr: "فوط صحية معقمة للاستخدام الواحد + طوق رقبة",
      category: "CONSUMABLES",
      price: 10,
      costPrice: 4,
      stockQty: 200,
      centralStockQty: 500,
      minStockAlert: 30,
      barcode: "STV-200102",
      usageType: "CONSUMABLE",
      unit: "PIECE",
      estimatedUsesPerUnit: 1,
      branchId: steveBranch.id,
      image: "/services/steve/تنظيف بشرة عادي.jpg",
    },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
  }
  console.log("✅ 5 Grooming Products & Consumables seeded!");

  console.log("🎉 STEVE BARBER STUDIO (Hadayek El Kobba) DATABASE SEEDING COMPLETED!");
}

seed()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
