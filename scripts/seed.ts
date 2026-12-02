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
  console.log("✂️ Starting STEVE GENTLEMEN'S STUDIO (Hadayek El Kobba) Fresh Menu Seed...");

  // 1. Clean slate of any old data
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
  console.log("✅ System Settings seeded");

  // 3. Branch (Steve Studio - Hadayek El Kobba)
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

  // 4. Strict 4 Single-Word Staff Users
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

  // 5. Master Barber Chairs / Specialists (Clean unbranded photos)
  const specialists = [
    {
      name: "كابتن ستيف (كبير المصففين)",
      title: "المؤسس وخبير القص والتدريج العالمي",
      phone: "01229922695",
      chairNumber: 1,
      commissionRate: 30,
      rating: 5.0,
      photo: "/services/steve/classic-finish.jpg",
    },
    {
      name: "كابتن يوسف ستيف",
      title: "أخصائي رسم وتحديد اللحية بالبخار والموس",
      phone: "01229922695",
      chairNumber: 2,
      commissionRate: 25,
      rating: 4.95,
      photo: "/services/steve/steam-beard-sculpt.jpg",
    },
    {
      name: "كابتن عمر عادل",
      title: "خبير الهيدرافيشال والعناية بالبشرة والشعر",
      phone: "01229922695",
      chairNumber: 3,
      commissionRate: 25,
      rating: 4.92,
      photo: "/services/steve/hydrafacial-royal.jpg",
    },
    {
      name: "كابتن مازن شريف",
      title: "أخصائي البروتين العلاجي والحمام المغربي والسبا",
      phone: "01229922695",
      chairNumber: 4,
      commissionRate: 25,
      rating: 4.94,
      photo: "/services/steve/moroccan-bath.jpg",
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

  // 6. Original STEVE Gentlemen's Studio Services Menu (24 Curated Services with clean photos)
  const services = [
    // HAIR (4)
    {
      nameAr: "قص وتدريج الشعر الكلاسيك والعصري (STEVE Cut & Fade)",
      nameEn: "Steve Signature Haircut & Fade",
      category: "HAIR",
      price: 160,
      durationMinutes: 30,
      description: "تصميم القصة المناسبة لشكل الوجه مع تدريج متقن وغسيل وسيشوار وتصفيف نهائي.",
      image: "/services/steve/precision-haircut.jpg",
      sortOrder: 1,
    },
    {
      nameAr: "تصفيف وسيشوار احترافي وتثبيت اللوك",
      nameEn: "Executive Blowdry & Styling",
      category: "HAIR",
      price: 80,
      durationMinutes: 20,
      description: "غسيل شعر + سيشوار وتصفيف بالمنتجات الإيطالية لإطلالة مثالية طوال اليوم.",
      image: "/services/steve/blowdry-styling.jpg",
      sortOrder: 2,
    },
    {
      nameAr: "تحديد وضبط الجوانب والسوالف السريع",
      nameEn: "Express Lineup & Perimeter Trim",
      category: "HAIR",
      price: 75,
      durationMinutes: 15,
      description: "ضبط السوالف والرقبة وأطراف الشعر بدقة عالية للحفاظ على أناقة القصة.",
      image: "/services/steve/fade-definition.jpg",
      sortOrder: 3,
    },
    {
      nameAr: "غسيل الشعر مع مساج الديتوكس المنعش لفروة الرأس",
      nameEn: "Refreshing Scalp Wash & Massage",
      category: "HAIR",
      price: 60,
      durationMinutes: 15,
      description: "غسيل عميق بشامبو منقّي مع تدليك منعش لفروة الرأس لتخفيف التوتر.",
      image: "/services/steve/hair-wash-massage.jpg",
      sortOrder: 4,
    },

    // BEARD (3)
    {
      nameAr: "رسم وتحديد اللحية بالبخار والموس الإيطالي",
      nameEn: "Steam Beard Sculpt & Razor Finish",
      category: "BEARD",
      price: 110,
      durationMinutes: 25,
      description: "تحديد احترافي لخطوط اللحية بالبخار الدافئ وشفرة معقمة لكل عميل.",
      image: "/services/steve/steam-beard-sculpt.jpg",
      sortOrder: 5,
    },
    {
      nameAr: "حلاقة الذقن الملكية بالفوطة الساخنة والزيوت",
      nameEn: "Hot Towel Royal Shave",
      category: "BEARD",
      price: 130,
      durationMinutes: 30,
      description: "حلاقة ناعمة بطقوس الفوطة الساخنة والباردة وإفتر شيف مهدئ للبشرة.",
      image: "/services/steve/hot-towel-shave.jpg",
      sortOrder: 6,
    },
    {
      nameAr: "جلسة بخار وترطيب اللحية بسيروم العود والأرجان",
      nameEn: "Beard Steam & Elixir Conditioning",
      category: "BEARD",
      price: 95,
      durationMinutes: 20,
      description: "تطرية شعر اللحية بالبخار وتغذيته بسيروم الأرجان لمنع الجفاف والحكة.",
      image: "/services/steve/beard-steam-ritual.jpg",
      sortOrder: 7,
    },

    // SKIN_CARE (4)
    {
      nameAr: "جلسة هيدرافيشال ستيف العميقة للبشرة (9 مراحل)",
      nameEn: "Steve HydraFacial Deep Cleanse",
      category: "SKIN_CARE",
      price: 450,
      durationMinutes: 45,
      description: "تنظيف عميق للمسام، إزالة الرؤوس السوداء، وتغذية البشرة بسيروم النضارة الطبي.",
      image: "/services/steve/hydrafacial-royal.jpg",
      sortOrder: 8,
    },
    {
      nameAr: "جلسة الكرايو والتبريد العلاجي وشد المسام",
      nameEn: "Cryo LED Facial Renewal",
      category: "SKIN_CARE",
      price: 350,
      durationMinutes: 40,
      description: "تقنية التبريد العلاجي مع الإضاءة الحيوية لتهدئة البشرة وتقليل الإجهاد.",
      image: "/services/steve/cryo-facial.jpg",
      sortOrder: 9,
    },
    {
      nameAr: "تنظيف البشرة الكلاسيكي بماسك الفحم المنشط",
      nameEn: "Activated Charcoal Facial Cleanse",
      category: "SKIN_CARE",
      price: 220,
      durationMinutes: 30,
      description: "بخار + صنفرة + ماسك الفحم النشط لإزالة الشوائب وتفتيح البشرة.",
      image: "/services/steve/charcoal-mask.jpg",
      sortOrder: 10,
    },
    {
      nameAr: "جلسة النضارة الفورية وماسك الذهب لمحيط العين",
      nameEn: "24K Gold Eye & Skin Recovery",
      category: "SKIN_CARE",
      price: 260,
      durationMinutes: 30,
      description: "باتشات الذهب والكولاجين لتقليل الهالات ومنح الوجه إشراقة فورية قبل المناسبات.",
      image: "/services/steve/gold-eye-care.jpg",
      sortOrder: 11,
    },

    // TREATMENT_HAIR (3)
    {
      nameAr: "جلسة الكافيار الملكي لترميم وتكثيف الشعر",
      nameEn: "Royal Caviar Hair Repair",
      category: "TREATMENT_HAIR",
      price: 480,
      durationMinutes: 45,
      description: "علاج غني بمستخلص الكافيار والأحماض الأمينية لإعادة الحيوية للشعر المجهد.",
      image: "/services/steve/caviar-hair-treatment.jpg",
      sortOrder: 12,
    },
    {
      nameAr: "حمام زيت الأرجان المغربي النقي وتنشيط الجذور",
      nameEn: "Pure Argan Scalp Oil Spa",
      category: "TREATMENT_HAIR",
      price: 180,
      durationMinutes: 25,
      description: "تغذية مكثفة لفروة الرأس والشعر الجاف بالزيوت الطبيعية والفيتامينات.",
      image: "/services/steve/argan-scalp-oil.jpg",
      sortOrder: 13,
    },
    {
      nameAr: "جلسة الهير سبا بالبخار الأيوني (Hair Halo Spa)",
      nameEn: "Ionic Mist Hair Spa Therapy",
      category: "TREATMENT_HAIR",
      price: 240,
      durationMinutes: 30,
      description: "تفتيح مسام الشعر بالبخار الدقيق لامتصاص الماسكات العلاجية بأعلى كفاءة.",
      image: "/services/steve/hair-spa-steam.jpg",
      sortOrder: 14,
    },

    // COLOR_KERATIN (2)
    {
      nameAr: "بروتين وتنعيم الشعر البرازيلي الخالي من الفورمالين",
      nameEn: "Brazilian Hair Protein Smoothing",
      category: "COLOR_KERATIN",
      price: 750,
      durationMinutes: 90,
      description: "فرد وتنعيم آمن للشعر يمنح ملمساً انسيابياً ولمعاناً صحياً يدوم شهوراً.",
      image: "/services/steve/protein-smoothing.jpg",
      sortOrder: 15,
    },
    {
      nameAr: "صبغة الشعر أو اللحية بتركيبات إيطالية خالية من الأمونيا",
      nameEn: "Ammonia-Free Natural Hair Color",
      category: "COLOR_KERATIN",
      price: 280,
      durationMinutes: 40,
      description: "تغطية طبيعية للشيب أو تجديد اللون بألوان متدرجة تحافظ على نعومة الشعر.",
      image: "/services/service-color.jpg",
      sortOrder: 16,
    },

    // BODY_CARE (2)
    {
      nameAr: "باديكير ستيف السبا المتكامل للقدمين",
      nameEn: "Steve VIP Spa Pedicure",
      category: "BODY_CARE",
      price: 290,
      durationMinutes: 40,
      description: "نقع عطري + إزالة الجلد الميت + صنفرة وترطيب وتدليك القدمين بأدوات معقمة.",
      image: "/services/steve/vip-pedicure.jpg",
      sortOrder: 17,
    },
    {
      nameAr: "مانيكير وعناية اليدين والأظافر التنفيذية",
      nameEn: "Executive Hand Manicure",
      category: "BODY_CARE",
      price: 190,
      durationMinutes: 30,
      description: "تقليم وتهذيب الأظافر وتنعيم اليدين بمرطبات طبية لمظهر أنيق ومرتب.",
      image: "/services/steve/executive-manicure.jpg",
      sortOrder: 18,
    },

    // WAXING (1)
    {
      nameAr: "واكس الوجه والأنف والأذن بالشمع الطبي المهدئ",
      nameEn: "Soothing Face, Nose & Ear Wax",
      category: "WAXING",
      price: 90,
      durationMinutes: 15,
      description: "إزالة دقيقة للشعر الزائد بالشمع الحبيبي اللطيف مع جل مهدئ بعد الجلسة.",
      image: "/services/steve/full-face-wax.jpg",
      sortOrder: 19,
    },

    // VIP_PACKAGES / SPA (4)
    {
      nameAr: "الحمام المغربي الملكي بالليفة والأعشاب الطبيعية",
      nameEn: "Royal Moroccan Hammam Ritual",
      category: "VIP_PACKAGES",
      price: 650,
      durationMinutes: 75,
      description: "طقوس الحمام المغربي بالصابون البلدي والطمي البركاني والتدليك لتجديد البشرة.",
      image: "/services/steve/moroccan-bath.jpg",
      sortOrder: 20,
    },
    {
      nameAr: "جلسة الساونا الخشبية والجاكوزي الاستشفائي",
      nameEn: "Cedar Sauna & Hydro Jacuzzi",
      category: "VIP_PACKAGES",
      price: 550,
      durationMinutes: 60,
      description: "جلسة استشفاء وتنشيط للدورة الدموية داخل جناح الساونا والجاكوزي الفندقي.",
      image: "/services/steve/jacuzzi-suite.jpg",
      sortOrder: 21,
    },
    {
      nameAr: "مساج الأحجار الساخنة والاسترخاء العميق",
      nameEn: "Hot Stone Deep Relaxation",
      category: "VIP_PACKAGES",
      price: 500,
      durationMinutes: 60,
      description: "جلسة مساج علاجية بالأحجار البركانية الساخنة لفك تيبس الظهر والرقبة.",
      image: "/services/steve/hot-stone-massage.jpg",
      sortOrder: 22,
    },
    {
      nameAr: "مساج الجسم الكامل بالزيوت العطرية الدافئة",
      nameEn: "Full Body Aromatic Massage",
      category: "VIP_PACKAGES",
      price: 450,
      durationMinutes: 60,
      description: "تدليك شامل للاسترخاء الكامل وتخفيف ضغوط العمل بأجود الزيوت العطرية.",
      image: "/services/steve/full-body-massage.jpg",
      sortOrder: 23,
    },

    // KIDS (1)
    {
      nameAr: "قصة ستيف للطفل الأنيق (Steve Junior VIP Cut)",
      nameEn: "Steve Junior Kids Cut",
      category: "KIDS",
      price: 130,
      durationMinutes: 25,
      description: "حلاقة لطيفة وهادئة للأطفال مع تصفيف أنيق وتجربة مريحة وممتعة.",
      image: "/services/steve/kids-vip-cut.jpg",
      sortOrder: 24,
    },
  ];

  for (const s of services) {
    await prisma.service.create({ data: s });
  }
  console.log("✅ 24 Original STEVE Services seeded cleanly!");

  // 7. Curated STEVE Offers (Clean photos + Original Hadayek El Kobba packages)
  const offers = [
    {
      titleAr: "باقة ستيف الكلاسيك اليومية (شعر + لحية بخار + ماسك)",
      badge: "الأكثر طلباً 🔥",
      price: 349,
      oldPrice: 540,
      discountPercent: 35,
      image: "/offers/steve-signature-combo.jpg",
      description:
        "تجربة ستيف المتكاملة: قص وتدريج الشعر + تحديد ورسم اللحية بالبخار والفوطة الساخنة + غسيل ومنظف بشرة سريع + واكس أنف وأذن.",
      features: JSON.stringify([
        "قص وتدريج الشعر + سيشوار وتصفيف",
        "رسم وتحديد اللحية بالبخار والموس الإيطالي",
        "غسيل بشرة بالماسك المنعش",
        "واكس أنف وأذن وتثبيت اللوك النهائي",
      ]),
      branchId: steveBranch.id,
      sortOrder: 1,
    },
    {
      titleAr: "باكدج الرجل العصري (شعر + لحية + هيدرافيشال + حمام زيت)",
      badge: "عرض حدائق القبة ⚡",
      price: 699,
      oldPrice: 1050,
      discountPercent: 33,
      image: "/offers/steve-hydrafacial-vip.jpg",
      description:
        "تجديد كامل للإطلالة والبشرة: قص شعر ولحية VIP + جلسة هيدرافيشال ستيف العميقة + حمام زيت أرجان للشعر + واكس وجه.",
      features: JSON.stringify([
        "قص وتدريج الشعر + رسم اللحية بالبخار",
        "جلسة هيدرافيشال ستيف (9 مراحل)",
        "جلسة حمام زيت الأرجان المغربي للشعر",
        "واكس كامل للوجه وفوط صحية معقمة",
      ]),
      branchId: steveBranch.id,
      sortOrder: 2,
    },
    {
      titleAr: "باكدج السبا والاسترخاء الملكي (مغربي + ساونا + باديكير)",
      badge: "استجمام VIP 👑",
      price: 1299,
      oldPrice: 1900,
      discountPercent: 32,
      image: "/offers/steve-spa-hammam.jpg",
      description:
        "يوم استجمام متكامل في جناح ستيف الخاص: حمام مغربي ملكي + ساونا وجاكوزي + مساج استرخائي + باديكير سبا + قص شعر وتحديد لحية.",
      features: JSON.stringify([
        "الحمام المغربي الملكي بالأعشاب والليفة",
        "جلسة ساونا وجاكوزي + مساج بالزيوت",
        "باديكير ستيف السبا للقدمين واليدين",
        "قص شعر وتحديد لحية VIP مجاناً",
      ]),
      branchId: steveBranch.id,
      sortOrder: 3,
    },
    {
      titleAr: "باقة عريس ستيف الملكية الشاملة (Steve Royal Groom)",
      badge: "تجهيز العريس 🤵",
      price: 2199,
      oldPrice: 3200,
      discountPercent: 31,
      image: "/offers/steve-groom-royal.jpg",
      description:
        "التجهيز المثالي لليلة العمر في قلب حدائق القبة: قصة العريس الملكية + لحية بخار + هيدرافيشال كامل + كافيار شعر + حمام مغربي + باديكير + تثبيت اللوك.",
      features: JSON.stringify([
        "تصميم وتدريج إطلالة العريس + رسم اللحية بالبخار",
        "جلسة هيدرافيشال عميقة + ماسك ذهب للعين",
        "حمام مغربي ملكي + مساج استرخائي كامل",
        "ترميم الشعر بالكافيار + باديكير ومانيكير",
      ]),
      branchId: steveBranch.id,
      sortOrder: 4,
    },
  ];

  for (const o of offers) {
    await prisma.offer.create({ data: o });
  }
  console.log("✅ 4 Original STEVE VIP Offers seeded!");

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
      image: "/services/steve/groom-signature-style.jpg",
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
      image: "/services/steve/beard-steam-ritual.jpg",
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
      image: "/services/steve/hot-towel-shave.jpg",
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
      image: "/services/steve/charcoal-mask.jpg",
    },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
  }
  console.log("✅ 5 Grooming Products & Consumables seeded!");

  console.log("🎉 STEVE GENTLEMEN'S STUDIO SEED COMPLETED CLEANLY!");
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
