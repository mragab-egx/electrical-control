/**
 * Equipment library — power generation and protection.
 */

export const POWER_EQUIPMENT = [
  {
    id: 'generator',
    code: 'G',
    group: 'power',
    symbol: 'generator',
    name: { ar: 'المولد و AVR', en: 'Generator & AVR' },
    tag: { ar: 'توليد 3 فاز وضبط الجهد', en: 'Three-phase generation and voltage control' },
    role: {
      ar: 'مولد ديزل بيدور بسرعة ثابتة (1500 لفة للـ 4 أقطاب على 50Hz)، والـ AVR بيضبط تيار الإثارة عشان يثبت الخرج على 400V مهما تغير الحمل. الحماية بتمنع التزامن الغلط والرجوع العكسي.',
      en: 'A diesel generator runs at fixed speed (1500 rpm for 4 poles at 50Hz), and the AVR regulates excitation current to hold the output at 400V as load changes. Protection blocks a bad parallel connection and reverse power.'
    },
    work: {
      ar: 'في الميناء المولد بيشتغل احتياطي أو بالتوازي. قبل أي تزامن: الجهد والتردد وتسلسل الفازات وطور الموجة لازم يطابقوا الشبكة، وإلا القاطع بيقفل على قصر.',
      en: 'At the port the generator runs as standby or in parallel. Before any synchronising, voltage, frequency, phase sequence and phase angle must match the network, or the breaker closes onto a fault.'
    },
    terminals: [
      { pin: 'U · V · W · N', ar: 'خرج القوى 3 فاز + نيوترال', en: 'Three-phase output plus neutral' },
      { pin: 'PE', ar: 'أرضي جسم المولد (نقطة نجم المولد غالبًا مؤرضة)', en: 'Frame earth (the generator star point is usually earthed)' },
      { pin: 'F+ / F−', ar: 'ملف الإثارة — جهد DC صغير من الـ AVR', en: 'Exciter field — a small DC voltage from the AVR' },
      { pin: 'AVR: S1 / S2', ar: 'مدخل قياس جهد الخرج للـ AVR', en: 'AVR voltage sensing input' },
      { pin: 'CT: K / L', ar: 'محولات التيار للحماية والقياس', en: 'Current transformers for protection and metering' }
    ],
    ratings: [
      { label: { ar: 'القدرة', en: 'Rating' }, value: 'حسب الموقع (مثال 100–500 kVA)', note: { ar: 'اقرأ لوحة المولد', en: 'Read the generator plate' } },
      { label: { ar: 'الجهد والتردد', en: 'Voltage & frequency' }, value: '400V · 50Hz · 1500 rpm', note: { ar: '4 أقطاب', en: '4 poles' } },
      { label: { ar: 'معامل القدرة', en: 'Power factor' }, value: '0.8', note: { ar: 'القدرة الفعلية = kVA × 0.8', en: 'Real power = kVA × 0.8' } },
      { label: { ar: 'ضبط الجهد', en: 'Voltage regulation' }, value: '±1% مع AVR', note: { ar: 'أقل بدون AVR', en: 'Worse without an AVR' } },
      { label: { ar: 'الانخفاض عند التوازي', en: 'Droop (parallel)' }, value: '3% – 5%', note: { ar: 'لتقاسم الحمل بين مولدين', en: 'Shares load between sets' } }
    ],
    params: [
      { name: 'V', label: { ar: 'جهد الضبط', en: 'Voltage setpoint' }, typical: '400V', note: { ar: 'اضبطه والحمل مفصول', en: 'Set it off load' } },
      { name: 'Droop', label: { ar: 'الانخفاض', en: 'Droop' }, typical: '3–5%', note: { ar: 'صفر لو شغال منفرد', en: 'Zero when running alone' } },
      { name: 'UFRO', label: { ar: 'خفض الجهد مع التردد', en: 'Under-frequency roll-off' }, typical: 'مفعّل', note: { ar: 'بيحمي من الحمل الزائد عند هبوط السرعة', en: 'Protects against overload at low speed' } },
      { name: 'Prot', label: { ar: 'الحمايات', en: 'Protections' }, typical: 'Over/under V · OC · Reverse power · Low oil · High temp · Overspeed', note: { ar: 'كلها لازم تكون مجرّبة', en: 'All of them must be proven' } }
    ],
    faults: [
      { name: { ar: 'مفيش جهد عند البدء', en: 'No voltage at start' }, cause: { ar: 'فقد المغناطيسية المتبقية أو AVR تالف أو ديودات دوارة', en: 'Lost residual magnetism, a failed AVR, or rotating diodes' } },
      { name: { ar: 'الجهد بيتذبذب', en: 'Voltage hunts' }, cause: { ar: 'ضبط AVR (stability) أو حمل متغير بسرعة', en: 'AVR stability setting, or a fast-changing load' } },
      { name: { ar: 'جهد منخفض تحت الحمل', en: 'Voltage drops under load' }, cause: { ar: 'قياس AVR أو ديود دوار أو سرعة أقل من 1500', en: 'AVR sensing, a rotating diode, or speed below 1500 rpm' } },
      { name: { ar: 'فصل على Reverse Power', en: 'Trips on reverse power' }, cause: { ar: 'فقد وقود أو سرعة في وضع التوازي', en: 'Lost fuel or speed while paralleled' } }
    ],
    tests: [
      { do: { ar: 'قِس الجهد بين الفازات وبين كل فازة والنيوترال', en: 'Measure line-to-line and line-to-neutral voltages' }, expect: { ar: '400V ±5% بين الفازات و230V ±5% للنيوترال، ومتساوية', en: '400V ±5% line-to-line and 230V ±5% line-to-neutral, all equal' } },
      { do: { ar: 'قِس التردد', en: 'Measure frequency' }, expect: { ar: '50Hz ±0.5 عند الحمل الثابت', en: '50Hz ±0.5 at steady load' } },
      { do: { ar: 'قِس جهد الإثارة على F+/F−', en: 'Measure excitation voltage on F+/F−' }, expect: { ar: 'DC منخفض وبيزيد مع الحمل (القيمة حسب المولد)', en: 'Low DC that rises with load (value is generator specific)' } },
      { do: { ar: 'قِس أوم ملف الإثارة والديودات', en: 'Check exciter resistance and the diodes' }, expect: { ar: 'قيمة ثابتة حسب المولد، والدايود في اتجاه واحد فقط', en: 'A steady value for the set, and each diode conducts one way only' } }
    ],
    sim: 'generator'
  },
  {
    id: 'breaker',
    code: 'QF',
    group: 'power',
    symbol: 'breaker',
    name: { ar: 'القواطع والحمايات', en: 'Breakers & protection' },
    tag: { ar: 'فصل القصر والزيادة', en: 'Short-circuit and overload clearance' },
    role: {
      ar: 'القاطع بيفصل التيار قبل ما الكابل أو اللوحة يتلفوا. MCB للدوائر الصغيرة، MCCB للقوى، RCBO للتفاضلي (تسريب الأرضي)، والفازة بتتفصل على القصر فورًا وعلى الزيادة بعد وقت.',
      en: 'A breaker clears current before the cable or panel is damaged. MCB for small circuits, MCCB for power, RCBO for earth leakage. It trips instantly on a short and with a delay on overload.'
    },
    work: {
      ar: 'في لوحات الرافعات أهم حاجة التمييز (Discrimination): قاطع الفرع لازم يفصل قبل قاطع الباص، وإلا عطل صغير بيطفي الونش كله.',
      en: 'On crane panels discrimination matters most: the branch breaker must trip before the main, otherwise a small fault blacks out the whole crane.'
    },
    terminals: [
      { pin: '1 · 3 · 5', ar: 'دخل الفازات', en: 'Line side' },
      { pin: '2 · 4 · 6', ar: 'خرج الفازات', en: 'Load side' },
      { pin: 'N', ar: 'النيوترال (في 1P+N و RCBO)', en: 'Neutral (1P+N and RCBO)' },
      { pin: 'Test', ar: 'زر اختبار التفاضلي (RCBO)', en: 'Earth-leakage test button (RCBO)' }
    ],
    ratings: [
      { label: { ar: 'التيار المقنن In', en: 'Rated current In' }, value: '6A – 63A (MCB) · 100–630A (MCCB)', note: { ar: 'أكبر من تيار الحمل وأصغر من تحمل الكابل', en: 'Above the load current and below the cable capacity' } },
      { label: { ar: 'قدرة القطع Icu', en: 'Breaking capacity Icu' }, value: '6kA · 10kA · 25–50kA', note: { ar: 'لازم تكفي قصر الباص', en: 'Must cover the bus fault level' } },
      { label: { ar: 'المنحنى', en: 'Trip curve' }, value: 'B · C · D', note: { ar: 'D للموتورات والتيار العالي عند البدء', en: 'D for motors and high inrush' } },
      { label: { ar: 'التفاضلي', en: 'Earth leakage' }, value: '30mA · 300mA', note: { ar: '30mA للحماية الشخصية', en: '30mA for people protection' } }
    ],
    params: [
      { name: 'Ir', label: { ar: 'حمل الزيادة', en: 'Overload setting' }, typical: '0.7–1.0 × In', note: { ar: 'في MCCB الإلكتروني', en: 'On an electronic MCCB' } },
      { name: 'Isd', label: { ar: 'القصر المؤجل', en: 'Short delay' }, typical: '6–10 × Ir', note: { ar: 'للتمييز مع القاطع الأعلى', en: 'For discrimination with the upstream breaker' } },
      { name: 'Ii', label: { ar: 'الفصل الفوري', en: 'Instantaneous' }, typical: '10–15 × In', note: { ar: 'حسب المنحنى', en: 'Curve dependent' } }
    ],
    faults: [
      { name: { ar: 'بيفصل فورًا', en: 'Trips instantly' }, cause: { ar: 'قصر أو تسريب أرضي أو حمل تالف', en: 'Short circuit, earth fault, or a failed load' } },
      { name: { ar: 'بيفصل بعد دقائق', en: 'Trips after minutes' }, cause: { ar: 'زيادة حمل أو طرف مرتخي بيسخن', en: 'Overload, or a loose terminal heating up' } },
      { name: { ar: 'مش بيرجع يشتغل', en: 'Will not reset' }, cause: { ar: 'العطل لسه موجود أو القاطع تالف', en: 'The fault is still there, or the breaker failed' } },
      { name: { ar: 'بيفصل مع بدء الموتور', en: 'Trips on motor start' }, cause: { ar: 'منحنى C مع تيار بدء عالي — محتاج D', en: 'C curve against high inrush — needs a D curve' } }
    ],
    tests: [
      { do: { ar: 'قِس استمرارية بين الدخل والخرج والقاطع ON', en: 'Check continuity in to out with the breaker ON' }, expect: { ar: 'قريب من صفر لكل فازة', en: 'Near zero on every pole' } },
      { do: { ar: 'قِس العزل بين الفازات والأرضي والقاطع OFF', en: 'Check insulation between phases and earth with it OFF' }, expect: { ar: 'عالي جدًا (ميجا أوم). قيمة منخفضة = عزل تالف', en: 'Very high (megohms). A low reading means failed insulation' } },
      { do: { ar: 'قِس تيار الحمل وقارنه بـ In', en: 'Measure the load current against In' }, expect: { ar: 'أقل من In بـ 20% على الأقل', en: 'At least 20% below In' } },
      { do: { ar: 'افحص حرارة الأطراف بعد حمل', en: 'Check terminal temperature after load' }, expect: { ar: 'دافئ عادي، سخونة موضعية = ربط مرتخي', en: 'Warm is normal; a hot spot means a loose joint' } }
    ],
    sim: 'mcb'
  }
];
