// Arabic blurb and key specs per piece, keyed by barcode (names can be renamed in the warehouse).
// shortcut: lives in code, not the database, so the owner can't edit it yet; move to columns with #46.
// Specs list only what the product name settles; unknown models get a blurb and no specs.

export type SpecKey = "sensor" | "resolution" | "mount" | "aperture" | "screen" | "brightness" | "range" | "power" | "colour" | "size" | "battery";

export const SPEC_LABELS: Record<SpecKey, { ar: string; en: string }> = {
  sensor: { ar: "الحساس", en: "Sensor" },
  resolution: { ar: "التصوير", en: "Recording" },
  mount: { ar: "الماونت", en: "Mount" },
  aperture: { ar: "فتحة العدسة", en: "Aperture" },
  screen: { ar: "الشاشة", en: "Screen" },
  brightness: { ar: "السطوع", en: "Brightness" },
  range: { ar: "المدى", en: "Range" },
  power: { ar: "القوة", en: "Power" },
  colour: { ar: "اللون", en: "Colour" },
  size: { ar: "المقاس", en: "Size" },
  battery: { ar: "التشغيل", en: "Runs on" },
};

export type GearDetail = { ar: string; specs?: [SpecKey, string][] };

const DETAILS: [string[], GearDetail][] = [
  // Camera
  [["CAM-0005"], { ar: "كاميرا سينما بحساس كبير، الصورة اللي تشوفها بالأفلام والإعلانات الكبيرة.", specs: [["sensor", "Large Format 4.5K"], ["resolution", "ARRIRAW / ProRes"], ["mount", "LPL"]] }],
  [["CAM-0006"], { ar: "طقم عدسات ARRI Signature، ناعمة على الوجيه ومصممة للحساس الكبير.", specs: [["mount", "LPL"], ["aperture", "T1.8"], ["sensor", "Large Format"]] }],
  [["CAM-0018", "CAM-0019", "CAM-0020", "CAM-0021", "CAM-0022"], { ar: "عدسة ثابتة من DZOFilm Vespid، خفيفة وتغطي الفل فريم.", specs: [["mount", "PL / EF"], ["sensor", "Full Frame"]] }],
  [["CAM-0029"], { ar: "مستقبل لاسلكي من Hollyland يوصل صورة الكاميرا للمخرج بدون كيبل." }],
  [["CAM-0030"], { ar: "مستقبل Hollyland مع شاشته، جاهز تشوف عليه الصورة على طول." }],
  [["CAM-0023"], { ar: "محول يركّب عدسات PL على الكاميرا." }],
  [["CAM-0026"], { ar: "شاشة SmallHD صغيرة فوق الكاميرا، واضحة حتى تحت الشمس.", specs: [["screen", '7"'], ["brightness", "2300 nits"]] }],
  [["CAM-0009"], { ar: "كاميرا سوني صغيرة وقوية بالإضاءة الضعيفة.", specs: [["sensor", "Full Frame 12MP"], ["resolution", "4K 120p, 10-bit"], ["mount", "Sony E"]] }],
  [["CAM-0017"], { ar: "عدسة زوم واسعة من سوني G Master.", specs: [["mount", "Sony E"], ["aperture", "f/2.8"], ["size", "16-35mm"]] }],
  [["CAM-0016"], { ar: "عدسة الزوم اليومية من سوني G Master، تمشي مع كل شي.", specs: [["mount", "Sony E"], ["aperture", "f/2.8"], ["size", "24-70mm"]] }],
  [["CAM-0007", "CAM-0008"], { ar: "كاميرا سينما من سوني فيها فلتر ND داخلي، ممتازة للتصوير السريع.", specs: [["sensor", "Full Frame"], ["resolution", "4K 120p"], ["mount", "Sony E"]] }],
  [["CAM-0010", "CAM-0011", "CAM-0012", "CAM-0013", "CAM-0014", "CAM-0015"], { ar: "عدسة من طقم سوني G Master.", specs: [["mount", "Sony E"]] }],
  [["CAM-0024", "CAM-0025"], { ar: "شاشة Atomos Sumo كبيرة للمخرج والعميل، وتسجل بعد.", specs: [["screen", '19"'], ["brightness", "1200 nits"], ["resolution", "ProRes"]] }],
  [["CAM-0027", "CAM-0028"], { ar: "مستقبل Teradek Bolt، الصورة توصل بدون تأخير.", specs: [["range", "750 ft (~230 m)"], ["resolution", "1080p"]] }],

  // Lighting
  [["LGT-0080"], { ar: "جهاز هيز من Antari يعطي الجو دخان خفيف يبين أشعة الضوء." }],
  [["LGT-0029"], { ar: "ضوء ملون قوي من Aputure Storm.", specs: [["power", "1000W"], ["colour", "RGBWW"]] }],
  [["LGT-0030"], { ar: "ضوء أبيض قوي من Aputure يقوم مقام الشمس.", specs: [["power", "1200W"], ["colour", "Daylight 5600K"]] }],
  [["LGT-0042"], { ar: "ضوء أبيض صغير من Aputure، خفيف وسهل.", specs: [["colour", "Daylight"], ["mount", "Bowens"]] }],
  [["LGT-0031"], { ar: "ضوء ملون كبير من Aputure للمشاهد الواسعة.", specs: [["power", "1500W"], ["colour", "RGBWW"]] }],
  [["LGT-0032"], { ar: "ضوء Aputure ضخم بلونين أصفر وأبيض.", specs: [["power", "2600W"], ["colour", "Bi-colour"]] }],
  [["LGT-0004", "LGT-0005"], { ar: "عاكس 36 درجة يجمّع ضوء Aputure ويرميه أبعد." }],
  [["LGT-0033"], { ar: "أقوى ضوء Aputure عندنا، للمواقع الخارجية الكبيرة.", specs: [["power", "5200W"], ["colour", "Bi-colour"]] }],
  [["LGT-0024", "LGT-0025", "LGT-0026"], { ar: "ضوء ملون من Aputure يتحمل المطر.", specs: [["power", "600W"], ["colour", "RGBWW 2300-10000K"], ["mount", "Bowens"]] }],
  [["LGT-0038", "LGT-0039"], { ar: "لوح amaran مرن وخفيف، ملون.", specs: [["size", "2x1"], ["colour", "RGBWW"]] }],
  [["LGT-0034", "LGT-0035"], { ar: "لوح amaran مرن كبير، ملون.", specs: [["size", "2x2"], ["colour", "RGBWW"]] }],
  [["LGT-0040", "LGT-0041"], { ar: "ضوء amaran ملون متوسط، يمشي مع أغلب السوفت بوكس.", specs: [["power", "300W"], ["colour", "RGBWW"], ["mount", "Bowens"]] }],
  [["LGT-0021", "LGT-0022", "LGT-0023"], { ar: "ضوء amaran ملون صغير.", specs: [["colour", "RGBWW"]] }],
  [["LGT-0013", "LGT-0014", "LGT-0015", "LGT-0016", "LGT-0017", "LGT-0018", "LGT-0019", "LGT-0020"], { ar: "لمبة ذكية ملونة من Aputure تركبها مكان لمبة البيت.", specs: [["colour", "RGBWW 2000-10000K"], ["power", "7W"]] }],
  [["LGT-0006", "LGT-0007", "LGT-0008", "LGT-0009", "LGT-0010", "LGT-0011", "LGT-0012"], { ar: "ضوء جيب صغير ملون، مغناطيس وببطارية.", specs: [["colour", "RGBWW"], ["battery", "Battery"]] }],
  [["LGT-0027", "LGT-0028"], { ar: "ضوء Aputure Storm بلونين.", specs: [["power", "700W"], ["colour", "Bi-colour"]] }],
  [["LGT-0069"], { ar: "بانل ARRI الكبير، ضوء ناعم وألوان دقيقة.", specs: [["size", "~1.3 m"], ["colour", "Full colour"]] }],
  [["LGT-0066", "LGT-0067", "LGT-0068"], { ar: "بانل ARRI ناعم، الأشهر بمواقع التصوير.", specs: [["size", "~65 cm"], ["colour", "Full colour"]] }],
  [["LGT-0065"], { ar: "بانل ARRI ناعم مع عدسة تجمّع الضوء.", specs: [["size", "~65 cm"], ["colour", "Full colour"]] }],
  [["LGT-0070"], { ar: "4 أنابيب Astera لاسلكية ملونة، تشتغل ببطارية وتتحكم فيها من الجوال.", specs: [["colour", "Full colour"], ["battery", "Battery"], ["size", "4 tubes, ~1 m"]] }],
  [["LGT-0079"], { ar: "قطعة من مجموعة الإضاءة. كلمنا على واتساب للتفاصيل." }],
  [["LGT-0077", "LGT-0078"], { ar: "كشاف Dedolight مركّز، تتحكم بعرض الضوء بدقة." }],
  [["LGT-0052"], { ar: "عدسة فرينل لـ Nanlux 2400، تجمّع الضوء وتتحكم بعرضه." }],
  [["LGT-0043"], { ar: "لوح Godox مرن كبير.", specs: [["size", "Flexible mat"]] }],
  [["LGT-0048"], { ar: "لوح Godox مرن صغير.", specs: [["size", "Flexible mat"]] }],
  [["LGT-0044", "LGT-0045"], { ar: "لوح Godox مرن متوسط.", specs: [["size", "Flexible mat"]] }],
  [["LGT-0054"], { ar: "ضوء Nanlite بلونين، خفيف للمقابلات.", specs: [["colour", "Bi-colour"], ["mount", "Bowens"]] }],
  [["LGT-0053"], { ar: "ضوء Nanlite بلونين، قوي للمشاهد الكبيرة.", specs: [["colour", "Bi-colour"]] }],
  [["LGT-0060", "LGT-0061"], { ar: "أنبوب Nanlite ملون ببطارية.", specs: [["colour", "RGBWW"], ["battery", "Battery"]] }],
  [["LGT-0056", "LGT-0057", "LGT-0058", "LGT-0059"], { ar: "أنبوب Nanlite ملون طويل.", specs: [["colour", "RGBWW"]] }],
  [["LGT-0062", "LGT-0063", "LGT-0064"], { ar: "أنبوب Nanlite ملون قصير ببطارية.", specs: [["colour", "RGBWW"], ["battery", "Battery"]] }],
  [["LGT-0051"], { ar: "ضوء Nanlux Evoke ضخم بلونين.", specs: [["power", "2400W"], ["colour", "Bi-colour"]] }],
  [["LGT-0055"], { ar: "بانل Nanlux Dyno ملون كبير.", specs: [["power", "1200W"], ["colour", "RGBWW"]] }],
  [["LGT-0081"], { ar: "قطعة من مجموعة الإضاءة. كلمنا على واتساب للتفاصيل." }],
  [["LGT-0036", "LGT-0037"], { ar: "سوفت بوكس كروي (لانتيرن) يوزع الضوء بكل اتجاه، للـ amaran." }],
  [["LGT-0050"], { ar: "سوفت بوكس كروي (لانتيرن) لـ Godox 200Bi." }],
  [["LGT-0049"], { ar: "سوفت بوكس كروي (لانتيرن) لـ Godox 400R." }],
  [["LGT-0046", "LGT-0047"], { ar: "سوفت بوكس كروي (لانتيرن) لـ Godox 800R." }],
  [["LGT-0071", "LGT-0072", "LGT-0073", "LGT-0074", "LGT-0075", "LGT-0076"], { ar: "كشاف تنقستن بلونه الأصفر الدافي.", specs: [["colour", "Tungsten 3200K"]] }],

  // Grip
  [["GRP-0006", "GRP-0007", "GRP-0008", "GRP-0009", "GRP-0010", "GRP-0011"], { ar: "صندوق خشب قوي ترفع عليه الممثل أو الكاميرا أو تجلس عليه." }],
  [["GRP-0031"], { ar: "لوح عاكس يرجّع الضوء على الوجه." }],
  [["GRP-0032"], { ar: "إطار كبير تشد عليه قماش يخفف الشمس أو يعكسها.", specs: [["size", "12x12 ft (3.6 m)"]] }],
  [["GRP-0034"], { ar: "أكبر إطار عندنا، يغطي مشهد كامل من الشمس.", specs: [["size", "20x20 ft (6 m)"]] }],
  [["GRP-0033"], { ar: "إطار متوسط تشد عليه قماش يخفف الضوء أو يعكسه.", specs: [["size", "8x8 ft (2.4 m)"]] }],
  [["GRP-0035", "GRP-0036"], { ar: "ذراع للسي ستاند، يمد الضوء أو المايك فوق المشهد." }],
  [["GRP-0038"], { ar: "رافعة كاميرا (جيب) تعطيك حركة طلوع ونزول ناعمة." }],
  [["GRP-0018", "GRP-0019", "GRP-0020", "GRP-0021", "GRP-0022"], { ar: "علم أسود يقطع الضوء من المكان اللي ما تبيه.", specs: [["size", "1 x 1 m"]] }],
  [["GRP-0023", "GRP-0024", "GRP-0025", "GRP-0026", "GRP-0027", "GRP-0028", "GRP-0029", "GRP-0030"], { ar: "علم أسود صغير يقطع الضوء.", specs: [["size", "90 x 60 cm"]] }],
  [["GRP-0012", "GRP-0013", "GRP-0014", "GRP-0015", "GRP-0016", "GRP-0017"], { ar: "فلوبي: علم أسود ينفتح لضعف حجمه، يقطع الضوء من مساحة كبيرة." }],
  [["GRP-0005"], { ar: "شنطة قبضة فيها كيابل تمديد وملاقط وأعلام، اللي تحتاجه بكل تصوير." }],
  [["GRP-0037"], { ar: "ستاند Kupo طويل بذراع ورأس قبضة، يشيل الضوء فوق المشهد." }],
  [["GRP-0004"], { ar: "ماجيك آرم: ذراع ينثني ويثبت أي قطعة صغيرة بالزاوية اللي تبيها." }],
  [["GRP-0039"], { ar: "مولد كهرباء صغير للمواقع اللي ما فيها كهرباء." }],
];

export const GEAR_DETAILS: Record<string, GearDetail> = Object.fromEntries(
  DETAILS.flatMap(([barcodes, detail]) => barcodes.map((barcode) => [barcode, detail])),
);
