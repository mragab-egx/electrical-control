/**
 * Equipment library — automation: PLC I/O and sensors.
 */

export const AUTO_EQUIPMENT = [
  {
    id: 'plc',
    code: 'PLC',
    group: 'auto',
    symbol: 'plc',
    name: { ar: 'الـ PLC ووحدات الإدخال والإخراج', en: 'PLC and I/O modules' },
    tag: { ar: 'منطق التحكم الصناعي', en: 'Industrial control logic' },
    role: {
      ar: 'الـ PLC بيقرأ الأزرار والحساسات والحدود، بينفذ البرنامج، وبيشغل الكونتاكتورات والدرايفات. الإدخال الرقمي 24V DC، والأنالوج 0–10V أو 4–20mA. الموديلات الشائعة S7-300/400 و S7-1200/1500 مع وحدات ET200 عن بعد.',
      en: 'The PLC reads buttons, sensors and limits, runs the program, and drives contactors and VFDs. Digital inputs are 24V DC; analogue inputs are 0–10V or 4–20mA. Common families are S7-300/400 and S7-1200/1500 with remote ET200 I/O.'
    },
    work: {
      ar: 'معظم أعطال الـ PLC في الورشة مش في البرنامج: تغذية 24V واصل مشترك (M) أو طرف مرتخي. قبل ما تفتح TIA Portal، قِس 24V على الوحدة.',
      en: 'Most PLC faults in the field are not in the program: it is the 24V supply or the shared M terminal. Measure 24V at the module before opening TIA Portal.'
    },
    terminals: [
      { pin: 'L+ / M', ar: 'تغذية 24V DC للوحدة', en: '24V DC module supply' },
      { pin: 'DI 0…15 + 1M', ar: 'مداخل رقمية والمشترك (0V) بتاعها', en: 'Digital inputs and their common (0V)' },
      { pin: 'DQ 0…15', ar: 'مخارج رقمية (ترانزستور أو ريلاي)', en: 'Digital outputs (transistor or relay)' },
      { pin: 'AI 0…7', ar: 'مداخل أنالوج — 0–10V أو 4–20mA', en: 'Analogue inputs — 0–10V or 4–20mA' },
      { pin: 'PE / Shield', ar: 'أرضي الوحدة وشيلد الكابلات الأنالوج', en: 'Module earth and analogue cable shield' }
    ],
    ratings: [
      { label: { ar: 'تغذية الإدخال', en: 'Input supply' }, value: '24V DC ±10%', note: { ar: 'المدى العملي 20.4–28.8V في S7-300', en: 'S7-300 works from 20.4–28.8V' } },
      { label: { ar: 'مستوى 1', en: 'Signal 1' }, value: '15 – 30V', note: { ar: 'تيار المدخل ~7mA', en: 'Input current around 7mA' } },
      { label: { ar: 'مستوى 0', en: 'Signal 0' }, value: '−3 – 5V', note: { ar: 'أي جهد بينهم غير معروف', en: 'Anything between is undefined' } },
      { label: { ar: 'خرج ترانزستور', en: 'Transistor output' }, value: '0.5A لكل قناة', note: { ar: 'الحمل الحثي محتاج دايود', en: 'Inductive loads need a diode' } },
      { label: { ar: 'دقة الأنالوج', en: 'Analogue resolution' }, value: '12 – 16 bit', note: { ar: '4–20mA = 0…27648 عند 16 بت', en: '4–20mA = 0…27648 at 16 bit' } }
    ],
    params: [
      { name: 'Filter', label: { ar: 'زمن فلترة المدخل', en: 'Input filter time' }, typical: '3–20 ms', note: { ar: 'طويل بيأخر اكتشاف النبضات السريعة', en: 'Long filters miss fast pulses' } },
      { name: 'Scale', label: { ar: 'تحجيم الأنالوج', en: 'Analogue scaling' }, typical: 'NORM_X ثم SCALE_X', note: { ar: '4mA = 0، و20mA = أعلى المدى', en: '4mA = 0, 20mA = top of range' } },
      { name: 'Wire break', label: { ar: 'كشف قطع الحلقة', en: 'Wire-break check' }, typical: 'مفعّل على 4–20mA', note: { ar: 'قراءة أقل من 4mA = كابل مقطوع', en: 'A reading under 4mA means an open loop' } },
      { name: 'PN', label: { ar: 'اسم محطة PROFINET', en: 'PROFINET device name' }, typical: 'مطابق للمشروع', note: { ar: 'اسم غلط = محطة مش متاحة', en: 'A wrong name means the station is not reachable' } }
    ],
    faults: [
      { name: { ar: 'كل المدخلات ميتة', en: 'All inputs dead' }, cause: { ar: '24V أو M مشترك مفقود أو فيوز الوحدة', en: 'Missing 24V or shared M, or a module fuse' } },
      { name: { ar: 'مدخل ثابت ON', en: 'Input stuck ON' }, cause: { ar: 'قصر مع 24V أو تسريب من كابل طويل أو نقطة ملحومة', en: 'Short to 24V, leakage on a long cable, or a welded contact' } },
      { name: { ar: 'أنالوج بيقرأ صفر', en: 'Analogue reads zero' }, cause: { ar: 'حلقة مفتوحة أو الحساس مش متغذي أو القناة غلط', en: 'Open loop, unpowered sensor, or the wrong channel' } },
      { name: { ar: 'محطة مش متاحة', en: 'Station not reachable' }, cause: { ar: 'كابل PROFINET أو اسم/عنوان IP غلط', en: 'PROFINET cable, or a wrong name/IP' } },
      { name: { ar: 'خرج مش بيشتغل', en: 'Output does not switch' }, cause: { ar: 'ترانزستور تالف من حمل حثي بدون دايود', en: 'Transistor killed by an inductive load with no diode' } }
    ],
    tests: [
      { do: { ar: 'قِس 24V بين L+ و M على الوحدة', en: 'Measure 24V across L+ and M at the module' }, expect: { ar: '24V ±10% وثابت', en: '24V ±10%, steady' } },
      { do: { ar: 'قِس جهد طرف المدخل مع الحساس مفعّل وغير مفعّل', en: 'Measure the input terminal with the sensor active and idle' }, expect: { ar: '≥15V عند التفعيل و≤5V عند عدم التفعيل', en: '≥15V active and ≤5V idle' } },
      { do: { ar: 'قِس تيار الحلقة 4–20mA على التوالي', en: 'Measure the 4–20mA loop in series' }, expect: { ar: 'بين 4 و20mA وبيتغير مع القيمة المقاسة', en: 'Between 4 and 20mA and moving with the measured value' } },
      { do: { ar: 'راقب الليدات و Online Diagnostics في TIA Portal', en: 'Watch the LEDs and Online Diagnostics in TIA Portal' }, expect: { ar: 'SF/BF مطفي، والقناة بتتغير مع الإشارة', en: 'SF/BF off, and the channel changing with the signal' } }
    ],
    sim: 'plc'
  },
  {
    id: 'sensor',
    code: 'S',
    group: 'auto',
    symbol: 'sensor',
    name: { ar: 'الحساسات', en: 'Sensors' },
    tag: { ar: 'تحويل الحالة الميكانيكية لإشارة', en: 'Turning a physical state into a signal' },
    role: {
      ar: 'تقاربي (Inductive) للمعدن، سعوي (Capacitive) لأي مادة، ضوئي للوجود، ضغط وحرارة (PT100) للعمليات، وخلية حمل (Load cell) للوزن. الخرج إما PNP/NPN رقمي أو 4–20mA أنالوج.',
      en: 'Inductive for metal, capacitive for any material, photoelectric for presence, pressure and PT100 for process values, load cells for weight. Output is either PNP/NPN digital or a 4–20mA analogue loop.'
    },
    work: {
      ar: 'في الونش: حدود الحركة والرفع، كشف الحمل على السبريدر، وضغط الزيت للمولد. نوع الخرج (PNP أو NPN) لازم يطابق نوع مدخل الـ PLC وإلا الإشارة هتكون مقلوبة أو ميتة.',
      en: 'On a crane: travel and hoist limits, spreader load detection, generator oil pressure. The output type (PNP or NPN) must match the PLC input type, or the signal is inverted or dead.'
    },
    terminals: [
      { pin: 'Brown / +', ar: 'تغذية +24V', en: '24V supply' },
      { pin: 'Blue / −', ar: 'صفر التغذية 0V', en: '0V' },
      { pin: 'Black (OUT)', ar: 'خرج الإشارة — PNP بيخرج +24V، وNPN بيوصل للأرضي', en: 'Signal output — PNP sources +24V, NPN pulls to 0V' },
      { pin: '4–20mA: + / −', ar: 'حلقة تيار للحساسات الأنالوج', en: 'Current loop for analogue sensors' },
      { pin: 'PT100: 2/3/4 سلك', ar: 'مقاومة حرارية — 3 سلك هو الشائع', en: 'RTD — three-wire is the common wiring' }
    ],
    ratings: [
      { label: { ar: 'مسافة الكشف Sn', en: 'Sensing distance Sn' }, value: '2 · 4 · 8 mm (تقاربي)', note: { ar: 'بتقل للمعادن غير الحديدية', en: 'Less for non-ferrous metal' } },
      { label: { ar: 'التغذية', en: 'Supply' }, value: '10 – 30V DC', note: { ar: '', en: '' } },
      { label: { ar: 'تيار الخرج', en: 'Output current' }, value: 'حتى 200mA', note: { ar: 'الحمل الزائد بيقتل الحساس', en: 'Overload kills the sensor' } },
      { label: { ar: 'الحماية', en: 'Protection' }, value: 'IP67', note: { ar: 'IP69K في الغسيل', en: 'IP69K for washdown' } },
      { label: { ar: 'مدى PT100', en: 'PT100 range' }, value: '−50 … +200 °C', note: { ar: '100Ω عند 0°C و138.5Ω عند 100°C', en: '100Ω at 0°C, 138.5Ω at 100°C' } }
    ],
    params: [
      { name: 'PNP', label: { ar: 'نوع الخرج', en: 'Output type' }, typical: 'PNP مع مدخل sourcing', note: { ar: 'NPN مع مدخل sinking', en: 'NPN with a sinking input' } },
      { name: 'NO/NC', label: { ar: 'مفتوح/مغلق', en: 'NO / NC' }, typical: 'حسب المنطق', note: { ar: 'حد الأمان يفضل NC', en: 'Safety limits are better NC' } },
      { name: 'Range', label: { ar: 'مدى القياس', en: 'Measuring range' }, typical: 'من لوحة الحساس', note: { ar: '4mA = أدنى، 20mA = أعلى', en: '4mA = bottom, 20mA = top' } }
    ],
    faults: [
      { name: { ar: 'مش بيكتشف', en: 'Does not detect' }, cause: { ar: 'مسافة أكبر من Sn أو معدن غير مناسب أو تغذية ناقصة', en: 'Beyond Sn, wrong target metal, or low supply' } },
      { name: { ar: 'ثابت ON', en: 'Stuck ON' }, cause: { ar: 'قصر في الكابل أو الحساس تالف', en: 'Cable short or a failed sensor' } },
      { name: { ar: 'تشغيل كاذب', en: 'False triggering' }, cause: { ar: 'تشويش من كابل الدرايف أو شيلد مش متوصل', en: 'Interference from drive cables or an unbonded shield' } },
      { name: { ar: 'أنالوج صفر أو فوق المدى', en: 'Analogue at zero or over range' }, cause: { ar: 'حلقة مفتوحة أو قصر أو الحساس مش متغذي', en: 'Open loop, a short, or an unpowered sensor' } }
    ],
    tests: [
      { do: { ar: 'قِس 24V بين البني والأزرق', en: 'Measure 24V across brown and blue' }, expect: { ar: '24V ±10%', en: '24V ±10%' } },
      { do: { ar: 'قِس خرج السلك الأسود بدون هدف ومع الهدف', en: 'Measure the black output with and without a target' }, expect: { ar: 'PNP: حوالي 0V بدون هدف و24V مع الهدف. NPN بالعكس', en: 'PNP: about 0V idle and 24V with the target. NPN the opposite' } },
      { do: { ar: 'قِس تيار الحلقة بالتوالي (mA)', en: 'Measure the loop current in series (mA)' }, expect: { ar: 'بين 4 و20mA وبيتغير مع القيمة', en: 'Between 4 and 20mA and moving with the value' } },
      { do: { ar: 'قِس مقاومة PT100', en: 'Measure the PT100 resistance' }, expect: { ar: '≈100Ω عند 0°C و≈138.5Ω عند 100°C', en: '≈100Ω at 0°C and ≈138.5Ω at 100°C' } }
    ],
    sim: 'prox'
  }
];
